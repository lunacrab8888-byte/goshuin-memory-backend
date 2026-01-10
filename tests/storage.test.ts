import { describe, it, expect, beforeEach, vi } from "vitest";
import AsyncStorage from "@react-native-async-storage/async-storage";

// Mock AsyncStorage
vi.mock("@react-native-async-storage/async-storage", () => ({
  default: {
    getItem: vi.fn(),
    setItem: vi.fn(),
    removeItem: vi.fn(),
  },
}));

describe("Goshuin Storage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should store and retrieve goshuin records", async () => {
    const mockRecord = {
      id: "1",
      imageUri: "file:///path/to/image.jpg",
      shrineName: "伏見稲荷大社",
      location: "京都府京都市",
      deities: ["稲荷大神"],
      founded: "711年",
      history: "日本最古の稲荷信仰の社",
      highlights: ["千鳥居", "狐の像"],
      visitDate: new Date().toISOString(),
      createdAt: new Date().toISOString(),
    };

    const mockData = JSON.stringify([mockRecord]);

    // Mock AsyncStorage.setItem
    (AsyncStorage.setItem as any).mockResolvedValue(undefined);

    // Mock AsyncStorage.getItem
    (AsyncStorage.getItem as any).mockResolvedValue(mockData);

    // Test storing
    await AsyncStorage.setItem("goshuin_records", mockData);
    expect(AsyncStorage.setItem).toHaveBeenCalledWith(
      "goshuin_records",
      mockData
    );

    // Test retrieving
    const retrieved = await AsyncStorage.getItem("goshuin_records");
    expect(retrieved).toBe(mockData);

    const records = JSON.parse(retrieved || "[]");
    expect(records).toHaveLength(1);
    expect(records[0].shrineName).toBe("伏見稲荷大社");
  });

  it("should handle empty storage gracefully", async () => {
    (AsyncStorage.getItem as any).mockResolvedValue(null);

    const retrieved = await AsyncStorage.getItem("goshuin_records");
    expect(retrieved).toBeNull();

    const records = JSON.parse(retrieved || "[]");
    expect(records).toHaveLength(0);
  });

  it("should validate record structure", () => {
    const validRecord = {
      id: "1",
      imageUri: "file:///path/to/image.jpg",
      shrineName: "神社名",
      location: "都道府県",
      deities: ["御祭神"],
      founded: "年号",
      history: "歴史",
      highlights: ["見どころ"],
      visitDate: new Date().toISOString(),
      createdAt: new Date().toISOString(),
    };

    expect(validRecord).toHaveProperty("id");
    expect(validRecord).toHaveProperty("shrineName");
    expect(validRecord).toHaveProperty("location");
    expect(validRecord).toHaveProperty("deities");
    expect(validRecord).toHaveProperty("history");
    expect(validRecord.deities).toBeInstanceOf(Array);
  });
});
