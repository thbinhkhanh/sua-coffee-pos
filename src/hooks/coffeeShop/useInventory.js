
import { useEffect, useMemo, useState } from 'react';
import { deleteDoc, doc, serverTimestamp } from 'firebase/firestore';
import { db } from '../../firebase';
import { makeId, todayVN } from '../../utils/formatters';

export default function useInventory({
  username,
  loadCollection,
  saveRecord,
  showToast,
}) {
  const [ingredients, setIngredients] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [purchaseOrders, setPurchaseOrders] = useState([]);
  const [supplierReturns, setSupplierReturns] = useState([]);
  const [supplierPayments, setSupplierPayments] = useState([]);
  const [stockAdjustments, setStockAdjustments] = useState([]);
  const [inventoryLoading, setInventoryLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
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
        const [a, b, c, d, e] = await Promise.all([
          loadCollection('NGUYENLIEU'),
          loadCollection('NHACUNGCAP'),
          loadCollection('PHIEUNHAP'),
          loadCollection('TRAHANG_NCC'),
          loadCollection('THANHTOAN_NCC'),
        ]);

        if (!cancelled) {
          setIngredients(a);
          setSuppliers(b);
          setPurchaseOrders(c);
          setSupplierReturns(d);
          setSupplierPayments(e);
        }
      } catch (error) {
        console.error('Lỗi tải dữ liệu kho:', error);

        if (!cancelled) {
          setIngredients([]);
          setSuppliers([]);
          setPurchaseOrders([]);
          setSupplierReturns([]);
          setSupplierPayments([]);
          showToast('Không tải được dữ liệu kho hàng từ Firestore!', 'error');
        }
      } finally {
        if (!cancelled) setInventoryLoading(false);
      }
    };

    load();

    return () => {
      cancelled = true;
    };
  }, [username]);

  useEffect(() => {
    let cancelled = false;

    if (!username) {
      setStockAdjustments([]);
      return () => {
        cancelled = true;
      };
    }

    loadCollection('DIEUCHINHKHO')
      .then((data) => {
        if (!cancelled) setStockAdjustments(data);
      })
      .catch((error) => {
        console.error('Lỗi tải điều chỉnh tồn kho:', error);

        if (!cancelled) {
          setStockAdjustments([]);
          showToast('Không tải được lịch sử điều chỉnh tồn kho!', 'error');
        }
      });

    return () => {
      cancelled = true;
    };
  }, [username]);

  const handleAddIngredient = async (ingredient) => {
    try {
      const item = {
        ...ingredient,
        id: ingredient.id || makeId('NL'),
        name: String(ingredient.name || '').trim(),
        unit: ingredient.unit || 'kg',
        defaultPrice: Math.max(0, Number(ingredient.defaultPrice) || 0),
        active: true,
        createdAt: serverTimestamp(),
      };

      if (!item.name) {
        showToast('Vui lòng nhập tên nguyên liệu!', 'error');
        return null;
      }

      if (username) await saveRecord('NGUYENLIEU', item);

      setIngredients((prev) => [...prev, item]);
      showToast('Đã thêm nguyên liệu!');
      return item;
    } catch (error) {
      console.error('Lỗi thêm nguyên liệu:', error);
      showToast('Không thể thêm nguyên liệu!', 'error');
      return null;
    }
  };

  const handleUpdateIngredient = async (id, changes) => {
    try {
      const old = ingredients.find((x) => x.id === id);

      if (!old) {
        showToast('Không tìm thấy nguyên liệu!', 'error');
        return null;
      }

      const updated = {
        ...old,
        ...changes,
        id,
        name: String(changes.name ?? old.name).trim(),
        defaultPrice: Math.max(
          0,
          Number(changes.defaultPrice ?? old.defaultPrice) || 0
        ),
      };

      if (!updated.name) {
        showToast('Tên nguyên liệu không được để trống!', 'error');
        return null;
      }

      if (username) await saveRecord('NGUYENLIEU', updated);

      setIngredients((prev) =>
        prev.map((x) => (x.id === id ? updated : x))
      );

      showToast('Đã cập nhật nguyên liệu!');
      return updated;
    } catch (error) {
      console.error('Lỗi cập nhật nguyên liệu:', error);
      showToast('Cập nhật nguyên liệu thất bại!', 'error');
      return null;
    }
  };

  const handleDeleteIngredient = async (ingredientId) => {
    if (!username) {
      showToast('Không xác định được tài khoản!', 'error');
      return false;
    }

    const id = String(ingredientId);
    const deleted = ingredients.find((x) => String(x.id) === id);

    if (!deleted) {
      showToast('Không tìm thấy nguyên liệu cần xóa!', 'error');
      return false;
    }

    setIngredients((prev) =>
      prev.filter((x) => String(x.id) !== id)
    );

    showToast(`Đã xóa nguyên liệu "${deleted.name}"!`);

    try {
      await deleteDoc(doc(db, 'USERS', username, 'NGUYENLIEU', id));
      return true;
    } catch (error) {
      console.error('Lỗi xóa nguyên liệu:', error);

      setIngredients((prev) =>
        prev.some((x) => String(x.id) === id)
          ? prev
          : [...prev, deleted]
      );

      showToast('Xóa nguyên liệu thất bại! Dữ liệu đã được khôi phục.', 'error');
      return false;
    }
  };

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
        showToast('Vui lòng nhập tên nhà cung cấp!', 'error');
        return null;
      }

      if (username) await saveRecord('NHACUNGCAP', item);

      setSuppliers((prev) => [...prev, item]);
      showToast('Đã thêm nhà cung cấp!');
      return item;
    } catch (error) {
      console.error('Lỗi thêm nhà cung cấp:', error);
      showToast('Không thể thêm nhà cung cấp!', 'error');
      return null;
    }
  };

  const handleUpdateSupplier = async (id, changes) => {
    try {
      const old = suppliers.find((x) => x.id === id);

      if (!old) {
        showToast('Không tìm thấy nhà cung cấp!', 'error');
        return null;
      }

      const updated = {
        ...old,
        ...changes,
        id,
        name: String(changes.name ?? old.name).trim(),
      };

      if (!updated.name) {
        showToast('Tên nhà cung cấp không được để trống!', 'error');
        return null;
      }

      if (username) await saveRecord('NHACUNGCAP', updated);

      setSuppliers((prev) =>
        prev.map((x) => (x.id === id ? updated : x))
      );

      showToast('Đã cập nhật nhà cung cấp!');
      return updated;
    } catch (error) {
      console.error('Lỗi cập nhật nhà cung cấp:', error);
      showToast('Cập nhật nhà cung cấp thất bại!', 'error');
      return null;
    }
  };

  const handleDeleteSupplier = async (supplierId) => {
    if (!username) {
      showToast('Không xác định được tài khoản!', 'error');
      return false;
    }

    const id = String(supplierId);
    const deleted = suppliers.find((x) => String(x.id) === id);

    if (!deleted) {
      showToast('Không tìm thấy nhà cung cấp cần xóa!', 'error');
      return false;
    }

    setSuppliers((prev) =>
      prev.filter((x) => String(x.id) !== id)
    );

    showToast(`Đã xóa nhà cung cấp "${deleted.name}"!`);

    try {
      await deleteDoc(doc(db, 'USERS', username, 'NHACUNGCAP', id));
      return true;
    } catch (error) {
      console.error('Lỗi xóa nhà cung cấp:', error);

      setSuppliers((prev) =>
        prev.some((x) => String(x.id) === id)
          ? prev
          : [...prev, deleted]
      );

      showToast('Xóa nhà cung cấp thất bại! Dữ liệu đã được khôi phục.', 'error');
      return false;
    }
  };

  const stock = useMemo(
    () =>
      ingredients.map((ingredient) => {
        let imported = 0;
        let returned = 0;

        purchaseOrders.forEach((po) =>
          po.items?.forEach((item) => {
            const matches =
              item.ingredientId === ingredient.id ||
              (!item.ingredientId && item.name === ingredient.name);

            if (matches) imported += Number(item.qty) || 0;
          })
        );

        supplierReturns.forEach((ret) => {
          const po = purchaseOrders.find((x) => x.id === ret.poId);

          po?.items?.forEach((item) => {
            const matches =
              item.ingredientId === ingredient.id ||
              (!item.ingredientId && item.name === ingredient.name);

            if (matches) {
              returned += Math.min(
                Number(item.returnedQty) || 0,
                Number(item.qty) || 0
              );
            }
          });
        });

        const quantity = Math.max(0, imported - returned);

        return {
          ...ingredient,
          imported,
          returned,
          quantity,
          stockValue:
            quantity * (Number(ingredient.defaultPrice) || 0),
        };
      }),
    [ingredients, purchaseOrders, supplierReturns]
  );

  const inventory = useMemo(
    () =>
      stock.map((item) => {
        const adjustment = stockAdjustments
          .filter((x) => x.ingredientId === item.id)
          .reduce(
            (sum, x) =>
              sum +
              (x.type === 'decrease'
                ? -Number(x.quantity)
                : Number(x.quantity)),
            0
          );

        return {
          ...item,
          adjustment,
          quantity: Math.max(0, item.quantity + adjustment),
        };
      }),
    [stock, stockAdjustments]
  );

  // ĐIỀU CHỈNH TỒN KHO
  const handleStockAdjustment = async ({
    ingredientId,
    quantity,
    reason,
    type = 'increase',
  }) => {
    try {
      const qty = Number(quantity);

      if (!ingredientId || !Number.isFinite(qty) || qty <= 0) {
        showToast('Vui lòng chọn nguyên liệu và nhập số lượng hợp lệ!', 'error');
        return null;
      }

      // ID dạng DC-ngàythángnăm-giờphútgiây
      const now = new Date();

      const dateId = [
        String(now.getDate()).padStart(2, '0'),
        String(now.getMonth() + 1).padStart(2, '0'),
        now.getFullYear(),
      ].join('') +
        '-' +
        [
          String(now.getHours()).padStart(2, '0'),
          String(now.getMinutes()).padStart(2, '0'),
          String(now.getSeconds()).padStart(2, '0'),
        ].join('');

      const record = {
        id: `DC-${dateId}`,
        ingredientId,
        quantity: qty,
        type,
        reason: reason || 'Điều chỉnh tồn kho',
        date: todayVN(),
      };

      if (username) {
        await saveRecord('DIEUCHINHKHO', record);
      }

      setStockAdjustments((prev) => [record, ...prev]);
      showToast('Đã điều chỉnh tồn kho!');
      return record;
    } catch (error) {
      console.error('Lỗi điều chỉnh tồn kho:', error);
      showToast('Điều chỉnh tồn kho thất bại!', 'error');
      return null;
    }
  };

  return {
    ingredients,
    setIngredients,
    suppliers,
    setSuppliers,
    purchaseOrders,
    setPurchaseOrders,
    supplierReturns,
    setSupplierReturns,
    supplierPayments,
    setSupplierPayments,
    stockAdjustments,
    setStockAdjustments,
    inventoryLoading,
    stock,
    inventory,
    handleAddIngredient,
    handleUpdateIngredient,
    handleDeleteIngredient,
    handleAddSupplier,
    handleUpdateSupplier,
    handleDeleteSupplier,
    handleStockAdjustment,
  };
}
