import { useState, useEffect, useCallback, useRef } from 'react';
import { debounce } from '@/lib/utils';
import { inputValidationService, ValidationResult, AutocompleteOption } from '@/services/inputValidationService';

export interface UseEnhancedInputOptions {
  validateOnChange?: boolean;
  debounceMs?: number;
  enableAutocomplete?: boolean;
  context?: {
    projectId?: string;
    versionId?: string;
  };
}

export interface UseEnhancedInputReturn {
  value: string;
  setValue: (value: string) => void;
  isValid: boolean;
  errors: string[];
  suggestions: AutocompleteOption[];
  isValidating: boolean;
  isLoadingSuggestions: boolean;
  validateNow: () => Promise<void>;
  clearValidation: () => void;
}

export const useEnhancedInput = (
  fieldType: string,
  initialValue: string = '',
  options: UseEnhancedInputOptions = {}
): UseEnhancedInputReturn => {
  const {
    validateOnChange = true,
    debounceMs = 300,
    enableAutocomplete = false,
    context
  } = options;

  // State
  const [value, setValue] = useState(initialValue);
  const [isValid, setIsValid] = useState(true);
  const [errors, setErrors] = useState<string[]>([]);
  const [suggestions, setSuggestions] = useState<AutocompleteOption[]>([]);
  const [isValidating, setIsValidating] = useState(false);
  const [isLoadingSuggestions, setIsLoadingSuggestions] = useState(false);

  // Refs for cleanup
  const validationAbortController = useRef<AbortController | null>(null);
  const autocompleteAbortController = useRef<AbortController | null>(null);

  // Validation function
  const validateValue = useCallback(async (val: string) => {
    if (!validateOnChange) return;

    // Cancel previous validation
    if (validationAbortController.current) {
      validationAbortController.current.abort();
    }

    validationAbortController.current = new AbortController();
    setIsValidating(true);

    try {
      const result = await inputValidationService.validateField(fieldType, val, context);
      
      // Only update if this validation wasn't cancelled
      if (!validationAbortController.current.signal.aborted) {
        setIsValid(result.isValid);
        setErrors(result.errors || []);
      }
    } catch (error) {
      if (!validationAbortController.current?.signal.aborted) {
        console.error('Validation error:', error);
        // Fall back to client-side validation
        const fallbackResult = inputValidationService.clientSideValidation(fieldType, val);
        setIsValid(fallbackResult.isValid);
        setErrors(fallbackResult.errors || []);
      }
    } finally {
      if (!validationAbortController.current?.signal.aborted) {
        setIsValidating(false);
      }
    }
  }, [fieldType, validateOnChange, context]);

  // Autocomplete function
  const getAutocomplete = useCallback(async (query: string) => {
    if (!enableAutocomplete || query.length < 2) {
      setSuggestions([]);
      return;
    }

    // Cancel previous autocomplete request
    if (autocompleteAbortController.current) {
      autocompleteAbortController.current.abort();
    }

    autocompleteAbortController.current = new AbortController();
    setIsLoadingSuggestions(true);

    try {
      const result = await inputValidationService.getAutocompleteOptions(
        fieldType, 
        query, 
        { projectId: context?.projectId }
      );
      
      // Only update if this request wasn't cancelled
      if (!autocompleteAbortController.current.signal.aborted) {
        setSuggestions(result.options);
      }
    } catch (error) {
      if (!autocompleteAbortController.current?.signal.aborted) {
        console.error('Autocomplete error:', error);
        setSuggestions([]);
      }
    } finally {
      if (!autocompleteAbortController.current?.signal.aborted) {
        setIsLoadingSuggestions(false);
      }
    }
  }, [fieldType, enableAutocomplete, context?.projectId]);

  // Debounced functions
  const debouncedValidate = useCallback(
    debounce(validateValue, debounceMs),
    [validateValue, debounceMs]
  );

  const debouncedAutocomplete = useCallback(
    debounce(getAutocomplete, 200),
    [getAutocomplete]
  );

  // Effect for validation and autocomplete
  useEffect(() => {
    debouncedValidate(value);
    debouncedAutocomplete(value);

    // Cleanup function
    return () => {
      if (validationAbortController.current) {
        validationAbortController.current.abort();
      }
      if (autocompleteAbortController.current) {
        autocompleteAbortController.current.abort();
      }
    };
  }, [value, debouncedValidate, debouncedAutocomplete]);

  // Manual validation function
  const validateNow = useCallback(async () => {
    await validateValue(value);
  }, [validateValue, value]);

  // Clear validation function
  const clearValidation = useCallback(() => {
    setIsValid(true);
    setErrors([]);
    setIsValidating(false);
  }, []);

  // Update value function
  const handleSetValue = useCallback((newValue: string) => {
    setValue(newValue);
    // Clear previous validation state when value changes
    if (validateOnChange) {
      setIsValid(true);
      setErrors([]);
    }
  }, [validateOnChange]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (validationAbortController.current) {
        validationAbortController.current.abort();
      }
      if (autocompleteAbortController.current) {
        autocompleteAbortController.current.abort();
      }
    };
  }, []);

  return {
    value,
    setValue: handleSetValue,
    isValid,
    errors,
    suggestions,
    isValidating,
    isLoadingSuggestions,
    validateNow,
    clearValidation
  };
};