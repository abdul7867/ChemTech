import { apiClient } from '@/lib/api';

export interface ValidationResult {
  isValid: boolean;
  errors?: string[];
  suggestions?: string[];
}

export interface AutocompleteOption {
  label: string;
  value: string;
  description?: string;
}

export interface AutocompleteResult {
  options: AutocompleteOption[];
}

export const inputValidationService = {
  /**
   * Validate a field value against backend rules
   */
  async validateField(
    fieldType: string, 
    value: string, 
    context?: {
      projectId?: string;
      versionId?: string;
    }
  ): Promise<ValidationResult> {
    try {
      const response = await apiClient.post<{
        success: boolean;
        data: ValidationResult;
      }>(`/inputs/validate/${fieldType}`, {
        value,
        context
      });
      
      return response.data.data;
    } catch (error) {
      console.error('Validation error:', error);
      // Return client-side fallback validation
      return this.clientSideValidation(fieldType, value);
    }
  },

  /**
   * Get autocomplete options for a field
   */
  async getAutocompleteOptions(
    fieldType: string, 
    query: string,
    context?: {
      projectId?: string;
      limit?: number;
    }
  ): Promise<AutocompleteResult> {
    try {
      const params = {
        query,
        limit: context?.limit || 10,
        ...(context?.projectId && { projectId: context.projectId })
      };

      const response = await apiClient.get<{
        success: boolean;
        data: AutocompleteResult;
      }>(`/inputs/autocomplete/${fieldType}`, { params });
      
      return response.data.data;
    } catch (error) {
      console.error('Autocomplete error:', error);
      // Return empty options on error
      return { options: [] };
    }
  },

  /**
   * Client-side fallback validation when backend is unavailable
   */
  clientSideValidation(fieldType: string, value: string): ValidationResult {
    const errors: string[] = [];
    let isValid = true;

    switch (fieldType) {
      case 'equipmentName':
        if (!value || value.trim().length < 3) {
          errors.push('Equipment name must be at least 3 characters');
          isValid = false;
        }
        if (value.length > 200) {
          errors.push('Equipment name must not exceed 200 characters');
          isValid = false;
        }
        break;

      case 'numberQuantity':
        const quantity = parseFloat(value); // Changed from parseInt to parseFloat
        if (isNaN(quantity)) {
          errors.push('Quantity must be a valid number');
          isValid = false;
        } else if (quantity <= 0) {
          errors.push('Quantity must be greater than 0');
          isValid = false;
        } else if (!Number.isInteger(quantity)) {
          errors.push('Quantity must be a whole number');
          isValid = false;
        }
        break;

      case 'rate':
        const rate = parseFloat(value);
        if (isNaN(rate)) {
          errors.push('Rate must be a valid number');
          isValid = false;
        } else if (rate <= 0) {
          errors.push('Rate must be greater than 0');
          isValid = false;
        }
        break;

      case 'equipmentCategory':
        if (!value || value.trim().length === 0) {
          errors.push('Equipment category is required');
          isValid = false;
        }
        break;

      case 'vendor':
        if (value && value.length > 200) {
          errors.push('Vendor name must not exceed 200 characters');
          isValid = false;
        }
        break;

      case 'specifications':
        if (value && value.length > 500) {
          errors.push('Specifications must not exceed 500 characters');
          isValid = false;
        }
        break;

      case 'notes':
        if (value && value.length > 1000) {
          errors.push('Notes must not exceed 1000 characters');
          isValid = false;
        }
        break;

      case 'leadTime':
      case 'warrantyPeriod':
        if (value) {
          const numValue = parseInt(value);
          if (isNaN(numValue) || numValue < 0) {
            errors.push(`${fieldType === 'leadTime' ? 'Lead time' : 'Warranty period'} must be a non-negative number`);
            isValid = false;
          }
        }
        break;

      default:
        // Generic validation for unknown fields
        if (value && value.length > 1000) {
          errors.push('Value is too long');
          isValid = false;
        }
        break;
    }

    return { isValid, errors };
  },

  /**
   * Validate multiple fields at once
   */
  async validateFields(
    fields: Array<{ fieldType: string; value: string }>,
    context?: { projectId?: string; versionId?: string }
  ): Promise<Record<string, ValidationResult>> {
    const results: Record<string, ValidationResult> = {};
    
    // Validate all fields in parallel
    const validationPromises = fields.map(async ({ fieldType, value }) => {
      const result = await this.validateField(fieldType, value, context);
      return { fieldType, result };
    });

    const validationResults = await Promise.all(validationPromises);
    
    validationResults.forEach(({ fieldType, result }) => {
      results[fieldType] = result;
    });

    return results;
  }
};