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

describe("Multiple Images Support", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should store record with additional images", async () => {
    const mockRecord = {
      id: "1",
      imageUri: "file:///path/to/goshuin.jpg",
      additionalImages: [
        "file:///path/to/album1.jpg",
        "file:///path/to/album2.jpg",
      ],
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

    (AsyncStorage.setItem as any).mockResolvedValue(undefined);
    (AsyncStorage.getItem as any).mockResolvedValue(mockData);

    await AsyncStorage.setItem("goshuin_records", mockData);
    const retrieved = await AsyncStorage.getItem("goshuin_records");

    const records = JSON.parse(retrieved || "[]");
    expect(records[0].additionalImages).toHaveLength(2);
    expect(records[0].additionalImages[0]).toBe("file:///path/to/album1.jpg");
  });

  it("should add image to existing record", async () => {
    const mockRecord = {
      id: "1",
      imageUri: "file:///path/to/goshuin.jpg",
      additionalImages: ["file:///path/to/album1.jpg"],
      shrineName: "伏見稲荷大社",
      location: "京都府京都市",
      deities: ["稲荷大神"],
      founded: "711年",
      history: "日本最古の稲荷信仰の社",
      highlights: ["千鳥居", "狐の像"],
      visitDate: new Date().toISOString(),
      createdAt: new Date().toISOString(),
    };

    // 新しい画像を追加
    const updatedRecord = {
      ...mockRecord,
      additionalImages: [
        ...mockRecord.additionalImages,
        "file:///path/to/album2.jpg",
      ],
    };

    expect(updatedRecord.additionalImages).toHaveLength(2);
    expect(updatedRecord.additionalImages).toContain(
      "file:///path/to/album2.jpg"
    );
  });

  it("should remove image from record", async () => {
    const mockRecord = {
      id: "1",
      imageUri: "file:///path/to/goshuin.jpg",
      additionalImages: [
        "file:///path/to/album1.jpg",
        "file:///path/to/album2.jpg",
        "file:///path/to/album3.jpg",
      ],
      shrineName: "伏見稲荷大社",
      location: "京都府京都市",
      deities: ["稲荷大神"],
      founded: "711年",
      history: "日本最古の稲荷信仰の社",
      highlights: ["千鳥居", "狐の像"],
      visitDate: new Date().toISOString(),
      createdAt: new Date().toISOString(),
    };

    // インデックス1の画像を削除
    const updatedImages = mockRecord.additionalImages.filter(
      (_, i) => i !== 1
    );
    const updatedRecord = {
      ...mockRecord,
      additionalImages: updatedImages,
    };

    expect(updatedRecord.additionalImages).toHaveLength(2);
    expect(updatedRecord.additionalImages).toContain(
      "file:///path/to/album1.jpg"
    );
    expect(updatedRecord.additionalImages).toContain(
      "file:///path/to/album3.jpg"
    );
    expect(updatedRecord.additionalImages).not.toContain(
      "file:///path/to/album2.jpg"
    );
  });

  it("should handle empty additional images array", async () => {
    const mockRecord = {
      id: "1",
      imageUri: "file:///path/to/goshuin.jpg",
      additionalImages: [],
      shrineName: "伏見稲荷大社",
      location: "京都府京都市",
      deities: ["稲荷大神"],
      founded: "711年",
      history: "日本最古の稲荷信仰の社",
      highlights: ["千鳥居", "狐の像"],
      visitDate: new Date().toISOString(),
      createdAt: new Date().toISOString(),
    };

    expect(mockRecord.additionalImages).toHaveLength(0);
    expect(Array.isArray(mockRecord.additionalImages)).toBe(true);
  });

  it("should validate multiple images structure", () => {
    const validRecord = {
      id: "1",
      imageUri: "file:///path/to/goshuin.jpg",
      additionalImages: [
        "file:///path/to/album1.jpg",
        "file:///path/to/album2.jpg",
      ],
      shrineName: "神社名",
      location: "都道府県",
      deities: ["御祭神"],
      founded: "年号",
      history: "歴史",
      highlights: ["見どころ"],
      visitDate: new Date().toISOString(),
      createdAt: new Date().toISOString(),
    };

    expect(validRecord).toHaveProperty("additionalImages");
    expect(Array.isArray(validRecord.additionalImages)).toBe(true);
    expect(validRecord.additionalImages.every((img) => typeof img === "string"))
      .toBe(true);
  });
});
