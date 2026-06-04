// 사용자 타입
export type UserType = 'consumer' | 'manufacturer' | 'admin';

export interface User {
  id: number;
  email?: string;
  name: string;
  phone?: string;
  user_type: UserType;
  is_verified: boolean;
  birth_date?: string;
  address?: string;
  phone_verified?: boolean;
  company_email?: string;
  created_at: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  name: string;
  phone?: string;
  user_type: UserType;
}

export interface AuthResponse {
  user: User;
  token: string;
}

// 제품 타입
export interface Product {
  id: number;
  manufacturer_id: number;
  category_id?: number;
  name: string;
  model_number?: string;
  description?: string;
  price?: number;
  material?: string;
  origin_country: string;
  certification_code: string;
  qr_code_url?: string;
  image_urls: string[];
  is_active: boolean;
  created_at: string;
}

export interface CertificationResult {
  id: number;
  product_id: number;
  certification_code: string;
  certification_method: 'qr_scan' | 'nfc' | 'image_ai' | 'manual';
  is_valid: boolean;
  product?: Product;
  created_at: string;
}

// 제조사 타입
export interface Manufacturer {
  id: number;
  user_id: number;
  company_name: string;
  business_number: string;
  business_address: string;
  business_phone: string;
  ceo_name: string;
  company_email: string;
  email_verified: boolean;
  ceo_phone_verified: boolean;
  is_approved: boolean;
}

// API 응답 타입
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  total: number;
  page: number;
  limit: number;
}

// 폼 데이터 타입
export interface ProductRegistrationForm {
  name: string;
  model_number?: string;
  description?: string;
  price?: number;
  material?: string;
  origin_country: string;
  category_id?: number;
}

// 네비게이션 타입
export interface NavItem {
  label: string;
  path: string;
  icon?: string;
  roles?: UserType[];
}
