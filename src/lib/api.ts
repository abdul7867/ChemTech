import axios, { AxiosInstance, AxiosResponse, AxiosError } from 'axios'
import { ApiResponse } from '@/types'

const auth_token = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJ1c2VyXzE3NTg1MzUyODc3MzUiLCJlbWFpbCI6InVzZXJAZXhhbXBsZS5jb20iLCJ0ZW5hbnRJZCI6InRlbmFudF8xIiwicm9sZSI6ImFkbWluIiwicGVybWlzc2lvbnMiOlsiY3JlYXRlOm1hc3RlciIsInVwZGF0ZTptYXN0ZXIiLCJhcHByb3ZlOmlucHV0IiwiZ2VuZXJhdGU6cmVwb3J0Il0sInNlc3Npb25JZCI6IjZjZTQyYzYwLTUxZDEtNGVlYy1iMWFmLTRjZWZlZjllMGIwYyIsInRva2VuSWQiOiJmZTYwY2QwNi1hNGJkLTQyZGEtYTVkMi0wODM1ZmRiOGVhNTYiLCJ0eXBlIjoiYWNjZXNzIiwiaWF0IjoxNzU4NTM1Mjg3LCJleHAiOjE3NTg1MzYxODd9.jHRMUfHvJtvUvS6-A-fo2WMuhVplOGsHqLtZfIkFQn0'
class ApiClient {
  private client: AxiosInstance

  constructor() {
    this.client = axios.create({
      baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001/api/v1',
      timeout: 30000, // Increased timeout for development
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        'X-Tenant-ID': 'tenant_1', // Add tenant header
      },
    })

    this.setupInterceptors()
  }

  private setupInterceptors() {
    // Request interceptor
    this.client.interceptors.request.use(
      (config) => {
        // Add auth token if available
        const token = localStorage.getItem('auth_token') || 
                     auth_token || 
                     import.meta.env.VITE_API_AUTH_TOKEN ||
                     'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJ1c2VyXzE3NTg1MzUyODc3MzUiLCJlbWFpbCI6InVzZXJAZXhhbXBsZS5jb20iLCJ0ZW5hbnRJZCI6InRlbmFudF8xIiwicm9sZSI6ImFkbWluIiwicGVybWlzc2lvbnMiOlsiY3JlYXRlOm1hc3RlciIsInVwZGF0ZTptYXN0ZXIiLCJhcHByb3ZlOmlucHV0IiwiZ2VuZXJhdGU6cmVwb3J0IiwiY3JlYXRlOmlucHV0IiwidXBkYXRlOmlucHV0IiwiZGVsZXRlOmlucHV0IiwiY3JlYXRlOnByb2plY3QiLCJ1cGRhdGU6cHJvamVjdCJdLCJzZXNzaW9uSWQiOiI2Y2U0MmM2MC01MWQxLTRlZWMtYjFhZi00Y2VmZWY5ZTBiMGMiLCJ0b2tlbklkIjoiZmU2MGNkMDYtYTRiZC00MmRhLWE1ZDItMDgzNWZkYjhlYTU2IiwidHlwZSI6ImFjY2VzcyIsImlhdCI6MTc1ODUzNTI4NywiZXhwIjoxNzU4NTcxMjg3fQ.jHRMUfHvJtvUvS6-A-fo2WMuhVplOGsHqLtZfIkFQn0'
        
        if (token) {
          config.headers.Authorization = `Bearer ${token}`
        }

        // Add tenant ID
        config.headers['X-Tenant-ID'] = 'tenant_1'

        // Log requests in development
        if (import.meta.env.DEV) {
          console.log(`🚀 ${config.method?.toUpperCase()} ${config.baseURL}${config.url}`, {
            params: config.params,
            data: config.data,
            headers: config.headers
          })
        }

        return config
      },
      (error) => {
        console.error('Request error:', error)
        return Promise.reject(error)
      }
    )

    // Response interceptor
    this.client.interceptors.response.use(
      (response: AxiosResponse) => {
        // Log responses in development
        if (import.meta.env.DEV) {
          console.log(`✅ ${response.config.method?.toUpperCase()} ${response.config.url}`, response.data)
        }
        return response
      },
      (error: AxiosError) => {
        // Handle common errors
        if (error.response?.status === 401) {
          // Unauthorized - redirect to login
          localStorage.removeItem('auth_token')
          window.location.href = '/login'
        } else if (error.response?.status === 403) {
          // Forbidden
          console.error('Access forbidden')
        } else if (error.response?.status as number >= 500) {
          // Server error
          console.error('Server error:', error.response?.data)
        }

        // Log errors in development
        if (import.meta.env.DEV) {
          console.error(`❌ ${error.config?.method?.toUpperCase()} ${error.config?.url}`, error.response?.data)
        }

        return Promise.reject(error)
      }
    )
  }

  async get<T>(url: string, params?: any): Promise<ApiResponse<T>> {
    const response = await this.client.get(url, { params })
    return response.data
  }

  async post<T>(url: string, data?: any): Promise<ApiResponse<T>> {
    const response = await this.client.post(url, data)
    return response.data
  }

  async put<T>(url: string, data?: any): Promise<ApiResponse<T>> {
    const response = await this.client.put(url, data)
    return response.data
  }

  async patch<T>(url: string, data?: any): Promise<ApiResponse<T>> {
    const response = await this.client.patch(url, data)
    return response.data
  }

  async delete<T>(url: string): Promise<ApiResponse<T>> {
    const response = await this.client.delete(url)
    return response.data
  }
}

export const apiClient = new ApiClient()