import { renderHook, act } from '@testing-library/react';
import { useDataTable } from '../useDataTable';
import { BaseEntity } from '../../components/ui/DataTable';

// Mock data interface
interface TestItem extends BaseEntity {
  id: string;
  name: string;
  email: string;
  age: number;
}

// Sample test data
const mockData: TestItem[] = [
  { id: '1', name: 'John Doe', email: 'john@example.com', age: 25 },
  { id: '2', name: 'Jane Smith', email: 'jane@example.com', age: 30 },
  { id: '3', name: 'Bob Johnson', email: 'bob@example.com', age: 35 },
];

describe('useDataTable Hook', () => {
  describe('Initialization', () => {
    test('initializes with default values', () => {
      const { result } = renderHook(() => useDataTable<TestItem>());

      expect(result.current.data).toEqual([]);
      expect(result.current.filteredData).toEqual([]);
      expect(result.current.pagination.current).toBe(1);
      expect(result.current.pagination.pageSize).toBe(10);
      expect(result.current.searchQuery).toBe('');
      expect(result.current.selectedIds).toEqual([]);
      expect(result.current.sortConfig.field).toBeNull();
      expect(result.current.sortConfig.direction).toBe('asc');
    });

    test('initializes with provided data', () => {
      const { result } = renderHook(() => 
        useDataTable<TestItem>({ 
          initialData: mockData,
          pageSize: 5
        })
      );

      expect(result.current.data).toEqual(mockData);
      expect(result.current.filteredData).toEqual(mockData);
      expect(result.current.pagination.pageSize).toBe(5);
      expect(result.current.pagination.total).toBe(mockData.length);
    });
  });

  describe('Data Management', () => {
    test('updates data correctly', () => {
      const { result } = renderHook(() => useDataTable<TestItem>());

      act(() => {
        result.current.setData(mockData);
      });

      expect(result.current.data).toEqual(mockData);
      expect(result.current.filteredData).toEqual(mockData);
    });

    test('gets item by ID correctly', () => {
      const { result } = renderHook(() => 
        useDataTable<TestItem>({ initialData: mockData })
      );

      const item = result.current.getItemById('2');
      expect(item).toEqual(mockData[1]);

      const nonExistentItem = result.current.getItemById('999');
      expect(nonExistentItem).toBeUndefined();
    });
  });

  describe('Search Functionality', () => {
    test('filters data based on search query', () => {
      const { result } = renderHook(() => 
        useDataTable<TestItem>({ initialData: mockData })
      );

      act(() => {
        result.current.handleSearch('john');
      });

      expect(result.current.searchQuery).toBe('john');
      expect(result.current.filteredData).toHaveLength(2); // John Doe and Bob Johnson
      expect(result.current.filteredData.some(item => item.name.includes('John'))).toBeTruthy();
    });

    test('resets to first page when searching', () => {
      const { result } = renderHook(() => 
        useDataTable<TestItem>({ initialData: mockData })
      );

      // Go to page 2
      act(() => {
        result.current.pagination.onChange(2, 10);
      });

      expect(result.current.pagination.current).toBe(2);

      // Search should reset to page 1
      act(() => {
        result.current.handleSearch('test');
      });

      expect(result.current.pagination.current).toBe(1);
    });

    test('clears search when empty query provided', () => {
      const { result } = renderHook(() => 
        useDataTable<TestItem>({ initialData: mockData })
      );

      // First search
      act(() => {
        result.current.handleSearch('john');
      });

      expect(result.current.filteredData).toHaveLength(2);

      // Clear search
      act(() => {
        result.current.handleSearch('');
      });

      expect(result.current.filteredData).toEqual(mockData);
    });
  });

  describe('Sorting Functionality', () => {
    test('sorts data in ascending order', () => {
      const { result } = renderHook(() => 
        useDataTable<TestItem>({ initialData: mockData })
      );

      act(() => {
        result.current.handleSort('name', 'asc');
      });

      expect(result.current.sortConfig.field).toBe('name');
      expect(result.current.sortConfig.direction).toBe('asc');
      
      const sortedNames = result.current.filteredData.map(item => item.name);
      expect(sortedNames).toEqual(['Bob Johnson', 'Jane Smith', 'John Doe']);
    });

    test('sorts data in descending order', () => {
      const { result } = renderHook(() => 
        useDataTable<TestItem>({ initialData: mockData })
      );

      act(() => {
        result.current.handleSort('age', 'desc');
      });

      expect(result.current.sortConfig.direction).toBe('desc');
      
      const sortedAges = result.current.filteredData.map(item => item.age);
      expect(sortedAges).toEqual([35, 30, 25]);
    });
  });

  describe('CRUD Operations', () => {
    test('adds new item successfully', async () => {
      const { result } = renderHook(() => 
        useDataTable<TestItem>({ initialData: mockData })
      );

      const newItem: TestItem = {
        id: '4',
        name: 'Alice Brown',
        email: 'alice@example.com',
        age: 28
      };

      let addResult;
      await act(async () => {
        addResult = await result.current.handleAdd(newItem);
      });

      expect(addResult.success).toBe(true);
      expect(result.current.data).toHaveLength(mockData.length + 1);
      expect(result.current.data).toContain(newItem);
    });

    test('edits existing item successfully', async () => {
      const { result } = renderHook(() => 
        useDataTable<TestItem>({ initialData: mockData })
      );

      let editResult;
      await act(async () => {
        editResult = await result.current.handleEdit('1', { name: 'John Updated' });
      });

      expect(editResult.success).toBe(true);
      
      const updatedItem = result.current.getItemById('1');
      expect(updatedItem?.name).toBe('John Updated');
      expect(updatedItem?.email).toBe('john@example.com'); // Other fields unchanged
    });

    test('deletes item successfully', async () => {
      const { result } = renderHook(() => 
        useDataTable<TestItem>({ initialData: mockData })
      );

      let deleteResult;
      await act(async () => {
        deleteResult = await result.current.handleDelete('2');
      });

      expect(deleteResult.success).toBe(true);
      expect(result.current.data).toHaveLength(mockData.length - 1);
      expect(result.current.getItemById('2')).toBeUndefined();
    });

    test('duplicates item successfully', async () => {
      const { result } = renderHook(() => 
        useDataTable<TestItem>({ initialData: mockData })
      );

      let duplicateResult;
      await act(async () => {
        duplicateResult = await result.current.handleDuplicate('1');
      });

      expect(duplicateResult.success).toBe(true);
      expect(result.current.data).toHaveLength(mockData.length + 1);
      
      // Find the duplicated item
      const duplicatedItems = result.current.data.filter(
        item => item.name === 'John Doe' && item.email === 'john@example.com'
      );
      expect(duplicatedItems).toHaveLength(2);
    });

    test('handles edit error for non-existent item', async () => {
      const { result } = renderHook(() => 
        useDataTable<TestItem>({ initialData: mockData })
      );

      let editResult;
      await act(async () => {
        editResult = await result.current.handleEdit('999', { name: 'Updated' });
      });

      expect(editResult.success).toBe(false);
      expect(editResult.error).toBe('Item not found');
    });
  });

  describe('Selection Management', () => {
    test('selects individual items', () => {
      const { result } = renderHook(() => 
        useDataTable<TestItem>({ initialData: mockData })
      );

      act(() => {
        result.current.handleSelectItem('1', true);
      });

      expect(result.current.selectedIds).toContain('1');

      act(() => {
        result.current.handleSelectItem('2', true);
      });

      expect(result.current.selectedIds).toEqual(['1', '2']);
    });

    test('deselects individual items', () => {
      const { result } = renderHook(() => 
        useDataTable<TestItem>({ initialData: mockData })
      );

      // First select items
      act(() => {
        result.current.handleSelectItem('1', true);
        result.current.handleSelectItem('2', true);
      });

      expect(result.current.selectedIds).toEqual(['1', '2']);

      // Then deselect one
      act(() => {
        result.current.handleSelectItem('1', false);
      });

      expect(result.current.selectedIds).toEqual(['2']);
    });

    test('selects all items', () => {
      const { result } = renderHook(() => 
        useDataTable<TestItem>({ initialData: mockData })
      );

      act(() => {
        result.current.handleSelectAll(true);
      });

      expect(result.current.selectedIds).toEqual(['1', '2', '3']);
    });

    test('deselects all items', () => {
      const { result } = renderHook(() => 
        useDataTable<TestItem>({ initialData: mockData })
      );

      // First select all
      act(() => {
        result.current.handleSelectAll(true);
      });

      expect(result.current.selectedIds).toEqual(['1', '2', '3']);

      // Then deselect all
      act(() => {
        result.current.handleSelectAll(false);
      });

      expect(result.current.selectedIds).toEqual([]);
    });

    test('removes selected item from selection when deleted', async () => {
      const { result } = renderHook(() => 
        useDataTable<TestItem>({ initialData: mockData })
      );

      // Select an item
      act(() => {
        result.current.handleSelectItem('2', true);
      });

      expect(result.current.selectedIds).toContain('2');

      // Delete the selected item
      await act(async () => {
        await result.current.handleDelete('2');
      });

      expect(result.current.selectedIds).not.toContain('2');
    });
  });

  describe('Pagination Management', () => {
    test('updates pagination correctly', () => {
      const { result } = renderHook(() => 
        useDataTable<TestItem>({ initialData: mockData })
      );

      act(() => {
        result.current.pagination.onChange(2, 5);
      });

      expect(result.current.pagination.current).toBe(2);
      expect(result.current.pagination.pageSize).toBe(5);
    });

    test('calculates total correctly', () => {
      const { result } = renderHook(() => 
        useDataTable<TestItem>({ initialData: mockData })
      );

      expect(result.current.pagination.total).toBe(mockData.length);

      // After filtering
      act(() => {
        result.current.handleSearch('john');
      });

      expect(result.current.pagination.total).toBe(2); // John Doe and Bob Johnson
    });
  });

  describe('Utility Functions', () => {
    test('refreshes data correctly', () => {
      const { result } = renderHook(() => 
        useDataTable<TestItem>({ initialData: mockData })
      );

      // Make some changes
      act(() => {
        result.current.handleSearch('test');
        result.current.handleSort('name', 'desc');
        result.current.pagination.onChange(2, 5);
        result.current.handleSelectAll(true);
      });

      // Refresh should reset everything
      act(() => {
        result.current.refreshData();
      });

      expect(result.current.searchQuery).toBe('');
      expect(result.current.sortConfig.field).toBeNull();
      expect(result.current.sortConfig.direction).toBe('asc');
      expect(result.current.pagination.current).toBe(1);
      expect(result.current.selectedIds).toEqual([]);
    });

    test('resets filters correctly', () => {
      const { result } = renderHook(() => 
        useDataTable<TestItem>({ initialData: mockData })
      );

      // Apply filters
      act(() => {
        result.current.handleSearch('test');
        result.current.handleSort('name', 'desc');
        result.current.pagination.onChange(3, 15);
      });

      // Reset filters should clear search and sort, reset page
      act(() => {
        result.current.resetFilters();
      });

      expect(result.current.searchQuery).toBe('');
      expect(result.current.sortConfig.field).toBeNull();
      expect(result.current.pagination.current).toBe(1);
    });
  });

  describe('Loading States', () => {
    test('manages loading states correctly', () => {
      const { result } = renderHook(() => 
        useDataTable<TestItem>({ initialData: mockData })
      );

      // Initially no loading
      expect(result.current.loading.add).toBeFalsy();
      expect(result.current.loading.edit).toBeNull();
      expect(result.current.loading.delete).toBeNull();

      // Loading should be managed during operations
      // Note: This is more of an integration test that would need to mock timers
      // or use more sophisticated testing techniques for async operations
    });
  });
});