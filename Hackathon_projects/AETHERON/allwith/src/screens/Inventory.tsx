import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, Image, TouchableOpacity, Dimensions } from 'react-native';
import { theme } from '../theme';
import { Camera, Trash2, PackagePlus } from 'lucide-react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { useFocusEffect } from '@react-navigation/native';
import { storage, InventoryItem } from '../utils/storage';

const { width } = Dimensions.get('window');
const COLUMN_COUNT = 2;
const ITEM_WIDTH = (width - theme.spacing.lg * 3) / COLUMN_COUNT;

export const Inventory = ({ navigation }: any) => {
    const [items, setItems] = useState<InventoryItem[]>([]);

    useFocusEffect(
        React.useCallback(() => {
            loadItems();
        }, [])
    );

    const loadItems = async () => {
        const storedItems = await storage.getInventory();
        setItems(storedItems);
    };

    const handleDelete = async (id: string) => {
        await storage.deleteItem(id);
        loadItems();
    };

    const renderItem = ({ item, index }: any) => (
        <Animated.View
            entering={FadeIn.delay(index * 100)}
            style={styles.itemCard}
        >
            <Image source={{ uri: item.uri }} style={styles.image} />
            <View style={styles.itemFooter}>
                <Text style={styles.itemName} numberOfLines={1}>{item.name}</Text>
                <TouchableOpacity onPress={() => handleDelete(item.id)}>
                    <Trash2 color={theme.colors.accent} size={18} />
                </TouchableOpacity>
            </View>
        </Animated.View>
    );

    return (
        <View style={styles.container}>
            <FlatList
                data={items}
                renderItem={renderItem}
                keyExtractor={item => item.id}
                numColumns={COLUMN_COUNT}
                contentContainerStyle={styles.listContent}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <PackagePlus color={theme.colors.textMuted} size={48} />
                        <Text style={styles.emptyTitle}>Your inventory is empty</Text>
                        <Text style={styles.emptySubtitle}>Capture images of your bags before starting a journey.</Text>
                    </View>
                }
            />

            <TouchableOpacity
                style={styles.fab}
                onPress={() => navigation.navigate('Camera')}
            >
                <Camera color="white" size={24} />
            </TouchableOpacity>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.colors.background,
    },
    listContent: {
        padding: theme.spacing.lg,
        paddingBottom: 100,
    },
    itemCard: {
        width: ITEM_WIDTH,
        backgroundColor: theme.colors.surface,
        borderRadius: 12,
        marginRight: theme.spacing.lg,
        marginBottom: theme.spacing.lg,
        overflow: 'hidden',
    },
    image: {
        width: '100%',
        height: 150,
        backgroundColor: '#334155',
    },
    itemFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: theme.spacing.sm,
    },
    itemName: {
        color: theme.colors.text,
        fontSize: 14,
        fontWeight: '500',
        flex: 1,
        marginRight: 4,
    },
    emptyContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingTop: 100,
    },
    emptyTitle: {
        color: theme.colors.text,
        fontSize: 18,
        fontWeight: '600',
        marginTop: 16,
    },
    emptySubtitle: {
        color: theme.colors.textMuted,
        textAlign: 'center',
        marginTop: 8,
        paddingHorizontal: 40,
    },
    fab: {
        position: 'absolute',
        bottom: 24,
        right: 24,
        backgroundColor: theme.colors.primary,
        width: 60,
        height: 60,
        borderRadius: 30,
        alignItems: 'center',
        justifyContent: 'center',
        elevation: 6,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.3,
        shadowRadius: 4.65,
    },
});
