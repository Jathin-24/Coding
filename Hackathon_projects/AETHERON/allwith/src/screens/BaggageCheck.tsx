import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, Image, TouchableOpacity, Dimensions } from 'react-native';
import { theme } from '../theme';
import { CheckCircle2, AlertCircle } from 'lucide-react-native';
import Animated, { FadeIn, SlideInBottom } from 'react-native-reanimated';
import { storage, InventoryItem } from '../utils/storage';

const { width } = Dimensions.get('window');
const ITEM_SIZE = width * 0.4;

export const BaggageCheck = ({ navigation }: any) => {
    const [items, setItems] = useState<InventoryItem[]>([]);
    const [checkedIds, setCheckedIds] = useState<Set<string>>(new Set());

    useEffect(() => {
        loadItems();
    }, []);

    const loadItems = async () => {
        const storedItems = await storage.getInventory();
        setItems(storedItems);
    };

    const toggleCheck = (id: string) => {
        const newSet = new Set(checkedIds);
        if (newSet.has(id)) newSet.delete(id);
        else newSet.add(id);
        setCheckedIds(newSet);
    };

    const renderItem = ({ item }: { item: InventoryItem }) => {
        const isChecked = checkedIds.has(item.id);
        return (
            <TouchableOpacity
                style={[styles.card, isChecked && styles.cardChecked]}
                onPress={() => toggleCheck(item.id)}
                activeOpacity={0.8}
            >
                <Image source={{ uri: item.uri }} style={styles.image} />
                <View style={styles.overlay}>
                    {isChecked ? (
                        <CheckCircle2 color={theme.colors.success} size={32} />
                    ) : (
                        <AlertCircle color="white" size={32} />
                    )}
                </View>
                <Text style={styles.itemName} numberOfLines={1}>{item.name}</Text>
            </TouchableOpacity>
        );
    };

    const allChecked = items.length > 0 && checkedIds.size === items.length;

    return (
        <View style={styles.container}>
            <Animated.View entering={FadeIn} style={styles.header}>
                <Text style={styles.title}>Baggage Verification</Text>
                <Text style={styles.subtitle}>
                    {allChecked ? "You're all set! Ready to go." : "Verify each item before you step off."}
                </Text>
            </Animated.View>

            <FlatList
                data={items}
                renderItem={renderItem}
                keyExtractor={item => item.id}
                numColumns={2}
                contentContainerStyle={styles.list}
                columnWrapperStyle={styles.columnWrapper}
            />

            <Animated.View entering={SlideInBottom} style={styles.footer}>
                <TouchableOpacity
                    style={[styles.finishButton, !allChecked && styles.finishButtonDisabled]}
                    onPress={() => navigation.navigate('Home')}
                >
                    <Text style={styles.finishText}>Finish Journey</Text>
                </TouchableOpacity>
            </Animated.View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.colors.background,
    },
    header: {
        padding: theme.spacing.lg,
        paddingTop: 40,
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: theme.colors.text,
    },
    subtitle: {
        fontSize: 16,
        color: theme.colors.textMuted,
        marginTop: 8,
    },
    list: {
        padding: theme.spacing.md,
    },
    columnWrapper: {
        justifyContent: 'space-between',
        marginBottom: theme.spacing.md,
    },
    card: {
        width: ITEM_SIZE,
        height: ITEM_SIZE,
        borderRadius: 20,
        backgroundColor: theme.colors.surface,
        overflow: 'hidden',
        position: 'relative',
        borderWidth: 2,
        borderColor: 'transparent',
    },
    cardChecked: {
        borderColor: theme.colors.success,
    },
    image: {
        width: '100%',
        height: '100%',
        opacity: 0.7,
    },
    overlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0,0,0,0.3)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    itemName: {
        position: 'absolute',
        bottom: 8,
        left: 8,
        right: 8,
        color: 'white',
        fontSize: 12,
        fontWeight: '600',
        textAlign: 'center',
        backgroundColor: 'rgba(0,0,0,0.5)',
        paddingVertical: 2,
        borderRadius: 4,
    },
    footer: {
        padding: theme.spacing.lg,
        backgroundColor: theme.colors.surface,
        borderTopLeftRadius: 30,
        borderTopRightRadius: 30,
    },
    finishButton: {
        backgroundColor: theme.colors.primary,
        padding: 18,
        borderRadius: 16,
        alignItems: 'center',
    },
    finishButtonDisabled: {
        backgroundColor: theme.colors.textMuted,
        opacity: 0.3,
    },
    finishText: {
        color: 'white',
        fontSize: 18,
        fontWeight: '700',
    }
});
