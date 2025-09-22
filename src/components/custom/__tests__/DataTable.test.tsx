import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import DataTable, { 
  Column, 
  BaseEntity, 
  CrudResult,
  DataTableProps 
} from '../DataTable';

// Mock data interface
interface TestItem extends BaseEntity {
  id: string;
  name: string;
  email: string;
  age: number;
  status: string;
}

// Sample test data
const mockData: TestItem[] = [
  { id: '1', name: 'John Doe', email: 'john@example.com', age: 25, status: 'active' },
  { id: '2', name: 'Jane Smith', email: 'jane@example.com', age: 30, status: 'inactive' },
  { id: '3', name: 'Bob Johnson', email: 'bob@example.com', age: 35, status: 'active' },
];

// Sample columns configuration
const mockColumns: Column<TestItem>[] = [
  { key: 'name', header: 'Name', width: '200px' },
  { key: 'email', header: 'Email', width: '250px' },
  { key: 'age', header: 'Age', width: '100px' },
  { 
    key: 'status', 
    header: 'Status', 
    width: '120px',
    render: (item) => (
      <span className={`px-2 py-1 rounded text-xs ${
        item.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
      }`}>
        {item.status}
      </span>
    )
  },
];

// Default props for testing
const defaultProps: DataTableProps<TestItem> = {
  data: mockData,
  columns: mockColumns,
  loading: false,
  idField: 'id'
};

