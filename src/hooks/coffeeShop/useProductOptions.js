
import { useEffect, useState } from 'react';
import {
  doc,
  collection,
  getDoc,
  setDoc,
  serverTimestamp,
} from 'firebase/firestore';

import { db } from '../../firebase';
import {
  ICON_BANK,
  ALL_PRODUCT_ICONS,
  TOPPINGS,
} from '../../data/initialData';

export default function useProductOptions({
  username,
  loadCollection,
  saveRecord,
  showToast,
}) {
  const [sizes, setSizes] = useState([]);
  const [toppings, setToppings] = useState([]);
  const [optionsLoading, setOptionsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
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
              .filter((x) => x.active !== false)
              .sort((a, b) => {
                const order = { S: 1, M: 2, L: 3 };
                return (order[a.id] || 99) - (order[b.id] || 99);
              })
          );

          setToppings(
            toppingData.filter((x) => x.active !== false)
          );
        }
      } catch (error) {
        console.error('Lỗi tải Size và Topping:', error);

        if (!cancelled) {
          setSizes([]);
          setToppings([]);
          showToast(
            'Không tải được Size và Topping từ Firestore!',
            'error'
          );
        }
      } finally {
        if (!cancelled) setOptionsLoading(false);
      }
    };

    load();

    return () => {
      cancelled = true;
    };
  }, [username]);

  // ==========================================
  // CẬP NHẬT SIZE
  // ==========================================

  const handleUpdateSize = async (sizeId, changes) => {
    try {
      const oldItem = sizes.find(
        (x) => String(x.id) === String(sizeId)
      );

      if (!oldItem) {
        showToast('Không tìm thấy kích cỡ!', 'error');
        return null;
      }

      const updated = {
        ...oldItem,
        ...changes,
        id: sizeId,
        label: String(
          changes.label ?? oldItem.label ?? ''
        ).trim(),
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

      setSizes((prev) =>
        prev.map((x) =>
          String(x.id) === String(sizeId) ? updated : x
        )
      );

      showToast('Đã cập nhật kích cỡ!');
      return updated;
    } catch (error) {
      console.error('Lỗi cập nhật Size:', error);
      showToast('Cập nhật Size thất bại!', 'error');
      return null;
    }
  };

  // ==========================================
  // THÊM TOPPING
  // ==========================================

  const handleAddTopping = async (data) => {
    try {
      if (!username) {
        throw new Error('Vui lòng đăng nhập!');
      }

      const name = String(data.name || '').trim();
      const price = Number(data.price);

      if (!name) {
        throw new Error('Vui lòng nhập tên topping!');
      }

      if (!Number.isFinite(price) || price < 0) {
        throw new Error('Giá topping không hợp lệ!');
      }

      const normalizedName = name
        .normalize('NFC')
        .replace(/\s+/g, ' ')
        .trim()
        .toLowerCase();

      const duplicated = toppings.some((x) => {
        const existingName = String(x.name || '')
          .normalize('NFC')
          .replace(/\s+/g, ' ')
          .trim()
          .toLowerCase();

        return existingName === normalizedName;
      });

      if (duplicated) {
        throw new Error('Tên topping đã tồn tại!');
      }

      // Tạo ID tự động từ Firestore
      const ref = doc(
        collection(db, 'USERS', username, 'TOPPING')
      );

      const newTopping = {
        id: ref.id,
        name,
        price,
        active: true,
        createdAt: serverTimestamp(),
      };

      await setDoc(ref, newTopping);

      setToppings((prev) => [...prev, {
        id: ref.id,
        name,
        price,
        active: true,
      }]);

      showToast('Đã thêm topping mới!');
      return newTopping;
    } catch (error) {
      console.error('Lỗi thêm topping:', error);
      showToast(error.message || 'Không thể thêm topping!', 'error');
      throw error;
    }
  };

  // ==========================================
  // CẬP NHẬT TÊN VÀ GIÁ TOPPING
  // ==========================================

  const handleUpdateTopping = async (toppingId, changes) => {
    try {
      if (!username) {
        throw new Error('Vui lòng đăng nhập!');
      }

      const id = String(toppingId);

      const ref = doc(
        db,
        'USERS',
        username,
        'TOPPING',
        id
      );

      const snap = await getDoc(ref);

      const current = snap.exists()
        ? { id: snap.id, ...snap.data() }
        : toppings.find((x) => String(x.id) === id) ||
          TOPPINGS.find((x) => String(x.id) === id);

      if (!current) {
        throw new Error(`Không tìm thấy topping có ID: ${id}`);
      }

      const name = String(
        changes.name ?? current.name ?? ''
      ).trim();

      const price = Number(
        changes.price ?? current.price ?? 0
      );

      if (!name) {
        throw new Error('Tên topping không được để trống!');
      }

      if (!Number.isFinite(price) || price < 0) {
        throw new Error('Giá topping không hợp lệ!');
      }

      const normalizedName = name
        .normalize('NFC')
        .replace(/\s+/g, ' ')
        .toLowerCase();

      const duplicated = toppings.some((x) => {
        if (String(x.id) === id) return false;

        const existingName = String(x.name || '')
          .normalize('NFC')
          .replace(/\s+/g, ' ')
          .trim()
          .toLowerCase();

        return existingName === normalizedName;
      });

      if (duplicated) {
        throw new Error('Tên topping đã tồn tại!');
      }

      const updated = {
        ...current,
        ...changes,
        id,
        name,
        price,
        active: true,
        updatedAt: serverTimestamp(),
      };

      await setDoc(ref, updated, { merge: true });

      setToppings((prev) =>
        prev.map((x) =>
          String(x.id) === id
            ? { ...updated, updatedAt: undefined }
            : x
        )
      );

      showToast('Đã cập nhật topping!');
      return updated;
    } catch (error) {
      console.error('Lỗi cập nhật topping:', error);
      showToast(error.message || 'Cập nhật topping thất bại!', 'error');
      throw error;
    }
  };

  // ==========================================
  // XÓA TOPPING (ẨN BẰNG active: false)
  // ==========================================

  const handleDeleteTopping = async (toppingId) => {
    try {
      if (!username) {
        throw new Error('Vui lòng đăng nhập!');
      }

      const id = String(toppingId);

      const ref = doc(
        db,
        'USERS',
        username,
        'TOPPING',
        id
      );

      await setDoc(
        ref,
        {
          active: false,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );

      setToppings((prev) =>
        prev.filter((x) => String(x.id) !== id)
      );

      showToast('Đã xóa topping!');
      return true;
    } catch (error) {
      console.error('Lỗi xóa topping:', error);
      showToast('Không thể xóa topping!', 'error');
      throw error;
    }
  };

  // ==========================================
  // ICON SẢN PHẨM
  // ==========================================

  const getProductIcons = () => ICON_BANK;

  const getAllProductIcons = () => ALL_PRODUCT_ICONS;

  const searchProductIcons = (keyword = '') => {
    const search = String(keyword).trim().toLowerCase();

    if (!search) return ICON_BANK;

    return ICON_BANK
      .map((group) => {
        const groupMatches = group.label
          .toLowerCase()
          .includes(search);

        return {
          ...group,
          icons: groupMatches
            ? group.icons
            : group.icons.filter((icon) =>
                icon.includes(search)
              ),
        };
      })
      .filter((group) => group.icons.length > 0);
  };

  const isValidProductIcon = (icon) =>
    ALL_PRODUCT_ICONS.includes(icon);

  return {
    sizes,
    setSizes,
    toppings,
    setToppings,
    optionsLoading,

    handleUpdateSize,
    handleAddTopping,
    handleUpdateTopping,
    handleDeleteTopping,

    getProductIcons,
    getAllProductIcons,
    searchProductIcons,
    isValidProductIcon,

    ICON_BANK,
    ALL_PRODUCT_ICONS,
  };
}
