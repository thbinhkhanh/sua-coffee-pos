export const createHandleAddProduct = ({
  username,
  makeId,
  saveRecord,
  setMenu,
  showToast,
}) => {
  return async (product) => {
    const name = String(product?.name || '').trim();

    if (!name) {
      showToast('Vui lòng nhập tên sản phẩm!', 'error');
      return null;
    }

    if (!username) {
      showToast('Vui lòng đăng nhập!', 'error');
      return null;
    }

    const item = {
      ...product,
      id: product.id || makeId('SP'),
      name,
      category: String(product.category || 'Khác').trim(),
      basePrice: Math.max(0, Number(product.basePrice) || 0),
      image: product.image || '☕',
      active: product.active !== false,
    };

    // CẬP NHẬT GIAO DIỆN NGAY.
    setMenu((prev) => {
      const exists = prev.some(
        (p) => String(p.id) === String(item.id)
      );

      if (exists) {
        return prev.map((p) =>
          String(p.id) === String(item.id) ? item : p
        );
      }

      return [...prev, item];
    });

    // FIRESTORE CHẠY NỀN.
    try {
      await saveRecord('SANPHAM', item);

      showToast('Đã thêm sản phẩm mới!');
      return item;
    } catch (error) {
      console.error('Lỗi thêm sản phẩm:', error);

      // Khôi phục nếu lưu thất bại.
      setMenu((prev) =>
        prev.filter((p) => String(p.id) !== String(item.id))
      );

      showToast(
        'Không thể lưu sản phẩm! Đã khôi phục dữ liệu.',
        'error'
      );

      return null;
    }
  };
};