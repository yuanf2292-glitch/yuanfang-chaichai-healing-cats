import { Injectable } from '@nestjs/common';
import type { CallOptions } from '@open-dy/ai_coding_sdk/openapi';
import { moderateText } from './censor.helper';
import {
  HEALING_QUIZ,
  HEALING_SCENES,
  findScene,
  toPublicQuizQuestion,
  toPublicScene,
  type PublicScene,
  type QuizOption,
} from './healing-scenes.config';

export interface HealingProfile {
  catName: string;
  scene: PublicScene;
  roleTitle: string;
  healScore: number;
  tags: string[];
  story: string;
  blessing: string;
}

export interface GenerateInput {
  sceneId: string;
  catName: string;
  answers: string[];
}

export type GenerateResult =
  | { ok: true; profile: HealingProfile }
  | { ok: false; message: string };

interface GenerateRequest {
  sceneId?: string;
  catName?: string;
  answers?: string[];
}

/** 卡片场景偏好（运行时内存态，非持久化存储；用户无身份时不记录） */
const preferenceStore = new Map<string, string>();

const MAX_NAME_LENGTH = 12;
const DEFAULT_CAT_NAME = '我家小猫';

function sanitizeCatName(raw: string | undefined): string {
  const trimmed = (raw ?? '').trim().slice(0, MAX_NAME_LENGTH);
  return trimmed.length > 0 ? trimmed : DEFAULT_CAT_NAME;
}

function findOption(questionId: string, optionId: string): QuizOption | undefined {
  const question = HEALING_QUIZ.find((item) => item.id === questionId);
  return question?.options.find((option) => option.id === optionId);
}

@Injectable()
export class HealingCatService {
  getPreferredSceneId(openId?: string): string | undefined {
    if (!openId) {
      return undefined;
    }
    return preferenceStore.get(openId);
  }

  setPreferredScene(openId: string | undefined, sceneId: string): void {
    if (!openId || !findScene(sceneId)) {
      return;
    }
    preferenceStore.set(openId, sceneId);
  }

  getBootstrapData(openId?: string) {
    return {
      scenes: HEALING_SCENES.map(toPublicScene),
      quiz: HEALING_QUIZ.map(toPublicQuizQuestion),
      preferredSceneId: this.getPreferredSceneId(openId),
    };
  }

  async generateProfile(
    request: GenerateRequest,
    callOptions?: CallOptions,
  ): Promise<GenerateResult> {
    const scene = findScene(request.sceneId ?? '');
    if (!scene) {
      return { ok: false, message: '治愈世界暂未开放，换一个试试' };
    }

    const catName = sanitizeCatName(request.catName);

    const picks: QuizOption[] = [];
    for (const question of HEALING_QUIZ) {
      const optionId = request.answers?.[HEALING_QUIZ.indexOf(question)];
      const option = findOption(question.id, optionId ?? '');
      if (!option) {
        return { ok: false, message: '快问三连还没有答完，回去补一下吧' };
      }
      picks.push(option);
    }

    // 小猫名字会出现在生成的档案与海报中，展示前必须完成内容审核。
    const verdict = await moderateText(catName, callOptions);
    if (verdict === 'violation') {
      return { ok: false, message: '这个名字可能不太合适，换一个吧' };
    }
    if (verdict === 'incomplete') {
      return { ok: false, message: '内容审核暂时没有完成，请稍后重试' };
    }

    const roleTitle = `${scene.name}·${picks[0].role}`;
    const healScore = Math.min(
      99,
      scene.baseScore + picks.reduce((sum, option) => sum + option.score, 0),
    );
    const tags = picks.map((option) => option.tag);
    const story = `在${scene.name}里，${picks[0].story}。${picks[1].story}，${picks[2].story}。`;
    const blessing = scene.blessing.replace(/\{name\}/g, catName);

    return {
      ok: true,
      profile: {
        catName,
        scene: toPublicScene(scene),
        roleTitle,
        healScore,
        tags,
        story,
        blessing,
      },
    };
  }
}
