export interface LocationInput {
  name: string;
  latitude: number;
  longitude: number;
  address?: string;
  type: string;
  imageUrl?: string;
}

export interface ClaimInput {
  title: string;
  description?: string;
  status: 'active' | 'broken' | 'repaired' | 'verified';
  severity: number;
  locationId: number;
  userId?: string;
}

export interface SignalInput {
  deviceType: string;
  signalType: string;
  payload: Record<string, any>;
  confidence?: number;
  locationId: number;
  claimId?: number;
  latitude?: number;
  longitude?: number;
}

export interface AuditRequest {
  locationId: number;
  claimId?: number;
}

export interface SmsWebhookPayload {
  message: string;
  sender: string;
  timestamp?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  timestamp: string;
}

export interface AiAnalysisResult {
  confidence: number;
  reasoning: string;
  recommendation: string;
}
