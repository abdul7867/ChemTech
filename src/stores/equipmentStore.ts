import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { EquipmentCost } from '@/types';

export interface EquipmentItem {
  _id: string;
  recordId: string;
  equipmentCategory: string;
  equipmentName: string;
  numberQuantity: number;
  rate: number;
  baseCostBeforeTax: number;
  currency: string;
  projectId: string;
  versionId: string;
  status?: 'Draft' | 'Submitted' | 'Approved' | 'Rejected';
  createdBy?: string;
  createdOn?: string;
  updatedBy?: string;
  updatedOn?: string;
}

interface EquipmentState {
  // Data state
  equipmentData: EquipmentItem[];
  selectedProjectId: string;
  selectedVersionId: string;
  
  // Loading states
  loadingData: boolean;
  
  // Error states
  error: string | null;
  
  // UI state
  activeTab: string;
  visibleColumns: Record<string, boolean>;
  
  // Actions
  setEquipmentData: (data: EquipmentItem[]) => void;
  setSelectedProject: (projectId: string, versionId: string) => void;
  setLoadingData: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setActiveTab: (tab: string) => void;
  setColumnVisibility: (column: string, visible: boolean) => void;
  
  // CRUD actions
  addEquipmentItem: (item: EquipmentItem) => void;
  updateEquipmentItem: (id: string, item: Partial<EquipmentItem>) => void;
  removeEquipmentItem: (id: string) => void;
  
  // Async CRUD actions
  loadEquipmentData: (projectId: string, versionId: string) => Promise<void>;
  addEquipmentItemAsync: (item: Omit<EquipmentItem, '_id' | 'recordId'>) => Promise<void>;
  updateEquipmentItemAsync: (id: string, item: Partial<EquipmentItem>) => Promise<void>;
  removeEquipmentItemAsync: (id: string) => Promise<void>;
  
  // Reset actions
  resetEquipment: () => void;
}

const initialState = {
  equipmentData: [],
  selectedProjectId: '',
  selectedVersionId: '',
  loadingData: false,
  error: null,
  activeTab: 'equipment-cost',
  visibleColumns: {
    equipmentCategory: true,
    quantity: true,
    rate: true,
    amount: true,
  },
};

