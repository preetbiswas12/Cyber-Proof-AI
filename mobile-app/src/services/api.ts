import axios, { AxiosInstance, AxiosError } from 'axios';
import Constants from 'expo-constants';
import { ApiResponse } from '../types/index';

class ApiClient {
  private client: AxiosInstance;
  private baseURL: string;

  constructor() {
    this.baseURL =
      process.env.EXPO_PUBLIC_API_URL ||
      `http://${Constants.expoConfig?.extra?.API_HOST || '192.168.1.100'}:3000`;

    this.client = axios.create({
      baseURL: this.baseURL,
      timeout: 15000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Request interceptor
    this.client.interceptors.request.use(
      (config) => {
        console.log(`📤 ${config.method?.toUpperCase()} ${config.url}`);
        return config;
      },
      (error) => {
        console.error('Request error:', error);
        return Promise.reject(error);
      }
    );

    // Response interceptor
    this.client.interceptors.response.use(
      (response) => {
        console.log(`✅ ${response.status} ${response.config.url}`);
        return response;
      },
      (error: AxiosError) => {
        console.error('Response error:', error.message);
        return Promise.reject(error);
      }
    );
  }

  // Locations
  async getLocations(page = 0, type?: string) {
    const response = await this.client.get<ApiResponse<any>>('/api/locations', {
      params: { skip: page * 20, take: 20, type },
    });
    return response.data;
  }

  async getLocation(id: number) {
    const response = await this.client.get<ApiResponse<any>>(`/api/locations/${id}`);
    return response.data;
  }

  async createLocation(data: any) {
    const response = await this.client.post<ApiResponse<any>>('/api/locations', data);
    return response.data;
  }

  // Claims
  async getClaims(locationId?: number, status?: string) {
    const response = await this.client.get<ApiResponse<any>>('/api/claims', {
      params: { locationId, status },
    });
    return response.data;
  }

  async getClaim(id: number) {
    const response = await this.client.get<ApiResponse<any>>(`/api/claims/${id}`);
    return response.data;
  }

  async createClaim(data: any) {
    const response = await this.client.post<ApiResponse<any>>('/api/claims', data);
    return response.data;
  }

  async updateClaim(id: number, data: any) {
    const response = await this.client.patch<ApiResponse<any>>(`/api/claims/${id}`, data);
    return response.data;
  }

  // Signals
  async getSignals(locationId?: number, deviceType?: string) {
    const response = await this.client.get<ApiResponse<any>>('/api/signals', {
      params: { locationId, deviceType },
    });
    return response.data;
  }

  async submitSignal(data: any) {
    const response = await this.client.post<ApiResponse<any>>('/api/signals', data);
    return response.data;
  }

  async submitSignalsBulk(data: any[]) {
    const response = await this.client.post<ApiResponse<any>>('/api/signals/bulk', data);
    return response.data;
  }

  // Audits
  async analyzeLocation(locationId: number, claimId?: number) {
    const response = await this.client.post<ApiResponse<any>>('/api/audits/analyze', {
      locationId,
      claimId,
    });
    return response.data;
  }

  async getAudits(locationId?: number) {
    const response = await this.client.get<ApiResponse<any>>('/api/audits', {
      params: { locationId },
    });
    return response.data;
  }

  // Health
  async healthCheck() {
    const response = await this.client.get('/health');
    return response.data;
  }
}

export const apiClient = new ApiClient();
