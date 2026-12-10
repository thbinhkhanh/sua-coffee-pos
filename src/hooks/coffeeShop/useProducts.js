
import { useEffect, useMemo, useState } from 'react';
import { serverTimestamp } from 'firebase/firestore';
import { makeId } from '../../utils/formatters';

const normalizeCategory = (value) =>
  String(value || '').trim().replace(/\s+/g, ' ');

const compareCategory = (value) =>
  normalizeCategory(value)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();

export default function useProducts({
  username,
  loadCollection,
  saveRecord,
  deleteRecord,
  showToast,
  setCustomizingProduct,
}) {
  const [menu, setMenu] = useState([]);
  const [savedCategories, setSavedCategories] = useState([]);
  const [menuLoading, setMenuLoading] = useState(true);
  const [menuReady, setMenuReady] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('Tất cả');
  const [searchTerm, setSearchTerm] = useState('');

  // =========================================
  // TẢI SẢN PHẨM VÀ NHÓM THỰC ĐƠN
  // =========================================
  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setMenuLoading(true);
      setMenuReady(false);

      if (!username) {
        setMenu([]);
        setSavedCategories([]);
        setMenuLoading(false);
        setMenuReady(true);
        return;
      }

      try {
        const [products, categories] = await Promise.all([
          loadCollection('SANPHAM'),
          loadCollection('DANHMUC'),
        ]);

        if (cancelled) return;

        setMenu(products || []);

        setSavedCategories(
          (categories || []).filter(
            (item) => item.active !== false
          )
        );
      } catch (error) {
        console.error('Lỗi tải thực đơn:', error);

        if (!cancelled) {
          showToast('Không tải được dữ liệu thực đơn!', 'error');
        }
      } finally {
        if (!cancelled) {
          setMenuLoading(false);
          setMenuReady(true);
        }
      }
    };

    load();

    return () => {
      cancelled = true;
    };
  }, [username]);

  // =========================================
  // DANH SÁCH NHÓM
  // =========================================
  const categories = useMemo(() => {
    const result = ['Tất cả'];
    const seen = new Set();

    const addCategory = (value) => {
      const name = normalizeCategory(value);

      if (!name) return;

      const key = compareCategory(name);

      if (seen.has(key)) return;

      seen.add(key);
      result.push(name);
    };

    savedCategories.forEach((item) =>
      addCategory(item.name)
    );

    menu
      .filter((item) => item.active !== false)
      .forEach((item) =>
        addCategory(item.category)
      );

    return result;
  }, [menu, savedCategories]);

  // =========================================
  // DANH SÁCH SẢN PHẨM ĐANG HIỂN THỊ
  // =========================================
  const filteredMenu = useMemo(() => {
    const search = searchTerm.trim().toLowerCase();

    return menu.filter((item) =>
      item.active !== false &&
      (
        selectedCategory === 'Tất cả' ||
        item.category === selectedCategory
      ) &&
      (item.name || '').toLowerCase().includes(search)
    );
  }, [menu, selectedCategory, searchTerm]);

  // =========================================
  // SẢN PHẨM ĐÃ NGỪNG BÁN
  // =========================================
  const inactiveProducts = useMemo(
    () => menu.filter((item) => item.active === false),
    [menu]
  );

  // =========================================
  // THÊM NHÓM THỰC ĐƠN
  // =========================================
  const handleAddCategory = (value) => {
    const name = normalizeCategory(value);

    if (!name) {
      showToast('Vui lòng nhập tên nhóm thực đơn!', 'error');
      return null;
    }

    const existed = categories.find(
      (item) =>
        compareCategory(item) === compareCategory(name)
    );

    if (existed) {
      showToast('Nhóm thực đơn này đã tồn tại!', 'error');
      return null;
    }

    if (!username) {
      showToast('Vui lòng đăng nhập để lưu nhóm thực đơn!', 'error');
      return null;
    }

    const item = {
      id: makeId('DM'),
      name,
      active: true,
      createdAt: serverTimestamp(),
    };

    setSavedCategories((prev) => [...prev, item]);
    setSelectedCategory(name);

    Promise.resolve()
      .then(() => saveRecord('DANHMUC', item))
      .then(() => {
        showToast('Đã thêm nhóm thực đơn!', 'success');
      })
      .catch((error) => {
        console.error('Lỗi lưu nhóm thực đơn:', error);

        setSavedCategories((prev) =>
          prev.filter((category) => category.id !== item.id)
        );

        setSelectedCategory((prev) =>
          compareCategory(prev) === compareCategory(name)
            ? 'Tất cả'
            : prev
        );

        showToast(
          'Không thể lưu nhóm thực đơn lên máy chủ!',
          'error'
        );
      });

    return item;
  };

  // =========================================
  // XÓA VĨNH VIỄN NHÓM THỰC ĐƠN
  // CHỜ FIRESTORE XÓA THÀNH CÔNG
  // SAU ĐÓ MỚI CẬP NHẬT GIAO DIỆN
  // =========================================
  
  const handleDeleteCategory = async (value) => {
    const categoryName = normalizeCategory(value);

    if (!categoryName) {
      showToast('Không xác định được nhóm thực đơn!', 'error');
      return false;
    }

    if (!username) {
      showToast('Vui lòng đăng nhập để xóa nhóm!', 'error');
      return false;
    }

    if (typeof deleteRecord !== 'function') {
      showToast('Chưa cấu hình chức năng xóa dữ liệu!', 'error');
      return false;
    }

    const categoryKey = compareCategory(categoryName);

    // Lấy tất cả sản phẩm thuộc nhóm, kể cả ngừng bán
    const relatedProducts = menu.filter(
      (item) => compareCategory(item.category) === categoryKey
    );

    try {
      // Xóa toàn bộ sản phẩm trong nhóm khỏi SANPHAM
      await Promise.all(
        relatedProducts
          .filter((product) => product.id)
          .map((product) => deleteRecord('SANPHAM', product.id))
      );

      // Cập nhật giao diện
      setMenu((prev) =>
        prev.filter(
          (item) => compareCategory(item.category) !== categoryKey
        )
      );

      setCustomizingProduct((prev) =>
        prev && compareCategory(prev.category) === categoryKey
          ? null
          : prev
      );

      setSelectedCategory((prev) =>
        compareCategory(prev) === categoryKey ? 'Tất cả' : prev
      );

      showToast(
        `Đã xóa nhóm "${categoryName}" và ${relatedProducts.length} sản phẩm khỏi hệ thống!`,
        'success'
      );

      return true;
    } catch (error) {
      console.error('Lỗi xóa nhóm và sản phẩm:', error);

      showToast(
        'Xóa nhóm thực đơn thất bại! Vui lòng kiểm tra lại.',
        'error'
      );

      return false;
    }
  };


  // =========================================
  // THÊM SẢN PHẨM
  // =========================================
  const handleAddProduct = (product) => {
  const name = String(product?.name || '').trim();

  if (!name) {
    showToast('Vui lòng nhập tên sản phẩm!', 'error');
    return null;
  }

  const category =
    normalizeCategory(product.category) || 'Khác';

  if (!username) {
    showToast('Vui lòng đăng nhập để lưu sản phẩm!', 'error');
    return null;
  }

  const id = String(name)
    .trim()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

  const item = {
    ...product,
    id,
    name,
    category,
    basePrice: Math.max(
      0,
      Number(product.basePrice) || 0
    ),
    image: product.image || '☕',
    active: product.active !== false,
    createdAt: serverTimestamp(),
  };

  // Cập nhật giao diện ngay
  setMenu((prev) =>
    prev.some((x) => x.id === item.id)
      ? prev.map((x) =>
          x.id === item.id ? item : x
        )
      : [...prev, item]
  );

  // Lưu Firestore chạy nền
  Promise.resolve()
    .then(() => saveRecord('SANPHAM', item))
    .then(() => {
      showToast('Đã thêm sản phẩm mới!', 'success');
    })
    .catch((error) => {
      console.error('Lỗi lưu sản phẩm:', error);

      setMenu((prev) =>
        prev.filter((x) => x.id !== item.id)
      );

      showToast(
        'Không thể lưu sản phẩm lên máy chủ!',
        'error'
      );
    });

  return item;
};

  // =========================================
  // CẬP NHẬT SẢN PHẨM
  // =========================================
  const handleUpdateProduct = async (productId, changes) => {
    try {
      const old = menu.find(
        (item) => item.id === productId
      );

      if (!old) {
        showToast('Không tìm thấy sản phẩm!', 'error');
        return null;
      }

      const updated = {
        ...old,
        ...changes,
        id: productId,
        name: String(
          changes.name ?? old.name
        ).trim(),
        category:
          normalizeCategory(
            changes.category ?? old.category
          ) || 'Khác',
        basePrice: Math.max(
          0,
          Number(
            changes.basePrice ?? old.basePrice
          ) || 0
        ),
        image: changes.image ?? old.image ?? '☕',
        updatedAt: serverTimestamp(),
      };

      if (!updated.name) {
        showToast('Tên sản phẩm không được để trống!', 'error');
        return null;
      }

      if (!username) {
        showToast('Vui lòng đăng nhập để cập nhật sản phẩm!', 'error');
        return null;
      }

      await saveRecord('SANPHAM', updated);

      setMenu((prev) =>
        prev.map((item) =>
          item.id === productId ? updated : item
        )
      );

      setCustomizingProduct((prev) =>
        prev?.id === productId ? updated : prev
      );

      showToast('Đã cập nhật sản phẩm!', 'success');

      return updated;
    } catch (error) {
      console.error('Lỗi cập nhật sản phẩm:', error);
      showToast('Cập nhật sản phẩm thất bại!', 'error');
      return null;
    }
  };

  // =========================================
  // XÓA VĨNH VIỄN SẢN PHẨM
  // =========================================
  
  const handleDeleteProduct = (id) => {
    if (!username || !id) {
      showToast('Thiếu tài khoản hoặc mã sản phẩm!', 'error');
      return false;
    }

    if (typeof deleteRecord !== 'function') {
      showToast('Chưa cấu hình chức năng xóa dữ liệu!', 'error');
      return false;
    }

    const product = menu.find(
      (item) => String(item.id) === String(id)
    );

    if (!product) {
      showToast('Không tìm thấy sản phẩm!', 'error');
      return false;
    }

    // 1. Cập nhật giao diện ngay lập tức
    setMenu((prev) =>
      prev.filter(
        (item) => String(item.id) !== String(id)
      )
    );

    setCustomizingProduct((prev) =>
      String(prev?.id) === String(id) ? null : prev
    );

    // 2. Thông báo ngay, không chờ Firestore
    showToast(
      `Đã xóa sản phẩm "${product.name}"!`,
      'success'
    );

    // 3. Xóa Firestore ở nền
    Promise.resolve()
      .then(() => deleteRecord('SANPHAM', id))
      .catch((error) => {
        console.error(
          'Lỗi xóa sản phẩm trên Firestore:',
          error
        );

        showToast(
          `Không thể xóa "${product.name}" khỏi máy chủ! Vui lòng kiểm tra lại.`,
          'error'
        );
      });

    return true;
  };


  // =========================================
  // ĐỔI BIỂU TƯỢNG SẢN PHẨM
  // =========================================
  const handleChangeProductIcon = (id, icon) => {
    if (!icon) {
      showToast('Vui lòng chọn biểu tượng!', 'error');
      return null;
    }

    return handleUpdateProduct(id, { image: icon });
  };

  return {
    menu,
    setMenu,
    menuLoading,
    menuReady,
    categories,
    savedCategories,
    filteredMenu,
    inactiveProducts,
    selectedCategory,
    setSelectedCategory,
    searchTerm,
    setSearchTerm,

    handleAddCategory,
    handleDeleteCategory,

    handleAddProduct,
    handleUpdateProduct,
    handleDeleteProduct,
    handleChangeProductIcon,
  };
}
