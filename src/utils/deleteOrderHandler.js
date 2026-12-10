import { doc, writeBatch } from 'firebase/firestore';

export const createDeleteOrderHandler = ({
  db,
  username,
  orders = [],
  customerReturns = [],
  setOrders,
  setCustomerReturns,
  showToast,
}) => {
  return async (order) => {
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
    const deletedOrder =
      orders.find((o) => String(o.id) === orderId) || order;

    const relatedReturns = customerReturns.filter(
      (r) => String(r.orderId) === orderId
    );

    try {
      // 1. CẬP NHẬT GIAO DIỆN NGAY
      setOrders((prev) =>
        prev.filter((o) => String(o.id) !== orderId)
      );

      setCustomerReturns((prev) =>
        prev.filter((r) => String(r.orderId) !== orderId)
      );

      // 2. XÓA FIRESTORE SAU
      const batch = writeBatch(db);

      batch.delete(
        doc(db, 'USERS', username, 'DONHANG', orderId)
      );

      relatedReturns.forEach((r) => {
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
      setOrders((prev) => {
        const exists = prev.some(
          (o) => String(o.id) === orderId
        );

        return exists ? prev : [deletedOrder, ...prev];
      });

      setCustomerReturns((prev) => {
        const existingIds = new Set(
          prev.map((r) => String(r.id))
        );

        const restoreReturns = relatedReturns.filter(
          (r) => !existingIds.has(String(r.id))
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
};