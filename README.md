# Mộc Cà Phê POS

Ứng dụng quản lý quán cà phê xây dựng bằng React + Vite + Tailwind CSS.

## Chạy ứng dụng

```bash
npm install
npm run dev
```

Mở địa chỉ Vite hiển thị trong terminal (thường là http://localhost:5173).

## Build production

```bash
npm run build
npm run preview
```

## Cấu trúc

- `src/App.jsx`: điều phối trang và modal.
- `src/data/initialData.js`: dữ liệu mẫu món, nhà cung cấp, nguyên liệu, đơn hàng.
- `src/hooks/useCoffeeShop.js`: state và nghiệp vụ dùng chung.
- `src/utils/formatters.js`: định dạng tiền, ngày và mã giao dịch.
- `src/components/layout`: header, thông báo.
- `src/components/pos`: màn hình bán hàng.
- `src/components/orders`: lịch sử đơn và trả hàng khách.
- `src/components/purchasing`: nhập hàng, trả hàng đại lý.
- `src/components/suppliers`: công nợ và lịch sử thanh toán.
- `src/components/reports`: báo cáo và chốt ca.
- `src/components/modals`: các hộp thoại thao tác.

## Lưu ý

Đây là bản chạy thử với dữ liệu mẫu lưu trong React state. Dữ liệu sẽ trở về ban đầu khi tải lại trang. Chưa kết nối Firebase/backend, quản lý đăng nhập, phân quyền, in hóa đơn thật hoặc đồng bộ nhiều thiết bị.
