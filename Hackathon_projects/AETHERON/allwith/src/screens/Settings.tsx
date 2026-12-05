import React from 'react';
import { View, Text, StyleSheet, ScrollView, Switch, TouchableOpacity, Alert } from 'react-native';
import { theme } from '../theme';
import { Bell, Shield, Info, Keyboard, Trash2 } from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const Settings = () => {
    const clearData = () => {
        Alert.alert(
            "Reset All Data",
            "This will delete all your baggage photos and journey history. This action cannot be undone.",
            [
                { text: "Cancel", style: "cancel" },
                {
                    text: "Reset",
                    style: "destructive",
                    onPress: async () => {
                        await AsyncStorage.clear();
                        Alert.alert("Success", "All data has been cleared.");
                    }
                }
            ]
        );
    };

    return (
        <ScrollView style={styles.container}>
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Notifications</Text>
                <View style={styles.item}>
                    <View style={styles.itemLeft}>
                        <Bell color={theme.colors.textMuted} size={20} />
                        <Text style={styles.itemText}>Proximity Alerts</Text>
                    </View>
                    <Switch value={true} trackColor={{ true: theme.colors.primary }} />
                </View>
                <View style={styles.item}>
                    <View style={styles.itemLeft}>
                        <Shield color={theme.colors.textMuted} size={20} />
                        <Text style={styles.itemText}>High-Priority Reminders</Text>
                    </View>
                    <Switch value={true} trackColor={{ true: theme.colors.primary }} />
                </View>
            </View>

            <View style={styles.section}>
                <Text style={styles.sectionTitle}>App Info</Text>
                <TouchableOpacity style={styles.item}>
                    <View style={styles.itemLeft}>
                        <Info color={theme.colors.textMuted} size={20} />
                        <Text style={styles.itemText}>About AllWithMe</Text>
                    </View>
                </TouchableOpacity>
                <TouchableOpacity style={styles.item}>
                    <View style={styles.itemLeft}>
                        <Keyboard color={theme.colors.textMuted} size={20} />
                        <Text style={styles.itemText}>Help & Shortcuts</Text>
                    </View>
                </TouchableOpacity>
            </View>

            <View style={[styles.section, { borderBottomWidth: 0 }]}>
                <Text style={[styles.sectionTitle, { color: theme.colors.accent }]}>Danger Zone</Text>
                <TouchableOpacity
                    style={styles.item}
                    onPress={clearData}
                >
                    <View style={styles.itemLeft}>
                        <Trash2 color={theme.colors.accent} size={20} />
                        <Text style={[styles.itemText, { color: theme.colors.accent }]}>Clear All Baggage Data</Text>
                    </View>
                </TouchableOpacity>
            </View>

            <Text style={styles.version}>Version 1.0.0 (Build 20240501)</Text>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.colors.background,
    },
    section: {
        padding: theme.spacing.lg,
        borderBottomWidth: 1,
        borderBottomColor: '#1e293b',
    },
    sectionTitle: {
        color: theme.colors.primary,
        fontSize: 14,
        fontWeight: '700',
        textTransform: 'uppercase',
        marginBottom: theme.spacing.md,
    },
    item: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: theme.spacing.md,
    },
    itemLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    itemText: {
        color: theme.colors.text,
        fontSize: 16,
    },
    version: {
        textAlign: 'center',
        color: theme.colors.textMuted,
        fontSize: 12,
        marginTop: 40,
        marginBottom: 20,
    }
});
