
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

  // THÔNG TIN PHỤC VỤ
  checkoutOrderInfo = {
    orderType: 'dine_in',
    tableNumber: '01',
  },

  makeId,
  todayVN,
  saveRecord,
  setOrders,
  setCart,
  setDiscount,
  setIsCheckoutOpen,
  showToast,
}) => {
  return ({ deferPayment = false } = {}) => {
    // Không cho tạo đơn khi ca đã chốt hoặc chưa sẵn sàng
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

    // ==========================================
    // 1. THÔNG TIN PHỤC VỤ
    // ==========================================

    const orderType =
      checkoutOrderInfo?.orderType === 'takeaway'
        ? 'takeaway'
        : 'dine_in';

    const tableNumber =
      orderType === 'dine_in'
        ? String(checkoutOrderInfo?.tableNumber || '').trim()
        : '';

    if (orderType === 'dine_in' && !tableNumber) {
      showToast('Vui lòng chọn số bàn!', 'error');
      return;
    }

    // ==========================================
    // 2. XỬ LÝ THANH TOÁN
    // ==========================================

    const cashGivenValue = parseMoney(cashGiven);
    const mixedCashValue = parseMoney(mixedCash);

    let payments = [];

    // Chỉ kiểm tra tiền khi khách thanh toán ngay
    if (!deferPayment) {
      if (payMethod === 'cash') {
        if (cashGivenValue < cartTotal) {
          showToast('Tiền khách đưa chưa đủ!', 'error');
          return;
        }

        payments = [
          {
            method: 'cash',
            amount: cartTotal,
          },
        ];
      } else if (payMethod === 'transfer') {
        payments = [
          {
            method: 'transfer',
            amount: cartTotal,
          },
        ];
      } else {
        const cash = mixedCashValue;

        if (cash <= 0 || cash >= cartTotal) {
          showToast(
            'Số tiền mặt kết hợp không hợp lệ!',
            'error'
          );
          return;
        }

        payments = [
          {
            method: 'cash',
            amount: cash,
          },
          {
            method: 'transfer',
            amount: cartTotal - cash,
          },
        ];
      }
    }

    // ==========================================
    // 3. TẠO MÃ ĐƠN HÀNG
    // ==========================================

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

    // ==========================================
    // 4. TRẠNG THÁI THANH TOÁN
    // ==========================================

    const paidAmount = deferPayment ? 0 : cartTotal;
    const debtAmount = Math.max(0, cartTotal - paidAmount);

    const paymentStatus = deferPayment
      ? 'unpaid'
      : 'paid';

    // ==========================================
    // 5. TẠO HÓA ĐƠN
    // ==========================================

    const order = {
      id,
      shiftId,

      // THÔNG TIN PHỤC VỤ
      orderType,
      tableNumber,

      // THÔNG TIN THỜI GIAN
      date: todayVN(),

      time: now.toLocaleTimeString('vi-VN', {
        hour: '2-digit',
        minute: '2-digit',
      }),

      hour: now.getHours(),

      // CHI TIẾT SẢN PHẨM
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

      // THÔNG TIN TIỀN
      discount: Number(discount) || 0,

      // THÔNG TIN THANH TOÁN
      payments,
      paymentStatus,
      paidAmount,
      debtAmount,

      // TƯƠNG THÍCH VỚI CÁCH KIỂM TRA STATUS CŨ
      status: paymentStatus,
    };

    // ==========================================
    // 6. CẬP NHẬT STATE
    // ==========================================

    setOrders((prev) => [order, ...prev]);
    setCart([]);
    setDiscount(0);
    setIsCheckoutOpen(false);

    // ==========================================
    // 7. LƯU FIRESTORE
    // ==========================================

    if (username) {
      saveRecord('DONHANG', order).catch((error) => {
        console.error('Lỗi lưu đơn hàng:', error);

        showToast(
          'Đơn đã tạo nhưng lưu Firestore thất bại!',
          'error'
        );
      });
    }

    // ==========================================
    // 8. THÔNG BÁO
    // ==========================================

    if (deferPayment) {
      showToast(`Đã lưu hóa đơn ${id} - Chưa thanh toán!`);
    } else {
      showToast(`Thanh toán thành công đơn ${id}`);
    }
  };
};
