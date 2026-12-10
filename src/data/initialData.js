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
    image: '🖤',
    active: true,
  },
  {
    id: 'ca-phe-sua',
    name: 'Cà phê sữa',
    category: 'Cà phê',
    basePrice: 25000,
    image: '☕',
    active: true,
  },
  {
    id: 'bac-xiu',
    name: 'Bạc xỉu',
    category: 'Cà phê',
    basePrice: 27000,
    image: '🥛',
    active: true,
  },
  {
    id: 'ca-phe-muoi',
    name: 'Cà phê muối',
    category: 'Cà phê',
    basePrice: 27000,
    image: '🧂',
    active: true,
  },

  // ==================== TRÀ ====================
  {
    id: 'tra-mang-cau',
    name: 'Trà mãng cầu',
    category: 'Trà',
    basePrice: 30000,
    image: '🍈',
    active: true,
  },
  {
    id: 'tra-dao',
    name: 'Trà đào',
    category: 'Trà',
    basePrice: 25000,
    image: '🍑',
    active: true,
  },
  {
    id: 'tra-vai',
    name: 'Trà vải',
    category: 'Trà',
    basePrice: 25000,
    image: '🍒',
    active: true,
  },
  {
    id: 'tra-hat-sen',
    name: 'Trà hạt sen',
    category: 'Trà',
    basePrice: 30000,
    image: '🪷',
    active: true,
  },

  // ==================== SỮA CHUA ====================
  {
    id: 'sua-chua-da-xay',
    name: 'Sữa chua đá xay',
    category: 'Sữa Chua',
    basePrice: 30000,
    image: '🍦',
    active: true,
  },
  {
    id: 'sua-chua-viet-quat',
    name: 'Sữa chua đá xay Việt Quất',
    category: 'Sữa Chua',
    basePrice: 35000,
    image: '🫐',
    active: true,
  },
  {
    id: 'sua-chua-dau',
    name: 'Sữa chua đá xay Dâu',
    category: 'Sữa Chua',
    basePrice: 35000,
    image: '🍓',
    active: true,
  },
  {
    id: 'sua-chua-com-dua',
    name: 'Sữa chua cốm & dừa',
    category: 'Sữa Chua',
    basePrice: 35000,
    image: '🥥',
    active: true,
  },

  // ==================== SODA ====================
  {
    id: 'soda-3-tang',
    name: 'Soda 3 tầng',
    category: 'Soda',
    basePrice: 30000,
    image: '🥤',
    active: true,
  },

  // ==================== NƯỚC NGỌT - NƯỚC SUỐI ====================
  {
    id: 'nuoc-ngot',
    name: 'Nước ngọt',
    category: 'Nước Ngọt - Nước Suối',
    basePrice: 15000,
    image: '🥤',
    active: true,
  },
  {
    id: 'nuoc-suoi',
    name: 'Nước suối',
    category: 'Nước Ngọt - Nước Suối',
    basePrice: 10000,
    image: '💧',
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