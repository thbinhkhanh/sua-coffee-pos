import React, { useState, useEffect } from "react";

import Header from "./components/layout/Header";
import Toast from "./components/layout/Toast";

import POSPage from "./components/pos/POSPage";
import OrdersPage from "./components/orders/OrdersPage";
import PurchasingPage from "./components/purchasing/PurchasingPage";
import SuppliersPage from "./components/suppliers/SuppliersPage";
import ReportsPage from "./components/reports/ReportsPage";

import CustomizeModal from "./components/modals/CustomizeModal";
import CheckoutModal from "./components/modals/CheckoutModal";
import CustomerReturnModal from "./components/modals/CustomerReturnModal";
import NewPurchaseModal from "./components/modals/NewPurchaseModal";
import POReturnModal from "./components/modals/POReturnModal";
import PaySupplierModal from "./components/modals/PaySupplierModal";

import Auth from "./pages/Auth";
import useCoffeeShop from "./hooks/useCoffeeShop";

const STORAGE_KEY = "moc_ca_phe_user";

export default function App() {
  const [user, setUser] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(true);

  useEffect(() => {
    try {
      const savedUser = localStorage.getItem(STORAGE_KEY);

      if (savedUser) {
        const profile = JSON.parse(savedUser);

        if (profile && profile.username) {
          setUser(profile);
        } else {
          localStorage.removeItem(STORAGE_KEY);
        }
      }
    } catch (error) {
      console.error("Lỗi đọc thông tin đăng nhập:", error);
      localStorage.removeItem(STORAGE_KEY);
    } finally {
      setCheckingAuth(false);
    }
  }, []);

  const handleLogin = (profile) => {
    if (!profile?.username) {
      console.error("Thông tin tài khoản không hợp lệ:", profile);
      return;
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    setUser(profile);
  };

  const handleLogout = () => {
    localStorage.removeItem(STORAGE_KEY);
    setUser(null);
  };

  if (checkingAuth) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-stone-100">
        <div className="text-sm font-medium text-stone-500">
          Đang kiểm tra đăng nhập...
        </div>
      </div>
    );
  }

  if (!user) {
    return <Auth onLogin={handleLogin} />;
  }

  return (
    <CoffeeShopApp
      key={user.username}
      user={user}
      onLogout={handleLogout}
    />
  );
}

function CoffeeShopApp({ user, onLogout }) {
  const state = useCoffeeShop(user.username);

  // Chờ tải bảng giá từ Firestore
  if (state.menuLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-stone-100">
        <div className="text-sm font-medium text-stone-500">
          Đang tải dữ liệu bảng giá...
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-stone-100 font-sans text-stone-800">
      <Header
        activeTab={state.activeTab}
        setActiveTab={state.setActiveTab}
        user={user}
        onLogout={onLogout}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 p-4">
        {state.activeTab === "pos" && <POSPage s={state} />}

        {state.activeTab === "orders" && <OrdersPage s={state} />}

        {state.activeTab === "purchasing" && <PurchasingPage s={state} />}

        {state.activeTab === "suppliers" && <SuppliersPage s={state} />}

        {state.activeTab === "reports" && <ReportsPage s={state} />}
      </main>

      <Toast
        toast={state.toast}
        onClose={() => state.setToast(null)}
      />

      <CustomizeModal s={state} />
      <CheckoutModal s={state} />
      <CustomerReturnModal s={state} />
      <NewPurchaseModal s={state} />
      <POReturnModal s={state} />
      <PaySupplierModal s={state} />
    </div>
  );
}