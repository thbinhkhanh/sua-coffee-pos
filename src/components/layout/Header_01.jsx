import React from 'react';
import {
  ShoppingCart,
  Receipt,
  Truck,
  Wallet,
  BarChart3,
  ChevronRight,
  LogOut,
} from 'lucide-react';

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

export default function Header({
  activeTab,
  setActiveTab,
  user,
  onLogout,
}) {
  return (
    <header className="sticky top-0 z-30 border-b border-blue-200/60 bg-white shadow-md">
      <div className="relative overflow-hidden bg-gradient-to-r from-[#123b70] via-[#1766b1] to-[#2695d5]">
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

            {/* MENU */}
            <div className="flex flex-wrap items-center gap-2">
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

              {/* ĐĂNG XUẤT */}
              <button
                type="button"
                onClick={onLogout}
                title="Đăng xuất khỏi hệ thống"
                aria-label="Đăng xuất"
                className="
                  inline-flex h-10 w-10
                  items-center justify-center
                  rounded-xl border border-white/25
                  bg-red-500/90
                  text-white shadow-md
                  transition-all
                  hover:bg-red-600 hover:shadow-lg
                  active:scale-95
                  cursor-pointer
                "
              >
                <LogOut size={20} strokeWidth={2.4} />
              </button>
            </div>
          </div>
        </div>

        <div className="h-1 bg-gradient-to-r from-sky-300 via-blue-400 to-cyan-300" />
      </div>
    </header>
  );
}