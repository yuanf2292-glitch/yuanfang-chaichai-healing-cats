/**
 * 把你家小猫，放进治愈世界 — 兴趣卡落地页
 *
 * 状态机：upload → quiz → generating → result（→ poster 弹层）
 * 暖奶油治愈绘本配色（#FFF9F2 / #4A3527 / #E8935C / #A8BCA1）
 * 按 DESIGN.md 实现，Tailwind 优先；Canvas 仅用于 9:16 海报绘制与导出。
 */

import { useCallback, useRef, useState } from "react";
import Taro, { useDidShow, useShareAppMessage } from "@tarojs/taro";
import { View, Text, Image, Canvas } from "@tarojs/components";
import { Button } from "@open-dy/vibecoding-sdk-taro/ui/button";
import { Input } from "@open-dy/vibecoding-sdk-taro/ui/input";
import { Spinner } from "@open-dy/vibecoding-sdk-taro/ui/spinner";
import { CustomNavSpace } from "@/components/custom-nav-space";
import { Network } from "@/network";
import "./index.css";

/* ------------------------------------------------------------------ */
/* 类型                                                                */
/* ------------------------------------------------------------------ */

interface HealingScene {
  id: string;
  name: string;
  tagline: string;
  image: string;
  sampleRole: string;
  sampleScore: number;
  accent: string;
}

interface QuizOption {
  id: string;
  label: string;
}

interface QuizQuestion {
  id: string;
  question: string;
  options: QuizOption[];
}

interface BootstrapData {
  scenes: HealingScene[];
  quiz: QuizQuestion[];
  preferredSceneId?: string;
}

interface HealingProfile {
  catName: string;
  scene: HealingScene;
  roleTitle: string;
  healScore: number;
  tags: string[];
  story: string;
  blessing: string;
}

type Phase = "upload" | "quiz" | "generating" | "result";

/* ------------------------------------------------------------------ */
/* 常量                                                                */
/* ------------------------------------------------------------------ */

const BG_CREAM = "#FFF9F2";
const TEXT_BROWN = "#4A3527";
const ACCENT_APRICOT = "#E8935C";
const ACCENT_SAGE = "#A8BCA1";
const CHIP_IDLE_BG = "#F5E6D8";

const POSTER_WIDTH = 540;
const POSTER_HEIGHT = 960;

/* ------------------------------------------------------------------ */
/* 页面                                                                */
/* ------------------------------------------------------------------ */

