import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';
import { UserService } from '../../services/userService';
import { ImageService } from '../../services/imageService';
import { User } from '../../types/user';

export default function EditUserScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [user, setUser] = useState<User | null>(null);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<'user' | 'admin'>('user');
  const [imageUri, setImageUri] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [imageLoading, setImageLoading] = useState(false);
  const { isAdmin } = useAuth();

  useEffect(() => {
    if (!isAdmin) {
      Alert.alert('Lỗi', 'Bạn không có quyền truy cập trang này');
      router.back();
      return;
    }
    
    if (id) {
      loadUser();
    }
  }, [id, isAdmin]);

  const loadUser = async () => {
    try {
      const userData = await UserService.getUserById(id!);
      if (userData) {
        setUser(userData);
        setUsername(userData.username);
        setEmail(userData.email);
        setRole(userData.role);
        setImageUri(userData.image || '');
      } else {
        Alert.alert('Lỗi', 'Không tìm thấy người dùng');
        router.back();
      }
    } catch (error) {
      Alert.alert('Lỗi', 'Không thể tải thông tin người dùng');
      router.back();
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!username.trim() || !email.trim()) {
      Alert.alert('Lỗi', 'Vui lòng nhập đầy đủ thông tin');
      return;
    }

    setSaving(true);
    try {
      await UserService.updateUser(id!, {
        username: username.trim(),
        email: email.trim(),
        role,
        image: imageUri,
      });
      
      Alert.alert('Thành công', 'Cập nhật thông tin người dùng thành công', [
        { text: 'OK', onPress: () => router.back() }
      ]);
    } catch (error) {
      Alert.alert('Lỗi', 'Không thể cập nhật thông tin người dùng');
    } finally {
      setSaving(false);
    }
  };

  const selectImageSource = async (source: 'camera' | 'gallery') => {
    if (!id) return;
    
    setImageLoading(true);
    try {
      const imageUrl = await ImageService.selectAndUploadImage(id, source);
      setImageUri(imageUrl);
    } catch (error: any) {
      Alert.alert('Lỗi', error.message || 'Không thể chọn ảnh');
    } finally {
      setImageLoading(false);
    }
  };

  const selectImage = () => {
    Alert.alert(
      'Chọn ảnh đại diện',
      'Chọn nguồn ảnh',
      [
        { text: 'Hủy', style: 'cancel' },
        { text: 'Xóa ảnh hiện tại', onPress: () => setImageUri('') },
        { text: 'Camera', onPress: () => selectImageSource('camera') },
        { text: 'Thư viện', onPress: () => selectImageSource('gallery') },
      ]
    );
  };

  if (!isAdmin) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorText}>Bạn không có quyền truy cập</Text>
      </View>
    );
  }

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Đang tải thông tin người dùng...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.formContainer}>
        <TouchableOpacity style={styles.imageContainer} onPress={selectImage}>
          {imageLoading ? (
            <View style={styles.imagePlaceholder}>
              <ActivityIndicator color="#007AFF" />
              <Text style={styles.imagePlaceholderText}>Đang tải ảnh...</Text>
            </View>
          ) : imageUri ? (
            <Image source={{ uri: imageUri }} style={styles.image} />
          ) : (
            <View style={styles.imagePlaceholder}>
              <Ionicons name="person" size={40} color="#666" />
              <Text style={styles.imagePlaceholderText}>Chọn ảnh</Text>
            </View>
          )}
          <View style={styles.imageOverlay}>
            <Ionicons name="camera" size={20} color="#fff" />
          </View>
        </TouchableOpacity>

        <View style={styles.inputContainer}>
          <Text style={styles.label}>Tên người dùng *</Text>
          <TextInput
            style={styles.input}
            value={username}
            onChangeText={setUsername}
            placeholder="Nhập tên người dùng"
            autoCapitalize="words"
            editable={!saving}
          />
        </View>

        <View style={styles.inputContainer}>
          <Text style={styles.label}>Email *</Text>
          <TextInput
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            placeholder="Nhập email"
            keyboardType="email-address"
            autoCapitalize="none"
            editable={!saving}
          />
        </View>

        <View style={styles.inputContainer}>
          <Text style={styles.label}>Vai trò</Text>
          <View style={styles.roleContainer}>
            <TouchableOpacity
              style={[
                styles.roleButton,
                role === 'user' && styles.roleButtonActive,
              ]}
              onPress={() => setRole('user')}
              disabled={saving}
            >
              <Text
                style={[
                  styles.roleButtonText,
                  role === 'user' && styles.roleButtonTextActive,
                ]}
              >
                Người dùng
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[
                styles.roleButton,
                role === 'admin' && styles.roleButtonActive,
              ]}
              onPress={() => setRole('admin')}
              disabled={saving}
            >
              <Text
                style={[
                  styles.roleButtonText,
                  role === 'admin' && styles.roleButtonTextActive,
                ]}
              >
                Quản trị viên
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {user && (
          <View style={styles.infoContainer}>
            <Text style={styles.infoLabel}>Thông tin tài khoản</Text>
            <Text style={styles.infoText}>
              ID: {user.id}
            </Text>
            <Text style={styles.infoText}>
              Ngày tạo: {user.createdAt?.toLocaleDateString('vi-VN')}
            </Text>
            <Text style={styles.infoText}>
              Cập nhật lần cuối: {user.updatedAt?.toLocaleDateString('vi-VN')}
            </Text>
          </View>
        )}

        <TouchableOpacity
          style={[styles.saveButton, saving && styles.saveButtonDisabled]}
          onPress={handleSave}
          disabled={saving}
        >
          {saving ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.saveButtonText}>Lưu thay đổi</Text>
          )}
        </TouchableOpacity>
      </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  formContainer: {
    padding: 16,
    paddingTop: 24,
  },
  imageContainer: {
    alignItems: 'center',
    marginBottom: 24,
    position: 'relative',
  },
  image: {
    width: 100,
    height: 100,
    borderRadius: 50,
  },
  imagePlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#ddd',
  },
  imagePlaceholderText: {
    color: '#666',
    fontSize: 12,
    marginTop: 4,
  },
  imageOverlay: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: '#007AFF',
    borderRadius: 15,
    width: 30,
    height: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  inputContainer: {
    marginBottom: 16,
  },
  label: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 8,
    color: '#333',
  },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
  },
  roleContainer: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 8,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#ddd',
  },
  roleButton: {
    flex: 1,
    padding: 12,
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  roleButtonActive: {
    backgroundColor: '#007AFF',
  },
  roleButtonText: {
    fontSize: 16,
    color: '#333',
  },
  roleButtonTextActive: {
    color: '#fff',
    fontWeight: 'bold',
  },
  infoContainer: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 8,
    marginBottom: 24,
  },
  infoLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  infoText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  saveButton: {
    backgroundColor: '#007AFF',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  saveButtonDisabled: {
    backgroundColor: '#ccc',
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
  errorText: {
    fontSize: 18,
    color: '#FF3B30',
    textAlign: 'center',
  },
});