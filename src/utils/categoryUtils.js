import { doc, setDoc, serverTimestamp } from 'firebase/firestore';

/**
 * Chuẩn hóa tên nhóm để so sánh không phân biệt hoa/thường và khoảng trắng thừa.
 * Nếu bạn đã có sẵn hàm normalizeCategoryName ở file khác thì có thể import vào thay thế.
 */
export const normalizeCategoryName = (value) =>
  String(value || '')
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase();

/**
 * Đổi tên nhóm sản phẩm trên Firestore cho tất cả sản phẩm thuộc nhóm cũ.
 *
 * @param {Object} params
 * @param {Object} params.db - Firestore instance
 * @param {string} params.username - Tên đăng nhập / document ID trong USERS
 * @param {Array<Object>} params.menu - Danh sách sản phẩm hiện tại
 * @param {string} params.oldName - Tên nhóm cũ
 * @param {string} params.newName - Tên nhóm mới
 * @returns {Promise<{
 *   ok: boolean,
 *   noChange?: boolean,
 *   message: string,
 *   type: 'success' | 'error',
 *   oldCategory?: string,
 *   newCategory?: string,
 *   oldKey?: string
 * }>}
 */
export const updateCategoryName = async ({
  db,
  username,
  menu = [],
  oldName,
  newName,
}) => {
  const oldCategory = String(oldName || '').trim();
  const name = String(newName || '').trim().replace(/\s+/g, ' ');

  if (!oldCategory || !name) {
    return {
      ok: false,
      message: 'Tên nhóm không hợp lệ!',
      type: 'error',
    };
  }

  if (!username) {
    return {
      ok: false,
      message: 'Vui lòng đăng nhập!',
      type: 'error',
    };
  }

  const oldKey = normalizeCategoryName(oldCategory);
  const newKey = normalizeCategoryName(name);

  if (oldKey === newKey) {
    return {
      ok: true,
      noChange: true,
      message: '',
      type: 'success',
      oldCategory,
      newCategory: name,
      oldKey,
    };
  }

  const existed = menu.some(
    (item) => normalizeCategoryName(item.category) === newKey
  );

  if (existed) {
    return {
      ok: false,
      message: 'Tên nhóm mới đã tồn tại!',
      type: 'error',
    };
  }

  const relatedProducts = menu.filter(
    (item) => normalizeCategoryName(item.category) === oldKey
  );

  if (!relatedProducts.length) {
    return {
      ok: false,
      message: 'Không tìm thấy sản phẩm thuộc nhóm!',
      type: 'error',
    };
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

    return {
      ok: true,
      message: `Đã đổi tên nhóm "${oldCategory}" thành "${name}"!`,
      type: 'success',
      oldCategory,
      newCategory: name,
      oldKey,
    };
  } catch (error) {
    console.error('Lỗi cập nhật tên nhóm:', error);
    return {
      ok: false,
      message: 'Không thể cập nhật tên nhóm!',
      type: 'error',
    };
  }
};