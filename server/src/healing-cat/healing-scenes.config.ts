/**
 * 治愈小猫业务配置：治愈世界场景、快问快答与治愈档案文案规则。
 * 场景图为内部稳定通道资源，与 DESIGN.md 素材计划一一对应。
 */

export interface HealingScene {
  id: string;
  name: string;
  tagline: string;
  image: string;
  /** 卡片满出血裁切锚点（background-position），按猫主体垂直位置校准 */
  imagePosition: string;
  sampleRole: string;
  sampleScore: number;
  accent: string;
  baseScore: number;
  blessing: string;
}

export const HEALING_SCENES: readonly HealingScene[] = [
  {
    id: 'cloud-pasture',
    name: '云朵牧场',
    tagline: '把烦恼交给云，把呼噜留给你',
    image:
      'https://lf-aihub.douyinpic.com/obj/developer/card_7715877476278356790_ext/imagex-q60/327f6296d0c6.jpeg',
    imagePosition: 'center 60%',
    sampleRole: '云朵打盹官',
    sampleScore: 96,
    accent: '#E8B478',
    baseScore: 89,
    blessing: '愿 {name} 在你身边，像一朵永远柔软的云。',
  },
  {
    id: 'cream-study',
    name: '奶油书房',
    tagline: '慢一点，它把整个下午都借给你',
    image:
      'https://lf-aihub.douyinpic.com/obj/developer/card_7715877476278356790_ext/imagex-q60/5839c262e67d.jpeg',
    imagePosition: 'center 80%',
    sampleRole: '奶油伴读官',
    sampleScore: 94,
    accent: '#D9A066',
    baseScore: 88,
    blessing: '愿 {name} 陪你翻过每一页，把日子慢慢过甜。',
  },
  {
    id: 'starlight-voyage',
    name: '星光夜航',
    tagline: '今夜星星值班，专治睡不着的你',
    image:
      'https://lf-aihub.douyinpic.com/obj/developer/card_7715877476278356790_ext/imagex-q60/fce7fc2401cc.jpeg',
    imagePosition: 'center 70%',
    sampleRole: '星夜守梦官',
    sampleScore: 95,
    accent: '#8FA8D9',
    baseScore: 90,
    blessing: '愿 {name} 每晚为你守梦，把星星收进你的被窝。',
  },
];

export interface QuizOption {
  id: string;
  label: string;
  tag: string;
  role: string;
  score: number;
  story: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: readonly QuizOption[];
}

export const HEALING_QUIZ: readonly QuizQuestion[] = [
  {
    id: 'healing-moment',
    question: '它最治愈你的瞬间是？',
    options: [
      {
        id: 'purr-nap',
        label: '呼噜打盹',
        tag: '呼噜治疗师',
        role: '首席打盹官',
        score: 3,
        story: '它一打呼噜，你的疲惫就先睡着了',
      },
      {
        id: 'knead-belly',
        label: '踩奶翻肚',
        tag: '踩奶小甜心',
        role: '踩奶甜心官',
        score: 2,
        story: '它翻出软乎乎的肚皮，把好心情递给你',
      },
      {
        id: 'wait-door',
        label: '门口等门',
        tag: '等门小灯泡',
        role: '守门迎宾官',
        score: 3,
        story: '它总在门口等你，像一盏小小的灯',
      },
      {
        id: 'night-run',
        label: '凌晨跑酷',
        tag: '午夜运动员',
        role: '午夜跑酷官',
        score: 1,
        story: '它半夜跑酷的脚步声，是专属的夜间电台',
      },
    ],
  },
  {
    id: 'social-role',
    question: '它在家的社交人设是？',
    options: [
      {
        id: 'family-favorite',
        label: '全家团宠',
        tag: '全家团宠',
        role: '',
        score: 3,
        story: '作为全家的团宠，谁路过都想摸一把',
      },
      {
        id: 'cool-resident',
        label: '高冷住户',
        tag: '高冷住户',
        role: '',
        score: 2,
        story: '它端着小架子，却偷偷记得你的作息',
      },
      {
        id: 'social-butterfly',
        label: '社交悍匪',
        tag: '社交悍匪',
        role: '',
        score: 3,
        story: '它见谁都自来熟，把家里变成社交现场',
      },
      {
        id: 'hidden-master',
        label: '隐世大师',
        tag: '隐世大师',
        role: '',
        score: 1,
        story: '它爱在角落观察世界，安静得像一位大师',
      },
    ],
  },
  {
    id: 'healing-base',
    question: '它的治愈主场在哪里？',
    options: [
      {
        id: 'sunny-window',
        label: '阳光窗台',
        tag: '阳光收藏家',
        role: '',
        score: 3,
        story: '阳光窗台是它的治愈主场',
      },
      {
        id: 'warm-keyboard',
        label: '你的键盘',
        tag: '键盘守护灵',
        role: '',
        score: 2,
        story: '你的键盘是它最爱的打卡点',
      },
      {
        id: 'quilt-depth',
        label: '被窝深处',
        tag: '被窝暖手宝',
        role: '',
        score: 3,
        story: '被窝深处藏着它的温暖宇宙',
      },
      {
        id: 'box-castle',
        label: '纸箱城堡',
        tag: '纸箱城堡主',
        role: '',
        score: 1,
        story: '纸箱城堡是它的私人堡垒',
      },
    ],
  },
];

/** 展示给前端时剥离内部计分与文案拼装字段 */
export function toPublicQuizQuestion(question: QuizQuestion) {
  return {
    id: question.id,
    question: question.question,
    options: question.options.map((option) => ({
      id: option.id,
      label: option.label,
    })),
  };
}

export type PublicQuizQuestion = ReturnType<typeof toPublicQuizQuestion>;

export function toPublicScene(scene: HealingScene) {
  return {
    id: scene.id,
    name: scene.name,
    tagline: scene.tagline,
    image: scene.image,
    imagePosition: scene.imagePosition,
    sampleRole: scene.sampleRole,
    sampleScore: scene.sampleScore,
    accent: scene.accent,
  };
}

export type PublicScene = ReturnType<typeof toPublicScene>;

export function findScene(sceneId: string): HealingScene | undefined {
  return HEALING_SCENES.find((scene) => scene.id === sceneId);
}
