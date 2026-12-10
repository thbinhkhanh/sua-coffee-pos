
import {
  collection,
  doc,
  getDocs,
  setDoc,
  deleteDoc,
  serverTimestamp,
} from 'firebase/firestore';

import { db } from '../../firebase';

export default function useFirestore(username) {
  const userCollection = (name) => {
    if (!username) {
      throw new Error('Chưa xác định tài khoản người dùng.');
    }

    return collection(db, 'USERS', username, name);
  };

  // =========================================
  // LƯU DỮ LIỆU
  // =========================================
  const saveRecord = async (collectionName, item) => {
    if (!username || !item?.id) {
      throw new Error('Thiếu tài khoản hoặc mã dữ liệu.');
    }

    await setDoc(
      doc(
        db,
        'USERS',
        username,
        collectionName,
        String(item.id)
      ),
      {
        ...item,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  };

  // =========================================
  // TẢI DỮ LIỆU
  // =========================================
  const loadCollection = async (collectionName) => {
    const snapshot = await getDocs(
      userCollection(collectionName)
    );

    return snapshot.docs.map((item) => ({
      ...item.data(),
      id: item.id,
    }));
  };

  // =========================================
  // XÓA VĨNH VIỄN DOCUMENT FIRESTORE
  // =========================================
  const deleteRecord = async (collectionName, id) => {
    if (!username || !collectionName || !id) {
      throw new Error('Thiếu tài khoản, tên bộ sưu tập hoặc mã dữ liệu.');
    }

    await deleteDoc(
      doc(
        db,
        'USERS',
        username,
        collectionName,
        String(id)
      )
    );

    return true;
  };

  return {
    userCollection,
    saveRecord,
    loadCollection,
    deleteRecord,
  };
}
