import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { StatusBar } from 'react-native';
import { Home, CameraScreen, Inventory, Settings, BaggageCheck, SplashScreen } from './screens';
import { theme } from './theme';
import { Home as HomeIcon, Camera as CameraIcon, Package, Settings as SettingsIcon } from 'lucide-react-native';
import { navigationRef } from './utils/navigation';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

function MainTabs() {
    return (
        <Tab.Navigator
            screenOptions={{
                tabBarStyle: {
                    backgroundColor: theme.colors.surface,
                    borderTopWidth: 0,
                    elevation: 10,
                    height: 60,
                    paddingBottom: 8,
                },
                tabBarActiveTintColor: theme.colors.primary,
                tabBarInactiveTintColor: theme.colors.textMuted,
                headerStyle: {
                    backgroundColor: theme.colors.background,
                    elevation: 0,
                    shadowOpacity: 0,
                },
                headerTintColor: theme.colors.text,
            }}
        >
            <Tab.Screen
                name="Home"
                component={Home}
                options={{
                    tabBarIcon: ({ color, size }) => <HomeIcon color={color} size={size} />,
                    title: 'Journey'
                }}
            />
            <Tab.Screen
                name="Inventory"
                component={Inventory}
                options={{
                    tabBarIcon: ({ color, size }) => <Package color={color} size={size} />,
                    title: 'My Bags'
                }}
            />
            <Tab.Screen
                name="Settings"
                component={Settings}
                options={{
                    tabBarIcon: ({ color, size }) => <SettingsIcon color={color} size={size} />,
                    title: 'Preferences'
                }}
            />
        </Tab.Navigator>
    );
}

export default function App() {
    const [isAppReady, setIsAppReady] = React.useState(false);

    if (!isAppReady) {
        return <SplashScreen onFinish={() => setIsAppReady(true)} />;
    }

    return (
        <NavigationContainer ref={navigationRef}>
            <StatusBar barStyle="light-content" backgroundColor={theme.colors.background} />
            <Stack.Navigator
                screenOptions={{
                    headerShown: false,
                }}
            >
                <Stack.Screen name="Main" component={MainTabs} />
                <Stack.Screen name="Camera" component={CameraScreen} />
                <Stack.Screen name="BaggageCheck" component={BaggageCheck} />
            </Stack.Navigator>
        </NavigationContainer>
    );
}
