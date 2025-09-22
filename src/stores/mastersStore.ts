import { create } from 'zustand';
import { devtools } from 'zustand/middleware';

export interface MasterCollection {
  name: string;
  displayName: string;
  endpoint: string;
}

export interface MasterData {
  _id: string;
  code: string;
  DefaultTax: string;
  Description: string;
  CreatedAt: string;
  CreatedBy: string;
}
 

interface MastersState {
  // Data state
  collections: MasterCollection[];
  selectedCollection: string;
  masterData: MasterData[];
  
  // Loading states
  loadingCollections: boolean;
  loadingData: boolean;
  
  // Error states
  error: string | null;
  
  // Actions
  setCollections: (collections: MasterCollection[]) => void;
  setSelectedCollection: (collection: string) => void;
  setMasterData: (data: MasterData[]) => void;
  setLoadingCollections: (loading: boolean) => void;
  setLoadingData: (loading: boolean) => void;
  setError: (error: string | null) => void;
  
  // CRUD actions
  addMasterItem: (item: MasterData) => void;
  updateMasterItem: (id: string, item: Partial<MasterData>) => void;
  removeMasterItem: (id: string) => void;
  
  // Async CRUD actions
  loadCollections: () => Promise<void>;
  loadMasterData: (collectionName: string) => Promise<void>;
  addMasterItemAsync: (collectionName: string, item: Omit<MasterData, '_id'>) => Promise<void>;
  updateMasterItemAsync: (collectionName: string, id: string, item: Partial<MasterData>) => Promise<void>;
  removeMasterItemAsync: (collectionName: string, id: string) => Promise<void>;
  
  // Reset actions
  resetMasters: () => void;
}

const initialState = {
  collections: [],
  selectedCollection: '',
  masterData: [],
  loadingCollections: false,
  loadingData: false,
  error: null,
};

export const useMastersStore = create<MastersState>()(
  devtools(
    (set, get) => ({
      ...initialState,

      // Basic setters
      setCollections: (collections) =>
        set({ collections }, false, 'setCollections'),

      setSelectedCollection: (collection) =>
        set({ selectedCollection: collection }, false, 'setSelectedCollection'),

      setMasterData: (data) =>
        set({ masterData: Array.isArray(data) ? data : [] }, false, 'setMasterData'),

      setLoadingCollections: (loading) =>
        set({ loadingCollections: loading }, false, 'setLoadingCollections'),

      setLoadingData: (loading) =>
        set({ loadingData: loading }, false, 'setLoadingData'),

      setError: (error) =>
        set({ error }, false, 'setError'),

      // CRUD operations
      addMasterItem: (item) =>
        set((state) => ({
          masterData: [...state.masterData, item],
        }), false, 'addMasterItem'),

      updateMasterItem: (id, updatedItem) =>
        set((state) => ({
          masterData: state.masterData.map((item) =>
            item._id === id ? { ...item, ...updatedItem } : item
          ),
        }), false, 'updateMasterItem'),

      removeMasterItem: (id) =>
        set((state) => ({
          masterData: state.masterData.filter((item) => item._id !== id),
        }), false, 'removeMasterItem'),

      resetMasters: () =>
        set(initialState, false, 'resetMasters'),

      // Async actions
        loadCollections: async () => {
        try {
          set({ loadingCollections: true, error: null });
          const { mastersService } = await import('../services/mastersService');
          const collections = await mastersService.getCollections();
          const mockData = [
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
          ]
          console.log('Store: Received collections from API:', collections);
          set({ collections });
          console.log('Store: Collections set in store');
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : 'Failed to load collections';
          set({ error: errorMessage });
          console.error('Failed to load collections:', error);
          
          // Fallback to mock data if API fails
          const fallbackCollections = [
            { name: 'equipment_categories', displayName: 'Equipment Categories', endpoint: '/api/v1/masters/equipment_categories' },
            { name: 'industry_types', displayName: 'Industry Types', endpoint: '/api/v1/masters/industry_types' },
            { name: 'plant_types', displayName: 'Plant Types', endpoint: '/api/v1/masters/plant_types' },
          ];
          set({ collections: fallbackCollections });
        } finally {
          set({ loadingCollections: false });
        }
      },

      loadMasterData: async (collectionName: string) => {
        try {
          set({ loadingData: true, error: null });
          const { mastersService } = await import('../services/mastersService');
          const data = await mastersService.getMasterData(collectionName);
          set({ masterData: Array.isArray(data) ? data : [] });
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : `Failed to load ${collectionName} data`;
          set({ error: errorMessage, masterData: [] });
          console.error('Failed to load master data:', error);
        } finally {
          set({ loadingData: false });
        }
      },

      addMasterItemAsync: async (collectionName: string, item: Omit<MasterData, '_id'>) => {
        try {
          set({ loadingData: true, error: null });
          const { mastersService } = await import('../services/mastersService');
          const newItem = await mastersService.addMasterItem(collectionName, item);
          set((state) => ({
            masterData: [...state.masterData, newItem],
          }));
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : 'Failed to add item';
          set({ error: errorMessage });
          console.error('Failed to add item:', error);
          throw error;
        } finally {
          set({ loadingData: false });
        }
      },

      updateMasterItemAsync: async (collectionName: string, id: string, updatedItem: Partial<MasterData>) => {
        try {
          set({ loadingData: true, error: null });
          const { mastersService } = await import('../services/mastersService');
          const updated = await mastersService.updateMasterItem(collectionName, id, updatedItem);
          set((state) => ({
            masterData: state.masterData.map((item) =>
              item._id === id ? updated : item
            ),
          }));
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : 'Failed to update item';
          set({ error: errorMessage });
          console.error('Failed to update item:', error);
          throw error;
        } finally {
          set({ loadingData: false });
        }
      },

      removeMasterItemAsync: async (collectionName: string, id: string) => {
        try {
          set({ loadingData: true, error: null });
          const { mastersService } = await import('../services/mastersService');
          await mastersService.deleteMasterItem(collectionName, id);
          set((state) => ({
            masterData: state.masterData.filter((item) => item._id !== id),
          }));
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : 'Failed to delete item';
          set({ error: errorMessage });
          console.error('Failed to delete item:', error);
          throw error;
        } finally {
          set({ loadingData: false });
        }
      },
    }),
    { name: 'masters-store' }
  )
);

// Selector hooks for better performance (following your pattern)
export const useCollections = () => useMastersStore((state) => Array.isArray(state.collections) ? state.collections : []);
export const useSelectedCollection = () => useMastersStore((state) => state.selectedCollection);
export const useMasterData = () => useMastersStore((state) => Array.isArray(state.masterData) ? state.masterData : []);
export const useLoadingCollections = () => useMastersStore((state) => state.loadingCollections);
export const useLoadingData = () => useMastersStore((state) => state.loadingData);
export const useMastersError = () => useMastersStore((state) => state.error);