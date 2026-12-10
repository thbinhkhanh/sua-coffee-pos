import { doc, setDoc, serverTimestamp } from 'firebase/firestore';

export const createStartNewShiftHandler = ({
  db,
  username,
  shiftClosed,
  newShiftOpeningCash,
  makeShiftId,
  setCurrentShift,
  setShiftId,
  setOpeningCashState,
  setActualCashCounted,
  setNewShiftOpeningCash,
  setShiftClosed,
  showToast,
}) => {
  return async () => {
    if (!username) {
      return showToast('Vui lòng đăng nhập!', 'error');
    }

    if (!shiftClosed) {
      return showToast(
        'Ca hiện tại chưa được chốt!',
        'error'
      );
    }

    const amount = Math.max(
      0,
      Number(
        String(newShiftOpeningCash ?? '').replace(/\D/g, '')
      ) || 0
    );

    const now = new Date();

    const newShift = {
      id: makeShiftId(),
      openingCash: amount,
      actualCashCounted: '',
      status: 'open',
      startedAt: now.toISOString(),
      includeLegacy: false,
    };

    try {
      await setDoc(
        doc(db, 'USERS', username, 'CA_LAM_VIEC', 'current'),
        {
          ...newShift,
          updatedAt: serverTimestamp(),
        }
      );

      setCurrentShift(newShift);
      setShiftId(newShift.id);
      setOpeningCashState(amount);
      setActualCashCounted('');
      setNewShiftOpeningCash(0);
      setShiftClosed(false);

      showToast('Đã bắt đầu ca mới!');
    } catch (error) {
      console.error('Lỗi bắt đầu ca mới:', error);

      showToast(
        'Không thể bắt đầu ca mới!',
        'error'
      );
    }
  };
};