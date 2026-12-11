
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Search,
  Eye,
  EyeOff,
  Copy,
  Check,
  Users,
  ShieldCheck,
  User as UserIcon,
  Calendar,
  RefreshCw,
  X,
} from 'lucide-react';
import { getApp } from 'firebase/app';
import { collection, getDocs, getFirestore } from 'firebase/firestore';

function getDbInstance() {
  try {
    return getFirestore(getApp());
  } catch {
    return getFirestore();
  }
}

function formatRegisterDate(value) {
  if (!value) return '—';

  let date;

  if (typeof value?.toDate === 'function') {
    date = value.toDate();
  } else if (typeof value?.seconds === 'number') {
    date = new Date(value.seconds * 1000);
  } else {
    date = new Date(value);
  }

  if (Number.isNaN(date.getTime())) return String(value);

  return new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

function getPasswordValue(item) {
  if (item?.matKhau !== undefined && item?.matKhau !== null) {
    return String(item.matKhau);
  }

  if (item?.password !== undefined && item?.password !== null) {
    return String(item.password);
  }

  return '';
}

function isAdminRecord(item) {
  const checks = [
    item?.id,
    item?.username,
    item?.hoVaTen,
    item?.name,
    item?.role,
  ];

  return (
    Boolean(item?.isAdmin) ||
    checks.some((val) => {
      const normalized = String(val || '').trim().toLowerCase();

      return [
        'admin',
        'administrator',
        'quan_tri',
        'quan tri',
        'quản trị',
      ].includes(normalized);
    })
  );
}

export default function System({
  user,
  users: propUsers,
  onFetchUsers,
  onBack,
  onClose,
  showToast,
}) {
  const [usersList, setUsersList] = useState(
    Array.isArray(propUsers) ? propUsers : []
  );

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [visiblePasswords, setVisiblePasswords] = useState({});
  const [copiedId, setCopiedId] = useState('');

  const handleClosePage = useCallback(() => {
    if (typeof onBack === 'function') {
      onBack();
      return;
    }

    if (typeof onClose === 'function') {
      onClose();
      return;
    }

    if (window.history.length > 1) {
      window.history.back();
    }
  }, [onBack, onClose]);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        handleClosePage();
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleClosePage]);

  const fetchAllUsers = useCallback(
    async (notify = false) => {
      try {
        setLoading(true);
        setErrorMsg('');

        if (typeof onFetchUsers === 'function') {
          const data = await onFetchUsers();

          if (Array.isArray(data)) {
            setUsersList(data);

            if (notify) {
              showToast?.('Đã cập nhật danh sách USERS', 'success');
            }

            return;
          }
        }

        const db = getDbInstance();
        const snapshot = await getDocs(collection(db, 'USERS'));

        const allUsers = snapshot.docs.map((docSnap) => ({
          id: docSnap.id,
          ...docSnap.data(),
        }));

        allUsers.sort((a, b) => {
          const aAdmin = isAdminRecord(a) ? 1 : 0;
          const bAdmin = isAdminRecord(b) ? 1 : 0;

          if (aAdmin !== bAdmin) {
            return bAdmin - aAdmin;
          }

          const aTime =
            a?.createdAt?.seconds ||
            (a?.createdAt
              ? new Date(a.createdAt).getTime() / 1000
              : 0);

          const bTime =
            b?.createdAt?.seconds ||
            (b?.createdAt
              ? new Date(b.createdAt).getTime() / 1000
              : 0);

          return bTime - aTime;
        });

        setUsersList(allUsers);

        if (notify) {
          showToast?.(
            `Đã tải ${allUsers.length} tài khoản từ USERS`,
            'success'
          );
        }
      } catch (err) {
        console.error('Lỗi tải collection USERS:', err);

        setErrorMsg(
          'Không thể tải dữ liệu từ USERS. Kiểm tra kết nối hoặc quyền Firestore.'
        );

        if (notify) {
          showToast?.('Không thể tải danh sách người dùng', 'error');
        }
      } finally {
        setLoading(false);
      }
    },
    [onFetchUsers, showToast]
  );

  useEffect(() => {
    if (Array.isArray(propUsers) && propUsers.length > 0) {
      setUsersList(propUsers);
      return;
    }

    fetchAllUsers(false);
  }, [propUsers, fetchAllUsers]);

  const togglePasswordVisibility = (id) => {
    setVisiblePasswords((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const handleCopyPassword = async (item) => {
    const pwd = getPasswordValue(item);

    if (!pwd) return;

    try {
      await navigator.clipboard.writeText(pwd);

      setCopiedId(item.id);

      showToast?.(
        `Đã sao chép mật khẩu của ${
          item.username || item.hoVaTen || item.id
        }`,
        'success'
      );

      setTimeout(() => {
        setCopiedId((prev) => (prev === item.id ? '' : prev));
      }, 2000);
    } catch {
      showToast?.('Không thể sao chép mật khẩu', 'error');
    }
  };

  const filteredUsers = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();

    return usersList.filter((item) => {
      const admin = isAdminRecord(item);

      if (roleFilter === 'admin' && !admin) return false;
      if (roleFilter === 'user' && admin) return false;

      if (!q) return true;

      const haystack = [
        item.id,
        item.username,
        item.hoVaTen,
        item.name,
        item.role,
        item.status,
        formatRegisterDate(
          item.createdAt ||
          item.initializedAt ||
          item.registeredAt
        ),
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      return haystack.includes(q);
    });
  }, [usersList, searchTerm, roleFilter]);

  const totalCount = usersList.length;
  const adminCount = usersList.filter(isAdminRecord).length;
  const staffCount = totalCount - adminCount;

  const tabs = [
    { key: 'all', label: 'Tất cả' },
    { key: 'admin', label: 'Admin' },
    { key: 'user', label: 'User' },
  ];

  const renderPassword = (item, rowKey, compact = false) => {
    const isVisible = Boolean(visiblePasswords[rowKey]);
    const isCopied = copiedId === rowKey;
    const rawPassword = getPasswordValue(item);

    return (
      <div className={`flex min-w-0 items-center gap-1.5 ${
        compact ? 'w-full' : ''
      }`}>
        <span className="min-w-0 flex-1 break-all font-mono text-xs font-medium text-slate-700 sm:text-sm">
          {rawPassword
            ? isVisible
              ? rawPassword
              : '••••••••••••'
            : '—'}
        </span>

        <button
          type="button"
          onClick={() => togglePasswordVisibility(rowKey)}
          title={isVisible ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
          aria-label={isVisible ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-100"
        >
          {isVisible ? <EyeOff size={14} /> : <Eye size={14} />}
        </button>

        <button
          type="button"
          onClick={() =>
            handleCopyPassword({ ...item, id: rowKey })
          }
          title="Sao chép mật khẩu"
          aria-label="Sao chép mật khẩu"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-100"
        >
          {isCopied ? (
            <Check size={14} className="text-emerald-600" />
          ) : (
            <Copy size={14} />
          )}
        </button>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 p-2.5 pb-6 sm:p-5">
      <div className="mx-auto max-w-4xl">

        {/* CARD DUY NHẤT BAO TOÀN BỘ TRANG */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

          {/* HEADER */}
          <div className="flex items-center justify-between gap-2 border-b border-slate-100 px-3 py-3 sm:px-5 sm:py-4">
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#1766b1]">
                <Users size={21} />
              </div>

              <div className="min-w-0">
                <h1 className="truncate text-base font-extrabold tracking-tight text-slate-900 sm:text-xl">
                  Quản lý hệ thống
                </h1>

                <p className="truncate text-[11px] text-slate-500 sm:text-sm">
                  Quản lý tài khoản người dùng
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              {user && (
                <span className="hidden max-w-40 truncate rounded-lg bg-blue-50 px-2.5 py-1.5 text-xs font-bold text-[#1766b1] sm:inline-block">
                  Admin: {user.hoVaTen || user.name || user.username}
                </span>
              )}

              <button
                type="button"
                onClick={() => fetchAllUsers(true)}
                disabled={loading}
                className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-[#1766b1] px-3 text-xs font-bold text-white transition hover:bg-[#12518e] disabled:opacity-60"
              >
                <RefreshCw
                  size={14}
                  className={loading ? 'animate-spin' : ''}
                />
                <span className="hidden sm:inline">Làm mới</span>
              </button>

              <button
                type="button"
                onClick={handleClosePage}
                title="Đóng trang System (Esc)"
                aria-label="Đóng trang System"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:bg-red-50 hover:text-red-600"
              >
                <X size={17} />
              </button>
            </div>
          </div>

          {/* THÔNG TIN ADMIN */}
          <div className="flex items-center justify-between border-b border-slate-100 px-3 py-2 sm:px-5">
            <div className="flex min-w-0 items-center gap-2 text-xs text-slate-600">
              <ShieldCheck size={15} className="shrink-0 text-[#1766b1]" />
              <span className="truncate">
                Admin: <strong className="text-slate-800">
                  {user?.hoVaTen || user?.name || user?.username || 'Admin'}
                </strong>
              </span>
            </div>

            <span className="rounded-full bg-blue-50 px-2.5 py-1 text-[10px] font-bold uppercase text-[#1766b1] sm:text-xs">
              ADMIN
            </span>
          </div>

          {/* LỖI */}
          {errorMsg && (
            <div className="mx-3 mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700 sm:mx-5">
              {errorMsg}
            </div>
          )}

          {/* THỐNG KÊ - KHÔNG TÁCH CARD */}
          <div className="grid grid-cols-3 divide-x divide-slate-200 border-b border-slate-100 px-2 py-3 sm:px-5 sm:py-4">
            <div className="flex min-w-0 items-center justify-center gap-1.5 px-1 sm:gap-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-[#1766b1] sm:h-10 sm:w-10">
                <Users size={17} />
              </div>

              <div className="min-w-0">
                <p className="text-[9px] font-semibold leading-tight text-slate-500 sm:text-xs">
                  Tổng tài khoản
                </p>
                <p className="mt-0.5 text-lg font-extrabold leading-tight text-slate-900 sm:text-2xl">
                  {totalCount}
                </p>
              </div>
            </div>

            <div className="flex min-w-0 items-center justify-center gap-1.5 px-1 sm:gap-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-[#1766b1] sm:h-10 sm:w-10">
                <ShieldCheck size={17} />
              </div>

              <div className="min-w-0">
                <p className="text-[9px] font-semibold leading-tight text-slate-500 sm:text-xs">
                  Admin
                </p>
                <p className="mt-0.5 text-lg font-extrabold leading-tight text-slate-900 sm:text-2xl">
                  {adminCount}
                </p>
              </div>
            </div>

            <div className="flex min-w-0 items-center justify-center gap-1.5 px-1 sm:gap-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-[#1766b1] sm:h-10 sm:w-10">
                <UserIcon size={17} />
              </div>

              <div className="min-w-0">
                <p className="text-[9px] font-semibold leading-tight text-slate-500 sm:text-xs">
                  User
                </p>
                <p className="mt-0.5 text-lg font-extrabold leading-tight text-slate-900 sm:text-2xl">
                  {staffCount}
                </p>
              </div>
            </div>
          </div>

          {/* TÌM KIẾM VÀ LỌC */}
          <div className="border-b border-slate-100 px-3 py-3 sm:px-5 sm:py-4">
            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">

              <div className="relative min-w-0 flex-1">
                <Search
                  size={16}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Tìm tài khoản, họ tên, ngày đăng ký..."
                  className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-3 text-xs text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#1766b1] focus:bg-white sm:text-sm"
                />
              </div>

              <div className="flex w-full shrink-0 items-center rounded-lg bg-slate-100 p-1 sm:w-auto">
                {tabs.map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setRoleFilter(tab.key)}
                    className={`flex-1 rounded-md px-3 py-2 text-xs font-bold transition sm:flex-none ${
                      roleFilter === tab.key
                        ? 'bg-white text-[#1766b1] shadow-sm'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-2 flex items-center justify-between">
              <p className="text-[11px] text-slate-500">
                Đang hiển thị{' '}
                <strong className="text-slate-800">
                  {filteredUsers.length}
                </strong>{' '}
                kết quả
              </p>

              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm('')}
                  className="text-[11px] font-semibold text-[#1766b1] hover:underline"
                >
                  Xóa tìm kiếm
                </button>
              )}
            </div>
          </div>

          {/* DANH SÁCH TÀI KHOẢN */}
          <div>
            <div className="flex items-center justify-between gap-2 border-b border-slate-100 px-3 py-3 sm:px-5">
              <div className="min-w-0">
                <h2 className="text-sm font-extrabold text-slate-900 sm:text-base">
                  Danh sách tài khoản
                </h2>
                <p className="mt-0.5 text-[10px] text-slate-500 sm:text-xs">
                  Dữ liệu từ collection USERS
                </p>
              </div>

              <span className="shrink-0 rounded-lg bg-slate-100 px-2.5 py-1 text-[10px] font-bold text-slate-600 sm:text-xs">
                {filteredUsers.length} tài khoản
              </span>
            </div>

            {/* MOBILE */}
            <div className="divide-y divide-slate-100 md:hidden">
              {loading && usersList.length === 0 ? (
                <div className="px-4 py-10 text-center text-xs text-slate-500">
                  Đang tải danh sách tài khoản...
                </div>
              ) : filteredUsers.length === 0 ? (
                <div className="px-4 py-10 text-center text-xs text-slate-500">
                  Không tìm thấy tài khoản nào phù hợp.
                </div>
              ) : (
                filteredUsers.map((item, idx) => {
                  const rowKey = item.id || item.username || idx;
                  const admin = isAdminRecord(item);
                  const regDate = formatRegisterDate(
                    item.createdAt ||
                    item.initializedAt ||
                    item.registeredAt
                  );

                  return (
                    <div key={rowKey} className="space-y-2.5 px-3 py-3 sm:px-5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="break-all text-sm font-extrabold text-slate-900">
                            {item.username || item.id || '—'}
                          </p>

                          <p className="mt-0.5 truncate text-xs text-slate-600">
                            {item.hoVaTen || item.name || 'Chưa cập nhật tên'}
                          </p>

                          <p className="mt-0.5 break-all text-[10px] text-slate-400">
                            ID: {item.id}
                          </p>

                          <p className="text-[10px] text-slate-400">
                            role: {item.role || '—'} · status: {item.status || '—'}
                          </p>
                        </div>

                        <span className={`shrink-0 rounded-md px-2 py-1 text-[10px] font-bold uppercase ${
                          admin
                            ? 'bg-blue-50 text-[#1766b1]'
                            : 'bg-slate-100 text-slate-600'
                        }`}>
                          {admin ? 'Admin' : 'User'}
                        </span>
                      </div>

                      <div className="rounded-lg bg-slate-50 px-2.5 py-2">
                        <p className="mb-1 text-[10px] font-semibold text-slate-500">
                          Mật khẩu
                        </p>

                        {renderPassword(item, rowKey, true)}
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5 text-[10px] text-slate-500">
                        <Calendar size={13} className="shrink-0" />
                        <span>Ngày đăng ký:</span>
                        <span className="font-semibold text-slate-700">
                          {regDate}
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* DESKTOP */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50 text-[11px] font-bold uppercase tracking-wide text-slate-500">
                    <th className="whitespace-nowrap px-4 py-3">
                      Tài khoản
                    </th>
                    <th className="whitespace-nowrap px-4 py-3">
                      Họ và tên
                    </th>
                    <th className="whitespace-nowrap px-4 py-3">
                      Vai trò
                    </th>
                    <th className="whitespace-nowrap px-4 py-3">
                      Mật khẩu
                    </th>
                    <th className="whitespace-nowrap px-4 py-3">
                      Ngày đăng ký
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100 text-sm">
                  {loading && usersList.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-4 py-10 text-center text-xs text-slate-500">
                        Đang tải danh sách tài khoản...
                      </td>
                    </tr>
                  ) : filteredUsers.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-4 py-10 text-center text-xs text-slate-500">
                        Không tìm thấy tài khoản nào phù hợp.
                      </td>
                    </tr>
                  ) : (
                    filteredUsers.map((item, idx) => {
                      const rowKey = item.id || item.username || idx;
                      const admin = isAdminRecord(item);

                      const regDate = formatRegisterDate(
                        item.createdAt ||
                        item.initializedAt ||
                        item.registeredAt
                      );

                      return (
                        <tr
                          key={rowKey}
                          className="transition hover:bg-slate-50/70"
                        >
                          <td className="px-4 py-3">
                            <p className="font-bold text-slate-900">
                              {item.username || item.id || '—'}
                            </p>
                            <p className="text-[10px] text-slate-400">
                              ID: {item.id}
                            </p>
                          </td>

                          <td className="px-4 py-3">
                            <p className="text-slate-700">
                              {item.hoVaTen || item.name || '—'}
                            </p>
                            <p className="text-[10px] text-slate-400">
                              role: {item.role || '—'} · status: {item.status || '—'}
                            </p>
                          </td>

                          <td className="px-4 py-3">
                            <span className={`inline-flex rounded-md px-2 py-1 text-[10px] font-bold uppercase ${
                              admin
                                ? 'bg-blue-50 text-[#1766b1]'
                                : 'bg-slate-100 text-slate-600'
                            }`}>
                              {admin ? 'Admin' : 'User'}
                            </span>
                          </td>

                          <td className="min-w-[210px] px-4 py-3">
                            {renderPassword(item, rowKey)}
                          </td>

                          <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-600">
                            {regDate}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* FOOTER - VẪN TRONG CARD CHUNG */}
          <div className="flex flex-col gap-1 border-t border-slate-100 bg-slate-50/70 px-3 py-3 text-[10px] text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-5 sm:text-xs">
            <span>
              Tổng cộng{' '}
              <strong className="text-slate-800">{totalCount}</strong>{' '}
              tài khoản
            </span>

            <span>
              Đang hiển thị{' '}
              <strong className="text-slate-800">
                {filteredUsers.length}
              </strong>{' '}
              kết quả
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
