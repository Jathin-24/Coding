import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system';
import { Platform, Alert } from 'react-native';

const DOCUMENT_DIR = FileSystem.documentDirectory;

class CameraService {
  async requestCameraPermission() {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      return status === 'granted';
    } catch (error) {
      console.error('Camera permission error:', error);
      return false;
    }
  }

  async requestPhotoLibraryPermission() {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      return status === 'granted';
    } catch (error) {
      console.error('Photo library permission error:', error);
      return false;
    }
  }

  async takePicture() {
    try {
      const hasPermission = await this.requestCameraPermission();
      if (!hasPermission) {
        throw new Error('Camera permission denied');
      }

      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
        base64: false,
      });

      if (!result.canceled) {
        return {
          uri: result.assets[0].uri,
          width: result.assets[0].width,
          height: result.assets[0].height,
        };
      }
      return null;
    } catch (error) {
      console.error('Take picture error:', error);
      throw error;
    }
  }

  async pickFromLibrary() {
    try {
      const hasPermission = await this.requestPhotoLibraryPermission();
      if (!hasPermission) {
        throw new Error('Photo library permission denied');
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
        base64: false,
      });

      if (!result.canceled) {
        return {
          uri: result.assets[0].uri,
          width: result.assets[0].width,
          height: result.assets[0].height,
        };
      }
      return null;
    } catch (error) {
      console.error('Pick image error:', error);
      throw error;
    }
  }

  async saveImageLocally(uri, tripId) {
    try {
      const filename = `IMG_${Date.now()}.jpg`;
      const tripDir = `${DOCUMENT_DIR}AllWithMe/trips/${tripId}/`;
      
      // Create directory
      await FileSystem.makeDirectoryAsync(tripDir, { intermediates: true });
      
      const localPath = `${tripDir}${filename}`;
      const fileInfo = await FileSystem.getInfoAsync(uri);
      
      if (fileInfo.exists) {
        await FileSystem.copyAsync({ from: uri, to: localPath });
      }

      return {
        filename,
        uri: localPath,
        timestamp: Date.now(),
      };
    } catch (error) {
      console.error('Save image error:', error);
      throw error;
    }
  }

  async deleteImage(imagePath) {
    try {
      await FileSystem.deleteAsync(imagePath);
    } catch (error) {
      console.error('Delete image error:', error);
      throw error;
    }
  }

  async getTripImages(tripId) {
    try {
      const tripDir = `${DOCUMENT_DIR}AllWithMe/trips/${tripId}/`;
      const files = await FileSystem.readDirectoryAsync(tripDir);
      return files.filter(f => /\.(jpg|jpeg|png)$/i.test(f));
    } catch (error) {
      console.error('Get images error:', error);
      return [];
    }
  }

  async clearTripImages(tripId) {
    try {
      const tripDir = `${DOCUMENT_DIR}AllWithMe/trips/${tripId}/`;
      await FileSystem.deleteAsync(tripDir);
    } catch (error) {
      console.error('Clear images error:', error);
    }
  }
}

export default new CameraService();