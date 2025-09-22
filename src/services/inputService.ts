import { apiClient } from '@/lib/api'
import { EquipmentCost, PaginatedResponse } from '@/types'

export const inputService = {
  // Equipment Cost - Updated to match backend endpoints
  async getEquipmentCosts(params?: {
    projectId?: string
    versionId?: string
    page?: number
    limit?: number
    sortBy?: string
    sortOrder?: 'asc' | 'desc'
  }): Promise<PaginatedResponse<EquipmentCost>> {
    const response = await apiClient.get<{
      success: boolean;
      data: {
        items: EquipmentCost[];
        pagination: {
          page: number;
          limit: number;
          total: number;
          pages: number;
        };
      };
    }>('/inputs/equipmentCost', params)
    
    // Transform backend response to match frontend expectations
    return {
      data: response.data.data.items,
      total: response.data.data.pagination.total,
      page: response.data.data.pagination.page,
      pageSize: response.data.data.pagination.limit,
      totalPages: response.data.data.pagination.pages
    }
  },

  async createEquipmentCost(cost: Omit<EquipmentCost, 'recordId'>): Promise<EquipmentCost> {
    const response = await apiClient.post<{
      success: boolean;
      data: EquipmentCost;
    }>('/inputs/equipmentCost', cost)
    return response.data.data
  },

  async updateEquipmentCost(recordId: string, cost: Partial<EquipmentCost>): Promise<EquipmentCost> {
    const response = await apiClient.put<{
      success: boolean;
      data: EquipmentCost;
    }>(`/inputs/equipmentCost/${recordId}`, cost)
    return response.data.data
  },

  async deleteEquipmentCost(recordId: string): Promise<void> {
    await apiClient.delete(`/inputs/equipmentCost/${recordId}`)
  },

  async getEquipmentCost(recordId: string): Promise<EquipmentCost> {
    const response = await apiClient.get<{
      success: boolean;
      data: EquipmentCost;
    }>(`/inputs/equipmentCost/${recordId}`)
    return response.data.data
  },

  async bulkCreateEquipmentCosts(data: {
    projectId: string;
    versionId: string;
    items: Omit<EquipmentCost, 'recordId' | 'projectId' | 'versionId'>[];
  }): Promise<EquipmentCost[]> {
    const response = await apiClient.post<{
      success: boolean;
      data: EquipmentCost[];
    }>('/inputs/equipmentCost/bulk', data)
    return response.data.data
  },

  async updateEquipmentCostStatus(data: {
    recordIds: string[];
    status: 'Submitted' | 'Approved' | 'Rejected';
    reason?: string;
  }): Promise<void> {
    await apiClient.post('/inputs/equipmentCost/status', data)
  },

  // Mock data for development
  async getMockEquipmentCosts(): Promise<EquipmentCost[]> {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve([
          {
            _id: '1',
            projectId: 'proj-1',
            equipmentCategory: 'Pumps',
            quantity: 5,
            rate: 15000,
            amount: 75000,
            currency: 'USD',
            version: '1.0',
          },
          {
            id: '2',
            projectId: 'proj-1',
            equipmentCategory: 'Compressors',
            quantity: 3,
            rate: 25000,
            amount: 75000,
            currency: 'USD',
            version: '1.0',
          },
          {
            id: '3',
            projectId: 'proj-1',
            equipmentCategory: 'Heat Exchangers',
            quantity: 8,
            rate: 8000,
            amount: 64000,
            currency: 'USD',
            version: '1.0',
          },
          {
            id: '4',
            projectId: 'proj-1',
            equipmentCategory: 'Vessels',
            quantity: 4,
            rate: 12000,
            amount: 48000,
            currency: 'USD',
            version: '1.0',
          },
          {
            id: '5',
            projectId: 'proj-1',
            equipmentCategory: 'Piping',
            quantity: 1,
            rate: 85000,
            amount: 85000,
            currency: 'USD',
            version: '1.0',
          },
        ])
      }, 400)
    })
  },
}