import React, { useRef, useState, useEffect } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Image } from 'react-native';
import { Camera, useCameraDevices } from 'react-native-vision-camera';
import { theme } from '../theme';
import { X, Check } from 'lucide-react-native';
import { storage } from '../utils/storage';

export const CameraScreen = ({ navigation }: any) => {
    const camera = useRef<Camera>(null);
    const devices = useCameraDevices();
    const device = devices.back;

    const [hasPermission, setHasPermission] = useState(false);
    const [capturedPhoto, setCapturedPhoto] = useState<string | null>(null);

    useEffect(() => {
        (async () => {
            const status = await Camera.requestCameraPermission();
            setHasPermission(status === 'authorized');
        })();
    }, []);

    const takePhoto = async () => {
        if (camera.current) {
            try {
                const photo = await camera.current.takePhoto({
                    qualityPrioritization: 'quality',
                });
                setCapturedPhoto(`file://${photo.path}`);
            } catch (e) {
                console.error(e);
            }
        }
    };

    const savePhoto = async () => {
        if (capturedPhoto) {
            await storage.saveItem({
                id: Date.now().toString(),
                uri: capturedPhoto,
                name: `Bag ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`,
                timestamp: Date.now(),
            });
            navigation.goBack();
        }
    };

    if (!hasPermission) return (
        <View style={styles.center}>
            <Text style={styles.text}>No Camera Permission</Text>
        </View>
    );

    if (device == null) return (
        <View style={styles.center}>
            <Text style={styles.text}>Loading Camera...</Text>
        </View>
    );

    return (
        <View style={styles.container}>
            {capturedPhoto ? (
                <View style={styles.previewContainer}>
                    <Image source={{ uri: capturedPhoto }} style={styles.preview} />
                    <View style={styles.controls}>
                        <TouchableOpacity style={styles.circleBtn} onPress={() => setCapturedPhoto(null)}>
                            <X color="white" size={24} />
                        </TouchableOpacity>
                        <TouchableOpacity style={[styles.circleBtn, { backgroundColor: theme.colors.success }]} onPress={savePhoto}>
                            <Check color="white" size={24} />
                        </TouchableOpacity>
                    </View>
                </View>
            ) : (
                <>
                    <Camera
                        ref={camera}
                        style={StyleSheet.absoluteFill}
                        device={device}
                        isActive={true}
                        photo={true}
                    />
                    <View style={styles.overlay}>
                        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
                            <X color="white" size={24} />
                        </TouchableOpacity>
                        <View style={styles.shutterContainer}>
                            <TouchableOpacity style={styles.shutter} onPress={takePhoto}>
                                <View style={styles.shutterInner} />
                            </TouchableOpacity>
                        </View>
                    </View>
                </>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: 'black',
    },
    center: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: theme.colors.background,
    },
    text: {
        color: 'white',
    },
    previewContainer: {
        flex: 1,
    },
    preview: {
        flex: 1,
    },
    controls: {
        position: 'absolute',
        bottom: 40,
        width: '100%',
        flexDirection: 'row',
        justifyContent: 'space-evenly',
    },
    circleBtn: {
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: theme.colors.accent,
        alignItems: 'center',
        justifyContent: 'center',
    },
    overlay: {
        flex: 1,
        padding: 20,
        justifyContent: 'space-between',
    },
    backBtn: {
        marginTop: 20,
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(0,0,0,0.5)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    shutterContainer: {
        alignItems: 'center',
        marginBottom: 40,
    },
    shutter: {
        width: 80,
        height: 80,
        borderRadius: 40,
        borderWidth: 4,
        borderColor: 'white',
        alignItems: 'center',
        justifyContent: 'center',
    },
    shutterInner: {
        width: 64,
        height: 64,
        borderRadius: 32,
        backgroundColor: 'white',
    },
});
