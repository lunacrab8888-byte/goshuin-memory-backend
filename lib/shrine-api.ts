export interface ShrineInfo {
  shrineName: string;
  location: string;
  deities: string[];
  founded: string;
  history: string;
  highlights: string[];
}

/**
 * ファイルURIをBase64文字列に変換
 */
export async function uriToBase64(uri: string): Promise<string> {
  try {
    const response = await fetch(uri);
    const blob = await response.blob();
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        resolve(base64.split(",")[1]); // "data:image/jpeg;base64," の部分を削除
      };
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  } catch (error) {
    console.error("Failed to convert URI to Base64:", error);
    throw error;
  }
}
