export const createConfirmPOReturnHandler = ({
  username,
  returningPO,
  poReturnQtys = {},
  poReturnReason,
  makeId,
  todayVN,
  saveRecord,
  setPurchaseOrders,
  setSupplierReturns,
  setReturningPO,
  showToast,
}) => {
  return async () => {
    if (!returningPO) return;

    try {
      let amount = 0;

      const returnedItems = returningPO.items.map((item) => {
        const qty = Math.min(
          Math.max(0, Number(poReturnQtys[item.id]) || 0),
          item.qty - (item.returnedQty || 0)
        );

        amount += qty * item.unitPrice;

        return {
          ...item,
          returnedQty: (item.returnedQty || 0) + qty,
        };
      });

      if (!amount) {
        return showToast(
          'Vui lòng chọn số lượng hàng trả!',
          'error'
        );
      }

      const updatedPO = {
        ...returningPO,
        items: returnedItems,
      };

      const returnRecord = {
        id: makeId('SR'),
        supplierId: returningPO.supplierId,
        poId: returningPO.id,
        date: todayVN(),
        amount,
        reason: poReturnReason,
        items: returnedItems
          .filter((item) => {
            const oldItem = returningPO.items.find(
              (old) => old.id === item.id
            );

            return item.returnedQty > (oldItem?.returnedQty || 0);
          })
          .map((item) => {
            const oldItem = returningPO.items.find(
              (old) => old.id === item.id
            );

            return {
              ingredientId: item.ingredientId,
              name: item.name,
              qty: item.returnedQty - (oldItem?.returnedQty || 0),
              unitPrice: item.unitPrice,
            };
          }),
      };

      if (username) {
        await saveRecord('PHIEUNHAP', updatedPO);

        await saveRecord('TRAHANG_NCC', returnRecord);
      }

      setPurchaseOrders((prev) =>
        prev.map((po) => (po.id === updatedPO.id ? updatedPO : po))
      );

      setSupplierReturns((prev) => [returnRecord, ...prev]);

      setReturningPO(null);

      showToast(
        `Đã ghi nhận trả hàng ${amount.toLocaleString('vi-VN')}đ`
      );
    } catch (error) {
      console.error('Lỗi trả hàng:', error);
      showToast('Không thể lưu phiếu trả hàng!', 'error');
    }
  };
};