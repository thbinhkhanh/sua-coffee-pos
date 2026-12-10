const parseMoney = (value) =>
  Number(String(value ?? '').replace(/\D/g, '')) || 0;

const pad = (value) => String(value).padStart(2, '0');

export const createConfirmPaymentHandler = ({
  username,
  shiftId,
  shiftLoading,
  shiftClosed,
  cart = [],
  cartTotal = 0,
  payMethod,
  cashGiven,
  mixedCash,
  discount = 0,
  makeId,
  todayVN,
  saveRecord,
  setOrders,
  setCart,
  setDiscount,
  setIsCheckoutOpen,
  showToast,
}) => {
  return () => {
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

    const cashGivenValue = parseMoney(cashGiven);
    const mixedCashValue = parseMoney(mixedCash);

    let payments = [];

    if (payMethod === 'cash') {
      if (cashGivenValue < cartTotal) {
        return showToast('Tiền khách đưa chưa đủ!', 'error');
      }

      payments = [{ method: 'cash', amount: cartTotal }];
    } else if (payMethod === 'transfer') {
      payments = [{ method: 'transfer', amount: cartTotal }];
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
};