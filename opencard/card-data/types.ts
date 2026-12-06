/**
 * CardData 类型定义（SSOT）。
 * 扩展业务时改本文件（场景列表等也写在这里），并同步 server/src/card-data/card-data.types.ts 与 buildCardData() 返回值。
 * `@/services/card-data` 会 re-export 本文件全部类型；业务类型写在这里即可从服务层导入。
 */

export interface HealingSceneCardPayload {
  id: string;
  name: string;
  tagline: string;
  image: string;
  imagePosition: string;
  sampleRole: string;
  sampleScore: number;
  accent: string;
}

export interface HomeViewPayload {
  sampleLabel: string;
  scoreLabel: string;
  scenes: HealingSceneCardPayload[];
}

export interface InitialViewPayload {
  title?: string;
  subtitle?: string;
  highlight?: string;
}

export interface CardDataViews {
  home: HomeViewPayload;
  initial?: InitialViewPayload;
}

export interface CardData {
  contractVersion: string;
  displayMode: string;
  views: CardDataViews;
  userState?: {
    preferredSceneId?: string;
  };
  meta?: {
    source?: string;
  };
}

/** 平台 dy_card/data 外层响应壳（固定） */
export interface DyCardApiResponse {
  success: boolean;
  data: string;
}
