import React, { createContext, useContext, useEffect, useState } from 'react';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  User as FirebaseUser
} from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { auth, db } from '../config/firebase';
import { User, LoginCredentials, RegisterData } from '../types/user';
import { ImageService } from '../services/imageService';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (credentials: LoginCredentials) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => Promise<void>;
  isAdmin: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser: FirebaseUser | null) => {
      if (firebaseUser) {
        // Lấy thông tin user từ Firestore
        const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
        if (userDoc.exists()) {
          const userData = userDoc.data();
          setUser({
            id: firebaseUser.uid,
            username: userData.username,
            email: userData.email,
            image: userData.image,
            createdAt: userData.createdAt?.toDate(),
            updatedAt: userData.updatedAt?.toDate(),
            role: userData.role || 'user'
          });
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const login = async (credentials: LoginCredentials) => {
    try {
      const result = await signInWithEmailAndPassword(auth, credentials.email, credentials.password);
      const userDoc = await getDoc(doc(db, 'users', result.user.uid));
      
      if (userDoc.exists()) {
        const userData = userDoc.data();
        setUser({
          id: result.user.uid,
          username: userData.username,
          email: userData.email,
          image: userData.image,
          createdAt: userData.createdAt?.toDate(),
          updatedAt: userData.updatedAt?.toDate(),
          role: userData.role || 'user'
        });
      }
    } catch (error) {
      throw error;
    }
  };

  const register = async (data: RegisterData) => {
    try {
      const result = await createUserWithEmailAndPassword(auth, data.email, data.password);
      
      let imageUrl = '';
      
      // Nếu có ảnh, upload sau khi tạo account (khi đã có auth)
      if (data.image) {
        try {
          imageUrl = await ImageService.uploadImage(data.image, result.user.uid);
        } catch (imageError) {
          console.error('Error uploading image:', imageError);
          // Tiếp tục tạo account dù upload ảnh thất bại
        }
      }
      
      // Lưu thông tin user vào Firestore
      const userData = {
        username: data.username,
        email: data.email,
        image: imageUrl,
        createdAt: new Date(),
        updatedAt: new Date(),
        role: 'user'
      };
      
      await setDoc(doc(db, 'users', result.user.uid), userData);
      
      setUser({
        id: result.user.uid,
        username: userData.username,
        email: userData.email,
        image: userData.image,
        createdAt: userData.createdAt,
        updatedAt: userData.updatedAt,
        role: userData.role as 'user' | 'admin'
      });
    } catch (error) {
      throw error;
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
      setUser(null);
    } catch (error) {
      throw error;
    }
  };

  const isAdmin = user?.role === 'admin';

  const value = {
    user,
    loading,
    login,
    register,
    logout,
    isAdmin
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};