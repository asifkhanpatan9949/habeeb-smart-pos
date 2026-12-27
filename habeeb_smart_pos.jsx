import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  ShoppingBag, Receipt, BarChart3, Users, Bike, Plus, Minus,
  Trash2, CheckCircle2, AlertCircle, X, Search, Calendar, Download,
  Printer, Share2, Edit3, Flame, Clock, CreditCard, Banknote,
  Smartphone, Wallet, ChevronRight, RotateCcw, Ban, UserPlus,
  Settings, UtensilsCrossed, SlidersHorizontal, Image as ImageIcon,
  Scale, AlertTriangle, MessageCircle, Cloud, Home, FileText, Package
} from 'lucide-react';
import { initializeApp, getApps } from 'firebase/app';
import { getFirestore, doc, setDoc, getDoc, onSnapshot } from 'firebase/firestore';

import brandLogoImg from './IMG_20261215_142927_923.jpg';

const DEFAULT_FIREBASE_CONFIG = {
  apiKey: "AIzaSyCaVZmgr2x0pSpvWeYdlXswkYdC51kf1k8",
  authDomain: "habeeb-smart-pos.firebaseapp.com",
  projectId: "habeeb-smart-pos",
  storageBucket: "habeeb-smart-pos.firebasestorage.app",
  messagingSenderId: "612278906143",
  appId: "1:612278906143:web:304b041d60d2b6d336d42a",
  measurementId: "G-HHSGB6GECF"
};


// ==========================================
// 1. SHOP IDENTITY & CONSTANTS (INTEGER PAISE)
//    ₹1 = 100 paise (Zero floating-point errors)
// ==========================================
const SHOP_NAME = 'HABEEB FRIED CHICKEN';
const SHOP_ADDRESS = '4 Roads, Agadi, Saipet Road, Kadapa';
const SHOP_PHONES = '9392794379 | 7330795821';
const SHOP_UPI_ID = 'Q338665926@ybl';

const STORAGE_KEYS = {
  MENU: 'hfc_pos_menu_v3',
  BILLS: 'hfc_pos_bills_v3',
  CUSTOMERS: 'hfc_pos_customers_v3',
  LEDGER: 'hfc_pos_ledger_v3',
  SWIGGY_ORDERS: 'hfc_pos_swiggy_v3',
  STOCK: 'hfc_pos_stock_v3',
  OPENING_LOGS: 'hfc_pos_opening_logs_v3',
  AUDIT_LOGS: 'hfc_pos_audit_v3',
  FIREBASE_CFG: 'hfc_pos_firebase_cfg_v3',
  LAST_OPEN_PROMPT: 'hfc_pos_last_open_prompt_v3',
  SETTINGS: 'hfc_pos_settings_v3',
    LOGIN_LOGS: 'hfc_pos_login_logs_v3',
  ACTIVE_SESSIONS: 'hfc_pos_active_sessions_v3',
    CURRENT_USER: 'hfc_pos_current_user_v3',
  DRAFT_CART: 'hfc_pos_draft_cart_v3',
    BIOMETRIC_CREDS: 'hfc_pos_biometric_creds_v3',


};

const STAFF_ROLES = [
  { id: 'proprietor', name: 'Proprietor', pin: '1111', badge: 'text-[#F59E0B] bg-amber-950/50 border-[#F59E0B]/60' },
  { id: 'manager', name: 'Manager', pin: '2222', badge: 'text-sky-400 bg-sky-950/50 border-sky-400/60' },
  { id: 'staff', name: 'Staff', pin: '3333', badge: 'text-[#10B981] bg-emerald-950/50 border-[#10B981]/60' },
];


const DEFAULT_MENU = [
  {
    id: 'm1',
    name: 'Fried Chicken',
    category: 'By Weight',
    type: 'weight',
    pricePaise: 48000,
    unitLabel: '/ kg',
    chickenPool: 'normal',
    deductGrams: 0, // uses billed weight exact grams
    image: 'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?auto=format&fit=crop&w=900&q=85',
    enabled: true,
  },
  {
    id: 'm2',
    name: 'Popcorn Chicken',
    category: 'By Weight',
    type: 'weight',
    pricePaise: 60000,
    unitLabel: '/ kg',
    chickenPool: 'boneless',
    deductGrams: 0,
    image: 'https://images.unsplash.com/photo-1562967914-608f82629710?auto=format&fit=crop&w=900&q=85',
    enabled: true,
  },
  {
    id: 'm3',
    name: 'Strips',
    category: 'By Weight',
    type: 'weight',
    pricePaise: 60000,
    unitLabel: '/ kg',
    chickenPool: 'boneless',
    deductGrams: 0,
    image: 'https://images.unsplash.com/photo-1562967916-eb82221dfb92?auto=format&fit=crop&w=900&q=85',
    enabled: true,
  },
  {
    id: 'm4',
    name: 'Leg Piece',
    category: 'Packs',
    type: 'fixed',
    pricePaise: 7000,
    unitLabel: '/ pc',
    chickenPool: 'normal',
    deductGrams: 130,
    image: 'https://images.unsplash.com/photo-1598515214211-89d3c73ae83b?auto=format&fit=crop&w=900&q=85',
    enabled: true,
  },
  {
    id: 'm5',
    name: 'Wings',
    category: 'Packs',
    type: 'fixed',
    pricePaise: 12000,
    unitLabel: '/ 5 pcs',
    chickenPool: 'normal',
    deductGrams: 250,
    image: 'https://images.unsplash.com/photo-1567620832903-9fc6debc209f?auto=format&fit=crop&w=900&q=85',
    enabled: true,
  },
  {
    id: 'm6',
    name: 'Lollipops',
    category: 'Packs',
    type: 'fixed',
    pricePaise: 12000,
    unitLabel: '/ 4 pcs',
    chickenPool: 'normal',
    deductGrams: 250,
    image: 'https://images.unsplash.com/photo-1527477396000-e27163b481c2?auto=format&fit=crop&w=900&q=85',
    enabled: true,
  },
  {
    id: 'm7',
    name: 'Pizza',
    category: 'Fast Food',
    type: 'fixed',
    pricePaise: 16000,
    unitLabel: 'each',
    chickenPool: 'boneless',
    deductGrams: 100,
    image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=900&q=85',
    enabled: true,
  },
  {
    id: 'm8',
    name: 'Burger',
    category: 'Fast Food',
    type: 'fixed',
    pricePaise: 8000,
    unitLabel: 'each',
    chickenPool: 'boneless',
    deductGrams: 85,
    image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=900&q=85',
    enabled: true,
  },
  {
    id: 'm9',
    name: 'Sandwich',
    category: 'Fast Food',
    type: 'fixed',
    pricePaise: 10000,
    unitLabel: 'each',
    chickenPool: 'boneless',
    deductGrams: 100,
    image: 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=900&q=85',
    enabled: true,
  },
  {
    id: 'm10',
    name: 'Cheese Bowl',
    category: 'Fast Food',
    type: 'fixed',
    pricePaise: 15000,
    unitLabel: 'each',
    chickenPool: 'boneless',
    deductGrams: 130,
    image: 'https://images.unsplash.com/photo-1541592106381-b31e9677c0e5?auto=format&fit=crop&w=900&q=85',
    enabled: true,
  },
  {
    id: 'm11',
    name: 'Wrap',
    category: 'Fast Food',
    type: 'fixed',
    pricePaise: 12000,
    unitLabel: 'each',
    chickenPool: 'boneless',
    deductGrams: 100,
    image: 'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?auto=format&fit=crop&w=900&q=85',
    enabled: true,
  },
  {
    id: 'm12',
    name: 'Momos',
    category: 'Packs',
    type: 'fixed',
    pricePaise: 12000,
    unitLabel: '/ 5 pcs',
    chickenPool: 'none',
    deductGrams: 0,
    image: 'https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&w=900&q=85',
    enabled: true,
  },
  {
    id: 'm13',
    name: 'French Fries',
    category: 'Sides',
    type: 'size',
    pricePaise: 7000,
    sizes: [
      { label: 'Small', pricePaise: 7000 },
      { label: 'Large', pricePaise: 12000 },
    ],
    unitLabel: 'S / L',
    chickenPool: 'none',
    deductGrams: 0,
    image: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=900&q=85',
    enabled: true,
  },
];

const DEFAULT_STOCK = {
  normalGrams: 0,
  normalPricePerKgPaise: 18000,
  normalThresholdGrams: 1000,
  bonelessGrams: 0,
  bonelessPricePerKgPaise: 28000,
  bonelessThresholdGrams: 1000,
};

const DEFAULT_SETTINGS = {
  udhaarAlertThresholdPaise: 50000, // ₹500
};

// ==========================================
// 2. HELPERS: MONEY, DATE, AUDIO, SHARE, UPI
// ==========================================
const toPaise = (rupees) => Math.round((Number(rupees) || 0) * 100);

const formatINR = (paise) => {
  const value = (paise || 0) / 100;
  const hasDecimals = paise % 100 !== 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(value);
};

const formatKgGrams = (grams) => {
  const g = Math.max(0, Number(grams) || 0);
  if (g >= 1000) return `${(g / 1000).toFixed(2)} kg`;
  return `${Math.round(g)} g`;
};

const getTodayISO = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const getYesterdayISO = () => {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const formatDateTime = (isoString) => {
  const d = new Date(isoString);
  const dateKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  return {
    dateKey,
    monthKey: dateKey.slice(0, 7),
    displayDate: d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
    displayTime: d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true }),
  };
};

const generateBillId = (existingBills) => {
  const prefix = `HFC-${getTodayISO().replace(/-/g, '')}-`;
  let maxSeq = 0;
  existingBills.forEach((b) => {
    if (b.id && b.id.startsWith(prefix)) {
      const seq = parseInt(b.id.replace(prefix, ''), 10);
      if (!isNaN(seq) && seq > maxSeq) maxSeq = seq;
    }
  });
  return `${prefix}${String(maxSeq + 1).padStart(4, '0')}`;
};

const safeLoad = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

// Free offline unique chime sound using Web Audio API
const playSuccessChime = () => {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5]; // C5 - E5 - G5 - C6 ascending chime
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + i * 0.08);
      gain.gain.setValueAtTime(0.0001, now + i * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.18, now + i * 0.08 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.08 + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.08);
      osc.stop(now + i * 0.08 + 0.38);
    });
  } catch {
    // Audio silently skipped if blocked
  }
};
// Cinematic Brand Intro Sound (soft bass swell + golden shimmer chime)
const playBrandIntroSound = () => {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const bass = ctx.createOscillator();
    const bassGain = ctx.createGain();
    bass.type = 'sine';
    bass.frequency.setValueAtTime(110, now);
    bass.frequency.exponentialRampToValueAtTime(55, now + 0.6);
    bassGain.gain.setValueAtTime(0.001, now);
    bassGain.gain.linearRampToValueAtTime(0.22, now + 0.08);
    bassGain.gain.exponentialRampToValueAtTime(0.001, now + 0.8);
    bass.connect(bassGain);
    bassGain.connect(ctx.destination);
    bass.start(now);
    bass.stop(now + 0.85);

    [587.33, 880, 1174.66].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + 0.18 + i * 0.09);
      gain.gain.setValueAtTime(0.0001, now + 0.18 + i * 0.09);
      gain.gain.exponentialRampToValueAtTime(0.12, now + 0.22 + i * 0.09);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.9 + i * 0.09);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + 0.18 + i * 0.09);
      osc.stop(now + 1.0 + i * 0.09);
    });
  } catch {
    // silently skip if blocked
  }
};


// Standard UPI intent QR URL (100% free)
const getUpiQrUrl = (amountInRupees, billId) => {
  const upiString = `upi://pay?pa=${encodeURIComponent(SHOP_UPI_ID)}&pn=${encodeURIComponent(SHOP_NAME)}&am=${Number(amountInRupees).toFixed(2)}&cu=INR&tn=${encodeURIComponent('Bill ' + billId)}`;
  return `https://api.qrserver.com/v1/create-qr-code/?size=280x280&data=${encodeURIComponent(upiString)}`;
};

// Native mobile share sheet with WhatsApp & clipboard fallback
const nativeShareText = async (title, text, onToast) => {
  try {
    if (navigator.share) {
      await navigator.share({ title, text });
      onToast?.('Shared successfully!');
      return;
    }
  } catch (err) {
    if (err?.name === 'AbortError') return;
  }
  try {
    await navigator.clipboard.writeText(text);
    onToast?.('Copied! Opening share fallback...');
  } catch {
    // ignore clipboard error
  }
  window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
};

const formatReceiptText = (bill) => {
  const lines = [
    `*${SHOP_NAME}*`,
    SHOP_ADDRESS,
    `Ph: ${SHOP_PHONES}`,
    `------------------------`,
    `Bill ID: ${bill.id}`,
    `Date: ${bill.displayDate} ${bill.displayTime}`,
    `Order: ${bill.orderSource}`,
    `------------------------`,
    ...bill.items.map((i) =>
      i.type === 'weight'
        ? `${i.name} (${i.weightGrams.toFixed(2)}g) - ${formatINR(i.totalPaise)}`
        : `${i.name} x${i.qty} - ${formatINR(i.totalPaise)}`
    ),
    `------------------------`,
    `Gross: ${formatINR(bill.grossPaise)}`,
    bill.discountPaise > 0 ? `Discount: -${formatINR(bill.discountPaise)}` : null,
    `*Net Total: ${formatINR(bill.netPaise)}*`,
    `Payment: ${bill.primaryMethod} (${bill.paymentStatus})`,
    bill.customerName ? `Customer: ${bill.customerName}` : null,
    `------------------------`,
    `UPI ID: ${SHOP_UPI_ID}`,
    `Thank you! Visit again.`,
  ].filter(Boolean);
  return lines.join('\n');
};

const buildUdhaarWhatsAppUrl = (customer, balancePaise, lastBillId, lastDate) => {
  const cleanPhone = (customer.mobile || '').replace(/\D/g, '');
  const phoneWithCC = cleanPhone.length === 10 ? `91${cleanPhone}` : cleanPhone;
  const msg = [
    `*${SHOP_NAME}*`,
    SHOP_ADDRESS,
    ``,
    `Assalamualikum ${customer.name},`,
    `Yeh aapke account ka ek polite payment reminder hai:`,
    ``,
    `*Pending Balance:* ${formatINR(balancePaise)}`,
    lastBillId ? `*Last Bill ID:* ${lastBillId}` : null,
    lastDate ? `*Date:* ${lastDate}` : null,
    ``,
    `Aap counter par Cash ya neeche di gayi UPI ID par pay kar sakte hain:`,
    `*UPI ID:* ${SHOP_UPI_ID}`,
    ``,
    `Agar aapne payment kar diya hai, to please is message ko ignore karein.`,
    `Shukriya!`,
    `— ${SHOP_NAME}`,
    SHOP_PHONES,
  ].filter(Boolean).join('\n');
  return `https://wa.me/${phoneWithCC}?text=${encodeURIComponent(msg)}`;
};

