import { doc, deleteDoc } from 'firebase/firestore';

export const normalizeCategoryName = (value) =>
  String(value || '')
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase();

export const createHandleDeleteCategory = ({
  db,
  username,
  savedCategories,
  menu,
  selectedCategory,
  customizingProduct,
  setSavedCategories,
  setMenu,
  setSelectedCategory,
  setCustomizingProduct,
  showToast,
}) => {
  return (value) => {
    const categoryName = String(value || '').trim();

    if (!categoryName) {
      showToast('Không xác định được nhóm thực đơn!', 'error');
      return false;
    }

    if (!username) {
      showToast('Vui lòng đăng nhập!', 'error');
      return false;
    }

    const categoryKey = normalizeCategoryName(categoryName);

    const relatedCategories = savedCategories.filter(
      (item) =>
        normalizeCategoryName(item.name) === categoryKey ||
        String(item.id || '') === categoryName
    );

    const relatedProducts = menu.filter(
      (item) => normalizeCategoryName(item.category) === categoryKey
    );

    if (!relatedCategories.length && !relatedProducts.length) {
      showToast('Không tìm thấy nhóm thực đơn cần xóa!', 'error');
      return false;
    }

    const previousCategories = relatedCategories;
    const previousProducts = relatedProducts;
    const previousSelectedCategory = selectedCategory;
    const previousCustomizingProduct = customizingProduct;

    setSavedCategories((prev) =>
      prev.filter(
        (item) =>
          normalizeCategoryName(item.name) !== categoryKey &&
          String(item.id || '') !== categoryName
      )
    );

    setMenu((prev) =>
      prev.filter(
        (item) => normalizeCategoryName(item.category) !== categoryKey
      )
    );

    setSelectedCategory((prev) =>
      normalizeCategoryName(prev) === categoryKey ? 'Tất cả' : prev
    );

    setCustomizingProduct((prev) =>
      prev && normalizeCategoryName(prev.category) === categoryKey
        ? null
        : prev
    );

    const deleteTasks = [
      ...relatedProducts.map((product) =>
        deleteDoc(
          doc(db, 'USERS', username, 'SANPHAM', String(product.id))
        )
      ),
      ...relatedCategories.map((category) =>
        deleteDoc(
          doc(db, 'USERS', username, 'DANHMUC', String(category.id))
        )
      ),
    ];

    Promise.all(deleteTasks)
      .then(() => {
        showToast(
          `Đã xóa nhóm "${categoryName}" và ${relatedProducts.length} sản phẩm!`
        );
      })
      .catch((error) => {
        console.error('Lỗi xóa nhóm thực đơn:', error);

        setSavedCategories((prev) => {
          const existingIds = new Set(prev.map((item) => String(item.id)));
          return [
            ...prev,
            ...previousCategories.filter(
              (item) => !existingIds.has(String(item.id))
            ),
          ];
        });

        setMenu((prev) => {
          const existingIds = new Set(prev.map((item) => String(item.id)));
          return [
            ...prev,
            ...previousProducts.filter(
              (item) => !existingIds.has(String(item.id))
            ),
          ];
        });

        setSelectedCategory(previousSelectedCategory);
        setCustomizingProduct(previousCustomizingProduct);

        showToast(
          'Không thể xóa nhóm thực đơn. Dữ liệu đã được khôi phục!',
          'error'
        );
      });

    return true;
  };
};