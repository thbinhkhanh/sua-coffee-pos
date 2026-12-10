const pad = (n) => String(n).padStart(2, '0');

export const createConfirmCustomerReturnHandler = ({
  username,
  shiftId,
  shiftLoading,
  shiftClosed,
  returningOrder,
  returnQuantities = {},
  returnMethod,
  returnReason,
  todayVN,
  saveRecord,
  setOrders,
  setCustomerReturns,
  setReturningOrder,
  showToast,
}) => {
  return () => {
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
      return showToast(
        'Hóa đơn không có sản phẩm để hoàn trả!',
        'error'
      );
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

    const dateCode = `${pad(now.getDate())}${pad(
      now.getMonth() + 1
    )}${now.getFullYear()}`;

    const timeCode = `${pad(now.getHours())}${pad(
      now.getMinutes()
    )}${pad(now.getSeconds())}`;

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
        order.id === returningOrder.id ? updatedOrder : order
      )
    );

    setCustomerReturns((prev) => [returnRecord, ...prev]);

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
};