// ==========================================
// 3. MAIN APPLICATION (NO LOGIN SCREEN)
// ==========================================
export default function App() {
  const [menu, setMenu] = useState(() => safeLoad(STORAGE_KEYS.MENU, DEFAULT_MENU));
  const [bills, setBills] = useState(() => safeLoad(STORAGE_KEYS.BILLS, []));
  const [customers, setCustomers] = useState(() => safeLoad(STORAGE_KEYS.CUSTOMERS, []));
  const [ledger, setLedger] = useState(() => safeLoad(STORAGE_KEYS.LEDGER, []));
  const [swiggyOrders, setSwiggyOrders] = useState(() => safeLoad(STORAGE_KEYS.SWIGGY_ORDERS, []));
  const [stock, setStock] = useState(() => safeLoad(STORAGE_KEYS.STOCK, DEFAULT_STOCK));
  const [openingLogs, setOpeningLogs] = useState(() => safeLoad(STORAGE_KEYS.OPENING_LOGS, []));
  const [auditLogs, setAuditLogs] = useState(() => safeLoad(STORAGE_KEYS.AUDIT_LOGS, []));
  const [currentUser, setCurrentUser] = useState(() => safeLoad(STORAGE_KEYS.CURRENT_USER, null));
  const [loginLogs, setLoginLogs] = useState(() => safeLoad(STORAGE_KEYS.LOGIN_LOGS, []));
  const [activeSessions, setActiveSessions] = useState(() => safeLoad(STORAGE_KEYS.ACTIVE_SESSIONS, {}));

  const [firebaseCfg, setFirebaseCfg] = useState(() => safeLoad(STORAGE_KEYS.FIREBASE_CFG, ''));
  const [settings, setSettings] = useState(() => safeLoad(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS));

  const [activeTab, setActiveTab] = useState('billing');
  const [orderType, setOrderType] = useState('Take Away');
  const [now, setNow] = useState(new Date());
  const [toast, setToast] = useState(null);
  const [showSplash, setShowSplash] = useState(() => !sessionStorage.getItem('hfc_splash_shown'));

  // Cart
  const [cart, setCart] = useState(() => safeLoad(STORAGE_KEYS.DRAFT_CART, []));
  const [discountInput, setDiscountInput] = useState('');
  const [editingBillMeta, setEditingBillMeta] = useState(null);
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);

  // Modals
  const [weightModalItem, setWeightModalItem] = useState(null);
  const [sizeModalItem, setSizeModalItem] = useState(null);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [successBill, setSuccessBill] = useState(null);
  const [selectedBillDetail, setSelectedBillDetail] = useState(null);
  const [menuManagerOpen, setMenuManagerOpen] = useState(false);
  const [openingStockModalOpen, setOpeningStockModalOpen] = useState(false);
  const [settingsModalOpen, setSettingsModalOpen] = useState(false);
  const [udhaarPrompt, setUdhaarPrompt] = useState(null);

  // Persist to localStorage
  useEffect(() => { localStorage.setItem(STORAGE_KEYS.LOGIN_LOGS, JSON.stringify(loginLogs)); }, [loginLogs]);
  useEffect(() => { localStorage.setItem(STORAGE_KEYS.ACTIVE_SESSIONS, JSON.stringify(activeSessions)); }, [activeSessions]);
  useEffect(() => { localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(currentUser)); }, [currentUser]);
  useEffect(() => { localStorage.setItem(STORAGE_KEYS.DRAFT_CART, JSON.stringify(cart)); }, [cart]);


  useEffect(() => { localStorage.setItem(STORAGE_KEYS.MENU, JSON.stringify(menu)); }, [menu]);
  useEffect(() => { localStorage.setItem(STORAGE_KEYS.BILLS, JSON.stringify(bills)); }, [bills]);
  useEffect(() => { localStorage.setItem(STORAGE_KEYS.CUSTOMERS, JSON.stringify(customers)); }, [customers]);
  useEffect(() => { localStorage.setItem(STORAGE_KEYS.LEDGER, JSON.stringify(ledger)); }, [ledger]);
  useEffect(() => { localStorage.setItem(STORAGE_KEYS.SWIGGY_ORDERS, JSON.stringify(swiggyOrders)); }, [swiggyOrders]);
  useEffect(() => { localStorage.setItem(STORAGE_KEYS.STOCK, JSON.stringify(stock)); }, [stock]);
  useEffect(() => { localStorage.setItem(STORAGE_KEYS.OPENING_LOGS, JSON.stringify(openingLogs)); }, [openingLogs]);
  useEffect(() => { localStorage.setItem(STORAGE_KEYS.AUDIT_LOGS, JSON.stringify(auditLogs)); }, [auditLogs]);
  useEffect(() => { localStorage.setItem(STORAGE_KEYS.FIREBASE_CFG, JSON.stringify(firebaseCfg)); }, [firebaseCfg]);
  useEffect(() => { localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings)); }, [settings]);

  // Live clock
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
    // ==========================================
  // FIREBASE REAL-TIME 3-PHONE SYNC
  // ==========================================
  const [syncReady, setSyncReady] = useState(false);
  const [dbRef, setDbRef] = useState(null);
  const isRemoteUpdate = useRef(false);
  const [latestUpiPayment, setLatestUpiPayment] = useState(null);


  // 1. Connect to Firebase Firestore & Listen for live updates from other phones
  useEffect(() => {
    let activeConfig = DEFAULT_FIREBASE_CONFIG;
    if (firebaseCfg && typeof firebaseCfg === 'string' && firebaseCfg.trim().startsWith('{')) {
      try {
        activeConfig = JSON.parse(firebaseCfg);
      } catch {
        activeConfig = DEFAULT_FIREBASE_CONFIG;
      }
    }
    if (!activeConfig?.apiKey || !activeConfig?.projectId) return;

    try {
      const app = getApps().length === 0 ? initializeApp(activeConfig) : getApps()[0];
      const db = getFirestore(app);
      setDbRef(db);

      const posDocRef = doc(db, 'pos_sync', 'habeeb_main_store');
      const unsub = onSnapshot(posDocRef, (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          isRemoteUpdate.current = true;
          if (Array.isArray(data.bills)) setBills(data.bills);
          if (Array.isArray(data.customers)) setCustomers(data.customers);
          if (Array.isArray(data.ledger)) setLedger(data.ledger);
          if (Array.isArray(data.swiggyOrders)) setSwiggyOrders(data.swiggyOrders);
          if (data.stock && typeof data.stock === 'object') setStock(data.stock);
          if (Array.isArray(data.openingLogs)) setOpeningLogs(data.openingLogs);
          if (Array.isArray(data.menu)) setMenu(data.menu);
          if (Array.isArray(data.loginLogs)) setLoginLogs(data.loginLogs);
          if (data.activeSessions && typeof data.activeSessions === 'object') setActiveSessions(data.activeSessions);
          if (data.latestUpiPayment && typeof data.latestUpiPayment === 'object') setLatestUpiPayment(data.latestUpiPayment);


          setTimeout(() => { isRemoteUpdate.current = false; }, 300);
        }
        setSyncReady(true);
      }, (err) => {
        console.error('Firebase sync read error:', err);
        setSyncReady(true);
      });

           // Dedicated ultra-fast listener on tiny upi_live node (<0.5s push)
      const upiLiveRef = doc(db, 'pos_sync', 'upi_live');
      const unsubUpi = onSnapshot(upiLiveRef, (snap) => {
        if (snap.exists()) {
          const upi = snap.data()?.latestUpiPayment;
          if (upi && typeof upi === 'object') setLatestUpiPayment(upi);
        }
      });

      return () => {
        unsub();
        unsubUpi();
      };

    } catch (err) {
      console.error('Firebase init error:', err);
    }
  }, [firebaseCfg]);
    // 300ms instant check on tiny upi_live node while CheckoutModal is open
  useEffect(() => {
    if (!checkoutOpen || !dbRef) return;
    const upiLiveRef = doc(dbRef, 'pos_sync', 'upi_live');
    const timer = setInterval(() => {
      getDoc(upiLiveRef)
        .then((snap) => {
          if (snap.exists()) {
            const upi = snap.data()?.latestUpiPayment;
            if (upi && typeof upi === 'object') setLatestUpiPayment(upi);
          }
        })
        .catch(() => {});
    }, 300);
    return () => clearInterval(timer);
  }, [checkoutOpen, dbRef]);


  // 2. Push local changes to Firebase Firestore whenever Bills / Stock / Udhaar change
  useEffect(() => {
    if (!dbRef || !syncReady || isRemoteUpdate.current) return;
    const posDocRef = doc(dbRef, 'pos_sync', 'habeeb_main_store');
    const timer = setTimeout(() => {
      setDoc(posDocRef, {
        bills,
        customers,
        ledger,
        swiggyOrders,
        stock,
        openingLogs,
        menu,
        loginLogs,
        activeSessions,

        updatedAt: new Date().toISOString(),
      }, { merge: true }).catch((err) => console.error('Firebase write error:', err));
    }, 350);
    return () => clearTimeout(timer);
  }, [dbRef, syncReady, bills, customers, ledger, swiggyOrders, stock, openingLogs, menu]);

  // Daily Opening Raw Chicken Stock Prompt (first time opening each day)
  useEffect(() => {
    const today = getTodayISO();
    const lastPrompt = safeLoad(STORAGE_KEYS.LAST_OPEN_PROMPT, '');
    if (lastPrompt !== today) {
      setOpeningStockModalOpen(true);
      localStorage.setItem(STORAGE_KEYS.LAST_OPEN_PROMPT, JSON.stringify(today));
    }
  }, []);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 2600);
  };
    const handleRoleLogin = (role) => {
    const loginTime = new Date().toISOString();
    const sessionId = `sess_${Date.now()}`;
    setCurrentUser({ id: role.id, name: role.name, loginAt: loginTime, sessionId });
    setActiveSessions((prev) => ({
      ...prev,
      [role.id]: { name: role.name, status: 'Active', loginAt: loginTime, sessionId },
    }));
    setLoginLogs((prev) => [
      { id: sessionId, roleId: role.id, roleName: role.name, loginAt: loginTime, logoutAt: null, status: 'Active' },
      ...prev,
    ]);
    showToast(`Logged in as ${role.name}`);
  };

  const handleRoleLogout = () => {
    if (!currentUser) return;
    const logoutTime = new Date().toISOString();
    setActiveSessions((prev) => {
      const next = { ...prev };
      delete next[currentUser.id];
      return next;
    });
    setLoginLogs((prev) =>
      prev.map((l) => (l.id === currentUser.sessionId ? { ...l, logoutAt: logoutTime, status: 'Logged Out' } : l))
    );
    showToast(`${currentUser.name} logged out`);
    setCurrentUser(null);
  };


  const addAuditLog = (action, details) => {
    setAuditLogs((prev) => [
      { id: `aud_${Date.now()}`, timestamp: new Date().toISOString(), action, details },
      ...prev,
    ]);
  };

  const grossSubtotalPaise = useMemo(() => cart.reduce((sum, item) => sum + item.totalPaise, 0), [cart]);
  const discountPaise = useMemo(() => {
    const val = toPaise(discountInput);
    if (val < 0) return 0;
    return Math.min(val, grossSubtotalPaise);
  }, [discountInput, grossSubtotalPaise]);
  const netPayablePaise = Math.max(0, grossSubtotalPaise - discountPaise);

  const lowNormalStock = stock.normalGrams <= stock.normalThresholdGrams;
  const lowBonelessStock = stock.bonelessGrams <= stock.bonelessThresholdGrams;

  // Cart Handlers
  const handleAddWeightItem = (menuItem, amountPaise, weightGrams, editingCartId = null) => {
    if (editingCartId) {
      setCart((prev) =>
        prev.map((c) => (c.cartId === editingCartId ? { ...c, weightGrams, totalPaise: amountPaise, qty: 1 } : c))
      );
      showToast(`Updated ${menuItem.name} to ${formatINR(amountPaise)}`);
    } else {
      setCart((prev) => [
        ...prev,
        {
          cartId: `c_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          menuId: menuItem.id,
          name: menuItem.name,
          image: menuItem.image,
          type: 'weight',
          chickenPool: menuItem.chickenPool || 'none',
          deductGrams: 0,
          unitPricePaise: menuItem.pricePaise,
          unitLabel: menuItem.unitLabel,
          qty: 1,
          weightGrams,
          totalPaise: amountPaise,
        },
      ]);
      showToast(`Added ${menuItem.name} (${weightGrams.toFixed(2)}g)`);
    }
    setWeightModalItem(null);
  };

  const handleAddSizeItem = (menuItem, sizeObj) => {
    const keyName = `${menuItem.name} (${sizeObj.label})`;
    setCart((prev) => {
      const existing = prev.find((c) => c.menuId === menuItem.id && c.sizeLabel === sizeObj.label);
      if (existing) {
        const newQty = existing.qty + 1;
        return prev.map((c) => (c.cartId === existing.cartId ? { ...c, qty: newQty, totalPaise: newQty * c.unitPricePaise } : c));
      }
      return [
        ...prev,
        {
          cartId: `c_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          menuId: menuItem.id,
          name: keyName,
          image: menuItem.image,
          type: 'size',
          chickenPool: menuItem.chickenPool || 'none',
          deductGrams: menuItem.deductGrams || 0,
          sizeLabel: sizeObj.label,
          unitPricePaise: sizeObj.pricePaise,
          unitLabel: sizeObj.label,
          qty: 1,
          totalPaise: sizeObj.pricePaise,
        },
      ];
    });
    showToast(`Added ${keyName}`);
    setSizeModalItem(null);
  };

  const handleAddFixedItem = (menuItem) => {
    setCart((prev) => {
      const existing = prev.find((c) => c.menuId === menuItem.id && c.type === 'fixed');
      if (existing) {
        const newQty = existing.qty + 1;
        return prev.map((c) => (c.cartId === existing.cartId ? { ...c, qty: newQty, totalPaise: newQty * c.unitPricePaise } : c));
      }
      return [
        ...prev,
        {
          cartId: `c_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          menuId: menuItem.id,
          name: menuItem.name,
          image: menuItem.image,
          type: 'fixed',
          chickenPool: menuItem.chickenPool || 'none',
          deductGrams: menuItem.deductGrams || 0,
          unitPricePaise: menuItem.pricePaise,
          unitLabel: menuItem.unitLabel,
          qty: 1,
          totalPaise: menuItem.pricePaise,
        },
      ];
    });
    showToast(`Added ${menuItem.name}`);
  };

  const updateCartQty = (cartId, delta) => {
    setCart((prev) =>
      prev
        .map((c) => {
          if (c.cartId !== cartId) return c;
          const nextQty = c.qty + delta;
          if (nextQty <= 0) return null;
          return { ...c, qty: nextQty, totalPaise: nextQty * c.unitPricePaise };
        })
        .filter(Boolean)
    );
  };

  const removeCartItem = (cartId) => setCart((prev) => prev.filter((c) => c.cartId !== cartId));

  // Compute pending bill ID for UPI QR preview
  const pendingBillId = useMemo(() => generateBillId(bills), [bills]);

  // Complete & Save Bill + Deduct Raw Chicken Stock + Play Sound + Success Overlay
  const handleCompleteBill = (paymentPayload) => {
 const newBillId = editingBillMeta ? editingBillMeta.id : generateBillId(bills);

    const createdAt = editingBillMeta ? editingBillMeta.createdAt : new Date().toISOString();
    const { dateKey, monthKey, displayDate, displayTime } = editingBillMeta
      ? {
          dateKey: editingBillMeta.date,
          monthKey: editingBillMeta.monthKey || editingBillMeta.date.slice(0, 7),
          displayDate: editingBillMeta.displayDate,
          displayTime: editingBillMeta.displayTime,
        }
      : formatDateTime(createdAt);

    const billRecord = {
      id: newBillId,
      business: SHOP_NAME,
      createdAt,
      date: dateKey,
      monthKey,
      displayDate,
      displayTime,
      orderSource: paymentPayload.primaryMethod === 'Swiggy Online' ? 'Swiggy' : orderType,
      items: cart.map((c) => ({ ...c })),
      itemCount: cart.reduce((s, c) => s + (c.type === 'weight' ? 1 : c.qty), 0),
      grossPaise: grossSubtotalPaise,
      discountPaise,
      netPaise: netPayablePaise,
      payments: paymentPayload.payments,
      primaryMethod: paymentPayload.primaryMethod,
      totalPaidPaise: paymentPayload.totalPaidPaise,
      creditPaise: paymentPayload.creditPaise,
      balancePaise: paymentPayload.balancePaise,
      paymentStatus: paymentPayload.paymentStatus,
      transactionRef: paymentPayload.transactionRef || '',
      swiggyOrderId: paymentPayload.swiggyOrderId || '',
      customerId: paymentPayload.customerId || null,
      customerName: paymentPayload.customerName || '',
      note: paymentPayload.note || '',
      status: 'COMPLETED',
      createdBy: currentUser?.name || 'Proprietor',
      createdById: currentUser?.id || 'proprietor',

      cancelReason: '',
    };

    // Deduct Raw Chicken Inventory
    let normDeduct = 0;
    let boneDeduct = 0;
    cart.forEach((item) => {
      if (item.chickenPool === 'normal') {
        normDeduct += item.type === 'weight' ? item.weightGrams : (item.deductGrams || 0) * item.qty;
      } else if (item.chickenPool === 'boneless') {
        boneDeduct += item.type === 'weight' ? item.weightGrams : (item.deductGrams || 0) * item.qty;
      }
    });
    if (normDeduct > 0 || boneDeduct > 0) {
      setStock((prev) => ({
        ...prev,
        normalGrams: Math.max(0, prev.normalGrams - normDeduct),
        bonelessGrams: Math.max(0, prev.bonelessGrams - boneDeduct),
      }));
    }

    // Update Udhaar Ledger if credit used
    if (paymentPayload.customerId && paymentPayload.creditPaise > 0) {
      const ledgerEntry = {
        id: `led_${Date.now()}`,
        customerId: paymentPayload.customerId,
        type: 'CREDIT', // CREDIT (+ udhaar) | RECEIVED (- udhaar)
        amountPaise: paymentPayload.creditPaise,
        method: 'Bill Credit',
        note: `Bill ${newBillId}`,
        billId: newBillId,
        createdAt,
        reversed: false,
      };
      setLedger((prev) => [ledgerEntry, ...prev]);

      let updatedBalancePaise = 0;
      let targetCust = null;
      setCustomers((prev) =>
        prev.map((cust) => {
          if (cust.id !== paymentPayload.customerId) return cust;
          const nextCredit = cust.totalCreditPaise + paymentPayload.creditPaise;
          updatedBalancePaise = Math.max(0, nextCredit - cust.totalRepaidPaise);
          targetCust = { ...cust, totalCreditPaise: nextCredit, lastBillId: newBillId, lastBillDate: displayDate };
          return targetCust;
        })
      );

      setTimeout(() => {
        if (targetCust && updatedBalancePaise >= settings.udhaarAlertThresholdPaise) {
          setUdhaarPrompt({ customer: targetCust, balancePaise: updatedBalancePaise, billId: newBillId, date: displayDate });
        }
      }, 400);
    }

    // Log Swiggy order
    if (paymentPayload.swiggyOrderId) {
      setSwiggyOrders((prev) => [
        {
          id: `sw_${Date.now()}`,
          swiggyOrderId: paymentPayload.swiggyOrderId,
          billId: newBillId,
          date: dateKey,
          createdAt,
          itemsSummary: cart.map((i) => `${i.name}${i.type === 'weight' ? ` (${i.weightGrams.toFixed(0)}g)` : ` x${i.qty}`}`).join(', '),
          grossPaise: grossSubtotalPaise,
          discountPaise,
          netPaise: netPayablePaise,
          settlementPaise: netPayablePaise,
          status: 'Completed',
        },
        ...prev,
      ]);
    }

    setBills((prev) => {
  const cleaned = editingBillMeta ? prev.filter((b) => b.id !== editingBillMeta.id) : prev;
  return [billRecord, ...cleaned];
});

    addAuditLog('BILL_CREATED', `${newBillId} • ${formatINR(netPayablePaise)} • ${paymentPayload.primaryMethod}`);
    setCart([]);
    setDiscountInput('');
  setEditingBillMeta(null);
    setCheckoutOpen(false);
    setCartDrawerOpen(false);

    // Play unique success chime & show dark-luxury Success Screen
    playSuccessChime();
    setSuccessBill(billRecord);
  };

  // Daily Opening Raw Chicken Save
  const handleSaveOpeningStock = ({ normalKg, normalPricePerKg, bonelessKg, bonelessPricePerKg, mode }) => {
    const nGrams = Math.round((Number(normalKg) || 0) * 1000);
    const bGrams = Math.round((Number(bonelessKg) || 0) * 1000);
    const nPricePaise = toPaise(normalPricePerKg);
    const bPricePaise = toPaise(bonelessPricePerKg);
    const createdAt = new Date().toISOString();
    const { dateKey, displayDate, displayTime } = formatDateTime(createdAt);

    setStock((prev) => ({
      ...prev,
      normalGrams: mode === 'add' ? prev.normalGrams + nGrams : nGrams,
      normalPricePerKgPaise: nPricePaise > 0 ? nPricePaise : prev.normalPricePerKgPaise,
      bonelessGrams: mode === 'add' ? prev.bonelessGrams + bGrams : bGrams,
      bonelessPricePerKgPaise: bPricePaise > 0 ? bPricePaise : prev.bonelessPricePerKgPaise,
    }));

    const logEntry = {
      id: `op_${Date.now()}`,
      date: dateKey,
      displayDate,
      displayTime,
      createdAt,
      mode: mode === 'add' ? 'Added Stock' : 'Daily Opening',
      normalGrams: nGrams,
      normalPricePerKgPaise: nPricePaise,
      normalCostPaise: Math.round((nGrams / 1000) * nPricePaise),
      bonelessGrams: bGrams,
      bonelessPricePerKgPaise: bPricePaise,
      bonelessCostPaise: Math.round((bGrams / 1000) * bPricePaise),
    };
    setOpeningLogs((prev) => [logEntry, ...prev]);
    addAuditLog('STOCK_RECORDED', `${logEntry.mode}: N ${formatKgGrams(nGrams)}, B ${formatKgGrams(bGrams)}`);
    setOpeningStockModalOpen(false);
    showToast(`${logEntry.mode} saved!`);
  };

  // Udhaar CRUD
  const handleAddCustomer = (name, mobile) => {
    const newCust = {
      id: `cust_${Date.now()}`,
      name: name.trim(),
      mobile: mobile.trim(),
      totalCreditPaise: 0,
      totalRepaidPaise: 0,
      lastBillId: '',
      lastBillDate: '',
      createdAt: new Date().toISOString(),
    };
    setCustomers((prev) => [newCust, ...prev]);
    showToast(`Customer ${newCust.name} added`);
    return newCust;
  };

  const handleEditCustomer = (id, name, mobile) => {
    setCustomers((prev) => prev.map((c) => (c.id === id ? { ...c, name: name.trim(), mobile: mobile.trim() } : c)));
    showToast('Customer updated');
  };

  const handleDeleteCustomer = (id) => {
    setCustomers((prev) => prev.filter((c) => c.id !== id));
    showToast('Customer removed', 'error');
  };

  const handleAddLedgerEntry = (customerId, type, amountPaise, method, note) => {
    const entry = {
      id: `led_${Date.now()}`,
      customerId,
      type, // CREDIT | RECEIVED
      amountPaise,
      method,
      note: note || (type === 'CREDIT' ? 'Manual Udhaar Added' : 'Payment Received'),
      createdAt: new Date().toISOString(),
      reversed: false,
    };
    setLedger((prev) => [entry, ...prev]);
    setCustomers((prev) =>
      prev.map((c) => {
        if (c.id !== customerId) return c;
        if (type === 'CREDIT') return { ...c, totalCreditPaise: c.totalCreditPaise + amountPaise };
        return { ...c, totalRepaidPaise: c.totalRepaidPaise + amountPaise };
      })
    );
    addAuditLog(type === 'CREDIT' ? 'UDHAAR_ADDED' : 'UDHAAR_RECEIVED', `${formatINR(amountPaise)} • ${note}`);
    showToast(type === 'CREDIT' ? `Added ${formatINR(amountPaise)} udhaar` : `Received ${formatINR(amountPaise)}`);
  };

  const handleReverseLedgerEntry = (entryId) => {
    const entry = ledger.find((e) => e.id === entryId);
    if (!entry || entry.reversed) return;
    setLedger((prev) => prev.map((e) => (e.id === entryId ? { ...e, reversed: true } : e)));
    setCustomers((prev) =>
      prev.map((c) => {
        if (c.id !== entry.customerId) return c;
        if (entry.type === 'CREDIT') return { ...c, totalCreditPaise: Math.max(0, c.totalCreditPaise - entry.amountPaise) };
        return { ...c, totalRepaidPaise: Math.max(0, c.totalRepaidPaise - entry.amountPaise) };
      })
    );
    addAuditLog('LEDGER_REVERSED', `Reversed ${entry.type} ${formatINR(entry.amountPaise)}`);
    showToast('Entry reversed', 'error');
  };

  const handleCancelBill = (billId, reason) => {
    setBills((prev) =>
      prev.map((b) =>
        b.id === billId ? { ...b, status: 'CANCELLED', cancelReason: reason, cancelledAt: new Date().toISOString() } : b
      )
    );
    addAuditLog('BILL_CANCELLED', `${billId} • Reason: ${reason}`);
    setSelectedBillDetail((prev) => (prev && prev.id === billId ? { ...prev, status: 'CANCELLED', cancelReason: reason } : prev));
    showToast(`Bill ${billId} cancelled`, 'error');
  };
  const handleEditBill = (bill) => {
    if (!bill || bill.status === 'CANCELLED') return;

    // 1. Restore chicken stock from old bill
    setStock((prev) => {
      let norm = prev.normalGrams || 0;
      let bone = prev.bonelessGrams || 0;
      (bill.items || []).forEach((it) => {
        const grams = it.type === 'weight' ? (it.weightGrams || 0) : (it.deductGrams || 0) * (it.qty || 1);
        if (it.chickenPool === 'normal') norm += grams;
        if (it.chickenPool === 'boneless') bone += grams;
      });
      return { ...prev, normalGrams: norm, bonelessGrams: bone };
    });

     // 2. Remove old bill completely so no duplicate CANCELLED entry remains
 setBills((prev) => prev.filter((b) => b.id !== bill.id));


    // 3. Load bill items back into Cart & open Billing tab
    const restoredCart = (bill.items || []).map((it, idx) => ({
      ...it,
      cartId: `edit_${Date.now()}_${idx}`,
    }));
    setCart(restoredCart);
    setEditingBillMeta({
      id: bill.id,
      createdAt: bill.createdAt,
      date: bill.date,
      monthKey: bill.monthKey,
      displayDate: bill.displayDate,
      displayTime: bill.displayTime,
    });
    if (bill.orderSource && bill.orderSource !== 'Swiggy') setOrderType(bill.orderSource);
    setDiscountInput(bill.discountPaise > 0 ? String(Math.round(bill.discountPaise / 100)) : '');

    addAuditLog('BILL_EDITED', `Edited ${bill.id}`);
    setSelectedBillDetail(null);
    setActiveTab('billing');
    showToast(`Bill ${bill.id} loaded in Cart — edit & save!`);
  };

  const navItems = [
    { id: 'billing', label: 'Billing', icon: ShoppingBag },
    { id: 'stock', label: 'Stock', icon: Scale },
    { id: 'records', label: 'Records', icon: Receipt },
    { id: 'dashboard', label: 'Analytics', icon: BarChart3 },
    { id: 'udhaar', label: 'Udhaar', icon: Users },
    { id: 'swiggy', label: 'Swiggy', icon: Bike },
    { id: 'logs', label: 'Logs', icon: Clock },

  ];
  if (!showSplash && !currentUser) {
    return <PinLoginScreen roles={STAFF_ROLES} activeSessions={activeSessions} onLogin={handleRoleLogin} />;
  }

  return (
    <div className="min-h-screen bg-[#0D0E12] text-white font-sans flex selection:bg-[#DC2626] selection:text-white">
            {showSplash && (
                <BrandSplashScreen onFinish={() => { sessionStorage.setItem('hfc_splash_shown', '1'); setShowSplash(false); }} />

      )}

      {/* TOAST */}
      {toast && (
        <div
          className="fixed top-4 left-1/2 -translate-x-1/2 z-[140] px-4 py-2 rounded-full shadow-2xl border flex items-center gap-2 text-xs font-bold"
          style={{
            backgroundColor: toast.type === 'error' ? '#450A0A' : '#064E3B',
            borderColor: toast.type === 'error' ? '#DC2626' : '#10B981',
          }}
        >
          {toast.type === 'error' ? <AlertCircle className="w-4 h-4 text-red-400" /> : <CheckCircle2 className="w-4 h-4 text-[#10B981]" />}
          <span>{toast.message}</span>
        </div>
      )}

      {/* SLIM LEFT ICON SIDEBAR (Desktop) */}
      <aside className="hidden lg:flex flex-col items-center w-[76px] bg-[#16181E] border-r border-[#2A2D38] py-4 justify-between shrink-0 sticky top-0 h-screen">
        <div className="flex flex-col items-center gap-4 w-full">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#DC2626] to-[#B91C1C] flex items-center justify-center shadow-lg border border-[#F59E0B]/50">
            <Flame className="w-6 h-6 text-[#F59E0B]" />
          </div>
          <div className="flex flex-col items-center gap-1.5 w-full px-2">
            {navItems.map((nav) => {
              const Icon = nav.icon;
              const active = activeTab === nav.id;
              return (
                <button
                  key={nav.id}
                  onClick={() => setActiveTab(nav.id)}
                  title={nav.label}
                  className={`w-full py-2.5 rounded-xl flex flex-col items-center gap-1 transition-all ${
                    active ? 'bg-[#DC2626] text-white shadow-lg' : 'text-zinc-400 hover:bg-[#1F222A] hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="text-[9px] font-bold">{nav.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <button
          onClick={() => setSettingsModalOpen(true)}
          title="Settings & Cloud Sync"
          className="w-11 h-11 rounded-xl bg-[#1F222A] hover:bg-[#2A2D38] border border-[#2A2D38] flex items-center justify-center text-[#F59E0B]"
        >
          <Settings className="w-5 h-5" />
        </button>
      </aside>

      {/* MAIN WORKSPACE */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* TOP HEADER */}
        <header className="sticky top-0 z-30 bg-[#0D0E12]/95 backdrop-blur border-b border-[#2A2D38] px-3 sm:px-5 py-2.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="lg:hidden w-9 h-9 rounded-xl bg-gradient-to-br from-[#DC2626] to-[#B91C1C] flex items-center justify-center border border-[#F59E0B]/40 shrink-0">
              <Flame className="w-5 h-5 text-[#F59E0B]" />
            </div>
            <div className="min-w-0">
              <h1 className="text-sm sm:text-base font-black tracking-wide leading-tight truncate">
                HABEEB <span className="text-[#F59E0B]">FRIED CHICKEN</span>
              </h1>
              <p className="text-[10px] text-zinc-400 flex items-center gap-1.5 truncate">
                <Clock className="w-3 h-3 text-[#F59E0B] shrink-0" />
                {now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true })}
                <span className="hidden sm:inline">• Kadapa</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
                        {currentUser && (
              <button
                onClick={handleRoleLogout}
                className="bg-[#16181E] hover:bg-[#1F222A] border border-[#F59E0B]/60 text-[#F59E0B] text-[10px] sm:text-xs font-black px-2.5 py-1.5 rounded-xl flex items-center gap-1"
                title="Switch Counter User"
              >
                <span>🟢 {currentUser.name}</span>
                <span className="text-zinc-400">• Switch</span>
              </button>
            )}

            <button
              onClick={() => setOpeningStockModalOpen(true)}
              className="bg-[#16181E] hover:bg-[#1F222A] border border-[#2A2D38] text-[10px] sm:text-xs font-bold px-2.5 py-1.5 rounded-xl flex items-center gap-1.5"
            >
              <Scale className={`w-3.5 h-3.5 ${(lowNormalStock || lowBonelessStock) ? 'text-[#DC2626]' : 'text-[#10B981]'}`} />
              <span className="hidden sm:inline">Opening Stock</span>
            </button>
            <button
              onClick={() => setMenuManagerOpen(true)}
              className="bg-[#16181E] hover:bg-[#1F222A] border border-[#2A2D38] text-[#F59E0B] text-[10px] sm:text-xs font-bold px-2.5 py-1.5 rounded-xl flex items-center gap-1.5"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Menu</span>
            </button>
            <button
              onClick={() => setSettingsModalOpen(true)}
              className="lg:hidden bg-[#16181E] border border-[#2A2D38] text-zinc-300 p-1.5 rounded-xl"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* LOW STOCK ALERT BANNER */}
        {(lowNormalStock || lowBonelessStock) && activeTab === 'billing' && (
          <div className="mx-3 sm:mx-5 mt-3 bg-red-950/50 border border-[#DC2626]/70 rounded-xl px-3 py-2 flex items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 text-red-200 font-semibold">
              <AlertTriangle className="w-4 h-4 text-[#F59E0B] shrink-0" />
              <span>
                Low Stock: {lowNormalStock ? `Normal (${formatKgGrams(stock.normalGrams)}) ` : ''}
                {lowBonelessStock ? `Boneless (${formatKgGrams(stock.bonelessGrams)})` : ''}
              </span>
            </div>
            <button onClick={() => setOpeningStockModalOpen(true)} className="text-[#F59E0B] font-black underline shrink-0">
              + Add
            </button>
          </div>
        )}

        {/* CONTENT */}
        <main className="flex-1 pb-24 lg:pb-6 px-3 sm:px-5 pt-4">
          {activeTab === 'billing' && (
            <BillingView
              menu={menu}
              cart={cart}
              orderType={orderType}
              setOrderType={setOrderType}
              grossSubtotalPaise={grossSubtotalPaise}
              discountInput={discountInput}
              setDiscountInput={setDiscountInput}
              discountPaise={discountPaise}
              netPayablePaise={netPayablePaise}
              onOpenWeightModal={(item, editingCartId = null, initialAmount = null) =>
                setWeightModalItem({ item, editingCartId, initialAmount })
              }
              onOpenSizeModal={(item) => setSizeModalItem(item)}
              onAddFixedItem={handleAddFixedItem}
              onUpdateQty={updateCartQty}
              onRemoveCartItem={removeCartItem}
              onPrintKOT={() => {
                if (cart.length === 0) return;
                showToast(`KOT sent for ${orderType} (${cart.length} items)`);
                window.print?.();
              }}
              onOpenCheckout={() => setCheckoutOpen(true)}
            />
          )}

          {activeTab === 'stock' && (
            <StockView
              stock={stock}
              openingLogs={openingLogs}
              onUpdateStock={setStock}
              onOpenEntryModal={() => setOpeningStockModalOpen(true)}
            />
          )}

          {activeTab === 'records' && (
            <RecordsView
              bills={bills}
              onSelectBill={(bill) => setSelectedBillDetail(bill)}
              onShowToast={showToast}
            />
          )}

          {activeTab === 'dashboard' && (
            <DashboardView bills={bills} customers={customers} openingLogs={openingLogs} stock={stock}
/>
          )}

          {activeTab === 'udhaar' && (
            <UdhaarView
              customers={customers}
              ledger={ledger}
              onAddCustomer={handleAddCustomer}
              onEditCustomer={handleEditCustomer}
              onDeleteCustomer={handleDeleteCustomer}
              onAddLedgerEntry={handleAddLedgerEntry}
              onReverseLedgerEntry={handleReverseLedgerEntry}
            />
          )}

          {activeTab === 'swiggy' && (
            <SwiggyView
              swiggyOrders={swiggyOrders}
              onAddSwiggyOrder={(order) => {
                setSwiggyOrders((prev) => [order, ...prev]);
                addAuditLog('SWIGGY_ORDER', `Added Swiggy #${order.swiggyOrderId}`);
                showToast(`Swiggy order #${order.swiggyOrderId} saved`);
              }}

              onUpdateStatus={(id, status) => {
                setSwiggyOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status } : o)));
                showToast(`Order marked ${status}`);
              }}
              onDeleteOrder={(id) => {
                setSwiggyOrders((prev) => prev.filter((o) => o.id !== id));
                showToast('Order removed', 'error');
              }}
            />
          )}
                    {activeTab === 'logs' && (
            <StaffLogsView roles={STAFF_ROLES} activeSessions={activeSessions} loginLogs={loginLogs} bills={bills} />
          )}

        </main>
      </div>

      {/* MOBILE FLOATING CART BAR */}
      {activeTab === 'billing' && cart.length > 0 && (
        <div className="fixed bottom-[68px] left-3 right-3 z-30 lg:hidden">
          <button
            onClick={() => setCartDrawerOpen(true)}
            className="w-full bg-gradient-to-r from-[#B91C1C] to-[#DC2626] text-white rounded-2xl px-4 py-3 shadow-2xl border border-[#F59E0B]/40 flex items-center justify-between active:scale-[0.98]"
          >
            <div className="flex items-center gap-2.5">
              <span className="bg-black/40 text-[#F59E0B] font-black text-xs px-2.5 py-1 rounded-lg">{cart.length} item{cart.length > 1 ? 's' : ''}</span>
              <span className="font-bold text-sm">View Order</span>
            </div>
            <div className="flex items-center gap-1 font-black text-lg">
              {formatINR(netPayablePaise)}
              <ChevronRight className="w-5 h-5 text-[#F59E0B]" />
            </div>
          </button>
        </div>
      )}

      {/* MOBILE BOTTOM NAV */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#16181E]/95 backdrop-blur border-t border-[#2A2D38] px-1 py-1.5">
        <div className="grid grid-cols-7 gap-0.5">
          {navItems.map((nav) => {
            const Icon = nav.icon;
            const active = activeTab === nav.id;
            return (
              <button
                key={nav.id}
                onClick={() => setActiveTab(nav.id)}
                className={`flex flex-col items-center justify-center py-1.5 rounded-xl transition-all ${
                  active ? 'bg-[#DC2626]/20 text-[#F59E0B]' : 'text-zinc-400'
                }`}
              >
                <Icon className="w-4 h-4 mb-0.5" />
                <span className="text-[9px] font-bold">{nav.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* MOBILE CART DRAWER */}
      {cartDrawerOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end lg:hidden">
          <div className="w-full max-h-[88vh] bg-[#16181E] rounded-t-3xl border-t border-[#2A2D38] flex flex-col">
            <div className="px-4 py-3.5 border-b border-[#2A2D38] flex items-center justify-between">
              <h2 className="font-black text-base flex items-center gap-2"><UtensilsCrossed className="w-4 h-4 text-[#F59E0B]" /> Order Details</h2>
              <button onClick={() => setCartDrawerOpen(false)} className="p-2 rounded-xl bg-[#1F222A]"><X className="w-4 h-4" /></button>
            </div>
            <div className="flex-1 overflow-y-auto p-4">
              <CartPanelContent
                cart={cart} orderType={orderType} setOrderType={setOrderType}
                grossSubtotalPaise={grossSubtotalPaise} discountInput={discountInput} setDiscountInput={setDiscountInput}
                discountPaise={discountPaise} netPayablePaise={netPayablePaise}
                onUpdateQty={updateCartQty} onRemoveCartItem={removeCartItem}
                onEditWeightItem={(c) => {
                  const m = menu.find((x) => x.id === c.menuId);
                  if (m) setWeightModalItem({ item: m, editingCartId: c.cartId, initialAmount: c.totalPaise / 100 });
                }}
                onPrintKOT={() => { if (cart.length > 0) { showToast(`KOT sent for ${orderType}`); window.print?.(); } }}
                onOpenCheckout={() => { setCartDrawerOpen(false); setCheckoutOpen(true); }}
              />
            </div>
          </div>
        </div>
      )}

      {/* MODALS */}
      {weightModalItem && (
        <WeightBillingModal
          item={weightModalItem.item} editingCartId={weightModalItem.editingCartId} initialAmount={weightModalItem.initialAmount}
          onClose={() => setWeightModalItem(null)} onConfirm={handleAddWeightItem}
        />
      )}

      {sizeModalItem && (
        <SizeSelectionModal item={sizeModalItem} onClose={() => setSizeModalItem(null)} onSelect={handleAddSizeItem} />
      )}

      {checkoutOpen && (
        <CheckoutModal
          billId={pendingBillId}
          grossPaise={grossSubtotalPaise} discountPaise={discountPaise} netPaise={netPayablePaise}
          orderType={orderType} customers={customers} onAddCustomer={handleAddCustomer}
          latestUpiPayment={latestUpiPayment}
          onClose={() => setCheckoutOpen(false)} onComplete={handleCompleteBill}
        />
      )}

      {/* FULL-SCREEN DARK-LUXURY BILLING SUCCESS OVERLAY */}
      {successBill && (
        <BillingSuccessOverlay
          bill={successBill}
          onGetReceipt={() => nativeShareText(`Bill ${successBill.id} - ${SHOP_NAME}`, formatReceiptText(successBill), showToast)}
          onHome={() => { setSuccessBill(null); setActiveTab('dashboard'); }}
          onNewOrder={() => { setSuccessBill(null); setEditingBillMeta(null); setActiveTab('billing'); }}
        />
      )}

      {udhaarPrompt && (
        <div className="fixed inset-0 z-[110] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-xs bg-[#16181E] border border-[#F59E0B]/50 rounded-3xl p-5 text-center space-y-3 shadow-2xl">
            <MessageCircle className="w-10 h-10 text-[#10B981] mx-auto" />
            <h3 className="font-black text-base">Send Udhaar Reminder?</h3>
            <p className="text-xs text-zinc-300">
              <strong>{udhaarPrompt.customer.name}</strong> balance is <span className="text-[#DC2626] font-black">{formatINR(udhaarPrompt.balancePaise)}</span>.
            </p>
            <div className="grid grid-cols-2 gap-2 pt-1">
              <button onClick={() => setUdhaarPrompt(null)} className="bg-[#1F222A] py-2.5 rounded-xl text-xs font-bold">Later</button>
              <a
                href={buildUdhaarWhatsAppUrl(udhaarPrompt.customer, udhaarPrompt.balancePaise, udhaarPrompt.billId, udhaarPrompt.date)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setUdhaarPrompt(null)}
                className="bg-[#10B981] text-[#0D0E12] py-2.5 rounded-xl text-xs font-black flex items-center justify-center gap-1"
              >
                <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
              </a>
            </div>
          </div>
        </div>
      )}

      {selectedBillDetail && (
        <BillDetailModal
          bill={selectedBillDetail}
          onClose={() => setSelectedBillDetail(null)}
          onCancelBill={handleCancelBill}
          onEditBill={handleEditBill}
          onShare={() => nativeShareText(`Bill ${selectedBillDetail.id}`, formatReceiptText(selectedBillDetail), showToast)}
          onPrint={() => window.print?.()}
        />
      )}

      {openingStockModalOpen && (
        <OpeningStockModal
          stock={stock}
          onClose={() => setOpeningStockModalOpen(false)}
          onSave={handleSaveOpeningStock}
        />
      )}

      {menuManagerOpen && (
        <MenuManagerModal
          menu={menu}
          onClose={() => setMenuManagerOpen(false)}
          onSave={(updatedMenu) => {
            setMenu(updatedMenu);
            addAuditLog('MENU_UPDATED', 'Updated menu items/prices/images/pool');
            showToast('Menu saved!');
            setMenuManagerOpen(false);
          }}
        />
      )}

      {settingsModalOpen && (
        <SettingsModal
          firebaseCfg={firebaseCfg}
          settings={settings}
          onClose={() => setSettingsModalOpen(false)}
          onSave={(cfg, nextSettings) => {
            setFirebaseCfg(cfg);
            setSettings(nextSettings);
            showToast('Settings saved!');
            setSettingsModalOpen(false);
          }}
        />
      )}
    </div>
  );
}

// ==========================================
// 4. BILLING SUCCESS OVERLAY (with animated checkmark & chime)
// ==========================================
function BillingSuccessOverlay({ bill, onGetReceipt, onHome, onNewOrder }) {
  return (
    <div className="fixed inset-0 z-[100] bg-[#0D0E12] flex flex-col justify-between p-6 text-white">
      <div />
      <div className="flex flex-col items-center text-center">
        {/* Glowing Emerald Checkmark Ring */}
        <div className="relative w-32 h-32 mb-6 flex items-center justify-center">
          <div className="absolute inset-0 rounded-full bg-[#10B981]/20 animate-ping" />
          <div className="relative w-28 h-28 rounded-full border-4 border-[#10B981] bg-[#10B981]/10 flex items-center justify-center shadow-[0_0_50px_rgba(16,185,129,0.45)]">
            <svg viewBox="0 0 52 52" className="w-16 h-16 stroke-[#10B981] fill-none" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 27l7 7 16-16" />
            </svg>
          </div>
        </div>

        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#10B981] mb-1">Payment Complete</p>
        <div className="text-5xl sm:text-6xl font-black text-white tracking-tight">{formatINR(bill.netPaise)}</div>
        <p className="text-xs text-zinc-400 mt-2">{bill.primaryMethod} • {bill.orderSource}</p>
      </div>

      <div className="w-full max-w-md mx-auto space-y-4">
        {/* Aligned Receipt ID & Item Count Row */}
        <div className="flex items-center justify-between text-[11px] font-bold tracking-wide text-zinc-300 border-t border-[#2A2D38] pt-3">
          <span>RECEIPT ID: <strong className="text-[#F59E0B] font-mono">{bill.id}</strong></span>
          <span>ITEM COUNT: <strong className="text-white">{bill.itemCount}</strong></span>
        </div>

        {/* GET RECEIPT / SHARE */}
        <button
          onClick={onGetReceipt}
          className="w-full py-4 rounded-2xl bg-gradient-to-r from-[#10B981] to-[#059669] hover:from-[#34D399] hover:to-[#10B981] text-[#0D0E12] font-black text-sm tracking-wide flex items-center justify-center gap-2 shadow-lg shadow-emerald-950/60"
        >
          <Share2 className="w-4 h-4" /> GET RECEIPT / SHARE
        </button>

        {/* HOME & NEW ORDER */}
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={onHome}
            className="py-3.5 rounded-2xl bg-[#16181E] hover:bg-[#1F222A] border border-[#2A2D38] text-white font-black text-xs tracking-wide flex items-center justify-center gap-1.5"
          >
            <Home className="w-4 h-4 text-[#F59E0B]" /> HOME
          </button>
          <button
            onClick={onNewOrder}
            className="py-3.5 rounded-2xl bg-gradient-to-r from-[#B91C1C] to-[#DC2626] hover:from-[#DC2626] hover:to-[#EF4444] text-white font-black text-xs tracking-wide flex items-center justify-center gap-1.5"
          >
            <Plus className="w-4 h-4" /> NEW ORDER
          </button>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// 5. DAILY OPENING RAW CHICKEN STOCK MODAL & VIEW
// ==========================================
function OpeningStockModal({ stock, onClose, onSave }) {
  const [mode, setMode] = useState('opening'); // opening | add
  const [normalKg, setNormalKg] = useState(mode === 'opening' && stock.normalGrams > 0 ? String((stock.normalGrams / 1000).toFixed(2)) : '5');
  const [normalPrice, setNormalPrice] = useState(String((stock.normalPricePerKgPaise || 18000) / 100));
  const [bonelessKg, setBonelessKg] = useState(mode === 'opening' && stock.bonelessGrams > 0 ? String((stock.bonelessGrams / 1000).toFixed(2)) : '3');
  const [bonelessPrice, setBonelessPrice] = useState(String((stock.bonelessPricePerKgPaise || 28000) / 100));

  const nCost = (Number(normalKg) || 0) * (Number(normalPrice) || 0);
  const bCost = (Number(bonelessKg) || 0) * (Number(bonelessPrice) || 0);

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-[#16181E] border border-[#2A2D38] rounded-3xl p-5 shadow-2xl space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-black flex items-center gap-2"><Scale className="w-5 h-5 text-[#F59E0B]" /> Raw Chicken Record</h2>
            <p className="text-[11px] text-zinc-400">Record today's weight (kg) & price per kg</p>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl bg-[#1F222A]"><X className="w-4 h-4" /></button>
        </div>

        <div className="grid grid-cols-2 bg-[#0D0E12] p-1 rounded-xl border border-[#2A2D38]">
          <button onClick={() => setMode('opening')} className={`py-1.5 rounded-lg text-xs font-bold ${mode === 'opening' ? 'bg-[#1F222A] text-[#F59E0B]' : 'text-zinc-400'}`}>
            Set Opening Stock
          </button>
          <button onClick={() => setMode('add')} className={`py-1.5 rounded-lg text-xs font-bold ${mode === 'add' ? 'bg-[#1F222A] text-[#10B981]' : 'text-zinc-400'}`}>
            + Add Extra Purchase
          </button>
        </div>

        {/* Normal Chicken */}
        <div className="bg-[#0D0E12] border border-[#2A2D38] rounded-2xl p-3.5 space-y-2">
          <div className="flex justify-between text-xs font-bold">
            <span className="text-[#F59E0B]">Normal Chicken</span>
            <span className="text-zinc-400">Cost: ₹{nCost.toFixed(0)}</span>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="text-[10px] text-zinc-400 block mb-1">Weight (kg)</label>
              <input type="number" step="0.1" value={normalKg} onChange={(e) => setNormalKg(e.target.value)} className="w-full bg-[#16181E] border border-[#2A2D38] focus:border-[#F59E0B] rounded-xl px-3 py-2 text-sm font-black outline-none" />
            </div>
            <div>
              <label className="text-[10px] text-zinc-400 block mb-1">Price / kg (₹)</label>
              <input type="number" value={normalPrice} onChange={(e) => setNormalPrice(e.target.value)} className="w-full bg-[#16181E] border border-[#2A2D38] focus:border-[#F59E0B] rounded-xl px-3 py-2 text-sm font-black outline-none" />
            </div>
          </div>
        </div>

        {/* Boneless Chicken */}
        <div className="bg-[#0D0E12] border border-[#2A2D38] rounded-2xl p-3.5 space-y-2">
          <div className="flex justify-between text-xs font-bold">
            <span className="text-[#10B981]">Boneless Chicken</span>
            <span className="text-zinc-400">Cost: ₹{bCost.toFixed(0)}</span>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="text-[10px] text-zinc-400 block mb-1">Weight (kg)</label>
              <input type="number" step="0.1" value={bonelessKg} onChange={(e) => setBonelessKg(e.target.value)} className="w-full bg-[#16181E] border border-[#2A2D38] focus:border-[#10B981] rounded-xl px-3 py-2 text-sm font-black outline-none" />
            </div>
            <div>
              <label className="text-[10px] text-zinc-400 block mb-1">Price / kg (₹)</label>
              <input type="number" value={bonelessPrice} onChange={(e) => setBonelessPrice(e.target.value)} className="w-full bg-[#16181E] border border-[#2A2D38] focus:border-[#10B981] rounded-xl px-3 py-2 text-sm font-black outline-none" />
            </div>
          </div>
        </div>

        <div className="flex justify-between items-center text-xs px-1">
          <span className="text-zinc-400 font-bold">Total Chicken Cost</span>
          <span className="text-lg font-black text-[#F59E0B]">₹{(nCost + bCost).toFixed(0)}</span>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <button onClick={onClose} className="bg-[#1F222A] py-3 rounded-xl text-xs font-bold">Skip</button>
          <button
            onClick={() => onSave({ normalKg, normalPricePerKg: normalPrice, bonelessKg, bonelessPricePerKg: bonelessPrice, mode })}
            className="bg-gradient-to-r from-[#10B981] to-[#059669] text-[#0D0E12] py-3 rounded-xl text-xs font-black"
          >
            SAVE RECORD
          </button>
        </div>
      </div>
    </div>
  );
}

function StockView({ stock, openingLogs, onUpdateStock, onOpenEntryModal }) {
  const adjustStock = (pool, deltaGrams) => {
    onUpdateStock((prev) => ({
      ...prev,
      [pool]: Math.max(0, prev[pool] + deltaGrams),
    }));
  };

  return (
    <div className="space-y-4 max-w-4xl mx-auto">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-lg font-black flex items-center gap-2"><Scale className="w-5 h-5 text-[#F59E0B]" /> Live Chicken Stock</h2>
        <button onClick={onOpenEntryModal} className="bg-[#DC2626] text-xs font-black px-3 py-2 rounded-xl flex items-center gap-1.5">
          <Plus className="w-4 h-4" /> Opening / Purchase
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {/* Normal Chicken Card */}
        <div className="bg-[#16181E] border border-[#2A2D38] rounded-2xl p-4 space-y-3">
          <div className="flex justify-between items-start">
            <div>
              <div className="text-xs font-bold text-[#F59E0B]">NORMAL CHICKEN</div>
              <div className="text-3xl font-black mt-1">{formatKgGrams(stock.normalGrams)}</div>
              <div className="text-[10px] text-zinc-400">Rate: {formatINR(stock.normalPricePerKgPaise)}/kg • Alert below {formatKgGrams(stock.normalThresholdGrams)}</div>
            </div>
            {stock.normalGrams <= stock.normalThresholdGrams && (
              <span className="text-[10px] font-black bg-red-950 text-red-300 border border-[#DC2626] px-2 py-0.5 rounded-full">LOW</span>
            )}
          </div>
          <div className="flex gap-2">
            <button onClick={() => adjustStock('normalGrams', -250)} className="flex-1 bg-[#0D0E12] border border-[#2A2D38] py-2 rounded-xl text-xs font-bold">-250g</button>
            <button onClick={() => adjustStock('normalGrams', 500)} className="flex-1 bg-[#0D0E12] border border-[#2A2D38] py-2 rounded-xl text-xs font-bold text-[#10B981]">+500g</button>
            <button onClick={() => adjustStock('normalGrams', 1000)} className="flex-1 bg-[#0D0E12] border border-[#2A2D38] py-2 rounded-xl text-xs font-bold text-[#10B981]">+1kg</button>
          </div>
          <p className="text-[10px] text-zinc-500">Auto-deducts: Fried Chicken (exact g), Wings (250g), Lollipops (250g), Leg Piece (130g)</p>
        </div>

        {/* Boneless Chicken Card */}
        <div className="bg-[#16181E] border border-[#2A2D38] rounded-2xl p-4 space-y-3">
          <div className="flex justify-between items-start">
            <div>
              <div className="text-xs font-bold text-[#10B981]">BONELESS CHICKEN</div>
              <div className="text-3xl font-black mt-1">{formatKgGrams(stock.bonelessGrams)}</div>
              <div className="text-[10px] text-zinc-400">Rate: {formatINR(stock.bonelessPricePerKgPaise)}/kg • Alert below {formatKgGrams(stock.bonelessThresholdGrams)}</div>
            </div>
            {stock.bonelessGrams <= stock.bonelessThresholdGrams && (
              <span className="text-[10px] font-black bg-red-950 text-red-300 border border-[#DC2626] px-2 py-0.5 rounded-full">LOW</span>
            )}
          </div>
          <div className="flex gap-2">
            <button onClick={() => adjustStock('bonelessGrams', -250)} className="flex-1 bg-[#0D0E12] border border-[#2A2D38] py-2 rounded-xl text-xs font-bold">-250g</button>
            <button onClick={() => adjustStock('bonelessGrams', 500)} className="flex-1 bg-[#0D0E12] border border-[#2A2D38] py-2 rounded-xl text-xs font-bold text-[#10B981]">+500g</button>
            <button onClick={() => adjustStock('bonelessGrams', 1000)} className="flex-1 bg-[#0D0E12] border border-[#2A2D38] py-2 rounded-xl text-xs font-bold text-[#10B981]">+1kg</button>
          </div>
          <p className="text-[10px] text-zinc-500">Auto-deducts: Popcorn & Strips (exact g), Pizza (100g), Burger (85g), Sandwich (100g), Cheese Bowl (130g), Wrap (100g)</p>
        </div>
      </div>

      {/* Daily Opening / Purchase History */}
      <div className="bg-[#16181E] border border-[#2A2D38] rounded-2xl p-4 space-y-2.5">
        <h3 className="text-sm font-black text-[#F59E0B]">Opening & Purchase History</h3>
        {openingLogs.length === 0 ? (
          <p className="text-xs text-zinc-500">No entries recorded yet.</p>
        ) : (
          openingLogs.map((l) => (
            <div key={l.id} className="bg-[#0D0E12] border border-[#2A2D38] rounded-xl p-3 flex justify-between items-center text-xs">
              <div>
                <div className="font-bold text-white">{l.mode} • {l.displayDate} {l.displayTime}</div>
                <div className="text-[11px] text-zinc-400 mt-0.5">
                  Normal: {formatKgGrams(l.normalGrams)} (@{formatINR(l.normalPricePerKgPaise)}/kg) • Boneless: {formatKgGrams(l.bonelessGrams)} (@{formatINR(l.bonelessPricePerKgPaise)}/kg)
                </div>
              </div>
              <div className="font-black text-[#F59E0B]">{formatINR(l.normalCostPaise + l.bonelessCostPaise)}</div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

// ==========================================
// 6. BILLING VIEW & CART PANEL
// ==========================================
function BillingView({
  menu, cart, orderType, setOrderType, grossSubtotalPaise, discountInput, setDiscountInput,
  discountPaise, netPayablePaise, onOpenWeightModal, onOpenSizeModal,
  onAddFixedItem, onUpdateQty, onRemoveCartItem, onPrintKOT, onOpenCheckout,
}) {
  const [search, setSearch] = useState('');
  const [selectedCat, setSelectedCat] = useState('All');
  const categories = ['All', 'By Weight', 'Packs', 'Fast Food', 'Sides'];

  const filteredMenu = useMemo(() => {
    return menu.filter((item) => {
      if (!item.enabled) return false;
      const matchCat = selectedCat === 'All' || item.category === selectedCat;
      const matchSearch = item.name.toLowerCase().includes(search.trim().toLowerCase());
      return matchCat && matchSearch;
    });
  }, [menu, selectedCat, search]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      <div className="lg:col-span-8 space-y-3.5">
        <div className="relative">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text" value={search} onChange={(e) => setSearch(e.target.value)}
            placeholder="Search food item..."
            className="w-full bg-[#16181E] border border-[#2A2D38] focus:border-[#F59E0B] rounded-xl pl-10 pr-4 py-2.5 text-sm outline-none"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {categories.map((cat) => (
            <button
              key={cat} onClick={() => setSelectedCat(cat)}
              className={`px-4 py-1.5 rounded-full text-xs font-bold whitespace-nowrap border ${
                selectedCat === cat ? 'bg-[#F59E0B] border-[#F59E0B] text-[#0D0E12]' : 'bg-[#16181E] border-[#2A2D38] text-zinc-300'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
          {filteredMenu.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                if (item.type === 'weight') onOpenWeightModal(item);
                else if (item.type === 'size') onOpenSizeModal(item);
                else onAddFixedItem(item);
              }}
              className="group bg-[#16181E] border border-[#2A2D38] hover:border-[#F59E0B]/70 rounded-2xl overflow-hidden text-left transition-all active:scale-[0.97] shadow-lg"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#1F222A]">
                <img src={item.image} alt={item.name} loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0D0E12] via-[#0D0E12]/25 to-transparent" />
                {item.type === 'weight' && (
                  <span className="absolute top-2 right-2 text-[9px] font-black uppercase bg-black/75 text-[#F59E0B] border border-[#F59E0B]/50 px-2 py-0.5 rounded-full">
                    ₹ / Wt
                  </span>
                )}
                {item.type === 'size' && (
                  <span className="absolute top-2 right-2 text-[9px] font-black uppercase bg-black/75 text-blue-300 border border-blue-400/50 px-2 py-0.5 rounded-full">
                    S / L
                  </span>
                )}
              </div>
              <div className="p-3 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="font-bold text-sm text-white truncate">{item.name}</h3>
                  <div className="flex items-baseline gap-1 mt-0.5">
                    {item.type === 'size' ? (
                      <span className="text-xs font-black text-[#F59E0B]">₹70 / ₹120</span>
                    ) : (
                      <>
                        <span className="text-sm font-black text-[#F59E0B]">{formatINR(item.pricePaise)}</span>
                        <span className="text-[10px] text-zinc-400">{item.unitLabel}</span>
                      </>
                    )}
                  </div>
                </div>
                <div className="w-7 h-7 rounded-lg bg-[#1F222A] group-hover:bg-[#DC2626] flex items-center justify-center shrink-0">
                  <Plus className="w-4 h-4 text-white" />
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      <div className="hidden lg:block lg:col-span-4 sticky top-[76px]">
        <div className="bg-[#16181E] border border-[#2A2D38] rounded-3xl p-4 shadow-2xl">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-black text-base flex items-center gap-2"><UtensilsCrossed className="w-4 h-4 text-[#F59E0B]" /> Order Details</h2>
            <span className="text-xs font-bold text-zinc-400">{cart.length} item(s)</span>
          </div>
          <CartPanelContent
            cart={cart} orderType={orderType} setOrderType={setOrderType}
            grossSubtotalPaise={grossSubtotalPaise} discountInput={discountInput} setDiscountInput={setDiscountInput}
            discountPaise={discountPaise} netPayablePaise={netPayablePaise}
            onUpdateQty={onUpdateQty} onRemoveCartItem={onRemoveCartItem}
            onEditWeightItem={(c) => {
              const m = menu.find((x) => x.id === c.menuId);
              if (m) onOpenWeightModal(m, c.cartId, c.totalPaise / 100);
            }}
            onPrintKOT={onPrintKOT} onOpenCheckout={onOpenCheckout}
          />
        </div>
      </div>
    </div>
  );
}

function CartPanelContent({
  cart, orderType, setOrderType, grossSubtotalPaise, discountInput, setDiscountInput,
  discountPaise, netPayablePaise, onUpdateQty, onRemoveCartItem,
  onEditWeightItem, onPrintKOT, onOpenCheckout,
}) {
  return (
    <div className="space-y-3.5">
      <div className="grid grid-cols-3 bg-[#0D0E12] p-1 rounded-xl border border-[#2A2D38]">
        {['Take Away', 'Dine In', 'Swiggy'].map((t) => (
          <button key={t} onClick={() => setOrderType(t)} className={`py-1.5 rounded-lg text-[11px] font-bold ${orderType === t ? 'bg-[#1F222A] text-[#F59E0B]' : 'text-zinc-400'}`}>
            {t}
          </button>
        ))}
      </div>

      {cart.length === 0 ? (
        <div className="py-10 text-center text-zinc-500">
          <ShoppingBag className="w-10 h-10 mx-auto mb-2 opacity-25" />
          <p className="text-sm font-semibold">No items added</p>
        </div>
      ) : (
        <>
          <div className="space-y-2 max-h-[290px] overflow-y-auto pr-1">
            {cart.map((item) => (
              <div key={item.cartId} className="bg-[#0D0E12] border border-[#2A2D38] rounded-xl p-2.5 flex items-center gap-2.5">
                <img src={item.image} alt={item.name} className="w-10 h-10 rounded-lg object-cover shrink-0" />
                <div className="min-w-0 flex-1">
                  <div className="font-bold text-xs truncate">{item.name}</div>
                  <div className="text-[10px] text-zinc-400">
                    {item.type === 'weight' ? <span className="text-[#F59E0B]">{item.weightGrams.toFixed(2)} g</span> : `${formatINR(item.unitPricePaise)} × ${item.qty}`}
                  </div>
                </div>
                {item.type === 'weight' ? (
                  <button onClick={() => onEditWeightItem(item)} className="text-[10px] bg-[#1F222A] px-2 py-1 rounded-lg font-bold text-[#F59E0B]">Edit</button>
                ) : (
                  <div className="flex items-center bg-[#1F222A] rounded-full border border-[#2A2D38]">
                    <button onClick={() => onUpdateQty(item.cartId, -1)} className="p-1.5"><Minus className="w-3 h-3" /></button>
                    <span className="w-5 text-center text-xs font-black">{item.qty}</span>
                    <button onClick={() => onUpdateQty(item.cartId, 1)} className="p-1.5"><Plus className="w-3 h-3" /></button>
                  </div>
                )}
                <div className="text-right min-w-[46px]">
                  <div className="text-xs font-black">{formatINR(item.totalPaise)}</div>
                  <button onClick={() => onRemoveCartItem(item.cartId)} className="text-zinc-500 hover:text-[#DC2626]"><Trash2 className="w-3.5 h-3.5 inline" /></button>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-[#0D0E12] border border-[#2A2D38] rounded-2xl p-3 space-y-2 text-xs">
            <div className="flex justify-between text-zinc-400"><span>Gross Subtotal</span><span className="font-bold text-white">{formatINR(grossSubtotalPaise)}</span></div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-zinc-400">Discount (₹)</span>
              <input type="number" min="0" value={discountInput} onChange={(e) => setDiscountInput(e.target.value)} placeholder="0" className="w-20 bg-[#16181E] border border-[#2A2D38] rounded-lg px-2 py-1 text-right text-xs font-bold text-[#F59E0B] outline-none" />
            </div>
            {discountPaise > 0 && <div className="flex justify-between text-[#10B981]"><span>Discount</span><span>- {formatINR(discountPaise)}</span></div>}
            <div className="flex justify-between items-center pt-2 border-t border-[#2A2D38]">
              <span className="font-black text-sm">Net Payable</span>
              <span className="font-black text-xl text-[#F59E0B]">{formatINR(netPayablePaise)}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <button onClick={onPrintKOT} className="bg-[#1F222A] border border-[#2A2D38] font-bold py-3 rounded-xl text-xs flex items-center justify-center gap-1.5">
              <Printer className="w-4 h-4" /> Print KOT
            </button>
            <button onClick={onOpenCheckout} className="bg-gradient-to-r from-[#B91C1C] to-[#DC2626] font-black py-3 rounded-xl text-xs shadow-lg">
              Print Bill / Pay
            </button>
          </div>
        </>
      )}
    </div>
  );
}

// ==========================================
// 7. WEIGHT & SIZE MODALS
// ==========================================
function WeightBillingModal({ item, editingCartId, initialAmount, onClose, onConfirm }) {
  const [amountStr, setAmountStr] = useState(initialAmount ? String(initialAmount) : '');
  const inputRef = useRef(null);
  useEffect(() => { setTimeout(() => inputRef.current?.focus(), 60); }, []);

  const parsedRupees = Number(amountStr);
  const isValid = amountStr !== '' && !isNaN(parsedRupees) && parsedRupees > 0;
  const amountPaise = isValid ? toPaise(parsedRupees) : 0;
  const weightGrams = isValid ? (amountPaise / item.pricePaise) * 1000 : 0;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-sm bg-[#16181E] border border-[#2A2D38] rounded-3xl overflow-hidden shadow-2xl">
        <div className="relative h-24 w-full">
          <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#16181E] via-[#16181E]/50 to-transparent" />
          <button onClick={onClose} className="absolute top-3 right-3 p-2 rounded-xl bg-black/60"><X className="w-4 h-4" /></button>
          <div className="absolute bottom-2 left-4">
            <h2 className="text-lg font-black">{item.name}</h2>
            <p className="text-xs font-bold text-[#F59E0B]">{formatINR(item.pricePaise)} / kg</p>
          </div>
        </div>
        <div className="p-5 space-y-3.5">
          <input ref={inputRef} type="number" inputMode="decimal" value={amountStr} onChange={(e) => setAmountStr(e.target.value)} placeholder="Enter amount ₹ (e.g. 200)" className="w-full bg-[#0D0E12] border-2 border-[#2A2D38] focus:border-[#F59E0B] rounded-2xl px-4 py-3 text-2xl font-black text-center outline-none" />
          <div className="grid grid-cols-3 gap-2">
            {[100, 150, 200, 250, 300, 500].map((amt) => (
              <button key={amt} onClick={() => setAmountStr(String(amt))} className="bg-[#0D0E12] border border-[#2A2D38] hover:border-[#F59E0B] text-xs font-black py-2 rounded-xl text-[#F59E0B]">₹{amt}</button>
            ))}
          </div>
          <div className="bg-[#0D0E12] border border-[#2A2D38] rounded-2xl p-3.5 flex justify-between">
            <div><div className="text-[10px] font-bold text-zinc-400">WEIGHT</div><div className="text-2xl font-black text-[#10B981]">{isValid ? `${weightGrams.toFixed(2)} g` : '0.00 g'}</div></div>
            <div className="text-right"><div className="text-[10px] font-bold text-zinc-400">BILL</div><div className="text-2xl font-black text-[#F59E0B]">{isValid ? formatINR(amountPaise) : '₹0'}</div></div>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <button onClick={onClose} className="bg-[#1F222A] font-bold py-3 rounded-xl text-xs">Cancel</button>
            <button disabled={!isValid} onClick={() => onConfirm(item, amountPaise, weightGrams, editingCartId)} className="bg-gradient-to-r from-[#B91C1C] to-[#DC2626] disabled:opacity-40 font-black py-3 rounded-xl text-xs">
              {editingCartId ? 'UPDATE' : 'ADD TO BILL'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function SizeSelectionModal({ item, onClose, onSelect }) {
  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-xs bg-[#16181E] border border-[#2A2D38] rounded-3xl p-5 shadow-2xl">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-black">{item.name}</h2>
          <button onClick={onClose} className="p-2 rounded-xl bg-[#1F222A]"><X className="w-4 h-4" /></button>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {item.sizes.map((s) => (
            <button key={s.label} onClick={() => onSelect(item, s)} className="bg-[#0D0E12] border-2 border-[#2A2D38] hover:border-[#F59E0B] rounded-2xl p-5 text-center">
              <div className="text-base font-black">{s.label}</div>
              <div className="text-xl font-black text-[#F59E0B] mt-1">{formatINR(s.pricePaise)}</div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

// ==========================================
// 8. CHECKOUT MODAL WITH DEDICATED PHONEPE UPI QR SCANNER CARD
// ==========================================
  function CheckoutModal({
  billId, grossPaise, discountPaise, netPaise, orderType,
  customers, onAddCustomer, latestUpiPayment, onClose, onComplete,
}) {
  const [method, setMethod] = useState(orderType === 'Swiggy' ? 'Swiggy Online' : 'Cash');
  const [txnRef, setTxnRef] = useState('');
  const [swiggyOrderId, setSwiggyOrderId] = useState('');
  const [selectedCustId, setSelectedCustId] = useState('');
  const [newCustName, setNewCustName] = useState('');
  const [newCustMobile, setNewCustMobile] = useState('');
  const [showNewCust, setShowNewCust] = useState(false);

  const [splitCash, setSplitCash] = useState('');
  const [splitUpi, setSplitUpi] = useState('');
  const [splitCredit, setSplitCredit] = useState('');

  
     const autoTriggeredRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  // Unique signature combining txnId + rawText so even repeated ₹1 tests work
  const getSigKey = (upi) => {
    if (!upi) return '';
    return `${upi.txnId || ''}__${upi.rawText || ''}`;
  };

  const baselineSigRef = useRef(getSigKey(latestUpiPayment));

  // Reset baseline whenever CheckoutModal opens or user switches to UPI / Split
  useEffect(() => {
    if (method === 'PhonePe UPI' || method === 'Split Payment') {
      baselineSigRef.current = getSigKey(latestUpiPayment);
      autoTriggeredRef.current = false;
    }
  }, [method]);

  // Calculate expected UPI Paise (Full UPI mode OR Split remaining UPI)
  const expectedUpiPaise = useMemo(() => {
    if (method === 'PhonePe UPI') return netPaise;
    if (method === 'Split Payment') {
      const manualUpi = toPaise(splitUpi);
      if (manualUpi > 0) return manualUpi;
      const cashP = toPaise(splitCash);
      const credP = toPaise(splitCredit);
      return Math.max(0, netPaise - cashP - credP);
    }
    return 0;
  }, [method, netPaise, splitCash, splitUpi, splitCredit]);

  // Auto-match incoming PhonePe Business notification from Firebase (<0.5s)
  useEffect(() => {
    if (!latestUpiPayment || autoTriggeredRef.current) return;
    if (method !== 'PhonePe UPI' && method !== 'Split Payment') return;
    if (expectedUpiPaise <= 0) return;

    const currentSig = getSigKey(latestUpiPayment);
    if (!currentSig || currentSig === baselineSigRef.current) return;

    const rawSource = String(latestUpiPayment.rawText || latestUpiPayment.amountRupees || '');
    const amtMatch = rawSource.match(/(?:₹|Rs\.?|INR)\s*([0-9,]+(?:\.[0-9]{1,2})?)/i);
    if (!amtMatch) return;
    const cleanAmt = amtMatch[1].replace(/,/g, '');
    const notifPaise = toPaise(cleanAmt);

    if (notifPaise === expectedUpiPaise) {
      autoTriggeredRef.current = true;
      baselineSigRef.current = currentSig;
      const phonePeIdMatch = rawSource.match(/\b(T\d{15,})\b/);
      const autoRef = phonePeIdMatch ? phonePeIdMatch[1] : String(latestUpiPayment.txnId || `UPI-${Date.now()}`);

      if (method === 'PhonePe UPI') {
        onCompleteRef.current({
          payments: [{ method: 'PhonePe UPI', amountPaise: netPaise, ref: autoRef }],
          primaryMethod: 'PhonePe UPI',
          totalPaidPaise: netPaise,
          creditPaise: 0,
          balancePaise: 0,
          paymentStatus: 'PAID',
          transactionRef: autoRef,
          swiggyOrderId: '',
          customerId: null,
          customerName: '',
        });
      } else if (method === 'Split Payment') {
        const c = toPaise(splitCash);
        const cr = toPaise(splitCredit);
        const u = expectedUpiPaise;

        let customerId = selectedCustId || null;
        let customerName = '';
        if (cr > 0) {
          if (showNewCust && newCustName.trim()) {
            const created = onAddCustomer(newCustName, newCustMobile);
            customerId = created.id;
            customerName = created.name;
          } else {
            const found = customers.find((cust) => cust.id === customerId);
            if (!found) {
              setSplitUpi(String(u / 100));
              setTxnRef(autoRef);
              return;
            }
            customerName = found.name;
          }
        }

        const payments = [];
        if (c > 0) payments.push({ method: 'Cash', amountPaise: c });
        if (u > 0) payments.push({ method: 'PhonePe UPI', amountPaise: u, ref: autoRef });
        if (cr > 0) payments.push({ method: 'Customer Credit / Udhaar', amountPaise: cr, ref: customerName });

        const totalPaidPaise = c + u;
        const balancePaise = Math.max(0, netPaise - totalPaidPaise);
        const paymentStatus = totalPaidPaise >= netPaise ? 'PAID' : totalPaidPaise > 0 ? 'PARTIAL' : 'UNPAID';

        onCompleteRef.current({
          payments,
          primaryMethod: 'Split Payment',
          totalPaidPaise,
          creditPaise: cr,
          balancePaise,
          paymentStatus,
          transactionRef: autoRef,
          swiggyOrderId: '',
          customerId,
          customerName,
        });
      }
    }
  }, [
    latestUpiPayment, method, expectedUpiPaise, netPaise,
    splitCash, splitCredit, selectedCustId, showNewCust,
    newCustName, newCustMobile, customers, onAddCustomer,
  ]);
   
        
  const methods = [
    { id: 'Cash', icon: Banknote, label: 'Cash' },
    { id: 'PhonePe UPI', icon: Smartphone, label: 'UPI QR' },
    { id: 'Swiggy Online', icon: Bike, label: 'Swiggy' },
    { id: 'Customer Credit / Udhaar', icon: Wallet, label: 'Udhaar' },
    { id: 'Split Payment', icon: RotateCcw, label: 'Split' },
    { id: 'Other', icon: CreditCard, label: 'Other' },
  ];

  const handleConfirm = () => {
    let customerId = selectedCustId || null;
    let customerName = '';
    const needsCustomer = method === 'Customer Credit / Udhaar' || (method === 'Split Payment' && toPaise(splitCredit) > 0);
    if (needsCustomer) {
      if (showNewCust) {
        if (!newCustName.trim()) return;
        const created = onAddCustomer(newCustName, newCustMobile);
        customerId = created.id;
        customerName = created.name;
      } else {
        const found = customers.find((c) => c.id === customerId);
        if (!found) return;
        customerName = found.name;
      }
    }

    let payments = [];
    let totalPaidPaise = 0;
    let creditPaise = 0;

    if (method === 'Split Payment') {
      const c = toPaise(splitCash);
      const cr = toPaise(splitCredit);
      const u = toPaise(splitUpi) > 0 ? toPaise(splitUpi) : Math.max(0, netPaise - c - cr);
      if (c > 0) payments.push({ method: 'Cash', amountPaise: c });
      if (u > 0) payments.push({ method: 'PhonePe UPI', amountPaise: u, ref: txnRef });
      if (cr > 0) payments.push({ method: 'Customer Credit / Udhaar', amountPaise: cr, ref: customerName });
      totalPaidPaise = c + u;
      creditPaise = cr;
    } else if (method === 'Customer Credit / Udhaar') {
      payments.push({ method, amountPaise: netPaise, ref: customerName });
      creditPaise = netPaise;
    } else {
      payments.push({ method, amountPaise: netPaise, ref: txnRef || swiggyOrderId });
      totalPaidPaise = netPaise;
    }

    const balancePaise = Math.max(0, netPaise - totalPaidPaise);
    const paymentStatus = totalPaidPaise >= netPaise ? 'PAID' : totalPaidPaise > 0 ? 'PARTIAL' : 'UNPAID';

    onComplete({
      payments, primaryMethod: method, totalPaidPaise, creditPaise, balancePaise, paymentStatus,
      transactionRef: txnRef.trim(), swiggyOrderId: swiggyOrderId.trim(), customerId, customerName,
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-3 overflow-y-auto">
      <div className="w-full max-w-md bg-[#16181E] border border-[#2A2D38] rounded-3xl p-5 shadow-2xl my-auto">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-black">Payment • {billId}</h2>
          <button onClick={onClose} className="p-2 rounded-xl bg-[#1F222A]"><X className="w-4 h-4" /></button>
        </div>

        <div className="grid grid-cols-3 gap-2 mb-4">
          {methods.map((m) => {
            const Icon = m.icon;
            const active = method === m.id;
            return (
              <button
                key={m.id} onClick={() => setMethod(m.id)}
                className={`p-2.5 rounded-xl border flex flex-col items-center gap-1 ${
                  active ? 'bg-[#DC2626]/20 border-[#F59E0B] text-[#F59E0B]' : 'bg-[#0D0E12] border-[#2A2D38] text-zinc-300'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="text-[11px] font-bold">{m.label}</span>
              </button>
            );
          })}
        </div>

        {/* FULL PHONEPE UPI QR CARD */}
        {method === 'PhonePe UPI' ? (
          <div className="bg-white rounded-3xl overflow-hidden shadow-2xl mb-4 text-center">
            <div className="bg-[#5F259F] text-white px-4 py-2.5">
              <div className="font-black text-sm tracking-wide">{SHOP_NAME}</div>
              <div className="text-[10px] opacity-90">Scan with PhonePe • GPay • Paytm</div>
            </div>
            <div className="p-4 flex flex-col items-center">
              <div className="text-2xl font-black text-zinc-900 mb-2">{formatINR(netPaise)}</div>
              <div className="border-2 border-zinc-200 rounded-2xl p-2 bg-white">
                <img
                  src={getUpiQrUrl(netPaise / 100, billId)}
                  alt="HABEEB FRIED CHICKEN UPI QR"
                  className="w-48 h-48"
                />
              </div>
              <div className="mt-2.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-300 text-emerald-700 text-[10px] font-black flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                <span>Listening for PhonePe {formatINR(netPaise)} notification...</span>
                <div className="text-[9px] text-zinc-500 mt-1">
                Signal: {latestUpiPayment ? `${latestUpiPayment.rawText || latestUpiPayment.amountRupees} (${latestUpiPayment.txnId})` : 'Waiting...'}
              </div>
                              <div className="text-[9px] text-zinc-600 font-mono mt-1">
                Signal: {latestUpiPayment ? `${latestUpiPayment.rawText || latestUpiPayment.amountRupees || 'No text'} | ${latestUpiPayment.txnId}` : 'None'}
              </div>

              </div>
              <div className="text-xs font-bold text-zinc-700 mt-1.5">UPI ID: <span className="font-mono text-[#5F259F]">{SHOP_UPI_ID}</span></div>
            </div>
          </div>
        ) : (
          <div className="bg-[#0D0E12] border border-[#2A2D38] rounded-2xl p-4 text-center mb-4">
            <div className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Total Payable</div>
            <div className="text-3xl font-black text-[#F59E0B] mt-0.5">{formatINR(netPaise)}</div>
            <div className="text-[10px] text-zinc-500 mt-1">Gross {formatINR(grossPaise)} {discountPaise > 0 && `• Disc -${formatINR(discountPaise)}`}</div>
          </div>
        )}

        {method === 'Swiggy Online' && (
          <input type="text" value={swiggyOrderId} onChange={(e) => setSwiggyOrderId(e.target.value)} placeholder="Enter Swiggy Order ID" className="w-full mb-4 bg-[#0D0E12] border border-[#2A2D38] rounded-xl px-3 py-2.5 text-sm outline-none" />
        )}

        {/* SPLIT PAYMENT WITH LIVE REMAINING UPI QR + AUTO-DETECT */}
        {method === 'Split Payment' && (
          <div className="space-y-3 mb-4">
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="text-[9px] text-zinc-400 block mb-1">Cash ₹</label>
                <input
                  type="number"
                  placeholder="0"
                  value={splitCash}
                  onChange={(e) => {
                    const val = e.target.value;
                    setSplitCash(val);
                    const rem = Math.max(0, netPaise - toPaise(val) - toPaise(splitCredit));
                    setSplitUpi(rem > 0 ? String(rem / 100) : '');
                  }}
                  className="w-full bg-[#0D0E12] border border-[#2A2D38] rounded-xl px-2.5 py-2 text-xs font-bold outline-none"
                />
              </div>
              <div>
                <label className="text-[9px] text-[#F59E0B] block mb-1">Remaining UPI ₹</label>
                <input
                  type="number"
                  placeholder="0"
                  value={splitUpi}
                  onChange={(e) => setSplitUpi(e.target.value)}
                  className="w-full bg-[#0D0E12] border border-[#F59E0B]/60 rounded-xl px-2.5 py-2 text-xs font-bold text-[#F59E0B] outline-none"
                />
              </div>
              <div>
                <label className="text-[9px] text-zinc-400 block mb-1">Udhaar ₹</label>
                <input
                  type="number"
                  placeholder="0"
                  value={splitCredit}
                  onChange={(e) => {
                    const val = e.target.value;
                    setSplitCredit(val);
                    const rem = Math.max(0, netPaise - toPaise(splitCash) - toPaise(val));
                    setSplitUpi(rem > 0 ? String(rem / 100) : '');
                  }}
                  className="w-full bg-[#0D0E12] border border-[#2A2D38] rounded-xl px-2.5 py-2 text-xs font-bold outline-none"
                />
              </div>
            </div>

            {expectedUpiPaise > 0 && (
              <div className="bg-white rounded-2xl p-3 text-center shadow-xl">
                <div className="text-xs font-black text-[#5F259F] mb-1">
                  Scan Remaining UPI: {formatINR(expectedUpiPaise)}
                </div>
                <img
                  src={getUpiQrUrl(expectedUpiPaise / 100, `${billId}-SPLIT`)}
                  alt="Split Remaining UPI QR"
                  className="w-36 h-36 mx-auto border border-zinc-200 rounded-xl p-1"
                />
                <div className="mt-1.5 text-[10px] font-black text-emerald-700 flex items-center justify-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                  <span>Auto-saving when {formatINR(expectedUpiPaise)} received on PhonePe...</span>
                </div>
              </div>
            )}
          </div>
        )}

        {(method === 'Customer Credit / Udhaar' || (method === 'Split Payment' && toPaise(splitCredit) > 0)) && (
          <div className="bg-[#0D0E12] border border-[#2A2D38] rounded-xl p-3 mb-4 space-y-2">
            <div className="flex justify-between text-xs">
              <span className="font-bold text-zinc-300">Customer</span>
              <button onClick={() => setShowNewCust(!showNewCust)} className="text-[#F59E0B] font-bold">{showNewCust ? 'Pick Existing' : '+ New'}</button>
            </div>
            {showNewCust ? (
              <div className="grid grid-cols-2 gap-2">
                <input type="text" placeholder="Name" value={newCustName} onChange={(e) => setNewCustName(e.target.value)} className="bg-[#16181E] border border-[#2A2D38] rounded-lg px-2 py-1.5 text-xs outline-none" />
                <input type="tel" placeholder="Mobile" value={newCustMobile} onChange={(e) => setNewCustMobile(e.target.value)} className="bg-[#16181E] border border-[#2A2D38] rounded-lg px-2 py-1.5 text-xs outline-none" />
              </div>
            ) : (
              <select value={selectedCustId} onChange={(e) => setSelectedCustId(e.target.value)} className="w-full bg-[#16181E] border border-[#2A2D38] rounded-lg px-2 py-2 text-xs outline-none">
                <option value="">-- Choose customer --</option>
                {customers.map((c) => <option key={c.id} value={c.id}>{c.name} ({c.mobile})</option>)}
              </select>
            )}
          </div>
        )}

        <button onClick={handleConfirm} className="w-full bg-gradient-to-r from-[#10B981] to-[#059669] text-[#0D0E12] font-black py-3.5 rounded-xl text-sm shadow-lg">
          {method === 'PhonePe UPI' ? 'Payment Received – Save Bill' : `CONFIRM & SAVE BILL (${formatINR(netPaise)})`}
        </button>
      </div>
    </div>
  );
}


// ==========================================
// 9. DASHBOARD, RECORDS, UDHAAR, SWIGGY, MENU, SETTINGS
// ==========================================
function DashboardView({ bills, customers, openingLogs = [], stock = {} }) {
  const [period, setPeriod] = useState('TODAY');
  const [fromDate, setFromDate] = useState(getTodayISO());
  const [toDate, setToDate] = useState(getTodayISO());

  const periodOptions = [
    { id: 'TODAY', label: 'Today' },
    { id: 'YESTERDAY', label: 'Yesterday' },
    { id: 'LAST_7', label: '7 Days' },
    { id: 'THIS_MONTH', label: 'This Month' },
    { id: 'LAST_1Y', label: '1 Year' },
    { id: 'ALL', label: 'All Time' },
    { id: 'CUSTOM', label: 'Custom Range' },
  ];

  const stats = useMemo(() => {
    const today = getTodayISO();
    const yesterday = getYesterdayISO();
    const monthKey = today.slice(0, 7);

    const d7 = new Date();
    d7.setDate(d7.getDate() - 6);
    const weekISO = `${d7.getFullYear()}-${String(d7.getMonth() + 1).padStart(2, '0')}-${String(d7.getDate()).padStart(2, '0')}`;

    const d1y = new Date();
    d1y.setFullYear(d1y.getFullYear() - 1);
    const yearISO = `${d1y.getFullYear()}-${String(d1y.getMonth() + 1).padStart(2, '0')}-${String(d1y.getDate()).padStart(2, '0')}`;

    const activeBills = bills.filter((b) => b.status !== 'CANCELLED');

    const periodBills = activeBills.filter((b) => {
      if (period === 'TODAY') return b.date === today;
      if (period === 'YESTERDAY') return b.date === yesterday;
      if (period === 'LAST_7') return b.date >= weekISO && b.date <= today;
      if (period === 'THIS_MONTH') return (b.monthKey || b.date.slice(0, 7)) === monthKey;
      if (period === 'LAST_1Y') return b.date >= yearISO && b.date <= today;
      if (period === 'CUSTOM') return b.date >= fromDate && b.date <= toDate;
      return true;
    });

    let totalGross = 0;
    let totalDiscount = 0;
    let totalNet = 0;
    let cashCol = 0;
    let upiCol = 0;
    let swiggyCol = 0;
    let udhaarCol = 0;

    // Fried Chicken Combined Category (Fried Chicken weight + Wings + Lollipops + Leg Piece)
    let fcCatGrams = 0;
    let fcCatPaise = 0;
    const fcSubBreakdown = {};

    // French Fries Combined (Small + Large)
    let friesSmallQty = 0;
    let friesSmallPaise = 0;
    let friesLargeQty = 0;
    let friesLargePaise = 0;

    // Every individual item breakdown
    const itemStatsMap = {};

    const addItemStat = (key, meta) => {
      if (!itemStatsMap[key]) {
        itemStatsMap[key] = {
          key,
          name: meta.name,
          category: meta.category,
          isWeight: meta.isWeight,
          grams: 0,
          qty: 0,
          paise: 0,
        };
      }
      itemStatsMap[key].grams += meta.grams || 0;
      itemStatsMap[key].qty += meta.qty || 0;
      itemStatsMap[key].paise += meta.paise || 0;
    };

    periodBills.forEach((b) => {
      totalGross += b.grossPaise || 0;
      totalDiscount += b.discountPaise || 0;
      totalNet += b.netPaise || 0;

      (b.payments || []).forEach((p) => {
        if (p.method === 'Cash') cashCol += p.amountPaise;
        else if (p.method === 'PhonePe UPI') upiCol += p.amountPaise;
        else if (p.method === 'Swiggy Online') swiggyCol += p.amountPaise;
        else if (p.method === 'Customer Credit / Udhaar' || p.method === 'Udhaar') udhaarCol += p.amountPaise;
      });

      (b.items || []).forEach((it) => {
        const rawName = (it.name || '').trim();
        const lower = rawName.toLowerCase();
        const isWeight = it.type === 'weight';
        const itemGrams = isWeight ? (it.weightGrams || 0) : (it.deductGrams || 0) * (it.qty || 1);
        const itemQty = isWeight ? 1 : (it.qty || 1);
        const itemPaise = it.totalPaise || 0;

        const isFriedChickenCat =
          lower.includes('fried chicken') ||
          lower.includes('wing') ||
          lower.includes('lollipop') ||
          lower.includes('leg piece');

        if (isFriedChickenCat) {
          fcCatGrams += itemGrams;
          fcCatPaise += itemPaise;
          if (!fcSubBreakdown[rawName]) {
            fcSubBreakdown[rawName] = { name: rawName, isWeight, grams: 0, qty: 0, paise: 0 };
          }
          fcSubBreakdown[rawName].grams += itemGrams;
          fcSubBreakdown[rawName].qty += itemQty;
          fcSubBreakdown[rawName].paise += itemPaise;
        }

        if (lower.includes('french fries')) {
          if (lower.includes('large') || it.sizeLabel === 'Large') {
            friesLargeQty += itemQty;
            friesLargePaise += itemPaise;
          } else {
            friesSmallQty += itemQty;
            friesSmallPaise += itemPaise;
          }
          addItemStat('French Fries (All)', {
            name: 'French Fries (Small + Large)',
            category: 'Sides',
            isWeight: false,
            grams: 0,
            qty: itemQty,
            paise: itemPaise,
          });
        } else if (isFriedChickenCat) {
          addItemStat(rawName, {
            name: rawName,
            category: 'Fried Chicken Category',
            isWeight,
            grams: itemGrams,
            qty: itemQty,
            paise: itemPaise,
          });
        } else {
          addItemStat(rawName, {
            name: rawName,
            category: isWeight ? 'Boneless By Weight' : 'Fast Food / Packs',
            isWeight,
            grams: itemGrams,
            qty: itemQty,
            paise: itemPaise,
          });
        }
      });
    });

    const rankedItems = Object.values(itemStatsMap).sort((a, b) => b.paise - a.paise);
    const maxVal = rankedItems[0]?.paise || 1;
    const totalOutstanding = customers.reduce((s, c) => s + Math.max(0, c.totalCreditPaise - c.totalRepaidPaise), 0);

    const monthMap = {};
    activeBills.forEach((b) => {
      const mKey = b.monthKey || (b.date ? b.date.slice(0, 7) : 'Unknown');
      if (!monthMap[mKey]) monthMap[mKey] = { monthKey: mKey, bills: 0, netPaise: 0 };
      monthMap[mKey].bills += 1;
      monthMap[mKey].netPaise += b.netPaise || 0;
    });
    const monthlySummary = Object.values(monthMap).sort((a, b) => b.monthKey.localeCompare(a.monthKey));

    return {
      totalGross,
      totalDiscount,
      totalNet,
      billCount: periodBills.length,
      cashCol,
      upiCol,
      swiggyCol,
      udhaarCol,
      totalOutstanding,
      fcCatGrams,
      fcCatPaise,
      fcSubList: Object.values(fcSubBreakdown).sort((a, b) => b.paise - a.paise),
      friesSmallQty,
      friesSmallPaise,
      friesLargeQty,
      friesLargePaise,
      friesTotalPaise: friesSmallPaise + friesLargePaise,
      rankedItems,
      maxVal,
      monthlySummary,
    };
  }, [bills, customers, period, fromDate, toDate]);

  const todayISO = getTodayISO();
  const todayValidBills = bills.filter((b) => b.date === todayISO && b.status !== 'CANCELLED');
  const todaySalesPaise = todayValidBills.reduce((s, b) => s + b.netPaise, 0);

  const todayOpening = openingLogs.find((log) => log.date === todayISO);
  const openingCostPaise = todayOpening
    ? (todayOpening.normalCostPaise || 0) + (todayOpening.bonelessCostPaise || 0)
    : 0;
  const estProfitPaise = todaySalesPaise - openingCostPaise;
  const marginPct = todaySalesPaise > 0 ? Math.round((estProfitPaise / todaySalesPaise) * 100) : 0;

  const propCount = todayValidBills.filter((b) => (b.createdById || 'proprietor') === 'proprietor').length;
  const mgrCount = todayValidBills.filter((b) => b.createdById === 'manager').length;
  const staffCount = todayValidBills.filter((b) => b.createdById === 'staff').length;

  const handleSendClosingReport = () => {
    const remNormal = ((stock?.normalGrams || 0) / 1000).toFixed(2);
    const remBoneless = ((stock?.bonelessGrams || 0) / 1000).toFixed(2);
    const itemLines = stats.rankedItems.map((it) => {
      const qtyLabel = it.isWeight ? formatKgGrams(it.grams) : `${it.qty} pcs`;
      return `  • ${it.name}: ${qtyLabel} = ${formatINR(it.paise)}`;
    });

    const reportLines = [
      `*HABEEB FRIED CHICKEN — SALES & ITEM REPORT*`,
      `Period: ${period === 'CUSTOM' ? `${fromDate} to ${toDate}` : period}`,
      `----------------------------`,
      `*Total Bills:* ${stats.billCount} | *Net Sales:* ${formatINR(stats.totalNet)}`,
      `  • Cash: ${formatINR(stats.cashCol)} | UPI: ${formatINR(stats.upiCol)}`,
      `----------------------------`,
      `*Fried Chicken Category Total:* ${formatKgGrams(stats.fcCatGrams)} = ${formatINR(stats.fcCatPaise)}`,
      `*French Fries:* Small ${stats.friesSmallQty} (${formatINR(stats.friesSmallPaise)}) + Large ${stats.friesLargeQty} (${formatINR(stats.friesLargePaise)}) = ${formatINR(stats.friesTotalPaise)}`,
      `----------------------------`,
      `*Item-Wise Breakdown:*`,
      ...itemLines,
      `----------------------------`,
      `*Today's Chicken Cost:* ${formatINR(openingCostPaise)} | *Est. Profit:* ${formatINR(estProfitPaise)} (${marginPct}%)`,
      `*Closing Stock:* Normal ${remNormal} kg | Boneless ${remBoneless} kg`,
    ].join('\n');

    window.open(`https://wa.me/919392794379?text=${encodeURIComponent(reportLines)}`, '_blank');
  };

  const handleExportItemCSV = () => {
    const header = 'Rank,Item Name,Category,Quantity / Weight,Total Sales (INR),Tag\n';
    const rows = stats.rankedItems.map((it, idx) => {
      const qtyStr = it.isWeight ? formatKgGrams(it.grams) : `${it.qty} pcs`;
      const tag = idx === 0 ? 'TOP SELLING' : idx === stats.rankedItems.length - 1 && stats.rankedItems.length > 1 ? 'LOW SELLING' : 'REGULAR';
      return [idx + 1, `"${it.name}"`, `"${it.category}"`, `"${qtyStr}"`, (it.paise / 100).toFixed(2), tag].join(',');
    });
    const blob = new Blob([header + rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `HFC_Item_Sales_${period}_${getTodayISO()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const radius = 78, circ = 2 * Math.PI * radius;
  const dashOffset = circ * (1 - Math.min(1, stats.totalNet / 1000000));

  return (
    <div className="space-y-4 max-w-4xl mx-auto">
      <div className="bg-gradient-to-br from-[#16181E] to-[#1E1316] border border-[#F59E0B]/40 rounded-2xl p-4 space-y-3 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-[11px] uppercase tracking-wider font-black text-[#F59E0B]">
              Today&apos;s Profit &amp; Closing Summary
            </div>
            <div className="text-xs text-zinc-400 mt-0.5">
              Sales {formatINR(todaySalesPaise)} − Chicken Cost {formatINR(openingCostPaise)} • Bills: {todayValidBills.length} (P:{propCount} M:{mgrCount} S:{staffCount})
            </div>
          </div>
          <button
            type="button"
            onClick={handleSendClosingReport}
            className="bg-[#10B981] hover:bg-emerald-500 text-black font-black text-xs px-3.5 py-2.5 rounded-xl shadow-lg flex items-center gap-1.5"
          >
            <span>📲 Send Complete WhatsApp Report</span>
          </button>
        </div>

        <div className="grid grid-cols-3 gap-2 pt-2 border-t border-white/10">
          <div className="bg-[#0D0E12]/80 rounded-xl p-2.5 border border-[#2A2D38]">
            <div className="text-[10px] text-zinc-400 font-bold">Chicken Cost</div>
            <div className="text-sm font-black text-red-400 mt-0.5">{formatINR(openingCostPaise)}</div>
          </div>
          <div className="bg-[#0D0E12]/80 rounded-xl p-2.5 border border-[#2A2D38]">
            <div className="text-[10px] text-zinc-400 font-bold">Est. Profit</div>
            <div className={`text-sm font-black mt-0.5 ${estProfitPaise >= 0 ? 'text-[#10B981]' : 'text-red-400'}`}>
              {formatINR(estProfitPaise)}
            </div>
          </div>
          <div className="bg-[#0D0E12]/80 rounded-xl p-2.5 border border-[#2A2D38]">
            <div className="text-[10px] text-zinc-400 font-bold">Margin</div>
            <div className="text-sm font-black text-[#F59E0B] mt-0.5">{marginPct}%</div>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-black flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-[#F59E0B]" /> Item-Wise Sales Analytics
        </h2>
        <button
          onClick={handleExportItemCSV}
          className="bg-[#16181E] border border-[#10B981]/50 text-[#10B981] text-xs font-bold px-3 py-1.5 rounded-xl flex items-center gap-1.5"
        >
          <Download className="w-3.5 h-3.5" /> Export Item CSV
        </button>
      </div>

      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {periodOptions.map((opt) => (
          <button
            key={opt.id}
            onClick={() => setPeriod(opt.id)}
            className={`px-3 py-1.5 rounded-full text-[11px] font-bold whitespace-nowrap border ${
              period === opt.id
                ? 'bg-[#F59E0B] border-[#F59E0B] text-[#0D0E12]'
                : 'bg-[#16181E] border-[#2A2D38] text-zinc-400'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {period === 'CUSTOM' && (
        <div className="bg-[#16181E] border border-[#2A2D38] rounded-2xl p-3 grid grid-cols-2 gap-2.5 text-xs">
          <div>
            <label className="text-[10px] text-zinc-400 block mb-1">From Date</label>
            <input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} className="w-full bg-[#0D0E12] border border-[#2A2D38] rounded-xl px-2.5 py-1.5 outline-none" />
          </div>
          <div>
            <label className="text-[10px] text-zinc-400 block mb-1">To Date</label>
            <input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} className="w-full bg-[#0D0E12] border border-[#2A2D38] rounded-xl px-2.5 py-1.5 outline-none" />
          </div>
        </div>
      )}

      <div className="bg-[#16181E] border border-[#2A2D38] rounded-3xl p-5 flex flex-col items-center">
        <div className="relative w-44 h-44 flex items-center justify-center">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 180 180">
            <defs>
              <linearGradient id="hfcG" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#F59E0B" />
                <stop offset="100%" stopColor="#DC2626" />
              </linearGradient>
            </defs>
            <circle cx="90" cy="90" r={radius} fill="none" stroke="#1F222A" strokeWidth="14" />
            <circle cx="90" cy="90" r={radius} fill="none" stroke="url(#hfcG)" strokeWidth="14" strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={dashOffset} />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">Net Sales</span>
            <span className="text-2xl font-black mt-0.5">{formatINR(stats.totalNet)}</span>
            <span className="text-[10px] font-bold text-[#F59E0B] mt-1">{stats.billCount} Bills</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-[#16181E] border border-[#2A2D38] rounded-2xl p-3.5"><div className="text-[10px] font-bold text-zinc-400">Cash</div><div className="text-xl font-black text-[#10B981] mt-0.5">{formatINR(stats.cashCol)}</div></div>
        <div className="bg-[#16181E] border border-[#2A2D38] rounded-2xl p-3.5"><div className="text-[10px] font-bold text-zinc-400">PhonePe UPI</div><div className="text-xl font-black text-[#F59E0B] mt-0.5">{formatINR(stats.upiCol)}</div></div>
        <div className="bg-[#16181E] border border-[#2A2D38] rounded-2xl p-3.5"><div className="text-[10px] font-bold text-zinc-400">Swiggy</div><div className="text-xl font-black text-orange-400 mt-0.5">{formatINR(stats.swiggyCol)}</div></div>
        <div className="bg-[#16181E] border border-[#2A2D38] rounded-2xl p-3.5"><div className="text-[10px] font-bold text-zinc-400">Udhaar Due</div><div className="text-xl font-black text-[#DC2626] mt-0.5">{formatINR(stats.totalOutstanding)}</div></div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="bg-[#16181E] border border-[#F59E0B]/40 rounded-2xl p-4 space-y-2.5">
          <div className="flex justify-between items-start">
            <div>
              <div className="text-[10px] font-black uppercase tracking-wider text-[#F59E0B]">Fried Chicken Category Total</div>
              <div className="text-xs text-zinc-400">Fried Chicken + Wings + Lollipops + Leg</div>
            </div>
            <div className="text-right">
              <div className="text-lg font-black text-white">{formatINR(stats.fcCatPaise)}</div>
              <div className="text-xs font-black text-[#10B981]">{formatKgGrams(stats.fcCatGrams)}</div>
            </div>
          </div>
          {stats.fcSubList.length > 0 && (
            <div className="pt-2 border-t border-[#2A2D38] space-y-1">
              {stats.fcSubList.map((sub) => (
                <div key={sub.name} className="flex justify-between text-[11px] bg-[#0D0E12] px-2.5 py-1.5 rounded-lg">
                  <span className="text-zinc-300 font-bold">
                    {sub.name} ({sub.isWeight ? formatKgGrams(sub.grams) : `${sub.qty} pack • ${formatKgGrams(sub.grams)}`})
                  </span>
                  <span className="text-[#F59E0B] font-black">{formatINR(sub.paise)}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-[#16181E] border border-blue-400/40 rounded-2xl p-4 space-y-2.5">
          <div className="flex justify-between items-start">
            <div>
              <div className="text-[10px] font-black uppercase tracking-wider text-blue-300">French Fries Total</div>
              <div className="text-xs text-zinc-400">Small (₹70) + Large (₹120) Combined</div>
            </div>
            <div className="text-right">
              <div className="text-lg font-black text-white">{formatINR(stats.friesTotalPaise)}</div>
              <div className="text-xs font-black text-blue-300">{stats.friesSmallQty + stats.friesLargeQty} packs</div>
            </div>
          </div>
          <div className="pt-2 border-t border-[#2A2D38] space-y-1">
            <div className="flex justify-between text-[11px] bg-[#0D0E12] px-2.5 py-1.5 rounded-lg">
              <span className="text-zinc-300 font-bold">Small (₹70) × {stats.friesSmallQty}</span>
              <span className="text-[#F59E0B] font-black">{formatINR(stats.friesSmallPaise)}</span>
            </div>
            <div className="flex justify-between text-[11px] bg-[#0D0E12] px-2.5 py-1.5 rounded-lg">
              <span className="text-zinc-300 font-bold">Large (₹120) × {stats.friesLargeQty}</span>
              <span className="text-[#F59E0B] font-black">{formatINR(stats.friesLargePaise)}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-[#16181E] border border-[#2A2D38] rounded-2xl p-4 space-y-3">
        <div className="flex justify-between items-center">
          <h3 className="text-sm font-black text-[#F59E0B]">Complete Item-Wise Sales (Top to Low)</h3>
          <span className="text-[10px] text-zinc-400 font-bold">{stats.rankedItems.length} items sold</span>
        </div>

        {stats.rankedItems.length === 0 ? (
          <p className="text-xs text-zinc-500 py-4 text-center">Is period mein koi sale record nahi hai.</p>
        ) : (
          <div className="space-y-2.5">
            {stats.rankedItems.map((it, idx) => {
              const isTop = idx === 0;
              const isLow = idx === stats.rankedItems.length - 1 && stats.rankedItems.length > 1;
              const qtyDisplay = it.isWeight
                ? `${formatKgGrams(it.grams)}`
                : `${it.qty} pcs${it.grams > 0 ? ` (${formatKgGrams(it.grams)})` : ''}`;

              return (
                <div key={it.key} className="bg-[#0D0E12] border border-[#2A2D38] rounded-xl p-3 space-y-1.5">
                  <div className="flex justify-between items-center gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-xs font-black text-zinc-500">#{idx + 1}</span>
                      <span className="text-xs font-black text-white truncate">{it.name}</span>
                      {isTop && (
                        <span className="text-[9px] font-black bg-emerald-950 text-[#10B981] border border-[#10B981]/50 px-1.5 py-0.5 rounded">
                          🔥 TOP SELL
                        </span>
                      )}
                      {isLow && (
                        <span className="text-[9px] font-black bg-red-950 text-red-300 border border-[#DC2626]/50 px-1.5 py-0.5 rounded">
                          📉 LOW SELL
                        </span>
                      )}
                    </div>
                    <div className="text-right shrink-0">
                      <span className="text-xs font-black text-[#10B981]">{formatINR(it.paise)}</span>
                    </div>
                  </div>
                  <div className="flex justify-between text-[11px] text-zinc-400">
                    <span>Sold Quantity: <strong className="text-[#F59E0B]">{qtyDisplay}</strong></span>
                    <span>{stats.totalNet > 0 ? `${Math.round((it.paise / stats.totalNet) * 100)}% of sales` : ''}</span>
                  </div>
                  <div className="w-full h-1.5 bg-[#16181E] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-[#DC2626] to-[#F59E0B]"
                      style={{ width: `${Math.max(5, (it.paise / stats.maxVal) * 100)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {stats.monthlySummary.length > 0 && (
        <div className="bg-[#16181E] border border-[#2A2D38] rounded-2xl p-4 space-y-2.5">
          <h3 className="text-sm font-black text-[#F59E0B]">Month-Wise Complete Sales Record</h3>
          <div className="space-y-1.5">
            {stats.monthlySummary.map((m) => (
              <div key={m.monthKey} className="bg-[#0D0E12] border border-[#2A2D38] rounded-xl px-3 py-2 flex justify-between items-center text-xs">
                <div>
                  <span className="font-mono font-black text-white">{m.monthKey}</span>
                  <span className="text-zinc-400 ml-2">({m.bills} bills)</span>
                </div>
                <span className="font-black text-[#10B981]">{formatINR(m.netPaise)}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

      
function RecordsView({ bills, onSelectBill, onShowToast }) {
  const [filter, setFilter] = useState('TODAY');
  const [customDate, setCustomDate] = useState(getTodayISO());
  const filters = ['TODAY', 'YESTERDAY', 'LAST 7 DAYS', 'THIS MONTH', 'CUSTOM DATE', 'ALL RECORDS'];

  const filteredBills = useMemo(() => {
    const today = getTodayISO(), yesterday = getYesterdayISO(), monthKey = today.slice(0, 7);
    const weekAgo = new Date(); weekAgo.setDate(weekAgo.getDate() - 6);
    const weekISO = weekAgo.toISOString().split('T')[0];

    return bills.filter((b) => {
      if (filter === 'TODAY') return b.date === today;
      if (filter === 'YESTERDAY') return b.date === yesterday;
      if (filter === 'LAST 7 DAYS') return b.date >= weekISO && b.date <= today;
      if (filter === 'THIS MONTH') return (b.monthKey || b.date.slice(0, 7)) === monthKey;
      if (filter === 'CUSTOM DATE') return b.date === customDate;
      return true;
    });
  }, [bills, filter, customDate]);

  const totalNet = filteredBills.filter((b) => b.status !== 'CANCELLED').reduce((s, b) => s + b.netPaise, 0);

  const handleExportCSV = () => {
    const header = 'Bill ID,Date,Time,Items,Gross,Discount,Net,Method,Status\n';
    const rows = filteredBills.map((b) => {
      const itemsStr = b.items.map((i) => `${i.name}${i.type === 'weight' ? ` ${i.weightGrams.toFixed(2)}g` : ` x${i.qty}`}`).join(' | ');
      return [b.id, b.date, b.displayTime, `"${itemsStr}"`, (b.grossPaise / 100).toFixed(2), (b.discountPaise / 100).toFixed(2), (b.netPaise / 100).toFixed(2), `"${b.primaryMethod}"`, b.status].join(',');
    });
    const blob = new Blob([header + rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = `HFC_Report_${filter}_${getTodayISO()}.csv`; a.click(); URL.revokeObjectURL(url);
    onShowToast('CSV exported!');
  };

  return (
    <div className="space-y-4 max-w-4xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-black flex items-center gap-2"><Receipt className="w-5 h-5 text-[#F59E0B]" /> Sales Records</h2>
        <div className="flex gap-2">
          <button
            onClick={() => nativeShareText(`${SHOP_NAME} Report (${filter})`, `${SHOP_NAME}\nReport: ${filter}\nBills: ${filteredBills.length}\nNet Sales: ${formatINR(totalNet)}`, onShowToast)}
            className="bg-[#16181E] border border-[#2A2D38] text-xs font-bold px-3 py-2 rounded-xl flex items-center gap-1.5"
          >
            <Share2 className="w-4 h-4 text-[#F59E0B]" /> Share
          </button>
          <button onClick={handleExportCSV} className="bg-[#16181E] border border-[#10B981]/50 text-[#10B981] text-xs font-bold px-3 py-2 rounded-xl flex items-center gap-1.5">
            <Download className="w-4 h-4" /> CSV
          </button>
        </div>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {filters.map((f) => (
          <button key={f} onClick={() => setFilter(f)} className={`px-3 py-1.5 rounded-full text-[11px] font-bold whitespace-nowrap border ${filter === f ? 'bg-[#F59E0B] border-[#F59E0B] text-[#0D0E12]' : 'bg-[#16181E] border-[#2A2D38] text-zinc-400'}`}>
            {f}
          </button>
        ))}
      </div>

      {filter === 'CUSTOM DATE' && (
        <input type="date" value={customDate} onChange={(e) => setCustomDate(e.target.value)} className="bg-[#16181E] border border-[#2A2D38] rounded-xl px-3 py-2 text-sm outline-none" />
      )}

      <div className="bg-[#16181E] border border-[#2A2D38] rounded-2xl p-3 flex justify-between text-xs font-bold">
        <span className="text-zinc-400">{filteredBills.length} bill(s)</span>
        <span className="text-[#F59E0B]">Net Total: {formatINR(totalNet)}</span>
      </div>

      <div className="space-y-2">
        {filteredBills.map((b) => (
          <button key={b.id} onClick={() => onSelectBill(b)} className="w-full text-left bg-[#16181E] hover:bg-[#1F222A] border border-[#2A2D38] rounded-2xl p-3.5 flex justify-between items-center">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono font-black text-xs text-[#F59E0B]">{b.id}</span>
                {b.status === 'CANCELLED' && <span className="text-[9px] font-black bg-red-950 text-red-300 px-1.5 py-0.5 rounded">CANCELLED</span>}
              </div>
              <div className="text-[11px] text-zinc-400 mt-0.5">{b.displayDate} • {b.displayTime} • {b.primaryMethod} • <span className="text-[#F59E0B] font-bold">By: {b.createdBy || 'Proprietor'}</span>
</div>
            </div>
            <div className="text-right">
              <div className={`font-black text-base ${b.status === 'CANCELLED' ? 'line-through text-zinc-500' : 'text-white'}`}>{formatINR(b.netPaise)}</div>
              <span className={`text-[10px] font-bold ${b.paymentStatus === 'PAID' ? 'text-[#10B981]' : 'text-[#F59E0B]'}`}>{b.paymentStatus}</span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

function BillDetailModal({ bill, onClose, onCancelBill, onEditBill, onShare, onPrint }) {
  const [reason, setReason] = useState('');
  const [showCancel, setShowCancel] = useState(false);

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-[#16181E] border border-[#2A2D38] rounded-3xl p-5 shadow-2xl">
        <div className="flex justify-between mb-3">
          <div><span className="font-mono text-xs font-black text-[#F59E0B]">{bill.id}</span><h2 className="text-lg font-black">Bill Details</h2></div>
          <button onClick={onClose} className="p-2 rounded-xl bg-[#1F222A]"><X className="w-4 h-4" /></button>
        </div>
        <div className="bg-[#0D0E12] border border-[#2A2D38] rounded-2xl p-3.5 text-xs space-y-2 mb-4">
          {bill.items.map((item, idx) => (
            <div key={idx} className="flex justify-between">
              <span>{item.name} {item.type === 'weight' ? `(${item.weightGrams.toFixed(2)}g)` : `x${item.qty}`}</span>
              <span className="font-bold">{formatINR(item.totalPaise)}</span>
            </div>
          ))}
          <div className="border-t border-[#2A2D38] pt-2 space-y-1">
            <div className="flex justify-between text-zinc-400"><span>Gross</span><span>{formatINR(bill.grossPaise)}</span></div>
            <div className="flex justify-between text-[#10B981]"><span>Discount</span><span>-{formatINR(bill.discountPaise)}</span></div>
            <div className="flex justify-between font-black text-base text-[#F59E0B]"><span>Net Total</span><span>{formatINR(bill.netPaise)}</span></div>
          </div>
        </div>
        {bill.status !== 'CANCELLED' && onEditBill && (
          <button
            onClick={() => onEditBill(bill)}
            className="w-full mb-2 bg-[#F59E0B] hover:bg-amber-400 text-[#0D0E12] font-black py-2.5 rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-lg"
          >
            <Edit3 className="w-3.5 h-3.5" /> Edit / Change Bill Items
          </button>
        )}
        <div className="grid grid-cols-3 gap-2">
          <button onClick={onShare} className="bg-emerald-950/60 border border-[#10B981]/50 text-[#10B981] font-bold py-2.5 rounded-xl text-xs flex items-center justify-center gap-1"><Share2 className="w-3.5 h-3.5" /> Share</button>
          <button onClick={onPrint} className="bg-[#1F222A] font-bold py-2.5 rounded-xl text-xs flex items-center justify-center gap-1"><Printer className="w-3.5 h-3.5" /> Print</button>
          {bill.status !== 'CANCELLED' && (
            <button onClick={() => setShowCancel(!showCancel)} className="bg-red-950/70 border border-[#DC2626] text-red-200 font-bold py-2.5 rounded-xl text-xs flex items-center justify-center gap-1"><Ban className="w-3.5 h-3.5" /> Cancel</button>
          )}
        </div>
        {showCancel && (
          <div className="mt-3 space-y-2">
            <input type="text" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Reason for cancellation" className="w-full bg-[#0D0E12] border border-[#DC2626] rounded-xl px-3 py-2 text-xs outline-none" />
            <button disabled={!reason.trim()} onClick={() => onCancelBill(bill.id, reason.trim())} className="w-full bg-[#DC2626] disabled:opacity-40 font-black py-2.5 rounded-xl text-xs">CONFIRM CANCEL</button>
          </div>
        )}
      </div>
    </div>
  );
}

function UdhaarView({ customers, ledger, onAddCustomer, onEditCustomer, onDeleteCustomer, onAddLedgerEntry, onReverseLedgerEntry }) {
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [activeCustId, setActiveCustId] = useState(null);
  const [entryType, setEntryType] = useState('RECEIVED');
  const [entryAmount, setEntryAmount] = useState('');
  const [entryNote, setEntryNote] = useState('');
  const [editingId, setEditingId] = useState(null);

  const handleSaveCust = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    if (editingId) { onEditCustomer(editingId, name, mobile); setEditingId(null); }
    else onAddCustomer(name, mobile);
    setName(''); setMobile('');
  };

  return (
    <div className="space-y-4 max-w-4xl mx-auto">
      <h2 className="text-lg font-black flex items-center gap-2"><Users className="w-5 h-5 text-[#F59E0B]" /> Customer Udhaar / Ledger</h2>
      <form onSubmit={handleSaveCust} className="bg-[#16181E] border border-[#2A2D38] rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        <input type="text" placeholder="Customer Name" value={name} onChange={(e) => setName(e.target.value)} className="bg-[#0D0E12] border border-[#2A2D38] rounded-xl px-3 py-2 text-sm outline-none" />
        <input type="tel" placeholder="Mobile Number" value={mobile} onChange={(e) => setMobile(e.target.value)} className="bg-[#0D0E12] border border-[#2A2D38] rounded-xl px-3 py-2 text-sm outline-none" />
        <button type="submit" className="bg-[#DC2626] font-bold py-2 rounded-xl text-sm">{editingId ? 'Update Customer' : '+ Add Customer'}</button>
      </form>

      <div className="space-y-3">
        {customers.map((c) => {
          const outstanding = Math.max(0, c.totalCreditPaise - c.totalRepaidPaise);
          const custLedger = ledger.filter((e) => e.customerId === c.id);
          return (
            <div key={c.id} className="bg-[#16181E] border border-[#2A2D38] rounded-2xl p-4 space-y-2.5">
              <div className="flex justify-between items-start gap-2">
                <div>
                  <div className="font-black text-base">{c.name}</div>
                  <div className="text-xs text-zinc-400">{c.mobile}</div>
                </div>
                <div className="text-right">
                  <div className="text-[10px] text-zinc-400 uppercase font-bold">Outstanding</div>
                  <div className={`text-xl font-black ${outstanding > 0 ? 'text-[#DC2626]' : 'text-[#10B981]'}`}>{formatINR(outstanding)}</div>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 pt-2 border-t border-[#2A2D38]">
                <button onClick={() => { setActiveCustId(activeCustId === c.id ? null : c.id); setEntryType('RECEIVED'); }} className="bg-emerald-950/60 border border-[#10B981]/50 text-[#10B981] text-xs font-bold px-2.5 py-1.5 rounded-lg">
                  - Received
                </button>
                <button onClick={() => { setActiveCustId(activeCustId === c.id ? null : c.id); setEntryType('CREDIT'); }} className="bg-red-950/60 border border-[#DC2626]/50 text-red-300 text-xs font-bold px-2.5 py-1.5 rounded-lg">
                  + Add Udhaar
                </button>
                {outstanding > 0 && (
                  <a href={buildUdhaarWhatsAppUrl(c, outstanding, c.lastBillId, c.lastBillDate)} target="_blank" rel="noopener noreferrer" className="bg-[#10B981] text-[#0D0E12] text-xs font-black px-2.5 py-1.5 rounded-lg flex items-center gap-1">
                    <MessageCircle className="w-3.5 h-3.5" /> Remind
                  </a>
                )}
                <button onClick={() => { setEditingId(c.id); setName(c.name); setMobile(c.mobile); }} className="bg-[#1F222A] text-zinc-300 text-xs font-bold px-2.5 py-1.5 rounded-lg">
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
                <button onClick={() => onDeleteCustomer(c.id)} className="bg-[#1F222A] text-red-400 text-xs font-bold px-2.5 py-1.5 rounded-lg">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>

              {activeCustId === c.id && (
                <div className="bg-[#0D0E12] border border-[#2A2D38] rounded-xl p-3 space-y-2">
                  <div className="text-[11px] font-bold text-[#F59E0B]">{entryType === 'RECEIVED' ? 'Record Payment Received (-)' : 'Add Manual Udhaar (+)'}</div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <input type="number" placeholder="Amount ₹" value={entryAmount} onChange={(e) => setEntryAmount(e.target.value)} className="bg-[#16181E] border border-[#2A2D38] rounded-lg px-2.5 py-1.5 text-xs font-bold outline-none" />
                    <input type="text" placeholder="Note / reason" value={entryNote} onChange={(e) => setEntryNote(e.target.value)} className="bg-[#16181E] border border-[#2A2D38] rounded-lg px-2.5 py-1.5 text-xs outline-none" />
                    <button
                      onClick={() => {
                        const p = toPaise(entryAmount);
                        if (p > 0) { onAddLedgerEntry(c.id, entryType, p, 'Manual', entryNote); setEntryAmount(''); setEntryNote(''); setActiveCustId(null); }
                      }}
                      className="bg-[#10B981] text-[#0D0E12] font-black text-xs py-1.5 rounded-lg"
                    >
                      Save Entry
                    </button>
                  </div>
                </div>
              )}

              {custLedger.length > 0 && (
                <div className="space-y-1 pt-1">
                  {custLedger.slice(0, 5).map((e) => (
                    <div key={e.id} className="flex justify-between items-center text-[11px] bg-[#0D0E12] rounded-lg px-2.5 py-1.5">
                      <span className={e.reversed ? 'line-through text-zinc-500' : 'text-zinc-300'}>
                        {e.type === 'CREDIT' ? '+' : '-'} {formatINR(e.amountPaise)} • {e.note}
                      </span>
                      {!e.reversed && <button onClick={() => onReverseLedgerEntry(e.id)} className="text-[10px] text-red-400 font-bold">Reverse</button>}
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function SwiggyView({ swiggyOrders, onAddSwiggyOrder, onUpdateStatus, onDeleteOrder }) {
  const [orderId, setOrderId] = useState('');
  const [itemsSummary, setItemsSummary] = useState('');
  const [gross, setGross] = useState('');
  const [discount, setDiscount] = useState('');

  const handleAdd = (e) => {
    e.preventDefault();
    if (!orderId.trim() || !gross) return;
    const g = toPaise(gross), d = toPaise(discount);
    onAddSwiggyOrder({
      id: `sw_${Date.now()}`, swiggyOrderId: orderId.trim(), date: getTodayISO(), createdAt: new Date().toISOString(),
      itemsSummary: itemsSummary.trim() || 'Swiggy Order', grossPaise: g, discountPaise: d, netPaise: Math.max(0, g - d), status: 'Pending',
    });
    setOrderId(''); setItemsSummary(''); setGross(''); setDiscount('');
  };

  return (
    <div className="space-y-4 max-w-4xl mx-auto">
      <h2 className="text-lg font-black flex items-center gap-2"><Bike className="w-5 h-5 text-orange-400" /> Swiggy Orders (Manual)</h2>
      <form onSubmit={handleAdd} className="bg-[#16181E] border border-[#2A2D38] rounded-2xl p-4 grid grid-cols-2 sm:grid-cols-5 gap-2">
        <input type="text" placeholder="Order ID *" value={orderId} onChange={(e) => setOrderId(e.target.value)} className="bg-[#0D0E12] border border-[#2A2D38] rounded-xl px-3 py-2 text-xs outline-none" />
        <input type="text" placeholder="Items" value={itemsSummary} onChange={(e) => setItemsSummary(e.target.value)} className="bg-[#0D0E12] border border-[#2A2D38] rounded-xl px-3 py-2 text-xs outline-none" />
        <input type="number" placeholder="Gross ₹ *" value={gross} onChange={(e) => setGross(e.target.value)} className="bg-[#0D0E12] border border-[#2A2D38] rounded-xl px-3 py-2 text-xs outline-none" />
        <input type="number" placeholder="Disc ₹" value={discount} onChange={(e) => setDiscount(e.target.value)} className="bg-[#0D0E12] border border-[#2A2D38] rounded-xl px-3 py-2 text-xs outline-none" />
        <button type="submit" className="bg-orange-600 font-black py-2 rounded-xl text-xs">+ ADD</button>
      </form>
      <div className="space-y-2">
        {swiggyOrders.map((o) => (
          <div key={o.id} className="bg-[#16181E] border border-[#2A2D38] rounded-2xl p-3.5 flex justify-between items-center gap-2">
            <div>
              <div className="font-mono text-xs font-black text-orange-400">#{o.swiggyOrderId}</div>
              <div className="text-xs text-zinc-300">{o.itemsSummary}</div>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-black text-sm">{formatINR(o.netPaise)}</span>
              <select value={o.status} onChange={(e) => onUpdateStatus(o.id, e.target.value)} className="bg-[#0D0E12] border border-[#2A2D38] rounded-lg px-2 py-1 text-[10px] font-bold text-[#F59E0B] outline-none">
                <option>Pending</option><option>Completed</option><option>Settled</option>
              </select>
              <button onClick={() => onDeleteOrder(o.id)} className="text-zinc-500 hover:text-red-400"><Trash2 className="w-4 h-4" /></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function MenuManagerModal({ menu, onClose, onSave }) {
  const [draft, setDraft] = useState(menu.map((m) => ({ ...m })));
  const updateField = (id, field, value) => setDraft((prev) => prev.map((m) => (m.id === id ? { ...m, [field]: value } : m)));
  const addNewItem = () => {
    setDraft((prev) => [
      { id: `m_${Date.now()}`, name: 'New Item', category: 'Fast Food', type: 'fixed', pricePaise: 10000, unitLabel: 'each', chickenPool: 'boneless', deductGrams: 100, image: 'https://images.unsplash.com/photo-1562967914-608f82629710?auto=format&fit=crop&w=900&q=85', enabled: true },
      ...prev,
    ]);
  };
  const deleteItem = (id) => setDraft((prev) => prev.filter((m) => m.id !== id));

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-2xl bg-[#16181E] border border-[#2A2D38] rounded-3xl p-5 shadow-2xl max-h-[88vh] flex flex-col">
        <div className="flex justify-between items-center mb-3">
          <h2 className="text-lg font-black flex items-center gap-2"><ImageIcon className="w-5 h-5 text-[#F59E0B]" /> Menu Manager</h2>
          <div className="flex gap-2">
            <button onClick={addNewItem} className="bg-[#DC2626] text-xs font-black px-3 py-1.5 rounded-xl">+ New Item</button>
            <button onClick={onClose} className="p-2 rounded-xl bg-[#1F222A]"><X className="w-4 h-4" /></button>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
          {draft.map((item) => (
            <div key={item.id} className="bg-[#0D0E12] border border-[#2A2D38] rounded-2xl p-3 space-y-2">
              <div className="flex items-center gap-2">
                <img src={item.image} alt="" className="w-10 h-10 rounded-lg object-cover bg-[#1F222A]" />
                <input type="text" value={item.name} onChange={(e) => updateField(item.id, 'name', e.target.value)} className="flex-1 bg-[#16181E] border border-[#2A2D38] rounded-lg px-2 py-1.5 text-xs font-bold outline-none" />
                {item.type !== 'size' && (
                  <input type="number" value={item.pricePaise / 100} onChange={(e) => updateField(item.id, 'pricePaise', toPaise(e.target.value))} className="w-20 bg-[#16181E] border border-[#2A2D38] rounded-lg px-2 py-1.5 text-xs font-bold text-[#F59E0B] text-right outline-none" />
                )}
                <button onClick={() => updateField(item.id, 'enabled', !item.enabled)} className={`text-[10px] font-bold px-2 py-1.5 rounded-lg border ${item.enabled ? 'border-[#10B981] text-[#10B981]' : 'border-zinc-600 text-zinc-400'}`}>
                  {item.enabled ? 'ON' : 'OFF'}
                </button>
                <button onClick={() => deleteItem(item.id)} className="text-red-400 p-1"><Trash2 className="w-4 h-4" /></button>
              </div>
              <input type="text" value={item.image} onChange={(e) => updateField(item.id, 'image', e.target.value)} placeholder="4K / custom image URL" className="w-full bg-[#16181E] border border-[#2A2D38] rounded-lg px-2.5 py-1 text-[10px] text-zinc-400 outline-none" />
            </div>
          ))}
        </div>
        <div className="flex gap-2 mt-4 pt-3 border-t border-[#2A2D38]">
          <button onClick={onClose} className="flex-1 bg-[#1F222A] font-bold py-2.5 rounded-xl text-sm">Cancel</button>
          <button onClick={() => onSave(draft)} className="flex-1 bg-[#10B981] text-[#0D0E12] font-black py-2.5 rounded-xl text-sm">Save Menu</button>
        </div>
      </div>
    </div>
  );
}

function SettingsModal({ firebaseCfg, settings, onClose, onSave }) {
  const [cfgText, setCfgText] = useState(typeof firebaseCfg === 'string' ? firebaseCfg : JSON.stringify(firebaseCfg, null, 2));
  const [thresholdRupees, setThresholdRupees] = useState(String((settings.udhaarAlertThresholdPaise || 50000) / 100));

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-[#16181E] border border-[#2A2D38] rounded-3xl p-5 shadow-2xl space-y-4">
        <div className="flex justify-between items-center">
          <h2 className="text-lg font-black flex items-center gap-2"><Settings className="w-5 h-5 text-[#F59E0B]" /> Settings</h2>
          <button onClick={onClose} className="p-2 rounded-xl bg-[#1F222A]"><X className="w-4 h-4" /></button>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-bold text-zinc-300">Udhaar Reminder Alert Threshold (₹)</label>
          <input type="number" value={thresholdRupees} onChange={(e) => setThresholdRupees(e.target.value)} className="w-full bg-[#0D0E12] border border-[#2A2D38] rounded-xl px-3 py-2 text-sm font-bold text-[#F59E0B] outline-none" />
          <p className="text-[10px] text-zinc-500">Shows 1-tap WhatsApp reminder popup after saving a bill if balance exceeds this amount.</p>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-bold text-zinc-300 flex items-center gap-1.5"><Cloud className="w-4 h-4 text-[#10B981]" /> Firebase Firestore Config (Free 3-Mobile Sync)</label>
          <textarea
            rows="4"
            value={cfgText}
            onChange={(e) => setCfgText(e.target.value)}
            placeholder='{"apiKey":"...","projectId":"..."}'
            className="w-full bg-[#0D0E12] border border-[#2A2D38] rounded-xl px-3 py-2 text-[10px] font-mono text-zinc-300 outline-none"
          />
          <p className="text-[10px] text-zinc-500">Paste your Firebase Spark (Free Plan) config when ready for real-time 3-mobile sync (`dateKey`/`monthKey` indexed). Right now everything runs smoothly offline via localStorage.</p>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button onClick={onClose} className="bg-[#1F222A] font-bold py-2.5 rounded-xl text-sm">Cancel</button>
          <button onClick={() => onSave(cfgText, { udhaarAlertThresholdPaise: toPaise(thresholdRupees) })} className="bg-[#10B981] text-[#0D0E12] font-black py-2.5 rounded-xl text-sm">Save</button>
        </div>
      </div>
    </div>
  );
}
// ==========================================
// CINEMATIC BRAND INTRO SPLASH SCREEN
// ==========================================
function BrandSplashScreen({ onFinish }) {
  const [phase, setPhase] = useState('in');

  useEffect(() => {
    playBrandIntroSound();
    const t1 = setTimeout(() => setPhase('hold'), 150);
    const t2 = setTimeout(() => setPhase('out'), 2100);
    const t3 = setTimeout(() => onFinish(), 2700);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [onFinish]);

  return (
    <div
      onClick={() => { playBrandIntroSound(); onFinish(); }}
      className={`fixed inset-0 z-[200] flex flex-col items-center justify-center overflow-hidden bg-[#0D0E12] transition-opacity duration-500 ${
        phase === 'out' ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Background Deep Crimson Glow */}
      <div
        className="absolute inset-0 opacity-90"
        style={{
          background:
            'radial-gradient(circle at center, rgba(185,28,28,0.55) 0%, rgba(69,10,10,0.45) 45%, #0D0E12 85%)',
        }}
      />

      {/* Exact Uploaded Brand Image */}
      <div
        className={`relative z-10 flex flex-col items-center justify-center px-4 transition-all duration-700 ease-out ${
          phase === 'in' ? 'scale-90 opacity-0' : 'scale-100 opacity-100'
        }`}
      >
        <img
          src={brandLogoImg}
          alt="HABEEB FRIED CHICKEN"
          className="w-full max-w-md rounded-2xl shadow-[0_0_50px_rgba(220,38,38,0.65)] border border-[#F59E0B]/40 object-contain"
        />

        <div className="mt-6 w-44 h-1 rounded-full bg-white/15 overflow-hidden">
          <div className="h-full bg-gradient-to-r from-[#DC2626] via-[#F59E0B] to-white animate-pulse w-full" />
        </div>
      </div>

      <p className="absolute bottom-6 text-[10px] tracking-[0.2em] uppercase text-zinc-400/80">
        Tap anywhere to enter
      </p>
    </div>
  );
}
// ==========================================
// 3-ROLE PIN + FINGERPRINT LOGIN SCREEN
// ==========================================
function PinLoginScreen({ roles, activeSessions, onLogin }) {
  const [selectedRole, setSelectedRole] = useState(roles[0]);
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [bioCreds, setBioCreds] = useState(() => safeLoad(STORAGE_KEYS.BIOMETRIC_CREDS, {}));
  const [bioBusy, setBioBusy] = useState(false);

  const supportsWebAuthn =
    typeof window !== 'undefined' &&
    window.PublicKeyCredential &&
    navigator.credentials &&
    window.isSecureContext;

  const hasSavedFingerprint = !!bioCreds?.[selectedRole.id];

  const bufferToBase64 = (buf) => {
    const bytes = new Uint8Array(buf);
    let str = '';
    for (let i = 0; i < bytes.byteLength; i++) str += String.fromCharCode(bytes[i]);
    return btoa(str);
  };

  const base64ToBuffer = (b64) => {
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return bytes.buffer;
  };

  const handleRegisterFingerprint = async () => {
    if (!supportsWebAuthn) {
      setError('Is browser/device par Fingerprint support available nahi hai.');
      return;
    }
    if (pin !== selectedRole.pin) {
      setError(`Pehle ${selectedRole.name} ka PIN dalein, phir Fingerprint set karein.`);
      return;
    }
    try {
      setBioBusy(true);
      setError('');
      const challenge = new Uint8Array(32);
      window.crypto.getRandomValues(challenge);
      const userId = new TextEncoder().encode(`hfc_${selectedRole.id}`);

      const cred = await navigator.credentials.create({
        publicKey: {
          challenge,
          rp: { name: SHOP_NAME },
          user: {
            id: userId,
            name: `${selectedRole.id}@habeebpos.local`,
            displayName: `${selectedRole.name} - ${SHOP_NAME}`,
          },
          pubKeyCredParams: [
            { type: 'public-key', alg: -7 },
            { type: 'public-key', alg: -257 },
          ],
          authenticatorSelection: {
            authenticatorAttachment: 'platform',
            userVerification: 'required',
          },
          timeout: 60000,
        },
      });

      if (cred?.rawId) {
        const nextCreds = { ...bioCreds, [selectedRole.id]: bufferToBase64(cred.rawId) };
        setBioCreds(nextCreds);
        localStorage.setItem(STORAGE_KEYS.BIOMETRIC_CREDS, JSON.stringify(nextCreds));
        setPin('');
        onLogin(selectedRole);
      }
    } catch (err) {
      if (err?.name !== 'NotAllowedError') {
        setError('Fingerprint setup cancel hua ya fail hua.');
      }
    } finally {
      setBioBusy(false);
    }
  };

  const handleFingerprintUnlock = async () => {
    const savedId = bioCreds?.[selectedRole.id];
    if (!supportsWebAuthn || !savedId) return;
    try {
      setBioBusy(true);
      setError('');
      const challenge = new Uint8Array(32);
      window.crypto.getRandomValues(challenge);

      const assertion = await navigator.credentials.get({
        publicKey: {
          challenge,
          allowCredentials: [
            {
              type: 'public-key',
              id: base64ToBuffer(savedId),
              transports: ['internal'],
            },
          ],
          userVerification: 'required',
          timeout: 60000,
        },
      });

      if (assertion) {
        setPin('');
        onLogin(selectedRole);
      }
    } catch (err) {
      if (err?.name !== 'NotAllowedError') {
        setError('Fingerprint match nahi hua — PIN se login karein.');
      }
    } finally {
      setBioBusy(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (pin === selectedRole.pin) {
      setError('');
      setPin('');
      onLogin(selectedRole);
    } else {
      setError('Wrong PIN! Dobara try karein.');
    }
  };

  return (
    <div className="min-h-screen bg-[#0D0E12] text-white flex items-center justify-center p-4">
      <div className="w-full max-w-sm bg-[#16181E] border border-[#2A2D38] rounded-3xl p-6 shadow-2xl space-y-5">
        <div className="text-center">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#DC2626] to-[#B91C1C] flex items-center justify-center mx-auto mb-3 border border-[#F59E0B]/50">
            <Flame className="w-6 h-6 text-[#F59E0B]" />
          </div>
          <h1 className="text-lg font-black">HABEEB <span className="text-[#F59E0B]">FRIED CHICKEN</span></h1>
          <p className="text-xs text-zinc-400 mt-1">Counter Role chunein — Fingerprint ya PIN se kholein</p>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {roles.map((r) => {
            const isActiveNow = !!activeSessions?.[r.id];
            const isSelected = selectedRole.id === r.id;
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => { setSelectedRole(r); setPin(''); setError(''); }}
                className={`p-2.5 rounded-xl border text-center transition-all ${
                  isSelected ? r.badge : 'bg-[#0D0E12] border-[#2A2D38] text-zinc-400'
                }`}
              >
                <div className="text-xs font-black">{r.name}</div>
                <div className="text-[9px] mt-1">{isActiveNow ? '🟢 Active' : '⚪ Offline'}</div>
              </button>
            );
          })}
        </div>

        {supportsWebAuthn && hasSavedFingerprint && (
          <button
            type="button"
            disabled={bioBusy}
            onClick={handleFingerprintUnlock}
            className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#10B981] to-[#059669] hover:from-[#34D399] hover:to-[#10B981] text-[#0D0E12] font-black text-sm shadow-lg flex items-center justify-center gap-2"
          >
            <Smartphone className="w-4 h-4" />
            <span>{bioBusy ? 'Scanning Fingerprint...' : `UNLOCK ${selectedRole.name.toUpperCase()} WITH FINGERPRINT`}</span>
          </button>
        )}

        <form onSubmit={handleSubmit} className="space-y-3">
          <input
            type="password"
            inputMode="numeric"
            maxLength={4}
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            placeholder={`Enter ${selectedRole.name} PIN`}
            className="w-full bg-[#0D0E12] border-2 border-[#2A2D38] focus:border-[#F59E0B] rounded-2xl px-4 py-3 text-center text-2xl font-black tracking-[0.4em] outline-none"
          />
          {error && <p className="text-xs text-red-400 text-center font-bold">{error}</p>}
          <button
            type="submit"
            className="w-full bg-gradient-to-r from-[#B91C1C] to-[#DC2626] font-black py-3.5 rounded-2xl text-sm shadow-lg"
          >
            LOGIN WITH PIN
          </button>

          {supportsWebAuthn && !hasSavedFingerprint && (
            <button
              type="button"
              disabled={bioBusy}
              onClick={handleRegisterFingerprint}
              className="w-full py-2.5 rounded-xl bg-[#0D0E12] border border-[#F59E0B]/50 text-[#F59E0B] font-bold text-xs flex items-center justify-center gap-1.5"
            >
              <span>👆 Enter PIN above &amp; Tap to Enable Fingerprint</span>
            </button>
          )}
        </form>
      </div>
    </div>
  );
}


// ==========================================
// STAFF ACTIVITY & LOGIN LOGS VIEW
// ==========================================
function StaffLogsView({ roles, activeSessions, loginLogs, bills }) {
  const today = getTodayISO();
  const todayBills = bills.filter((b) => b.date === today && b.status !== 'CANCELLED');

  return (
    <div className="space-y-4 max-w-4xl mx-auto">
      <h2 className="text-lg font-black flex items-center gap-2"><Clock className="w-5 h-5 text-[#F59E0B]" /> Counter Activity & Login Logs</h2>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {roles.map((r) => {
          const sess = activeSessions?.[r.id];
          const roleBills = todayBills.filter((b) => (b.createdById || 'proprietor') === r.id);
          const roleSales = roleBills.reduce((s, b) => s + b.netPaise, 0);
          return (
            <div key={r.id} className="bg-[#16181E] border border-[#2A2D38] rounded-2xl p-4 space-y-2">
              <div className="flex justify-between items-center">
                <span className="font-black text-sm">{r.name}</span>
                <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${sess ? 'bg-emerald-950 text-[#10B981] border border-[#10B981]/50' : 'bg-zinc-900 text-zinc-400'}`}>
                  {sess ? '🟢 ACTIVE NOW' : '⚪ OFFLINE'}
                </span>
              </div>
              {sess && (
                <div className="text-[11px] text-zinc-400">
                  Logged in: {formatDateTime(sess.loginAt).displayTime}
                </div>
              )}
              <div className="pt-2 border-t border-[#2A2D38] flex justify-between text-xs font-bold">
                <span className="text-zinc-400">Today's Bills: {roleBills.length}</span>
                <span className="text-[#F59E0B]">{formatINR(roleSales)}</span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="bg-[#16181E] border border-[#2A2D38] rounded-2xl p-4 space-y-2.5">
        <h3 className="text-sm font-black text-[#F59E0B]">Login & Shift History</h3>
        {loginLogs.length === 0 ? (
          <p className="text-xs text-zinc-500">No login records yet.</p>
        ) : (
          loginLogs.slice(0, 30).map((log) => {
            const inDt = formatDateTime(log.loginAt);
            const outDt = log.logoutAt ? formatDateTime(log.logoutAt) : null;
            return (
              <div key={log.id} className="bg-[#0D0E12] border border-[#2A2D38] rounded-xl p-3 flex justify-between items-center text-xs">
                <div>
                  <div className="font-black text-white">{log.roleName}</div>
                  <div className="text-[11px] text-zinc-400 mt-0.5">
                    In: {inDt.displayDate} {inDt.displayTime} {outDt ? `• Out: ${outDt.displayTime}` : '• Currently Active'}
                  </div>
                </div>
                <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${log.status === 'Active' ? 'text-[#10B981] bg-emerald-950/60' : 'text-zinc-400 bg-zinc-900'}`}>
                  {log.status}
                </span>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

