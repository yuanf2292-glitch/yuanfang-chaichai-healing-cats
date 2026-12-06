import { HttpException, Injectable } from '@nestjs/common';
import type { CardData } from './card-data.types';

@Injectable()
export class CardDataService {
  /**
   * 组装 CardData payload。该接口必须保持轻量且耗时可界定。
   * 治愈猫咪世界（心情四猫版）为纯本机玩法：档案、海报、猫咪墙全部在客户端完成，
   * 服务端只下发卡面初始文案。返回值须符合 opencard/card-data/types.ts。
   */
  async buildCardData(_openId?: string): Promise<CardData> {
    const payload: CardData = {
      contractVersion: '1.0.0',
      displayMode: 'home',
      views: {
        home: {
          sampleLabel: '示例档案',
          scoreLabel: '治愈指数',
          scenes: [],
        },
        initial: {
          title: '把你家小猫，放进治愈世界',
          subtitle: '上传一张照片，30 秒领它的治愈档案和专属海报',
          highlight: '远方柴柴 · 治愈猫咪世界',
        },
      },
      meta: {
        source: 'healing-cats',
      },
    };
    return payload;
  }

  async buildDyCardResponse(_openId?: string, _delegateToken?: string): Promise<{ success: boolean; data: string }> {
    try {
      const payload = await this.buildCardData(_openId);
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
