export const createConfirmPaySupplierHandler = ({
  username,
  shiftId,
  suppliers = [],
  supplierSummaries = [],
  payingSupplierId,
  paySupplierAmount,
  paySupplierMethod,
  paySupplierFromShift,
  paySupplierNote,
  makeId,
  todayVN,
  saveRecord,
  setSupplierPayments,
  setPayingSupplierId,
  showToast,
}) => {
  return async () => {
    try {
      const amount = Number(paySupplierAmount) || 0;

      if (amount <= 0) {
        return showToast(
          'Số tiền thanh toán phải lớn hơn 0!',
          'error'
        );
      }

      const supplier = suppliers.find(
        (item) => item.id === payingSupplierId
      );

      if (!supplier) {
        return showToast(
          'Không tìm thấy nhà cung cấp!',
          'error'
        );
      }

      const summary = supplierSummaries.find(
        (item) => item.id === payingSupplierId
      );

      if (amount > (summary?.debtBalance || 0)) {
        return showToast(
          'Số tiền thanh toán vượt quá công nợ!',
          'error'
        );
      }

      const payment = {
        id: makeId('SP'),
        shiftId,
        supplierId: payingSupplierId,
        date: todayVN(),
        amount,
        method: paySupplierMethod,
        fromShiftCash:
          paySupplierMethod === 'cash' &&
          paySupplierFromShift,
        note:
          paySupplierNote ||
          'Chi trả công nợ nhà cung cấp',
      };

      if (username) {
        await saveRecord('THANHTOAN_NCC', payment);
      }

      setSupplierPayments((prev) => [
        payment,
        ...prev,
      ]);

      setPayingSupplierId(null);

      showToast(
        `Đã thanh toán ${amount.toLocaleString('vi-VN')}đ`
      );
    } catch (error) {
      console.error(
        'Lỗi thanh toán nhà cung cấp:',
        error
      );

      showToast(
        'Thanh toán nhà cung cấp thất bại!',
        'error'
      );
    }
  };
};