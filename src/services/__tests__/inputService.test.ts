import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { inputService } from '../inputService';
import { apiClient } from '@/lib/api';
import { EquipmentCost } from '@/types';

// Mock the API client
vi.mock('@/lib/api', () => ({
  apiClient: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
  }
}));

const mockApiClient = apiClient as any;

describe('inputService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.resetAllMocks();
  });

  describe('getEquipmentCosts', () => {
    it('should fetch equipment costs and transform response correctly', async () => {
      const mockBackendResponse = {
        data: {
          success: true,
          data: {
            items: [
              {
                recordId: 'REC_123',
                projectId: 'PROJ_1',
                versionId: 'V1_456',
                equipmentCategory: 'Pumps',
                equipmentName: 'Centrifugal Pump',
                numberQuantity: 5,
                rate: 15000,
                baseCostBeforeTax: 75000,
                taxAmount: 13500,
                totalCost: 88500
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

      const result = await inputService.getEquipmentCosts({
        projectId: 'PROJ_1',
        versionId: 'V1_456',
        page: 1,
        limit: 20
      });

      expect(mockApiClient.get).toHaveBeenCalledWith('/inputs/equipmentCost', {
        projectId: 'PROJ_1',
        versionId: 'V1_456',
        page: 1,
        limit: 20
      });

      expect(result).toEqual({
        data: mockBackendResponse.data.data.items,
        total: 1,
        page: 1,
        pageSize: 20,
        totalPages: 1
      });
    });

    it('should handle empty results', async () => {
      const mockBackendResponse = {
        data: {
          success: true,
          data: {
            items: [],
            pagination: {
              page: 1,
              limit: 20,
              total: 0,
              pages: 0
            }
          }
        }
      };

      mockApiClient.get.mockResolvedValue(mockBackendResponse);

      const result = await inputService.getEquipmentCosts();

      expect(result.data).toEqual([]);
      expect(result.total).toBe(0);
    });
  });

  describe('createEquipmentCost', () => {
    it('should create equipment cost successfully', async () => {
      const mockEquipmentCost: Omit<EquipmentCost, 'recordId'> = {
        projectId: 'PROJ_1',
        versionId: 'V1_456',
        equipmentCategory: 'Pumps',
        equipmentName: 'Centrifugal Pump',
        numberQuantity: 5,
        rate: 15000,
        baseCostBeforeTax: 75000
      };

      const mockBackendResponse = {
        data: {
          success: true,
          data: {
            recordId: 'REC_123',
            ...mockEquipmentCost,
            taxAmount: 13500,
            totalCost: 88500
          }
        }
      };

      mockApiClient.post.mockResolvedValue(mockBackendResponse);

      const result = await inputService.createEquipmentCost(mockEquipmentCost);

      expect(mockApiClient.post).toHaveBeenCalledWith('/inputs/equipmentCost', mockEquipmentCost);
      expect(result).toEqual(mockBackendResponse.data.data);
    });
  });

  describe('updateEquipmentCost', () => {
    it('should update equipment cost successfully', async () => {
      const recordId = 'REC_123';
      const updateData = {
        numberQuantity: 10,
        rate: 20000
      };

      const mockBackendResponse = {
        data: {
          success: true,
          data: {
            recordId,
            projectId: 'PROJ_1',
            versionId: 'V1_456',
            equipmentCategory: 'Pumps',
            equipmentName: 'Centrifugal Pump',
            numberQuantity: 10,
            rate: 20000,
            baseCostBeforeTax: 200000,
            taxAmount: 36000,
            totalCost: 236000
          }
        }
      };

      mockApiClient.put.mockResolvedValue(mockBackendResponse);

      const result = await inputService.updateEquipmentCost(recordId, updateData);

      expect(mockApiClient.put).toHaveBeenCalledWith(`/inputs/equipmentCost/${recordId}`, updateData);
      expect(result).toEqual(mockBackendResponse.data.data);
    });
  });

  describe('deleteEquipmentCost', () => {
    it('should delete equipment cost successfully', async () => {
      const recordId = 'REC_123';

      mockApiClient.delete.mockResolvedValue({ data: { success: true } });

      await inputService.deleteEquipmentCost(recordId);

      expect(mockApiClient.delete).toHaveBeenCalledWith(`/inputs/equipmentCost/${recordId}`);
    });
  });

  describe('getEquipmentCost', () => {
    it('should fetch single equipment cost successfully', async () => {
      const recordId = 'REC_123';
      const mockBackendResponse = {
        data: {
          success: true,
          data: {
            recordId,
            projectId: 'PROJ_1',
            versionId: 'V1_456',
            equipmentCategory: 'Pumps',
            equipmentName: 'Centrifugal Pump',
            numberQuantity: 5,
            rate: 15000,
            baseCostBeforeTax: 75000
          }
        }
      };

      mockApiClient.get.mockResolvedValue(mockBackendResponse);

      const result = await inputService.getEquipmentCost(recordId);

      expect(mockApiClient.get).toHaveBeenCalledWith(`/inputs/equipmentCost/${recordId}`);
      expect(result).toEqual(mockBackendResponse.data.data);
    });
  });

  describe('bulkCreateEquipmentCosts', () => {
    it('should create multiple equipment costs successfully', async () => {
      const bulkData = {
        projectId: 'PROJ_1',
        versionId: 'V1_456',
        items: [
          {
            equipmentCategory: 'Pumps',
            equipmentName: 'Pump 1',
            numberQuantity: 2,
            rate: 10000,
            baseCostBeforeTax: 20000
          },
          {
            equipmentCategory: 'Compressors',
            equipmentName: 'Compressor 1',
            numberQuantity: 1,
            rate: 50000,
            baseCostBeforeTax: 50000
          }
        ]
      };

      const mockBackendResponse = {
        data: {
          success: true,
          data: [
            {
              recordId: 'REC_123',
              ...bulkData.items[0],
              projectId: bulkData.projectId,
              versionId: bulkData.versionId
            },
            {
              recordId: 'REC_124',
              ...bulkData.items[1],
              projectId: bulkData.projectId,
              versionId: bulkData.versionId
            }
          ]
        }
      };

      mockApiClient.post.mockResolvedValue(mockBackendResponse);

      const result = await inputService.bulkCreateEquipmentCosts(bulkData);

      expect(mockApiClient.post).toHaveBeenCalledWith('/inputs/equipmentCost/bulk', bulkData);
      expect(result).toEqual(mockBackendResponse.data.data);
      expect(result).toHaveLength(2);
    });
  });

  describe('updateEquipmentCostStatus', () => {
    it('should update equipment cost status successfully', async () => {
      const statusData = {
        recordIds: ['REC_123', 'REC_124'],
        status: 'Approved' as const,
        reason: 'All requirements met'
      };

      mockApiClient.post.mockResolvedValue({ data: { success: true } });

      await inputService.updateEquipmentCostStatus(statusData);

      expect(mockApiClient.post).toHaveBeenCalledWith('/inputs/equipmentCost/status', statusData);
    });
  });

  describe('error handling', () => {
    it('should handle API errors gracefully', async () => {
      const error = new Error('Network error');
      mockApiClient.get.mockRejectedValue(error);

      await expect(inputService.getEquipmentCosts()).rejects.toThrow('Network error');
    });

    it('should handle malformed responses', async () => {
      const malformedResponse = {
        data: {
          // Missing success field and wrong structure
          items: []
        }
      };

      mockApiClient.get.mockResolvedValue(malformedResponse);

      await expect(inputService.getEquipmentCosts()).rejects.toThrow();
    });
  });
});