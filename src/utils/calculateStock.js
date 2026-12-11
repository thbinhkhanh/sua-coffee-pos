
export const calculateStock = ({
  ingredients = [],
  purchaseOrders = [],
  supplierReturns = [],
  orders = [],
}) => {
  return ingredients.map((ingredient) => {
    let imported = 0;
    let returned = 0;
    let sold = 0;
    let customerReturned = 0;

    // ==========================================
    // 1. TÍNH TỔNG NHẬP
    // ==========================================
    purchaseOrders.forEach((po) => {
      po.items?.forEach((item) => {
        const matches =
          String(item.ingredientId || '') === String(ingredient.id) ||
          (!item.ingredientId &&
            item.name === ingredient.name);

        if (matches) {
          imported += Number(item.qty) || 0;
        }
      });
    });

    // ==========================================
    // 2. TÍNH SỐ LƯỢNG TRẢ NHÀ CUNG CẤP
    // ==========================================
    supplierReturns.forEach((ret) => {
      const po = purchaseOrders.find(
        (item) => item.id === ret.poId
      );

      po?.items?.forEach((item) => {
        const matches =
          String(item.ingredientId || '') === String(ingredient.id) ||
          (!item.ingredientId &&
            item.name === ingredient.name);

        if (matches) {
          returned += Math.min(
            Number(item.returnedQty) || 0,
            Number(item.qty) || 0
          );
        }
      });
    });

    // ==========================================
    // 3. TÍNH SỐ LƯỢNG BÁN VÀ KHÁCH TRẢ LẠI
    // ==========================================
    orders.forEach((order) => {
      if (order.status !== 'paid') return;

      order.items?.forEach((item) => {
        const matches =
          (item.ingredientId &&
            String(item.ingredientId) === String(ingredient.id)) ||
          (item.productId &&
            String(item.productId) === String(ingredient.id)) ||
          item.name === ingredient.name;

        if (!matches) return;

        const qty = Math.max(0, Number(item.qty) || 0);

        const returnedQty = Math.min(
          qty,
          Math.max(0, Number(item.returnedQty) || 0)
        );

        sold += qty - returnedQty;
        customerReturned += returnedQty;
      });
    });

    // ==========================================
    // 4. LẤY GIÁ NHẬP CỦA PHIẾU MỚI NHẤT
    // ==========================================
    const ingredientPurchases = [];

    purchaseOrders.forEach((po) => {
      po.items?.forEach((item, index) => {
        const matches =
          String(item.ingredientId || '') === String(ingredient.id) ||
          (!item.ingredientId &&
            item.name === ingredient.name);

        if (!matches) return;

        ingredientPurchases.push({
          poId: String(po.id || ''),
          date: po.date || '',
          itemIndex: index,
          unitPrice: Number(item.unitPrice) || 0,
        });
      });
    });

    // Mã phiếu có định dạng:
    // PO-YYYYMMDD-HHMMSSmmm
    // Sắp xếp mã giảm dần để lấy phiếu mới nhất.
    ingredientPurchases.sort((a, b) => {
      const dateCompare = String(b.date).localeCompare(
        String(a.date)
      );

      if (dateCompare !== 0) return dateCompare;

      return b.poId.localeCompare(a.poId);
    });

    const latestPurchase = ingredientPurchases[0];

    const defaultPrice =
      latestPurchase
        ? latestPurchase.unitPrice
        : Number(ingredient.defaultPrice) || 0;

    // ==========================================
    // 5. TỒN KHO HIỆN TẠI
    // ==========================================
    const quantity = Math.max(
      0,
      imported - returned - sold
    );

    // ==========================================
    // 6. GIÁ TRỊ TỒN KHO
    // ==========================================
    const stockValue = quantity * defaultPrice;

    return {
      ...ingredient,
      imported,
      returned,
      sold,
      customerReturned,
      quantity,
      defaultPrice,
      stockValue,
    };
  });
};
