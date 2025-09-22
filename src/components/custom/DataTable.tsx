import React, { useState, useCallback, useMemo } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Edit2,
  Trash2,
  Plus,
  MoreHorizontal,
  Check,
  X,
  Search,
  Filter,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { Button } from '../ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover';
import { Switch } from '../ui/switch';

// Base interfaces for type safety
export interface BaseEntity {
  id?: string | number;
  _id?: string | number;
  [key: string]: any;
}

// Enhanced column interface with search capabilities
export interface Column<T extends BaseEntity = BaseEntity> {
  key: keyof T | string;
  header: string;
  width?: string;
  sortable?: boolean;
  searchable?: boolean;
  searchEnabled?: boolean; // Added enable/disable for search
  searchSuggestions?: string[]; // Added suggestions list
  render?: (item: T, index: number) => React.ReactNode;
  className?: string;
  headerClassName?: string;
}

// Enhanced pagination interface
export interface Pagination {
  pageSize: number;
  total: number;
  current: number;
  onChange: (page: number, pageSize: number) => void;
  showSizeChanger?: boolean;
  showQuickJumper?: boolean;
  pageSizeOptions?: number[];
}

// CRUD operation result interface
export interface CrudResult<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// Enhanced CRUD handlers with async support and results
export interface CrudHandlers<T extends BaseEntity = BaseEntity> {
  onEdit?: (item: T) => Promise<CrudResult<T>> | CrudResult<T> | void;
  onDelete?: (item: T) => Promise<CrudResult<boolean>> | CrudResult<boolean> | void;
  onAdd?: (newItem?: Partial<T>) => Promise<CrudResult<T>> | CrudResult<T> | void;
  onView?: (item: T) => void;
  onDuplicate?: (item: T) => Promise<CrudResult<T>> | CrudResult<T> | void;
}

// Enhanced action configuration
export interface ActionConfig {
  showEdit?: boolean;
  showDelete?: boolean;
  showAdd?: boolean;
  showView?: boolean;
  showDuplicate?: boolean;
  editTooltip?: string;
  deleteTooltip?: string;
  addTooltip?: string;
  viewTooltip?: string;
  duplicateTooltip?: string;
  actionColumnWidth?: string;
  actionColumnHeader?: string;
  customActions?: Array<{
    key: string;
    label: string;
    icon?: React.ReactNode;
    onClick: (item: any) => void;
    className?: string;
    show?: (item: any) => boolean;
  }>;
}

// Selection configuration
export interface SelectionConfig<T extends BaseEntity = BaseEntity> {
  enabled?: boolean;
  onSelectionChange?: (selectedItems: T[], selectedIds: Array<string | number>) => void;
  selectedIds?: Array<string | number>;
  selectAll?: boolean;
  onSelectAll?: (selected: boolean, items: T[]) => void;
}

// Loading states
export interface LoadingStates {
  table?: boolean;
  edit?: string | number | null;
  delete?: string | number | null;
  add?: boolean;
}

export interface ColumnConfig {
  [key: string]: {
    header: string;
    width?: string;
    sortable?: boolean;
    searchable?: boolean;
    searchEnabled?: boolean;
    searchSuggestions?: string[];
    render?: (value: any, item: any, index: number) => React.ReactNode;
  };
}

