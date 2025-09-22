import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { projectService } from '../projectService';
import { apiClient } from '@/lib/api';
import { Project, IndustryType, PlantType, Currency } from '@/types';

// Mock the API client
vi.mock('@/lib/api', () => ({
  apiClient: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    patch: vi.fn(),
    delete: vi.fn(),
  }
}));

const mockApiClient = apiClient as any;

describe('projectService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.resetAllMocks();
  });

  describe('getProjects', () => {
    it('should fetch projects and transform response correctly', async () => {
      const mockBackendResponse = {
        data: {
          success: true,
          data: {
            projects: [
              {
                id: '1',
                projectId: 'CHM-REF-2024-001',
                projectName: 'Test Project',
                industryType: 'Chemical',
                plantType: 'Refinery',
                baseCurrency: 'USD',
                createdAt: '2024-01-01T00:00:00Z',
                updatedAt: '2024-01-01T00:00:00Z'
              }
            ],
            pagination: {
              page: 1,
              limit: 20,
              total: 1,
              pages: 1
            }
          }
        }
      };

      mockApiClient.get.mockResolvedValue(mockBackendResponse);

      const result = await projectService.getProjects({
        page: 1,
        limit: 20,
        search: 'test'
      });

      expect(mockApiClient.get).toHaveBeenCalledWith('/projects', {
        page: 1,
        limit: 20,
        search: 'test'
      });

      expect(result).toEqual({
        data: mockBackendResponse.data.data.projects,
        total: 1,
        page: 1,
        pageSize: 20,
        totalPages: 1
      });
    });
  });

  describe('getProject', () => {
    it('should fetch single project successfully', async () => {
      const projectId = 'CHM-REF-2024-001';
      const mockBackendResponse = {
        data: {
          success: true,
          data: {
            id: '1',
            projectId,
            projectName: 'Test Project',
            industryType: 'Chemical',
            plantType: 'Refinery',
            baseCurrency: 'USD',
            versions: []
          }
        }
      };

      mockApiClient.get.mockResolvedValue(mockBackendResponse);

      const result = await projectService.getProject(projectId);

      expect(mockApiClient.get).toHaveBeenCalledWith(`/projects/${projectId}`);
      expect(result).toEqual(mockBackendResponse.data.data);
    });
  });

  describe('createProject', () => {
    it('should create project with proper field mapping', async () => {
      const projectData = {
        projectName: 'New Test Project',
        industryType: 'Chemical',
        plantType: 'Refinery',
        baseCurrency: 'USD',
        customerReference: 'CUST-REF-001',
        displayUnit: 'Cr',
        description: 'Test project description',
        location: 'Houston, TX',
        clientName: 'Test Client'
      };

      const expectedBackendData = {
        caseNumber: 'CUST-REF-001',
        projectName: 'New Test Project',
        industryType: 'Chemical',
        plantType: 'Refinery',
        baseCurrency: 'USD',
        displayUnit: 'Cr',
        currencyConversions: [],
        tags: [],
        description: 'Test project description',
        location: 'Houston, TX',
        clientName: 'Test Client'
      };

      const mockBackendResponse = {
        data: {
          success: true,
          data: {
            id: '1',
            projectId: 'CHM-REF-2024-002',
            ...expectedBackendData,
            createdAt: '2024-01-01T00:00:00Z',
            updatedAt: '2024-01-01T00:00:00Z'
          }
        }
      };

      mockApiClient.post.mockResolvedValue(mockBackendResponse);

      const result = await projectService.createProject(projectData as any);

      expect(mockApiClient.post).toHaveBeenCalledWith('/projects', expectedBackendData);
      expect(result).toEqual(mockBackendResponse.data.data);
    });

    it('should generate case number when customerReference is not provided', async () => {
      const projectData = {
        projectName: 'New Test Project',
        industryType: 'Chemical',
        plantType: 'Refinery',
        baseCurrency: 'USD'
      };

      const mockBackendResponse = {
        data: {
          success: true,
          data: {
            id: '1',
            projectId: 'CHM-REF-2024-002',
            projectName: 'New Test Project',
            caseNumber: expect.stringMatching(/^CASE_\d+$/),
            createdAt: '2024-01-01T00:00:00Z',
            updatedAt: '2024-01-01T00:00:00Z'
          }
        }
      };

      mockApiClient.post.mockResolvedValue(mockBackendResponse);

      await projectService.createProject(projectData as any);

      const callArgs = mockApiClient.post.mock.calls[0][1];
      expect(callArgs.caseNumber).toMatch(/^CASE_\d+$/);
    });
  });

  describe('updateProject', () => {
    it('should update project successfully', async () => {
      const projectId = 'CHM-REF-2024-001';
      const updateData = {
        projectName: 'Updated Project Name',
        description: 'Updated description'
      };

      const mockBackendResponse = {
        data: {
          success: true,
          data: {
            id: '1',
            projectId,
            projectName: 'Updated Project Name',
            description: 'Updated description',
            updatedAt: '2024-01-02T00:00:00Z'
          }
        }
      };

      mockApiClient.put.mockResolvedValue(mockBackendResponse);

      const result = await projectService.updateProject(projectId, updateData);

      expect(mockApiClient.put).toHaveBeenCalledWith(`/projects/${projectId}`, updateData);
      expect(result).toEqual(mockBackendResponse.data.data);
    });
  });

  describe('deleteProject', () => {
    it('should delete project successfully', async () => {
      const projectId = 'CHM-REF-2024-001';

      mockApiClient.delete.mockResolvedValue({ data: { success: true } });

      await projectService.deleteProject(projectId);

      expect(mockApiClient.delete).toHaveBeenCalledWith(`/projects/${projectId}`);
    });
  });

  describe('getProjectStats', () => {
    it('should fetch project stats successfully', async () => {
      const projectId = 'CHM-REF-2024-001';
      const versionId = 'V1_456';

      const mockBackendResponse = {
        data: {
          success: true,
          data: {
            totalEquipmentCosts: 1000000,
            totalRecords: 25,
            completionPercentage: 75
          }
        }
      };

      mockApiClient.get.mockResolvedValue(mockBackendResponse);

      const result = await projectService.getProjectStats(projectId, versionId);

      expect(mockApiClient.get).toHaveBeenCalledWith(`/projects/${projectId}/stats`, { versionId });
      expect(result).toEqual(mockBackendResponse.data.data);
    });
  });

  describe('createVersion', () => {
    it('should create new version successfully', async () => {
      const projectId = 'CHM-REF-2024-001';
      const versionData = {
        sourceVersionId: 'V1_456',
        notes: 'New version for updated requirements'
      };

      const mockBackendResponse = {
        data: {
          success: true,
          data: {
            versionId: 'V2_789',
            versionNumber: 2,
            status: 'Draft',
            notes: 'New version for updated requirements'
          }
        }
      };

      mockApiClient.post.mockResolvedValue(mockBackendResponse);

      const result = await projectService.createVersion(projectId, versionData);

      expect(mockApiClient.post).toHaveBeenCalledWith(`/projects/${projectId}/versions`, versionData);
      expect(result).toEqual(mockBackendResponse.data.data);
    });
  });

  describe('updateVersionStatus', () => {
    it('should update version status successfully', async () => {
      const projectId = 'CHM-REF-2024-001';
      const versionId = 'V1_456';
      const statusData = {
        status: 'Approved' as const,
        notes: 'All requirements met'
      };

      const mockBackendResponse = {
        data: {
          success: true,
          data: {
            versionId,
            status: 'Approved',
            notes: 'All requirements met'
          }
        }
      };

      mockApiClient.patch.mockResolvedValue(mockBackendResponse);

      const result = await projectService.updateVersionStatus(projectId, versionId, statusData);

      expect(mockApiClient.patch).toHaveBeenCalledWith(
        `/projects/${projectId}/versions/${versionId}/status`,
        statusData
      );
      expect(result).toEqual(mockBackendResponse.data.data);
    });
  });

  describe('master data endpoints', () => {
    describe('getIndustryTypes', () => {
      it('should fetch industry types successfully', async () => {
        const mockBackendResponse = {
          data: {
            success: true,
            data: {
              items: [
                { id: '1', code: 'CHM', name: 'Chemical', description: 'Chemical Industry' },
                { id: '2', code: 'PWR', name: 'Power', description: 'Power Generation' }
              ]
            }
          }
        };

        mockApiClient.get.mockResolvedValue(mockBackendResponse);

        const result = await projectService.getIndustryTypes('chem');

        expect(mockApiClient.get).toHaveBeenCalledWith('/masters/industry_types', { search: 'chem' });
        expect(result).toEqual(mockBackendResponse.data.data.items);
      });
    });

    describe('getPlantTypes', () => {
      it('should fetch plant types with industry filter', async () => {
        const mockBackendResponse = {
          data: {
            success: true,
            data: {
              items: [
                { id: '1', code: 'REF', name: 'Refinery', description: 'Oil Refinery', industryTypeId: '1' }
              ]
            }
          }
        };

        mockApiClient.get.mockResolvedValue(mockBackendResponse);

        const result = await projectService.getPlantTypes('1', 'ref');

        expect(mockApiClient.get).toHaveBeenCalledWith('/masters/plant_types', {
          search: 'ref',
          industryTypeId: '1'
        });
        expect(result).toEqual(mockBackendResponse.data.data.items);
      });
    });

    describe('getCurrencies', () => {
      it('should fetch currencies successfully', async () => {
        const mockBackendResponse = {
          data: {
            success: true,
            data: {
              items: [
                { id: '1', code: 'USD', name: 'US Dollar', symbol: '$' },
                { id: '2', code: 'EUR', name: 'Euro', symbol: '€' }
              ]
            }
          }
        };

        mockApiClient.get.mockResolvedValue(mockBackendResponse);

        const result = await projectService.getCurrencies('usd');

        expect(mockApiClient.get).toHaveBeenCalledWith('/masters/currencies', { search: 'usd' });
        expect(result).toEqual(mockBackendResponse.data.data.items);
      });
    });
  });

  describe('error handling', () => {
    it('should handle API errors gracefully', async () => {
      const error = new Error('Network error');
      mockApiClient.get.mockRejectedValue(error);

      await expect(projectService.getProjects()).rejects.toThrow('Network error');
    });

    it('should handle malformed responses', async () => {
      const malformedResponse = {
        data: {
          // Missing success field and wrong structure
          projects: []
        }
      };

      mockApiClient.get.mockResolvedValue(malformedResponse);

      await expect(projectService.getProjects()).rejects.toThrow();
    });
  });
});