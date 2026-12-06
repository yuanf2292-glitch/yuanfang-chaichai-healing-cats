import { useCallback, useEffect, useRef, useState } from "react";
import { View, Text } from "@tarojs/components";
import { useLoad, useCardTaro } from "@tarojs/taro";
import { Network } from "@/network";
import {
  extractOpenCardLoadData,
  resolveCardData,
  type CardData,
  type OpenCardLoadData,
} from "@/services/card-data";
import "./index.css";

const PREFER_URL = "/api/healing-card/prefer";

type Phase = "loading" | "ready" | "error";

export default function IndexPage() {
  const taroRef = useRef<openCardTaro>();
  const mountedRef = useRef(true);
  const bootstrappedRef = useRef(false);
  const loadDataRef = useRef<OpenCardLoadData>();
  const [cardData, setCardData] = useState<CardData | null>(null);
  const [phase, setPhase] = useState<Phase>("loading");
  const [activeSceneId, setActiveSceneId] = useState<string>("");

  useEffect(() => {
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const bootstrapCardData = useCallback(async () => {
    const taro = taroRef.current;
    if (!taro) {
      return;
    }

    const data = await resolveCardData(taro, loadDataRef.current);
    if (!mountedRef.current) {
      return;
    }
    if (data) {
      setCardData(data);
      setPhase("ready");
      const scenes = data.views?.home?.scenes ?? [];
      const preferred = data.userState?.preferredSceneId;
      const initial =
        preferred && scenes.some((s) => s.id === preferred)
          ? preferred
          : scenes[0]?.id ?? "";
      setActiveSceneId(initial);
    } else {
      setPhase("error");
    }
  }, []);

  const tryBootstrapCardData = useCallback(() => {
    if (bootstrappedRef.current || !taroRef.current) {
      return;
    }
    bootstrappedRef.current = true;
    void bootstrapCardData();
  }, [bootstrapCardData]);

  useLoad((...args: unknown[]) => {
    const query = args[0] as Record<string, unknown> | undefined;
    const data = args[1] as OpenCardLoadData | undefined;
    loadDataRef.current = extractOpenCardLoadData(query, data);
    tryBootstrapCardData();
  });

  useCardTaro((taro) => {
    taroRef.current = taro;
    tryBootstrapCardData();
  });

  const handleRetry = useCallback(() => {
    bootstrappedRef.current = false;
    setPhase("loading");
    void bootstrapCardData();
  }, [bootstrapCardData]);

  const handleSceneChange = useCallback(
    (sceneId: string) => {
      if (sceneId === activeSceneId) {
        return;
      }
      setActiveSceneId(sceneId);
      const taro = taroRef.current;
      if (!taro) {
        return;
      }
      Network.request(taro, {
        url: PREFER_URL,
        method: "POST",
        data: { sceneId },
      }).catch((error: unknown) => {
        console.warn("[healing-card] prefer report failed", error);
      });
    },
    [activeSceneId],
  );

  const home = cardData?.views?.home;
  const scenes = home?.scenes ?? [];
  const activeScene =
    scenes.find((s) => s.id === activeSceneId) ?? scenes[0] ?? null;
  const sampleLabel = home?.sampleLabel ?? "示例档案";
  const scoreLabel = home?.scoreLabel ?? "治愈指数";
  const sampleText = activeScene
    ? `${sampleLabel}：${activeScene.sampleRole} · ${scoreLabel} ${activeScene.sampleScore}`
    : "";

  return (
    <View className="widget-root">
      <View
        className="widget-body"
        __lynx_timing_flag="__lynx_timing_actual_fmp"
      >
        {phase === "loading" ? (
          <View className="healing-state">
            <Text className="healing-state-title">正在进入治愈世界…</Text>
          </View>
        ) : null}

        {phase === "error" ? (
          <View className="healing-state">
            <Text className="healing-state-title">治愈世界暂时没打开</Text>
            <Text className="healing-state-caption">稍后再来看看吧</Text>
            <View className="healing-retry" onClick={handleRetry}>
              <Text className="healing-retry-text">重新加载</Text>
            </View>
          </View>
        ) : null}

        {phase === "ready" && activeScene ? (
          <View className="healing-scene">
            <View
              className="healing-scene-image"
              style={{
                backgroundImage: `url(${activeScene.image})`,
                backgroundPosition: activeScene.imagePosition || "center",
              }}
            />
            <View className="healing-overlay">
              <Text className="healing-scene-name">{activeScene.name}</Text>
              <Text className="healing-scene-tagline">
                {activeScene.tagline}
              </Text>
              <View className="healing-sample">
                <Text className="healing-sample-text">{sampleText}</Text>
              </View>
              <View className="healing-chips">
                {scenes.map((scene) => (
                  <View
                    key={scene.id}
                    className={
                      scene.id === activeScene.id
                        ? "healing-chip healing-chip-active"
                        : "healing-chip"
                    }
                    onClick={() => handleSceneChange(scene.id)}
                  >
                    <Text className="healing-chip-text">{scene.name}</Text>
                  </View>
                ))}
              </View>
            </View>
          </View>
        ) : null}
      </View>
    </View>
  );
}