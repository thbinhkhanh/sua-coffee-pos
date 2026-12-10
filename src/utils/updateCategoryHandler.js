import { doc, setDoc, serverTimestamp } from 'firebase/firestore';

export const normalizeCategoryName = (value) =>
  String(value || '')
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase();

export const createHandleUpdateCategory = ({
  db,
  username,
  menu,
  setMenu,
  setSelectedCategory,
  showToast,
}) => {
  return async (oldName, newName) => {
    const oldCategory = String(oldName || '').trim();
    const name = String(newName || '').trim().replace(/\s+/g, ' ');

    if (!oldCategory || !name) {
      showToast('Tên nhóm không hợp lệ!', 'error');
      return false;
    }

    if (!username) {
      showToast('Vui lòng đăng nhập!', 'error');
      return false;
    }

    const oldKey = normalizeCategoryName(oldCategory);
    const newKey = normalizeCategoryName(name);

    if (oldKey === newKey) return true;

    const existed = menu.some(
      (item) => normalizeCategoryName(item.category) === newKey
    );

    if (existed) {
      showToast('Tên nhóm mới đã tồn tại!', 'error');
      return false;
    }

    const relatedProducts = menu.filter(
      (item) => normalizeCategoryName(item.category) === oldKey
    );

    if (!relatedProducts.length) {
      showToast('Không tìm thấy sản phẩm thuộc nhóm!', 'error');
      return false;
    }

    try {
      await Promise.all(
        relatedProducts.map((product) =>
          setDoc(
            doc(db, 'USERS', username, 'SANPHAM', String(product.id)),
            {
              category: name,
              updatedAt: serverTimestamp(),
            },
            { merge: true }
          )
        )
      );

      setMenu((prev) =>
        prev.map((item) =>
          normalizeCategoryName(item.category) === oldKey
            ? { ...item, category: name }
            : item
        )
      );

      setSelectedCategory((prev) =>
        normalizeCategoryName(prev) === oldKey ? name : prev
      );

      showToast(`Đã đổi tên nhóm "${oldCategory}" thành "${name}"!`);
      return true;
    } catch (error) {
      console.error('Lỗi cập nhật tên nhóm:', error);
      showToast('Không thể cập nhật tên nhóm!', 'error');
      return false;
    }
  };
};