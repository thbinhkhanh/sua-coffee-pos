
import { useEffect, useMemo, useRef, useState } from 'react';

import {
  ICON_BANK,
  ALL_PRODUCT_ICONS,
  TOPPINGS,
} from '../data/initialData';

import { makeId, todayVN } from '../utils/formatters';
import { createHandleUpdateCategory } from '../utils/updateCategoryHandler';
import { createHandleDeleteCategory } from '../utils/deleteCategoryHandler';
import { createHandleAddCategory } from '../utils/addCategoryHandler';
import { createHandleAddProduct } from '../utils/addProductHandler';
import { createHandleUpdateProduct } from '../utils/updateProductHandler';
import { createHandleDeleteProduct } from '../utils/deleteProductHandler';
import { calculateShiftMetrics } from '../utils/calculateShiftMetrics';
import { createCloseShiftHandler } from '../utils/closeShiftHandler';
import { createStartNewShiftHandler } from '../utils/startNewShiftHandler';
import { createConfirmPaySupplierHandler } from '../utils/confirmPaySupplierHandler';
import { createDeleteOrderHandler } from '../utils/deleteOrderHandler';
import { createAddIngredientHandler } from '../utils/addIngredientHandler';
import { createUpdateIngredientHandler } from '../utils/updateIngredientHandler';
import { createDeleteIngredientHandler } from '../utils/deleteIngredientHandler';
import { createAddSupplierHandler } from '../utils/addSupplierHandler';
import { createUpdateSupplierHandler } from '../utils/updateSupplierHandler';
import { createDeleteSupplierHandler } from '../utils/deleteSupplierHandler';
import { calculateStock } from '../utils/calculateStock';
import { calculateMetrics } from '../utils/calculateMetrics';
import { calculateSupplierSummaries } from '../utils/calculateSupplierSummaries';
import { calculateReportStats } from '../utils/calculateReportStats';
import { createConfirmPOReturnHandler } from '../utils/confirmPOReturnHandler';
import { createConfirmPaymentHandler } from '../utils/confirmPaymentHandler';
import { createPurchaseOrderHandler } from '../utils/createPurchaseOrderHandler';
import { createConfirmCustomerReturnHandler } from '../utils/confirmCustomerReturnHandler';
import { createHandleCollectOrderPayment } from '../utils/collectOrderPaymentHandler';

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