export const useEquipmentStore = create<EquipmentState>()(
  devtools(
    (set, get) => ({
      ...initialState,

      // Basic setters
      setEquipmentData: (data) =>
        set({ equipmentData: Array.isArray(data) ? data : [] }, false, 'setEquipmentData'),

      setSelectedProject: (projectId, versionId) =>
        set({ selectedProjectId: projectId, selectedVersionId: versionId }, false, 'setSelectedProject'),

      setLoadingData: (loading) =>
        set({ loadingData: loading }, false, 'setLoadingData'),

      setError: (error) =>
        set({ error }, false, 'setError'),

      setActiveTab: (tab) =>
        set({ activeTab: tab }, false, 'setActiveTab'),

      setColumnVisibility: (column, visible) =>
        set((state) => ({
          visibleColumns: { ...state.visibleColumns, [column]: visible },
        }), false, 'setColumnVisibility'),

      // CRUD operations
      addEquipmentItem: (item) =>
        set((state) => ({
          equipmentData: [...state.equipmentData, item],
        }), false, 'addEquipmentItem'),

      updateEquipmentItem: (id, updatedItem) =>
        set((state) => ({
          equipmentData: state.equipmentData.map((item) =>
            item._id === id || item.recordId === id ? { ...item, ...updatedItem } : item
          ),
        }), false, 'updateEquipmentItem'),

      removeEquipmentItem: (id) =>
        set((state) => ({
          equipmentData: state.equipmentData.filter((item) => item._id !== id && item.recordId !== id),
        }), false, 'removeEquipmentItem'),

      resetEquipment: () =>
        set(initialState, false, 'resetEquipment'),

      // Async actions
      loadEquipmentData: async (projectId: string, versionId: string) => {
        try {
          set({ loadingData: true, error: null });
          const { inputService } = await import('../services/inputService');
          const response = await inputService.getEquipmentCosts({
            projectId,
            versionId,
            page: 1,
            limit: 100
          });
          
          // Transform the data to match our interface
          const transformedData: EquipmentItem[] = response.data.map((item: EquipmentCost) => ({
            _id: item._id || '',
            recordId: item._id || '',
            equipmentCategory: item.equipmentCategory || '',
            equipmentName: item.equipmentName || item.equipmentCategory || '',
            numberQuantity: item.numberQuantity || item.quantity || 0,
            rate: item.rate || 0,
            baseCostBeforeTax: item.baseCostBeforeTax || item.amount || 0,
            currency: item.currency || 'USD',
            projectId: item.projectId || '',
            versionId: item.versionId || '',
            status: item.status,
            createdBy: item.createdBy,
            createdOn: item.createdOn,
            updatedBy: item.updatedBy,
            updatedOn: item.updatedOn
          }));
          
          set({ equipmentData: transformedData });
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : `Failed to load equipment data`;
          set({ error: errorMessage, equipmentData: [] });
          console.error('Failed to load equipment data:', error);
        } finally {
          set({ loadingData: false });
        }
      },

      addEquipmentItemAsync: async (item: Omit<EquipmentItem, '_id' | 'recordId'>) => {
        try {
          set({ loadingData: true, error: null });
          const { inputService } = await import('../services/inputService');
          const newItem = await inputService.createEquipmentCost(item as any);
          
          const transformedItem: EquipmentItem = {
            _id: newItem._id || '',
            recordId: newItem._id || '',
            equipmentCategory: newItem.equipmentCategory || '',
            equipmentName: newItem.equipmentName || newItem.equipmentCategory || '',
            numberQuantity: newItem.numberQuantity || 0,
            rate: newItem.rate || 0,
            baseCostBeforeTax: newItem.baseCostBeforeTax || 0,
            currency: newItem.currency || 'USD',
            projectId: newItem.projectId || '',
            versionId: newItem.versionId || '',
            status: newItem.status,
            createdBy: newItem.createdBy,
            createdOn: newItem.createdOn,
            updatedBy: newItem.updatedBy,
            updatedOn: newItem.updatedOn
          };
          
          set((state) => ({
            equipmentData: [...state.equipmentData, transformedItem],
          }));
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : 'Failed to add equipment item';
          set({ error: errorMessage });
          console.error('Failed to add equipment item:', error);
          throw error;
        } finally {
          set({ loadingData: false });
        }
      },

      updateEquipmentItemAsync: async (id: string, updatedItem: Partial<EquipmentItem>) => {
        try {
          set({ loadingData: true, error: null });
          const { inputService } = await import('../services/inputService');
          const updated = await inputService.updateEquipmentCost(id, updatedItem as any);
          
          const transformedItem: EquipmentItem = {
            _id: updated._id || '',
            recordId: updated._id || '',
            equipmentCategory: updated.equipmentCategory || '',
            equipmentName: updated.equipmentName || updated.equipmentCategory || '',
            numberQuantity: updated.numberQuantity || 0,
            rate: updated.rate || 0,
            baseCostBeforeTax: updated.baseCostBeforeTax || 0,
            currency: updated.currency || 'USD',
            projectId: updated.projectId || '',
            versionId: updated.versionId || '',
            status: updated.status,
            createdBy: updated.createdBy,
            createdOn: updated.createdOn,
            updatedBy: updated.updatedBy,
            updatedOn: updated.updatedOn
          };
          
          set((state) => ({
            equipmentData: state.equipmentData.map((item) =>
              item._id === id || item.recordId === id ? transformedItem : item
            ),
          }));
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : 'Failed to update equipment item';
          set({ error: errorMessage });
          console.error('Failed to update equipment item:', error);
          throw error;
        } finally {
          set({ loadingData: false });
        }
      },

      removeEquipmentItemAsync: async (id: string) => {
        try {
          set({ loadingData: true, error: null });
          const { inputService } = await import('../services/inputService');
          await inputService.deleteEquipmentCost(id);
          set((state) => ({
            equipmentData: state.equipmentData.filter((item) => item._id !== id && item.recordId !== id),
          }));
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : 'Failed to delete equipment item';
          set({ error: errorMessage });
          console.error('Failed to delete equipment item:', error);
          throw error;
        } finally {
          set({ loadingData: false });
        }
      },
    }),
    { name: 'equipment-store' }
  )
);

// Selector hooks for better performance
export const useEquipmentData = () => useEquipmentStore((state) => Array.isArray(state.equipmentData) ? state.equipmentData : []);
export const useEquipmentLoading = () => useEquipmentStore((state) => state.loadingData);
export const useEquipmentError = () => useEquipmentStore((state) => state.error);
export const useEquipmentActiveTab = () => useEquipmentStore((state) => state.activeTab);
export const useEquipmentVisibleColumns = () => useEquipmentStore((state) => state.visibleColumns);