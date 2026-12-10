import { useMemo, useState } from 'react';
import { makeId, todayVN } from '../../utils/formatters';

const digits = (value) => Number(String(value ?? '').replace(/[^\d]/g, '')) || 0;

export default function useCart({
  username, shiftLoading, shiftClosed, shiftId, cart, setCart,
  discount, setDiscount, sizes, customSize, setCustomSize,
  customSugar, setCustomSugar, customIce, setCustomIce,
  customToppings, setCustomToppings, customNote, setCustomNote,
  customizingProduct, setCustomizingProduct, toppings,
  cartTotal, setOrders, orders, setCustomerReturns, customerReturns,
  returningOrder, setReturningOrder, returnQuantities, setReturnQuantities,
  returnMethod, setReturnMethod, returnReason, setReturnReason,
  payMethod, setPayMethod, cashGiven, setCashGiven,
  mixedCash, setMixedCash, showToast, saveRecord,
}) {
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);

  const [returningOrderState, setReturningOrderState] = useState(null);
  // returningOrder is maintained by the caller-facing return state below.
  const [isCustomerReturnOpen, setIsCustomerReturnOpen] = useState(false);

  const cartSubtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.unitPrice * item.qty, 0),
    [cart]
  );

  const openCustomizeModal = (product) => {
    setCustomizingProduct(product);
    setCustomSize('S');
    setCustomSugar('100%');
    setCustomIce('100%');
    setCustomToppings([]);
    setCustomNote('');
  };

  const toggleTopping = (topping) => {
    setCustomToppings((prev) => prev.some((x) => x.id === topping.id)
      ? prev.filter((x) => x.id !== topping.id)
      : [...prev, topping]);
  };

  const handleAddToCart = () => {
    if (!customizingProduct) return;
    const size = sizes.find((x) => x.id === customSize);
    const toppingPrice = customToppings.reduce((sum, x) => sum + (Number(x.price) || 0), 0);
    const unitPrice = (Number(customizingProduct.basePrice) || 0) +
      (Number(size?.extraPrice) || 0) + toppingPrice;
    const item = {
      cartId: makeId('CART'), productId: customizingProduct.id,
      name: customizingProduct.name, size: customSize,
      sugar: customSugar, ice: customIce,
      toppings: customToppings.map((x) => x.name),
      note: customNote, unitPrice, qty: 1,
    };
    setCart((prev) => [...prev, item]);
    setCustomizingProduct(null);
    showToast(`Đã thêm ${item.name} vào giỏ hàng!`);
  };

  const updateCartQty = (id, delta) => {
    setCart((prev) => prev.map((x) => x.cartId === id
      ? { ...x, qty: x.qty + delta } : x).filter((x) => x.qty > 0));
  };

  const handleOpenCheckout = () => {
    if (shiftLoading || shiftClosed || !shiftId) {
      showToast('Ca làm việc chưa được mở. Vui lòng mở ca trước khi thanh toán!', 'error');
      return;
    }
    if (!cart.length) return;
    setPayMethod('cash');
    setCashGiven(String(cartTotal));
    setMixedCash(String(Math.floor(cartTotal / 2)));
    setIsCheckoutOpen(true);
  };

  const handleConfirmPayment = async () => {
    if (shiftLoading || shiftClosed || !shiftId) {
      showToast('Ca làm việc chưa được mở!', 'error'); return null;
    }
    if (!cart.length) return null;
    let payments = [];
    if (payMethod === 'cash') {
      if (digits(cashGiven) < cartTotal) {
        showToast('Tiền khách đưa chưa đủ!', 'error'); return null;
      }
      payments = [{ method: 'cash', amount: cartTotal }];
    } else if (payMethod === 'transfer') {
      payments = [{ method: 'transfer', amount: cartTotal }];
    } else {
      const cash = digits(mixedCash);
      if (cash <= 0 || cash >= cartTotal) {
        showToast('Số tiền mặt không hợp lệ!', 'error'); return null;
      }
      payments = [
        { method: 'cash', amount: cash },
        { method: 'transfer', amount: cartTotal - cash },
      ];
    }

    const now = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    const id = `ORD-${pad(now.getDate())}${pad(now.getMonth() + 1)}${now.getFullYear()}-${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
    const order = {
      id, shiftId, date: todayVN(),
      time: now.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
      hour: now.getHours(),
      items: cart.map((item) => ({
        id: makeId('ITEM'), productId: item.productId, name: item.name,
        size: item.size, toppings: item.toppings, qty: item.qty,
        unitPrice: item.unitPrice, returnedQty: 0,
      })),
      discount: Number(discount) || 0, payments, status: 'paid',
    };

    setOrders((prev) => [order, ...prev]);
    setCart([]);
    setDiscount(0);
    setIsCheckoutOpen(false);

    if (username) {
      try { await saveRecord('DONHANG', order); }
      catch (error) {
        console.error('Lỗi lưu hóa đơn:', error);
        showToast('Hóa đơn đã tạo trên giao diện nhưng lưu Firestore thất bại!', 'error');
        return order;
      }
    }
    showToast('Thanh toán thành công!');
    return order;
  };

  const openCustomerReturnModal = (order) => {
    setReturningOrder(order);
    setReturnQuantities(Object.fromEntries((order.items || []).map((x) => [x.id, 0])));
    setReturnMethod('cash');
    setReturnReason('Làm sai món / Nhầm công thức');
    setIsCustomerReturnOpen(true);
  };

  const handleConfirmCustomerReturn = async () => {
    if (!returningOrder) return null;
    if (shiftLoading || shiftClosed || !shiftId) {
      showToast('Ca làm việc chưa được mở!', 'error'); return null;
    }
    const returned = [];
    let amount = 0;
    const updatedItems = (returningOrder.items || []).map((item) => {
      const remaining = Math.max(0, Number(item.qty) - (Number(item.returnedQty) || 0));
      const qty = Math.min(Math.max(0, Number(returnQuantities[item.id]) || 0), remaining);
      if (qty > 0) {
        amount += qty * Number(item.unitPrice || 0);
        returned.push(`${item.name} x${qty}`);
      }
      return { ...item, returnedQty: (Number(item.returnedQty) || 0) + qty };
    });
    if (!returned.length || amount <= 0) {
      showToast('Vui lòng chọn món và số lượng cần hoàn!', 'error'); return null;
    }
    const updatedOrder = { ...returningOrder, items: updatedItems };
    const now = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    const record = {
      id: `RET-${pad(now.getDate())}${pad(now.getMonth() + 1)}${now.getFullYear()}-${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`,
      shiftId, orderId: returningOrder.id, date: todayVN(),
      time: now.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
      itemsText: returned.join(', '), amount, method: returnMethod, reason: returnReason,
    };
    setOrders((prev) => prev.map((x) => x.id === updatedOrder.id ? updatedOrder : x));
    setCustomerReturns((prev) => [record, ...prev]);
    if (username) {
      Promise.all([
        saveRecord('DONHANG', updatedOrder),
        saveRecord('TRAHANG_KHACH', record),
      ]).catch((error) => {
        console.error('Lỗi lưu hoàn tiền khách:', error);
        showToast('Không lưu được phiếu hoàn tiền lên Firestore!', 'error');
      });
    }
    setReturningOrder(null);
    setIsCustomerReturnOpen(false);
    showToast('Đã xác nhận hoàn tiền cho khách!');
    return record;
  };

  return {
    cartSubtotal, isCheckoutOpen, setIsCheckoutOpen,
    openCustomizeModal, toggleTopping, handleAddToCart, updateCartQty,
    handleOpenCheckout, handleConfirmPayment,
    openCustomerReturnModal, handleConfirmCustomerReturn,
    isCustomerReturnOpen, setIsCustomerReturnOpen,
  };
}
