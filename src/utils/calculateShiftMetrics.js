export const calculateShiftMetrics = ({
  orders = [],
  customerReturns = [],
  supplierPayments = [],
  openingCash = 0,
  shiftId,
  currentShift,
}) => {
  const belongsToCurrentShift = (record) =>
    record.shiftId === shiftId ||
    (currentShift?.includeLegacy && !record.shiftId);

  const shiftOrders = orders.filter(
    (order) =>
      order.status === 'paid' && belongsToCurrentShift(order)
  );

  const shiftReturns = customerReturns.filter(
    belongsToCurrentShift
  );

  const shiftPayments = supplierPayments.filter(
    belongsToCurrentShift
  );

  let grossSales = 0;
  let totalDiscount = 0;
  let cashSales = 0;
  let transferSales = 0;

  shiftOrders.forEach((order) => {
    grossSales += (order.items || []).reduce(
      (sum, item) =>
        sum +
        Number(item.unitPrice || 0) * Number(item.qty || 0),
      0
    );

    totalDiscount += Number(order.discount) || 0;

    (order.payments || []).forEach((payment) => {
      if (payment.method === 'cash') {
        cashSales += Number(payment.amount) || 0;
      }

      if (
        payment.method === 'transfer' ||
        payment.method === 'bank_transfer'
      ) {
        transferSales += Number(payment.amount) || 0;
      }
    });
  });

  const totalCustomerRefunds = shiftReturns.reduce(
    (sum, item) => sum + (Number(item.amount) || 0),
    0
  );

  const cashCustomerRefunds = shiftReturns
    .filter((item) => item.method === 'cash')
    .reduce((sum, item) => sum + (Number(item.amount) || 0), 0);

  const cashPaidToSuppliersFromShift = shiftPayments
    .filter((item) => item.method === 'cash' && item.fromShiftCash)
    .reduce((sum, item) => sum + (Number(item.amount) || 0), 0);

  return {
    grossSales,
    totalDiscount,
    totalCustomerRefunds,

    netSales:
      grossSales - totalDiscount - totalCustomerRefunds,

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
};