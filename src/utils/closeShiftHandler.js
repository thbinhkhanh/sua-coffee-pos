import {
  doc,
  writeBatch,
  serverTimestamp,
} from 'firebase/firestore';

export const createCloseShiftHandler = ({
  db,
  username,
  shiftId,
  currentShift,
  openingCash,
  actualCashCounted,
  shiftMetrics,
  shiftLoading,
  shiftClosed,
  setShiftHistory,
  setCurrentShift,
  setActualCashCounted,
  setShiftClosed,
  showToast,
}) => {
  return async () => {
    if (!username || !shiftId) {
      return showToast(
        'Không xác định được ca làm việc!',
        'error'
      );
    }

    if (shiftLoading || shiftClosed) return;

    const actual = Number(
      String(actualCashCounted).replace(/\D/g, '')
    );

    if (
      actualCashCounted === '' ||
      !Number.isFinite(actual) ||
      actual < 0
    ) {
      return showToast(
        'Vui lòng nhập số tiền thực đếm hợp lệ!',
        'error'
      );
    }

    const now = new Date();

    const difference =
      actual - shiftMetrics.expectedCashInDrawer;

    const snapshot = {
      id: shiftId,
      openingCash,
      includeLegacy: currentShift?.includeLegacy === true,

      grossSales: shiftMetrics.grossSales,
      totalDiscount: shiftMetrics.totalDiscount,
      totalCustomerRefunds: shiftMetrics.totalCustomerRefunds,

      cashSales: shiftMetrics.cashSales,
      transferSales: shiftMetrics.transferSales,
      cashCustomerRefunds: shiftMetrics.cashCustomerRefunds,

      cashPaidToSuppliersFromShift:
        shiftMetrics.cashPaidToSuppliersFromShift,

      expectedCashInDrawer:
        shiftMetrics.expectedCashInDrawer,

      actualCashCounted: actual,
      cashDifference: difference,

      netSales: shiftMetrics.netSales,
      orderCount: shiftMetrics.orderCount,

      status: 'closed',

      startedAt:
        currentShift?.startedAt || now.toISOString(),

      closedAt: now.toISOString(),
    };

    try {
      const batch = writeBatch(db);

      const historyRef = doc(
        db,
        'USERS',
        username,
        'LICHSU_CHOTCA',
        shiftId
      );

      const currentRef = doc(
        db,
        'USERS',
        username,
        'CA_LAM_VIEC',
        'current'
      );

      batch.set(historyRef, {
        ...snapshot,
        createdAt: serverTimestamp(),
      });

      batch.set(
        currentRef,
        {
          ...snapshot,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );

      await batch.commit();

      setShiftHistory((prev) => [
        snapshot,
        ...prev.filter((item) => item.id !== shiftId),
      ]);

      setCurrentShift(snapshot);
      setActualCashCounted(String(actual));
      setShiftClosed(true);

      showToast('Đã chốt ca và lưu lịch sử thành công!');
    } catch (error) {
      console.error('Lỗi lưu chốt ca:', error);

      showToast(
        'Chốt ca thất bại, vui lòng thử lại!',
        'error'
      );
    }
  };
};