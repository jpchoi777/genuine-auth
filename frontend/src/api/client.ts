import axios, { AxiosInstance, AxiosError } from 'axios';
import type { ApiResponse, AuthResponse, LoginRequest, RegisterRequest, Product, CertificationResult, Manufacturer } from '../types';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api/v1';

class ApiClient {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // 요청 인터셉터: 토큰 자동 추가
    this.client.interceptors.request.use((config) => {
      const token = localStorage.getItem('token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    });

    // 응답 인터셉터: 에러 처리
    this.client.interceptors.response.use(
      (response) => response,
      (error: AxiosError) => {
        if (error.response?.status === 401) {
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          window.location.href = '/login';
        }
        return Promise.reject(error);
      }
    );
  }

  // 인증 API
  async login(data: LoginRequest): Promise<ApiResponse<AuthResponse>> {
    const response = await this.client.post('/auth/login', data);
    return response.data;
  }

  async register(data: RegisterRequest): Promise<ApiResponse<AuthResponse>> {
    const response = await this.client.post('/auth/register', data);
    return response.data;
  }

  async getProfile(): Promise<ApiResponse<User>> {
    const response = await this.client.get('/auth/profile');
    return response.data;
  }

  // 제품 API
  async getProducts(page = 1, limit = 20): Promise<ApiResponse<Product[]>> {
    const response = await this.client.get('/products', { params: { page, limit } });
    return response.data;
  }

  async getProduct(id: number): Promise<ApiResponse<Product>> {
    const response = await this.client.get(`/products/${id}`);
    return response.data;
  }

  async verifyProduct(code: string): Promise<ApiResponse<CertificationResult>> {
    const response = await this.client.post('/certifications/verify', { certification_code: code });
    return response.data;
  }

  // 제품 API
  async registerProduct(data: FormData): Promise<ApiResponse<any>> {
    const response = await this.client.post('/products', data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  }

  async getMyProducts(): Promise<ApiResponse<any>> {
    const response = await this.client.get('/products');
    return response.data;
  }

  async updateProduct(id: number, data: FormData): Promise<ApiResponse<any>> {
    const response = await this.client.put(`/products/${id}`, data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  }

  // 일반 HTTP 메서드 (Register.tsx에서 사용)
  async post(path: string, data?: any): Promise<any> {
    const response = await this.client.post(path, data);
    return response.data;
  }

  async get(path: string, params?: any): Promise<any> {
    const response = await this.client.get(path, { params });
    return response.data;
  }

  // 상태 확인
  async healthCheck(): Promise<ApiResponse<{ status: string }>> {
    const response = await this.client.get('/health');
    return response.data;
  }
}

export const api = new ApiClient();
