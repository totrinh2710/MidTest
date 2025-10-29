import * as ImagePicker from 'expo-image-picker';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { storage, auth } from '../config/firebase';

export class ImageService {
  // Kiểm tra user đã đăng nhập
  private static checkAuth() {
    if (!auth.currentUser) {
      throw new Error('User chưa đăng nhập');
    }
    return auth.currentUser;
  }
  // Xin quyền truy cập camera và gallery
  static async requestPermissions() {
    const { status: cameraStatus } = await ImagePicker.requestCameraPermissionsAsync();
    const { status: mediaStatus } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
    return {
      camera: cameraStatus === 'granted',
      media: mediaStatus === 'granted'
    };
  }

  // Chọn ảnh từ camera
  static async pickImageFromCamera(): Promise<string | null> {
    try {
      const permissions = await this.requestPermissions();
      if (!permissions.camera) {
        throw new Error('Cần quyền truy cập camera');
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        return result.assets[0].uri;
      }
      return null;
    } catch (error) {
      console.error('Error picking image from camera:', error);
      throw error;
    }
  }

  // Chọn ảnh từ gallery
  static async pickImageFromGallery(): Promise<string | null> {
    try {
      const permissions = await this.requestPermissions();
      if (!permissions.media) {
        throw new Error('Cần quyền truy cập thư viện ảnh');
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        return result.assets[0].uri;
      }
      return null;
    } catch (error) {
      console.error('Error picking image from gallery:', error);
      throw error;
    }
  }

  // Upload ảnh lên Firebase Storage
  static async uploadImage(uri: string, userId: string): Promise<string> {
    try {
      // Kiểm tra user đã đăng nhập
      this.checkAuth();
      
      const response = await fetch(uri);
      const blob = await response.blob();
      
      const fileName = `${Date.now()}.jpg`;
      const imageRef = ref(storage, `users/${userId}/${fileName}`);
      
      await uploadBytes(imageRef, blob);
      const downloadURL = await getDownloadURL(imageRef);
      
      return downloadURL;
    } catch (error) {
      console.error('Error uploading image:', error);
      throw error;
    }
  }

  // Chọn ảnh (camera hoặc gallery) và upload
  static async selectAndUploadImage(userId: string, source: 'camera' | 'gallery'): Promise<string> {
    try {
      // Kiểm tra user đã đăng nhập
      const currentUser = this.checkAuth();
      
      let localUri: string | null = null;
      
      if (source === 'camera') {
        localUri = await this.pickImageFromCamera();
      } else {
        localUri = await this.pickImageFromGallery();
      }
      
      if (!localUri) {
        throw new Error('Không có ảnh được chọn');
      }
      
      // Sử dụng userId từ currentUser để đảm bảo quyền truy cập
      const actualUserId = userId || currentUser.uid;
      const downloadURL = await this.uploadImage(localUri, actualUserId);
      return downloadURL;
    } catch (error) {
      console.error('Error selecting and uploading image:', error);
      throw error;
    }
  }
}