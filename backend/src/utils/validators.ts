import { z } from 'zod';

export const LocationSchema = z.object({
  name: z.string().min(1).max(255),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  address: z.string().optional(),
  type: z.string().min(1).max(50),
  imageUrl: z.string().url().optional(),
});

export const ClaimSchema = z.object({
  title: z.string().min(1).max(255),
  description: z.string().optional(),
  status: z.enum(['active', 'broken', 'repaired', 'verified']),
  severity: z.number().min(1).max(5),
  locationId: z.number().positive(),
  userId: z.string().optional(),
});

export const SignalSchema = z.object({
  deviceType: z.string().min(1).max(50),
  signalType: z.string().min(1).max(50),
  payload: z.record(z.any()),
  confidence: z.number().min(0).max(1).optional().default(0.5),
  locationId: z.number().positive(),
  claimId: z.number().positive().optional(),
  latitude: z.number().min(-90).max(90).optional(),
  longitude: z.number().min(-180).max(180).optional(),
});

export const SmsWebhookSchema = z.object({
  message: z.string().min(1),
  sender: z.string().min(1),
  timestamp: z.string().optional(),
});

export const AuditRequestSchema = z.object({
  locationId: z.number().positive(),
  claimId: z.number().positive().optional(),
});

export function validateInput<T>(schema: z.ZodSchema, data: unknown): T {
  return schema.parse(data) as T;
}

export function validateInputSafe<T>(
  schema: z.ZodSchema,
  data: unknown
): { success: boolean; data?: T; error?: string } {
  try {
    const validated = schema.parse(data);
    return { success: true, data: validated as T };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return {
        success: false,
        error: error.errors.map((e) => `${e.path.join('.')}: ${e.message}`).join('; '),
      };
    }
    return { success: false, error: 'Validation failed' };
  }
}