// ==========================================
// TIỆN ÍCH TẠO MÃ CA
// ==========================================
const makeShiftId = () => {
  const now = new Date();

  const pad = (n) => String(n).padStart(2, '0');

  const date =
    `${pad(now.getDate())}${pad(now.getMonth() + 1)}${now.getFullYear()}`;

  const time =
    `${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;

  return `CA-${date}-${time}`;
};

// ==========================================
// HOOK QUẢN LÝ TOÀN BỘ COFFEE SHOP
// ==========================================
export default function useCoffeeShop(username) {
  // ==========================================
  // 1. TRẠNG THÁI GIAO DIỆN VÀ THÔNG BÁO
  // ==========================================
  const [activeTab, setActiveTab] = useState('pos');

  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);

  // Hiển thị thông báo tự động tắt sau 3,2 giây.
  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });

    if (toastTimer.current) {
      window.clearTimeout(toastTimer.current);
    }

    toastTimer.current = window.setTimeout(() => {
      setToast(null);
    }, 3200);
  };

  // Dọn bộ đếm khi component bị hủy.
  useEffect(() => {
    return () => {
      if (toastTimer.current) {
        window.clearTimeout(toastTimer.current);
      }
    };
  }, []);

  // ==========================================
  // 2. STATE DỮ LIỆU SẢN PHẨM
  // ==========================================
  const [menu, setMenu] = useState([]);
  const [menuLoading, setMenuLoading] = useState(true);
  const [menuReady, setMenuReady] = useState(false);

  const [savedCategories, setSavedCategories] = useState([]);

  // ==========================================
  // 3. STATE NGUYÊN LIỆU VÀ NHÀ CUNG CẤP
  // ==========================================
  const [ingredients, setIngredients] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [inventoryLoading, setInventoryLoading] = useState(true);

  // ==========================================
  // 4. STATE GIAO DỊCH
  // ==========================================
  const [orders, setOrders] = useState([]);
  const [customerReturns, setCustomerReturns] = useState([]);

  const [purchaseOrders, setPurchaseOrders] = useState([]);
  const [supplierReturns, setSupplierReturns] = useState([]);
  const [supplierPayments, setSupplierPayments] = useState([]);

  const [stockAdjustments, setStockAdjustments] = useState([]);

  // ==========================================
  // 5. STATE GIỎ HÀNG
  // ==========================================
  const [cart, setCart] = useState([]);
  const [discount, setDiscount] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState('Tất cả');
  const [searchTerm, setSearchTerm] = useState('');

  // ==========================================
  // 6. STATE TÙY CHỈNH SẢN PHẨM
  // ==========================================
  const [customizingProduct, setCustomizingProduct] = useState(null);

  const [sizes, setSizes] = useState([]);
  const [toppings, setToppings] = useState([]);
  const [optionsLoading, setOptionsLoading] = useState(true);

  const [customSize, setCustomSize] = useState('S');
  const [customSugar, setCustomSugar] = useState('100%');
  const [customIce, setCustomIce] = useState('100%');
  const [customToppings, setCustomToppings] = useState([]);
  const [customNote, setCustomNote] = useState('');

  // ==========================================
  // 7. STATE THANH TOÁN ĐƠN HÀNG
  // ==========================================
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [payMethod, setPayMethod] = useState('cash');
  const [cashGiven, setCashGiven] = useState('');
  const [mixedCash, setMixedCash] = useState('');

  // Thông tin phục vụ của đơn hàng đang thanh toán
  const [checkoutOrderInfo, setCheckoutOrderInfo] = useState({
    orderType: 'dine_in',
    tableNumber: '01',
  });

  // ==========================================
  // 8. STATE HOÀN TIỀN KHÁCH HÀNG
  // ==========================================
  const [returningOrder, setReturningOrder] = useState(null);
  const [returnQuantities, setReturnQuantities] = useState({});
  const [returnMethod, setReturnMethod] = useState('cash');
  const [returnReason, setReturnReason] = useState(
    'Làm sai món / Nhầm công thức'
  );

  // ==========================================
  // 9. STATE PHIẾU NHẬP HÀNG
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
  // 10. STATE TRẢ HÀNG NHÀ CUNG CẤP
  // ==========================================
  const [returningPO, setReturningPO] = useState(null);
  const [poReturnQtys, setPoReturnQtys] = useState({});
  const [poReturnReason, setPoReturnReason] = useState(
    'Hàng lỗi / bao bì hư hỏng'
  );

  // ==========================================
  // 11. STATE THANH TOÁN NHÀ CUNG CẤP
  // ==========================================
  const [payingSupplierId, setPayingSupplierId] = useState(null);
  const [paySupplierAmount, setPaySupplierAmount] = useState('');
  const [paySupplierMethod, setPaySupplierMethod] = useState('bank_transfer');
  const [paySupplierFromShift, setPaySupplierFromShift] = useState(false);
  const [paySupplierNote, setPaySupplierNote] = useState(
    'Thanh toán công nợ nhập hàng'
  );

  // ==========================================
  // 12. STATE CA LÀM VIỆC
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
  // 13. HÀM FIRESTORE DÙNG CHUNG
  // ==========================================

  // Lấy collection thuộc tài khoản hiện tại.
  const userCollection = (name) => {
    if (!username) {
      throw new Error('Chưa xác định tài khoản người dùng.');
    }

    return collection(db, 'USERS', username, name);
  };

  // Lưu hoặc cập nhật một bản ghi.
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

  // Đọc toàn bộ dữ liệu trong một collection.
  const loadCollection = async (collectionName) => {
    const snapshot = await getDocs(userCollection(collectionName));

    return snapshot.docs.map((item) => ({
      ...item.data(),
      id: item.id,
    }));
  };

  // ==========================================
  // 14. HÀM CHUẨN HÓA TÊN NHÓM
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
  // 15. TẢI DỮ LIỆU TỪ FIRESTORE
  // ==========================================

  // Tải hóa đơn và phiếu hoàn tiền.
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

  // Tải kích cỡ và topping.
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

  // Tải sản phẩm và danh mục.
  useEffect(() => {
    let cancelled = false;

    const loadMenu = async () => {
      setMenuReady(false);
      setMenuLoading(true);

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

  // Tải ca hiện tại và lịch sử chốt ca.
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

  // Tải nguyên liệu, nhà cung cấp và các giao dịch kho.
  useEffect(() => {
    let cancelled = false;

    const loadInventoryData = async () => {
      setInventoryLoading(true);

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

  // Tải dữ liệu điều chỉnh kho.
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
  // 16. QUẢN LÝ KÍCH CỠ VÀ TOPPING
  // ==========================================

  // Cập nhật kích cỡ.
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

  // Cập nhật hoặc tạo topping.
  const handleUpdateTopping = async (toppingId, changes) => {
    const id = String(toppingId);

    const toppingRef = doc(
      db,
      'USERS',
      username,
      'TOPPING',
      id
    );

    const toppingSnap = await getDoc(toppingRef);

    let currentTopping;

    if (toppingSnap.exists()) {
      currentTopping = {
        id: toppingSnap.id,
        ...toppingSnap.data(),
      };
    } else {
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

    await setDoc(
      toppingRef,
      {
        ...updatedTopping,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );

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
  // 17. NGÂN HÀNG BIỂU TƯỢNG
  // ==========================================

  // Lấy toàn bộ biểu tượng theo nhóm.
  const getProductIcons = () => ICON_BANK;

  // Lấy danh sách biểu tượng phẳng.
  const getAllProductIcons = () => ALL_PRODUCT_ICONS;

  // Tìm biểu tượng theo tên nhóm hoặc ký tự.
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

  // Kiểm tra biểu tượng hợp lệ.
  const isValidProductIcon = (icon) => {
    return ALL_PRODUCT_ICONS.includes(icon);
  };

  // ==========================================
  // 18. DANH MỤC VÀ LỌC SẢN PHẨM
  // ==========================================

  // Tổng hợp nhóm từ DANHMUC và sản phẩm.
  const categories = useMemo(() => {
    const savedNames = (savedCategories || [])
      .filter((item) => item && item.active !== false)
      .map((item) =>
        typeof item === 'string' ? item : item.name
      )
      .filter(Boolean);

    const productNames = menu
      .filter((item) => item.active !== false)
      .map((item) => item.category)
      .filter(Boolean);

    const unique = new Map();

    [...savedNames, ...productNames].forEach((name) => {
      const key = normalizeCategoryName(name);

      if (key && !unique.has(key)) {
        unique.set(key, name);
      }
    });

    return ['Tất cả', ...unique.values()];
  }, [savedCategories, menu]);

  // Lọc sản phẩm theo nhóm và từ khóa.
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

  // Lấy danh sách sản phẩm đã ẩn.
  const inactiveProducts = useMemo(
    () => menu.filter((item) => item.active === false),
    [menu]
  );

  // ==========================================
  // 19. QUẢN LÝ DANH MỤC
  // ==========================================

  // Thêm nhóm thực đơn.
  const handleAddCategory = createHandleAddCategory({
    db,
    username,
    setSavedCategories,
    setSelectedCategory,
    showToast,
  });

  // Đổi tên nhóm và cập nhật sản phẩm liên quan.
  const handleUpdateCategory = createHandleUpdateCategory({
    db,
    username,
    menu,
    setMenu,
    setSelectedCategory,
    showToast,
  });

  // Xóa nhóm và sản phẩm thuộc nhóm.
  const handleDeleteCategory = createHandleDeleteCategory({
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
  });

  // ==========================================
  // 20. QUẢN LÝ SẢN PHẨM
  // ==========================================

  // Thêm sản phẩm.
  const handleAddProduct = createHandleAddProduct({
    username,
    makeId,
    saveRecord,
    setMenu,
    showToast,
  });

  // Cập nhật sản phẩm.
  const handleUpdateProduct = createHandleUpdateProduct({
    username,
    menu,
    saveRecord,
    setMenu,
    setCustomizingProduct,
    showToast,
  });

  // Xóa vĩnh viễn sản phẩm.
  const handleDeleteProduct = createHandleDeleteProduct({
    db,
    username,
    menu,
    setMenu,
    setCustomizingProduct,
    showToast,
  });

  // Khôi phục sản phẩm đã ẩn.
  const handleRestoreProduct = async (productId) => {
    return handleUpdateProduct(productId, {
      active: true,
    });
  };

  // Thay đổi biểu tượng sản phẩm.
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
  // 21. QUẢN LÝ NGUYÊN LIỆU
  // ==========================================

  // Thêm nguyên liệu.
  const handleAddIngredient = createAddIngredientHandler({
    username,
    makeId,
    saveRecord,
    setIngredients,
    showToast,
  });

  // Cập nhật nguyên liệu.
  const handleUpdateIngredient = createUpdateIngredientHandler({
    username,
    ingredients,
    saveRecord,
    setIngredients,
    showToast,
  });

  // Xóa nguyên liệu.
  const handleDeleteIngredient = createDeleteIngredientHandler({
    db,
    username,
    ingredients,
    setIngredients,
    showToast,
  });

  // ==========================================
  // 22. QUẢN LÝ NHÀ CUNG CẤP
  // ==========================================

  // Thêm nhà cung cấp.
  const handleAddSupplier = createAddSupplierHandler({
    username,
    makeId,
    saveRecord,
    setSuppliers,
    showToast,
  });

  // Cập nhật nhà cung cấp.
  const handleUpdateSupplier = createUpdateSupplierHandler({
    username,
    suppliers,
    saveRecord,
    setSuppliers,
    showToast,
  });

  // Xóa nhà cung cấp.
  const handleDeleteSupplier = createDeleteSupplierHandler({
    db,
    username,
    suppliers,
    setSuppliers,
    showToast,
  });

  // ==========================================
  // 23. TÍNH TOÁN DỮ LIỆU KHO VÀ BÁO CÁO
  // ==========================================

  
  // Tồn kho = Tổng nhập - Tổng trả NCC - Số lượng bán thực tế.
  const stock = useMemo(
    () =>
      calculateStock({
        ingredients,
        purchaseOrders,
        supplierReturns,
        orders,
      }),
    [ingredients, purchaseOrders, supplierReturns, orders]
  );


  // Tồn kho sau khi cộng/trừ điều chỉnh.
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

  // Tổng hợp công nợ nhà cung cấp.
  // PHẢI khai báo trước handleConfirmPaySupplier.
  const supplierSummaries = useMemo(
    () =>
      calculateSupplierSummaries({
        suppliers,
        purchaseOrders,
        supplierReturns,
        supplierPayments,
      }),
    [suppliers, purchaseOrders, supplierReturns, supplierPayments]
  );

  // Thống kê doanh thu.
  const metrics = useMemo(
    () =>
      calculateMetrics({
        orders,
        customerReturns,
        supplierPayments,
        openingCash,
      }),
    [orders, customerReturns, supplierPayments, openingCash]
  );

  // Dữ liệu báo cáo.
  const reportStats = useMemo(
    () => calculateReportStats(orders),
    [orders]
  );

  // ==========================================
  // 24. GIÁ TRỊ GIỎ HÀNG
  // ==========================================

  // Tổng tiền trước giảm giá.
  const cartSubtotal = useMemo(
    () =>
      cart.reduce(
        (sum, item) => sum + item.unitPrice * item.qty,
        0
      ),
    [cart]
  );

  // Tổng tiền sau giảm giá.
  const cartTotal = Math.max(
    0,
    cartSubtotal - Number(discount || 0)
  );

  // ==========================================
  // 25. TÙY CHỈNH VÀ THÊM SẢN PHẨM VÀO GIỎ
  // ==========================================

  // Mở cửa sổ tùy chỉnh sản phẩm.
  const openCustomizeModal = (product) => {
    console.log('SẢN PHẨM ĐƯỢC CHỌN:', product);
    console.log('ĐƯỜNG DẪN ẢNH:', product?.image);

    setCustomizingProduct(product);
    setCustomSize('S');
    setCustomSugar('100%');
    setCustomIce('100%');
    setCustomToppings([]);
    setCustomNote('');
  };

  // Chọn hoặc bỏ chọn topping.
  const toggleTopping = (topping) => {
    setCustomToppings((prev) =>
      prev.some((item) => item.id === topping.id)
        ? prev.filter((item) => item.id !== topping.id)
        : [...prev, topping]
    );
  };

  // Thêm sản phẩm đã tùy chỉnh vào giỏ.
  const handleAddToCart = () => {
    if (!customizingProduct) return;

    console.log('SẢN PHẨM ĐANG THÊM:', customizingProduct);
    console.log('ẢNH SẢN PHẨM:', customizingProduct.image);

    const size = sizes.find(
      (item) => item.id === customSize
    );

    const unitPrice =
      Number(customizingProduct.basePrice || 0) +
      (size?.extraPrice || 0) +
      customToppings.reduce(
        (sum, item) => sum + (Number(item.price) || 0),
        0
      );

    const cartItem = {
      cartId: makeId('CART'),
      productId: customizingProduct.id,
      name: customizingProduct.name,

      // LƯU ĐƯỜNG DẪN ẢNH SẢN PHẨM
      image: customizingProduct.image || '☕',

      size: customSize,
      sugar: customSugar,
      ice: customIce,
      toppings: customToppings.map((item) => item.name),
      note: customNote,
      unitPrice,
      qty: 1,
    };

    console.log('SẢN PHẨM TRONG GIỎ:', cartItem);

    setCart((prev) => [...prev, cartItem]);

    setCustomizingProduct(null);

    /*showToast(
      `Đã thêm ${customizingProduct.name} vào giỏ hàng`
    );*/
  };

  // Tăng hoặc giảm số lượng sản phẩm trong giỏ.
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
  // 26. THANH TOÁN ĐƠN HÀNG
  // ==========================================

  // Mở cửa sổ thanh toán.
  // Mở cửa sổ thanh toán.
  const handleOpenCheckout = (orderInfo = {}) => {
    if (shiftLoading || shiftClosed || !shiftId) {
      showToast(
        'Ca làm việc đã chốt hoặc chưa sẵn sàng. Vui lòng mở ca mới!',
        'error'
      );
      return;
    }

    if (!cart.length) return;

    const orderType = orderInfo.orderType || 'dine_in';
    const tableNumber =
      orderType === 'dine_in'
        ? String(orderInfo.tableNumber || '')
        : '';

    if (orderType === 'dine_in' && !tableNumber) {
      showToast('Vui lòng chọn số bàn!', 'error');
      return;
    }

    setCheckoutOrderInfo({
      orderType,
      tableNumber,
    });

    setPayMethod('cash');
    setCashGiven(String(cartTotal));
    setMixedCash(String(Math.floor(cartTotal / 2)));
    setIsCheckoutOpen(true);
  };

  // Xác nhận thanh toán và tạo hóa đơn.
  const handleConfirmPayment = createConfirmPaymentHandler({
    username,
    shiftId,
    shiftLoading,
    shiftClosed,
    cart,
    cartTotal,
    payMethod,
    cashGiven,
    mixedCash,
    discount,
    checkoutOrderInfo,
    makeId,
    todayVN,
    saveRecord,
    setOrders,
    setCart,
    setDiscount,
    setIsCheckoutOpen,
    showToast,
  });

  // ==========================================
  // 26.1. THU TIỀN HÓA ĐƠN CHƯA THANH TOÁN
  // ==========================================

  const handleCollectOrderPayment =
    createHandleCollectOrderPayment({
      username,
      shiftId,
      shiftLoading,
      shiftClosed,
      orders,
      saveRecord,
      setOrders,
      showToast,
      todayVN,
    });

  // ==========================================
  // 27. XÓA HÓA ĐƠN
  // ==========================================

  const handleDeleteOrder = createDeleteOrderHandler({
    db,
    username,
    orders,
    customerReturns,
    setOrders,
    setCustomerReturns,
    showToast,
  });

  // ==========================================
  // 28. HOÀN TIỀN KHÁCH HÀNG
  // ==========================================

  // Mở cửa sổ hoàn tiền.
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

  // Xác nhận hoàn tiền khách hàng.
  const handleConfirmCustomerReturn = createConfirmCustomerReturnHandler({
    username,
    shiftId,
    shiftLoading,
    shiftClosed,
    returningOrder,
    returnQuantities,
    returnMethod,
    returnReason,
    todayVN,
    saveRecord,
    setOrders,
    setCustomerReturns,
    setReturningOrder,
    showToast,
  });

  // ==========================================
  // 29. QUẢN LÝ PHIẾU NHẬP HÀNG
  // ==========================================

  // Thêm dòng nguyên liệu vào phiếu nhập.
  const addPORow = () => {
    const firstIngredient = ingredients.find(
      (item) => item.active !== false
    );

    setNewPOItems((prev) => [
      ...prev,
      {
        ingredientId: firstIngredient?.id || '',
        qty: 1,
        unitPrice: Number(firstIngredient?.defaultPrice) || 0,
      },
    ]);
  };


  // Cập nhật thông tin một dòng phiếu nhập.
  const updatePORow = (index, field, value) => {
  console.log('UPDATE PO ROW:', {
    index,
    field,
    value,
    ingredients,
  });

  setNewPOItems((prev) => {
    const updated = prev.map((row, i) => {
      if (i !== index) return row;

      if (field === 'ingredientId') {
        const selectedIngredient = ingredients.find(
          (item) =>
            String(item.id) === String(value) ||
            String(item.name).trim().toLowerCase() ===
              String(value).trim().toLowerCase()
        );

        console.log('NGUYÊN LIỆU TÌM ĐƯỢC:', selectedIngredient);

        return {
          ...row,
          ingredientId: selectedIngredient?.id || '',
          unitPrice: Number(selectedIngredient?.defaultPrice) || 0,
        };
      }

      if (field === 'qty') {
        return {
          ...row,
          qty: Math.max(0, Number(value) || 0),
        };
      }

      if (field === 'unitPrice') {
        return {
          ...row,
          unitPrice: Math.max(0, Number(value) || 0),
        };
      }

      return row;
    });

    console.log('NEW PO ITEMS SAU CẬP NHẬT:', updated);

    return updated;
  });
};

  // Tạo phiếu nhập hàng.
  const handleCreatePO = createPurchaseOrderHandler({
    username,
    shiftId,
    shiftLoading,
    shiftClosed,
    ingredients,
    suppliers,
    newPOItems,
    newPOSupplier,
    newPONote,
    newPOPayNow,
    newPOPayMethod,
    newPOFromShiftCash,
    makeId,
    todayVN,
    saveRecord,
    setPurchaseOrders,
    setSupplierPayments,
    setIsNewPOOpen,
    setNewPOItems,
    setNewPONote,
    setNewPOPayNow,
    setNewPOFromShiftCash,
    showToast,
  });

  // ==========================================
  // 30. TRẢ HÀNG NHÀ CUNG CẤP
  // ==========================================

  // Mở cửa sổ trả hàng.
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

  // Xác nhận trả hàng nhà cung cấp.
  const handleConfirmPOReturn = createConfirmPOReturnHandler({
    username,
    returningPO,
    poReturnQtys,
    poReturnReason,
    makeId,
    todayVN,
    saveRecord,
    setPurchaseOrders,
    setSupplierReturns,
    setReturningPO,
    showToast,
  });

  // ==========================================
  // 31. THANH TOÁN NHÀ CUNG CẤP
  // ==========================================

  // Mở cửa sổ thanh toán công nợ.
  const openPaySupplierModal = (supplier) => {
    const summary = supplierSummaries.find(
      (item) => String(item.id) === String(supplier.id)
    );

    const debtBalance = Math.max(
      0,
      Number(summary?.debtBalance) || 0
    );

    setPayingSupplierId(supplier.id);

    setPaySupplierAmount(String(debtBalance));

    setPaySupplierMethod('bank_transfer');
    setPaySupplierFromShift(false);
    setPaySupplierNote('Thanh toán công nợ nhập hàng');
  };

  // Xác nhận thanh toán công nợ.
  // supplierSummaries đã được khai báo ở phần tính toán dữ liệu.
  const handleConfirmPaySupplier = createConfirmPaySupplierHandler({
    username,
    shiftId,
    suppliers,
    supplierSummaries,
    payingSupplierId,
    paySupplierAmount,
    paySupplierMethod,
    paySupplierFromShift,
    paySupplierNote,
    makeId,
    todayVN,
    saveRecord,
    setSupplierPayments,
    setPayingSupplierId,
    showToast,
  });

  // ==========================================
  // 32. ĐIỀU CHỈNH TỒN KHO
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
  // 33. QUẢN LÝ TIỀN ĐẦU CA
  // ==========================================

  // Cập nhật tiền đầu ca và lưu vào Firestore.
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
  // 34. THỐNG KÊ CA LÀM VIỆC
  // ==========================================

  // Tính doanh thu và tiền mặt riêng của ca hiện tại.
  const shiftMetrics = useMemo(
    () =>
      calculateShiftMetrics({
        orders,
        customerReturns,
        supplierPayments,
        openingCash,
        shiftId,
        currentShift,
      }),
    [
      orders,
      customerReturns,
      supplierPayments,
      openingCash,
      shiftId,
      currentShift,
    ]
  );

  // Chốt ca và lưu lịch sử.
  const closeShift = createCloseShiftHandler({
    db,
    username,
    shiftId,
    currentShift,
    openingCash,
    actualCashCounted,
    shiftMetrics,
    shiftLoading,
    shiftClosed,
    setShiftHistory,
    setCurrentShift,
    setActualCashCounted,
    setShiftClosed,
    showToast,
  });

  // Bắt đầu ca làm việc mới.
  const startNewShift = createStartNewShiftHandler({
    db,
    username,
    shiftClosed,
    newShiftOpeningCash,
    makeShiftId,
    setCurrentShift,
    setShiftId,
    setOpeningCashState,
    setActualCashCounted,
    setNewShiftOpeningCash,
    setShiftClosed,
    showToast,
  });

  // ==========================================
  // 35. TRẢ DỮ LIỆU CHO APP
  // ==========================================
  return {
    activeTab,
    setActiveTab,

    // SẢN PHẨM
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

    // NGUYÊN LIỆU
    ingredients,
    inventory,
    stock,
    inventoryLoading,
    handleAddIngredient,
    handleUpdateIngredient,
    handleDeleteIngredient,
    handleStockAdjustment,

    // NHÀ CUNG CẤP
    suppliers,
    handleAddSupplier,
    handleUpdateSupplier,
    handleDeleteSupplier,

    // GIAO DỊCH
    orders,
    customerReturns,
    purchaseOrders,
    supplierReturns,
    supplierPayments,
    stockAdjustments,

    // GIỎ HÀNG
    cart,
    discount,
    setDiscount,
    selectedCategory,
    setSelectedCategory,
    searchTerm,
    setSearchTerm,
    cartSubtotal,
    cartTotal,

    // TÙY CHỈNH SẢN PHẨM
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

    sizes,
    toppings,
    optionsLoading,

    // Giữ tên cũ để component đang dùng không bị ảnh hưởng.
    SIZES: sizes,
    TOPPINGS: toppings,

    handleUpdateSize,
    handleUpdateTopping,

    // THANH TOÁN
    isCheckoutOpen,
    setIsCheckoutOpen,
    payMethod,
    setPayMethod,
    cashGiven,
    setCashGiven,
    mixedCash,
    setMixedCash,
    handleDeleteOrder,
    checkoutOrderInfo,
    setCheckoutOrderInfo,

    // HOÀN TIỀN KHÁCH
    returningOrder,
    setReturningOrder,
    returnQuantities,
    setReturnQuantities,
    returnMethod,
    setReturnMethod,
    returnReason,
    setReturnReason,

    // NHẬP HÀNG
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

    // TRẢ HÀNG NHÀ CUNG CẤP
    returningPO,
    setReturningPO,
    poReturnQtys,
    setPoReturnQtys,
    poReturnReason,
    setPoReturnReason,
    openPOReturnModal,
    handleConfirmPOReturn,

    // THANH TOÁN NHÀ CUNG CẤP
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

    // CHỐT CA VÀ LỊCH SỬ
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

    // THỐNG KÊ
    metrics,
    supplierSummaries,
    reportStats,

    // TOAST
    toast,
    setToast,
    showToast,

    // HÀM BÁN HÀNG
    openCustomizeModal,
    toggleTopping,
    handleAddToCart,
    updateCartQty,
    handleOpenCheckout,
    handleConfirmPayment,
    handleCollectOrderPayment,
    openCustomerReturnModal,
    handleConfirmCustomerReturn,

    // CHỐT CA
    closeShift,

    // DỮ LIỆU NGUYÊN LIỆU ĐANG SỬ DỤNG
    INGREDIENTS: ingredients,
  };
}