// Enhanced DataTable props
export interface DataTableProps<T extends BaseEntity = BaseEntity> {
  data: T[];
  columns?: Column<T>[]; // Made optional since we can use columnConfig
  columnConfig?: ColumnConfig; // Added column configuration from parent
  loading?: boolean | LoadingStates;
  pagination?: Pagination;
  className?: string;
  tableClassName?: string;
  headerClassName?: string;
  rowClassName?: string | ((item: T, index: number) => string);
  onEdit?: (item: T) => Promise<CrudResult<T>> | CrudResult<T> | void;
  onDelete?: (item: T) => Promise<CrudResult<boolean>> | CrudResult<boolean> | void;
  onAdd?: (newItem?: Partial<T>) => Promise<CrudResult<T>> | CrudResult<T> | void;
  onView?: (item: T) => void;
  onDuplicate?: (item: T) => Promise<CrudResult<T>> | CrudResult<T> | void;
  actionConfig?: ActionConfig;
  selectionConfig?: SelectionConfig<T>;
  idField?: keyof T;
  emptyMessage?: string;
  onRowClick?: (item: T, index: number) => void;
  searchable?: boolean;
  sortable?: boolean;
  onSort?: (field: keyof T, direction: 'asc' | 'desc') => void;
  sortField?: keyof T;
  sortDirection?: 'asc' | 'desc';
  maxHeight?: string;
  stickyHeader?: boolean;
  striped?: boolean;
  bordered?: boolean;
  hover?: boolean;
  size?: 'sm' | 'md' | 'lg';
}
const DataTable = <T extends BaseEntity>({
  data,
  columns: propColumns,
  columnConfig, // Added column configuration
  loading = false,
  pagination,
  className = '',
  onEdit,
  onDelete,
  onAdd,
  actionConfig = {},
  onView,
  onDuplicate,
  // selectionConfig,
  idField = 'id' as keyof T,
  emptyMessage = 'No data available',
  onRowClick,
  // searchable = false,
  sortable = false,
  onSort,
  sortField,
  sortDirection,
  maxHeight,
  stickyHeader = false,
  striped = false,
  bordered = true,
  hover = true,
  // size = 'md',
  tableClassName = '',
  headerClassName = '',
  rowClassName = ''
}: DataTableProps<T>) => {
  const [hoveredRow, setHoveredRow] = useState<string | number | null>(null);
  const [loadingStates, setLoadingStates] = useState<LoadingStates>({});
  const [sortConfig, setSortConfig] = useState<{
    field: keyof T | null;
    direction: 'asc' | 'desc';
  }>({ field: sortField || null, direction: sortDirection || 'asc' });
  
  // Inline editing state
  const [editingItem, setEditingItem] = useState<string | number | null>(null);
  const [editValues, setEditValues] = useState<Partial<T>>({});
  
  // Inline adding state
  const [isAdding, setIsAdding] = useState(false);
  const [addValues, setAddValues] = useState<Partial<T>>({});

  // Enhanced state management for search toggles
  const [columnSearches, setColumnSearches] = useState<Record<string, string>>({});
  const [searchEnabled, setSearchEnabled] = useState<Record<string, boolean>>(() => {
    // Initialize search enabled state for all searchable columns
    const initialState: Record<string, boolean> = {};
    if (columnConfig) {
      Object.entries(columnConfig).forEach(([key, config]) => {
        if (config.searchable !== false) {
          initialState[key] = config.searchEnabled ?? true;
        }
      });
    } else if (propColumns) {
      propColumns.forEach(col => {
        if (col.searchable !== false) {
          initialState[String(col.key)] = col.searchEnabled ?? true;
        }
      });
    }
    return initialState;
  });

  const columns = useMemo(() => {
    if (columnConfig && data.length > 0) {
      return Object.entries(columnConfig).map(([key, config]) => ({
        key,
        header: config.header,
        width: config.width,
        sortable: config.sortable,
        searchable: config.searchable,
        searchEnabled: config.searchEnabled,
        searchSuggestions: config.searchSuggestions,
        render: config.render
          ? (item: T, index: number) => config.render!(item[key as keyof T], item, index)
          : undefined,
      })) as Column<T>[];
    }
    return propColumns || [];
  }, [columnConfig, propColumns, data]);

  const filteredData = useMemo(() => {
    if (Object.keys(columnSearches).length === 0) return data;

    return data.filter((item) => {
      return Object.entries(columnSearches).every(([columnKey, searchValue]) => {
        if (!searchValue || !searchEnabled[columnKey]) return true;

        const itemValue = String(item[columnKey as keyof T] || '').toLowerCase();
        return itemValue.includes(searchValue.toLowerCase());
      });
    });
  }, [data, columnSearches, searchEnabled]);

  const getSearchSuggestions = useCallback(
    (columnKey: string) => {
      const column = columns.find((col) => col.key === columnKey);
      if (column?.searchSuggestions) {
        return column.searchSuggestions;
      }

      // Generate suggestions from data
      const uniqueValues = [
        ...new Set(data.map((item) => String(item[columnKey as keyof T] || '')).filter(Boolean)),
      ].slice(0, 10);

      return uniqueValues;
    },
    [columns, data],
  );

  // Handle loading states
  const isTableLoading = typeof loading === 'boolean' ? loading : loading?.table || false;
  const getItemLoadingState = useCallback((itemId: string | number, operation: 'edit' | 'delete') => {
    if (typeof loading === 'object' && loading !== null) {
      return loading[operation] === itemId;
    }
    return false;
  }, [loading]);

  // Handle sorting
  const handleSort = useCallback((field: keyof T) => {
    if (!sortable) return;
    
    const newDirection = sortConfig.field === field && sortConfig.direction === 'asc' ? 'desc' : 'asc';
    setSortConfig({ field, direction: newDirection });
    
    if (onSort) {
      onSort(field, newDirection);
    }
  }, [sortable, sortConfig, onSort]);

  // Enhanced CRUD operation handlers with loading states
  const handleEdit = useCallback(async (item: T) => {
    if (!onEdit) return;
    
    const itemId = item[idField];
    setEditingItem(itemId);
    setEditValues(item);
  }, [onEdit, idField]);

  const handleSaveEdit = useCallback(async () => {
    if (!onEdit || editingItem === null) return;
    
    const originalItem = filteredData.find(item => item[idField] === editingItem);
    if (!originalItem) return;

    const updatedItem = { ...originalItem, ...editValues };
    
    setLoadingStates(prev => ({ ...prev, edit: editingItem }));
    try {
      await onEdit(updatedItem);
      setEditingItem(null);
      setEditValues({});
    } finally {
      setLoadingStates(prev => ({ ...prev, edit: null }));
    }
  }, [onEdit, editingItem, editValues, filteredData, idField]);

  const handleCancelEdit = useCallback(() => {
    setEditingItem(null);
    setEditValues({});
  }, []);

  // Inline add handlers
  const handleStartAdd = useCallback(() => {
    if (isAdding) return; // Prevent multiple add modes
    
    setIsAdding(true);
    // Initialize add values with empty strings for editable columns
    const initialValues: Partial<T> = {};
    columns.forEach(column => {
      if (column.key !== 'actions' && typeof column.key === 'string') {
        initialValues[column.key as keyof T] = '' as any;
      }
    });
    setAddValues(initialValues);
  }, [columns, isAdding]);

  const handleSaveAdd = useCallback(async () => {
    if (!onAdd) return;
    
    setLoadingStates(prev => ({ ...prev, add: true }));
    try {
      // Create the new item with the form values
      const newItem = {
        ...addValues
      } as Partial<T>;
      
      const result = await onAdd(newItem);
      
      // Only reset state if the operation was successful
      // The parent component should handle updating the data array
      setIsAdding(false);
      setAddValues({});
    } catch (error) {
      console.error('Error adding item:', error);
      // Keep the form open so user can retry
    } finally {
      setLoadingStates(prev => ({ ...prev, add: false }));
    }
  }, [onAdd, addValues]);

  const handleCancelAdd = useCallback(() => {
    setIsAdding(false);
    setAddValues({});
  }, []);

  const handleDelete = useCallback(async (item: T) => {
    if (!onDelete) return;
    
    setLoadingStates(prev => ({ ...prev, delete: item[idField] }));
    try {
      await onDelete(item);
    } finally {
      setLoadingStates(prev => ({ ...prev, delete: null }));
    }
  }, [onDelete, idField]);

  // const handleAdd = useCallback(async (newItem?: Partial<T>) => {
  //   if (!onAdd) return;
    
  //   setLoadingStates(prev => ({ ...prev, add: true }));
  //   try {
  //     await onAdd(newItem);
  //   } finally {
  //     setLoadingStates(prev => ({ ...prev, add: false }));
  //   }
  // }, [onAdd]);
  
  // Merge all CRUD handlers
  // const crudHandlers: CrudHandlers<T> = useMemo(() => ({
  //   onEdit,
  //   onDelete,
  //   onAdd,
  //   onView,
  //   onDuplicate
  // }), [onEdit, onDelete, onAdd, onView, onDuplicate]);

  // Enhanced action config with defaults
  const finalActionConfig: ActionConfig = useMemo(() => ({
    showEdit: false,
    showDelete: false,
    showAdd: false,
    showView: false,
    showDuplicate: false,
    editTooltip: 'Edit',
    deleteTooltip: 'Delete',
    addTooltip: 'Add New',
    viewTooltip: 'View',
    duplicateTooltip: 'Duplicate',
    actionColumnWidth: '120px',
    actionColumnHeader: 'Actions',
    customActions: [],
    ...actionConfig
  }), [actionConfig]);
  // Create action column if any CRUD operations are enabled
  const hasActions = finalActionConfig.showEdit || finalActionConfig.showDelete || 
                     finalActionConfig.showAdd || finalActionConfig.showView || 
                     finalActionConfig.showDuplicate || 
                     (finalActionConfig.customActions && finalActionConfig.customActions.length > 0);
  
  const allColumns = [...columns];
  
  if (hasActions) {
    const actionColumn: Column<T> = {
      key: 'actions',
      header: finalActionConfig.actionColumnHeader || 'Actions',
      width: finalActionConfig.actionColumnWidth || '120px',
      render: (item: T) => {
        const itemId = item[idField];
        const isEditLoading = getItemLoadingState(itemId, 'edit');
        const isDeleteLoading = getItemLoadingState(itemId, 'delete');
        
        return (
          <div className="flex items-center gap-1">
            {finalActionConfig.showView && onView && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onView(item);
                }}
                type="button"
                title={finalActionConfig.viewTooltip}
                className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded transition-all"
              >
                <MoreHorizontal className="w-4 h-4" />
              </button>
            )}
            {finalActionConfig.showEdit && onEdit && (
              editingItem === itemId ? (
                <div className="flex items-center gap-1">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSaveEdit();
                    }}
                    disabled={isEditLoading}
                    type="button"
                    title="Save"
                    className="p-1.5 text-green-600 hover:text-green-700 hover:bg-green-50 rounded transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isEditLoading ? (
                      <div className="w-4 h-4 border-2 border-green-600 border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <Check className="w-4 h-4" />
                    )}
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleCancelEdit();
                    }}
                    type="button"
                    title="Cancel"
                    className="p-1.5 text-red-600 hover:text-red-700 hover:bg-red-50 rounded transition-all"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleEdit(item);
                  }}
                  disabled={editingItem !== null && editingItem !== itemId}
                  type="button"
                  title={finalActionConfig.editTooltip}
                  className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
              )
            )}
            {finalActionConfig.showDelete && onDelete && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleDelete(item);
                }}
                disabled={isDeleteLoading}
                type="button"
                title={finalActionConfig.deleteTooltip}
                className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isDeleteLoading ? (
                  <div className="w-4 h-4 border-2 border-red-600 border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Trash2 className="w-4 h-4" />
                )}
              </button>
            )}
            {finalActionConfig.showDuplicate && onDuplicate && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onDuplicate(item);
                }}
                type="button"
                title={finalActionConfig.duplicateTooltip}
                className="p-1.5 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded transition-all"
              >
                <Plus className="w-4 h-4" />
              </button>
            )}
            {finalActionConfig.showAdd && onAdd && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleStartAdd();
                }}
                disabled={editingItem !== null || isAdding}
                type="button"
                title={finalActionConfig.addTooltip}
                className="p-1.5 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Plus className="w-4 h-4" />
              </button>
            )}
            {finalActionConfig.customActions?.map((action) => {
              if (action.show && !action.show(item)) return null;
              return (
                <button
                  key={action.key}
                  onClick={(e) => {
                    e.stopPropagation();
                    action.onClick(item);
                  }}
                  type="button"
                  title={action.label}
                  className={action.className || "p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded transition-all"}
                >
                  {action.icon || <MoreHorizontal className="w-4 h-4" />}
                </button>
              );
            })}
          </div>
        );
      }
    };
    allColumns.push(actionColumn);
  }
  // // Size classes
  // const sizeClasses = {
  //   sm: 'px-3 py-2 text-xs',
  //   md: 'px-6 py-4 text-sm',
  //   lg: 'px-8 py-6 text-base'
  // };

  // const headerSizeClasses = {
  //   sm: 'px-3 py-2 text-xs',
  //   md: 'px-6 py-3 text-xs',
  //   lg: 'px-8 py-4 text-sm'
  // };

  if (isTableLoading) {
    return (
      <div className={`bg-card rounded-lg border ${className}`}>
        <div className="p-8 text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="mt-2 text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`bg-card rounded-lg ${bordered ? "border" : ""} overflow-hidden ${className}`}
      style={{ maxHeight }}
    >
      {/* Header with Add button */}
      {finalActionConfig.showAdd && onAdd && (
        <div className="px-6 py-4 bg-muted/50 border-b flex justify-between items-center">
          <h3 className="text-lg font-medium">Data Management</h3>
          <Button onClick={handleStartAdd} disabled={editingItem !== null || isAdding} className="gap-2">
            <Plus className="w-4 h-4" />
            Add New
          </Button>
        </div>
      )}

      <div className="overflow-x-auto">
        <Table className={tableClassName}>
          <TableHeader className={`${stickyHeader ? "sticky top-0 z-10" : ""} ${headerClassName}`}>
            <TableRow>
              {allColumns.map((column) => {
                const isSortable = sortable && column.sortable !== false;
                const isSorted = sortConfig.field === column.key;
                const isSearchable = column.searchable !== false;

                return (
                  <TableHead
                    key={String(column.key)}
                    className={`${column.headerClassName || ""} px-4 py-3`}
                    style={{ width: column.width }}
                  >
                    <div className="space-y-2">
                      {/* Header with sort */}
                      <div
                        className={`flex items-center gap-1 ${isSortable ? "cursor-pointer hover:text-foreground select-none" : ""}`}
                        onClick={isSortable ? () => handleSort(column.key as keyof T) : undefined}
                      >
                        {column.header}
                        {isSortable && (
                          <span className={`text-muted-foreground ${isSorted ? "text-foreground" : ""}`}>
                            {isSorted ? (
                              sortConfig.direction === "asc" ? (
                                <ChevronUp className="w-4 h-4" />
                              ) : (
                                <ChevronDown className="w-4 h-4" />
                              )
                            ) : (
                              <Filter className="w-4 h-4" />
                            )}
                          </span>
                        )}
                      </div>

                      {isSearchable && column.key !== "actions" && (
                        <div className="flex items-center gap-2 mt-2">
                          <div className="flex-1">
                            <Popover>
                              <PopoverTrigger asChild>
                                <div className="relative">
                                  <input
                                    type="text"
                                    placeholder="Search..."
                                    value={columnSearches[String(column.key)] || ""}
                                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                                      setColumnSearches((prev) => ({
                                        ...prev,
                                        [String(column.key)]: e.target.value,
                                      }));
                                    }}
                                    className="h-8 text-xs pr-8 w-full px-3 py-1 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-50 disabled:text-gray-500 disabled:cursor-not-allowed transition-all"
                                    disabled={!searchEnabled[String(column.key)]}
                                  />
                                  <Search className="w-3 h-3 absolute right-2 top-2.5 text-muted-foreground pointer-events-none" />
                                </div>
                              </PopoverTrigger>
                              <PopoverContent className="w-48 p-2" align="start">
                                <div className="space-y-2">
                                  <div className="text-xs font-medium text-gray-700">Suggestions:</div>
                                  {getSearchSuggestions(String(column.key)).length > 0 ? (
                                    getSearchSuggestions(String(column.key)).map((suggestion, idx) => (
                                      <Button
                                        key={idx}
                                        variant="ghost"
                                        size="sm"
                                        className="w-full justify-start h-8 text-xs hover:bg-gray-100"
                                        onClick={() => {
                                          setColumnSearches((prev) => ({
                                            ...prev,
                                            [String(column.key)]: suggestion,
                                          }));
                                        }}
                                      >
                                        {suggestion}
                                      </Button>
                                    ))
                                  ) : (
                                    <div className="text-xs text-gray-500">No suggestions available</div>
                                  )}
                                </div>
                              </PopoverContent>
                            </Popover>
                          </div>
                          <div className="flex items-center">
                            <Switch
                              checked={searchEnabled[String(column.key)] ?? true}
                              onCheckedChange={(checked: boolean) => {
                                setSearchEnabled((prev) => ({
                                  ...prev,
                                  [String(column.key)]: checked,
                                }));
                                // Clear search when disabling
                                if (!checked) {
                                  setColumnSearches((prev) => ({
                                    ...prev,
                                    [String(column.key)]: '',
                                  }));
                                }
                              }}
                              className="scale-75"
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  </TableHead>
                )
              })}
            </TableRow>
          </TableHeader>
          <TableBody>
            {/* Add new row when in adding mode */}
            {isAdding && (
              <TableRow className="bg-blue-50 border-l-4 border-blue-400">
                {allColumns.map((column) => {
                  const isActionColumn = column.key === "actions";

                  return (
                    <TableCell key={String(column.key)}>
                      {isActionColumn ? (
                        <div className="flex items-center gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation()
                              handleSaveAdd()
                            }}
                            disabled={loadingStates.add}
                            title="Save New"
                          >
                            {loadingStates.add ? (
                              <div className="w-4 h-4 border-2 border-green-600 border-t-transparent rounded-full animate-spin" />
                            ) : (
                              <Check className="w-4 h-4" />
                            )}
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation()
                              handleCancelAdd()
                            }}
                            title="Cancel Add"
                          >
                            <X className="w-4 h-4" />
                          </Button>
                        </div>
                      ) : (
                            <input
                              type="text"
                              value={(addValues[column.key as keyof T] as string) ?? ""}
                              onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                                setAddValues((prev) => ({
                                  ...prev,
                                  [column.key]: e.target.value,
                                }))
                              }}
                              placeholder={`Enter ${column.header.toLowerCase()}`}
                              className="h-8 w-full px-3 py-1 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                              onClick={(e: React.MouseEvent) => e.stopPropagation()}
                              onKeyDown={(e: React.KeyboardEvent) => {
                                if (e.key === "Enter") {
                                  handleSaveAdd()
                                } else if (e.key === "Escape") {
                                  handleCancelAdd()
                                }
                              }}
                              autoFocus={column.key === columns[0]?.key}
                            />
                      )}
                    </TableCell>
                  )
                })}
              </TableRow>
            )}
            {filteredData.length === 0 ? (
              <TableRow>
                <TableCell colSpan={allColumns.length} className="text-center text-muted-foreground">
                  {emptyMessage}
                </TableCell>
              </TableRow>
            ) : (
              filteredData.map((item, index) => {
                const itemId = item[idField];
                const isRowHovered = hoveredRow === itemId;
                const baseRowClass = `${hover ? "hover:bg-muted/50" : ""} ${striped && index % 2 === 0 ? "bg-muted/25" : ""} transition-colors`;
                const finalRowClass =
                  typeof rowClassName === "function"
                    ? `${baseRowClass} ${rowClassName(item, index)}`
                    : `${baseRowClass} ${rowClassName}`;

                return (
                  <TableRow
                    key={itemId || index}
                    className={finalRowClass}
                    onMouseEnter={() => setHoveredRow(itemId)}
                    onMouseLeave={() => setHoveredRow(null)}
                    onClick={onRowClick ? () => onRowClick(item, index) : undefined}
                    style={{ cursor: onRowClick ? "pointer" : "default" }}
                  >
                    {allColumns.map((column) => {
                      const isEditing = editingItem === itemId && column.key !== "actions";
                      const isTextField =
                        typeof item[column.key as keyof T] === "string" ||
                        typeof item[column.key as keyof T] === "number";

                      return (
                        <TableCell key={String(column.key)}>
                          {isEditing && isTextField ? (
                            <input
                              type="text"
                              value={
                                (editValues[column.key as keyof T] as string) ??
                                (item[column.key as keyof T] as string) ??
                                ""
                              }
                              onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                                setEditValues((prev) => ({
                                  ...prev,
                                  [column.key]: e.target.value,
                                }));
                              }}
                              className="h-8 w-full px-3 py-1 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                              onKeyDown={(e: React.KeyboardEvent) => {
                                if (e.key === "Enter") {
                                  handleSaveEdit();
                                } else if (e.key === "Escape") {
                                  handleCancelEdit();
                                }
                              }}
                              autoFocus
                            />
                          ) : column.render ? (
                            column.render(item, index)
                          ) : (
                            item[column.key as keyof T]
                          )}
                        </TableCell>
                      );
                    })}
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      {pagination && (
        <div className="px-6 py-3 bg-gray-50 border-t border-gray-200 flex items-center justify-between">
          <div className="flex items-center gap-4">
            {pagination.showSizeChanger !== false && (
              <>
                <span className="text-sm text-gray-700">
                  Items per page:
                </span>
                <select
                  value={pagination.pageSize}
                  onChange={(e) => pagination.onChange(1, parseInt(e.target.value))}
                  className="border border-gray-300 rounded px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {(pagination.pageSizeOptions || [10, 25, 50, 100]).map(size => (
                    <option key={size} value={size}>{size}</option>
                  ))}
                </select>
              </>
            )}
          </div>

          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-700">
              Showing {((pagination.current - 1) * pagination.pageSize) + 1}-{Math.min(pagination.current * pagination.pageSize, pagination.total)} of {pagination.total}
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => pagination.onChange(pagination.current - 1, pagination.pageSize)}
                disabled={pagination.current <= 1}
                className="p-1 rounded border border-gray-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="px-3 py-1 bg-blue-50 text-blue-700 rounded border border-blue-200 min-w-[2rem] text-center">
                {pagination.current}
              </span>
              <button
                onClick={() => pagination.onChange(pagination.current + 1, pagination.pageSize)}
                disabled={pagination.current >= Math.ceil(pagination.total / pagination.pageSize)}
                className="p-1 rounded border border-gray-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DataTable;