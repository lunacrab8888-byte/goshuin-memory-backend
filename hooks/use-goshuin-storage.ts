import AsyncStorage from "@react-native-async-storage/async-storage";
import { useCallback, useEffect, useState } from "react";

export interface GosuinRecord {
  id: string;
  imageUri: string;
  additionalImages: string[];
  shrineName: string;
  location: string;
  deities: string[];
  founded: string;
  history: string;
  highlights: string[];
  visitDate: string;
  createdAt: string;
}

const STORAGE_KEY = "goshuin_records";

export function useGosuinStorage() {
  const [records, setRecords] = useState<GosuinRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // ストレージから記録を読み込む
  const loadRecords = useCallback(async () => {
    try {
      setIsLoading(true);
      const data = await AsyncStorage.getItem(STORAGE_KEY);
      if (data) {
        setRecords(JSON.parse(data));
      } else {
        setRecords([]);
      }
    } catch (error) {
      console.error("Failed to load records:", error);
      setRecords([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // 記録を追加
  const addRecord = useCallback(
    async (record: Omit<GosuinRecord, "id" | "createdAt">) => {
      try {
        const newRecord: GosuinRecord = {
          ...record,
          id: Date.now().toString(),
          createdAt: new Date().toISOString(),
        };
        const updatedRecords = [newRecord, ...records];
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedRecords));
        setRecords(updatedRecords);
        return newRecord;
      } catch (error) {
        console.error("Failed to add record:", error);
        throw error;
      }
    },
    [records]
  );

  // 記録を削除
  const deleteRecord = useCallback(
    async (id: string) => {
      try {
        const updatedRecords = records.filter((r) => r.id !== id);
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedRecords));
        setRecords(updatedRecords);
      } catch (error) {
        console.error("Failed to delete record:", error);
        throw error;
      }
    },
    [records]
  );

  // 記録を更新
  const updateRecord = useCallback(
    async (id: string, updates: Partial<GosuinRecord>) => {
      try {
        const updatedRecords = records.map((r) =>
          r.id === id ? { ...r, ...updates } : r
        );
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedRecords));
        setRecords(updatedRecords);
      } catch (error) {
        console.error("Failed to update record:", error);
        throw error;
      }
    },
    [records]
  );

  // マウント時に記録を読み込む
  useEffect(() => {
    loadRecords();
  }, [loadRecords]);

  return {
    records,
    isLoading,
    addRecord,
    deleteRecord,
    updateRecord,
    loadRecords,
  };
}
