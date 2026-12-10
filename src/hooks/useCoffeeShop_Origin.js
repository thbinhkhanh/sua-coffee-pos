
import { useEffect, useMemo, useRef, useState } from 'react';

import {
  ICON_BANK,
  ALL_PRODUCT_ICONS,
  TOPPINGS,
} from '../data/initialData';

import { makeId, todayVN } from '../utils/formatters';

import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  serverTimestamp,
  writeBatch,
  deleteDoc,
} from 'firebase/firestore';

import { db } from '../firebase';

const makeShiftId = () => {
  const now = new Date();

  const pad = (n) => String(n).padStart(2, '0');

  const date =
    `${pad(now.getDate())}${pad(now.getMonth() + 1)}${now.getFullYear()}`;

  const time =
    `${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;

  return `CA-${date}-${time}`;
};

export default function useCoffeeShop(username) {
  const [activeTab, setActiveTab] = useState('pos');

  // ==========================================
  // THÔNG BÁO
  // ==========================================
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });

    if (toastTimer.current) {
      window.clearTimeout(toastTimer.current);
    }

    toastTimer.current = window.setTimeout(() => {
      setToast(null);
    }, 3200);
  };

  useEffect(() => {
    return () => {
      if (toastTimer.current) {
        window.clearTimeout(toastTimer.current);
      }
    };
  }, []);

  // ==========================================
  // DỮ LIỆU SẢN PHẨM
  // ==========================================
  const [menu, setMenu] = useState([]);
  const [menuLoading, setMenuLoading] = useState(true);
  const [menuReady, setMenuReady] = useState(false);

  const [savedCategories, setSavedCategories] = useState([]);

  // ==========================================
  // NGUYÊN LIỆU VÀ NHÀ CUNG CẤP
  // ==========================================
  const [ingredients, setIngredients] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [inventoryLoading, setInventoryLoading] = useState(true);

  // ==========================================
  // DỮ LIỆU GIAO DỊCH
  // ==========================================
  //const [orders, setOrders] = useState(INITIAL_ORDERS);
  const [orders, setOrders] = useState([]);
  const [customerReturns, setCustomerReturns] = useState([]);

  const [purchaseOrders, setPurchaseOrders] = useState([]);
  const [supplierReturns, setSupplierReturns] = useState([]);
  const [supplierPayments, setSupplierPayments] = useState([]);

  // ==========================================
  // GIỎ HÀNG
  // ==========================================
  const [cart, setCart] = useState([]);
  const [discount, setDiscount] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState('Tất cả');
  const [searchTerm, setSearchTerm] = useState('');

  // ==========================================
  // TÙY CHỈNH SẢN PHẨM
  // ==========================================
  const [customizingProduct, setCustomizingProduct] = useState(null);

  // ==========================================
  // KÍCH CỠ VÀ TOPPING - FIRESTORE
  // ==========================================
  const [sizes, setSizes] = useState([]);
  const [toppings, setToppings] = useState([]);
  const [optionsLoading, setOptionsLoading] = useState(true);

  const [customSize, setCustomSize] = useState('S');
  const [customSugar, setCustomSugar] = useState('100%');
  const [customIce, setCustomIce] = useState('100%');
  const [customToppings, setCustomToppings] = useState([]);
  const [customNote, setCustomNote] = useState('');

  // ==========================================
  // THANH TOÁN ĐƠN HÀNG
  // ==========================================
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [payMethod, setPayMethod] = useState('cash');
  const [cashGiven, setCashGiven] = useState('');
  const [mixedCash, setMixedCash] = useState('');

  // ==========================================
  // HOÀN TIỀN KHÁCH HÀNG
  // ==========================================
  const [returningOrder, setReturningOrder] = useState(null);
  const [returnQuantities, setReturnQuantities] = useState({});
  const [returnMethod, setReturnMethod] = useState('cash');
  const [returnReason, setReturnReason] = useState(
    'Làm sai món / Nhầm công thức'
  );

  // ==========================================
  // PHIẾU NHẬP HÀNG
  // ==========================================
  const [isNewPOOpen, setIsNewPOOpen] = useState(false);
  const [newPOSupplier, setNewPOSupplier] = useState('');

  const [newPOItems, setNewPOItems] = useState([
    { ingredientId: '', qty: 1, unitPrice: 0 },
  ]);

  const [newPONote, setNewPONote] = useState('');
  const [newPOPayNow, setNewPOPayNow] = useState(0);
  const [newPOPayMethod, setNewPOPayMethod] = useState('bank_transfer');
  const [newPOFromShiftCash, setNewPOFromShiftCash] = useState(false);

  // ==========================================
  // TRẢ HÀNG NHÀ CUNG CẤP
  // ==========================================
  const [returningPO, setReturningPO] = useState(null);
  const [poReturnQtys, setPoReturnQtys] = useState({});
  const [poReturnReason, setPoReturnReason] = useState(
    'Hàng lỗi / bao bì hư hỏng'
  );

  // ==========================================
  // THANH TOÁN NHÀ CUNG CẤP
  // ==========================================
  const [payingSupplierId, setPayingSupplierId] = useState(null);
  const [paySupplierAmount, setPaySupplierAmount] = useState('');
  const [paySupplierMethod, setPaySupplierMethod] = useState('bank_transfer');
  const [paySupplierFromShift, setPaySupplierFromShift] = useState(false);
  const [paySupplierNote, setPaySupplierNote] = useState(
    'Thanh toán công nợ nhập hàng'
  );

  // ==========================================
  // CHỐT CA
  // ==========================================
  const [openingCash, setOpeningCashState] = useState(1000000);
  const [actualCashCounted, setActualCashCounted] = useState('');
  const [shiftClosed, setShiftClosed] = useState(true);

  const [currentShift, setCurrentShift] = useState(null);
  const [shiftId, setShiftId] = useState(null);
  const [shiftHistory, setShiftHistory] = useState([]);
  const [shiftLoading, setShiftLoading] = useState(true);
  const [newShiftOpeningCash, setNewShiftOpeningCash] = useState(0);

  // ==========================================
  // ĐIỀU CHỈNH TỒN KHO
  // ==========================================
  const [stockAdjustments, setStockAdjustments] = useState([]);

  // ==========================================
  // HÀM FIRESTORE DÙNG CHUNG
  // ==========================================
  const userCollection = (name) => {
    if (!username) {
      throw new Error('Chưa xác định tài khoản người dùng.');
    }

    return collection(db, 'USERS', username, name);
  };

  const saveRecord = async (collectionName, item) => {
    if (!username || !item?.id) {
      throw new Error('Thiếu tài khoản hoặc mã dữ liệu.');
    }

    await setDoc(
      doc(
        db,
        'USERS',
        username,
        collectionName,
        String(item.id)
      ),
      {
        ...item,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  };

  // =========================
  // XÓA HÓA ĐƠN VÀ PHIẾU HOÀN TIỀN LIÊN QUAN
  // =========================
  // =========================
  // XÓA HÓA ĐƠN
  // Cập nhật giao diện trước, Firestore sau
  // =========================
  const handleDeleteOrder = async (order) => {
    if (!username) {
      showToast('Không xác định được tài khoản!', 'error');
      throw new Error('Không xác định được tài khoản');
    }

    if (!order?.id) {
      showToast('Không tìm thấy hóa đơn cần xóa!', 'error');
      throw new Error('Thiếu mã hóa đơn');
    }

    const orderId = String(order.id);

    // Lưu lại dữ liệu để khôi phục nếu Firestore thất bại
    const deletedOrder = orders.find(
      o => String(o.id) === orderId
    ) || order;

    const relatedReturns = customerReturns.filter(
      r => String(r.orderId) === orderId
    );

    try {
      // 1. CẬP NHẬT GIAO DIỆN NGAY
      setOrders(prev =>
        prev.filter(o => String(o.id) !== orderId)
      );

      setCustomerReturns(prev =>
        prev.filter(r => String(r.orderId) !== orderId)
      );

      // 2. XÓA FIRESTORE SAU
      const batch = writeBatch(db);

      batch.delete(
        doc(db, 'USERS', username, 'DONHANG', orderId)
      );

      relatedReturns.forEach(r => {
        batch.delete(
          doc(
            db,
            'USERS',
            username,
            'TRAHANG_KHACH',
            String(r.id)
          )
        );
      });

      await batch.commit();

      showToast(`Đã xóa hóa đơn ${orderId}`, 'success');

    } catch (error) {
      console.error('Lỗi xóa hóa đơn:', error);

      // 3. FIRESTORE LỖI: KHÔI PHỤC GIAO DIỆN
      setOrders(prev => {
        const exists = prev.some(
          o => String(o.id) === orderId
        );

        return exists ? prev : [deletedOrder, ...prev];
      });

      setCustomerReturns(prev => {
        const existingIds = new Set(
          prev.map(r => String(r.id))
        );

        const restoreReturns = relatedReturns.filter(
          r => !existingIds.has(String(r.id))
        );

        return [...prev, ...restoreReturns];
      });

      showToast(
        'Xóa Firestore thất bại! Dữ liệu đã được khôi phục.',
        'error'
      );

      throw error;
    }
  };

  const loadCollection = async (collectionName) => {
    const snapshot = await getDocs(userCollection(collectionName));

    return snapshot.docs.map((item) => ({
      ...item.data(),
      id: item.id,
    }));
  };

  // ==========================================
  // TẢI HÓA ĐƠN VÀ PHIẾU HOÀN TIỀN
  // ==========================================
  useEffect(() => {
    let cancelled = false;

    const loadTransactions = async () => {
      if (!username) {
        setOrders([]);
        setCustomerReturns([]);
        return;
      }

      try {
        const [orderData, returnData] = await Promise.all([
          loadCollection('DONHANG'),
          loadCollection('TRAHANG_KHACH'),
        ]);

        if (!cancelled) {
          setOrders(
            orderData.sort((a, b) =>
              String(b.id).localeCompare(String(a.id))
            )
          );

          setCustomerReturns(
            returnData.sort((a, b) =>
              String(b.id).localeCompare(String(a.id))
            )
          );
        }
      } catch (error) {
        console.error('Lỗi tải hóa đơn và phiếu hoàn tiền:', error);

        if (!cancelled) {
          setOrders([]);
          setCustomerReturns([]);
          showToast('Không tải được lịch sử giao dịch!', 'error');
        }
      }
    };

    loadTransactions();

    return () => {
      cancelled = true;
    };
  }, [username]);

  // ==========================================
  // TẢI SIZE VÀ TOPPING TỪ FIRESTORE
  // ==========================================
  useEffect(() => {
    let cancelled = false;

    const loadOptions = async () => {
      setOptionsLoading(true);

      if (!username) {
        setSizes([]);
        setToppings([]);
        setOptionsLoading(false);
        return;
      }

      // Tránh hiển thị dữ liệu của tài khoản trước
      // khi chuyển sang tài khoản khác.
      setSizes([]);
      setToppings([]);

      try {
        const [sizeData, toppingData] = await Promise.all([
          loadCollection('KICHTHUOC'),
          loadCollection('TOPPING'),
        ]);

        if (!cancelled) {
          setSizes(
            sizeData
              .filter(item => item.active !== false)
              .sort((a, b) => {
                const order = { S: 1, M: 2, L: 3 };
                return (order[a.id] || 99) - (order[b.id] || 99);
              })
          );

          setToppings(
            toppingData.filter(item => item.active !== false)
          );
        }
      } catch (error) {
        console.error('Lỗi tải Size và Topping:', error);

        if (!cancelled) {
          setSizes([]);
          setToppings([]);
          showToast('Không tải được Size và Topping từ Firestore!', 'error');
        }
      } finally {
        if (!cancelled) {
          setOptionsLoading(false);
        }
      }
    };

    loadOptions();

    return () => {
      cancelled = true;
    };
  }, [username]);

  // ==========================================
  // CẬP NHẬT SIZE
  // ==========================================
  const handleUpdateSize = async (sizeId, changes) => {
    try {
      const oldItem = sizes.find(item => item.id === sizeId);

      if (!oldItem) {
        showToast('Không tìm thấy kích cỡ!', 'error');
        return null;
      }

      const updated = {
        ...oldItem,
        ...changes,
        id: sizeId,
        label: String(changes.label ?? oldItem.label ?? '').trim(),
        extraPrice: Math.max(
          0,
          Number(changes.extraPrice ?? oldItem.extraPrice) || 0
        ),
      };

      if (!username) {
        showToast('Vui lòng đăng nhập!', 'error');
        return null;
      }

      await saveRecord('KICHTHUOC', updated);

      setSizes(prev =>
        prev.map(item =>
          item.id === sizeId ? updated : item
        )
      );

      showToast('Đã cập nhật giá kích cỡ!');
      return updated;
    } catch (error) {
      console.error('Lỗi cập nhật Size:', error);
      showToast('Cập nhật giá Size thất bại!', 'error');
      return null;
    }
  };

  // ==========================================
  // CẬP NHẬT TOPPING
  // ==========================================
  const handleUpdateTopping = async (toppingId, changes) => {
  const id = String(toppingId);

  // Đường dẫn tài liệu topping của tài khoản hiện tại
  const toppingRef = doc(
    db,
    'USERS',
    username,
    'TOPPING',
    id
  );

  // Đọc dữ liệu hiện có từ Firestore
  const toppingSnap = await getDoc(toppingRef);

  let currentTopping;

  if (toppingSnap.exists()) {
    // Đã có tài liệu: lấy dữ liệu Firestore
    currentTopping = {
      id: toppingSnap.id,
      ...toppingSnap.data(),
    };
  } else {
    // Chưa có tài liệu: lấy dữ liệu ban đầu để tạo mới
    currentTopping = TOPPINGS.find(
      t => String(t.id) === id
    );
  }

  if (!currentTopping) {
    throw new Error(`Không tìm thấy topping có ID: ${id}`);
  }

  const updatedTopping = {
    ...currentTopping,
    ...changes,
    id,
  };

  // Ghi hoặc cập nhật tài liệu Firestore
  await setDoc(
    toppingRef,
    {
      ...updatedTopping,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );

  // Cập nhật state sau khi Firestore lưu thành công
  setToppings(prev => {
    const exists = prev.some(
      t => String(t.id) === id
    );

    if (exists) {
      return prev.map(t =>
        String(t.id) === id
          ? updatedTopping
          : t
      );
    }

    return [...prev, updatedTopping];
  });

  return updatedTopping;
};

  // ==========================================
  // 1. NGÂN HÀNG BIỂU TƯỢNG
  // ==========================================

  // Lấy toàn bộ ngân hàng biểu tượng theo nhóm.
  const getProductIcons = () => ICON_BANK;

  // Lấy danh sách biểu tượng phẳng.
  const getAllProductIcons = () => ALL_PRODUCT_ICONS;

  // Tìm biểu tượng theo tên nhóm hoặc ký tự biểu tượng.
  const searchProductIcons = (keyword = '') => {
    const search = String(keyword).trim().toLowerCase();

    if (!search) {
      return ICON_BANK;
    }

    return ICON_BANK
      .map((group) => {
        const groupMatches = group.label
          .toLowerCase()
          .includes(search);

        const icons = groupMatches
          ? group.icons
          : group.icons.filter((icon) => icon.includes(search));

        return {
          ...group,
          icons,
        };
      })
      .filter((group) => group.icons.length > 0);
  };

  // Kiểm tra biểu tượng có nằm trong ngân hàng hay không.
  const isValidProductIcon = (icon) => {
    return ALL_PRODUCT_ICONS.includes(icon);
  };

  
  // ==========================================
  // CHUẨN HÓA TÊN NHÓM
  // ==========================================
  const normalizeCategoryName = (value) =>
    String(value || '')
      .trim()
      .replace(/\s+/g, ' ')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/gi, 'd')
      .toLowerCase();

  // ==========================================
  // ĐỔI TÊN NHÓM: CẬP NHẬT TẤT CẢ SẢN PHẨM
  // ==========================================
  const handleUpdateCategory = async (oldName, newName) => {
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
      (item) =>
        normalizeCategoryName(item.category) === newKey
    );

    if (existed) {
      showToast('Tên nhóm mới đã tồn tại!', 'error');
      return false;
    }

    const relatedProducts = menu.filter(
      (item) =>
        normalizeCategoryName(item.category) === oldKey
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

  // ==========================================
  // XÓA NHÓM: XÓA TẤT CẢ SẢN PHẨM THUỘC NHÓM
  // ==========================================
  const handleDeleteCategory = (value) => {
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

  // Tìm tài liệu nhóm trong DANHMUC.
  const relatedCategories = savedCategories.filter(
    (item) =>
      normalizeCategoryName(item.name) === categoryKey ||
      String(item.id || '') === categoryName
  );

  // Tìm toàn bộ sản phẩm thuộc nhóm.
  const relatedProducts = menu.filter(
    (item) =>
      normalizeCategoryName(item.category) === categoryKey
  );

  // Không tìm thấy cả nhóm lẫn sản phẩm.
  if (!relatedCategories.length && !relatedProducts.length) {
    showToast('Không tìm thấy nhóm thực đơn cần xóa!', 'error');
    return false;
  }

  // Lưu dữ liệu cũ để khôi phục nếu Firestore xảy ra lỗi.
  const previousCategories = relatedCategories;
  const previousProducts = relatedProducts;
  const previousSelectedCategory = selectedCategory;
  const previousCustomizingProduct = customizingProduct;

  // Cập nhật giao diện ngay lập tức.
  setSavedCategories((prev) =>
    prev.filter(
      (item) =>
        normalizeCategoryName(item.name) !== categoryKey &&
        String(item.id || '') !== categoryName
    )
  );

  setMenu((prev) =>
    prev.filter(
      (item) =>
        normalizeCategoryName(item.category) !== categoryKey
    )
  );

  setSelectedCategory((prev) =>
    normalizeCategoryName(prev) === categoryKey
      ? 'Tất cả'
      : prev
  );

  setCustomizingProduct((prev) =>
    prev &&
    normalizeCategoryName(prev.category) === categoryKey
      ? null
      : prev
  );

  // Xóa dữ liệu Firestore ở nền.
  const deleteTasks = [
    ...relatedProducts.map((product) =>
      deleteDoc(
        doc(
          db,
          'USERS',
          username,
          'SANPHAM',
          String(product.id)
        )
      )
    ),

    ...relatedCategories.map((category) =>
      deleteDoc(
        doc(
          db,
          'USERS',
          username,
          'DANHMUC',
          String(category.id)
        )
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

      // Khôi phục nhóm nếu xóa Firestore thất bại.
      setSavedCategories((prev) => {
        const existingIds = new Set(
          prev.map((item) => String(item.id))
        );

        return [
          ...prev,
          ...previousCategories.filter(
            (item) => !existingIds.has(String(item.id))
          ),
        ];
      });

      // Khôi phục sản phẩm.
      setMenu((prev) => {
        const existingIds = new Set(
          prev.map((item) => String(item.id))
        );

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

  // ==========================================
  // 2. TẢI SẢN PHẨM TỪ FIRESTORE
  // ==========================================
  useEffect(() => {
    let cancelled = false;

    const loadMenu = async () => {
      setMenuReady(false);
      setMenuLoading(true);

      // Chưa đăng nhập: không sử dụng dữ liệu mẫu.
      if (!username) {
        setMenu([]);
        setMenuLoading(false);
        setMenuReady(true);
        return;
      }

      try {
        const [products, categories] = await Promise.all([
          loadCollection('SANPHAM'),
          loadCollection('DANHMUC'),
        ]);

        if (!cancelled) {
          setMenu(products || []);
          setSavedCategories(
            (categories || []).filter(item => item.active !== false)
          );
          setMenuReady(true);
        }
      } catch (error) {
        console.error('Lỗi tải sản phẩm từ Firestore:', error);

        if (!cancelled) {
          setMenu([]);
          showToast(
            'Không tải được danh sách sản phẩm từ Firestore!',
            'error'
          );
        }
      } finally {
        if (!cancelled) {
          setMenuLoading(false);
        }
      }
    };

    loadMenu();

    return () => {
      cancelled = true;
    };
  }, [username]);

  // ==========================================
  // TẢI CA HIỆN TẠI VÀ LỊCH SỬ CHỐT CA
  // ==========================================
  useEffect(() => {
    let cancelled = false;

    const loadShiftData = async () => {
      setShiftLoading(true);

      if (!username) {
        setCurrentShift(null);
        setShiftId(null);
        setShiftHistory([]);
        setOpeningCashState(1000000);
        setActualCashCounted('');
        setShiftClosed(true);
        setShiftLoading(false);
        return;
      }

      try {
        const currentRef = doc(
          db,
          'USERS',
          username,
          'CA_LAM_VIEC',
          'current'
        );

        const [currentSnap, history] = await Promise.all([
          getDoc(currentRef),
          loadCollection('LICHSU_CHOTCA'),
        ]);

        let current;

        if (currentSnap.exists()) {
          current = currentSnap.data();
        } else {
          const now = new Date();

          current = {
            id: makeId('CA'),
            openingCash: 1000000,
            actualCashCounted: '',
            status: 'open',
            startedAt: now.toISOString(),
            includeLegacy: true,
          };

          await setDoc(currentRef, {
            ...current,
            updatedAt: serverTimestamp(),
          });
        }

        if (cancelled) return;

        setCurrentShift(current);
        setShiftId(current.id);
        setOpeningCashState(Number(current.openingCash) || 0);

        setActualCashCounted(
          current.actualCashCounted === ''
            ? ''
            : String(current.actualCashCounted ?? '')
        );

        setShiftClosed(current.status === 'closed');

        setShiftHistory(
          history.sort((a, b) =>
            String(b.closedAt || '').localeCompare(
              String(a.closedAt || '')
            )
          )
        );
      } catch (error) {
        console.error('Lỗi tải dữ liệu ca:', error);

        if (!cancelled) {
          setShiftClosed(true);
          showToast('Không tải được dữ liệu ca làm việc!', 'error');
        }
      } finally {
        if (!cancelled) {
          setShiftLoading(false);
        }
      }
    };

    loadShiftData();

    return () => {
      cancelled = true;
    };
  }, [username]);


  // ==========================================
  // 3. TẢI NGUYÊN LIỆU VÀ NHÀ CUNG CẤP
  // ==========================================
  
  // ==========================================
  // 3. TẢI NGUYÊN LIỆU VÀ NHÀ CUNG CẤP
  // KHÔNG SỬ DỤNG DỮ LIỆU MẪU
  // ==========================================
  useEffect(() => {
    let cancelled = false;

    const loadInventoryData = async () => {
      setInventoryLoading(true);

      // Chưa có tài khoản: tất cả dữ liệu đều rỗng.
      if (!username) {
        setIngredients([]);
        setSuppliers([]);
        setPurchaseOrders([]);
        setSupplierReturns([]);
        setSupplierPayments([]);
        setInventoryLoading(false);
        return;
      }

      try {
        const [
          ingredientData,
          supplierData,
          poData,
          returnData,
          paymentData,
        ] = await Promise.all([
          loadCollection('NGUYENLIEU'),
          loadCollection('NHACUNGCAP'),
          loadCollection('PHIEUNHAP'),
          loadCollection('TRAHANG_NCC'),
          loadCollection('THANHTOAN_NCC'),
        ]);

        if (!cancelled) {
          setIngredients(ingredientData);
          setSuppliers(supplierData);
          setPurchaseOrders(poData);
          setSupplierReturns(returnData);
          setSupplierPayments(paymentData);
        }
      } catch (error) {
        console.error('Lỗi tải dữ liệu kho:', error);

        if (!cancelled) {
          setIngredients([]);
          setSuppliers([]);
          setPurchaseOrders([]);
          setSupplierReturns([]);
          setSupplierPayments([]);

          showToast(
            'Không tải được dữ liệu kho hàng từ Firestore!',
            'error'
          );
        }
      } finally {
        if (!cancelled) {
          setInventoryLoading(false);
        }
      }
    };

    loadInventoryData();

    return () => {
      cancelled = true;
    };
  }, [username]);


  // ==========================================
  // 4. DANH MỤC VÀ LỌC SẢN PHẨM
  // ==========================================
  const categories = useMemo(() => {
    // Lấy nhóm từ DANHMUC
    const savedNames = (savedCategories || [])
      .filter((item) => item && item.active !== false)
      .map((item) =>
        typeof item === 'string' ? item : item.name
      )
      .filter(Boolean);

    // Giữ lại nhóm từ sản phẩm cũ
    const productNames = menu
      .filter((item) => item.active !== false)
      .map((item) => item.category)
      .filter(Boolean);

    // Gộp và loại bỏ nhóm trùng tên
    const unique = new Map();

    [...savedNames, ...productNames].forEach((name) => {
      const key = normalizeCategoryName(name);

      if (key && !unique.has(key)) {
        unique.set(key, name);
      }
    });

    return ['Tất cả', ...unique.values()];
  }, [savedCategories, menu]);

  const filteredMenu = useMemo(
    () =>
      menu.filter(
        (item) =>
          item.active !== false &&
          (selectedCategory === 'Tất cả' ||
            item.category === selectedCategory) &&
          (item.name || '')
            .toLowerCase()
            .includes(searchTerm.toLowerCase())
      ),
    [menu, selectedCategory, searchTerm]
  );

  // Danh sách sản phẩm gồm cả sản phẩm đang ẩn.
  const inactiveProducts = useMemo(
    () => menu.filter((item) => item.active === false),
    [menu]
  );

  // ==========================================
  // 5. QUẢN LÝ SẢN PHẨM
  // ==========================================
  
  const handleAddCategory = async (value) => {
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
        item =>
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

      setSavedCategories(prev => [...prev, newCategory]);
      setSelectedCategory(category);

      return true;
    } catch (error) {
      console.error('Lỗi thêm nhóm thực đơn:', error);
      showToast('Không thể thêm nhóm thực đơn!', 'error');
      return false;
    }
  };

  // THÊM SẢN PHẨM
  const handleAddProduct = async (product) => {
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
      prev.filter(
        (p) => String(p.id) !== String(item.id)
      )
    );

    showToast(
      'Không thể lưu sản phẩm! Đã khôi phục dữ liệu.',
      'error'
    );

    return null;
  }
};

  // CẬP NHẬT SẢN PHẨM
  const handleUpdateProduct = async (productId, changes) => {
    try {
      const oldProduct = menu.find(
        (item) => item.id === productId
      );

      if (!oldProduct) {
        showToast('Không tìm thấy sản phẩm!', 'error');
        return null;
      }

      const updated = {
        ...oldProduct,
        ...changes,
        id: productId,
        name: String(
          changes.name ?? oldProduct.name
        ).trim(),
        category: String(
          changes.category ?? oldProduct.category ?? 'Khác'
        ).trim(),
        basePrice: Math.max(
          0,
          Number(
            changes.basePrice ?? oldProduct.basePrice
          ) || 0
        ),
        image: changes.image ?? oldProduct.image ?? '☕',
        updatedAt: serverTimestamp(),
      };

      if (!updated.name) {
        showToast('Tên sản phẩm không được để trống!', 'error');
        return null;
      }

      if (username) {
        await saveRecord('SANPHAM', updated);
      }

      setMenu((prev) =>
        prev.map((item) =>
          item.id === productId ? updated : item
        )
      );

      // Nếu đang mở tùy chỉnh sản phẩm vừa sửa, cập nhật dữ liệu.
      setCustomizingProduct((prev) =>
        prev?.id === productId ? updated : prev
      );

      showToast('Đã cập nhật sản phẩm!');
      return updated;
    } catch (error) {
      console.error('Lỗi cập nhật sản phẩm:', error);
      showToast('Cập nhật sản phẩm thất bại!', 'error');
      return null;
    }
  };

  // ==========================================
  // XÓA VĨNH VIỄN SẢN PHẨM
  // ==========================================
  const handleDeleteProduct = async (productId) => {
    if (!username) {
      showToast('Không xác định được tài khoản!', 'error');
      return false;
    }

    const id = String(productId);

    const deletedProduct = menu.find(
      (item) => String(item.id) === id
    );

    if (!deletedProduct) {
      showToast('Không tìm thấy sản phẩm cần xóa!', 'error');
      return false;
    }

    try {
      // XÓA TRỰC TIẾP TÀI LIỆU TRÊN FIRESTORE
      await deleteDoc(
        doc(db, 'USERS', username, 'SANPHAM', id)
      );

      // Chỉ cập nhật giao diện sau khi Firestore xóa thành công.
      setMenu((prev) =>
        prev.filter((item) => String(item.id) !== id)
      );

      // Nếu sản phẩm đang được tùy chỉnh thì đóng tùy chỉnh.
      setCustomizingProduct((prev) =>
        String(prev?.id) === id ? null : prev
      );

      showToast(`Đã xóa vĩnh viễn sản phẩm "${deletedProduct.name}"!`);

      return true;
    } catch (error) {
      console.error('Lỗi xóa sản phẩm khỏi Firestore:', error);

      showToast('Không thể xóa sản phẩm! Vui lòng thử lại.', 'error');

      return false;
    }
  };

  // KHÔI PHỤC SẢN PHẨM ĐÃ ẨN.
  const handleRestoreProduct = async (productId) => {
    return handleUpdateProduct(productId, {
      active: true,
    });
  };

  // THAY ĐỔI BIỂU TƯỢNG SẢN PHẨM.
  const handleChangeProductIcon = async (productId, icon) => {
    if (!icon) {
      showToast('Vui lòng chọn biểu tượng!', 'error');
      return null;
    }

    return handleUpdateProduct(productId, {
      image: icon,
    });
  };

  // ==========================================
  // 6. QUẢN LÝ NGUYÊN LIỆU
  // ==========================================
  const handleAddIngredient = async (ingredient) => {
    try {
      const item = {
        ...ingredient,
        id: ingredient.id || makeId('NL'),
        name: String(ingredient.name || '').trim(),
        unit: ingredient.unit || 'kg',
        defaultPrice: Math.max(
          0,
          Number(ingredient.defaultPrice) || 0
        ),
        active: true,
        createdAt: serverTimestamp(),
      };

      if (!item.name) {
        return showToast('Vui lòng nhập tên nguyên liệu!', 'error');
      }

      if (username) {
        await saveRecord('NGUYENLIEU', item);
      }

      setIngredients((prev) => [...prev, item]);
      showToast('Đã thêm nguyên liệu!');
      return item;
    } catch (error) {
      console.error('Lỗi thêm nguyên liệu:', error);
      showToast('Không thể thêm nguyên liệu!', 'error');
      return null;
    }
  };

  const handleUpdateIngredient = async (ingredientId, changes) => {
    try {
      const oldItem = ingredients.find(
        (item) => item.id === ingredientId
      );

      if (!oldItem) {
        return showToast('Không tìm thấy nguyên liệu!', 'error');
      }

      const updated = {
        ...oldItem,
        ...changes,
        id: ingredientId,
        name: String(
          changes.name ?? oldItem.name
        ).trim(),
        defaultPrice: Math.max(
          0,
          Number(
            changes.defaultPrice ?? oldItem.defaultPrice
          ) || 0
        ),
      };

      if (!updated.name) {
        return showToast('Tên nguyên liệu không được để trống!', 'error');
      }

      if (username) {
        await saveRecord('NGUYENLIEU', updated);
      }

      setIngredients((prev) =>
        prev.map((item) =>
          item.id === ingredientId ? updated : item
        )
      );

      showToast('Đã cập nhật nguyên liệu!');
      return updated;
    } catch (error) {
      console.error('Lỗi cập nhật nguyên liệu:', error);
      showToast('Cập nhật nguyên liệu thất bại!', 'error');
      return null;
    }
  };

  // ==========================================
  // XÓA NGUYÊN LIỆU - CẬP NHẬT GIAO DIỆN NGAY
  // FIRESTORE XÓA NỀN
  // ==========================================
  const handleDeleteIngredient = async (ingredientId) => {
    if (!username) {
      showToast('Không xác định được tài khoản!', 'error');
      return false;
    }

    const id = String(ingredientId);

    const deletedItem = ingredients.find(
      (item) => String(item.id) === id
    );

    if (!deletedItem) {
      showToast('Không tìm thấy nguyên liệu cần xóa!', 'error');
      return false;
    }

    // Cập nhật giao diện ngay lập tức.
    setIngredients((prev) =>
      prev.filter((item) => String(item.id) !== id)
    );

    showToast(`Đã xóa nguyên liệu "${deletedItem.name}"!`);

    // Xóa Firestore ở nền, không chờ giao diện.
    try {
      await deleteDoc(
        doc(db, 'USERS', username, 'NGUYENLIEU', id)
      );

      return true;
    } catch (error) {
      console.error('Lỗi xóa nguyên liệu:', error);

      // Khôi phục dữ liệu nếu xóa Firestore thất bại.
      setIngredients((prev) => {
        const exists = prev.some(
          (item) => String(item.id) === id
        );

        return exists ? prev : [...prev, deletedItem];
      });

      showToast(
        'Xóa nguyên liệu thất bại! Dữ liệu đã được khôi phục.',
        'error'
      );

      return false;
    }
  };


  // ==========================================
  // XÓA NHÀ CUNG CẤP - CẬP NHẬT GIAO DIỆN NGAY
  // FIRESTORE XÓA NỀN
  // ==========================================
  const handleDeleteSupplier = async (supplierId) => {
    if (!username) {
      showToast('Không xác định được tài khoản!', 'error');
      return false;
    }

    const id = String(supplierId);

    const deletedItem = suppliers.find(
      (item) => String(item.id) === id
    );

    if (!deletedItem) {
      showToast('Không tìm thấy nhà cung cấp cần xóa!', 'error');
      return false;
    }

    // Cập nhật giao diện ngay lập tức.
    setSuppliers((prev) =>
      prev.filter((item) => String(item.id) !== id)
    );

    showToast(`Đã xóa nhà cung cấp "${deletedItem.name}"!`);

    // Xóa Firestore ở nền.
    try {
      await deleteDoc(
        doc(db, 'USERS', username, 'NHACUNGCAP', id)
      );

      return true;
    } catch (error) {
      console.error('Lỗi xóa nhà cung cấp:', error);

      // Khôi phục dữ liệu nếu xóa Firestore thất bại.
      setSuppliers((prev) => {
        const exists = prev.some(
          (item) => String(item.id) === id
        );

        return exists ? prev : [...prev, deletedItem];
      });

      showToast(
        'Xóa nhà cung cấp thất bại! Dữ liệu đã được khôi phục.',
        'error'
      );

      return false;
    }
  };

  // ==========================================
  // 7. QUẢN LÝ NHÀ CUNG CẤP
  // ==========================================
  const handleAddSupplier = async (supplier) => {
    try {
      const item = {
        ...supplier,
        id: supplier.id || makeId('NCC'),
        name: String(supplier.name || '').trim(),
        active: true,
        createdAt: serverTimestamp(),
      };

      if (!item.name) {
        return showToast('Vui lòng nhập tên nhà cung cấp!', 'error');
      }

      if (username) {
        await saveRecord('NHACUNGCAP', item);
      }

      setSuppliers((prev) => [...prev, item]);
      showToast('Đã thêm nhà cung cấp!');
      return item;
    } catch (error) {
      console.error('Lỗi thêm nhà cung cấp:', error);
      showToast('Không thể thêm nhà cung cấp!', 'error');
      return null;
    }
  };

  const handleUpdateSupplier = async (supplierId, changes) => {
    try {
      const oldItem = suppliers.find(
        (item) => item.id === supplierId
      );

      if (!oldItem) {
        return showToast('Không tìm thấy nhà cung cấp!', 'error');
      }

      const updated = {
        ...oldItem,
        ...changes,
        id: supplierId,
        name: String(
          changes.name ?? oldItem.name
        ).trim(),
      };

      if (!updated.name) {
        return showToast('Tên nhà cung cấp không được để trống!', 'error');
      }

      if (username) {
        await saveRecord('NHACUNGCAP', updated);
      }

      setSuppliers((prev) =>
        prev.map((item) =>
          item.id === supplierId ? updated : item
        )
      );

      showToast('Đã cập nhật nhà cung cấp!');
      return updated;
    } catch (error) {
      console.error('Lỗi cập nhật nhà cung cấp:', error);
      showToast('Cập nhật nhà cung cấp thất bại!', 'error');
      return null;
    }
  };

  // ==========================================
  // 8. TÍNH TỒN KHO
  // Tồn = Tổng nhập - Tổng trả nhà cung cấp
  // ==========================================
  const stock = useMemo(() => {
    return ingredients.map((ingredient) => {
      let imported = 0;
      let returned = 0;

      purchaseOrders.forEach((po) => {
        po.items?.forEach((item) => {
          const matches =
            item.ingredientId === ingredient.id ||
            (!item.ingredientId &&
              item.name === ingredient.name);

          if (matches) {
            imported += Number(item.qty) || 0;
          }
        });
      });

      supplierReturns.forEach((ret) => {
        const po = purchaseOrders.find(
          (item) => item.id === ret.poId
        );

        po?.items?.forEach((item) => {
          const matches =
            item.ingredientId === ingredient.id ||
            (!item.ingredientId &&
              item.name === ingredient.name);

          if (matches) {
            returned += Math.min(
              Number(item.returnedQty) || 0,
              Number(item.qty) || 0
            );
          }
        });
      });

      return {
        ...ingredient,
        imported,
        returned,
        quantity: Math.max(0, imported - returned),
        stockValue:
          Math.max(0, imported - returned) *
          (Number(ingredient.defaultPrice) || 0),
      };
    });
  }, [ingredients, purchaseOrders, supplierReturns]);

  // ==========================================
  // 9. GIÁ TRỊ GIỎ HÀNG
  // ==========================================
  const cartSubtotal = useMemo(
    () =>
      cart.reduce(
        (sum, item) => sum + item.unitPrice * item.qty,
        0
      ),
    [cart]
  );

  const cartTotal = Math.max(
    0,
    cartSubtotal - Number(discount || 0)
  );

  // ==========================================
  // 10. THỐNG KÊ DOANH THU
  // ==========================================
  const metrics = useMemo(() => {
    let grossSales = 0;
    let totalDiscount = 0;
    let cashSales = 0;
    let transferSales = 0;

    orders.forEach((ord) => {
      if (ord.status !== 'paid') return;

      grossSales += ord.items.reduce(
        (sum, item) =>
          sum + item.unitPrice * item.qty,
        0
      );

      totalDiscount += ord.discount || 0;

      (ord.payments || []).forEach((payment) => {
        if (payment.method === 'cash') {
          cashSales += payment.amount;
        }

        if (
          payment.method === 'transfer' ||
          payment.method === 'bank_transfer'
        ) {
          transferSales += payment.amount;
        }
      });
    });

    const totalCustomerRefunds = customerReturns.reduce(
      (sum, item) => sum + item.amount,
      0
    );

    const cashCustomerRefunds = customerReturns
      .filter((item) => item.method === 'cash')
      .reduce((sum, item) => sum + item.amount, 0);

    const cashPaidToSuppliersFromShift = supplierPayments
      .filter(
        (item) =>
          item.method === 'cash' && item.fromShiftCash
      )
      .reduce((sum, item) => sum + item.amount, 0);

    return {
      grossSales,
      totalDiscount,
      totalCustomerRefunds,
      netSales:
        grossSales - totalDiscount - totalCustomerRefunds,
      orderCount: orders.filter(
        (item) => item.status === 'paid'
      ).length,
      cashSales,
      transferSales,
      cashCustomerRefunds,
      cashPaidToSuppliersFromShift,
      expectedCashInDrawer:
        openingCash +
        cashSales -
        cashCustomerRefunds -
        cashPaidToSuppliersFromShift,
    };
  }, [
    orders,
    customerReturns,
    supplierPayments,
    openingCash,
  ]);

  // ==========================================
  // 11. TỔNG HỢP CÔNG NỢ NHÀ CUNG CẤP
  // ==========================================
  const supplierSummaries = useMemo(
    () =>
      suppliers.map((supplier) => {
        const purchased = purchaseOrders
          .filter(
            (po) => po.supplierId === supplier.id
          )
          .reduce(
            (sum, po) =>
              sum +
              (po.items || []).reduce(
                (total, item) =>
                  total +
                  (Number(item.qty) || 0) *
                    (Number(item.unitPrice) || 0),
                0
              ),
            0
          );

        const returned = supplierReturns
          .filter(
            (item) => item.supplierId === supplier.id
          )
          .reduce(
            (sum, item) => sum + (Number(item.amount) || 0),
            0
          );

        const paid = supplierPayments
          .filter(
            (item) => item.supplierId === supplier.id
          )
          .reduce(
            (sum, item) => sum + (Number(item.amount) || 0),
            0
          );

        return {
          ...supplier,
          totalPurchased: purchased,
          totalReturned: returned,
          totalPaid: paid,
          debtBalance: purchased - returned - paid,
        };
      }),
    [
      suppliers,
      purchaseOrders,
      supplierReturns,
      supplierPayments,
    ]
  );

  // ==========================================
  // 12. BÁO CÁO
  // ==========================================
  const reportStats = useMemo(() => {
    const map = {};

    const hours = Object.fromEntries(
      [8, 9, 10, 11, 12, 13, 14, 15, 16].map(
        (hour) => [hour, 0]
      )
    );

    orders
      .filter((order) => order.status === 'paid')
      .forEach((order) => {
        let net = -(order.discount || 0);

        order.items.forEach((item) => {
          const qty =
            item.qty - (item.returnedQty || 0);

          const revenue = qty * item.unitPrice;

          net += revenue;

          map[item.name] ||= {
            name: item.name,
            qty: 0,
            revenue: 0,
          };

          map[item.name].qty += qty;
          map[item.name].revenue += revenue;
        });

        const hour =
          hours[order.hour] === undefined
            ? 14
            : order.hour;

        hours[hour] += Math.max(0, net);
      });

    const hourlyData = Object.entries(hours).map(
      ([hour, revenue]) => ({
        hour: `${hour}h`,
        revenue,
      })
    );

    return {
      topProducts: Object.values(map).sort(
        (a, b) => b.revenue - a.revenue
      ),
      hourlyData,
      maxHourly: Math.max(
        1,
        ...hourlyData.map((item) => item.revenue)
      ),
    };
  }, [orders]);

  // ==========================================
  // 13. TÙY CHỈNH SẢN PHẨM
  // ==========================================
  const openCustomizeModal = (product) => {
    setCustomizingProduct(product);
    setCustomSize('S');
    setCustomSugar('100%');
    setCustomIce('100%');
    setCustomToppings([]);
    setCustomNote('');
  };

  const toggleTopping = (topping) => {
    setCustomToppings((prev) =>
      prev.some((item) => item.id === topping.id)
        ? prev.filter((item) => item.id !== topping.id)
        : [...prev, topping]
    );
  };

  const handleAddToCart = () => {
    if (!customizingProduct) return;

    const size = sizes.find(
    (item) => item.id === customSize
  );

    // Lưu giá tại thời điểm thêm vào giỏ.
    const unitPrice =
      Number(customizingProduct.basePrice || 0) +
      (size?.extraPrice || 0) +
      customToppings.reduce(
        (sum, item) =>
          sum + (Number(item.price) || 0),
        0
      );

    setCart((prev) => [
      ...prev,
      {
        cartId: makeId('CART'),
        productId: customizingProduct.id,
        name: customizingProduct.name,
        size: customSize,
        sugar: customSugar,
        ice: customIce,
        toppings: customToppings.map(
          (item) => item.name
        ),
        note: customNote,
        unitPrice,
        qty: 1,
      },
    ]);

    setCustomizingProduct(null);
    showToast(
      `Đã thêm ${customizingProduct.name} vào giỏ hàng`
    );
  };

  const updateCartQty = (id, delta) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.cartId === id
            ? { ...item, qty: item.qty + delta }
            : item
        )
        .filter((item) => item.qty > 0)
    );
  };

  // ==========================================
  // 14. THANH TOÁN ĐƠN HÀNG
  // ==========================================
  const handleOpenCheckout = () => {
    if (shiftLoading || shiftClosed || !shiftId) {
      showToast('Ca làm việc đã chốt hoặc chưa sẵn sàng. Vui lòng mở ca mới!', 'error');
      return;
    }

    if (!cart.length) return;

    setPayMethod('cash');
    setCashGiven(String(cartTotal));
    setMixedCash(String(Math.floor(cartTotal / 2)));
    setIsCheckoutOpen(true);
  };

  
  const handleConfirmPayment = () => {
    // Không cho thanh toán khi ca đã chốt hoặc chưa sẵn sàng
    if (shiftLoading || shiftClosed || !shiftId) {
      showToast(
        'Ca làm việc đã chốt hoặc chưa sẵn sàng. Vui lòng mở ca mới!',
        'error'
      );
      return;
    }

    if (!cart.length) {
      showToast('Chưa có sản phẩm trong đơn hàng!', 'error');
      return;
    }

    // Chuyển chuỗi tiền có dấu phân cách về số
    const parseMoney = (value) =>
      Number(String(value ?? '').replace(/\D/g, '')) || 0;

    const cashGivenValue = parseMoney(cashGiven);
    const mixedCashValue = parseMoney(mixedCash);

    let payments = [];

    if (payMethod === 'cash') {
      if (cashGivenValue < cartTotal) {
        return showToast('Tiền khách đưa chưa đủ!', 'error');
      }

      payments = [
        { method: 'cash', amount: cartTotal },
      ];
    } else if (payMethod === 'transfer') {
      payments = [
        { method: 'transfer', amount: cartTotal },
      ];
    } else {
      const cash = mixedCashValue;

      if (cash <= 0 || cash >= cartTotal) {
        return showToast(
          'Số tiền mặt kết hợp không hợp lệ!',
          'error'
        );
      }

      payments = [
        { method: 'cash', amount: cash },
        {
          method: 'transfer',
          amount: cartTotal - cash,
        },
      ];
    }

    const now = new Date();
    const pad = (value) => String(value).padStart(2, '0');

    // Mã đơn: ORD-DDMMYYYY-HHMMSS
    const dateCode =
      pad(now.getDate()) +
      pad(now.getMonth() + 1) +
      now.getFullYear();

    const timeCode =
      pad(now.getHours()) +
      pad(now.getMinutes()) +
      pad(now.getSeconds());

    const id = `ORD-${dateCode}-${timeCode}`;

    const order = {
      id,
      shiftId, // Gắn hóa đơn với ca làm việc hiện tại

      date: todayVN(),

      time: now.toLocaleTimeString('vi-VN', {
        hour: '2-digit',
        minute: '2-digit',
      }),

      hour: now.getHours(),

      items: cart.map((item) => ({
        id: makeId('ITEM'),
        productId: item.productId,
        name: item.name,
        size: item.size,
        toppings: item.toppings,
        qty: item.qty,
        unitPrice: item.unitPrice,
        returnedQty: 0,
      })),

      discount: Number(discount) || 0,
      payments,
      status: 'paid',
    };

    setOrders((prev) => [order, ...prev]);
    setCart([]);
    setDiscount(0);
    setIsCheckoutOpen(false);

    if (username) {
      saveRecord('DONHANG', order).catch((error) => {
        console.error('Lỗi lưu đơn hàng:', error);

        showToast(
          'Đơn đã thanh toán nhưng lưu Firestore thất bại!',
          'error'
        );
      });
    }

    showToast(`Thanh toán thành công đơn ${id}`);
  };


  // ==========================================
  // 15. HOÀN TIỀN KHÁCH HÀNG
  // ==========================================
  const openCustomerReturnModal = (order) => {
    setReturningOrder(order);

    setReturnQuantities(
      Object.fromEntries(
        order.items.map((item) => [item.id, 0])
      )
    );

    setReturnMethod('cash');
    setReturnReason('Làm sai món / Nhầm công thức');
  };

  
  const handleConfirmCustomerReturn = () => {
    if (!returningOrder) return;

    // Kiểm tra ca làm việc
    if (shiftLoading || shiftClosed || !shiftId) {
      showToast(
        'Ca làm việc đã chốt hoặc chưa sẵn sàng. Không thể hoàn trả!',
        'error'
      );
      return;
    }

    if (!returningOrder.items?.length) {
      return showToast('Hóa đơn không có sản phẩm để hoàn trả!', 'error');
    }

    let amount = 0;
    const returned = [];

    returningOrder.items.forEach((item) => {
      const qty = Math.min(
        Number(returnQuantities[item.id]) || 0,
        item.qty - (item.returnedQty || 0)
      );

      if (qty > 0) {
        amount += qty * item.unitPrice;
        returned.push(`${item.name} x${qty}`);
      }
    });

    if (!amount) {
      return showToast(
        'Vui lòng chọn số lượng cần hoàn trả!',
        'error'
      );
    }

    const updatedOrder = {
      ...returningOrder,
      items: returningOrder.items.map((item) => ({
        ...item,
        returnedQty:
          (item.returnedQty || 0) +
          Math.min(
            Number(returnQuantities[item.id]) || 0,
            item.qty - (item.returnedQty || 0)
          ),
      })),
    };

    // Tạo mã phiếu trả hàng: RET-DDMMYYYY-HHMMSS
    const now = new Date();
    const pad = (n) => String(n).padStart(2, '0');

    const dateCode =
      `${pad(now.getDate())}${pad(now.getMonth() + 1)}${now.getFullYear()}`;

    const timeCode =
      `${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;

    const returnRecord = {
      id: `RET-${dateCode}-${timeCode}`,
      shiftId, // Gắn phiếu hoàn trả với ca hiện tại
      orderId: returningOrder.id,
      date: todayVN(),
      time: now.toLocaleTimeString('vi-VN', {
        hour: '2-digit',
        minute: '2-digit',
      }),
      itemsText: returned.join(', '),
      amount,
      method: returnMethod,
      reason: returnReason,
    };

    setOrders((prev) =>
      prev.map((order) =>
        order.id === returningOrder.id
          ? updatedOrder
          : order
      )
    );

    setCustomerReturns((prev) => [
      returnRecord,
      ...prev,
    ]);

    if (username) {
      saveRecord('DONHANG', updatedOrder).catch((error) => {
        console.error('Lỗi cập nhật hóa đơn:', error);
      });

      saveRecord('TRAHANG_KHACH', returnRecord).catch((error) => {
        console.error('Lỗi lưu phiếu trả hàng:', error);
        showToast('Lỗi lưu phiếu trả hàng vào hệ thống!', 'error');
      });
    }

    setReturningOrder(null);

    showToast(
      `Đã hoàn ${amount.toLocaleString('vi-VN')}đ cho đơn ${returningOrder.id}`
    );
  };


  // ==========================================
  // 16. THÊM DÒNG PHIẾU NHẬP
  // ==========================================
  const addPORow = () => {
    const firstIngredient = ingredients.find(
      (item) => item.active !== false
    );

    setNewPOItems((prev) => [
      ...prev,
      {
        ingredientId: firstIngredient?.id || '',
        qty: 1,
        unitPrice:
          Number(firstIngredient?.defaultPrice) || 0,
      },
    ]);
  };

  const updatePORow = (index, field, value) => {
    setNewPOItems((prev) =>
      prev.map((row, i) => {
        if (i !== index) return row;

        if (field === 'ingredientId') {
          const ingredient = ingredients.find(
            (item) => item.id === value
          );

          return {
            ...row,
            ingredientId: value,
            unitPrice:
              Number(ingredient?.defaultPrice) || 0,
          };
        }

        return {
          ...row,
          [field]: Number(value) || 0,
        };
      })
    );
  };

  // ==========================================
  // 17. TẠO PHIẾU NHẬP HÀNG
  // ==========================================
  const handleCreatePO = async () => {
    try {
      const items = newPOItems
        .filter(
          (item) =>
            item.ingredientId &&
            Number(item.qty) > 0
        )
        .map((item) => {
          const ingredient = ingredients.find(
            (data) => data.id === item.ingredientId
          );

          return {
            id: makeId('POI'),
            ingredientId: item.ingredientId,
            name: ingredient?.name || 'Nguyên liệu',
            unit: ingredient?.unit || '',
            qty: Number(item.qty),
            unitPrice: Number(item.unitPrice) || 0,
            returnedQty: 0,
          };
        });

      if (!items.length) {
        return showToast(
          'Phiếu nhập phải có ít nhất một mặt hàng!',
          'error'
        );
      }

      const supplier = suppliers.find(
        (item) => item.id === newPOSupplier
      );

      if (!supplier) {
        return showToast(
          'Vui lòng chọn nhà cung cấp hợp lệ!',
          'error'
        );
      }

      const id = makeId('PO');
      const date = todayVN();

      const po = {
        id,
        supplierId: newPOSupplier,
        supplierName: supplier.name,
        date,
        items,
        note: newPONote || 'Nhập hàng bổ sung',
        total: items.reduce(
          (sum, item) =>
            sum + item.qty * item.unitPrice,
          0
        ),
      };

      const pay = Math.max(
        0,
        Number(newPOPayNow) || 0
      );

      const fromShiftCash =
        pay > 0 &&
        newPOPayMethod === 'cash' &&
        newPOFromShiftCash;

      // Chỉ kiểm tra ca khi thực sự chi tiền từ két ca
      if (fromShiftCash && (shiftLoading || shiftClosed || !shiftId)) {
        return showToast(
          'Ca làm việc đã chốt hoặc chưa sẵn sàng. Không thể chi tiền từ két ca!',
          'error'
        );
      }

      const payment =
        pay > 0
          ? {
              id: makeId('SP'),
              shiftId: fromShiftCash ? shiftId : null,
              supplierId: newPOSupplier,
              poId: id,
              date,
              amount: pay,
              method: newPOPayMethod,
              fromShiftCash,
              note: `Thanh toán khi nhận phiếu ${id}`,
            }
          : null;

      if (username) {
        await saveRecord('PHIEUNHAP', po);

        if (payment) {
          await saveRecord('THANHTOAN_NCC', payment);
        }
      }

      setPurchaseOrders((prev) => [po, ...prev]);

      if (payment) {
        setSupplierPayments((prev) => [
          payment,
          ...prev,
        ]);
      }

      setIsNewPOOpen(false);

      setNewPOItems([
        {
          ingredientId:
            ingredients.find(
              (item) => item.active !== false
            )?.id || '',
          qty: 1,
          unitPrice: 0,
        },
      ]);

      setNewPONote('');
      setNewPOPayNow(0);
      setNewPOFromShiftCash(false);

      showToast(`Đã tạo phiếu nhập ${id}`);
      return po;
    } catch (error) {
      console.error('Lỗi tạo phiếu nhập:', error);
      showToast('Tạo phiếu nhập thất bại!', 'error');
      return null;
    }
  };

  // ==========================================
  // 18. MỞ PHIẾU TRẢ HÀNG NHÀ CUNG CẤP
  // ==========================================
  const openPOReturnModal = (po) => {
    setReturningPO(po);

    setPoReturnQtys(
      Object.fromEntries(
        po.items.map((item) => [item.id, 0])
      )
    );

    setPoReturnReason(
      'Hàng lỗi / bao bì hư hỏng'
    );
  };

  // ==========================================
  // 19. XÁC NHẬN TRẢ HÀNG NHÀ CUNG CẤP
  // ==========================================
  const handleConfirmPOReturn = async () => {
    if (!returningPO) return;

    try {
      let amount = 0;

      const returnedItems = returningPO.items.map(
        (item) => {
          const qty = Math.min(
            Math.max(
              0,
              Number(poReturnQtys[item.id]) || 0
            ),
            item.qty - (item.returnedQty || 0)
          );

          amount += qty * item.unitPrice;

          return {
            ...item,
            returnedQty:
              (item.returnedQty || 0) + qty,
          };
        }
      );

      if (!amount) {
        return showToast(
          'Vui lòng chọn số lượng hàng trả!',
          'error'
        );
      }

      const updatedPO = {
        ...returningPO,
        items: returnedItems,
      };

      const returnRecord = {
        id: makeId('SR'),
        supplierId: returningPO.supplierId,
        poId: returningPO.id,
        date: todayVN(),
        amount,
        reason: poReturnReason,
        items: returnedItems
          .filter((item) => {
            const oldItem = returningPO.items.find(
              (old) => old.id === item.id
            );

            return (
              item.returnedQty >
              (oldItem?.returnedQty || 0)
            );
          })
          .map((item) => {
            const oldItem = returningPO.items.find(
              (old) => old.id === item.id
            );

            return {
              ingredientId: item.ingredientId,
              name: item.name,
              qty:
                item.returnedQty -
                (oldItem?.returnedQty || 0),
              unitPrice: item.unitPrice,
            };
          }),
      };

      if (username) {
        await saveRecord('PHIEUNHAP', updatedPO);

        await saveRecord(
          'TRAHANG_NCC',
          returnRecord
        );
      }

      setPurchaseOrders((prev) =>
        prev.map((po) =>
          po.id === updatedPO.id ? updatedPO : po
        )
      );

      setSupplierReturns((prev) => [
        returnRecord,
        ...prev,
      ]);

      setReturningPO(null);

      showToast(
        `Đã ghi nhận trả hàng ${amount.toLocaleString('vi-VN')}đ`
      );
    } catch (error) {
      console.error('Lỗi trả hàng:', error);
      showToast(
        'Không thể lưu phiếu trả hàng!',
        'error'
      );
    }
  };

  // ==========================================
  // 20. MỞ THANH TOÁN NHÀ CUNG CẤP
  // ==========================================
  const openPaySupplierModal = (supplier) => {
    setPayingSupplierId(supplier.id);

    setPaySupplierAmount(
      String(Math.max(0, supplier.debtBalance))
    );

    setPaySupplierMethod('bank_transfer');
    setPaySupplierFromShift(false);
    setPaySupplierNote(
      'Thanh toán công nợ nhập hàng'
    );
  };

  // ==========================================
  // 21. XÁC NHẬN THANH TOÁN NHÀ CUNG CẤP
  // ==========================================
  const handleConfirmPaySupplier = async () => {
    try {
      const amount = Number(paySupplierAmount) || 0;

      if (amount <= 0) {
        return showToast(
          'Số tiền thanh toán phải lớn hơn 0!',
          'error'
        );
      }

      const supplier = suppliers.find(
        (item) => item.id === payingSupplierId
      );

      if (!supplier) {
        return showToast(
          'Không tìm thấy nhà cung cấp!',
          'error'
        );
      }

      const summary = supplierSummaries.find(
        (item) => item.id === payingSupplierId
      );

      if (amount > (summary?.debtBalance || 0)) {
        return showToast(
          'Số tiền thanh toán vượt quá công nợ!',
          'error'
        );
      }

      const payment = {
        id: makeId('SP'),
        shiftId,
        supplierId: payingSupplierId,
        date: todayVN(),
        amount,
        method: paySupplierMethod,
        fromShiftCash:
          paySupplierMethod === 'cash' &&
          paySupplierFromShift,
        note:
          paySupplierNote ||
          'Chi trả công nợ nhà cung cấp',
      };

      if (username) {
        await saveRecord(
          'THANHTOAN_NCC',
          payment
        );
      }

      setSupplierPayments((prev) => [
        payment,
        ...prev,
      ]);

      setPayingSupplierId(null);

      showToast(
        `Đã thanh toán ${amount.toLocaleString('vi-VN')}đ`
      );
    } catch (error) {
      console.error(
        'Lỗi thanh toán nhà cung cấp:',
        error
      );

      showToast(
        'Thanh toán nhà cung cấp thất bại!',
        'error'
      );
    }
  };

  // ==========================================
  // 22. ĐIỀU CHỈNH TỒN KHO
  // ==========================================
  const handleStockAdjustment = async ({
    ingredientId,
    quantity,
    reason,
    type = 'increase',
  }) => {
    try {
      const qty = Number(quantity);

      if (
        !ingredientId ||
        !Number.isFinite(qty) ||
        qty <= 0
      ) {
        return showToast(
          'Số lượng điều chỉnh không hợp lệ!',
          'error'
        );
      }

      const record = {
        id: makeId('DC'),
        ingredientId,
        quantity: qty,
        type,
        reason: reason || 'Điều chỉnh tồn kho',
        date: todayVN(),
      };

      if (username) {
        await saveRecord(
          'DIEUCHINHKHO',
          record
        );
      }

      setStockAdjustments((prev) => [
        record,
        ...prev,
      ]);

      showToast('Đã ghi nhận điều chỉnh tồn kho!');
      return record;
    } catch (error) {
      console.error('Lỗi điều chỉnh kho:', error);
      showToast(
        'Điều chỉnh kho thất bại!',
        'error'
      );
      return null;
    }
  };

  // ==========================================
  // 23. TẢI DỮ LIỆU ĐIỀU CHỈNH KHO
  // ==========================================
  useEffect(() => {
    let cancelled = false;

    const loadAdjustments = async () => {
      if (!username) {
        setStockAdjustments([]);
        return;
      }

      try {
        const data = await loadCollection('DIEUCHINHKHO');

        if (!cancelled) {
          setStockAdjustments(data);
        }
      } catch (error) {
        console.error('Lỗi tải điều chỉnh kho:', error);

        if (!cancelled) {
          setStockAdjustments([]);
        }
      }
    };

    loadAdjustments();

    return () => {
      cancelled = true;
    };
  }, [username]);

  // ==========================================
  // 24. TÍNH TỒN KHO CÓ ĐIỀU CHỈNH
  // ==========================================
  const inventory = useMemo(
    () =>
      stock.map((item) => {
        const adjustment = stockAdjustments
          .filter(
            (record) =>
              record.ingredientId === item.id
          )
          .reduce(
            (sum, record) =>
              sum +
              (record.type === 'decrease'
                ? -Number(record.quantity)
                : Number(record.quantity)),
            0
          );

        return {
          ...item,
          adjustment,
          quantity: Math.max(
            0,
            item.quantity + adjustment
          ),
        };
      }),
    [stock, stockAdjustments]
  );

  // ==========================================
  // CẬP NHẬT TIỀN ĐẦU CA
  // ==========================================
  const updateOpeningCash = (value) => {
    const amount = Math.max(
      0,
      Number(String(value ?? '').replace(/\D/g, '')) || 0
    );

    setOpeningCashState(amount);

    if (!username || !shiftId || shiftClosed) return;

    setDoc(
      doc(db, 'USERS', username, 'CA_LAM_VIEC', 'current'),
      {
        openingCash: amount,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    ).catch((error) => {
      console.error('Lỗi lưu tiền đầu ca:', error);
      showToast('Không lưu được tiền đầu ca!', 'error');
    });
  };

  // ==========================================
  // 25. TÍNH DOANH THU RIÊNG CỦA CA HIỆN TẠI
  // ==========================================
  const shiftMetrics = useMemo(() => {
    const belongsToCurrentShift = (record) =>
      record.shiftId === shiftId ||
      (currentShift?.includeLegacy && !record.shiftId);

    const shiftOrders = orders.filter(
      (order) =>
        order.status === 'paid' &&
        belongsToCurrentShift(order)
    );

    const shiftReturns = customerReturns.filter(
      belongsToCurrentShift
    );

    const shiftPayments = supplierPayments.filter(
      belongsToCurrentShift
    );

    let grossSales = 0;
    let totalDiscount = 0;
    let cashSales = 0;
    let transferSales = 0;

    shiftOrders.forEach((order) => {
      grossSales += (order.items || []).reduce(
        (sum, item) =>
          sum +
          Number(item.unitPrice || 0) *
          Number(item.qty || 0),
        0
      );

      totalDiscount += Number(order.discount) || 0;

      (order.payments || []).forEach((payment) => {
        if (payment.method === 'cash') {
          cashSales += Number(payment.amount) || 0;
        }

        if (
          payment.method === 'transfer' ||
          payment.method === 'bank_transfer'
        ) {
          transferSales += Number(payment.amount) || 0;
        }
      });
    });

    const totalCustomerRefunds = shiftReturns.reduce(
      (sum, item) =>
        sum + (Number(item.amount) || 0),
      0
    );

    const cashCustomerRefunds = shiftReturns
      .filter((item) => item.method === 'cash')
      .reduce(
        (sum, item) =>
          sum + (Number(item.amount) || 0),
        0
      );

    const cashPaidToSuppliersFromShift = shiftPayments
      .filter(
        (item) =>
          item.method === 'cash' &&
          item.fromShiftCash
      )
      .reduce(
        (sum, item) =>
          sum + (Number(item.amount) || 0),
        0
      );

    return {
      grossSales,
      totalDiscount,
      totalCustomerRefunds,

      netSales:
        grossSales -
        totalDiscount -
        totalCustomerRefunds,

      orderCount: shiftOrders.length,

      cashSales,
      transferSales,
      cashCustomerRefunds,
      cashPaidToSuppliersFromShift,

      expectedCashInDrawer:
        openingCash +
        cashSales -
        cashCustomerRefunds -
        cashPaidToSuppliersFromShift,
    };
  }, [
    orders,
    customerReturns,
    supplierPayments,
    openingCash,
    shiftId,
    currentShift,
  ]);

  // ==========================================
  // CHỐT CA - LƯU BẢN GHI VÀO FIRESTORE
  // ==========================================
  
  const closeShift = async () => {
    if (!username || !shiftId) {
      return showToast(
        'Không xác định được ca làm việc!',
        'error'
      );
    }

    if (shiftLoading || shiftClosed) return;

    const actual = Number(
      String(actualCashCounted).replace(/\D/g, '')
    );

    if (
      actualCashCounted === '' ||
      !Number.isFinite(actual) ||
      actual < 0
    ) {
      return showToast(
        'Vui lòng nhập số tiền thực đếm hợp lệ!',
        'error'
      );
    }

    const now = new Date();

    const difference =
      actual - shiftMetrics.expectedCashInDrawer;

    const snapshot = {
      id: shiftId,
      openingCash,
      includeLegacy: currentShift?.includeLegacy === true,

      grossSales: shiftMetrics.grossSales,
      totalDiscount: shiftMetrics.totalDiscount,
      totalCustomerRefunds: shiftMetrics.totalCustomerRefunds,

      cashSales: shiftMetrics.cashSales,
      transferSales: shiftMetrics.transferSales,
      cashCustomerRefunds: shiftMetrics.cashCustomerRefunds,

      cashPaidToSuppliersFromShift:
        shiftMetrics.cashPaidToSuppliersFromShift,

      expectedCashInDrawer:
        shiftMetrics.expectedCashInDrawer,

      actualCashCounted: actual,
      cashDifference: difference,

      netSales: shiftMetrics.netSales,
      orderCount: shiftMetrics.orderCount,

      status: 'closed',

      startedAt:
        currentShift?.startedAt || now.toISOString(),

      closedAt: now.toISOString(),
    };

    try {
      const batch = writeBatch(db);

      const historyRef = doc(
        db,
        'USERS',
        username,
        'LICHSU_CHOTCA',
        shiftId
      );

      const currentRef = doc(
        db,
        'USERS',
        username,
        'CA_LAM_VIEC',
        'current'
      );

      batch.set(historyRef, {
        ...snapshot,
        createdAt: serverTimestamp(),
      });

      batch.set(
        currentRef,
        {
          ...snapshot,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );

      await batch.commit();

      setShiftHistory((prev) => [
        snapshot,
        ...prev.filter((item) => item.id !== shiftId),
      ]);

      setCurrentShift(snapshot);
      setActualCashCounted(String(actual));
      setShiftClosed(true);

      showToast('Đã chốt ca và lưu lịch sử thành công!');
    } catch (error) {
      console.error('Lỗi lưu chốt ca:', error);

      showToast(
        'Chốt ca thất bại, vui lòng thử lại!',
        'error'
      );
    }
  };


  // ==========================================
  // BẮT ĐẦU CA MỚI
  // ==========================================
  const startNewShift = async () => {
    if (!username) {
      return showToast('Vui lòng đăng nhập!', 'error');
    }

    if (!shiftClosed) {
      return showToast(
        'Ca hiện tại chưa được chốt!',
        'error'
      );
    }

    const amount = Math.max(
      0,
      Number(
        String(newShiftOpeningCash ?? '').replace(/\D/g, '')
      ) || 0
    );

    const now = new Date();

    const newShift = {
      id: makeShiftId(),
      openingCash: amount,
      actualCashCounted: '',
      status: 'open',
      startedAt: now.toISOString(),
      includeLegacy: false,
    };

    try {
      await setDoc(
        doc(db, 'USERS', username, 'CA_LAM_VIEC', 'current'),
        {
          ...newShift,
          updatedAt: serverTimestamp(),
        }
      );

      setCurrentShift(newShift);
      setShiftId(newShift.id);
      setOpeningCashState(amount);
      setActualCashCounted('');
      setNewShiftOpeningCash(0);
      setShiftClosed(false);

      showToast('Đã bắt đầu ca mới!');
    } catch (error) {
      console.error('Lỗi bắt đầu ca mới:', error);

      showToast(
        'Không thể bắt đầu ca mới!',
        'error'
      );
    }
  };

  // ==========================================
  // TRẢ DỮ LIỆU CHO APP
  // ==========================================
  return {
    activeTab,
    setActiveTab,

    // ========================================
    // SẢN PHẨM
    // ========================================
    menu,
    setMenu,
    menuLoading,
    menuReady,
    categories,
    filteredMenu,
    inactiveProducts,

    handleAddProduct,
    handleUpdateProduct,
    handleDeleteProduct,
    handleRestoreProduct,
    handleChangeProductIcon,
    handleAddCategory,
    handleUpdateCategory,
    handleDeleteCategory,

    // NGÂN HÀNG BIỂU TƯỢNG
    ICON_BANK,
    ALL_PRODUCT_ICONS,
    getProductIcons,
    getAllProductIcons,
    searchProductIcons,
    isValidProductIcon,

    // ========================================
    // NGUYÊN LIỆU
    // ========================================
    ingredients,
    inventory,
    stock,
    inventoryLoading,
    handleAddIngredient,
    handleUpdateIngredient,
    handleDeleteIngredient,
    handleStockAdjustment,

    // ========================================
    // NHÀ CUNG CẤP
    // ========================================
    suppliers,
    handleAddSupplier,
    handleUpdateSupplier,
    handleDeleteSupplier,

    // ========================================
    // GIAO DỊCH
    // ========================================
    orders,
    customerReturns,
    purchaseOrders,
    supplierReturns,
    supplierPayments,
    stockAdjustments,

    // ========================================
    // GIỎ HÀNG
    // ========================================
    cart,
    discount,
    setDiscount,
    selectedCategory,
    setSelectedCategory,
    searchTerm,
    setSearchTerm,
    cartSubtotal,
    cartTotal,

    // ========================================
    // TÙY CHỈNH SẢN PHẨM
    // ========================================
    customizingProduct,
    setCustomizingProduct,
    customSize,
    setCustomSize,
    customSugar,
    setCustomSugar,
    customIce,
    setCustomIce,
    customToppings,
    customNote,
    setCustomNote,

    // Kích cỡ và topping lấy trực tiếp từ Firestore
    sizes,
    toppings,
    optionsLoading,

    // Giữ tên cũ để các component đang dùng s.SIZES và s.TOPPINGS
    SIZES: sizes,
    TOPPINGS: toppings,

    // Hàm cập nhật giá
    handleUpdateSize,
    handleUpdateTopping,

    // ========================================
    // THANH TOÁN
    // ========================================
    isCheckoutOpen,
    setIsCheckoutOpen,
    payMethod,
    setPayMethod,
    cashGiven,
    setCashGiven,
    mixedCash,
    setMixedCash,

    handleDeleteOrder,

    // ========================================
    // HOÀN TIỀN KHÁCH
    // ========================================
    returningOrder,
    setReturningOrder,
    returnQuantities,
    setReturnQuantities,
    returnMethod,
    setReturnMethod,
    returnReason,
    setReturnReason,

    // ========================================
    // NHẬP HÀNG
    // ========================================
    isNewPOOpen,
    setIsNewPOOpen,
    newPOSupplier,
    setNewPOSupplier,
    newPOItems,
    setNewPOItems,
    newPONote,
    setNewPONote,
    newPOPayNow,
    setNewPOPayNow,
    newPOPayMethod,
    setNewPOPayMethod,
    newPOFromShiftCash,
    setNewPOFromShiftCash,
    addPORow,
    updatePORow,
    handleCreatePO,

    // ========================================
    // TRẢ HÀNG NHÀ CUNG CẤP
    // ========================================
    returningPO,
    setReturningPO,
    poReturnQtys,
    setPoReturnQtys,
    poReturnReason,
    setPoReturnReason,
    openPOReturnModal,
    handleConfirmPOReturn,

    // ========================================
    // THANH TOÁN NHÀ CUNG CẤP
    // ========================================
    payingSupplierId,
    setPayingSupplierId,
    paySupplierAmount,
    setPaySupplierAmount,
    paySupplierMethod,
    setPaySupplierMethod,
    paySupplierFromShift,
    setPaySupplierFromShift,
    paySupplierNote,
    setPaySupplierNote,
    openPaySupplierModal,
    handleConfirmPaySupplier,

    // ========================================
    // CHỐT CA VÀ LỊCH SỬ
    // ========================================
    openingCash,
    setOpeningCash: updateOpeningCash,

    actualCashCounted,
    setActualCashCounted,

    shiftClosed,
    setShiftClosed,

    shiftId,
    currentShift,
    shiftHistory,
    shiftLoading,

    newShiftOpeningCash,
    setNewShiftOpeningCash,

    shiftMetrics,
    startNewShift,

    // ========================================
    // THỐNG KÊ
    // ========================================
    metrics,
    supplierSummaries,
    reportStats,

    // ========================================
    // TOAST
    // ========================================
    toast,
    setToast,
    showToast,

    // ========================================
    // HÀM BÁN HÀNG
    // ========================================
    openCustomizeModal,
    toggleTopping,
    handleAddToCart,
    updateCartQty,
    handleOpenCheckout,
    handleConfirmPayment,
    openCustomerReturnModal,
    handleConfirmCustomerReturn,

    // ========================================
    // CHỐT CA
    // ========================================
    closeShift,

    // DỮ LIỆU NGUYÊN LIỆU ĐANG SỬ DỤNG
    INGREDIENTS: ingredients,
  };
}
