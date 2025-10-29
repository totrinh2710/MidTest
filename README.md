# 🚀 Hướng Dẫn Setup Nhanh - Ứng Dụng Quản Lý Người Dùng

## 📋 Yêu cầu hệ thống
- Node.js >= 18
- Expo CLI
- Firebase project

## ⚡ Setup trong 5 phút

### 1. Cài đặt dependencies
```bash
cd MyApp
npm install
```

### 2. Cấu hình Firebase

#### Bước 1: Tạo Firebase Project
1. Đi tới [Firebase Console](https://console.firebase.google.com/)
2. Tạo project mới

#### Bước 2: Cấu hình Services
1. **Authentication**: Enable Email/Password sign-in
2. **Firestore**: Create database (start in test mode)
3. **Storage**: Enable storage và cập nhật Rules:

**⚠️ QUAN TRỌNG - Storage Rules:**
```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /{allPaths=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

**Cách cập nhật:**
- Firebase Console → Storage → Rules tab
- Copy paste rules trên → Publish

#### Bước 3: Lấy config
1. Project Settings > General > Your apps
2. Thêm app (Web)
3. Copy Firebase config

#### Bước 4: Cập nhật config
Mở `config/firebase.ts` và thay thế:
```typescript
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT.appspot.com",
  messagingSenderId: "123456789",
  appId: "YOUR_APP_ID"
};
```

### 3. Chạy ứng dụng
```bash
# Chạy development server
npm start

# Sau đó chọn platform:
# - i: iOS Simulator
# - a: Android Emulator  
# - w: Web browser
```

## 🎯 Test nhanh

### Tạo tài khoản admin (2 cách)

#### Cách 1: Firebase Console (Cho admin đầu tiên)
1. Đăng ký user bình thường → Firebase Console > Firestore
2. Sửa field `role` từ `"user"` thành `"admin"`
3. Đăng xuất và đăng nhập lại

#### Cách 2: Trong ứng dụng (Dành cho Admin hiện tại)
1. Đăng nhập admin → Trang chủ → "Cấp quyền Admin"
2. Nhập email user → Cấp quyền

### Kiểm tra chức năng
- ✅ Đăng ký/Đăng nhập
- ✅ Upload ảnh đại diện  
- ✅ Quản lý users (Admin)
- ✅ Cấp quyền admin
- ✅ Tìm kiếm, sửa, xóa users

## 🔧 Troubleshooting

### Lỗi Firebase
```bash
# Nếu gặp lỗi import Firebase
npm install firebase@latest
```

### Lỗi Metro bundler
```bash
# Clear cache
npx expo start --clear
```

### Lỗi upload ảnh
```bash
# Lỗi quyền camera/gallery
# Giải pháp: Cấp quyền trong Settings thiết bị

# Lỗi Firebase Storage permission
# Giải pháp: Cập nhật Storage Rules như hướng dẫn trên
```

### Ảnh không hiển thị
```bash
# Kiểm tra Firebase Storage console
# Restart app hoặc clear cache
npx expo start --clear
```

## 📱 Platform Support
- ✅ iOS (Simulator/Device)
- ✅ Android (Emulator/Device)
- ✅ Web Browser
- ✅ Expo Go App


### File quan trọng cần hiểu:
- `context/AuthContext.tsx` - Quản lý authentication
- `services/userService.ts` - Business logic 
- `app/admin/users.tsx` - Giao diện admin
- `config/firebase.ts` - Kết nối database

