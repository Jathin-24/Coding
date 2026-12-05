import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withTiming,
    withRepeat,
    withSequence,
    Easing
} from 'react-native-reanimated';
import { theme } from '../theme';
import { Navigation } from 'lucide-react-native';

const { width } = Dimensions.get('window');

export const SplashScreen = ({ onFinish }: { onFinish: () => void }) => {
    const progress = useSharedValue(0);
    const opacity = useSharedValue(1);

    useEffect(() => {
        progress.value = withTiming(1, {
            duration: 2500,
            easing: Easing.bezier(0.4, 0, 0.2, 1),
        });

        const timer = setTimeout(() => {
            opacity.value = withTiming(0, { duration: 500 }, (finished) => {
                if (finished) onFinish();
            });
        }, 2800);

        return () => clearTimeout(timer);
    }, []);

    const logoStyle = useAnimatedStyle(() => ({
        transform: [
            { scale: withRepeat(withSequence(withTiming(1.1), withTiming(1)), -1) },
            { translateY: progress.value * -10 }
        ],
    }));

    const containerStyle = useAnimatedStyle(() => ({
        opacity: opacity.value,
    }));

    return (
        <Animated.View style={[styles.container, containerStyle]}>
            <Animated.View style={[styles.logoContainer, logoStyle]}>
                <Navigation color={theme.colors.primary} size={80} strokeWidth={2.5} />
            </Animated.View>
            <Text style={styles.title}>AllWithMe</Text>
            <Text style={styles.subtitle}>Smart Luggage Companion</Text>

            <View style={styles.track}>
                <Animated.View
                    style={[
                        styles.bar,
                        { width: 0 },
                        useAnimatedStyle(() => ({
                            width: `${progress.value * 100}%`
                        }))
                    ]}
                />
            </View>
        </Animated.View>
    );
};

const styles = StyleSheet.create({
    container: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: theme.colors.background,
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 9999,
    },
    logoContainer: {
        marginBottom: 20,
    },
    title: {
        fontSize: 32,
        fontWeight: 'bold',
        color: theme.colors.text,
        letterSpacing: 1,
    },
    subtitle: {
        fontSize: 14,
        color: theme.colors.textMuted,
        marginTop: 8,
        textTransform: 'uppercase',
        letterSpacing: 2,
    },
    track: {
        width: width * 0.6,
        height: 4,
        backgroundColor: theme.colors.surface,
        borderRadius: 2,
        marginTop: 40,
        overflow: 'hidden',
    },
    bar: {
        height: '100%',
        backgroundColor: theme.colors.primary,
    }
});
