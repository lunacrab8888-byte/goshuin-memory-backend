import { ScrollView, Text, View, Pressable, Alert, TextInput, Modal, ActivityIndicator } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import * as ImagePicker from "expo-image-picker";
import { useState } from "react";
import DateTimePicker from "@react-native-community/datetimepicker"; // Web対応のため条件付きインポート

import { ScreenContainer } from "@/components/screen-container";
import { Image } from "expo-image";
import { useGosuinStorage } from "@/hooks/use-goshuin-storage";

export default function DetailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { records, deleteRecord, updateRecord } = useGosuinStorage();
  const [isAddingImage, setIsAddingImage] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editedRecord, setEditedRecord] = useState<any>(null);
  const [isSaving, setIsSaving] = useState(false);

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

  const handleDateChange = (event: any, selectedDate?: Date) => {
    if (selectedDate) {
      const updatedRecord = {
        ...record,
        visitDate: selectedDate.toISOString(),
      };
      updateRecord(recordId, updatedRecord);
      Alert.alert("成功", "参拝日を更新しました");
    }
    setShowDatePicker(false);
  };

  const handleOpenEditModal = () => {
    setEditedRecord({
      shrineName: record.shrineName,
      location: record.location,
      founded: record.founded,
      history: record.history,
      deities: record.deities.join(", "),
      highlights: record.highlights.join(", "),
    });
    setShowEditModal(true);
  };

  const handleSaveEdit = async () => {
    try {
      setIsSaving(true);
      const updatedRecord = {
        ...record,
        shrineName: editedRecord.shrineName,
        location: editedRecord.location,
        founded: editedRecord.founded,
        history: editedRecord.history,
        deities: editedRecord.deities
          .split(",")
          .map((d: string) => d.trim())
          .filter((d: string) => d),
        highlights: editedRecord.highlights
          .split(",")
          .map((h: string) => h.trim())
          .filter((h: string) => h),
      };
      await updateRecord(recordId, updatedRecord);
      Alert.alert("成功", "神社情報を更新しました");
      setShowEditModal(false);
    } catch (error) {
      Alert.alert("エラー", "更新に失敗しました");
    } finally {
      setIsSaving(false);
    }
  };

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
            <View className="flex-row items-center justify-between mt-2">
              <Text className="text-base font-semibold text-foreground">
                {dateStr}
              </Text>
              <Pressable
                onPress={() => setShowDatePicker(true)}
                style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
              >
                <Text className="text-primary text-sm font-semibold">編集</Text>
              </Pressable>
            </View>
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

          {/* 編集ボタン */}
          <Pressable
            onPress={handleOpenEditModal}
            style={({ pressed }) => [
              {
                opacity: pressed ? 0.8 : 1,
              },
            ]}
          >
            <View className="bg-primary bg-opacity-70 rounded-lg p-4 items-center mt-4">
              <Text className="text-white font-semibold">
                神社情報を編集
              </Text>
            </View>
          </Pressable>

          {/* 削除ボタン */}
          <Pressable
            onPress={handleDelete}
            style={({ pressed }) => [
              {
                opacity: pressed ? 0.8 : 1,
              },
            ]}
          >
            <View className="bg-error rounded-lg p-4 items-center">
              <Text className="text-white font-semibold">
                この記録を削除
              </Text>
            </View>
          </Pressable>
        </View>
      </ScrollView>

      {/* 編集モーダル */}
      <Modal
        visible={showEditModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowEditModal(false)}
      >
        <ScreenContainer className="p-4">
          <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
            <View className="gap-4">
              <Text className="text-2xl font-bold text-foreground">
                神社情報を編集
              </Text>

              {/* 神社名 */}
              <View>
                <Text className="text-sm font-semibold text-muted mb-2">
                  神社名
                </Text>
                <TextInput
                  value={editedRecord?.shrineName || ""}
                  onChangeText={(text) =>
                    setEditedRecord({ ...editedRecord, shrineName: text })
                  }
                  className="bg-surface rounded-lg px-4 py-3 text-foreground border border-border"
                  placeholder="神社名を入力"
                  placeholderTextColor="#687076"
                />
              </View>

              {/* 所在地 */}
              <View>
                <Text className="text-sm font-semibold text-muted mb-2">
                  所在地
                </Text>
                <TextInput
                  value={editedRecord?.location || ""}
                  onChangeText={(text) =>
                    setEditedRecord({ ...editedRecord, location: text })
                  }
                  className="bg-surface rounded-lg px-4 py-3 text-foreground border border-border"
                  placeholder="所在地を入力"
                  placeholderTextColor="#687076"
                />
              </View>

              {/* 御祭神 */}
              <View>
                <Text className="text-sm font-semibold text-muted mb-2">
                  御祭神（カンマ区切り）
                </Text>
                <TextInput
                  value={editedRecord?.deities || ""}
                  onChangeText={(text) =>
                    setEditedRecord({ ...editedRecord, deities: text })
                  }
                  className="bg-surface rounded-lg px-4 py-3 text-foreground border border-border"
                  placeholder="御祭神1, 御祭神2"
                  placeholderTextColor="#687076"
                  multiline
                />
              </View>

              {/* 創建 */}
              <View>
                <Text className="text-sm font-semibold text-muted mb-2">
                  創建
                </Text>
                <TextInput
                  value={editedRecord?.founded || ""}
                  onChangeText={(text) =>
                    setEditedRecord({ ...editedRecord, founded: text })
                  }
                  className="bg-surface rounded-lg px-4 py-3 text-foreground border border-border"
                  placeholder="創建年を入力"
                  placeholderTextColor="#687076"
                />
              </View>

              {/* 歴史 */}
              <View>
                <Text className="text-sm font-semibold text-muted mb-2">
                  歴史
                </Text>
                <TextInput
                  value={editedRecord?.history || ""}
                  onChangeText={(text) =>
                    setEditedRecord({ ...editedRecord, history: text })
                  }
                  className="bg-surface rounded-lg px-4 py-3 text-foreground border border-border"
                  placeholder="歴史を入力"
                  placeholderTextColor="#687076"
                  multiline
                  numberOfLines={4}
                />
              </View>

              {/* 見どころ */}
              <View>
                <Text className="text-sm font-semibold text-muted mb-2">
                  見どころ（カンマ区切り）
                </Text>
                <TextInput
                  value={editedRecord?.highlights || ""}
                  onChangeText={(text) =>
                    setEditedRecord({ ...editedRecord, highlights: text })
                  }
                  className="bg-surface rounded-lg px-4 py-3 text-foreground border border-border"
                  placeholder="見どころ1, 見どころ2"
                  placeholderTextColor="#687076"
                  multiline
                />
              </View>

              {/* 保存ボタン */}
              <Pressable
                onPress={handleSaveEdit}
                disabled={isSaving}
                style={({ pressed }) => [
                  {
                    opacity: pressed ? 0.8 : 1,
                  },
                ]}
              >
                <View className="bg-primary rounded-lg p-4 items-center flex-row justify-center gap-2">
                  {isSaving && (
                    <ActivityIndicator color="white" size="small" />
                  )}
                  <Text className="text-white font-semibold">
                    {isSaving ? "保存中..." : "保存"}
                  </Text>
                </View>
              </Pressable>

              {/* キャンセルボタン */}
              <Pressable
                onPress={() => setShowEditModal(false)}
                style={({ pressed }) => [
                  {
                    opacity: pressed ? 0.8 : 1,
                  },
                ]}
              >
                <View className="bg-surface rounded-lg p-4 items-center border border-border">
                  <Text className="text-foreground font-semibold">
                    キャンセル
                  </Text>
                </View>
              </Pressable>
            </View>
          </ScrollView>
        </ScreenContainer>
      </Modal>
    </ScreenContainer>
  );
}
