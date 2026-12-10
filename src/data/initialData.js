// =====================================================
// NGÂN HÀNG BIỂU TƯỢNG SẢN PHẨM
// =====================================================

export const ICON_BANK = [
  {
    id: 'coffee',
    label: 'Cà phê',
    icons: [
      '☕', '🫘', '🖤', '🥛', '🧊', '🍫',
      '🤎', '🥥', '🍯', '🫖',
    ],
  },
  {
    id: 'tea',
    label: 'Trà',
    icons: [
      '🍵', '🧋', '🍑', '🍒', '🍋', '🍓',
      '🫐', '🍇', '🍊', '🍍',
    ],
  },
  {
    id: 'milk',
    label: 'Sữa',
    icons: [
      '🥛', '🧃', '🍼', '🍶', '🧋',
      '🍦', '🍨', '🤍', '🥥', '🧊',
    ],
  },
  {
    id: 'water',
    label: 'Nước suối',
    icons: [
      '💧', '💦', '🚰', '🫗', '🧊',
      '🩵', '🌊', '🥤', '🍼', '🚿',
    ],
  },
  {
    id: 'soft-drink',
    label: 'Nước ngọt',
    icons: [
      '🥤', '🥫', '🧃', '🍹', '🧋',
      '🍋', '🍊', '🍇', '🍓', '🧊',
    ],
  },
  {
    id: 'soda',
    label: 'Soda',
    icons: [
      '🥤', '🍹', '🫧', '🧊', '🍋',
      '🍓', '🍊', '🍍', '🫐', '🍒',
    ],
  },
  {
    id: 'juice',
    label: 'Nước ép',
    icons: [
      '🧃', '🍊', '🍎', '🍉', '🍍',
      '🥭', '🍓', '🥝', '🍋', '🍇',
      '🥕', '🍅',
    ],
  },
  {
    id: 'smoothie',
    label: 'Sinh tố',
    icons: [
      '🥑', '🍌', '🥭', '🍓', '🫐',
      '🥝', '🍈', '🥥', '🍨', '🥤',
    ],
  },
  {
    id: 'ice-blended',
    label: 'Đá xay',
    icons: [
      '🧊', '❄️', '🥤', '🍫', '🍪',
      '🍵', '🍓', '🫐', '🍦', '🍨',
    ],
  },
  {
    id: 'cake',
    label: 'Bánh',
    icons: [
      '🍰', '🎂', '🧁', '🍪', '🍩',
      '🍮', '🥐', '🥞', '🧇', '🍫',
    ],
  },
  {
    id: 'fruit',
    label: 'Trái cây',
    icons: [
      '🍎', '🍊', '🍋', '🍉', '🍇',
      '🍓', '🍒', '🍑', '🍍', '🥭',
      '🥝', '🫐', '🍈', '🥥',
    ],
  },
  {
    id: 'other',
    label: 'Khác',
    icons: [
      '⭐', '❤️', '💛', '💚', '💙',
      '🧡', '💜', '🔥', '✨', '🎁',
    ],
  },
];

// =====================================================
// TẤT CẢ BIỂU TƯỢNG SẢN PHẨM
// =====================================================

export const ALL_PRODUCT_ICONS = [
  ...new Set(ICON_BANK.flatMap((group) => group.icons)),
];

// =====================================================
// DANH SÁCH THỨC UỐNG MẶC ĐỊNH
// =====================================================

