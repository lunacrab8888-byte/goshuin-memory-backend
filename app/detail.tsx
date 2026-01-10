import { ScrollView, Text, View, Pressable, Alert, FlatList } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import * as ImagePicker from "expo-image-picker";
import { useState } from "react";

import { ScreenContainer } from "@/components/screen-container";
import { Image } from "expo-image";
import { useGosuinStorage } from "@/hooks/use-goshuin-storage";

export default function DetailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { records, deleteRecord, updateRecord } = useGosuinStorage();
  const [isAddingImage, setIsAddingImage] = useState(false);

  const recordId = params.id as string;
  const record = records.find((r) => r.id === recordId);

  if (!record) {
    return (
      <ScreenContainer className="p-4">
        <View className="flex-1 items-center justify-center">
          <Text className="text-muted">記録が見つかりません</Text>
          <Pressable
            onPress={() => router.back()}
            style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
          >
            <Text className="text-primary font-semibold mt-4">戻る</Text>
          </Pressable>
        </View>
      </ScreenContainer>
    );
  }

  const visitDate = new Date(record.visitDate);
  const dateStr = visitDate.toLocaleDateString("ja-JP", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const handleDelete = () => {
    Alert.alert(
      "削除確認",
      "この記録を削除しますか？",
      [
        {
          text: "キャンセル",
          onPress: () => {},
          style: "cancel",
        },
        {
          text: "削除",
          onPress: async () => {
            try {
              await deleteRecord(record.id);
              router.replace("/(tabs)");
            } catch (error) {
              Alert.alert("エラー", "記録の削除に失敗しました");
            }
          },
          style: "destructive",
        },
      ]
    );
  };

  const handleAddImage = async () => {
    try {
      setIsAddingImage(true);
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: false,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        const newImageUri = result.assets[0].uri;
        const updatedRecord = {
          ...record,
          additionalImages: [...(record.additionalImages || []), newImageUri],
        };
        await updateRecord(recordId, updatedRecord);
        Alert.alert("成功", "写真を追加しました");
      }
    } catch (error) {
      console.error("Failed to add image:", error);
      Alert.alert("エラー", "写真の追加に失敗しました");
    } finally {
      setIsAddingImage(false);
    }
  };

  const handleDeleteImage = (imageIndex: number) => {
    Alert.alert(
      "削除確認",
      "この写真を削除しますか？",
      [
        {
          text: "キャンセル",
          onPress: () => {},
          style: "cancel",
        },
        {
          text: "削除",
          onPress: async () => {
            try {
              const updatedImages = record.additionalImages.filter(
                (_, i) => i !== imageIndex
              );
              const updatedRecord = {
                ...record,
                additionalImages: updatedImages,
              };
              await updateRecord(recordId, updatedRecord);
              Alert.alert("成功", "写真を削除しました");
            } catch (error) {
              Alert.alert("エラー", "写真の削除に失敗しました");
            }
          },
          style: "destructive",
        },
      ]
    );
  };

  return (
    <ScreenContainer className="p-4">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View className="gap-4">
          {/* 戻るボタン */}
          <Pressable
            onPress={() => router.back()}
            style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
          >
            <Text className="text-primary font-semibold">← 戻る</Text>
          </Pressable>

          {/* メイン画像 */}
          <View className="bg-surface rounded-lg overflow-hidden border border-border">
            <Image
              source={{ uri: record.imageUri }}
              className="w-full aspect-square"
              contentFit="cover"
            />
          </View>

          {/* 神社名 */}
          <View>
            <Text className="text-2xl font-bold text-foreground">
              {record.shrineName}
            </Text>
            <Text className="text-base text-muted mt-1">
              {record.location}
            </Text>
          </View>

          {/* 参拝日 */}
          <View className="bg-surface rounded-lg p-3 border border-border">
            <Text className="text-sm text-muted">参拝日</Text>
            <Text className="text-base font-semibold text-foreground mt-1">
              {dateStr}
            </Text>
          </View>

          {/* 御祭神 */}
          <View>
            <Text className="text-lg font-semibold text-foreground mb-2">
              御祭神
            </Text>
            <View className="gap-1">
              {record.deities.map((deity, index) => (
                <Text key={index} className="text-sm text-foreground">
                  • {deity}
                </Text>
              ))}
            </View>
          </View>

          {/* 創建年 */}
          <View>
            <Text className="text-lg font-semibold text-foreground mb-1">
              創建
            </Text>
            <Text className="text-sm text-foreground">
              {record.founded}
            </Text>
          </View>

          {/* 歴史 */}
          <View>
            <Text className="text-lg font-semibold text-foreground mb-2">
              歴史
            </Text>
            <Text className="text-sm text-foreground leading-relaxed">
              {record.history}
            </Text>
          </View>

          {/* 見どころ */}
          <View>
            <Text className="text-lg font-semibold text-foreground mb-2">
              見どころ
            </Text>
            <View className="gap-1">
              {record.highlights.map((highlight, index) => (
                <Text key={index} className="text-sm text-foreground">
                  • {highlight}
                </Text>
              ))}
            </View>
          </View>

          {/* 追加写真セクション */}
          <View className="mt-4">
            <View className="flex-row items-center justify-between mb-3">
              <Text className="text-lg font-semibold text-foreground">
                参拝写真
              </Text>
              <Text className="text-sm text-muted">
                {record.additionalImages?.length || 0}枚
              </Text>
            </View>

            {/* 写真追加ボタン */}
            <Pressable
              onPress={handleAddImage}
              disabled={isAddingImage}
              style={({ pressed }) => [
                {
                  opacity: pressed ? 0.8 : 1,
                },
              ]}
            >
              <View className="bg-primary rounded-lg p-4 items-center">
                <Text className="text-white font-semibold">
                  {isAddingImage ? "追加中..." : "+ 写真を追加"}
                </Text>
              </View>
            </Pressable>

            {/* 追加写真ギャラリー */}
            {record.additionalImages && record.additionalImages.length > 0 && (
              <View className="mt-4 gap-3">
                {record.additionalImages.map((imageUri, index) => (
                  <View
                    key={index}
                    className="bg-surface rounded-lg overflow-hidden border border-border"
                  >
                    <Image
                      source={{ uri: imageUri }}
                      className="w-full aspect-video"
                      contentFit="cover"
                    />
                    <Pressable
                      onPress={() => handleDeleteImage(index)}
                      style={({ pressed }) => [
                        {
                          opacity: pressed ? 0.8 : 1,
                        },
                      ]}
                    >
                      <View className="bg-error p-2 items-center">
                        <Text className="text-white text-sm font-semibold">
                          削除
                        </Text>
                      </View>
                    </Pressable>
                  </View>
                ))}
              </View>
            )}
          </View>

          {/* 削除ボタン */}
          <Pressable
            onPress={handleDelete}
            style={({ pressed }) => [
              {
                opacity: pressed ? 0.8 : 1,
              },
            ]}
          >
            <View className="bg-error rounded-lg p-4 items-center mt-4">
              <Text className="text-white font-semibold">
                この記録を削除
              </Text>
            </View>
          </Pressable>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
