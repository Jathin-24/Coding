import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, TextInput, FlatList } from 'react-native';
import { theme } from '../theme';
import { MapPin, Navigation, Clock, ShieldCheck, Search, X, Zap } from 'lucide-react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { searchLocation, LocationResult } from '../services/geocoding';
import { startJourneyTracking, stopJourneyTracking } from '../services/background';

export const Home = ({ navigation }: any) => {
    const [query, setQuery] = useState('');
    const [searchResults, setSearchResults] = useState<LocationResult[]>([]);
    const [selectedDest, setSelectedDest] = useState<LocationResult | null>(null);
    const [isJourneyActive, setIsJourneyActive] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const handleSearch = async (text: string) => {
        setQuery(text);
        if (text.length > 2) {
            setIsLoading(true);
            const results = await searchLocation(text);
            setSearchResults(results);
            setIsLoading(false);
        } else {
            setSearchResults([]);
        }
    };

    const startJourney = async () => {
        if (selectedDest) {
            await startJourneyTracking(parseFloat(selectedDest.lat), parseFloat(selectedDest.lon));
            setIsJourneyActive(true);
        }
    };

    const stopJourney = async () => {
        await stopJourneyTracking();
        setIsJourneyActive(false);
        setSelectedDest(null);
        setQuery('');
    };

    return (
        <View style={styles.container}>
            <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
                <Animated.View entering={FadeInDown.delay(200)} style={styles.header}>
                    <Text style={styles.greeting}>Safe Travels!</Text>
                    <Text style={styles.subtitle}>Where are we heading today?</Text>
                </Animated.View>

                {!isJourneyActive ? (
                    <Animated.View entering={FadeInDown.delay(400)} style={styles.card}>
                        {!selectedDest ? (
                            <>
                                <View style={styles.inputContainer}>
                                    <Search color={theme.colors.textMuted} size={20} />
                                    <TextInput
                                        style={styles.input}
                                        placeholder="Search destination station..."
                                        placeholderTextColor={theme.colors.textMuted}
                                        value={query}
                                        onChangeText={handleSearch}
                                    />
                                    {isLoading && <Clock color={theme.colors.primary} size={16} />}
                                </View>

                                {searchResults.length > 0 && (
                                    <View style={styles.resultsList}>
                                        {searchResults.map((item, index) => (
                                            <TouchableOpacity
                                                key={index}
                                                style={styles.resultItem}
                                                onPress={() => {
                                                    setSelectedDest(item);
                                                    setSearchResults([]);
                                                }}
                                            >
                                                <MapPin size={16} color={theme.colors.textMuted} />
                                                <Text style={styles.resultText} numberOfLines={1}>{item.display_name}</Text>
                                            </TouchableOpacity>
                                        ))}
                                    </View>
                                )}
                            </>
                        ) : (
                            <View style={styles.selectedDest}>
                                <View style={styles.destHeader}>
                                    <Text style={styles.destLabel}>Target Destination</Text>
                                    <TouchableOpacity onPress={() => setSelectedDest(null)}>
                                        <X size={20} color={theme.colors.accent} />
                                    </TouchableOpacity>
                                </View>
                                <Text style={styles.destTitle}>{selectedDest.display_name}</Text>

                                <TouchableOpacity
                                    style={styles.button}
                                    onPress={startJourney}
                                >
                                    <Navigation color="white" size={20} />
                                    <Text style={styles.buttonText}>Confirm & Start Tracking</Text>
                                </TouchableOpacity>
                            </View>
                        )}
                    </Animated.View>
                ) : (
                    <Animated.View entering={FadeInDown.delay(200)} style={styles.activeCard}>
                        <View style={styles.statusBadge}>
                            <View style={styles.pulse} />
                            <Text style={styles.statusText}>Journey Active</Text>
                        </View>
                        <Text style={styles.destLabel}>Heading to</Text>
                        <Text style={styles.destValue}>{selectedDest?.display_name}</Text>

                        <View style={styles.statsRow}>
                            <View style={styles.statItem}>
                                <Clock color={theme.colors.textMuted} size={16} />
                                <Text style={styles.statText}>Radius: 500m</Text>
                            </View>
                            <View style={styles.statItem}>
                                <ShieldCheck color={theme.colors.success} size={16} />
                                <Text style={styles.statText}>Monitor Active</Text>
                            </View>
                        </View>

                        <TouchableOpacity
                            style={styles.stopButton}
                            onPress={stopJourney}
                        >
                            <Text style={styles.stopButtonText}>End Journey Prematurely</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.simulateButton}
                            onPress={() => navigation.navigate('BaggageCheck')}
                        >
                            <Zap size={16} color="white" />
                            <Text style={styles.simulateText}>Simulate Arrival (Check Bags)</Text>
                        </TouchableOpacity>
                    </Animated.View>
                )}

                <View style={styles.infoSection}>
                    <Text style={styles.sectionTitle}>Travel Smart</Text>
                    <View style={styles.tipCard}>
                        <Text style={styles.tipText}>
                            AllWithMe works in the background. We'll ping you as you get closer to your stop so you have time to grab all your bags.
                        </Text>
                    </View>
                </View>
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.colors.background,
    },
    scrollContent: {
        padding: theme.spacing.lg,
    },
    header: {
        marginBottom: theme.spacing.xl,
    },
    greeting: {
        fontSize: 28,
        fontWeight: 'bold',
        color: theme.colors.text,
    },
    subtitle: {
        fontSize: 16,
        color: theme.colors.textMuted,
        marginTop: 4,
    },
    card: {
        backgroundColor: theme.colors.surface,
        borderRadius: theme.roundness,
        padding: theme.spacing.lg,
        elevation: 4,
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: theme.colors.background,
        borderRadius: 12,
        paddingHorizontal: theme.spacing.md,
        borderWidth: 1,
        borderColor: '#334155',
    },
    input: {
        flex: 1,
        height: 50,
        color: theme.colors.text,
        marginLeft: theme.spacing.sm,
        fontSize: 15,
    },
    resultsList: {
        marginTop: 10,
        backgroundColor: theme.colors.background,
        borderRadius: 8,
        overflow: 'hidden',
    },
    resultItem: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#1e293b',
        gap: 8,
    },
    resultText: {
        color: theme.colors.text,
        fontSize: 14,
        flex: 1,
    },
    selectedDest: {
        gap: 12,
    },
    destHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    destLabel: {
        color: theme.colors.primary,
        fontSize: 12,
        fontWeight: '700',
        textTransform: 'uppercase',
    },
    destTitle: {
        color: theme.colors.text,
        fontSize: 16,
        fontWeight: '500',
        marginBottom: 10,
    },
    button: {
        backgroundColor: theme.colors.primary,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
        borderRadius: 12,
        gap: 8,
    },
    buttonText: {
        color: 'white',
        fontSize: 16,
        fontWeight: '600',
    },
    activeCard: {
        backgroundColor: theme.colors.surface,
        borderRadius: theme.roundness,
        padding: theme.spacing.lg,
        borderLeftWidth: 4,
        borderLeftColor: theme.colors.primary,
    },
    statusBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: theme.spacing.md,
    },
    pulse: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: theme.colors.success,
        marginRight: 8,
    },
    statusText: {
        color: theme.colors.success,
        fontSize: 12,
        fontWeight: '700',
        textTransform: 'uppercase',
    },
    destValue: {
        color: theme.colors.text,
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: theme.spacing.lg,
    },
    statsRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: theme.spacing.xl,
    },
    statItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    statText: {
        color: theme.colors.text,
        fontSize: 14,
    },
    stopButton: {
        borderWidth: 1,
        borderColor: theme.colors.accent,
        padding: 12,
        borderRadius: 12,
        alignItems: 'center',
    },
    stopButtonText: {
        color: theme.colors.accent,
        fontWeight: '600',
    },
    infoSection: {
        marginTop: theme.spacing.xl,
    },
    sectionTitle: {
        color: theme.colors.text,
        fontSize: 18,
        fontWeight: '600',
        marginBottom: theme.spacing.md,
    },
    tipCard: {
        backgroundColor: '#1d1d1d',
        padding: 16,
        borderRadius: 12,
        borderLeftWidth: 4,
        borderLeftColor: theme.colors.warning,
    },
    tipText: {
        color: theme.colors.textMuted,
        lineHeight: 20,
    },
    simulateButton: {
        backgroundColor: theme.colors.primary,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 12,
        borderRadius: 12,
        marginTop: 12,
        gap: 8,
    },
    simulateText: {
        color: 'white',
        fontWeight: '700',
        fontSize: 14,
    }
});
