"use client"

import type React from "react"
import { useState } from "react"
import EnhancedDataTable, { type ColumnConfig, type CrudResult } from "./enhanced-data-table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select"

interface MasterData {
  _id: string
  code: string
  DefaultTax: string
  Description: string
  CreatedBy: string
  CreatedAt: string
}

// Mock store hooks (replace with your actual store implementation)
const useMockStore = () => {
  const [collections] = useState([
    { name: "products", displayName: "Products" },
    { name: "categories", displayName: "Categories" },
    { name: "suppliers", displayName: "Suppliers" },
  ])
  const [selectedCollection, setSelectedCollection] = useState<string>("products")
  const [masterData, setMasterData] = useState<MasterData[]>([
  {
    _id: "1",
    code: "PROD001",
    DefaultTax: "18",
    Description: "Premium Laptop 15.6\"",
    CreatedBy: "Admin",
    CreatedAt: "2024-01-15"
  },
  {
    _id: "2",
    code: "PROD002",
    DefaultTax: "12",
    Description: "Wireless Mouse – Ergonomic Design",
    CreatedBy: "User",
    CreatedAt: "2024-01-18"
  },
  {
    _id: "3",
    code: "PROD003",
    DefaultTax: "15",
    Description: "4K Ultra HD Smart TV – 55 inch",
    CreatedBy: "Admin",
    CreatedAt: "2024-02-05"
  },
  {
    _id: "4",
    code: "PROD004",
    DefaultTax: "5",
    Description: "Bluetooth Headphones with Noise Cancellation",
    CreatedBy: "User",
    CreatedAt: "2024-02-12"
  },
  {
    _id: "5",
    code: "PROD005",
    DefaultTax: "20",
    Description: "Gaming Chair – Adjustable, Ergonomic",
    CreatedBy: "Admin",
    CreatedAt: "2024-03-01"
  },
  {
    _id: "6",
    code: "PROD006",
    DefaultTax: "10",
    Description: "Portable External Hard Drive 1TB",
    CreatedBy: "Admin",
    CreatedAt: "2024-03-10"
  },
  {
    _id: "7",
    code: "PROD007",
    DefaultTax: "25",
    Description: "Smartwatch – Fitness Tracker, Heart Rate Monitor",
    CreatedBy: "User",
    CreatedAt: "2024-03-25"
  },
  {
    _id: "8",
    code: "PROD008",
    DefaultTax: "18",
    Description: "Wireless Earbuds with Charging Case",
    CreatedBy: "Admin",
    CreatedAt: "2024-04-03"
  },
  {
    _id: "9",
    code: "PROD009",
    DefaultTax: "8",
    Description: "USB-C Fast Charger – 3 Ports",
    CreatedBy: "User",
    CreatedAt: "2024-04-08"
  },
  {
    _id: "10",
    code: "PROD010",
    DefaultTax: "10",
    Description: "Smart Home Security Camera – Wireless",
    CreatedBy: "Admin",
    CreatedAt: "2024-04-15"
  }
])
  const [loadingCollections] = useState(false)
  const [loadingData] = useState(false)
  const [error] = useState<string | null>(null)

  return {
    collections,
    selectedCollection,
    masterData,
    loadingCollections,
    loadingData,
    error,
    setSelectedCollection,
    setMasterData,
  }
}

const EnhancedMasters: React.FC = () => {
  const {
    collections,
    selectedCollection,
    masterData,
    loadingCollections,
    loadingData,
    error,
    setSelectedCollection,
    setMasterData,
  } = useMockStore()

  const columnConfig: ColumnConfig = {
    defaultTax: {
      header: "Default Tax (%)",
      width: "150px",
      sortable: true,
      searchable: true,
      searchEnabled: true,
      searchSuggestions: ["0", "5", "12", "18", "28"],
      render: (value) => `${value}%`,
    },
    code: {
      header: "Code",
      width: "200px",
      sortable: true,
      searchable: true,
      searchEnabled: true,
      searchSuggestions: ["PROD", "CAT", "SUP"],
    },
    description: {
      header: "Description",
      width: "auto",
      sortable: true,
      searchable: true,
      searchEnabled: true,
    },
    createdBy: {
      header: "Created By",
      width: "150px",
      sortable: true,
      searchable: true,
      searchEnabled: true,
      searchSuggestions: ["Admin", "User", "System"],
    },
    createdAt: {
      header: "Created Date",
      width: "150px",
      sortable: true,
      searchable: true,
      searchEnabled: true,
      render: (value) => new Date(value).toLocaleDateString(),
    },
  }

  const handleEdit = async (item: MasterData): Promise<CrudResult<MasterData>> => {
    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000))

      // Update local state
      setMasterData((prev) => prev.map((existing) => (existing._id === item._id ? item : existing)))

      return {
        success: true,
        data: item,
        message: "Item updated successfully",
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Failed to update item"
      return {
        success: false,
        error: errorMessage,
      }
    }
  }

  const handleDelete = async (item: MasterData): Promise<CrudResult<boolean>> => {
    if (!window.confirm(`Are you sure you want to delete "${item.Description}"?`)) {
      return { success: false, error: "Operation cancelled" }
    }

    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000))

      // Update local state
      setMasterData((prev) => prev.filter((existing) => existing._id !== item._id))

      return {
        success: true,
        data: true,
        message: "Item deleted successfully",
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Failed to delete item"
      return {
        success: false,
        error: errorMessage,
      }
    }
  }

  const handleAdd = async (newItem?: Partial<MasterData>): Promise<CrudResult<MasterData>> => {
    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000))

      const itemToAdd: MasterData = {
        _id: Date.now().toString(),
        code: newItem?.code || "NEW",
        DefaultTax: newItem?.DefaultTax || "0",
        Description: newItem?.Description || "New Item",
        CreatedBy: newItem?.CreatedBy || "Current User",
        CreatedAt: new Date().toISOString(),
      }

      // Update local state
      setMasterData((prev) => [...prev, itemToAdd])

      return {
        success: true,
        data: itemToAdd,
        message: "Item added successfully",
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Failed to add item"
      return {
        success: false,
        error: errorMessage,
      }
    }
  }

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">ENHANCED MASTER TYPE</h1>
        <p className="text-muted-foreground">Manage foundational data categories with advanced search and filtering</p>
      </div>

      {error && (
        <div className="bg-destructive/15 border border-destructive/20 rounded-lg p-4">
          <p className="text-destructive">{error}</p>
        </div>
      )}

      <div className="bg-card rounded-lg border shadow-sm">
        <div className="p-6 border-b">
          <div className="flex items-center justify-between">
            <div className="w-72">
              <Select
                value={selectedCollection || ""}
                onValueChange={(value) => {
                  if (value && value !== selectedCollection) {
                    setSelectedCollection(value)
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
                    <div className="px-2 py-1.5 text-sm text-muted-foreground">No collections available</div>
                  )}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        <div className="p-6">
          <EnhancedDataTable
            data={masterData}
            columnConfig={columnConfig}
            loading={loadingData}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onAdd={handleAdd}
            actionConfig={{
              showEdit: true,
              showDelete: true,
              showAdd: true,
              showDuplicate: false,
              editTooltip: "Edit Item",
              deleteTooltip: "Delete Item",
              addTooltip: "Add New Entry",
            }}
            idField="_id"
            hover={true}
            striped={true}
            size="md"
            searchable={true}
            sortable={true}
            emptyMessage={
              selectedCollection
                ? `No ${selectedCollection.replace("-", " ")} data available`
                : "Select a master type to view data"
            }
          />
        </div>
      </div>
    </div>
  )
}

export default EnhancedMasters
