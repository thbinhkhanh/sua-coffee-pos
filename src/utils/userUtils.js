import { collection, getDocs } from 'firebase/firestore';

function toTimestampSeconds(value) {
  if (!value) {
    return 0;
  }

  if (typeof value?.seconds === 'number') {
    return value.seconds;
  }

  const parsedTime = new Date(value).getTime();
  return Number.isNaN(parsedTime) ? 0 : parsedTime / 1000;
}

export function sortUsersByRoleAndDate(users, isAdminRecord) {
  return [...users].sort((a, b) => {
    const aAdmin = isAdminRecord(a) ? 1 : 0;
    const bAdmin = isAdminRecord(b) ? 1 : 0;

    if (aAdmin !== bAdmin) {
      return bAdmin - aAdmin;
    }

    const aTime = toTimestampSeconds(a?.createdAt);
    const bTime = toTimestampSeconds(b?.createdAt);

    return bTime - aTime;
  });
}

export async function fetchUsersList({
  onFetchUsers,
  getDbInstance,
  isAdminRecord,
  collectionName = 'USERS',
}) {
  if (typeof onFetchUsers === 'function') {
    const data = await onFetchUsers();

    if (Array.isArray(data)) {
      return {
        users: data,
        source: 'custom',
      };
    }
  }

  const db = getDbInstance();
  const snapshot = await getDocs(collection(db, collectionName));

  const rawUsers = snapshot.docs.map((docSnap) => ({
    id: docSnap.id,
    ...docSnap.data(),
  }));

  return {
    users: sortUsersByRoleAndDate(rawUsers, isAdminRecord),
    source: 'firestore',
  };
}