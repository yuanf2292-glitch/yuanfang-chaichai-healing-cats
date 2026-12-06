import { HttpException, Injectable } from '@nestjs/common';
import type { CardData } from './card-data.types';

const DEFAULT_CARD_DATA: CardData = {
  contractVersion: '1.0.0',
  displayMode: 'initial',
  views: {
    initial: {
      title: '从一件小事开始',
      subtitle: 'FOR YOU / TODAY',
      highlight: '选一件此刻最想完成的小事，把注意力留给真正重要的内容。',
    },
    expanded: {
      title: '今日建议',
      body: '把计划收敛成一个动作，再给自己十分钟不被打扰的时间。',
      tags: ['兴趣卡', 'CardDataModel', '可替换内容'],
    },
  },
  userState: {
    hasExpanded: false,
  },
  meta: {
    source: 'default',
  },
};

@Injectable()
export class CardDataService {
  /**
   * 组装 CardData payload。该接口必须保持轻量且耗时可界定。
   * 较重或需要同步等待的逻辑应移到异步任务或独立接口，避免超时影响 Feed 分发。
   * 返回值须符合 opencard/card-data/types.ts；DEFAULT_CARD_DATA 仅用于静态配置或明确标注的 demo。
   * 接入数据库后返回真实查询结果，初始化未完成/失败时透传异常，不回退为默认卡片。
   */
  async buildCardData(_openId?: string, _delegateToken?: string): Promise<CardData> {
    return DEFAULT_CARD_DATA;
  }

  async buildDyCardResponse(openId?: string, delegateToken?: string): Promise<{ success: boolean; data: string }> {
    try {
      const payload = await this.buildCardData(openId, delegateToken);
      return {
        success: true,
        data: JSON.stringify(payload),
      };
    } catch (error: unknown) {
      // Preserve retryable initialization failures through every response wrapper.
      // This shared fragment also runs in the closed domain: do not import an open-domain guard here.
      if (error instanceof HttpException && error.getStatus() === 503) throw error;
      const message = error instanceof Error ? error.message : '获取卡片数据失败';
      console.error('[CardData] build failed:', error);
      return {
        success: false,
        data: JSON.stringify({ error: message }),
      };
    }
  }
}
