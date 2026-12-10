export const calculateMetrics = ({
  orders = [],
  customerReturns = [],
  supplierPayments = [],
  openingCash = 0,
}) => {
  let grossSales = 0;
  let totalDiscount = 0;
  let cashSales = 0;
  let transferSales = 0;

  orders.forEach((ord) => {
    if (ord.status !== 'paid') return;

    grossSales += (ord.items || []).reduce(
      (sum, item) => sum + item.unitPrice * item.qty,
      0
    );

    totalDiscount += ord.discount || 0;

    (ord.payments || []).forEach((payment) => {
      if (payment.method === 'cash') {
        cashSales += payment.amount;
      }

      if (
        payment.method === 'transfer' ||
        payment.method === 'bank_transfer'
      ) {
        transferSales += payment.amount;
      }
    });
  });

  const totalCustomerRefunds = customerReturns.reduce(
    (sum, item) => sum + item.amount,
    0
  );

  const cashCustomerRefunds = customerReturns
    .filter((item) => item.method === 'cash')
    .reduce((sum, item) => sum + item.amount, 0);

  const cashPaidToSuppliersFromShift = supplierPayments
    .filter(
      (item) => item.method === 'cash' && item.fromShiftCash
    )
    .reduce((sum, item) => sum + item.amount, 0);

  return {
    grossSales,
    totalDiscount,
    totalCustomerRefunds,
    netSales:
      grossSales - totalDiscount - totalCustomerRefunds,
    orderCount: orders.filter((item) => item.status === 'paid')
      .length,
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