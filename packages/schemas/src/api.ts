import type { TDailyStats, TSessionStats } from "./stats.js";

import { z } from "zod";

import { DailyStatsSchema, SessionStatsSchema } from "./stats.js";

export interface IApiErrorBody {
  error: {
    code: string;
    message: string;
  };
}

export const ImportDataSchema = z.object({
  sessions: z.array(SessionStatsSchema),
  dailyStats: z.array(DailyStatsSchema),
});

export type TImportDataBody = z.infer<typeof ImportDataSchema>;

export interface IExportDataResponse {
  sessions: TSessionStats[];
  dailyStats: TDailyStats[];
}

export const FeedbackSchema = z.object({
  message: z.string().trim().min(5).max(2000),
  name: z.string().max(200).optional(),
  email: z.string().max(320).optional(),
  url: z.string().max(2000).optional(),
  userAgent: z.string().max(1000).optional(),
});

export type TFeedbackBody = z.infer<typeof FeedbackSchema>;

export const ClientErrorSchema = z.object({
  error: z.object({
    message: z.string().min(1),
    stack: z.string().optional(),
  }),
  context: z.record(z.string(), z.string()).optional(),
});

export type TClientErrorBody = z.infer<typeof ClientErrorSchema>;

export interface IAvatarUploadResponse {
  photoURL: string;
}

export interface IOkResponse {
  ok: true;
}
