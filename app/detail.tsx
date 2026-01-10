import { ScrollView, Text, View, Pressable, Alert } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";

import { ScreenContainer } from "@/components/screen-container";
import { Image } from "expo-image";
import { useGosuinStorage } from "@/hooks/use-goshuin-storage";

export default function DetailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { records, deleteRecord } = useGosuinStorage();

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

          {/* 画像 */}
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
