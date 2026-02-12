export interface Location {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  address?: string;
  type: string;
  imageUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Claim {
  id: number;
  title: string;
  description?: string;
  status: 'active' | 'broken' | 'repaired' | 'verified';
  severity: number;
  locationId: number;
  userId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Signal {
  id: number;
  deviceType: string;
  signalType: string;
  payload: Record<string, any>;
  confidence: number;
  locationId: number;
  claimId?: number;
  latitude?: number;
  longitude?: number;
  createdAt: string;
}

export interface Audit {
  id: number;
  confidence: number;
  reasoning: string;
  locationId: number;
  claimId?: number;
  createdAt: string;
  updatedAt: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  timestamp: string;
}