export const INITIAL_MENU = [
  // ==================== CÀ PHÊ ====================
  {
    id: 'ca-phe-den',
    name: 'Cà phê đen',
    category: 'Cà phê',
    basePrice: 20000,
    image: '/images/products/ca-phe-den.png',
    active: true,
  },
  {
    id: 'ca-phe-sua',
    name: 'Cà phê sữa',
    category: 'Cà phê',
    basePrice: 25000,
    image: '/images/products/ca-phe-sua.png',
    active: true,
  },
  {
    id: 'bac-xiu',
    name: 'Bạc xỉu',
    category: 'Cà phê',
    basePrice: 27000,
    image: '/images/products/bac-xiu.png',
    active: true,
  },
  {
    id: 'ca-phe-muoi',
    name: 'Cà phê muối',
    category: 'Cà phê',
    basePrice: 27000,
    image: '/images/products/ca-phe-muoi.png',
    active: true,
  },

  // ==================== TRÀ ====================
  {
    id: 'tra-mang-cau',
    name: 'Trà mãng cầu',
    category: 'Trà',
    basePrice: 30000,
    image: '/images/products/tra-mang-cau.png',
    active: true,
  },
  {
    id: 'tra-dao',
    name: 'Trà đào',
    category: 'Trà',
    basePrice: 25000,
   image: '/images/products/tra-dao.png',
    active: true,
  },
  {
    id: 'tra-vai',
    name: 'Trà vải',
    category: 'Trà',
    basePrice: 25000,
    image: '/images/products/tra-vai.png',
    active: true,
  },
  {
    id: 'tra-hat-sen',
    name: 'Trà hạt sen',
    category: 'Trà',
    basePrice: 30000,
    image: '/images/products/tra-hat-sen.png',
    active: true,
  },

  // ==================== SỮA CHUA ====================
  {
    id: 'sua-chua-da-xay',
    name: 'Sữa chua đá xay',
    category: 'Sữa Chua',
    basePrice: 30000,
    image: '/images/products/sua-chua-da-xay.png',
    active: true,
  },
  {
    id: 'sua-chua-viet-quat',
    name: 'Sữa chua đá xay Việt Quất',
    category: 'Sữa Chua',
    basePrice: 35000,
    image: '/images/products/sua-chua-viet-quat.png',
    active: true,
  },
  {
    id: 'sua-chua-da-xay-dau',
    name: 'Sữa chua đá xay Dâu',
    category: 'Sữa Chua',
    basePrice: 35000,
    image: '/images/products/sua-chua-da-xay-dau.png',
    active: true,
  },
  {
    id: 'sua-chua-com-dua',
    name: 'Sữa chua cốm & dừa',
    category: 'Sữa Chua',
    basePrice: 35000,
    image: '/images/products/sua-chua-com-dua.png',
    active: true,
  },

  // ==================== SODA ====================
  {
    id: 'soda-3-tang',
    name: 'Soda 3 tầng',
    category: 'Soda',
    basePrice: 30000,
    image: '/images/products/soda-3-tang.png',
    active: true,
  },

  // ==================== NƯỚC NGỌT - NƯỚC SUỐI ====================
  {
    id: 'nuoc-ngot',
    name: 'Nước ngọt',
    category: 'Nước ngọt & Suối',
    basePrice: 15000,
    image: '/images/products/nuoc-ngot.png',
    active: true,
  },
  {
    id: 'nuoc-suoi',
    name: 'Nước suối',
    category: 'Nước ngọt & Suối',
    basePrice: 10000,
    image: '/images/products/nuoc-suoi.png',
    active: true,
  },
];


// =====================================================
// DANH SÁCH SIZE MẶC ĐỊNH
// =====================================================

export const SIZES = [
  { id: 'S', label: 'Size S', extraPrice: 0 },
  { id: 'M', label: 'Size M', extraPrice: 5000 },
  { id: 'L', label: 'Size L', extraPrice: 10000 },
];

// =====================================================
// DANH SÁCH TOPPING MẶC ĐỊNH
// =====================================================

export const TOPPINGS = [
  { id: 't1', name: 'Trân châu trắng', price: 7000 },
  { id: 't2', name: 'Kem phô mai (Macchiato)', price: 10000 },
  { id: 't3', name: 'Thạch đào', price: 8000 },
  { id: 't4', name: 'Thêm Shot Espresso', price: 10000 },
];