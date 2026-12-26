import {
  Brand,
  CatalogStats,
  Category,
  CreateProductInput,
  Product,
} from './types';

const API_BASE = (import.meta.env.REACT_APP_API_URL || '/api').replace(/\/$/, '');

async function apiRequest<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers || {}),
    },
    ...init,
  });

  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try {
      const body = await response.json();
      if (Array.isArray(body?.message)) {
        message = body.message.join('. ');
      } else if (typeof body?.message === 'string') {
        message = body.message;
      }
    } catch {
      // Fall back to HTTP status message if response body is not JSON.
    }
    throw new Error(message);
  }

  return response.json() as Promise<T>;
}

export function fetchBrands(): Promise<Brand[]> {
  return apiRequest<Brand[]>('/brand');
}

export function fetchCategories(): Promise<Category[]> {
  return apiRequest<Category[]>('/category');
}

export function fetchProducts(): Promise<Product[]> {
  return apiRequest<Product[]>('/product');
}

export function fetchStats(): Promise<CatalogStats> {
  return apiRequest<CatalogStats>('/stats');
}

export function createProductRequest(
  payload: CreateProductInput
): Promise<Product> {
  return apiRequest<Product>('/product', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function deleteProductRequest(
  id: number
): Promise<{ deleted: boolean; id: number }> {
  return apiRequest<{ deleted: boolean; id: number }>(`/product/${id}`, {
    method: 'DELETE',
  });
}