export default function Index() {
  /* ---- 引导数据 ---- */
  const [bootstrap, setBootstrap] = useState<BootstrapData | null>(null);
  const [bootstrapErr, setBootstrapErr] = useState(false);

  /* ---- 场景选择 ---- */
  const [sceneId, setSceneId] = useState("");

  /* ---- 上传图片 ---- */
  const [photoPath, setPhotoPath] = useState("");

  /* ---- 快问三连 ---- */
  const [catName, setCatName] = useState("");
  const [answers, setAnswers] = useState<string[]>([]);

  /* ---- 生成 ---- */
  const [phase, setPhase] = useState<Phase>("upload");
  const [profile, setProfile] = useState<HealingProfile | null>(null);
  const [genMessage, setGenMessage] = useState("");

  /* ---- 海报 ---- */
  const [showPoster, setShowPoster] = useState(false);
  const [posterDrawing, setPosterDrawing] = useState(false);
  const [posterSaving, setPosterSaving] = useState(false);
  const [posterSaved, setPosterSaved] = useState(false);
  const [posterErr, setPosterErr] = useState("");
  const [posterPreview, setPosterPreview] = useState("");
  const canvasRef = useRef<any>(null);
  const posterFileRef = useRef<string>("");
  const posterUrlRef = useRef<string>("");

  /* ================================================================== */
  /* 引导                                                                 */
  /* ================================================================== */

  const fetchBootstrap = useCallback(async () => {
    try {
      const res = await Network.request<{
        success: boolean;
        data: BootstrapData;
      }>({
        url: "/api/healing-card/bootstrap",
        method: "GET",
      });
      if (res?.data?.success && res.data.data) {
        setBootstrap(res.data.data);
        const preferred = res.data.data.preferredSceneId;
        const scenes = res.data.data.scenes ?? [];
        const firstId = scenes[0]?.id ?? "";
        const valid =
          preferred && scenes.some((s) => s.id === preferred)
            ? preferred
            : firstId;
        setSceneId((prev) => prev || valid);
        setBootstrapErr(false);
      } else {
        setBootstrapErr(true);
      }
    } catch {
      setBootstrapErr(true);
    }
  }, []);

  useDidShow(() => {
    void fetchBootstrap();
  });

  /* ================================================================== */
  /* 场景切换                                                             */
  /* ================================================================== */

  const handleSceneChange = useCallback((id: string) => {
    setSceneId(id);
  }, []);

  /* ================================================================== */
  /* 上传照片                                                             */
  /* ================================================================== */

  const handleUploadPhoto = useCallback(async () => {
    try {
      const res = await Taro.chooseImage({
        count: 1,
        sourceType: ["album", "camera"],
      });
      const path = res.tempFilePaths?.[0];
      if (path) {
        setPhotoPath(path);
        setPhase("quiz");
      }
    } catch (error: unknown) {
      const msg =
        (error as { errMsg?: string })?.errMsg ?? String(error ?? "");
      if (!msg.includes("cancel")) {
        console.warn("[healing] chooseImage fail:", msg);
      }
    }
  }, []);

  /* ================================================================== */
  /* 快问三连                                                             */
  /* ================================================================== */

  const handleAnswer = useCallback((qIndex: number, optionId: string) => {
    setAnswers((prev) => {
      const next = [...prev];
      next[qIndex] = optionId;
      return next;
    });
  }, []);

  const quizReady =
    answers.length >= 3 && answers.every((a) => Boolean(a && a.length > 0));

  /* ================================================================== */
  /* 生成治愈档案                                                         */
  /* ================================================================== */

  const handleGenerate = useCallback(async () => {
    if (!quizReady) {
      return;
    }
    setPhase("generating");
    setGenMessage("");

    try {
      const res = await Network.request<{
        success: boolean;
        data?: HealingProfile;
        message?: string;
      }>({
        url: "/api/healing-cat/generate",
        method: "POST",
        data: {
          sceneId,
          catName: catName.trim() || "我家小猫",
          answers,
        },
      });
      if (res?.data?.success && res.data.data) {
        setProfile(res.data.data);
        setPhase("result");
      } else {
        setGenMessage(res?.data?.message ?? "生成失败，请重试");
        setPhase("upload");
      }
    } catch (error: unknown) {
      console.warn("[healing] generate fail:", error);
      setGenMessage("网络出了点问题，请重试");
      setPhase("upload");
    }
  }, [quizReady, sceneId, catName, answers]);

  /* ================================================================== */
  /* 重玩                                                                 */
  /* ================================================================== */

  const handleReplay = useCallback(() => {
    setPhase("upload");
    setPhotoPath("");
    setCatName("");
    setAnswers([]);
    setProfile(null);
    setShowPoster(false);
    setPosterSaved(false);
    setPosterErr("");
    setPosterPreview("");
    posterFileRef.current = "";
    posterUrlRef.current = "";
  }, []);

  /* ================================================================== */
  /* 海报 Canvas：初始化 → 绘制 → 预览                                    */
  /* ================================================================== */

  const loadCanvasImage = useCallback(
    (canvas: any, src: string): Promise<any> => {
      return new Promise((resolve, reject) => {
        const img = canvas.createImage();
        img.onload = () => resolve(img);
        img.onerror = () => reject(new Error(`图片加载失败: ${src}`));
        img.src = src;
      });
    },
    [],
  );

  const handleGenPoster = useCallback(async () => {
    if (!profile) {
      return;
    }
    setShowPoster(true);
    setPosterDrawing(true);
    setPosterSaved(false);
    setPosterErr("");
    setPosterPreview("");

    try {
      /* 等弹层与 Canvas 节点入树 */
      await new Promise((r) => setTimeout(r, 150));

      const query = Taro.createSelectorQuery();
      query.select("#poster-canvas").fields({ node: true, size: true });
      const result = await new Promise<any[]>((resolve) => {
        query.exec((res) => resolve(res as any[]));
      });
      const canvas = result?.[0]?.node;
      if (!canvas) {
        throw new Error("画布加载失败，请重试");
      }
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        throw new Error("画布初始化失败，请重试");
      }
      canvas.width = POSTER_WIDTH;
      canvas.height = POSTER_HEIGHT;
      canvasRef.current = canvas;

      const cw = POSTER_WIDTH;
      const ch = POSTER_HEIGHT;

      /* 1. 场景背景满铺（aspectFill 手动换算） */
      try {
        const bgImg = await loadCanvasImage(canvas, profile.scene.image);
        const iw = Number(bgImg.width) || cw;
        const ih = Number(bgImg.height) || ch;
        const scale = Math.max(cw / iw, ch / ih);
        const sw = iw * scale;
        const sh = ih * scale;
        ctx.drawImage(bgImg, (cw - sw) / 2, (ch - sh) / 2, sw, sh);
      } catch {
        ctx.fillStyle = TEXT_BROWN;
        ctx.fillRect(0, 0, cw, ch);
      }

      /* 2. 底部深暖棕渐变 */
      const overlay = ctx.createLinearGradient(0, ch * 0.5, 0, ch);
      overlay.addColorStop(0, "rgba(43,28,18,0)");
      overlay.addColorStop(1, "rgba(43,28,18,0.92)");
      ctx.fillStyle = overlay;
      ctx.fillRect(0, ch * 0.5, cw, ch * 0.5);

      /* 3. 小猫照片圆形奶油相框（场景中偏上） */
      if (photoPath) {
        try {
          const catImg = await loadCanvasImage(canvas, photoPath);
          const catSize = 200;
          const catX = (cw - catSize) / 2;
          const catY = ch * 0.26;

          ctx.save();
          ctx.beginPath();
          ctx.arc(
            catX + catSize / 2,
            catY + catSize / 2,
            catSize / 2,
            0,
            Math.PI * 2,
          );
          ctx.closePath();
          ctx.clip();
          ctx.drawImage(catImg, catX, catY, catSize, catSize);
          ctx.restore();

          ctx.beginPath();
          ctx.arc(
            catX + catSize / 2,
            catY + catSize / 2,
            catSize / 2 + 4,
            0,
            Math.PI * 2,
          );
          ctx.strokeStyle = "rgba(255,246,236,0.65)";
          ctx.lineWidth = 8;
          ctx.stroke();
        } catch (error: unknown) {
          console.warn("[healing] poster photo draw fail:", error);
        }
      }

      /* 4. 档案文字区 */
      ctx.textAlign = "center";
      ctx.fillStyle = "rgba(255,250,243,1)";
      ctx.font = "bold 30px sans-serif";
      ctx.fillText(profile.catName, cw / 2, ch * 0.6);

      ctx.font = "20px sans-serif";
      ctx.fillStyle = "rgba(255,250,243,0.8)";
      ctx.fillText(profile.roleTitle, cw / 2, ch * 0.645);

      ctx.font = "bold 52px sans-serif";
      ctx.fillStyle = "rgba(255,250,243,1)";
      ctx.fillText(String(profile.healScore), cw / 2, ch * 0.725);

      ctx.font = "16px sans-serif";
      ctx.fillStyle = "rgba(255,250,243,0.62)";
      ctx.fillText("治愈指数", cw / 2, ch * 0.76);

      ctx.font = "18px sans-serif";
      ctx.fillStyle = "rgba(255,246,236,0.95)";
      ctx.fillText(profile.tags.join(" · "), cw / 2, ch * 0.805);

      /* 物语最多两行折行 */
      ctx.font = "14px sans-serif";
      ctx.fillStyle = "rgba(255,250,243,0.72)";
      const storyLines = wrapText(ctx, profile.story, cw - 96, 2);
      for (let i = 0; i < storyLines.length; i++) {
        ctx.fillText(storyLines[i], cw / 2, ch * 0.85 + i * 22);
      }

      ctx.font = "13px sans-serif";
      ctx.fillStyle = "rgba(255,250,243,0.5)";
      ctx.fillText("把你家小猫，放进治愈世界", cw / 2, ch - 36);

      /* 5. 导出预览 */
      const dataUrl: string = canvas.toDataURL("image/png");
      const prefix = "data:image/png;base64,";
      if (!dataUrl.startsWith(prefix) || dataUrl.length === prefix.length) {
        throw new Error("海报生成失败，请重试");
      }
      posterUrlRef.current = dataUrl;
      setPosterPreview(dataUrl);
    } catch (error: unknown) {
      console.warn("[healing] poster draw fail:", error);
      setPosterErr(
        error instanceof Error ? error.message : "海报生成失败，请重试",
      );
    } finally {
      setPosterDrawing(false);
    }
  }, [profile, photoPath, loadCanvasImage]);

  /* ================================================================== */
  /* 保存海报                                                             */
  /* ================================================================== */

  const handleSavePoster = useCallback(async () => {
    if (posterSaving) {
      return;
    }
    setPosterSaving(true);
    setPosterErr("");

    try {
      const dataUrl = posterUrlRef.current;
      const prefix = "data:image/png;base64,";
      if (!dataUrl.startsWith(prefix)) {
        throw new Error("请先生成海报");
      }

      const userDataPath: string =
        (Taro.env as unknown as { USER_DATA_PATH?: string })?.USER_DATA_PATH ??
        "";
      if (!userDataPath) {
        throw new Error("存储目录不可用");
      }

      const filePath = `${userDataPath}/healing-poster-${Date.now()}.png`;
      const fs = Taro.getFileSystemManager();
      await new Promise<void>((resolve, reject) => {
        fs.writeFile({
          filePath,
          data: dataUrl.slice(prefix.length),
          encoding: "base64",
          success: () => resolve(),
          fail: reject,
        });
      });

      await Taro.saveImageToPhotosAlbum({ filePath });
      posterFileRef.current = filePath;
      setPosterSaved(true);
    } catch (error: unknown) {
      const errMsg =
        (error as { errMsg?: string; message?: string })?.errMsg ??
        (error as Error)?.message ??
        "保存失败，请重试";
      if (!errMsg.includes("cancel")) {
        console.warn("[healing] save poster fail:", errMsg);
        setPosterErr(errMsg);
      }
    } finally {
      setPosterSaving(false);
    }
  }, [posterSaving]);

  /* ================================================================== */
  /* 分享（落地页原生转发）                                                */
  /* ================================================================== */

  useShareAppMessage(() => ({
    title: profile
      ? `${profile.catName}的治愈档案 · ${profile.roleTitle}`
      : "把你家小猫，放进治愈世界",
    imageUrl: profile?.scene?.image,
  }));

  /* ================================================================== */
  /* 衍生值                                                               */
  /* ================================================================== */

  const scenes = bootstrap?.scenes ?? [];
  const quiz = bootstrap?.quiz ?? [];
  const activeScene = scenes.find((s) => s.id === sceneId) ?? scenes[0];

  /* ================================================================== */
  /* 渲染                                                                 */
  /* ================================================================== */

  return (
    <View
      className="flex min-h-screen flex-col"
      style={{ backgroundColor: BG_CREAM }}
    >
      <CustomNavSpace />

      {bootstrapErr ? (
        /* ---- 引导失败 ---- */
        <View className="flex flex-1 flex-col items-center justify-center px-8">
          <Text
            className="block text-base text-center"
            style={{ color: TEXT_BROWN }}
          >
            加载失败，请稍后重试
          </Text>
          <Button
            variant="default"
            className="mt-4 rounded-2xl px-8 h-10"
            onClick={() => {
              setBootstrapErr(false);
              void fetchBootstrap();
            }}
          >
            重新加载
          </Button>
        </View>
      ) : !bootstrap ? (
        /* ---- 加载中 ---- */
        <View className="flex flex-1 items-center justify-center">
          <Spinner />
        </View>
      ) : phase === "upload" ? (
        /* ============================================================== */
        /* 上传态                                                           */
        /* ============================================================== */
        <View className="flex flex-col items-center px-4 pb-8">
          <View className="pt-4 pb-3 w-full">
            <Text
              className="block text-xl font-semibold text-center"
              style={{ color: TEXT_BROWN }}
            >
              把你家小猫，放进治愈世界
            </Text>
          </View>

          {/* 场景切换胶囊（承接卡片偏好） */}
          <View className="flex flex-row flex-wrap justify-center gap-2 pb-4">
            {scenes.map((sc) => (
              <View
                key={sc.id}
                className="rounded-full px-4 py-1.5"
                style={{
                  backgroundColor:
                    sc.id === sceneId ? ACCENT_APRICOT : CHIP_IDLE_BG,
                }}
                onClick={() => handleSceneChange(sc.id)}
              >
                <Text
                  className="block text-xs font-medium"
                  style={{
                    color: sc.id === sceneId ? "#ffffff" : TEXT_BROWN,
                  }}
                >
                  {sc.name}
                </Text>
              </View>
            ))}
          </View>

          {/* 场景主图卡 */}
          {activeScene ? (
            <View className="w-full aspect-[4/5] rounded-2xl overflow-hidden relative">
              <Image
                src={activeScene.image}
                mode="aspectFill"
                className="w-full h-full"
              />
              <View
                className="absolute left-0 right-0 bottom-0 flex flex-col px-3 pb-3 pt-10"
                style={{
                  background:
                    "linear-gradient(rgba(43,28,18,0), rgba(43,28,18,0.72))",
                }}
              >
                <Text className="block text-sm font-semibold text-white">
                  {activeScene.name}
                </Text>
                <Text
                  className="block text-xs mt-0.5"
                  style={{ color: "rgba(255,250,243,0.72)" }}
                >
                  {activeScene.tagline}
                </Text>
              </View>
            </View>
          ) : null}

          {/* 上传主按钮 */}
          <Button
            variant="default"
            className="mt-5 w-full h-12 rounded-2xl"
            style={{
              backgroundColor: ACCENT_APRICOT,
              border: "none",
            }}
            onClick={handleUploadPhoto}
          >
            <Text className="block text-base font-semibold text-white">
              上传我家小猫
            </Text>
          </Button>

          {/* 三步说明 */}
          <View className="flex flex-row justify-center gap-5 mt-3">
            {["1 上传照片", "2 快问三连", "3 生成档案"].map((step) => (
              <Text
                key={step}
                className="block text-xs font-medium"
                style={{ color: "rgba(74,53,39,0.85)" }}
              >
                {step}
              </Text>
            ))}
          </View>
        </View>
      ) : phase === "quiz" ? (
        /* ============================================================== */
        /* 快问态                                                           */
        /* ============================================================== */
        <View className="flex flex-col px-4 pb-8">
          {photoPath ? (
            <View className="flex justify-center pt-4">
              <View className="w-24 h-24 rounded-full overflow-hidden">
                <Image
                  src={photoPath}
                  mode="aspectFill"
                  className="w-full h-full"
                />
              </View>
            </View>
          ) : null}

          <View className="mt-4">
            <Text
              className="block text-sm font-medium mb-2"
              style={{ color: TEXT_BROWN }}
            >
              给它起个名字（留空用「我家小猫」）
            </Text>
            <Input
              value={catName}
              onInput={(e: { detail?: { value?: string } }) =>
                setCatName(String(e?.detail?.value ?? ""))
              }
              placeholder="我家小猫"
              maxlength={12}
              className="w-full"
            />
          </View>

          {quiz.map((q, qi) => (
            <View key={q.id} className="mt-4">
              <Text
                className="block text-sm font-medium mb-2"
                style={{ color: TEXT_BROWN }}
              >
                {q.question}
              </Text>
              <View className="flex flex-row flex-wrap gap-2">
                {q.options.map((opt) => {
                  const selected = answers[qi] === opt.id;
                  return (
                    <View
                      key={opt.id}
                      className="rounded-full px-4 py-1.5"
                      style={{
                        backgroundColor: selected
                          ? ACCENT_APRICOT
                          : CHIP_IDLE_BG,
                      }}
                      onClick={() => handleAnswer(qi, opt.id)}
                    >
                      <Text
                        className="block text-xs font-medium"
                        style={{ color: selected ? "#ffffff" : TEXT_BROWN }}
                      >
                        {opt.label}
                      </Text>
                    </View>
                  );
                })}
              </View>
            </View>
          ))}

          <Button
            variant="default"
            className="mt-6 w-full h-12 rounded-2xl"
            style={{
              backgroundColor: quizReady ? ACCENT_APRICOT : "#E8D5C4",
              border: "none",
              opacity: quizReady ? 1 : 0.7,
            }}
            disabled={!quizReady}
            onClick={() => {
              void handleGenerate();
            }}
          >
            <Text className="block text-base font-semibold text-white">
              生成治愈档案
            </Text>
          </Button>
        </View>
      ) : phase === "generating" ? (
        /* ============================================================== */
        /* 生成态                                                           */
        /* ============================================================== */
        <View className="relative flex flex-1 flex-col items-center justify-center px-8 overflow-hidden">
          {activeScene ? (
            <View className="absolute inset-0 opacity-25">
              <Image
                src={activeScene.image}
                mode="aspectFill"
                className="w-full h-full"
              />
            </View>
          ) : null}
          <View className="relative flex flex-col items-center purr-breathe">
            <Spinner />
            <Text
              className="block text-base font-medium mt-4 text-center"
              style={{ color: TEXT_BROWN }}
            >
              {`正在把${catName.trim() || "我家小猫"}放进${activeScene?.name ?? "治愈世界"}…`}
            </Text>
            <Text
              className="block text-sm mt-2 text-center"
              style={{ color: ACCENT_SAGE }}
            >
              呼噜呼噜，稍等一下
            </Text>
          </View>
        </View>
      ) : phase === "result" && profile ? (
        /* ============================================================== */
        /* 结果态                                                           */
        /* ============================================================== */
        <View className="flex flex-col pb-8">
          {/* 合成展示区：场景图 + 圆形奶油相框照片 */}
          <View className="relative w-full aspect-[4/5] overflow-hidden">
            <Image
              src={profile.scene.image}
              mode="aspectFill"
              className="w-full h-full"
            />
            <View
              className="absolute left-0 right-0 bottom-0 h-2/5"
              style={{
                background:
                  "linear-gradient(rgba(43,28,18,0), rgba(43,28,18,0.72))",
              }}
            />
            {photoPath ? (
              <View className="absolute left-1/2 -translate-x-1/2 w-1/3 aspect-square rounded-full overflow-hidden border-2 border-white/60 top-[18%]">
                <Image
                  src={photoPath}
                  mode="aspectFill"
                  className="w-full h-full"
                />
              </View>
            ) : null}
          </View>

          {/* 治愈档案卡 */}
          <View className="mx-4 -mt-10 relative z-10">
            <View className="rounded-2xl p-5 bg-white">
              <Text
                className="block text-lg font-semibold text-center"
                style={{ color: TEXT_BROWN }}
              >
                {profile.roleTitle}
              </Text>

              <View className="flex flex-row items-start justify-center mt-2 gap-1">
                <Text
                  className="block text-4xl font-bold"
                  style={{ color: ACCENT_APRICOT }}
                >
                  {profile.healScore}
                </Text>
                <Text
                  className="block text-sm mt-2"
                  style={{ color: ACCENT_SAGE }}
                >
                  治愈指数
                </Text>
              </View>

              <View className="flex flex-row flex-wrap justify-center gap-2 mt-3">
                {profile.tags.map((tag) => (
                  <View
                    key={tag}
                    className="rounded-full px-3 py-0.5"
                    style={{ backgroundColor: CHIP_IDLE_BG }}
                  >
                    <Text
                      className="block text-xs font-medium"
                      style={{ color: TEXT_BROWN }}
                    >
                      {tag}
                    </Text>
                  </View>
                ))}
              </View>

              <View
                className="mt-4 pt-4"
                style={{ borderTop: "1px solid #E8D5C4" }}
              >
                <Text
                  className="block text-sm leading-relaxed"
                  style={{ color: TEXT_BROWN }}
                >
                  {profile.story}
                </Text>
              </View>

              <View
                className="mt-3 pt-3"
                style={{ borderTop: "1px solid #E8D5C4" }}
              >
                <Text
                  className="block text-sm italic leading-relaxed text-center"
                  style={{ color: ACCENT_SAGE }}
                >
                  {profile.blessing}
                </Text>
              </View>
            </View>
          </View>

          {/* 操作按钮 */}
          <View className="flex flex-row gap-3 mx-4 mt-4">
            <Button
              variant="outline"
              className="flex-1 h-11 rounded-2xl"
              style={{ borderColor: ACCENT_SAGE }}
              onClick={handleReplay}
            >
              <Text
                className="block text-sm font-medium"
                style={{ color: ACCENT_SAGE }}
              >
                再玩一次
              </Text>
            </Button>
            <Button
              variant="default"
              className="flex-1 h-11 rounded-2xl"
              style={{ backgroundColor: ACCENT_APRICOT, border: "none" }}
              onClick={() => {
                void handleGenPoster();
              }}
            >
              <Text className="block text-sm font-semibold text-white">
                生成 9:16 海报
              </Text>
            </Button>
          </View>
        </View>
      ) : null}

      {/* ---- 海报弹层（页面内浮层） ---- */}
      {showPoster && profile ? (
        <View
          className="fixed inset-0 z-50 flex flex-col items-center justify-center px-6"
          style={{ backgroundColor: "rgba(30,20,12,0.88)" }}
        >
          {/* Canvas：仅用于绘制与导出，视觉预览走 Image */}
          <Canvas
            id="poster-canvas"
            type="2d"
            style={{
              position: "fixed",
              left: "-9999px",
              top: "0",
              width: `${POSTER_WIDTH}px`,
              height: `${POSTER_HEIGHT}px`,
            }}
          />

          {/* 9:16 海报预览 */}
          <View
            className="w-64 rounded-xl overflow-hidden"
            style={{ aspectRatio: "9 / 16", backgroundColor: TEXT_BROWN }}
          >
            {posterDrawing ? (
              <View className="w-full h-full flex items-center justify-center">
                <Spinner />
              </View>
            ) : posterPreview ? (
              <Image
                src={posterPreview}
                mode="aspectFit"
                className="w-full h-full"
              />
            ) : (
              <View className="w-full h-full flex items-center justify-center">
                <Text
                  className="block text-sm text-center"
                  style={{ color: "rgba(255,250,243,0.6)" }}
                >
                  {posterErr || "海报生成中…"}
                </Text>
              </View>
            )}
          </View>

          {/* 状态提示 */}
          {posterSaved ? (
            <View className="mt-3">
              <Text className="block text-sm text-center text-emerald-400">
                已保存到相册
              </Text>
            </View>
          ) : posterErr && !posterDrawing ? (
            <View className="mt-3 px-4">
              <Text className="block text-sm text-center text-red-400">
                {posterErr}
              </Text>
            </View>
          ) : null}

          {/* 弹层操作 */}
          <View className="flex flex-row gap-3 mt-5">
            <Button
              variant="outline"
              className="rounded-2xl px-5 h-10"
              style={{ borderColor: "rgba(255,246,236,0.4)" }}
              onClick={() => {
                setShowPoster(false);
                setPosterErr("");
              }}
            >
              <Text
                className="block text-sm"
                style={{ color: "rgba(255,250,243,0.9)" }}
              >
                关闭
              </Text>
            </Button>
            <Button
              variant="default"
              className="rounded-2xl px-5 h-10"
              style={{ backgroundColor: ACCENT_APRICOT, border: "none" }}
              disabled={posterSaving || posterDrawing || !posterPreview}
              onClick={() => {
                void handleSavePoster();
              }}
            >
              <Text className="block text-sm font-semibold text-white">
                {posterSaving ? "保存中…" : "保存到相册"}
              </Text>
            </Button>
          </View>
          <View className="mt-3">
            <Button
              openType="share"
              variant="ghost"
              className="rounded-2xl px-5 h-9"
            >
              <Text
                className="block text-xs"
                style={{ color: "rgba(255,250,243,0.65)" }}
              >
                分享给好友
              </Text>
            </Button>
          </View>
        </View>
      ) : null}

      {/* ---- 全局提示 ---- */}
      {genMessage ? (
        <View
          className="fixed top-24 left-1/2 -translate-x-1/2 z-50 rounded-xl px-4 py-2"
          style={{ backgroundColor: TEXT_BROWN }}
        >
          <Text className="block text-sm text-white">{genMessage}</Text>
        </View>
      ) : null}
    </View>
  );
}

/* ==================================================================== */
/* Canvas 文本折行                                                      */
/* ==================================================================== */

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number,
): string[] {
  const lines: string[] = [];
  let remaining = text;
  while (remaining.length > 0 && lines.length < maxLines) {
    let cut = remaining.length;
    while (cut > 0) {
      if (ctx.measureText(remaining.slice(0, cut)).width <= maxWidth) {
        break;
      }
      cut -= 1;
    }
    if (cut === 0) {
      cut = 1;
    }
    lines.push(remaining.slice(0, cut));
    remaining = remaining.slice(cut);
  }
  return lines;
}