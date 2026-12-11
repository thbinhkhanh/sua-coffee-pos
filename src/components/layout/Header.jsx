import React, { useEffect, useRef, useState } from 'react';

import {
  ShoppingCart,
  Receipt,
  Truck,
  Wallet,
  BarChart3,
  ChevronRight,
  Key,
  LogOut,
  Settings,
} from 'lucide-react';

import ChangePasswordDialog from '../../dialogs/ChangePasswordDialog';
import SystemPage from '../../pages/System';

const tabs = [
  {
    id: 'pos',
    label: 'Bán hàng',
    description: 'Quầy thu ngân',
    Icon: ShoppingCart,
  },
  {
    id: 'orders',
    label: 'Đơn hàng',
    description: 'Lịch sử giao dịch',
    Icon: Receipt,
  },
  {
    id: 'purchasing',
    label: 'Nhập hàng',
    description: 'Nhập & trả đại lý',
    Icon: Truck,
  },
  {
    id: 'suppliers',
    label: 'Công nợ',
    description: 'Quản lý đại lý',
    Icon: Wallet,
  },
  {
    id: 'reports',
    label: 'Báo cáo',
    description: 'Doanh thu & chốt ca',
    Icon: BarChart3,
  },
];

const ADMIN_KEYWORDS = new Set([
  'admin',
  'administrator',
  'quan_tri',
  'quan tri',
  'quản trị',
]);

const isAdminUser = (user) => {
  if (!user) return false;
  if (Boolean(user.isAdmin)) return true;

  const fieldsToCheck = [
    user.role,
    user.type,
    user.username,
    user.id,
    user.hoVaTen,
    user.name,
  ];

  return fieldsToCheck.some((val) => {
    const normalized = String(val || '').trim().toLowerCase();
    return ADMIN_KEYWORDS.has(normalized);
  });
};

// Icon Admin: nền tròn cam nhạt, khiên viền + bóng người đặc màu cam
function AdminAvatarBadge({ className = 'h-10 w-10' }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-full bg-[#ffedd5] p-1.5 text-[#f97316] shadow-xs ${className}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 28 28" fill="none" className="block h-full w-full">
        <path
          d="M14 3.2L5.5 6.8V13.3C5.5 18.8 9.1 23.6 14 25.1C18.9 23.6 22.5 18.8 22.5 13.3V6.8L14 3.2Z"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <circle cx="14" cy="11.3" r="3.1" fill="currentColor" />
        <path
          d="M9.6 19.3C9.9 16.9 11.7 15.4 14 15.4C16.3 15.4 18.1 16.9 18.4 19.3H9.6Z"
          fill="currentColor"
        />
      </svg>
    </span>
  );
}

// Icon User: nền tròn xanh nhạt, biểu tượng người dùng đặc xanh dương đậm
function UserAvatarBadge({ className = 'h-10 w-10' }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-full bg-[#dce8fb] p-2 text-[#1d4ed8] shadow-xs ${className}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 28 28" fill="none" className="block h-full w-full">
        <circle cx="14" cy="9.2" r="4.3" fill="currentColor" />
        <path
          d="M6.2 21.6C6.7 17.3 9.9 14.8 14 14.8C18.1 14.8 21.3 17.3 21.8 21.6H6.2Z"
          fill="currentColor"
        />
      </svg>
    </span>
  );
}

