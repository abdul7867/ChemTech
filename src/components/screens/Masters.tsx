import React, { useState, useEffect } from 'react';
import DataTable, { Column, BaseEntity, CrudResult } from '../custom/DataTable';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';
import { 
  useMastersStore,
  useCollections,
  useSelectedCollection,
  useMasterData,
  useLoadingCollections,
  useLoadingData,
  useMastersError
} from '../../stores/mastersStore';
import type { MasterData } from '../../stores/mastersStore';



const Masters: React.FC = () => {
  // Zustand store hooks - single source of truth
  const collections = useCollections();
  const selectedCollection = useSelectedCollection();
  const masterData = useMasterData();
  const loadingCollections = useLoadingCollections();
  const loadingData = useLoadingData();
  const error = useMastersError();
  
  // Zustand store actions
  const {
    setSelectedCollection,
    loadCollections,
    loadMasterData,
    addMasterItemAsync,
    updateMasterItemAsync,
    removeMasterItemAsync
  } = useMastersStore();

  // Load collections on component mount
  useEffect(() => {
    // Only load if collections are empty
    if (collections.length === 0 && !loadingCollections) {
      loadCollections();
    }
  }, [collections.length, loadingCollections, loadCollections]);

  // Load master data when collection changes
  useEffect(() => {
    if (selectedCollection) {
      console.log('Loading master data for collection:', selectedCollection);
      loadMasterData(selectedCollection);
    }
  }, [selectedCollection, loadMasterData]);

  // Debug log for collections and selectedCollection
  useEffect(() => {
    console.log('Collections:', collections);
    console.log('Selected Collection:', selectedCollection);
    console.log('Loading Collections:', loadingCollections);
  }, [collections, selectedCollection, loadingCollections]);

  const handleEdit = async (item: MasterData): Promise<CrudResult<MasterData>> => {
    try {
      await updateMasterItemAsync(selectedCollection, item._id, item);
      return {
        success: true,
        data: item,
        message: 'Item updated successfully'
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to update item';
      return { 
        success: false, 
        error: errorMessage 
      };
    }
  };

  const handleDelete = async (item: MasterData): Promise<CrudResult<boolean>> => {
    if (!window.confirm(`Are you sure you want to delete "${item.Description}"?`)) {
      return { success: false, error: 'Operation cancelled' };
    }

    try {
      await removeMasterItemAsync(selectedCollection, item._id);
      return {
        success: true,
        data: true,
        message: 'Item deleted successfully'
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to delete item';
      return { 
        success: false, 
        error: errorMessage 
      };
    }
  };

  const handleAdd = async (newItem?: Partial<MasterData>): Promise<CrudResult<MasterData>> => {
    try {
      const itemToAdd = {
        code: newItem?.code || 'NEW',
        DefaultTax: newItem?.DefaultTax || '0',
        Description: newItem?.Description || 'New Item',
        CreatedBy: newItem?.CreatedBy || '',
        CreatedAt: newItem?.CreatedAt || new Date().toString(),
      };
      
      await addMasterItemAsync(selectedCollection, itemToAdd);
      
      return {
        success: true,
        data: itemToAdd as MasterData,
        message: 'Item added successfully'
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to add item';
      return { 
        success: false, 
        error: errorMessage 
      };
    }
  };

  // const handleDuplicate = async (item: MasterData): Promise<CrudResult<MasterData>> => {
  //   try {
  //     const duplicateItem = {
  //       code: `${item.code}_COPY`,
  //       DefaultTax: item.DefaultTax,
  //       Description: `${item.Description} (Copy)`
  //     };
      
  //     await addMasterItemAsync(selectedCollection, duplicateItem);
      
  //     return {
  //       success: true,
  //       data: duplicateItem as MasterData,
  //       message: 'Item duplicated successfully'
  //     };
  //   } catch (error) {
  //     const errorMessage = error instanceof Error ? error.message : 'Failed to duplicate item';
  //     return { 
  //       success: false, 
  //       error: errorMessage 
  //     };
  //   }
  // };

  const columns: Column<MasterData>[] = [
    { key: 'defaultTax', header: 'Default Tax(%)', width: '200px' },
    { key: 'code', header: 'Code', width: '200px' },
    { key: 'description', header: 'Description', width: 'auto' },
    {key:'createdBy',header:'c r',width:'auto'},
    {key:'createdDate',header:'a r',width:'auto'}

  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">MASTER TYPE</h1>
        <p className="text-gray-600">Manage foundational data categories</p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-800">{error}</p>
        </div>
      )}

      <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div className="w-72">
              <Select
                value={selectedCollection || ""}
                onValueChange={(value) => {
                  if (value && value !== selectedCollection) {
                    setSelectedCollection(value);
                  }
                }}
                disabled={loadingCollections || collections.length === 0}
              >
                <SelectTrigger>
                  <SelectValue 
                    placeholder={
                      loadingCollections 
                        ? "Loading collections..." 
                        : collections.length === 0
                        ? "No collections available"
                        : "Select a master type"
                    } 
                  />
                </SelectTrigger>
                <SelectContent>
                  {collections.length > 0 ? (
                    collections.map((option) => (
                      <SelectItem key={option.name} value={option.name}>
                        {option.displayName}
                      </SelectItem>
                    ))
                  ) : (
                    <div className="px-2 py-1.5 text-sm text-gray-500">
                      No collections available
                    </div>
                  )}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        <div className="p-6">
          <DataTable
            data={masterData}
            columns={columns}
            loading={loadingData}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onAdd={handleAdd}
            // onDuplicate={handleDuplicate}
            actionConfig={{
              showEdit: true,
              showDelete: true,
              showAdd: true,
              showDuplicate: true,
              editTooltip: 'Edit Item',
              deleteTooltip: 'Delete Item',
              addTooltip: 'Add New Entry',
              // duplicateTooltip: 'Duplicate Item'
            }}
            idField="_id"
            hover={true}
            striped={true}
            size="md"
            emptyMessage={selectedCollection ? `No ${selectedCollection.replace('-', ' ')} data available` : 'Select a master type to view data'}
          />
        </div>
      </div>
    </div>
  );
};

export default Masters;