import { apiClient } from '@/lib/api'
import { Project, IndustryType, PlantType, Currency, PaginatedResponse } from '@/types'

export const projectService = {
  // Projects - Updated to match backend API structure
  async getProjects(params?: {
    page?: number
    limit?: number // Changed from pageSize to match backend
    search?: string
    industryType?: string
    plantType?: string
    isActive?: boolean
    startDate?: string
    endDate?: string
    sortBy?: string
    sortOrder?: 'asc' | 'desc'
  }): Promise<PaginatedResponse<Project>> {
    const response = await apiClient.get<{
      success: boolean;
      data: {
        projects: Project[];
        pagination: {
          page: number;
          limit: number;
          total: number;
          pages: number;
        };
      };
    }>('/projects', params)
    
    // Transform backend response to match frontend expectations
    return {
      data: response.data.data.projects,
      total: response.data.data.pagination.total,
      page: response.data.data.pagination.page,
      pageSize: response.data.data.pagination.limit,
      totalPages: response.data.data.pagination.pages
    }
  },

  async getProject(projectId: string): Promise<Project> {
    const response = await apiClient.get<{
      success: boolean;
      data: Project;
    }>(`/projects/${projectId}`)
    return response.data.data
  },

  async createProject(project: Omit<Project, 'id' | 'createdAt' | 'updatedAt' | 'projectId'>): Promise<Project> {
    // Map frontend fields to backend expected structure
    const backendProject = {
      caseNumber: project.customerReference || `CASE_${Date.now()}`,
      projectName: project.projectName,
      industryType: project.industryType,
      plantType: project.plantType,
      baseCurrency: project.baseCurrency,
      displayUnit: project.displayUnit || 'Cr',
      currencyConversions: project.currencyConversions || [],
      tags: project.tags || [],
      description: project.description,
      location: project.location,
      clientName: project.clientName
    }
    
    const response = await apiClient.post<{
      success: boolean;
      data: Project;
    }>('/projects', backendProject)
    return response.data.data
  },

  async updateProject(projectId: string, project: Partial<Project>): Promise<Project> {
    const response = await apiClient.put<{
      success: boolean;
      data: Project;
    }>(`/projects/${projectId}`, project)
    return response.data.data
  },

  async deleteProject(projectId: string): Promise<void> {
    await apiClient.delete(`/projects/${projectId}`)
  },

  async getProjectStats(projectId: string, versionId?: string): Promise<any> {
    const params = versionId ? { versionId } : undefined
    const response = await apiClient.get<{
      success: boolean;
      data: any;
    }>(`/projects/${projectId}/stats`, params)
    return response.data.data
  },

  async createVersion(projectId: string, data: {
    sourceVersionId: string;
    notes?: string;
  }): Promise<any> {
    const response = await apiClient.post<{
      success: boolean;
      data: any;
    }>(`/projects/${projectId}/versions`, data)
    return response.data.data
  },

  async updateVersionStatus(projectId: string, versionId: string, data: {
    status: 'Draft' | 'In Progress' | 'Pending Approval' | 'Approved' | 'Rejected';
    notes?: string;
  }): Promise<any> {
    const response = await apiClient.patch<{
      success: boolean;
      data: any;
    }>(`/projects/${projectId}/versions/${versionId}/status`, data)
    return response.data.data
  },

  // Master Data - Updated to use backend endpoints
  async getIndustryTypes(search?: string): Promise<IndustryType[]> {
    const params = search ? { search } : undefined
    const response = await apiClient.get<{
      success: boolean;
      data: {
        items: IndustryType[];
      };
    }>('/masters/industry_types', params)
    return response.data.data.items
  },

  async getPlantTypes(industryTypeId?: string, search?: string): Promise<PlantType[]> {
    const params: any = {}
    if (search) params.search = search
    if (industryTypeId) params.industryTypeId = industryTypeId
    
    const response = await apiClient.get<{
      success: boolean;
      data: {
        items: PlantType[];
      };
    }>('/masters/plant_types', params)
    return response.data.data.items
  },

  async getCurrencies(search?: string): Promise<Currency[]> {
    const params = search ? { search } : undefined
    const response = await apiClient.get<{
      success: boolean;
      data: {
        items: Currency[];
      };
    }>('/masters/currencies', params)
    return response.data.data.items
  },

  // Mock data for development
  async getMockIndustryTypes(): Promise<IndustryType[]> {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve([
          { id: '1', code: 'MFG', name: 'Manufacturing', description: 'Manufacturing Industry' },
          { id: '2', code: 'CHM', name: 'Chemical Processing', description: 'Chemical Processing Industry' },
          { id: '3', code: 'PWR', name: 'Power Generation', description: 'Power Generation Industry' },
          { id: '4', code: 'OIL', name: 'Oil & Gas', description: 'Oil & Gas Industry' },
          { id: '5', code: 'PHR', name: 'Pharmaceutical', description: 'Pharmaceutical Industry' },
          { id: '6', code: 'FBV', name: 'Food & Beverage', description: 'Food & Beverage Industry' },
        ])
      }, 500)
    })
  },

  async getMockPlantTypes(industryTypeId?: string): Promise<PlantType[]> {
    return new Promise((resolve) => {
      setTimeout(() => {
        const allPlantTypes = [
          { id: '1', code: 'REF', name: 'Refinery', description: 'Oil Refinery Plant', industryTypeId: '4' },
          { id: '2', code: 'PCH', name: 'Petrochemical', description: 'Petrochemical Plant', industryTypeId: '2' },
          { id: '3', code: 'PWR', name: 'Power Plant', description: 'Power Generation Plant', industryTypeId: '3' },
          { id: '4', code: 'WTR', name: 'Water Treatment', description: 'Water Treatment Plant', industryTypeId: '1' },
          { id: '5', code: 'STL', name: 'Steel Mill', description: 'Steel Manufacturing Plant', industryTypeId: '1' },
          { id: '6', code: 'CEM', name: 'Cement Plant', description: 'Cement Manufacturing Plant', industryTypeId: '1' },
          { id: '7', code: 'PHR', name: 'Pharmaceutical Plant', description: 'Pharmaceutical Manufacturing', industryTypeId: '5' },
          { id: '8', code: 'FBV', name: 'Food Processing', description: 'Food Processing Plant', industryTypeId: '6' },
        ]
        
        const filtered = industryTypeId 
          ? allPlantTypes.filter(pt => pt.industryTypeId === industryTypeId)
          : allPlantTypes
          
        resolve(filtered)
      }, 300)
    })
  },

  async getMockCurrencies(): Promise<Currency[]> {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve([
          { id: '1', code: 'USD', name: 'United States Dollar', symbol: '$' },
          { id: '2', code: 'EUR', name: 'Euro', symbol: '€' },
          { id: '3', code: 'GBP', name: 'British Pound Sterling', symbol: '£' },
          { id: '4', code: 'AZN', name: 'Azerbaijani Manat', symbol: '₼' },
          { id: '5', code: 'JPY', name: 'Japanese Yen', symbol: '¥' },
          { id: '6', code: 'CAD', name: 'Canadian Dollar', symbol: 'C$' },
          { id: '7', code: 'AUD', name: 'Australian Dollar', symbol: 'A$' },
          { id: '8', code: 'CHF', name: 'Swiss Franc', symbol: 'CHF' },
        ])
      }, 200)
    })
  },
}