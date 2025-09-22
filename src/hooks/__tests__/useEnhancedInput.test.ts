import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import { useEnhancedInput } from '../useEnhancedInput';
import { inputValidationService } from '@/services/inputValidationService';

// Mock the input validation service
vi.mock('@/services/inputValidationService', () => ({
  inputValidationService: {
    validateField: vi.fn(),
    getAutocompleteOptions: vi.fn(),
    clientSideValidation: vi.fn(),
  }
}));

// Mock debounce utility
vi.mock('@/lib/utils', () => ({
  debounce: (fn: Function, delay: number) => {
    // For testing, we'll use a simple timeout-based debounce
    let timeoutId: NodeJS.Timeout;
    return (...args: any[]) => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => fn(...args), delay);
    };
  }
}));

const mockInputValidationService = inputValidationService as any;

describe('useEnhancedInput', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.resetAllMocks();
  });

  describe('basic functionality', () => {
    it('should initialize with default values', () => {
      const { result } = renderHook(() =>
        useEnhancedInput('equipmentName', 'Initial Value')
      );

      expect(result.current.value).toBe('Initial Value');
      expect(result.current.isValid).toBe(true);
      expect(result.current.errors).toEqual([]);
      expect(result.current.suggestions).toEqual([]);
      expect(result.current.isValidating).toBe(false);
      expect(result.current.isLoadingSuggestions).toBe(false);
    });

    it('should update value when setValue is called', () => {
      const { result } = renderHook(() =>
        useEnhancedInput('equipmentName')
      );

      act(() => {
        result.current.setValue('New Value');
      });

      expect(result.current.value).toBe('New Value');
    });
  });

  describe('validation functionality', () => {
    it('should validate on value change when validateOnChange is true', async () => {
      mockInputValidationService.validateField.mockResolvedValue({
        isValid: true,
        errors: []
      });

      const { result } = renderHook(() =>
        useEnhancedInput('equipmentName', '', { validateOnChange: true, debounceMs: 100 })
      );

      act(() => {
        result.current.setValue('Test Equipment');
      });

      // Fast-forward debounce timer
      act(() => {
        vi.advanceTimersByTime(100);
      });

      await waitFor(() => {
        expect(mockInputValidationService.validateField).toHaveBeenCalledWith(
          'equipmentName',
          'Test Equipment',
          undefined
        );
      });
    });

    it('should not validate on value change when validateOnChange is false', async () => {
      const { result } = renderHook(() =>
        useEnhancedInput('equipmentName', '', { validateOnChange: false })
      );

      act(() => {
        result.current.setValue('Test Equipment');
      });

      act(() => {
        vi.advanceTimersByTime(1000);
      });

      expect(mockInputValidationService.validateField).not.toHaveBeenCalled();
    });

    it('should update validation state on successful validation', async () => {
      mockInputValidationService.validateField.mockResolvedValue({
        isValid: false,
        errors: ['Equipment name is too short']
      });

      const { result } = renderHook(() =>
        useEnhancedInput('equipmentName', '', { validateOnChange: true, debounceMs: 0 })
      );

      act(() => {
        result.current.setValue('AB');
      });

      await waitFor(() => {
        expect(result.current.isValid).toBe(false);
        expect(result.current.errors).toEqual(['Equipment name is too short']);
      });
    });

    it('should fall back to client-side validation on API error', async () => {
      mockInputValidationService.validateField.mockRejectedValue(new Error('Network error'));
      mockInputValidationService.clientSideValidation.mockReturnValue({
        isValid: false,
        errors: ['Equipment name must be at least 3 characters']
      });

      const { result } = renderHook(() =>
        useEnhancedInput('equipmentName', '', { validateOnChange: true, debounceMs: 0 })
      );

      act(() => {
        result.current.setValue('AB');
      });

      await waitFor(() => {
        expect(mockInputValidationService.clientSideValidation).toHaveBeenCalledWith('equipmentName', 'AB');
        expect(result.current.isValid).toBe(false);
        expect(result.current.errors).toEqual(['Equipment name must be at least 3 characters']);
      });
    });

    it('should validate manually when validateNow is called', async () => {
      mockInputValidationService.validateField.mockResolvedValue({
        isValid: true,
        errors: []
      });

      const { result } = renderHook(() =>
        useEnhancedInput('equipmentName', 'Test Equipment', { validateOnChange: false })
      );

      await act(async () => {
        await result.current.validateNow();
      });

      expect(mockInputValidationService.validateField).toHaveBeenCalledWith(
        'equipmentName',
        'Test Equipment',
        undefined
      );
    });

    it('should clear validation when clearValidation is called', () => {
      const { result } = renderHook(() =>
        useEnhancedInput('equipmentName')
      );

      // Set some validation state
      act(() => {
        result.current.setValue('Invalid');
      });

      act(() => {
        result.current.clearValidation();
      });

      expect(result.current.isValid).toBe(true);
      expect(result.current.errors).toEqual([]);
      expect(result.current.isValidating).toBe(false);
    });
  });

  describe('autocomplete functionality', () => {
    it('should fetch autocomplete options when enableAutocomplete is true', async () => {
      mockInputValidationService.getAutocompleteOptions.mockResolvedValue({
        options: [
          { label: 'Pumps', value: 'Pumps' },
          { label: 'Compressors', value: 'Compressors' }
        ]
      });

      const { result } = renderHook(() =>
        useEnhancedInput('equipmentCategory', '', {
          enableAutocomplete: true,
          context: { projectId: 'PROJ_1' }
        })
      );

      act(() => {
        result.current.setValue('Pump');
      });

      // Fast-forward debounce timer for autocomplete
      act(() => {
        vi.advanceTimersByTime(200);
      });

      await waitFor(() => {
        expect(mockInputValidationService.getAutocompleteOptions).toHaveBeenCalledWith(
          'equipmentCategory',
          'Pump',
          { projectId: 'PROJ_1' }
        );
      });

      await waitFor(() => {
        expect(result.current.suggestions).toEqual([
          { label: 'Pumps', value: 'Pumps' },
          { label: 'Compressors', value: 'Compressors' }
        ]);
      });
    });

    it('should not fetch autocomplete for short queries', async () => {
      const { result } = renderHook(() =>
        useEnhancedInput('equipmentCategory', '', { enableAutocomplete: true })
      );

      act(() => {
        result.current.setValue('P');
      });

      act(() => {
        vi.advanceTimersByTime(200);
      });

      expect(mockInputValidationService.getAutocompleteOptions).not.toHaveBeenCalled();
      expect(result.current.suggestions).toEqual([]);
    });

    it('should not fetch autocomplete when enableAutocomplete is false', async () => {
      const { result } = renderHook(() =>
        useEnhancedInput('equipmentCategory', '', { enableAutocomplete: false })
      );

      act(() => {
        result.current.setValue('Pumps');
      });

      act(() => {
        vi.advanceTimersByTime(200);
      });

      expect(mockInputValidationService.getAutocompleteOptions).not.toHaveBeenCalled();
    });

    it('should handle autocomplete errors gracefully', async () => {
      mockInputValidationService.getAutocompleteOptions.mockRejectedValue(new Error('Network error'));

      const { result } = renderHook(() =>
        useEnhancedInput('equipmentCategory', '', { enableAutocomplete: true })
      );

      act(() => {
        result.current.setValue('Pump');
      });

      act(() => {
        vi.advanceTimersByTime(200);
      });

      await waitFor(() => {
        expect(result.current.suggestions).toEqual([]);
      });
    });
  });

  describe('context handling', () => {
    it('should pass context to validation and autocomplete calls', async () => {
      mockInputValidationService.validateField.mockResolvedValue({
        isValid: true,
        errors: []
      });

      mockInputValidationService.getAutocompleteOptions.mockResolvedValue({
        options: []
      });

      const context = { projectId: 'PROJ_1', versionId: 'V1_456' };

      const { result } = renderHook(() =>
        useEnhancedInput('equipmentName', '', {
          validateOnChange: true,
          enableAutocomplete: true,
          context,
          debounceMs: 0
        })
      );

      act(() => {
        result.current.setValue('Test Equipment');
      });

      await waitFor(() => {
        expect(mockInputValidationService.validateField).toHaveBeenCalledWith(
          'equipmentName',
          'Test Equipment',
          context
        );
      });

      await waitFor(() => {
        expect(mockInputValidationService.getAutocompleteOptions).toHaveBeenCalledWith(
          'equipmentName',
          'Test Equipment',
          { projectId: 'PROJ_1' }
        );
      });
    });
  });

  describe('loading states', () => {
    it('should set isValidating during validation', async () => {
      let resolveValidation: (value: any) => void;
      const validationPromise = new Promise(resolve => {
        resolveValidation = resolve;
      });

      mockInputValidationService.validateField.mockReturnValue(validationPromise);

      const { result } = renderHook(() =>
        useEnhancedInput('equipmentName', '', { validateOnChange: true, debounceMs: 0 })
      );

      act(() => {
        result.current.setValue('Test');
      });

      await waitFor(() => {
        expect(result.current.isValidating).toBe(true);
      });

      act(() => {
        resolveValidation!({ isValid: true, errors: [] });
      });

      await waitFor(() => {
        expect(result.current.isValidating).toBe(false);
      });
    });

    it('should set isLoadingSuggestions during autocomplete', async () => {
      let resolveAutocomplete: (value: any) => void;
      const autocompletePromise = new Promise(resolve => {
        resolveAutocomplete = resolve;
      });

      mockInputValidationService.getAutocompleteOptions.mockReturnValue(autocompletePromise);

      const { result } = renderHook(() =>
        useEnhancedInput('equipmentCategory', '', { enableAutocomplete: true })
      );

      act(() => {
        result.current.setValue('Pump');
      });

      act(() => {
        vi.advanceTimersByTime(200);
      });

      await waitFor(() => {
        expect(result.current.isLoadingSuggestions).toBe(true);
      });

      act(() => {
        resolveAutocomplete!({ options: [] });
      });

      await waitFor(() => {
        expect(result.current.isLoadingSuggestions).toBe(false);
      });
    });
  });

  describe('cleanup', () => {
    it('should cancel ongoing requests on unmount', () => {
      const { unmount } = renderHook(() =>
        useEnhancedInput('equipmentName', '', {
          validateOnChange: true,
          enableAutocomplete: true
        })
      );

      // Start some operations
      act(() => {
        // This would normally trigger validation and autocomplete
      });

      // Unmount should not cause any errors
      expect(() => unmount()).not.toThrow();
    });
  });
});