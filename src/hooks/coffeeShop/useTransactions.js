import { useEffect, useState } from 'react';
import { deleteDoc, doc, writeBatch } from 'firebase/firestore';
import { db } from '../../firebase';

export default function useTransactions({
  username, loadCollection, showToast,
}) {
  const [orders, setOrders] = useState([]);
  const [customerReturns, setCustomerReturns] = useState([]);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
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
          setOrders(orderData.sort((a, b) => String(b.id).localeCompare(String(a.id))));
          setCustomerReturns(returnData.sort((a, b) => String(b.id).localeCompare(String(a.id))));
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
    load();
    return () => { cancelled = true; };
  }, [username]);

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
    const deletedOrder = orders.find((o) => String(o.id) === orderId) || order;
    const relatedReturns = customerReturns.filter((r) => String(r.orderId) === orderId);

    try {
      setOrders((prev) => prev.filter((o) => String(o.id) !== orderId));
      setCustomerReturns((prev) => prev.filter((r) => String(r.orderId) !== orderId));

      const batch = writeBatch(db);
      batch.delete(doc(db, 'USERS', username, 'DONHANG', orderId));
      relatedReturns.forEach((r) => {
        batch.delete(doc(db, 'USERS', username, 'TRAHANG_KHACH', String(r.id)));
      });
      await batch.commit();
      showToast(`Đã xóa hóa đơn ${orderId}`, 'success');
    } catch (error) {
      console.error('Lỗi xóa hóa đơn:', error);
      setOrders((prev) => prev.some((o) => String(o.id) === orderId)
        ? prev : [deletedOrder, ...prev]);
      setCustomerReturns((prev) => {
        const ids = new Set(prev.map((r) => String(r.id)));
        return [...prev, ...relatedReturns.filter((r) => !ids.has(String(r.id)))];
      });
      showToast('Xóa Firestore thất bại! Dữ liệu đã được khôi phục.', 'error');
      throw error;
    }
  };

  return {
    orders, setOrders, customerReturns, setCustomerReturns, handleDeleteOrder,
  };
}
