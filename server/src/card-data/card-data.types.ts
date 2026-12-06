/**
 * 与 opencard/card-data/types.ts 保持同步（server 独立部署时随 CardDataModule 一起发布）。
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

export interface DyCardApiResponse {
  success: boolean;
  data: string;
}
