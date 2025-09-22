import { apiClient } from '@/lib/api';
import { MasterCollection, MasterData } from '@/stores/mastersStore';

export const mastersService = {
  // Get all available master collections for dropdown
  async getCollections(): Promise<MasterCollection[]> {
    try {
      const response = await apiClient.get('/masters/collections');
      // The API response is {success: true, data: Array}, so we access response.data directly
      return (response as any).data || [];
    } catch (error) {
      console.error('Error fetching collections:', error);
      throw error;
    }
  },

  // Get master data for a specific collection
  async getMasterData(collectionName: string): Promise<MasterData[]> {
    try {
      const response = await apiClient.get(`/masters/${collectionName}`);
      // The API response is {success: true, data: {items: Array, pagination: {...}}}
      return (response as any).data?.items || [];
    } catch (error) {
      console.error(`Error fetching master data for ${collectionName}:`, error);
      throw error;
    }
  },

  // Add new master item
  async addMasterItem(collectionName: string, item: Omit<MasterData, '_id'>): Promise<MasterData> {
    try {
      const response = await apiClient.post(`/masters/${collectionName}`, item);
      return (response as any).data;
    } catch (error) {
      console.error('Error adding master item:', error);
      throw error;
    }
  },

  // Update master item
  async updateMasterItem(collectionName: string, id: string, item: Partial<MasterData>): Promise<MasterData> {
    try {
      const response = await apiClient.put(`/masters/${collectionName}/${id}`, item);
      return (response as any).data;
    } catch (error) {
      console.error('Error updating master item:', error);
      throw error;
    }
  },

  // Delete master item
  async deleteMasterItem(collectionName: string, id: string): Promise<void> {
    try {
      await apiClient.delete(`/masters/${collectionName}/${id}`);
    } catch (error) {
      console.error('Error deleting master item:', error);
      throw error;
    }
  }
};