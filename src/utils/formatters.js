export const formatVND = (amount) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(Number(amount) || 0);
export const todayVN = () => new Date().toLocaleDateString('vi-VN');
export const makeId = (prefix) => `${prefix}-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
export const sumItems = (items = []) => items.reduce((sum, item) => sum + item.qty * item.unitPrice, 0);
