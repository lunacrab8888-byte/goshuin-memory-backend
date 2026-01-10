import { z } from "zod";
import { COOKIE_NAME } from "../shared/const.js";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { invokeLLM } from "./_core/llm";

export const appRouter = router({
  // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // 御朱印分析API
  shrine: router({
    analyzeShrineImage: publicProcedure
      .input(
        z.object({
          image: z.string().describe("Base64 encoded image string"),
        })
      )
      .mutation(async ({ input }) => {
        try {
          // Base64をデータURLに変換
          const imageDataUrl = `data:image/jpeg;base64,${input.image}`;

          // LLMで画像を分析
          const response = await invokeLLM({
            messages: [
              {
                role: "system",
                content: `あなたは日本の神社の専門家です。御朱印の画像が与えられたら、それを分析して神社の情報を抽出してください。

以下の構造のJSON形式で回答してください。すべての情報は日本語で記述してください：
{
  "shrineName": "神社名（日本語）",
  "location": "都道府県と市区町村",
  "deities": ["御祭神1", "御祭神2"],
  "founded": "創建年または年号",
  "history": "神社の簡潔な歴史（日本語で100-200字程度）",
  "highlights": ["見どころ1", "見どころ2"]
}

重要：すべての情報は必ず日本語で記述してください。英語は使用しないでください。`,
              },
              {
                role: "user",
                content: [
                  {
                    type: "text" as const,
                    text: "この御朱印画像を分析して、神社情報をJSON形式で提供してください。必ず日本語で回答してください。",
                  },
                  {
                    type: "image_url" as const,
                    image_url: {
                      url: imageDataUrl,
                    },
                  },
                ] as any,
              },
            ],
            response_format: {
              type: "json_object" as const,
            } as any,
          });

          // レスポンスをパース
          const content = response.choices[0].message.content as string;
          const shrineInfo = JSON.parse(content);

          return {
            shrineName: shrineInfo.shrineName || "不明な神社",
            location: shrineInfo.location || "不明",
            deities: Array.isArray(shrineInfo.deities)
              ? shrineInfo.deities
              : ["不明"],
            founded: shrineInfo.founded || "不明",
            history: shrineInfo.history || "情報がありません",
            highlights: Array.isArray(shrineInfo.highlights)
              ? shrineInfo.highlights
              : [],
          };
        } catch (error) {
          console.error("Failed to analyze shrine image:", error);
          throw new Error("御朱印の分析に失敗しました");
        }
      }),
  }),
});

export type AppRouter = typeof appRouter;
