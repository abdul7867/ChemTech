import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { inputValidationService } from '../inputValidationService';
import { apiClient } from '@/lib/api';

// Mock the API client
vi.mock('@/lib/api', () => ({
  apiClient: {
    get: vi.fn(),
    post: vi.fn(),
  }
}));

const mockApiClient = apiClient as any;

describe('inputValidationService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.resetAllMocks();
  });

  describe('validateField', () => {
    it('should validate field successfully with backend', async () => {
      const mockBackendResponse = {
        data: {
          success: true,
          data: {
            isValid: true,
            errors: [],
            suggestions: []
          }
        }
      };

      mockApiClient.post.mockResolvedValue(mockBackendResponse);

      const result = await inputValidationService.validateField(
        'equipmentName',
        'Centrifugal Pump',
        { projectId: 'PROJ_1', versionId: 'V1_456' }
      );

      expect(mockApiClient.post).toHaveBeenCalledWith('/inputs/validate/equipmentName', {
        value: 'Centrifugal Pump',
        context: { projectId: 'PROJ_1', versionId: 'V1_456' }
      });

      expect(result).toEqual({
        isValid: true,
        errors: [],
        suggestions: []
      });
    });

    it('should fall back to client-side validation on API error', async () => {
      mockApiClient.post.mockRejectedValue(new Error('Network error'));

      const result = await inputValidationService.validateField('equipmentName', 'AB');

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Equipment name must be at least 3 characters');
    });

    it('should validate field with invalid response', async () => {
      const mockBackendResponse = {
        data: {
          success: true,
          data: {
            isValid: false,
            errors: ['Invalid equipment category'],
            suggestions: ['Pumps', 'Compressors']
          }
        }
      };

      mockApiClient.post.mockResolvedValue(mockBackendResponse);

      const result = await inputValidationService.validateField('equipmentCategory', 'InvalidCategory');

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Invalid equipment category');
      expect(result.suggestions).toEqual(['Pumps', 'Compressors']);
    });
  });

  describe('getAutocompleteOptions', () => {
    it('should fetch autocomplete options successfully', async () => {
      const mockBackendResponse = {
        data: {
          success: true,
          data: {
            options: [
              { label: 'PMP - Pumps', value: 'Pumps', description: 'Centrifugal and positive displacement pumps' },
              { label: 'CMP - Compressors', value: 'Compressors', description: 'Air and gas compressors' }
            ]
          }
        }
      };

      mockApiClient.get.mockResolvedValue(mockBackendResponse);

      const result = await inputValidationService.getAutocompleteOptions(
        'equipmentCategory',
        'pump',
        { projectId: 'PROJ_1', limit: 10 }
      );

      expect(mockApiClient.get).toHaveBeenCalledWith('/inputs/autocomplete/equipmentCategory', {
        params: {
          query: 'pump',
          limit: 10,
          projectId: 'PROJ_1'
        }
      });

      expect(result.options).toHaveLength(2);
      expect(result.options[0]).toEqual({
        label: 'PMP - Pumps',
        value: 'Pumps',
        description: 'Centrifugal and positive displacement pumps'
      });
    });

    it('should return empty options on API error', async () => {
      mockApiClient.get.mockRejectedValue(new Error('Network error'));

      const result = await inputValidationService.getAutocompleteOptions('equipmentCategory', 'pump');

      expect(result.options).toEqual([]);
    });

    it('should handle context without projectId', async () => {
      const mockBackendResponse = {
        data: {
          success: true,
          data: {
            options: []
          }
        }
      };

      mockApiClient.get.mockResolvedValue(mockBackendResponse);

      await inputValidationService.getAutocompleteOptions('vendor', 'acme');

      expect(mockApiClient.get).toHaveBeenCalledWith('/inputs/autocomplete/vendor', {
        params: {
          query: 'acme',
          limit: 10
        }
      });
    });
  });

  describe('clientSideValidation', () => {
    describe('equipmentName validation', () => {
      it('should validate equipment name length', () => {
        const result1 = inputValidationService.clientSideValidation('equipmentName', 'AB');
        expect(result1.isValid).toBe(false);
        expect(result1.errors).toContain('Equipment name must be at least 3 characters');

        const result2 = inputValidationService.clientSideValidation('equipmentName', 'A'.repeat(201));
        expect(result2.isValid).toBe(false);
        expect(result2.errors).toContain('Equipment name must not exceed 200 characters');

        const result3 = inputValidationService.clientSideValidation('equipmentName', 'Valid Name');
        expect(result3.isValid).toBe(true);
        expect(result3.errors).toEqual([]);
      });
    });

    describe('numberQuantity validation', () => {
      it('should validate quantity as positive integer', () => {
        const result1 = inputValidationService.clientSideValidation('numberQuantity', 'abc');
        expect(result1.isValid).toBe(false);
        expect(result1.errors).toContain('Quantity must be a valid number');

        const result2 = inputValidationService.clientSideValidation('numberQuantity', '0');
        expect(result2.isValid).toBe(false);
        expect(result2.errors).toContain('Quantity must be greater than 0');

        const result3 = inputValidationService.clientSideValidation('numberQuantity', '5.5');
        expect(result3.isValid).toBe(false);
        expect(result3.errors).toContain('Quantity must be a whole number');

        const result4 = inputValidationService.clientSideValidation('numberQuantity', '5');
        expect(result4.isValid).toBe(true);
        expect(result4.errors).toEqual([]);
      });
    });

    describe('rate validation', () => {
      it('should validate rate as positive number', () => {
        const result1 = inputValidationService.clientSideValidation('rate', 'abc');
        expect(result1.isValid).toBe(false);
        expect(result1.errors).toContain('Rate must be a valid number');

        const result2 = inputValidationService.clientSideValidation('rate', '0');
        expect(result2.isValid).toBe(false);
        expect(result2.errors).toContain('Rate must be greater than 0');

        const result3 = inputValidationService.clientSideValidation('rate', '15000.50');
        expect(result3.isValid).toBe(true);
        expect(result3.errors).toEqual([]);
      });
    });

    describe('equipmentCategory validation', () => {
      it('should validate equipment category is required', () => {
        const result1 = inputValidationService.clientSideValidation('equipmentCategory', '');
        expect(result1.isValid).toBe(false);
        expect(result1.errors).toContain('Equipment category is required');

        const result2 = inputValidationService.clientSideValidation('equipmentCategory', '   ');
        expect(result2.isValid).toBe(false);
        expect(result2.errors).toContain('Equipment category is required');

        const result3 = inputValidationService.clientSideValidation('equipmentCategory', 'Pumps');
        expect(result3.isValid).toBe(true);
        expect(result3.errors).toEqual([]);
      });
    });

    describe('vendor validation', () => {
      it('should validate vendor name length', () => {
        const result1 = inputValidationService.clientSideValidation('vendor', 'A'.repeat(201));
        expect(result1.isValid).toBe(false);
        expect(result1.errors).toContain('Vendor name must not exceed 200 characters');

        const result2 = inputValidationService.clientSideValidation('vendor', 'ACME Corp');
        expect(result2.isValid).toBe(true);
        expect(result2.errors).toEqual([]);

        const result3 = inputValidationService.clientSideValidation('vendor', '');
        expect(result3.isValid).toBe(true); // Vendor is optional
        expect(result3.errors).toEqual([]);
      });
    });

    describe('specifications validation', () => {
      it('should validate specifications length', () => {
        const result1 = inputValidationService.clientSideValidation('specifications', 'A'.repeat(501));
        expect(result1.isValid).toBe(false);
        expect(result1.errors).toContain('Specifications must not exceed 500 characters');

        const result2 = inputValidationService.clientSideValidation('specifications', 'Valid specifications');
        expect(result2.isValid).toBe(true);
        expect(result2.errors).toEqual([]);
      });
    });

    describe('notes validation', () => {
      it('should validate notes length', () => {
        const result1 = inputValidationService.clientSideValidation('notes', 'A'.repeat(1001));
        expect(result1.isValid).toBe(false);
        expect(result1.errors).toContain('Notes must not exceed 1000 characters');

        const result2 = inputValidationService.clientSideValidation('notes', 'Valid notes');
        expect(result2.isValid).toBe(true);
        expect(result2.errors).toEqual([]);
      });
    });

    describe('leadTime and warrantyPeriod validation', () => {
      it('should validate leadTime as non-negative number', () => {
        const result1 = inputValidationService.clientSideValidation('leadTime', 'abc');
        expect(result1.isValid).toBe(false);
        expect(result1.errors).toContain('Lead time must be a non-negative number');

        const result2 = inputValidationService.clientSideValidation('leadTime', '-5');
        expect(result2.isValid).toBe(false);
        expect(result2.errors).toContain('Lead time must be a non-negative number');

        const result3 = inputValidationService.clientSideValidation('leadTime', '30');
        expect(result3.isValid).toBe(true);
        expect(result3.errors).toEqual([]);
      });

      it('should validate warrantyPeriod as non-negative number', () => {
        const result1 = inputValidationService.clientSideValidation('warrantyPeriod', 'abc');
        expect(result1.isValid).toBe(false);
        expect(result1.errors).toContain('Warranty period must be a non-negative number');

        const result2 = inputValidationService.clientSideValidation('warrantyPeriod', '12');
        expect(result2.isValid).toBe(true);
        expect(result2.errors).toEqual([]);
      });
    });

    describe('unknown field validation', () => {
      it('should apply generic validation for unknown fields', () => {
        const result1 = inputValidationService.clientSideValidation('unknownField', 'A'.repeat(1001));
        expect(result1.isValid).toBe(false);
        expect(result1.errors).toContain('Value is too long');

        const result2 = inputValidationService.clientSideValidation('unknownField', 'Valid value');
        expect(result2.isValid).toBe(true);
        expect(result2.errors).toEqual([]);
      });
    });
  });

  describe('validateFields', () => {
    it('should validate multiple fields in parallel', async () => {
      const mockBackendResponse1 = {
        data: {
          success: true,
          data: { isValid: true, errors: [] }
        }
      };

      const mockBackendResponse2 = {
        data: {
          success: true,
          data: { isValid: false, errors: ['Invalid quantity'] }
        }
      };

      mockApiClient.post
        .mockResolvedValueOnce(mockBackendResponse1)
        .mockResolvedValueOnce(mockBackendResponse2);

      const fields = [
        { fieldType: 'equipmentName', value: 'Centrifugal Pump' },
        { fieldType: 'numberQuantity', value: '0' }
      ];

      const result = await inputValidationService.validateFields(fields, {
        projectId: 'PROJ_1',
        versionId: 'V1_456'
      });

      expect(result.equipmentName.isValid).toBe(true);
      expect(result.numberQuantity.isValid).toBe(false);
      expect(result.numberQuantity.errors).toContain('Invalid quantity');
    });

    it('should handle mixed success and failure in parallel validation', async () => {
      mockApiClient.post
        .mockResolvedValueOnce({
          data: { success: true, data: { isValid: true, errors: [] } }
        })
        .mockRejectedValueOnce(new Error('Network error'));

      const fields = [
        { fieldType: 'equipmentName', value: 'Valid Name' },
        { fieldType: 'numberQuantity', value: 'abc' }
      ];

      const result = await inputValidationService.validateFields(fields);

      expect(result.equipmentName.isValid).toBe(true);
      expect(result.numberQuantity.isValid).toBe(false); // Falls back to client-side validation
      expect(result.numberQuantity.errors).toContain('Quantity must be a valid number');
    });
  });
});