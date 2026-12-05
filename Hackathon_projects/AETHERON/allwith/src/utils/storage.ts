import AsyncStorage from '@react-native-async-storage/async-storage';

const INVENTORY_KEY = '@allwithme_inventory';

export interface InventoryItem {
    id: string;
    uri: string;
    name: string;
    timestamp: number;
}

export const storage = {
    getInventory: async (): Promise<InventoryItem[]> => {
        try {
            const data = await AsyncStorage.getItem(INVENTORY_KEY);
            return data ? JSON.parse(data) : [];
        } catch (e) {
            console.error('Failed to load inventory', e);
            return [];
        }
    },

    saveItem: async (item: InventoryItem): Promise<void> => {
        try {
            const items = await storage.getInventory();
            const newItems = [...items, item];
            await AsyncStorage.setItem(INVENTORY_KEY, JSON.stringify(newItems));
        } catch (e) {
            console.error('Failed to save item', e);
        }
    },

    deleteItem: async (id: string): Promise<void> => {
        try {
            const items = await storage.getInventory();
            const newItems = items.filter(i => i.id !== id);
            await AsyncStorage.setItem(INVENTORY_KEY, JSON.stringify(newItems));
        } catch (e) {
            console.error('Failed to delete item', e);
        }
    }
};
