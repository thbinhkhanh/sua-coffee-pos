export const calculateSupplierSummaries = ({
  suppliers = [],
  purchaseOrders = [],
  supplierReturns = [],
  supplierPayments = [],
}) => {
  return suppliers.map((supplier) => {
    const purchased = purchaseOrders
      .filter((po) => po.supplierId === supplier.id)
      .reduce(
        (sum, po) =>
          sum +
          (po.items || []).reduce(
            (total, item) =>
              total +
              (Number(item.qty) || 0) *
                (Number(item.unitPrice) || 0),
            0
          ),
        0
      );

    const returned = supplierReturns
      .filter((item) => item.supplierId === supplier.id)
      .reduce((sum, item) => sum + (Number(item.amount) || 0), 0);

    const paid = supplierPayments
      .filter((item) => item.supplierId === supplier.id)
      .reduce((sum, item) => sum + (Number(item.amount) || 0), 0);

    return {
      ...supplier,
      totalPurchased: purchased,
      totalReturned: returned,
      totalPaid: paid,
      debtBalance: purchased - returned - paid,
    };
  });
};