export const calculateReportStats = (orders = []) => {
  const map = {};

  const hours = Object.fromEntries(
    [8, 9, 10, 11, 12, 13, 14, 15, 16].map((hour) => [hour, 0])
  );

  orders
    .filter((order) => order.status === 'paid')
    .forEach((order) => {
      let net = -(order.discount || 0);

      (order.items || []).forEach((item) => {
        const qty = item.qty - (item.returnedQty || 0);

        const revenue = qty * item.unitPrice;

        net += revenue;

        map[item.name] ||= {
          name: item.name,
          qty: 0,
          revenue: 0,
        };

        map[item.name].qty += qty;
        map[item.name].revenue += revenue;
      });

      const hour =
        hours[order.hour] === undefined ? 14 : order.hour;

      hours[hour] += Math.max(0, net);
    });

  const hourlyData = Object.entries(hours).map(
    ([hour, revenue]) => ({
      hour: `${hour}h`,
      revenue,
    })
  );

  return {
    topProducts: Object.values(map).sort(
      (a, b) => b.revenue - a.revenue
    ),
    hourlyData,
    maxHourly: Math.max(
      1,
      ...hourlyData.map((item) => item.revenue)
    ),
  };
};