export default function Header({
  activeTab,
  setActiveTab,
  user,
  onLogout,
  onChangePassword,
  onOpenSystem,
  showToast,
}) {
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [changePasswordOpen, setChangePasswordOpen] = useState(false);
  const [systemOpen, setSystemOpen] = useState(false);
  const mobileMenuRef = useRef(null);
  const desktopMenuRef = useRef(null);

  useEffect(() => {
    const handlePointerDownOutside = (event) => {
      const clickedInsideMobile = mobileMenuRef.current?.contains(event.target);
      const clickedInsideDesktop = desktopMenuRef.current?.contains(event.target);

      if (!clickedInsideMobile && !clickedInsideDesktop) {
        setAccountMenuOpen(false);
      }
    };

    document.addEventListener('pointerdown', handlePointerDownOutside);

    return () => {
      document.removeEventListener('pointerdown', handlePointerDownOutside);
    };
  }, []);

  const admin = isAdminUser(user);

  const handleOpenSystem = () => {
    if (!admin) return;
    setAccountMenuOpen(false);
    setSystemOpen(true);
    onOpenSystem?.();
  };

  const handleOpenChangePassword = () => {
    setAccountMenuOpen(false);
    setChangePasswordOpen(true);
    onChangePassword?.();
  };

  const handleLogout = () => {
    setAccountMenuOpen(false);
    onLogout?.();
  };

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-blue-200/60 bg-white shadow-md">
        <div className="relative overflow-x-clip bg-gradient-to-r from-[#123b70] via-[#1766b1] to-[#2695d5]">
          <div className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full bg-white/[0.06]" />
          <div className="pointer-events-none absolute -bottom-32 right-1/3 h-56 w-56 rounded-full bg-white/[0.05]" />

          <div className="relative mx-auto max-w-[1600px] px-2.5 sm:px-3 lg:px-4">
            <div className="flex min-h-[60px] flex-col justify-center gap-1.5 py-2 lg:min-h-[64px] lg:flex-row lg:items-center lg:justify-between lg:gap-3 lg:py-1.5">
              {/* HÀNG TRÊN (MOBILE): THƯƠNG HIỆU + NÚT TÀI KHOẢN */}
              <div className="flex min-w-0 items-center justify-between gap-2 lg:flex-none">
                <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
                  <div className="relative flex h-10 w-10 shrink-0 items-center justify-center sm:h-12 sm:w-12">
                    <img
                      src="/Logo.png"
                      alt="Sưa Coffee Logo"
                      className="h-11 w-11 object-contain sm:h-14 sm:w-14"
                    />
                  </div>

                  <div className="min-w-0">
                    <h1 className="truncate text-base font-black tracking-tight text-white sm:text-xl">
                      SƯA COFFEE
                      <span className="ml-1.5 text-sky-300">POS</span>
                    </h1>

                    <p className="truncate text-[10px] font-semibold tracking-wide text-blue-100/80 sm:mt-0.5 sm:text-[11px]">
                      MANAGEMENT SYSTEM
                    </p>
                  </div>
                </div>

                <div className="shrink-0 lg:hidden">
                  <AccountMenuButton
                    accountMenuRef={mobileMenuRef}
                    accountMenuOpen={accountMenuOpen}
                    setAccountMenuOpen={setAccountMenuOpen}
                    user={user}
                    isAdmin={admin}
                    onOpenSystem={handleOpenSystem}
                    onOpenChangePassword={handleOpenChangePassword}
                    onLogout={handleLogout}
                  />
                </div>
              </div>

              {/* DANH SÁCH TAB CUỘN NGANG TRÊN ĐIỆN THOẠI + MENU TÀI KHOẢN DESKTOP */}
              <div className="flex min-w-0 items-center gap-2">
                <nav
                  aria-label="Điều hướng chính"
                  className="scrollbar-hide flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto rounded-2xl border border-white/20 bg-white/10 p-1 shadow-inner backdrop-blur-sm sm:p-1.5"
                >
                  {tabs.map(({ id, label, description, Icon }) => {
                    const active = activeTab === id;

                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => {
                          setSystemOpen(false);
                          setActiveTab(id);
                        }}
                        title={description}
                        className={`
                          group relative flex shrink-0 items-center gap-2
                          touch-manipulation whitespace-nowrap rounded-xl px-3 py-2
                          transition-all duration-200 sm:gap-2.5 sm:px-3.5 sm:py-2.5
                          ${
                            active
                              ? 'bg-white text-[#1766b1] shadow-lg'
                              : 'text-blue-50 hover:bg-white/15 hover:text-white'
                          }
                        `}
                      >
                        <Icon
                          size={17}
                          strokeWidth={active ? 2.5 : 2}
                          className="shrink-0"
                        />

                        <span className="text-xs font-bold sm:text-sm">
                          {label}
                        </span>

                        {active && (
                          <ChevronRight
                            size={14}
                            className="ml-0.5 shrink-0 opacity-70"
                          />
                        )}
                      </button>
                    );
                  })}
                </nav>

                <div className="hidden shrink-0 lg:block">
                  <AccountMenuButton
                    accountMenuRef={desktopMenuRef}
                    accountMenuOpen={accountMenuOpen}
                    setAccountMenuOpen={setAccountMenuOpen}
                    user={user}
                    isAdmin={admin}
                    onOpenSystem={handleOpenSystem}
                    onOpenChangePassword={handleOpenChangePassword}
                    onLogout={handleLogout}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="h-1 bg-gradient-to-r from-sky-300 via-blue-400 to-cyan-300" />
        </div>
      </header>

      {admin && systemOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-white">
          <SystemPage
            user={user}
            showToast={showToast}
            onBack={() => setSystemOpen(false)}
          />
        </div>
      )}

      <ChangePasswordDialog
        open={changePasswordOpen}
        isOpen={changePasswordOpen}
        user={user}
        showToast={showToast}
        onClose={() => setChangePasswordOpen(false)}
      />
    </>
  );
}

