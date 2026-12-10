
export const createPurchaseOrderHandler = ({
  username,
  shiftId,
  shiftLoading,
  shiftClosed,
  ingredients = [],
  suppliers = [],
  newPOItems = [],
  newPOSupplier,
  newPONote,
  newPOPayNow,
  newPOPayMethod,
  newPOFromShiftCash,
  makeId,
  todayVN,
  saveRecord,
  setPurchaseOrders,
  setSupplierPayments,
  setIsNewPOOpen,
  setNewPOItems,
  setNewPONote,
  setNewPOPayNow,
  setNewPOFromShiftCash,
  showToast,
}) => {
  return async () => {
    try {
      // ==========================================
      // 1. KIỂM TRA NHÀ CUNG CẤP
      // ==========================================
      const supplierValue =
        typeof newPOSupplier === 'object' &&
        newPOSupplier !== null
          ? String(
              newPOSupplier.id ||
              newPOSupplier.name ||
              ''
            ).trim()
          : String(newPOSupplier || '').trim();

      const normalizeName = (value) =>
        String(value || '')
          .trim()
          .replace(/\s+/g, ' ')
          .toLowerCase();

      const supplier = suppliers.find(
        (item) =>
          String(item.id || '').trim() === supplierValue
      ) || suppliers.find(
        (item) =>
          normalizeName(item.name) ===
          normalizeName(supplierValue)
      );

      if (!supplier) {
        console.error('Không tìm thấy nhà cung cấp:', {
          newPOSupplier,
          supplierValue,
          suppliers,
        });

        showToast(
          'Không tìm thấy nhà cung cấp đã chọn. Vui lòng chọn lại!',
          'error'
        );

        return null;
      }

      // ==========================================
      // 2. KIỂM TRA VÀ LẤY DANH SÁCH NGUYÊN LIỆU
      // ==========================================
      const validIngredients = ingredients.filter(
        (item) => item.active !== false
      );

      const items = [];

      for (const row of newPOItems) {
        const qty = Number(row.qty) || 0;

        // Bỏ qua dòng hoàn toàn trống
        if (
          !row.ingredientId &&
          qty <= 0 &&
          !(Number(row.unitPrice) > 0)
        ) {
          continue;
        }

        if (!row.ingredientId) {
          showToast(
            'Vui lòng chọn nguyên liệu cho dòng nhập hàng!',
            'error'
          );
          return null;
        }

        if (qty <= 0) {
          showToast(
            'Số lượng nhập phải lớn hơn 0!',
            'error'
          );
          return null;
        }

        // Tìm nguyên liệu bằng ID hoặc tên
        const ingredient = validIngredients.find(
          (data) =>
            String(data.id) === String(row.ingredientId)
        ) || validIngredients.find(
          (data) =>
            normalizeName(data.name) ===
            normalizeName(row.ingredientId)
        );

        if (!ingredient) {
          console.error('Không tìm thấy nguyên liệu:', {
            row,
            ingredients,
          });

          showToast(
            'Nguyên liệu đã chọn không tồn tại hoặc đã bị ngừng hoạt động!',
            'error'
          );
          return null;
        }

        items.push({
          id: makeId('POI'),
          ingredientId: String(ingredient.id),
          name: ingredient.name,
          unit: ingredient.unit || '',
          qty,
          unitPrice: Math.max(
            0,
            Number(row.unitPrice) || 0
          ),
          returnedQty: 0,
        });
      }

      if (!items.length) {
        console.error('Không có mặt hàng hợp lệ:', {
          newPOItems,
          ingredients,
        });

        showToast(
          'Phiếu nhập phải có ít nhất một mặt hàng!',
          'error'
        );

        return null;
      }

      // ==========================================
      // 3. TẠO MÃ PHIẾU NHẬP
      // ==========================================
      const now = new Date();

      const pad = (value) =>
        String(value).padStart(2, '0');

      const id =
        `PO-${now.getFullYear()}` +
        `${pad(now.getMonth() + 1)}` +
        `${pad(now.getDate())}-` +
        `${pad(now.getHours())}` +
        `${pad(now.getMinutes())}` +
        `${pad(now.getSeconds())}` +
        `${String(now.getMilliseconds()).padStart(3, '0')}`;

      const date = todayVN();

      const po = {
        id,
        supplierId: String(supplier.id),
        supplierName: supplier.name,
        date,
        items,
        note: newPONote || 'Nhập hàng bổ sung',
        total: items.reduce(
          (sum, item) =>
            sum + item.qty * item.unitPrice,
          0
        ),
      };

      // ==========================================
      // 4. TẠO THANH TOÁN NẾU CÓ
      // ==========================================
      const pay = Math.max(
        0,
        Number(newPOPayNow) || 0
      );

      const fromShiftCash =
        pay > 0 &&
        newPOPayMethod === 'cash' &&
        newPOFromShiftCash;

      if (
        fromShiftCash &&
        (shiftLoading || shiftClosed || !shiftId)
      ) {
        showToast(
          'Ca làm việc đã chốt hoặc chưa sẵn sàng. Không thể chi tiền từ két ca!',
          'error'
        );

        return null;
      }

      const payment =
        pay > 0
          ? {
              id: makeId('SP'),
              shiftId: fromShiftCash ? shiftId : null,
              supplierId: String(supplier.id),
              poId: id,
              date,
              amount: pay,
              method: newPOPayMethod,
              fromShiftCash,
              note: `Thanh toán khi nhận phiếu ${id}`,
            }
          : null;

      // ==========================================
      // 5. LƯU FIRESTORE
      // ==========================================
      if (username) {
        await saveRecord('PHIEUNHAP', po);

        if (payment) {
          await saveRecord('THANHTOAN_NCC', payment);
        }
      }

      // ==========================================
      // 6. CẬP NHẬT STATE
      // ==========================================
      setPurchaseOrders((prev) => [
        po,
        ...prev,
      ]);

      if (payment) {
        setSupplierPayments((prev) => [
          payment,
          ...prev,
        ]);
      }

      // ==========================================
      // 7. ĐÓNG MODAL VÀ RESET FORM
      // ==========================================
      setIsNewPOOpen(false);

      const firstIngredient = validIngredients[0];

      setNewPOItems([
        {
          ingredientId: firstIngredient?.id || '',
          qty: 1,
          unitPrice:
            Number(firstIngredient?.defaultPrice) || 0,
        },
      ]);

      setNewPONote('');
      setNewPOPayNow(0);
      setNewPOFromShiftCash(false);

      showToast(`Đã tạo phiếu nhập ${id}`);

      return po;
    } catch (error) {
      console.error('Lỗi tạo phiếu nhập:', error);

      showToast(
        'Tạo phiếu nhập thất bại!',
        'error'
      );

      return null;
    }
  };
};
