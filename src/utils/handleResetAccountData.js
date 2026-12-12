
import {
  collection,
  doc,
  getDocs,
  serverTimestamp,
  writeBatch,
} from 'firebase/firestore';

const BATCH_DELETE_LIMIT = 450;

// =====================================================
// NGUYÊN LIỆU MẶC ĐỊNH SAU KHI RESET
// =====================================================

const DEFAULT_INGREDIENTS = [
  {
    id: 'nuoc-ngot',
    name: 'Nước ngọt',
    unit: 'Lon',
    minStock: 0,
    active: true,
  },
  {
    id: 'nuoc-suoi',
    name: 'Nước suối',
    unit: 'Chai',
    minStock: 0,
    active: true,
  },
];

// =====================================================
// RESET DỮ LIỆU TÀI KHOẢN
// =====================================================

export async function handleResetAccountData({
  username,
  resetConfirmText,
  dataCollections,
  getDbInstance,
  notify,
  setResetting,
  setShowResetDialog,
  setResetConfirmText,
  fetchAllUsers,
  parentCollection = 'USERS',
}) {
  if (!username) {
    notify(
      'Không xác định được tài khoản đang đăng nhập.',
      'error'
    );
    return;
  }

  if (
    String(resetConfirmText ?? '').trim().toUpperCase() !== 'RESET'
  ) {
    notify(
      'Vui lòng nhập chính xác RESET để xác nhận.',
      'error'
    );
    return;
  }

  try {
    setResetting(true);

    const db = getDbInstance();
    let totalDeleted = 0;

    // -----------------------------------------------
    // 1. XÓA DỮ LIỆU CÁC COLLECTION
    // -----------------------------------------------

    for (const collectionName of dataCollections) {
      const targetCollection = collection(
        db,
        parentCollection,
        username,
        collectionName
      );

      const snapshot = await getDocs(targetCollection);

      if (snapshot.empty) {
        continue;
      }

      const docs = snapshot.docs;

      // Chia nhỏ batch để không vượt giới hạn Firestore.
      for (
        let i = 0;
        i < docs.length;
        i += BATCH_DELETE_LIMIT
      ) {
        const batch = writeBatch(db);

        const currentChunk = docs.slice(
          i,
          i + BATCH_DELETE_LIMIT
        );

        currentChunk.forEach((document) => {
          batch.delete(document.ref);
        });

        await batch.commit();

        totalDeleted += currentChunk.length;
      }
    }

    // -----------------------------------------------
    // 2. TẠO LẠI NGUYÊN LIỆU MẶC ĐỊNH
    // -----------------------------------------------

    const ingredientRef = collection(
      db,
      parentCollection,
      username,
      'NGUYENLIEU'
    );

    const ingredientSnapshot = await getDocs(ingredientRef);

    const existingNames = new Set(
      ingredientSnapshot.docs.map((item) =>
        String(item.data().name || '')
          .trim()
          .toLowerCase()
      )
    );

    const ingredientBatch = writeBatch(db);

    let totalCreated = 0;

    DEFAULT_INGREDIENTS.forEach((item) => {
      if (existingNames.has(item.name.toLowerCase())) {
        return;
      }

      ingredientBatch.set(
        doc(ingredientRef, item.id),
        {
          ...item,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        }
      );

      totalCreated += 1;
    });

    if (totalCreated > 0) {
      await ingredientBatch.commit();
    }

    // -----------------------------------------------
    // 3. HOÀN TẤT RESET
    // -----------------------------------------------

    setShowResetDialog(false);
    setResetConfirmText('');

    notify(
      `Đã Reset dữ liệu. Xóa ${totalDeleted} bản ghi và tạo lại ${totalCreated} nguyên liệu mặc định.`,
      'success'
    );

    await fetchAllUsers(false);
  } catch (error) {
    console.error('Lỗi Reset dữ liệu tài khoản:', error);

    notify(
      'Không thể Reset dữ liệu. Vui lòng kiểm tra quyền Firestore và thử lại.',
      'error'
    );
  } finally {
    setResetting(false);
  }
}