describe('DataTable Component', () => {
  describe('Basic Rendering', () => {
    test('renders table with data correctly', () => {
      render(<DataTable {...defaultProps} />);
      
      // Check if headers are rendered
      expect(screen.getByText('Name')).toBeInTheDocument();
      expect(screen.getByText('Email')).toBeInTheDocument();
      expect(screen.getByText('Age')).toBeInTheDocument();
      expect(screen.getByText('Status')).toBeInTheDocument();
      
      // Check if data rows are rendered
      expect(screen.getByText('John Doe')).toBeInTheDocument();
      expect(screen.getByText('jane@example.com')).toBeInTheDocument();
      expect(screen.getByText('35')).toBeInTheDocument();
    });

    test('renders empty state when no data provided', () => {
      render(<DataTable {...defaultProps} data={[]} />);
      expect(screen.getByText('No data available')).toBeInTheDocument();
    });

    test('renders custom empty message', () => {
      const customMessage = 'No users found';
      render(
        <DataTable 
          {...defaultProps} 
          data={[]} 
          emptyMessage={customMessage}
        />
      );
      expect(screen.getByText(customMessage)).toBeInTheDocument();
    });

    test('renders loading state', () => {
      render(<DataTable {...defaultProps} loading={true} />);
      expect(screen.getByText('Loading...')).toBeInTheDocument();
    });
  });

  describe('Action Configuration', () => {
    test('renders edit action when configured', () => {
      const onEdit = jest.fn();
      render(
        <DataTable 
          {...defaultProps} 
          onEdit={onEdit}
          actionConfig={{ showEdit: true }}
        />
      );
      
      const editButtons = screen.getAllByTitle('Edit');
      expect(editButtons).toHaveLength(mockData.length);
    });

    test('renders delete action when configured', () => {
      const onDelete = jest.fn();
      render(
        <DataTable 
          {...defaultProps} 
          onDelete={onDelete}
          actionConfig={{ showDelete: true }}
        />
      );
      
      const deleteButtons = screen.getAllByTitle('Delete');
      expect(deleteButtons).toHaveLength(mockData.length);
    });

    test('renders duplicate action when configured', () => {
      const onDuplicate = jest.fn();
      render(
        <DataTable 
          {...defaultProps} 
          onDuplicate={onDuplicate}
          actionConfig={{ showDuplicate: true }}
        />
      );
      
      const duplicateButtons = screen.getAllByTitle('Duplicate');
      expect(duplicateButtons).toHaveLength(mockData.length);
    });

    test('does not render actions column when no actions configured', () => {
      render(<DataTable {...defaultProps} />);
      expect(screen.queryByText('Actions')).not.toBeInTheDocument();
    });

    test('renders custom action column header', () => {
      render(
        <DataTable 
          {...defaultProps} 
          onEdit={jest.fn()}
          actionConfig={{ 
            showEdit: true, 
            actionColumnHeader: 'Operations' 
          }}
        />
      );
      expect(screen.getByText('Operations')).toBeInTheDocument();
    });
  });

  describe('CRUD Operations', () => {
    test('calls onEdit when edit button is clicked', async () => {
      const onEdit = jest.fn().mockResolvedValue({ success: true });
      render(
        <DataTable 
          {...defaultProps} 
          onEdit={onEdit}
          actionConfig={{ showEdit: true }}
        />
      );
      
      const editButtons = screen.getAllByTitle('Edit');
      fireEvent.click(editButtons[0]);
      
      await waitFor(() => {
        expect(onEdit).toHaveBeenCalledWith(mockData[0]);
      });
    });

    test('calls onDelete when delete button is clicked', async () => {
      const onDelete = jest.fn().mockResolvedValue({ success: true });
      render(
        <DataTable 
          {...defaultProps} 
          onDelete={onDelete}
          actionConfig={{ showDelete: true }}
        />
      );
      
      const deleteButtons = screen.getAllByTitle('Delete');
      fireEvent.click(deleteButtons[0]);
      
      await waitFor(() => {
        expect(onDelete).toHaveBeenCalledWith(mockData[0]);
      });
    });

    test('calls onDuplicate when duplicate button is clicked', async () => {
      const onDuplicate = jest.fn().mockResolvedValue({ success: true });
      render(
        <DataTable 
          {...defaultProps} 
          onDuplicate={onDuplicate}
          actionConfig={{ showDuplicate: true }}
        />
      );
      
      const duplicateButtons = screen.getAllByTitle('Duplicate');
      fireEvent.click(duplicateButtons[0]);
      
      await waitFor(() => {
        expect(onDuplicate).toHaveBeenCalledWith(mockData[0]);
      });
    });

    test('shows loading spinner during edit operation', async () => {
      const onEdit = jest.fn().mockImplementation(() => new Promise(resolve => 
        setTimeout(() => resolve({ success: true }), 100)
      ));
      
      render(
        <DataTable 
          {...defaultProps} 
          onEdit={onEdit}
          actionConfig={{ showEdit: true }}
          loading={{ edit: '1' }}
        />
      );
      
      // Should show loading spinner for the first item
      const editButtons = screen.getAllByTitle('Edit');
      const firstEditButton = editButtons[0];
      expect(firstEditButton).toBeDisabled();
    });
  });

  describe('Pagination', () => {
    test('renders pagination when provided', () => {
      const pagination = {
        current: 1,
        pageSize: 10,
        total: 100,
        onChange: jest.fn()
      };
      
      render(
        <DataTable 
          {...defaultProps} 
          pagination={pagination}
        />
      );
      
      expect(screen.getByText('Items per page:')).toBeInTheDocument();
      expect(screen.getByText('Showing 1-10 of 100')).toBeInTheDocument();
    });

    test('calls pagination onChange when page size is changed', () => {
      const onChange = jest.fn();
      const pagination = {
        current: 1,
        pageSize: 10,
        total: 100,
        onChange
      };
      
      render(
        <DataTable 
          {...defaultProps} 
          pagination={pagination}
        />
      );
      
      const select = screen.getByDisplayValue('10');
      fireEvent.change(select, { target: { value: '25' } });
      
      expect(onChange).toHaveBeenCalledWith(1, 25);
    });
  });

  describe('Row Interactions', () => {
    test('calls onRowClick when row is clicked', () => {
      const onRowClick = jest.fn();
      render(
        <DataTable 
          {...defaultProps} 
          onRowClick={onRowClick}
        />
      );
      
      const firstRow = screen.getByText('John Doe').closest('tr');
      fireEvent.click(firstRow!);
      
      expect(onRowClick).toHaveBeenCalledWith(mockData[0], 0);
    });

    test('applies hover styles when enabled', () => {
      render(<DataTable {...defaultProps} hover={true} />);
      
      const firstRow = screen.getByText('John Doe').closest('tr');
      expect(firstRow).toHaveClass('hover:bg-gray-50');
    });

    test('applies striped styles when enabled', () => {
      render(<DataTable {...defaultProps} striped={true} />);
      
      const rows = screen.getAllByRole('row');
      // Skip header row (index 0)
      const dataRows = rows.slice(1);
      
      // Every even row (0-indexed) should have striped class
      expect(dataRows[0]).toHaveClass('bg-gray-50');
      expect(dataRows[1]).not.toHaveClass('bg-gray-50');
    });
  });

  describe('Sorting', () => {
    test('renders sort indicators when sortable', () => {
      render(
        <DataTable 
          {...defaultProps} 
          sortable={true}
        />
      );
      
      const nameHeader = screen.getByText('Name').closest('th');
      expect(nameHeader).toHaveClass('cursor-pointer');
    });

    test('calls onSort when sortable header is clicked', () => {
      const onSort = jest.fn();
      render(
        <DataTable 
          {...defaultProps} 
          sortable={true}
          onSort={onSort}
        />
      );
      
      const nameHeader = screen.getByText('Name').closest('th');
      fireEvent.click(nameHeader!);
      
      expect(onSort).toHaveBeenCalledWith('name', 'asc');
    });
  });

  describe('Custom Styling', () => {
    test('applies custom className', () => {
      const { container } = render(
        <DataTable 
          {...defaultProps} 
          className="custom-table"
        />
      );
      
      expect(container.firstChild).toHaveClass('custom-table');
    });

    test('applies different sizes correctly', () => {
      const { rerender } = render(
        <DataTable 
          {...defaultProps} 
          size="sm"
        />
      );
      
      let cells = screen.getAllByRole('cell');
      expect(cells[0]).toHaveClass('px-3 py-2 text-xs');
      
      rerender(
        <DataTable 
          {...defaultProps} 
          size="lg"
        />
      );
      
      cells = screen.getAllByRole('cell');
      expect(cells[0]).toHaveClass('px-8 py-6 text-base');
    });

    test('applies sticky header when enabled', () => {
      render(
        <DataTable 
          {...defaultProps} 
          stickyHeader={true}
        />
      );
      
      const thead = screen.getByRole('rowgroup');
      expect(thead).toHaveClass('sticky top-0 z-10');
    });
  });

  describe('Accessibility', () => {
    test('has proper table structure', () => {
      render(<DataTable {...defaultProps} />);
      
      expect(screen.getByRole('table')).toBeInTheDocument();
      expect(screen.getAllByRole('columnheader')).toHaveLength(mockColumns.length);
      expect(screen.getAllByRole('row')).toHaveLength(mockData.length + 1); // +1 for header
    });

    test('action buttons have proper titles for screen readers', () => {
      render(
        <DataTable 
          {...defaultProps} 
          onEdit={jest.fn()}
          onDelete={jest.fn()}
          actionConfig={{ 
            showEdit: true, 
            showDelete: true,
            editTooltip: 'Edit user',
            deleteTooltip: 'Delete user'
          }}
        />
      );
      
      expect(screen.getAllByTitle('Edit user')).toHaveLength(mockData.length);
      expect(screen.getAllByTitle('Delete user')).toHaveLength(mockData.length);
    });
  });
});