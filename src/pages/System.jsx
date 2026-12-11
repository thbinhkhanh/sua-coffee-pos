import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';

import {
  Alert,
  Box,
  Paper,
  Snackbar,
  Typography,
} from '@mui/material';

import {
  AdminPanelSettingsRounded,
  GroupsRounded,
  PersonRounded,
} from '@mui/icons-material';

import { getApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

import Header from '../components/layout/Header';

import ResetAccountDataDialog from '../dialogs/ResetAccountDataDialog';
import MobileUserCard from '../components/MobileUserCard';
import PasswordCell from '../components/PasswordCell';
import SystemManagementHeader from '../components/SystemManagementHeader';
import UserFilterBar from '../components/UserFilterBar';
import UserAccountsList from '../components/UserAccountsList';

import { fetchUsersList } from '../utils/userUtils';
import { handleResetAccountData } from '../utils/handleResetAccountData';

// =====================================================
// FIREBASE
// =====================================================

function getDbInstance() {
  try {
    return getFirestore(getApp());
  } catch {
    return getFirestore();
  }
}

// =====================================================
// CÁC COLLECTION ĐƯỢC GIỮ LẠI KHI RESET
// =====================================================

const KEEP_COLLECTIONS = [
  'DANHMUC',
  'KICHTHUOC',
  'SANPHAM',
  'TOPPING',
];

// =====================================================
// CÁC COLLECTION DỮ LIỆU CẦN XÓA
// =====================================================

const DATA_COLLECTIONS = [
  'NGUYENLIEU',
  'NHACUNGCAP',
  'PHIEUNHAP',
  'TRAHANG_NCC',
  'THANHTOAN_NCC',
  'DONHANG',
  'TRAHANG_KHACH',
  'DIEUCHINHKHO',
  'LICHSU_CHOTCA',
  'CA_LAM_VIEC',
];

// =====================================================
// ĐỊNH DẠNG NGÀY ĐĂNG KÝ
// =====================================================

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

  if (Number.isNaN(date.getTime())) {
    return String(value);
  }

  return new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

// =====================================================
// LẤY MẬT KHẨU
// =====================================================

function getPasswordValue(item) {
  if (item?.matKhau !== undefined && item?.matKhau !== null) {
    return String(item.matKhau);
  }

  if (item?.password !== undefined && item?.password !== null) {
    return String(item.password);
  }

  return '';
}

// =====================================================
// KIỂM TRA ADMIN
// =====================================================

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
      const normalized = String(val || '')
        .trim()
        .toLowerCase();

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

// =====================================================
// COMPONENT
// =====================================================

export default function System({
  user,
  users: propUsers,
  onFetchUsers,
  onBack,
  onClose,
  showToast,
}) {
  // =====================================================
  // STATE
  // =====================================================

  const [usersList, setUsersList] = useState(
    Array.isArray(propUsers) ? propUsers : []
  );

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');

  const [visiblePasswords, setVisiblePasswords] = useState({});
  const [copiedId, setCopiedId] = useState('');

  // Reset
  const [showResetDialog, setShowResetDialog] = useState(false);
  const [resetConfirmText, setResetConfirmText] = useState('');
  const [resetting, setResetting] = useState(false);

  // Thông báo nội bộ
  const [notice, setNotice] = useState({
    open: false,
    type: 'success',
    text: '',
  });

  const username = String(user?.username || '').trim();

  // =====================================================
  // THÔNG BÁO
  // =====================================================

  const notify = useCallback(
    (message, type = 'success') => {
      if (typeof showToast === 'function') {
        showToast(message, type);
        return;
      }

      setNotice({
        open: true,
        type,
        text: message,
      });
    },
    [showToast]
  );

  // =====================================================
  // ĐÓNG TRANG
  // =====================================================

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

  // =====================================================
  // PHÍM ESC
  // =====================================================

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key !== 'Escape') return;

      if (showResetDialog) {
        if (!resetting) {
          setShowResetDialog(false);
          setResetConfirmText('');
        }

        return;
      }

      handleClosePage();
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleClosePage, showResetDialog, resetting]);

  // =====================================================
  // TẢI DANH SÁCH TÀI KHOẢN
  // =====================================================

  const fetchAllUsers = useCallback(
    async (notifyUser = false) => {
      try {
        setLoading(true);
        setErrorMsg('');

        const { users, source } = await fetchUsersList({
          onFetchUsers,
          getDbInstance,
          isAdminRecord,
        });

        setUsersList(users);

        if (notifyUser) {
          const message =
            source === 'custom'
              ? 'Đã cập nhật danh sách tài khoản.'
              : `Đã tải ${users.length} tài khoản.`;

          notify(message, 'success');
        }
      } catch (err) {
        console.error('Lỗi tải collection USERS:', err);

        setErrorMsg(
          'Không thể tải dữ liệu từ USERS. Vui lòng kiểm tra kết nối hoặc quyền Firestore.'
        );

        if (notifyUser) {
          notify('Không thể tải danh sách người dùng.', 'error');
        }
      } finally {
        setLoading(false);
      }
    },
    [onFetchUsers, notify]
  );

  useEffect(() => {
    if (Array.isArray(propUsers) && propUsers.length > 0) {
      setUsersList(propUsers);
      return;
    }

    fetchAllUsers(false);
  }, [propUsers, fetchAllUsers]);

  // =====================================================
  // HIỆN / ẨN MẬT KHẨU
  // =====================================================

  const togglePasswordVisibility = (id) => {
    setVisiblePasswords((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  // =====================================================
  // SAO CHÉP MẬT KHẨU
  // =====================================================

  const handleCopyPassword = async (item) => {
    const pwd = getPasswordValue(item);

    if (!pwd) return;

    try {
      await navigator.clipboard.writeText(pwd);

      setCopiedId(item.id);

      notify(
        `Đã sao chép mật khẩu của ${
          item.username || item.hoVaTen || item.id
        }.`,
        'success'
      );

      setTimeout(() => {
        setCopiedId((prev) =>
          prev === item.id ? '' : prev
        );
      }, 2000);
    } catch {
      notify('Không thể sao chép mật khẩu.', 'error');
    }
  };

  // =====================================================
  // RESET DỮ LIỆU TÀI KHOẢN
  // =====================================================

  const onConfirmResetAccountData = () =>
    handleResetAccountData({
      username,
      resetConfirmText,
      dataCollections: DATA_COLLECTIONS,
      getDbInstance,
      notify,
      setResetting,
      setShowResetDialog,
      setResetConfirmText,
      fetchAllUsers,
    });

  // =====================================================
  // LỌC TÀI KHOẢN
  // =====================================================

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

  // =====================================================
  // THỐNG KÊ
  // =====================================================

  const totalCount = usersList.length;

  const adminCount = usersList.filter(
    isAdminRecord
  ).length;

  const staffCount = totalCount - adminCount;

  // =====================================================
  // HIỂN THỊ MẬT KHẨU
  // =====================================================

  const renderPassword = (item, rowKey) => (
    <PasswordCell
      item={item}
      rowKey={rowKey}
      isVisible={Boolean(visiblePasswords[rowKey])}
      isCopied={copiedId === rowKey}
      getPasswordValue={getPasswordValue}
      onToggleVisibility={togglePasswordVisibility}
      onCopyPassword={handleCopyPassword}
    />
  );

  // =====================================================
  // THẺ THỐNG KÊ
  // =====================================================

  const renderStatCard = ({
    title,
    value,
    icon,
    color = '#1766b1',
    bg = '#eaf3ff',
  }) => (
    <Box
      sx={{
        minWidth: 0,
        display: 'flex',
        alignItems: 'center',
        gap: { xs: 1.2, sm: 1.75 },
        px: { xs: 1.2, sm: 2.25 },
        py: { xs: 1.5, sm: 2 },
      }}
    >
      <Box
        sx={{
          width: { xs: 40, sm: 48 },
          height: { xs: 40, sm: 48 },
          flexShrink: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: 2.5,
          bgcolor: bg,
          color,
          '& svg': {
            fontSize: { xs: 22, sm: 26 },
          },
        }}
      >
        {icon}
      </Box>

      <Box sx={{ minWidth: 0 }}>
        <Typography
          sx={{
            fontSize: { xs: 12, sm: 14 },
            fontWeight: 700,
            color: '#64748b',
            lineHeight: 1.4,
          }}
        >
          {title}
        </Typography>

        <Typography
          sx={{
            mt: 0.25,
            fontSize: { xs: 23, sm: 29 },
            lineHeight: 1.2,
            fontWeight: 900,
            color: '#172b4d',
          }}
        >
          {value}
        </Typography>
      </Box>
    </Box>
  );

  // =====================================================
  // THẺ TÀI KHOẢN MOBILE
  // =====================================================

  const renderMobileUser = (item, idx) => {
    const rowKey = item.id || item.username || idx;

    return (
      <MobileUserCard
        key={rowKey}
        item={item}
        isAdminRecord={isAdminRecord}
        formatRegisterDate={formatRegisterDate}
        renderPassword={(user) => renderPassword(user, rowKey)}
      />
    );
  };

  // =====================================================
  // GIAO DIỆN
  // =====================================================

  return (
    <>
      <Header
        user={user}
        activeTab="system"
        onClose={handleClosePage}
      />

      <Box
        sx={{
          minHeight: '100vh',
          width: '100%',
          boxSizing: 'border-box',
          overflowX: 'hidden',
          p: {
            xs: 1,
            sm: 2.5,
            md: 3,
          },
          background:
            'radial-gradient(circle at 5% 0%, #dbeafe 0, transparent 28%), radial-gradient(circle at 95% 15%, #ede9fe 0, transparent 25%), #f4f7fc',
        }}
      >
        <Box
          sx={{
            width: '100%',
            maxWidth: 920,
            mx: 'auto',
          }}
        >
          <Paper
            elevation={0}
            sx={{
              p: { xs: 1, sm: 2.25, md: 2.75 },
              borderRadius: { xs: 3, sm: 4 },
              border: '1px solid #e2e8f0',
              bgcolor: '#fff',
              boxShadow: '0 12px 35px rgba(30,64,110,0.08)',
              overflow: 'hidden',
            }}
          >
            {/* =================================================
                HEADER
            ================================================= */}

            <SystemManagementHeader
              username={username}
              loading={loading}
              resetting={resetting}
              onOpenResetDialog={() => {
                setResetConfirmText('');
                setShowResetDialog(true);
              }}
              onRefresh={() => fetchAllUsers(true)}
              onClosePage={handleClosePage}
            />

            {/* =================================================
                THÔNG BÁO LỖI
            ================================================= */}

            {errorMsg && (
              <Alert
                severity="error"
                sx={{
                  mt: 2,
                  borderRadius: 2.5,
                  fontSize: 13.5,
                  alignItems: 'center',
                }}
              >
                {errorMsg}
              </Alert>
            )}

            {/* =================================================
                THỐNG KÊ
            ================================================= */}

            <Box
              sx={{
                mt: 2,
                display: 'grid',
                gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                border: '1px solid #e5eaf2',
                borderRadius: 3,
                bgcolor: '#fff',
                overflow: 'hidden',
                '& > div:not(:last-child)': {
                  borderRight: '1px solid #e5eaf2',
                },
              }}
            >
              {renderStatCard({
                title: 'Tổng tài khoản',
                value: totalCount,
                icon: <GroupsRounded />,
              })}

              {renderStatCard({
                title: 'Quản trị viên',
                value: adminCount,
                icon: <AdminPanelSettingsRounded />,
              })}

              {renderStatCard({
                title: 'Người dùng',
                value: staffCount,
                icon: <PersonRounded />,
              })}
            </Box>

            {/* =================================================
                TÌM KIẾM VÀ LỌC
            ================================================= */}

            <UserFilterBar
              searchTerm={searchTerm}
              roleFilter={roleFilter}
              filteredCount={filteredUsers.length}
              onSearchChange={setSearchTerm}
              onRoleFilterChange={setRoleFilter}
              onClearFilters={() => {
                setSearchTerm('');
                setRoleFilter('all');
              }}
            />

            {/* =================================================
                DANH SÁCH TÀI KHOẢN
            ================================================= */}

            <UserAccountsList
              loading={loading}
              totalUsersCount={usersList.length}
              filteredUsers={filteredUsers}
              isAdminRecord={isAdminRecord}
              formatRegisterDate={formatRegisterDate}
              renderMobileUser={renderMobileUser}
              renderPassword={renderPassword}
            />

            {/* =================================================
                FOOTER
            ================================================= */}

            <Box
              sx={{
                mt: 1.5,
                pt: 1.5,
                px: 0.5,
                borderTop: '1px solid #e5eaf2',
                display: 'flex',
                flexDirection: { xs: 'column', sm: 'row' },
                alignItems: { xs: 'flex-start', sm: 'center' },
                justifyContent: 'space-between',
                gap: 0.7,
              }}
            >
              <Typography sx={{ fontSize: 13, color: '#64748b' }}>
                Tổng cộng{' '}
                <Box
                  component="strong"
                  sx={{ color: '#172b4d', fontWeight: 900 }}
                >
                  {totalCount}
                </Box>{' '}
                tài khoản
              </Typography>

              <Typography sx={{ fontSize: 13, color: '#64748b' }}>
                Đang hiển thị{' '}
                <Box
                  component="strong"
                  sx={{ color: '#172b4d', fontWeight: 900 }}
                >
                  {filteredUsers.length}
                </Box>{' '}
                kết quả
              </Typography>
            </Box>
          </Paper>
        </Box>

        {/* =====================================================
            DIALOG XÁC NHẬN RESET
        ===================================================== */}

        <ResetAccountDataDialog
          open={showResetDialog}
          username={username}
          dataCollections={DATA_COLLECTIONS}
          keepCollections={KEEP_COLLECTIONS}
          confirmText={resetConfirmText}
          onConfirmTextChange={setResetConfirmText}
          resetting={resetting}
          onClose={() => {
            setShowResetDialog(false);
            setResetConfirmText('');
          }}
          onConfirm={onConfirmResetAccountData}
        />

        {/* =====================================================
            THÔNG BÁO DỰ PHÒNG
        ===================================================== */}

        <Snackbar
          open={notice.open}
          autoHideDuration={4000}
          anchorOrigin={{
            vertical: 'bottom',
            horizontal: 'right',
          }}
          onClose={(event, reason) => {
            if (reason === 'clickaway') return;

            setNotice((prev) => ({
              ...prev,
              open: false,
            }));
          }}
        >
          <Alert
            severity={notice.type}
            variant="filled"
            onClose={() =>
              setNotice((prev) => ({
                ...prev,
                open: false,
              }))
            }
            sx={{
              width: '100%',
              borderRadius: 2,
              fontWeight: 600,
              fontSize: 13.5,
            }}
          >
            {notice.text}
          </Alert>
        </Snackbar>
      </Box>
    </>
  );
}