import { FlatList, Pressable, Text, View } from "react-native";
import { useRouter } from "expo-router";

import { ScreenContainer } from "@/components/screen-container";
import { useGosuinStorage } from "@/hooks/use-goshuin-storage";
import { Image } from "expo-image";

export default function HomeScreen() {
  const router = useRouter();
  const { records, isLoading } = useGosuinStorage();

  const handleRecordPress = (recordId: string) => {
    router.push({
      pathname: "/detail",
      params: { id: recordId },
    });
  };

  const renderRecord = ({ item }: any) => {
    const visitDate = new Date(item.visitDate);
    const dateStr = visitDate.toLocaleDateString("ja-JP", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });

    return (
      <Pressable
        onPress={() => handleRecordPress(item.id)}
        style={({ pressed }) => [
          {
            opacity: pressed ? 0.7 : 1,
          },
        ]}
      >
        <View className="bg-surface rounded-lg overflow-hidden mb-3 shadow-sm border border-border">
          <View className="flex-row">
            {/* 画像 */}
            <Image
              source={{ uri: item.imageUri }}
              className="w-24 h-24"
              contentFit="cover"
            />

            {/* 情報 */}
            <View className="flex-1 p-3 justify-between">
              <View>
                <Text className="text-base font-semibold text-foreground">
                  {item.shrineName}
                </Text>
                <Text className="text-sm text-muted mt-1">
                  {item.location}
                </Text>
              </View>
              <Text className="text-xs text-muted">
                参拝日: {dateStr}
              </Text>
            </View>
          </View>
        </View>
      </Pressable>
    );
  };

  const emptyComponent = (
    <View className="flex-1 items-center justify-center py-12">
      <Text className="text-lg text-muted text-center">
        まだ記録がありません
      </Text>
      <Text className="text-sm text-muted text-center mt-2">
        「追加」タブから御朱印を撮影して記録を作成してください
      </Text>
    </View>
  );

  return (
    <ScreenContainer className="p-4">
      <View className="flex-1">
        <Text className="text-2xl font-bold text-foreground mb-4">
          参拝記録
        </Text>

        {isLoading ? (
          <View className="flex-1 items-center justify-center">
            <Text className="text-muted">読み込み中...</Text>
          </View>
        ) : (
          <FlatList
            data={records}
            renderItem={renderRecord}
            keyExtractor={(item) => item.id}
            scrollEnabled={true}
            ListEmptyComponent={emptyComponent}
            contentContainerStyle={{
              flexGrow: 1,
            }}
          />
        )}
      </View>
    </ScreenContainer>
  );
}
