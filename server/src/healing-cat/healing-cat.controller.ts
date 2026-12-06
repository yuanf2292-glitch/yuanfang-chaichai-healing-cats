import { Body, Controller, Get, Headers, HttpCode, Post } from '@nestjs/common';
import type { CallOptions } from '@open-dy/ai_coding_sdk/openapi';
import { HealingCatService } from './healing-cat.service';

@Controller('api')
export class HealingCatController {
  constructor(private readonly healingCatService: HealingCatService) {}

  /** 落地页首屏：治愈世界列表 + 快问三连 + 用户已选场景偏好 */
  @Get('healing-card/bootstrap')
  @HttpCode(200)
  getBootstrap(@Headers('x-tt-openid') openId?: string) {
    return {
      success: true,
      data: this.healingCatService.getBootstrapData(openId),
    };
  }

  /** 卡片场景偏好记录（轻量运行时状态，无身份时不记录） */
  @Post('healing-card/prefer')
  @HttpCode(200)
  prefer(
    @Body() body: { sceneId?: string },
    @Headers('x-tt-openid') openId?: string,
  ) {
    this.healingCatService.setPreferredScene(openId, body?.sceneId ?? '');
    return { success: true };
  }

  /** 生成治愈档案：先审核名字，再由规则引擎产出档案 */
  @Post('healing-cat/generate')
  @HttpCode(200)
  async generate(
    @Body() body: { sceneId?: string; catName?: string; answers?: string[] },
    @Headers('x-dy-delegatetoken') delegateToken?: string,
    @Headers('x-tt-logid') logid?: string,
  ) {
    const callOptions: CallOptions = {};
    if (delegateToken) {
      callOptions.delegateToken = delegateToken;
    }
    if (logid) {
      callOptions.logid = logid;
    }
    const result = await this.healingCatService.generateProfile(
      {
        sceneId: body?.sceneId ?? '',
        catName: body?.catName ?? '',
        answers: body?.answers ?? [],
      },
      callOptions,
    );
    if (result.ok) {
      return { success: true, data: result.profile };
    }
    return { success: false, message: result.message };
  }
}
