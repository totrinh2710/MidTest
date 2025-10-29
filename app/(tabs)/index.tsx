import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Image,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/context/AuthContext';
import AdminPanel from '@/components/AdminPanel';

export default function HomeScreen() {
  const { user, logout, isAdmin } = useAuth();
  const [showAdminPanel, setShowAdminPanel] = useState(false);

  const handleLogout = async () => {
    Alert.alert(
      'Đăng xuất',
      'Bạn có chắc chắn muốn đăng xuất?',
      [
        { text: 'Hủy', style: 'cancel' },
        {
          text: 'Đăng xuất',
          style: 'destructive',
          onPress: async () => {
            try {
              await logout();
              router.replace('/login');
            } catch (error) {
              Alert.alert('Lỗi', 'Không thể đăng xuất');
            }
          },
        },
      ]
    );
  };

  const navigateToAdmin = () => {
    router.push('/admin/users');
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Hero Section */}
        <View style={styles.heroSection}>
          <View style={styles.backgroundGradient} />
          <View style={styles.userProfileCard}>
            {user?.image ? (
              <Image source={{ uri: user.image }} style={styles.profileImage} />
            ) : (
              <View style={styles.profileImagePlaceholder}>
                <Ionicons name="person" size={50} color="#4A90E2" />
              </View>
            )}
            <View style={styles.profileInfo}>
              <Text style={styles.welcomeText}>Xin chào!</Text>
              <Text style={styles.profileName}>{user?.username}</Text>
              <View style={styles.roleContainer}>
                <Ionicons 
                  name={user?.role === 'admin' ? 'shield-checkmark' : 'person'} 
                  size={16} 
                  color={user?.role === 'admin' ? '#FF9500' : '#34C759'} 
                />
                <Text style={styles.roleText}>
                  {user?.role === 'admin' ? 'Quản trị viên' : 'Người dùng'}
                </Text>
              </View>
            </View>
            <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
              <Ionicons name="log-out-outline" size={24} color="#FF3B30" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.quickActionsSection}>
          <Text style={styles.sectionTitle}>Chức năng nhanh</Text>
          <View style={styles.quickActionsGrid}>
            {isAdmin && (
              <>
                <TouchableOpacity style={styles.quickActionCard} onPress={navigateToAdmin}>
                  <View style={[styles.quickActionIcon, { backgroundColor: '#007AFF' }]}>
                    <Ionicons name="people" size={24} color="#fff" />
                  </View>
                  <Text style={styles.quickActionTitle}>Quản lý</Text>
                  <Text style={styles.quickActionSubtitle}>Người dùng</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.quickActionCard} onPress={() => setShowAdminPanel(true)}>
                  <View style={[styles.quickActionIcon, { backgroundColor: '#FF9500' }]}>
                    <Ionicons name="shield-checkmark" size={24} color="#fff" />
                  </View>
                  <Text style={styles.quickActionTitle}>Cấp quyền</Text>
                  <Text style={styles.quickActionSubtitle}>Admin</Text>
                </TouchableOpacity>
              </>
            )}

            <TouchableOpacity style={styles.quickActionCard}>
              <View style={[styles.quickActionIcon, { backgroundColor: '#34C759' }]}>
                <Ionicons name="settings" size={24} color="#fff" />
              </View>
              <Text style={styles.quickActionTitle}>Cài đặt</Text>
              <Text style={styles.quickActionSubtitle}>Tài khoản</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.quickActionCard}>
              <View style={[styles.quickActionIcon, { backgroundColor: '#5856D6' }]}>
                <Ionicons name="help-circle" size={24} color="#fff" />
              </View>
              <Text style={styles.quickActionTitle}>Trợ giúp</Text>
              <Text style={styles.quickActionSubtitle}>Hỗ trợ</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Account Info */}
        <View style={styles.accountInfoSection}>
          <Text style={styles.sectionTitle}>Thông tin tài khoản</Text>
          <View style={styles.infoCard}>
            <View style={styles.infoRow}>
              <View style={styles.infoIcon}>
                <Ionicons name="mail" size={20} color="#007AFF" />
              </View>
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Email</Text>
                <Text style={styles.infoValue}>{user?.email}</Text>
              </View>
            </View>
            
            <View style={styles.dividerLine} />
            
            <View style={styles.infoRow}>
              <View style={styles.infoIcon}>
                <Ionicons name="calendar" size={20} color="#34C759" />
              </View>
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Ngày tạo</Text>
                <Text style={styles.infoValue}>
                  {user?.createdAt?.toLocaleDateString('vi-VN') || 'Không xác định'}
                </Text>
              </View>
            </View>
            
            <View style={styles.dividerLine} />
            
            <View style={styles.infoRow}>
              <View style={styles.infoIcon}>
                <Ionicons name="shield" size={20} color="#FF9500" />
              </View>
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Trạng thái</Text>
                <Text style={styles.infoValue}>Đang hoạt động</Text>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>
      
      <AdminPanel
        visible={showAdminPanel}
        onClose={() => setShowAdminPanel(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 20,
  },
  // Hero Section
  heroSection: {
    backgroundColor: '#4A90E2',
    paddingBottom: 30,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  backgroundGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    opacity: 0.1,
  },
  userProfileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    margin: 20,
    marginTop: 10,
    padding: 20,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  profileImage: {
    width: 70,
    height: 70,
    borderRadius: 35,
    borderWidth: 3,
    borderColor: '#4A90E2',
  },
  profileImagePlaceholder: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#4A90E2',
  },
  profileInfo: {
    flex: 1,
    marginLeft: 15,
  },
  welcomeText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 2,
  },
  profileName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  roleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  roleText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 5,
    fontWeight: '500',
  },
  logoutButton: {
    padding: 12,
    borderRadius: 12,
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  // Quick Actions Section
  quickActionsSection: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  quickActionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  quickActionCard: {
    width: '48%',
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 16,
    alignItems: 'center',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  quickActionIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  quickActionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    marginBottom: 4,
  },
  quickActionSubtitle: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
  // Account Info Section
  accountInfoSection: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  infoCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },
  infoIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#f8f9fa',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  infoContent: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 2,
  },
  infoValue: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
  },
  dividerLine: {
    height: 1,
    backgroundColor: '#f0f0f0',
    marginLeft: 55,
  },
});
