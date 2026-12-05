import BackgroundService from 'react-native-background-actions';
import GetLocation from 'react-native-get-location';
import { notificationService } from './notification';
import { isNearlyAtDestination } from '../utils/location';

const sleep = (time: number) => new Promise((resolve) => setTimeout(resolve, time));

const trackingTask = async (taskDataArguments: any) => {
    const { targetCoords } = taskDataArguments;
    let notified = false;

    await BackgroundService.updateNotification({ taskDesc: 'Monitoring your journey...' });

    while (BackgroundService.isRunning()) {
        try {
            const location = await GetLocation.getCurrentPosition({
                enableHighAccuracy: true,
                timeout: 15000,
            });

            const near = isNearlyAtDestination(
                { latitude: location.latitude, longitude: location.longitude },
                targetCoords
            );

            if (near && !notified) {
                await notificationService.triggerReminder(
                    "Destination Approaching!",
                    "Time to check your bags. Make sure you have everything from your inventory!"
                );
                notified = true;
            }

            await sleep(10000); // Check every 10 seconds
        } catch (e) {
            console.warn('Background Location Error', e);
            await sleep(30000);
        }
    }
};

const options = {
    taskName: 'AllWithMeTracker',
    taskTitle: 'AllWithMe Journey Active',
    taskDesc: 'We will remind you when you are near your destination.',
    taskIcon: {
        name: 'ic_launcher',
        type: 'mipmap',
    },
    color: '#6366f1',
    parameters: {
        delay: 10000,
    },
};

export const startJourneyTracking = async (latitude: number, longitude: number) => {
    try {
        await BackgroundService.start(trackingTask, {
            ...options,
            parameters: {
                targetCoords: { latitude, longitude }
            }
        });
    } catch (e) {
        console.error('Failed to start tracking', e);
    }
};

export const stopJourneyTracking = async () => {
    await BackgroundService.stop();
};
