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
} from 'lucide-react';

import ChangePasswordDialog from '../../dialogs/ChangePasswordDialog';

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

function NineSquaresIcon({ className = 'h-8 w-8' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <rect x="2.5" y="2.5" width="4.8" height="4.8" rx="0.9" />
      <rect x="9.6" y="2.5" width="4.8" height="4.8" rx="0.9" />
      <rect x="16.7" y="2.5" width="4.8" height="4.8" rx="0.9" />

      <rect x="2.5" y="9.6" width="4.8" height="4.8" rx="0.9" />
      <rect x="9.6" y="9.6" width="4.8" height="4.8" rx="0.9" />
      <rect x="16.7" y="9.6" width="4.8" height="4.8" rx="0.9" />

      <rect x="2.5" y="16.7" width="4.8" height="4.8" rx="0.9" />
      <rect x="9.6" y="16.7" width="4.8" height="4.8" rx="0.9" />
      <rect x="16.7" y="16.7" width="4.8" height="4.8" rx="0.9" />
    </svg>
  );
}

export default function Header({
  activeTab,
  setActiveTab,
  user,
  onLogout,
  onChangePassword,
  showToast,
}) {
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [changePasswordOpen, setChangePasswordOpen] = useState(false);
  const accountMenuRef = useRef(null);

  // Đóng menu khi bấm bên ngoài
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        accountMenuRef.current &&
        !accountMenuRef.current.contains(event.target)
      ) {
        setAccountMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Mở dialog đổi mật khẩu
  const handleOpenChangePassword = () => {
    setAccountMenuOpen(false);
    setChangePasswordOpen(true);
    onChangePassword?.();
  };

  // Đăng xuất
  const handleLogout = () => {
    setAccountMenuOpen(false);
    onLogout?.();
  };

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-blue-200/60 bg-white shadow-md">
        <div className="relative overflow-visible bg-gradient-to-r from-[#123b70] via-[#1766b1] to-[#2695d5]">

          {/* HIỆU ỨNG NỀN */}
          <div className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full bg-white/[0.06]" />

          <div className="pointer-events-none absolute right-1/3 -bottom-32 h-56 w-56 rounded-full bg-white/[0.05]" />

          <div className="relative mx-auto max-w-[1600px] px-4 lg:px-6">
            <div className="flex min-h-[64px] flex-wrap items-center justify-between gap-3 py-1.5">

              {/* THƯƠNG HIỆU */}
              <div className="flex items-center gap-3">

                {/* LOGO */}
                <div className="relative flex h-14 w-14 shrink-0 items-center justify-center">
                  <img
                    src="/Logo.png"
                    alt="Sưa Coffee Logo"
                    className="absolute h-[76px] w-[76px] max-w-none object-contain"
                  />
                </div>

                <div>
                  <h1 className="text-xl font-black tracking-tight text-white">
                    SƯA COFFEE
                    <span className="ml-1.5 text-sky-300">POS</span>
                  </h1>

                  <p className="mt-1 text-[11px] font-semibold tracking-wide text-blue-100/80">
                    MANAGEMENT SYSTEM
                  </p>
                </div>
              </div>

              {/* CÁC TAB VÀ MENU TÀI KHOẢN */}
              <div className="flex flex-wrap items-center gap-2">

                {/* DANH SÁCH TAB */}
                <nav className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-white/20 bg-white/10 p-1.5 shadow-inner backdrop-blur-sm">
                  {tabs.map(({ id, label, description, Icon }) => {
                    const active = activeTab === id;

                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setActiveTab(id)}
                        title={description}
                        className={`
                          group relative flex items-center gap-2.5
                          rounded-xl px-3.5 py-2.5
                          transition-all duration-200
                          ${
                            active
                              ? 'bg-white text-[#1766b1] shadow-lg'
                              : 'text-blue-50 hover:bg-white/15 hover:text-white'
                          }
                        `}
                      >
                        <Icon
                          size={18}
                          strokeWidth={active ? 2.5 : 2}
                        />

                        <span className="text-sm font-bold">
                          {label}
                        </span>

                        {active && (
                          <ChevronRight
                            size={14}
                            className="ml-0.5 opacity-70"
                          />
                        )}
                      </button>
                    );
                  })}
                </nav>

                {/* MENU TÀI KHOẢN */}
                <div ref={accountMenuRef} className="relative">

                  {/* NÚT 9 Ô VUÔNG */}
                  <button
                    type="button"
                    onClick={() => setAccountMenuOpen((prev) => !prev)}
                    title={user?.name ? `Tài khoản: ${user.name}` : 'Tài khoản'}
                    aria-label="Menu tài khoản"
                    aria-expanded={accountMenuOpen}
                    className="
                      inline-flex h-11 w-11
                      items-center justify-center
                      rounded-xl
                      text-white
                      transition
                      hover:bg-white/15
                      active:scale-95
                    "
                  >
                    <NineSquaresIcon className="h-8 w-8" />
                  </button>

                  {/* BẢNG MENU */}
                  {accountMenuOpen && (
                    <div
                      className="
                        absolute right-0 top-full z-[100]
                        mt-2
                        w-[196px]
                        max-w-[calc(100vw-24px)]
                        overflow-hidden
                        rounded-xl
                        bg-white
                        shadow-[0_12px_35px_rgba(0,0,0,0.16)]
                      "
                    >

                      {/* TIÊU ĐỀ */}
                      <div className="border-b border-gray-200 px-4 py-3">
                        <h3 className="text-sm font-bold tracking-wide text-red-500">
                          TÀI KHOẢN
                        </h3>
                      </div>

                      {/* ĐỔI MẬT KHẨU */}
                      <button
                        type="button"
                        onClick={handleOpenChangePassword}
                        className="
                          flex w-full items-center gap-3
                          bg-gray-50 px-4 py-3
                          text-left text-sm
                          text-gray-800
                          transition hover:bg-gray-100
                        "
                      >
                        <Key
                          size={19}
                          strokeWidth={2.2}
                          className="shrink-0 text-blue-600"
                        />

                        <span className="whitespace-nowrap">Đổi mật khẩu</span>
                      </button>

                      {/* ĐĂNG XUẤT */}
                      <div className="border-t border-gray-200">
                        <button
                          type="button"
                          onClick={handleLogout}
                          className="
                            flex w-full items-center gap-3
                            bg-gray-50 px-4 py-3
                            text-left text-sm
                            text-gray-800
                            transition hover:bg-gray-100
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
              </div>
            </div>
          </div>

          {/* ĐƯỜNG VIỀN DƯỚI */}
          <div className="h-1 bg-gradient-to-r from-sky-300 via-blue-400 to-cyan-300" />
        </div>
      </header>

      {/* DIALOG ĐỔI MẬT KHẨU */}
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