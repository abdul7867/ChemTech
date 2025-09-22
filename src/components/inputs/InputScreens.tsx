import React, { useState } from 'react';
import { RefreshCw, Save } from 'lucide-react';
import { Button } from '../ui/shadcn/button';
import DataTable, { Column, BaseEntity, CrudResult } from '../../components/custom/DataTable';
import { useDataTable } from '../../hooks/useDataTable';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/shadcn/select';
import { Checkbox } from '../custom/Checkbox';

interface EquipmentItem extends BaseEntity {
  id: string;
  equipmentCategory: string;
  quantity: string;
  rate: string;
  amount: string;
}

const InputScreens: React.FC = () => {
  const [activeTab, setActiveTab] = useState('equipment-cost');
  const [visibleColumns, setVisibleColumns] = useState({
    equipmentCategory: true,
    quantity: true,
    rate: true,
    amount: true,
  });

  // Sample data for initial state
  const sampleData: EquipmentItem[] = [
    {
      id: '1',
      equipmentCategory: 'Pumps',
      quantity: '5',
      rate: '15000',
      amount: '75000',
    },
    {
      id: '2',
      equipmentCategory: 'Compressors',
      quantity: '3',
      rate: '25000',
      amount: '75000',
    },
    {
      id: '3',
      equipmentCategory: 'Heat Exchangers',
      quantity: '8',
      rate: '8000',
      amount: '64000',
    },
  ];

  // Use the enhanced data table hook
  const {
    data,
    setData,
    loading,
    pagination,
    handleAdd: addItem,
    handleEdit: editItem,
    handleDelete: deleteItem,
    refreshData,
    searchQuery,
    setSearchQuery
  } = useDataTable<EquipmentItem>({
    initialData: sampleData,
    pageSize: 10,
    idField: 'id'
  });

  const tabs = [
    { id: 'equipment-cost', label: 'Equipment Cost' },
    { id: 'plant-cost', label: 'Plant Cost' },
    { id: 'project-basis', label: 'Project Basis' },
    { id: 'variable-cost', label: 'Variable Cost' },
    { id: 'fixed-cost', label: 'Fixed Cost' },
    { id: 'sales-revenue', label: 'Sales Revenue' },
    { id: 'project-data-cost', label: 'Project Data Cost' },
  ];

  const handleColumnToggle = (column: string) => {
    setVisibleColumns(prev => ({
      ...prev,
      [column as keyof typeof prev]: !prev[column as keyof typeof prev],
    }));
  };

  const handleEdit = async (item: EquipmentItem): Promise<CrudResult<EquipmentItem>> => {
    console.log('Edit row:', item.id);
    // Return the item as edited without modifications
    return await editItem(item.id, item);
  };

  const handleDelete = async (item: EquipmentItem): Promise<CrudResult<boolean>> => {
    console.log('Delete row:', item.id);
    if (window.confirm(`Are you sure you want to delete ${item.equipmentCategory}?`)) {
      return await deleteItem(item.id);
    }
    return { success: false, error: 'Operation cancelled' };
  };

  const handleAdd = async (newItem?: Partial<EquipmentItem>): Promise<CrudResult<EquipmentItem>> => {
    console.log('Add new row', newItem);
    
    // If newItem is provided (from inline add), use it; otherwise create default
    const itemToAdd: EquipmentItem = {
      id: `${Date.now()}`,
      equipmentCategory: newItem?.equipmentCategory || 'New Equipment',
      quantity: newItem?.quantity || '1',
      rate: newItem?.rate || '1000',
      amount: newItem?.amount || '1000'
    };
    
    return await addItem(itemToAdd);
  };

  const handleRefreshTable = () => {
    console.log('Refresh table');
    refreshData();
  };

  const handleSaveData = () => {
    console.log('Save data', data);
    // Implement save logic here
  };

  const getColumns = () => {
    const baseColumns: Column<EquipmentItem>[] = [];
    
    if (visibleColumns.equipmentCategory) {
      baseColumns.push({ key: 'equipmentCategory', header: 'Equipment Category', width: '200px' });
    }
    if (visibleColumns.quantity) {
      baseColumns.push({ key: 'quantity', header: 'Quantity', width: '120px' });
    }
    if (visibleColumns.rate) {
      baseColumns.push({ key: 'rate', header: 'Rate (USD)', width: '150px' });
    }
    if (visibleColumns.amount) {
      baseColumns.push({ key: 'amount', header: 'Amount (USD)', width: '150px' });
    }

    return baseColumns;
  };

  return (
    <div className="space-y-6">
      {/* Tab Navigation */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8 overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`whitespace-nowrap py-2 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === tab.id
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Column Visibility Controls */}
      <div className="bg-gray-50 rounded-lg p-4">
        <h4 className="font-medium text-gray-900 mb-3">Select Columns to Display</h4>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <Checkbox
            label="Equipment Category"
            checked={visibleColumns.equipmentCategory}
            onChange={() => handleColumnToggle('equipmentCategory')}
          />
          <Checkbox
            label="Quantity"
            checked={visibleColumns.quantity}
            onChange={() => handleColumnToggle('quantity')}
          />
          <Checkbox
            label="Rate"
            checked={visibleColumns.rate}
            onChange={() => handleColumnToggle('rate')}
          />
          <Checkbox
            label="Amount"
            checked={visibleColumns.amount}
            onChange={() => handleColumnToggle('amount')}
          />
        </div>
      </div>

      
      {/* Data Table */}
      <div className="bg-white border border-gray-200 rounded-lg">
        <DataTable
          data={data}
          columns={getColumns()}
          loading={loading}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onAdd={handleAdd}
          actionConfig={{
            showEdit: true,
            showDelete: true,
            showAdd: true,
            showDuplicate: true,
            editTooltip: 'Edit Entry',
            deleteTooltip: 'Delete Entry',
            addTooltip: 'Add New Entry',
            duplicateTooltip: 'Duplicate Entry'
          }}
          pagination={pagination}
          hover={true}
          striped={false}
          size="md"
          emptyMessage="No equipment data available"
          searchable={true}
          sortable={true}
        />
      </div>
    </div>
  );
};

export default InputScreens;