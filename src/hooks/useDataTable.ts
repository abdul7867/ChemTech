import { useState, useCallback, useMemo } from 'react';
import { BaseEntity, CrudResult, LoadingStates } from '../components/ui/DataTable';

export interface UseDataTableProps<T extends BaseEntity> {
  initialData?: T[];
  pageSize?: number;
  idField?: keyof T;
}

export interface UseDataTableReturn<T extends BaseEntity> {
  // Data state
  data: T[];
  setData: React.Dispatch<React.SetStateAction<T[]>>;
  filteredData: T[];
  
  // Loading states
  loading: LoadingStates;
  setLoading: React.Dispatch<React.SetStateAction<LoadingStates>>;
  
  // Pagination
  pagination: {
    current: number;
    pageSize: number;
    total: number;
    onChange: (page: number, pageSize: number) => void;
  };
  
  // Sorting
  sortConfig: {
    field: keyof T | null;
    direction: 'asc' | 'desc';
  };
  handleSort: (field: keyof T, direction: 'asc' | 'desc') => void;
  
  // Search/Filter
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  handleSearch: (query: string, searchFields?: Array<keyof T>) => void;
  
  // CRUD operations
  handleAdd: (newItem: T) => Promise<CrudResult<T>>;
  handleEdit: (id: string | number, updatedItem: Partial<T>) => Promise<CrudResult<T>>;
  handleDelete: (id: string | number) => Promise<CrudResult<boolean>>;
  handleDuplicate: (id: string | number) => Promise<CrudResult<T>>;
  
  // Selection
  selectedIds: Array<string | number>;
  setSelectedIds: React.Dispatch<React.SetStateAction<Array<string | number>>>;
  handleSelectAll: (selected: boolean) => void;
  handleSelectItem: (id: string | number, selected: boolean) => void;
  
  // Utility functions
  getItemById: (id: string | number) => T | undefined;
  refreshData: () => void;
  resetFilters: () => void;
}

export const useDataTable = <T extends BaseEntity>({
  initialData = [],
  pageSize = 10,
  idField = '_id' as keyof T
}: UseDataTableProps<T> = {}): UseDataTableReturn<T> => {
  // Core state
  const [data, setData] = useState<T[]>(initialData);
  const [loading, setLoading] = useState<LoadingStates>({});
  const [currentPage, setCurrentPage] = useState(1);
  const [currentPageSize, setCurrentPageSize] = useState(pageSize);
  const [sortConfig, setSortConfig] = useState<{
    field: keyof T | null;
    direction: 'asc' | 'desc';
  }>({ field: null, direction: 'asc' });
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIds, setSelectedIds] = useState<Array<string | number>>([]);

  // Filtered and sorted data
  const filteredData = useMemo(() => {
    let result = [...data];

    // Apply search filter
    if (searchQuery.trim()) {
      result = result.filter(item =>
        Object.values(item).some(value =>
          String(value).toLowerCase().includes(searchQuery.toLowerCase())
        )
      );
    }

    // Apply sorting
    if (sortConfig.field) {
      result.sort((a, b) => {
        const aValue = a[sortConfig.field!];
        const bValue = b[sortConfig.field!];
        
        if (aValue < bValue) {
          return sortConfig.direction === 'asc' ? -1 : 1;
        }
        if (aValue > bValue) {
          return sortConfig.direction === 'asc' ? 1 : -1;
        }
        return 0;
      });
    }

    return result;
  }, [data, searchQuery, sortConfig]);

  // Pagination handlers
  const handlePaginationChange = useCallback((page: number, size: number) => {
    setCurrentPage(page);
    setCurrentPageSize(size);
  }, []);

  const pagination = useMemo(() => ({
    current: currentPage,
    pageSize: currentPageSize,
    total: filteredData.length,
    onChange: handlePaginationChange
  }), [currentPage, currentPageSize, filteredData.length, handlePaginationChange]);

  // Sorting handler
  const handleSort = useCallback((field: keyof T, direction: 'asc' | 'desc') => {
    setSortConfig({ field, direction });
  }, []);

  // Search handler
  const handleSearch = useCallback((query: string, searchFields?: Array<keyof T>) => {
    setSearchQuery(query);
    setCurrentPage(1); // Reset to first page when searching
  }, []);

  // Utility function to get item by ID
  const getItemById = useCallback((id: string | number): T | undefined => {
    return data.find(item => item[idField] === id);
  }, [data, idField]);

  // CRUD operations - These should NOT make API calls
  // They only update local state and return success
  const handleAdd = useCallback(async (newItem: T): Promise<CrudResult<T>> => {
    setData(prev => [...prev, newItem]);
    return {
      success: true,
      data: newItem,
      message: 'Item added successfully'
    };
  }, []);

  const handleEdit = useCallback(async (id: string | number, updatedItem: Partial<T>): Promise<CrudResult<T>> => {
    const existingItem = getItemById(id);
    if (!existingItem) {
      return {
        success: false,
        error: 'Item not found'
      };
    }
    
    const newItem = { ...existingItem, ...updatedItem };
    setData(prev => prev.map(item => 
      item[idField] === id ? newItem : item
    ));
    
    return {
      success: true,
      data: newItem,
      message: 'Item updated successfully'
    };
  }, [getItemById, idField]);

  const handleDelete = useCallback(async (id: string | number): Promise<CrudResult<boolean>> => {
    setData(prev => prev.filter(item => item[idField] !== id));
    setSelectedIds(prev => prev.filter(selectedId => selectedId !== id));
    
    return {
      success: true,
      data: true,
      message: 'Item deleted successfully'
    };
  }, [idField]);

  const handleDuplicate = useCallback(async (id: string | number): Promise<CrudResult<T>> => {
    const existingItem = getItemById(id);
    if (!existingItem) {
      return {
        success: false,
        error: 'Item not found'
      };
    }
    
    // Return the item data for duplication, let parent handle ID generation
    return {
      success: true,
      data: existingItem,
      message: 'Item ready for duplication'
    };
  }, [getItemById]);

  // Selection handlers
  const handleSelectAll = useCallback((selected: boolean) => {
    if (selected) {
      setSelectedIds(filteredData.map(item => item[idField]));
    } else {
      setSelectedIds([]);
    }
  }, [filteredData, idField]);

  const handleSelectItem = useCallback((id: string | number, selected: boolean) => {
    setSelectedIds(prev => {
      if (selected) {
        return prev.includes(id) ? prev : [...prev, id];
      } else {
        return prev.filter(selectedId => selectedId !== id);
      }
    });
  }, []);

  // Utility functions
  const refreshData = useCallback(() => {
    // This would typically refetch data from an API
    setSearchQuery('');
    setSortConfig({ field: null, direction: 'asc' });
    setCurrentPage(1);
    setSelectedIds([]);
  }, []);

  const resetFilters = useCallback(() => {
    setSearchQuery('');
    setSortConfig({ field: null, direction: 'asc' });
    setCurrentPage(1);
  }, []);

  return {
    // Data state
    data,
    setData,
    filteredData,
    
    // Loading states
    loading,
    setLoading,
    
    // Pagination
    pagination,
    
    // Sorting
    sortConfig,
    handleSort,
    
    // Search/Filter
    searchQuery,
    setSearchQuery,
    handleSearch,
    
    // CRUD operations
    handleAdd,
    handleEdit,
    handleDelete,
    handleDuplicate,
    
    // Selection
    selectedIds,
    setSelectedIds,
    handleSelectAll,
    handleSelectItem,
    
    // Utility functions
    getItemById,
    refreshData,
    resetFilters
  };
};