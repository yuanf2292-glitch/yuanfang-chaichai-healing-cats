import { HttpException, Injectable } from '@nestjs/common';
import { HealingCatService } from '../healing-cat/healing-cat.service';
import { HEALING_SCENES, toPublicScene } from '../healing-cat/healing-scenes.config';
import type { CardData } from './card-data.types';

@Injectable()
export class CardDataService {
  constructor(private readonly healingCatService: HealingCatService) {}

  /**
   * 组装 CardData payload。该接口必须保持轻量且耗时可界定。
   * 场景配置为静态业务数据，场景偏好为内存查询，均无重查询。
   * 返回值须符合 opencard/card-data/types.ts。
   */
  async buildCardData(openId?: string): Promise<CardData> {
    const preferredSceneId = this.healingCatService.getPreferredSceneId(openId);
    const payload: CardData = {
      contractVersion: '1.0.0',
      displayMode: 'home',
      views: {
        home: {
          sampleLabel: '示例档案',
          scoreLabel: '治愈指数',
          scenes: HEALING_SCENES.map(toPublicScene),
        },
      },
      userState: preferredSceneId ? { preferredSceneId } : undefined,
      meta: {
        source: 'healing-cat',
      },
    };
    return payload;
  }

  async buildDyCardResponse(openId?: string, delegateToken?: string): Promise<{ success: boolean; data: string }> {
    try {
      const payload = await this.buildCardData(openId);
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
