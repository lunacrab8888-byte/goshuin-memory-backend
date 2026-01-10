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
                content: `You are an expert on Japanese shrines (神社). When given an image of a goshuin (御朱印), analyze it and extract the shrine information.
Return a JSON response with the following structure:
{
  "shrineName": "shrine name in Japanese",
  "location": "prefecture and city",
  "deities": ["deity 1", "deity 2"],
  "founded": "founding year or era",
  "history": "brief history of the shrine",
  "highlights": ["notable feature 1", "notable feature 2"]
}

If you cannot identify the shrine from the image, make a reasonable guess based on the goshuin design and provide plausible information.`,
              },
              {
                role: "user",
                content: [
                  {
                    type: "text" as const,
                    text: "Please analyze this goshuin image and provide shrine information in JSON format.",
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
