import { ScrollView, Text, View, Pressable, ActivityIndicator } from "react-native";
import { useState } from "react";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";

import { ScreenContainer } from "@/components/screen-container";
import { Image } from "expo-image";
import { uriToBase64 } from "@/lib/shrine-api";
import { trpc } from "@/lib/trpc";

export default function AddScreen() {
  const router = useRouter();
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const analyzeMutation = trpc.shrine.analyzeShrineImage.useMutation();

  const pickImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled) {
        setSelectedImage(result.assets[0].uri);
        setError(null);
      }
    } catch (err) {
      setError("画像の選択に失敗しました");
      console.error(err);
    }
  };

  const takePhoto = async () => {
    try {
      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled) {
        setSelectedImage(result.assets[0].uri);
        setError(null);
      }
    } catch (err) {
      setError("カメラの起動に失敗しました");
      console.error(err);
    }
  };

  const analyzeImage = async () => {
    if (!selectedImage) return;

    try {
      setError(null);
      const base64Image = await uriToBase64(selectedImage);
      
      const shrineInfo = await analyzeMutation.mutateAsync({
        image: base64Image,
      });

      // 詳細画面に遷移
      router.push({
        pathname: "/shrine-detail",
        params: {
          imageUri: selectedImage,
          shrineName: shrineInfo.shrineName,
          location: shrineInfo.location,
          deities: JSON.stringify(shrineInfo.deities),
          founded: shrineInfo.founded,
          history: shrineInfo.history,
          highlights: JSON.stringify(shrineInfo.highlights),
        },
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : "分析に失敗しました";
      setError(message);
      console.error("Analysis error:", err);
    }
  };

  return (
    <ScreenContainer className="p-4">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View className="flex-1 gap-4">
          {/* ヘッダー */}
          <View className="mb-2">
            <View className="flex-row items-center gap-2 mb-2">
              <Text className="text-3xl">✨</Text>
              <Text className="text-2xl font-bold text-foreground">
                御朱印を追加
              </Text>
            </View>
            <Text className="text-sm text-muted">
              月の光に照らされた新しい思い出を記録
            </Text>
          </View>

          {/* 画像プレビュー */}
          {selectedImage ? (
            <View className="bg-surface rounded-2xl overflow-hidden border-2 border-primary shadow-sm">
              <Image
                source={{ uri: selectedImage }}
                className="w-full aspect-square"
                contentFit="cover"
              />
            </View>
          ) : (
            <View className="bg-surface rounded-2xl border-2 border-dashed border-primary/30 items-center justify-center aspect-square">
              <View className="items-center gap-2">
                <Text className="text-4xl">🌙</Text>
                <Text className="text-muted text-center">
                  画像を選択してください
                </Text>
              </View>
            </View>
          )}

          {/* エラーメッセージ */}
          {error && (
            <View className="bg-error/10 rounded-xl p-3 border border-error">
              <Text className="text-error text-sm">{error}</Text>
            </View>
          )}

          {/* ボタン */}
          <View className="gap-3">
            <Pressable
              onPress={takePhoto}
              disabled={analyzeMutation.isPending}
              style={({ pressed }) => [
                {
                  opacity: pressed ? 0.8 : 1,
                },
              ]}
            >
              <View className="bg-primary rounded-xl p-4 items-center">
                <Text className="text-white font-semibold">
                  📷 カメラで撮影
                </Text>
              </View>
            </Pressable>

            <Pressable
              onPress={pickImage}
              disabled={analyzeMutation.isPending}
              style={({ pressed }) => [
                {
                  opacity: pressed ? 0.8 : 1,
                },
              ]}
            >
              <View className="bg-surface rounded-xl p-4 items-center border-2 border-primary/30">
                <Text className="text-foreground font-semibold">
                  🖼️ ギャラリーから選択
                </Text>
              </View>
            </Pressable>

            {selectedImage && (
            <Pressable
              onPress={analyzeImage}
              disabled={analyzeMutation.isPending}
                style={({ pressed }) => [
                  {
                    opacity: pressed ? 0.8 : 1,
                  },
                ]}
              >
                <View className="bg-primary rounded-xl p-4 items-center flex-row justify-center gap-2">
            {analyzeMutation.isPending && (
                <ActivityIndicator color="white" size="small" />
              )}
              <Text className="text-white font-semibold">
                {analyzeMutation.isPending ? "分析中..." : "✨ 分析する"}
              </Text>
                </View>
              </Pressable>
            )}
          </View>

          <Text className="text-xs text-muted text-center mt-4">
            御朱印の写真をアップロードすると、AIが神社を特定して情報を取得します
          </Text>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
