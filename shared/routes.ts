import { z } from 'zod';
import { sessions } from './schema';

export const errorSchemas = {
  internal: z.object({
    message: z.string(),
  }),
};

export const api = {
  sessions: {
    list: {
      method: 'GET' as const,
      path: '/api/sessions',
      responses: {
        200: z.array(z.custom<typeof sessions.$inferSelect>()),
      },
    },
    stats: {
      method: 'GET' as const,
      path: '/api/stats',
      responses: {
        200: z.object({
          total: z.number(),
          wins: z.number(),
          losses: z.number(),
          winRate: z.number(),
        }),
      },
    },
    prediction: {
      method: 'GET' as const,
      path: '/api/prediction',
      responses: {
        200: z.object({
          prediction: z.enum(['T', 'X']),
          confidence: z.number(),
        }),
      },
    },
    nextSessionId: {
      method: 'GET' as const,
      path: '/api/next-session-id',
      responses: {
        200: z.object({
          sessionId: z.number(),
        }),
      },
    },
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
