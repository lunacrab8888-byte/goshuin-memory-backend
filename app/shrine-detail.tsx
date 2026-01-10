import { ScrollView, Text, View, Pressable, ActivityIndicator, TextInput, Modal, Alert } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import DateTimePicker from "@react-native-community/datetimepicker";

import { ScreenContainer } from "@/components/screen-container";
import { Image } from "expo-image";
import { useGosuinStorage } from "@/hooks/use-goshuin-storage";

export default function ShrineDetailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { addRecord } = useGosuinStorage();
  const [isSaving, setIsSaving] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [visitDate, setVisitDate] = useState(new Date());

  const imageUri = params.imageUri as string;
  const shrineName = params.shrineName as string;
  const location = params.location as string;
  const deities = JSON.parse(params.deities as string) as string[];
  const founded = params.founded as string;
  const history = params.history as string;
  const highlights = JSON.parse(params.highlights as string) as string[];

  const handleDateChange = (event: any, selectedDate?: Date) => {
    if (selectedDate) {
      setVisitDate(selectedDate);
    }
    setShowDatePicker(false);
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString("ja-JP", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const handleSave = async () => {
    try {
      setIsSaving(true);
      await addRecord({
        imageUri,
        additionalImages: [],
        shrineName,
        location,
        deities,
        founded,
        history,
        highlights,
        visitDate: visitDate.toISOString(),
      });

      // ホーム画面に戻る
      router.replace("/(tabs)");
    } catch (error) {
      console.error("Failed to save record:", error);
      alert("記録の保存に失敗しました");
    } finally {
      setIsSaving(false);
    }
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

          {/* 分析結果の説明 */}
          <View className="bg-primary bg-opacity-10 rounded-lg p-4 border border-primary border-opacity-30">
            <Text className="text-sm text-primary font-semibold mb-1">
              ✓ 分析完了
            </Text>
            <Text className="text-sm text-foreground leading-relaxed">
              AIが御朱印の画像から神社を特定しました。以下の情報が自動取得されています。内容を確認して「この記録を保存する」をタップしてください。
            </Text>
          </View>

          {/* 画像 */}
          <View className="bg-surface rounded-lg overflow-hidden border border-border">
            <Image
              source={{ uri: imageUri }}
              className="w-full aspect-square"
              contentFit="cover"
            />
          </View>

          {/* 神社名 */}
          <View>
            <Text className="text-2xl font-bold text-foreground">
              {shrineName}
            </Text>
            <Text className="text-base text-muted mt-1">
              {location}
            </Text>
          </View>

          {/* 参拝日 */}
          <View>
            <Text className="text-lg font-semibold text-foreground mb-2">
              参拝日
            </Text>
            <Pressable
              onPress={() => setShowDatePicker(true)}
              style={({ pressed }) => [
                {
                  opacity: pressed ? 0.7 : 1,
                },
              ]}
            >
              <View className="bg-surface rounded-lg p-3 border border-border flex-row items-center justify-between">
                <Text className="text-base text-foreground font-semibold">
                  {formatDate(visitDate)}
                </Text>
                <Text className="text-primary text-sm">変更</Text>
              </View>
            </Pressable>
          </View>

          {/* 日付ピッカー */}
          {showDatePicker && (
            <DateTimePicker
              value={visitDate}
              mode="date"
              display="spinner"
              onChange={handleDateChange}
              textColor="#11181C"
            />
          )}

          {/* 御祭神 */}
          <View>
            <Text className="text-lg font-semibold text-foreground mb-2">
              御祭神
            </Text>
            <View className="gap-1">
              {deities.map((deity, index) => (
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
              {founded}
            </Text>
          </View>

          {/* 歴史 */}
          <View>
            <Text className="text-lg font-semibold text-foreground mb-2">
              歴史
            </Text>
            <Text className="text-sm text-foreground leading-relaxed">
              {history}
            </Text>
          </View>

          {/* 見どころ */}
          <View>
            <Text className="text-lg font-semibold text-foreground mb-2">
              見どころ
            </Text>
            <View className="gap-1">
              {highlights.map((highlight, index) => (
                <Text key={index} className="text-sm text-foreground">
                  • {highlight}
                </Text>
              ))}
            </View>
          </View>

          {/* 保存ボタン */}
          <Pressable
            onPress={handleSave}
            disabled={isSaving}
            style={({ pressed }) => [
              {
                opacity: pressed ? 0.8 : 1,
              },
            ]}
          >
            <View className="bg-primary rounded-lg p-4 items-center flex-row justify-center gap-2 mt-4">
              {isSaving && (
                <ActivityIndicator color="white" size="small" />
              )}
              <Text className="text-white font-semibold text-base">
                {isSaving ? "保存中..." : "この記録を保存する"}
              </Text>
            </View>
          </Pressable>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