function AccountMenuButton({
  accountMenuRef,
  accountMenuOpen,
  setAccountMenuOpen,
  user,
  isAdmin,
  onOpenSystem,
  onOpenChangePassword,
  onLogout,
}) {
  const displayName =
    user?.hoVaTen ||
    user?.name ||
    user?.username ||
    (isAdmin ? 'Admin' : 'Nhân viên');

  return (
    <div ref={accountMenuRef} className="relative">
      <button
        type="button"
        onClick={() => setAccountMenuOpen((prev) => !prev)}
        title={`${isAdmin ? 'Admin' : 'User'}: ${displayName}`}
        aria-label="Menu tài khoản"
        aria-expanded={accountMenuOpen}
        className="
          inline-flex h-11 w-11
          touch-manipulation items-center justify-center
          rounded-full
          transition
          hover:scale-105
          active:scale-95
        "
      >
        {isAdmin ? (
          <AdminAvatarBadge className="h-10 w-10 sm:h-11 sm:w-11" />
        ) : (
          <UserAvatarBadge className="h-10 w-10 sm:h-11 sm:w-11" />
        )}
      </button>

      {accountMenuOpen && (
        <div
          className="
            fixed right-2.5 top-[58px] z-[100]
            w-[216px]
            max-w-[calc(100vw-20px)]
            overflow-hidden
            rounded-xl
            bg-white
            shadow-[0_12px_35px_rgba(0,0,0,0.16)]
            lg:absolute lg:right-0 lg:top-full lg:mt-2
          "
        >
          <div className="flex items-center gap-2.5 border-b border-gray-200 px-3.5 py-3">
            {isAdmin ? (
              <AdminAvatarBadge className="h-9 w-9" />
            ) : (
              <UserAvatarBadge className="h-9 w-9" />
            )}

            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-extrabold text-slate-800">
                {displayName}
              </p>
              <span
                className={`
                  mt-0.5 inline-block rounded px-1.5 py-0.5 text-[10px] font-bold uppercase
                  ${
                    isAdmin
                      ? 'bg-[#ffedd5] text-[#ea580c]'
                      : 'bg-[#dce8fb] text-[#1d4ed8]'
                  }
                `}
              >
                {isAdmin ? 'Admin' : 'User'}
              </span>
            </div>
          </div>

          {isAdmin && (
            <button
              type="button"
              onClick={onOpenSystem}
              className="
                flex w-full touch-manipulation items-center gap-3
                border-b border-gray-200 bg-gray-50 px-4 py-3
                text-left text-sm
                text-gray-800
                transition hover:bg-gray-100 active:bg-gray-200
              "
            >
              <Settings
                size={19}
                strokeWidth={2.2}
                className="shrink-0 text-amber-600"
              />

              <span className="whitespace-nowrap">System</span>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenChangePassword}
            className="
              flex w-full touch-manipulation items-center gap-3
              bg-gray-50 px-4 py-3
              text-left text-sm
              text-gray-800
              transition hover:bg-gray-100 active:bg-gray-200
            "
          >
            <Key
              size={19}
              strokeWidth={2.2}
              className="shrink-0 text-blue-600"
            />

            <span className="whitespace-nowrap">Đổi mật khẩu</span>
          </button>

          <div className="border-t border-gray-200">
            <button
              type="button"
              onClick={onLogout}
              className="
                flex w-full touch-manipulation items-center gap-3
                bg-gray-50 px-4 py-3
                text-left text-sm
                text-gray-800
                transition hover:bg-gray-100 active:bg-gray-200
              "
            >
              <LogOut
                size={19}
                strokeWidth={2.2}
                className="shrink-0 text-red-500"
              />

              <span className="whitespace-nowrap">Đăng xuất</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
