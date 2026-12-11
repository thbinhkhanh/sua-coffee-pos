import {
  collection,
  getDocs,
  writeBatch,
} from 'firebase/firestore';

const BATCH_DELETE_LIMIT = 450;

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

  if (String(resetConfirmText ?? '').trim().toUpperCase() !== 'RESET') {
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

    // Chỉ thao tác bên trong USERS/{username}
    // Không xóa document tài khoản và các collection được giữ lại.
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

      // Giới hạn batch Firestore: tối đa 500 thao tác.
      for (let i = 0; i < docs.length; i += BATCH_DELETE_LIMIT) {
        const batch = writeBatch(db);
        const currentChunk = docs.slice(i, i + BATCH_DELETE_LIMIT);

        currentChunk.forEach((document) => {
          batch.delete(document.ref);
        });

        await batch.commit();
        totalDeleted += currentChunk.length;
      }
    }

    setShowResetDialog(false);
    setResetConfirmText('');

    notify(
      `Đã Reset dữ liệu. Xóa ${totalDeleted} bản ghi.`,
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