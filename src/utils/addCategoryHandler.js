import {
  collection,
  doc,
  getDocs,
  setDoc,
  serverTimestamp,
} from 'firebase/firestore';

const normalizeCategoryName = (value) =>
  String(value || '')
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase();

export const createHandleAddCategory = ({
  db,
  username,
  setSavedCategories,
  setSelectedCategory,
  showToast,
}) => {
  return async (value) => {
    const category = String(value || '').trim().replace(/\s+/g, ' ');

    if (!category) {
      showToast('Vui lòng nhập tên nhóm thực đơn!', 'error');
      return false;
    }

    if (!username) {
      showToast('Vui lòng đăng nhập!', 'error');
      return false;
    }

    try {
      // Tạo ID từ tên nhóm: Cà phê -> ca-phe
      const id = category
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/đ/g, 'd')
        .replace(/Đ/g, 'd')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');

      // Kiểm tra nhóm đã tồn tại
      const categorySnapshot = await getDocs(
        collection(db, 'USERS', username, 'DANHMUC')
      );

      const exists = categorySnapshot.docs.some(
        (item) =>
          normalizeCategoryName(item.data().name || '') ===
            normalizeCategoryName(category) ||
          item.id === id
      );

      if (exists) {
        showToast('Nhóm thực đơn đã tồn tại!', 'error');
        return false;
      }

      const newCategory = {
        id,
        name: category,
        active: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      // Lưu vào DANHMUC
      await setDoc(
        doc(db, 'USERS', username, 'DANHMUC', id),
        newCategory
      );

      setSavedCategories((prev) => [...prev, newCategory]);
      setSelectedCategory(category);

      return true;
    } catch (error) {
      console.error('Lỗi thêm nhóm thực đơn:', error);
      showToast('Không thể thêm nhóm thực đơn!', 'error');
      return false;
    }
  };
};