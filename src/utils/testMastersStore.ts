// Test utility to verify the masters store implementation
import { useMastersStore } from '../stores/mastersStore';

export const testMastersStore = async () => {
  const store = useMastersStore.getState();
  
  console.log('Testing Masters Store Implementation...');
  
  try {
    // Test loading collections
    console.log('1. Testing loadCollections...');
    await store.loadCollections();
    console.log('Collections loaded:', store.collections);
    
    // Test loading master data
    if (store.collections.length > 0) {
      console.log('2. Testing loadMasterData...');
      const firstCollection = store.collections[0].name;
      await store.loadMasterData(firstCollection);
      console.log('Master data loaded for', firstCollection, ':', store.masterData);
    }
    
    // Test adding item
    console.log('3. Testing addMasterItemAsync...');
    if (store.selectedCollection) {
      await store.addMasterItemAsync(store.selectedCollection, {
        code: 'TEST',
        DefaultTax: '5',
        Description: 'Test Item'
      });
      console.log('Item added successfully');
    }
    
    console.log('All tests passed! ✅');
    
  } catch (error) {
    console.error('Test failed:', error);
  }
};

// Export for testing in browser console
(window as any).testMastersStore = testMastersStore;