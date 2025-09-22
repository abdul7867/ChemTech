import React, { useState, useRef, useEffect } from 'react';
import { Input } from './Input';
import { useEnhancedInput, UseEnhancedInputOptions } from '@/hooks/useEnhancedInput';
import { AutocompleteOption } from '@/services/inputValidationService';

interface EnhancedInputProps {
  fieldType: string;
  label?: string;
  placeholder?: string;
  type?: string;
  required?: boolean;
  disabled?: boolean;
  className?: string;
  initialValue?: string;
  onChange?: (value: string, isValid: boolean) => void;
  onValidationChange?: (isValid: boolean, errors: string[]) => void;
  validateOnChange?: boolean;
  enableAutocomplete?: boolean;
  debounceMs?: number;
  context?: {
    projectId?: string;
    versionId?: string;
  };
  // Pass through props for Input component
  helperText?: string;
  step?: string;
  min?: string;
}

export const EnhancedInput: React.FC<EnhancedInputProps> = ({
  fieldType,
  onChange,
  onValidationChange,
  initialValue = '',
  validateOnChange = true,
  enableAutocomplete = false,
  debounceMs = 300,
  context,
  className = '',
  ...inputProps
}) => {
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedSuggestionIndex, setSelectedSuggestionIndex] = useState(-1);
  const suggestionRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const {
    value,
    setValue,
    isValid,
    errors,
    suggestions,
    isValidating,
    isLoadingSuggestions
  } = useEnhancedInput(fieldType, initialValue, {
    validateOnChange,
    debounceMs,
    enableAutocomplete,
    context
  } as UseEnhancedInputOptions);

  // Handle value changes
  const handleChange = (newValue: string) => {
    setValue(newValue);
    onChange?.(newValue, isValid);
    setShowSuggestions(enableAutocomplete && newValue.length >= 2);
    setSelectedSuggestionIndex(-1);
  };

  // Handle validation changes
  useEffect(() => {
    onValidationChange?.(isValid, errors);
  }, [isValid, errors, onValidationChange]);

  // Handle suggestion selection
  const handleSuggestionClick = (suggestion: AutocompleteOption) => {
    setValue(suggestion.value);
    onChange?.(suggestion.value, true);
    setShowSuggestions(false);
    setSelectedSuggestionIndex(-1);
  };

  // Handle keyboard navigation
  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (!showSuggestions || suggestions.length === 0) return;

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        setSelectedSuggestionIndex(prev => 
          prev < suggestions.length - 1 ? prev + 1 : 0
        );
        break;
      case 'ArrowUp':
        event.preventDefault();
        setSelectedSuggestionIndex(prev => 
          prev > 0 ? prev - 1 : suggestions.length - 1
        );
        break;
      case 'Enter':
        event.preventDefault();
        if (selectedSuggestionIndex >= 0) {
          handleSuggestionClick(suggestions[selectedSuggestionIndex]);
        }
        break;
      case 'Escape':
        setShowSuggestions(false);
        setSelectedSuggestionIndex(-1);
        break;
    }
  };

  // Close suggestions when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        suggestionRef.current && 
        !suggestionRef.current.contains(event.target as Node) &&
        inputRef.current &&
        !inputRef.current.contains(event.target as Node)
      ) {
        setShowSuggestions(false);
        setSelectedSuggestionIndex(-1);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Determine helper text
  const getHelperText = () => {
    if (isValidating) {
      return 'Validating...';
    }
    if (isLoadingSuggestions && enableAutocomplete) {
      return 'Loading suggestions...';
    }
    return inputProps.helperText;
  };

  // Determine error message
  const errorMessage = errors.length > 0 ? errors[0] : undefined;

  return (
    <div className={`relative ${className}`}>
      <Input
        {...inputProps}
        ref={inputRef}
        value={value}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        error={errorMessage}
        helperText={getHelperText()}
        className=""
      />
      
      {showSuggestions && suggestions.length > 0 && (
        <div
          ref={suggestionRef}
          className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-y-auto"
        >
          {suggestions.map((suggestion, index) => (
            <div
              key={index}
              className={`px-3 py-2 cursor-pointer border-b border-gray-100 last:border-b-0 ${
                index === selectedSuggestionIndex
                  ? 'bg-blue-50 text-blue-700'
                  : 'hover:bg-gray-50'
              }`}
              onClick={() => handleSuggestionClick(suggestion)}
              onMouseEnter={() => setSelectedSuggestionIndex(index)}
            >
              <div className="font-medium">{suggestion.label}</div>
              {suggestion.description && (
                <div className="text-sm text-gray-500 mt-1">
                  {suggestion.description}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
      
      {/* Loading indicator for autocomplete */}
      {isLoadingSuggestions && enableAutocomplete && (
        <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-500"></div>
        </div>
      )}
    </div>
  );
};

// Forward ref version for better integration
export const EnhancedInputWithRef = React.forwardRef<HTMLInputElement, EnhancedInputProps>(
  (props, ref) => {
    return <EnhancedInput {...props} />;
  }
);

EnhancedInputWithRef.displayName = 'EnhancedInputWithRef';