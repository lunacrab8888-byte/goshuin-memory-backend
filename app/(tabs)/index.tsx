import { FlatList, Pressable, Text, View, TextInput } from "react-native";
import { useRouter } from "expo-router";
import { useState, useMemo } from "react";

import { ScreenContainer } from "@/components/screen-container";
import { useGosuinStorage } from "@/hooks/use-goshuin-storage";
import { Image } from "expo-image";

export default function HomeScreen() {
  const router = useRouter();
  const { records, isLoading } = useGosuinStorage();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedMonth, setSelectedMonth] = useState<string | null>(null);

  // 検索とフィルタリング
  const filteredRecords = useMemo(() => {
    let filtered = records;

    // 神社名と所在地で検索
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (record) =>
          record.shrineName.toLowerCase().includes(query) ||
          record.location.toLowerCase().includes(query)
      );
    }

    // 参拝月でフィルター
    if (selectedMonth) {
      filtered = filtered.filter((record) => {
        const visitDate = new Date(record.visitDate);
        const recordMonth = `${visitDate.getFullYear()}-${String(
          visitDate.getMonth() + 1
        ).padStart(2, "0")}`;
        return recordMonth === selectedMonth;
      });
    }

    return filtered;
  }, [records, searchQuery, selectedMonth]);

  // 利用可能な月を取得
  const availableMonths = useMemo(() => {
    const months = new Set<string>();
    records.forEach((record) => {
      const visitDate = new Date(record.visitDate);
      const month = `${visitDate.getFullYear()}-${String(
        visitDate.getMonth() + 1
      ).padStart(2, "0")}`;
      months.add(month);
    });
    return Array.from(months).sort().reverse();
  }, [records]);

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
        <View className="bg-surface rounded-2xl overflow-hidden mb-3 shadow-sm border border-border">
          <View className="flex-row">
            {/* 画像 */}
            <Image
              source={{ uri: item.imageUri }}
              className="w-24 h-24 rounded-2xl"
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
      <View className="mb-4">
        <Text className="text-6xl text-center">🌙</Text>
      </View>
      <Text className="text-lg text-muted text-center">
        {searchQuery || selectedMonth ? "該当する記録がありません" : "まだ記録がありません"}
      </Text>
      <Text className="text-sm text-muted text-center mt-2">
        {searchQuery || selectedMonth
          ? "検索条件を変更してみてください"
          : "「追加」タブから御朱印を撮影して記録を作成してください"}
      </Text>
    </View>
  );

  const formatMonth = (monthStr: string) => {
    const [year, month] = monthStr.split("-");
    return `${year}年${parseInt(month)}月`;
  };

  return (
    <ScreenContainer className="p-4">
      <View className="flex-1">
        {/* ヘッダー */}
        <View className="mb-6">
          <View className="flex-row items-center gap-2 mb-2">
            <Text className="text-3xl">🌙</Text>
            <Text className="text-2xl font-bold text-foreground">
              参拝記録
            </Text>
          </View>
          <Text className="text-sm text-muted">
            月の光に照らされた参拝の思い出
          </Text>
        </View>

        {/* 検索ボックス */}
        <View className="mb-4">
          <TextInput
            placeholder="神社名や所在地で検索..."
            placeholderTextColor="#7B68A6"
            value={searchQuery}
            onChangeText={setSearchQuery}
            className="bg-surface rounded-xl px-4 py-3 text-foreground border border-border"
          />
        </View>

        {/* 月フィルター */}
        {availableMonths.length > 0 && (
          <View className="mb-4">
            <FlatList
              horizontal
              data={availableMonths}
              renderItem={({ item }) => (
                <Pressable
                  onPress={() =>
                    setSelectedMonth(selectedMonth === item ? null : item)
                  }
                  style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
                >
                  <View
                    className={`px-4 py-2 rounded-full mr-2 border ${
                      selectedMonth === item
                        ? "bg-primary border-primary"
                        : "bg-surface border-border"
                    }`}
                  >
                    <Text
                      className={
                        selectedMonth === item
                          ? "text-white font-semibold"
                          : "text-foreground"
                      }
                    >
                      {formatMonth(item)}
                    </Text>
                  </View>
                </Pressable>
              )}
              keyExtractor={(item) => item}
              scrollEnabled={true}
              showsHorizontalScrollIndicator={false}
            />
          </View>
        )}

        {isLoading ? (
          <View className="flex-1 items-center justify-center">
            <Text className="text-muted">読み込み中...</Text>
          </View>
        ) : (
          <FlatList
            data={filteredRecords}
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
