
export const createHandleCollectOrderPayment = ({
  username,
  shiftId,
  shiftLoading,
  shiftClosed,
  orders,
  saveRecord,
  setOrders,
  showToast,
  todayVN,
}) => {
  return async ({
    order,
    payments = [],
    collectedAmount = 0,
  }) => {
    try {
      if (!username) {
        showToast('Vui lòng đăng nhập!', 'error');
        return false;
      }

      if (shiftLoading || shiftClosed || !shiftId) {
        showToast(
          'Ca làm việc đã chốt hoặc chưa sẵn sàng!',
          'error'
        );
        return false;
      }

      if (!order?.id) {
        showToast('Không tìm thấy hóa đơn!', 'error');
        return false;
      }

      const currentOrder = orders.find(
        (item) => item.id === order.id
      );

      if (!currentOrder) {
        showToast('Hóa đơn không tồn tại!', 'error');
        return false;
      }

      // Tính khoản nợ hiện tại.
      const fallbackDebt = Math.max(
        0,
        (currentOrder.items || []).reduce(
          (sum, item) =>
            sum +
            Number(item.unitPrice || 0) *
              Number(item.qty || 0),
          0
        ) -
          (Number(currentOrder.discount) || 0) -
          (Number(currentOrder.paidAmount) || 0)
      );

      const debtValue = currentOrder.debtAmount;

      const currentDebt = Math.max(
        0,
        debtValue !== undefined &&
          debtValue !== null &&
          Number.isFinite(Number(debtValue))
          ? Number(debtValue)
          : fallbackDebt
      );

      const amount = Number(collectedAmount) || 0;

      if (amount <= 0 || amount > currentDebt) {
        showToast('Số tiền thu không hợp lệ!', 'error');
        return false;
      }

      // Kiểm tra tổng tiền thanh toán.
      const paymentTotal = payments.reduce(
        (sum, payment) =>
          sum + (Number(payment.amount) || 0),
        0
      );

      if (paymentTotal !== amount) {
        showToast(
          'Tổng tiền thanh toán không khớp!',
          'error'
        );
        return false;
      }

      // Kiểm tra phương thức thanh toán.
      if (
        payments.some(
          (payment) =>
            !['cash', 'transfer', 'bank_transfer'].includes(
              payment.method
            ) ||
            !(Number(payment.amount) > 0)
        )
      ) {
        showToast(
          'Phương thức thanh toán không hợp lệ!',
          'error'
        );
        return false;
      }

      const newPayments = payments.map((payment) => ({
        method: payment.method,
        amount: Number(payment.amount),
        shiftId,
        date: todayVN(),
        time: new Date().toLocaleTimeString('vi-VN', {
          hour: '2-digit',
          minute: '2-digit',
        }),
      }));

      const paidAmount =
        (Number(currentOrder.paidAmount) || 0) + amount;

      const debtAmount = Math.max(
        0,
        currentDebt - amount
      );

      const paymentStatus =
        debtAmount <= 0 ? 'paid' : 'unpaid';

      const updatedOrder = {
        ...currentOrder,
        payments: [
          ...(currentOrder.payments || []),
          ...newPayments,
        ],
        paidAmount,
        debtAmount,
        paymentStatus,
        status: paymentStatus,
      };

      // Thông báo ngay.
      showToast('Đang ghi nhận thanh toán...');

      // Lưu Firestore ở nền.
      Promise.resolve()
        .then(() => saveRecord('DONHANG', updatedOrder))
        .then(() => {
          setOrders((prev) =>
            prev.map((item) =>
              item.id === updatedOrder.id
                ? updatedOrder
                : item
            )
          );

          showToast(
            debtAmount <= 0
              ? `Đã thu đủ tiền hóa đơn ${order.id}!`
              : `Đã thu ${amount.toLocaleString('vi-VN')} ₫. Hóa đơn còn nợ ${debtAmount.toLocaleString('vi-VN')} ₫!`
          );
        })
        .catch((error) => {
          console.error(
            'Lỗi lưu thanh toán hóa đơn:',
            error
          );

          showToast(
            'Lưu thanh toán thất bại! Vui lòng kiểm tra lại hóa đơn.',
            'error'
          );
        });

      // Trả kết quả ngay, không chờ Firestore.
      return true;
    } catch (error) {
      console.error('Lỗi thu tiền hóa đơn:', error);
      showToast('Thu tiền hóa đơn thất bại!', 'error');
      return false;
    }
  };
};
