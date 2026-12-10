
import { useEffect, useMemo, useState } from 'react';

import {
  doc,
  getDoc,
  setDoc,
  serverTimestamp,
  writeBatch,
} from 'firebase/firestore';

import { db } from '../../firebase';

// TẠO MÃ CA MỚI: CA-DDMMYYYY-HHMMSS
const makeShiftId = () => {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');

  const date = `${pad(now.getDate())}${pad(now.getMonth() + 1)}${now.getFullYear()}`;
  const time = `${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;

  return `CA-${date}-${time}`;
};

// CHUYỂN MÃ CA CŨ SANG ĐỊNH DẠNG MỚI
const formatShiftId = (id) => {
  if (!id) return '';

  const match = String(id).match(/^CA-(\d{13})-\d+$/);

  if (!match) return id;

  const date = new Date(Number(match[1]));

  if (Number.isNaN(date.getTime())) return id;

  const pad = (n) => String(n).padStart(2, '0');

  const day = pad(date.getDate());
  const month = pad(date.getMonth() + 1);
  const year = date.getFullYear();

  const hours = pad(date.getHours());
  const minutes = pad(date.getMinutes());
  const seconds = pad(date.getSeconds());

  return `CA-${day}${month}${year}-${hours}${minutes}${seconds}`;
};

// CHUYỂN GIÁ TRỊ THÀNH SỐ
const digits = (value) =>
  Number(String(value ?? '').replace(/[^\d]/g, '')) || 0;

export default function useShift({
  username,
  loadCollection,
  showToast,
  orders,
  customerReturns,
  supplierPayments,
}) {
  const [openingCash, setOpeningCashState] = useState(1000000);
  const [actualCashCounted, setActualCashCounted] = useState('');
  const [shiftClosed, setShiftClosed] = useState(true);
  const [currentShift, setCurrentShift] = useState(null);
  const [shiftId, setShiftId] = useState(null);
  const [shiftHistory, setShiftHistory] = useState([]);
  const [shiftLoading, setShiftLoading] = useState(true);
  const [newShiftOpeningCash, setNewShiftOpeningCash] = useState(0);

  // TẢI CA LÀM VIỆC
  useEffect(() => {
    let cancelled = false;

    const load = async () => {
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

        const [snap, history] = await Promise.all([
          getDoc(currentRef),
          loadCollection('LICHSU_CHOTCA'),
        ]);

        let current;

        if (snap.exists()) {
          // GIỮ MÃ GỐC ĐỂ KHÔNG MẤT LIÊN KẾT HÓA ĐƠN
          current = snap.data();
        } else {
          // TẠO CA MẶC ĐỊNH
          const now = new Date();

          current = {
            id: makeShiftId(),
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
          (history || []).sort((a, b) =>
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
        if (!cancelled) setShiftLoading(false);
      }
    };

    load();

    return () => {
      cancelled = true;
    };
  }, [username]);

  // KIỂM TRA DỮ LIỆU THUỘC CA
  const belongs = (record) =>
    record.shiftId === shiftId ||
    record.shiftId === currentShift?.legacyShiftId ||
    (currentShift?.includeLegacy && !record.shiftId);

  const shiftOrders = useMemo(
    () => orders.filter((x) => x.status === 'paid' && belongs(x)),
    [orders, shiftId, currentShift]
  );

  const shiftReturns = useMemo(
    () => customerReturns.filter(belongs),
    [customerReturns, shiftId, currentShift]
  );

  const shiftPayments = useMemo(
    () => supplierPayments.filter(belongs),
    [supplierPayments, shiftId, currentShift]
  );

  // TÍNH TOÁN DOANH THU VÀ TIỀN MẶT
  const shiftMetrics = useMemo(() => {
    let grossSales = 0;
    let totalDiscount = 0;
    let cashSales = 0;
    let transferSales = 0;

    shiftOrders.forEach((ord) => {
      grossSales += (ord.items || []).reduce(
        (sum, item) => sum + item.unitPrice * item.qty,
        0
      );

      totalDiscount += Number(ord.discount) || 0;

      (ord.payments || []).forEach((p) => {
        if (p.method === 'cash') {
          cashSales += Number(p.amount) || 0;
        }

        if (
          p.method === 'transfer' ||
          p.method === 'bank_transfer'
        ) {
          transferSales += Number(p.amount) || 0;
        }
      });
    });

    const totalCustomerRefunds = shiftReturns.reduce(
      (sum, x) => sum + (Number(x.amount) || 0),
      0
    );

    const cashCustomerRefunds = shiftReturns
      .filter((x) => x.method === 'cash')
      .reduce((sum, x) => sum + (Number(x.amount) || 0), 0);

    const cashPaidToSuppliersFromShift = shiftPayments
      .filter((x) => x.method === 'cash' && x.fromShiftCash)
      .reduce((sum, x) => sum + (Number(x.amount) || 0), 0);

    return {
      grossSales,
      totalDiscount,
      totalCustomerRefunds,
      netSales: grossSales - totalDiscount - totalCustomerRefunds,
      orderCount: shiftOrders.length,
      cashSales,
      transferSales,
      cashCustomerRefunds,
      cashPaidToSuppliersFromShift,
      expectedCashInDrawer:
        openingCash +
        cashSales -
        cashCustomerRefunds -
        cashPaidToSuppliersFromShift,
    };
  }, [shiftOrders, shiftReturns, shiftPayments, openingCash]);

  // CẬP NHẬT TIỀN ĐẦU CA
  const updateOpeningCash = async (value) => {
    const amount = digits(value);

    setOpeningCashState(amount);

    if (!username || !shiftId || shiftClosed) return;

    try {
      await setDoc(
        doc(db, 'USERS', username, 'CA_LAM_VIEC', 'current'),
        {
          openingCash: amount,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
    } catch (error) {
      console.error('Lỗi cập nhật tiền đầu ca:', error);
      showToast('Không thể cập nhật tiền đầu ca!', 'error');
    }
  };

  // CHỐT CA
  const closeShift = async () => {
    if (!username || !shiftId) {
      showToast('Không xác định được ca làm việc!', 'error');
      return false;
    }

    if (shiftClosed || shiftLoading) {
      showToast('Ca làm việc không ở trạng thái mở!', 'error');
      return false;
    }

    if (actualCashCounted === '') {
      showToast('Vui lòng nhập số tiền kiểm kê!', 'error');
      return false;
    }

    const now = new Date();
    const actual = digits(actualCashCounted);

    // MÃ MỚI DÙNG ĐỂ LƯU LỊCH SỬ
    const displayId = formatShiftId(shiftId);

    const snapshot = {
      id: displayId,

      // GIỮ MÃ CŨ ĐỂ ĐỐI CHIẾU HÓA ĐƠN ĐÃ PHÁT SINH
      legacyShiftId:
        shiftId !== displayId
          ? shiftId
          : currentShift?.legacyShiftId || null,

      openingCash,
      includeLegacy: currentShift?.includeLegacy || false,

      grossSales: shiftMetrics.grossSales,
      totalDiscount: shiftMetrics.totalDiscount,
      totalCustomerRefunds: shiftMetrics.totalCustomerRefunds,

      cashSales: shiftMetrics.cashSales,
      transferSales: shiftMetrics.transferSales,
      cashCustomerRefunds: shiftMetrics.cashCustomerRefunds,
      cashPaidToSuppliersFromShift:
        shiftMetrics.cashPaidToSuppliersFromShift,

      expectedCashInDrawer: shiftMetrics.expectedCashInDrawer,
      actualCashCounted: actual,

      cashDifference:
        actual - shiftMetrics.expectedCashInDrawer,

      netSales: shiftMetrics.netSales,
      orderCount: shiftMetrics.orderCount,

      status: 'closed',
      startedAt: currentShift?.startedAt || now.toISOString(),
      closedAt: now.toISOString(),
    };

    try {
      const batch = writeBatch(db);

      // LƯU LỊCH SỬ VỚI MÃ CA MỚI
      batch.set(
        doc(
          db,
          'USERS',
          username,
          'LICHSU_CHOTCA',
          displayId
        ),
        {
          ...snapshot,
          createdAt: serverTimestamp(),
        }
      );

      // CẬP NHẬT CA HIỆN TẠI VỚI MÃ CA MỚI
      batch.set(
        doc(db, 'USERS', username, 'CA_LAM_VIEC', 'current'),
        {
          ...snapshot,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );

      await batch.commit();

      setShiftHistory((prev) => [
        snapshot,
        ...prev.filter(
          (x) =>
            x.id !== displayId &&
            x.legacyShiftId !== shiftId
        ),
      ]);

      setCurrentShift(snapshot);
      setActualCashCounted(String(actual));
      setShiftClosed(true);

      showToast('Chốt ca thành công!');

      return snapshot;
    } catch (error) {
      console.error('Lỗi chốt ca:', error);
      showToast('Chốt ca thất bại!', 'error');
      return false;
    }
  };

  // MỞ CA MỚI
  const startNewShift = async () => {
    if (!username) {
      showToast('Vui lòng đăng nhập!', 'error');
      return false;
    }

    if (!shiftClosed) {
      showToast('Ca hiện tại chưa được chốt!', 'error');
      return false;
    }

    const now = new Date();

    const current = {
      id: makeShiftId(),
      openingCash: digits(newShiftOpeningCash),
      actualCashCounted: '',
      status: 'open',
      startedAt: now.toISOString(),
      includeLegacy: false,
    };

    try {
      await setDoc(
        doc(db, 'USERS', username, 'CA_LAM_VIEC', 'current'),
        {
          ...current,
          updatedAt: serverTimestamp(),
        }
      );

      setCurrentShift(current);
      setShiftId(current.id);
      setOpeningCashState(current.openingCash);
      setActualCashCounted('');
      setShiftClosed(false);
      setNewShiftOpeningCash(0);

      showToast('Đã mở ca làm việc mới!');

      return current;
    } catch (error) {
      console.error('Lỗi mở ca mới:', error);
      showToast('Không thể mở ca mới!', 'error');
      return false;
    }
  };

  return {
    openingCash,
    setOpeningCash: updateOpeningCash,

    actualCashCounted,
    setActualCashCounted,

    shiftClosed,
    setShiftClosed,

    currentShift,
    shiftId,

    // MÃ CA DÙNG ĐỂ HIỂN THỊ
    shiftDisplayId: formatShiftId(shiftId),

    shiftHistory,
    shiftLoading,

    newShiftOpeningCash,
    setNewShiftOpeningCash,

    shiftMetrics,
    closeShift,
    startNewShift,
  };
}
