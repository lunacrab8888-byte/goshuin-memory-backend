import { ScrollView, Text, View, Pressable } from "react-native";

import { ScreenContainer } from "@/components/screen-container";

export default function SettingsScreen() {
  return (
    <ScreenContainer className="p-4">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View className="gap-4">
          <Text className="text-2xl font-bold text-foreground">
            設定
          </Text>

          {/* アプリ情報 */}
          <View className="bg-surface rounded-lg p-4 border border-border">
            <Text className="text-lg font-semibold text-foreground mb-2">
              アプリについて
            </Text>
            <Text className="text-sm text-muted mb-1">
              アプリ名: 御朱印MEMORY
            </Text>
            <Text className="text-sm text-muted">
              バージョン: 1.0.0
            </Text>
          </View>

          {/* 使い方 */}
          <View className="bg-surface rounded-lg p-4 border border-border">
            <Text className="text-lg font-semibold text-foreground mb-3">
              使い方
            </Text>
            <View className="gap-2">
              <View>
                <Text className="text-sm font-semibold text-foreground">
                  1. 御朱印を撮影
                </Text>
                <Text className="text-xs text-muted">
                  「追加」タブからカメラで御朱印を撮影するか、ギャラリーから選択します
                </Text>
              </View>
              <View>
                <Text className="text-sm font-semibold text-foreground">
                  2. AIが神社を特定
                </Text>
                <Text className="text-xs text-muted">
                  「分析する」ボタンをタップするとAIが神社を特定します
                </Text>
              </View>
              <View>
                <Text className="text-sm font-semibold text-foreground">
                  3. 情報を確認して保存
                </Text>
                <Text className="text-xs text-muted">
                  神社の情報を確認して「保存する」ボタンで記録を完成させます
                </Text>
              </View>
              <View>
                <Text className="text-sm font-semibold text-foreground">
                  4. 記録を振り返る
                </Text>
                <Text className="text-xs text-muted">
                  「記録一覧」タブでいつでも過去の参拝記録を確認できます
                </Text>
              </View>
            </View>
          </View>

          {/* プライバシー */}
          <View className="bg-surface rounded-lg p-4 border border-border">
            <Text className="text-lg font-semibold text-foreground mb-2">
              プライバシー
            </Text>
            <Text className="text-xs text-muted leading-relaxed">
              このアプリはすべてのデータをデバイスのローカルストレージに保存します。データはサーバーに送信されません。
            </Text>
          </View>

          {/* サポート */}
          <View className="bg-surface rounded-lg p-4 border border-border">
            <Text className="text-lg font-semibold text-foreground mb-2">
              サポート
            </Text>
            <Text className="text-xs text-muted leading-relaxed">
              ご不明な点やご要望がある場合は、アプリの開発者までお気軽にお問い合わせください。
            </Text>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
