import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { initializeApp } from 'firebase/app';
import {
  getAuth,
  signInAnonymously,
  signInWithCustomToken,
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  signOut,
  updateProfile,
  GoogleAuthProvider,
  signInWithPopup
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  doc,
  getDoc,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  onSnapshot
} from 'firebase/firestore';
import {
  LayoutDashboard,
  TrendingUp,
  TrendingDown,
  ArrowLeftRight,
  Calculator,
  Wallet,
  BarChart3,
  Package,
  Bot,
  FileText,
  Settings,
  Plus,
  Search,
  Filter,
  Download,
  Printer,
  Edit3,
  Trash2,
  Sun,
  Moon,
  LogOut,
  Building2,
  Sparkles,
  AlertTriangle,
  CheckCircle2,
  ChevronRight,
  Menu,
  X,
  Send,
  ShoppingBag,
  DollarSign,
  PieChart as PieChartIcon,
  Activity,
  ShieldCheck,
  RefreshCw,
  ArrowUpRight,
  ArrowDownRight,
  Info,
  Layers,
  CreditCard,
  Calendar,
  Globe
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from 'recharts';

// ============================================================================
// 1. FIREBASE INITIALIZATION & CONFIGURATION
// ============================================================================
const firebaseConfig = typeof __firebase_config !== 'undefined'
  ? JSON.parse(__firebase_config)
  : {
      apiKey: "demo-api-key",
      authDomain: "demo.firebaseapp.com",
      projectId: "demo-fintrack-ai"
    };

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const appId = typeof __app_id !== 'undefined' ? __app_id : 'fintrack-ai-umkm-2030';

// ============================================================================
// 2. CONSTANTS, CATEGORIES & REALISTIC INDONESIAN UMKM SEED DATA
// ============================================================================
const INCOME_CATEGORIES = [
  'Product Sales',
  'Service Revenue',
  'Consulting',
  'Online Marketplace',
  'Wholesale',
  'Other Income'
];

const EXPENSE_CATEGORIES = [
  'Raw Materials',
  'Operational Costs',
  'Employee Salaries',
  'Transportation',
  'Marketing',
  'Electricity and Internet',
  'Rent',
  'Equipment',
  'Taxes and Administration',
  'Other Expenses'
];

const PAYMENT_METHODS = [
  'QRIS',
  'Bank Transfer BCA',
  'Bank Transfer Mandiri',
  'Bank Transfer BRI',
  'Cash (Tunai)',
  'GoPay / OVO / Dana'
];

// ============================================================================
// 2B. BILINGUAL TRANSLATION DICTIONARY (ID / EN)
// ============================================================================
const TRANSLATIONS = {
  id: {
    // Auth & Hero
    badgeHero: 'Kecerdasan Fintech UMKM Generasi 2030',
    heroDesc: 'Platform Manajemen Keuangan 3D & Kecerdasan Bisnis AI untuk UMKM, Wirausaha, dan Startup Indonesia. Hitung Laba Rugi otomatis, pantau Arus Kas, dan konsultasi langsung dengan AI Advisor.',
    feat1Title: 'Auto Laba Rugi & HPP',
    feat1Desc: 'Kalkulasi margin & COGS real-time dalam Rupiah (IDR).',
    feat2Title: 'Gemini AI Advisor',
    feat2Desc: 'Analisis pengeluaran & rekomendasi profit berbasis data asli.',
    demoBtn: 'Masuk Instan: Mode Demo UMKM (Data Sampel Siap Pakai)',
    demoHint: 'Langsung jelajahi seluruh fitur dengan simulasi bisnis Roastery & Cafe Indonesia, atau daftar akun cloud di samping.',
    tabLogin: 'Masuk',
    tabRegister: 'Daftar Bisnis',
    tabReset: 'Lupa Sandi',
    ownerLabel: 'Nama Pemilik / Pengelola',
    bizNameLabel: 'Nama Usaha / UMKM',
    emailLabel: 'Alamat Email Bisnis',
    passLabel: 'Kata Sandi',
    passPlaceholder: 'Minimal 6 karakter',
    processing: 'Memproses...',
    btnLogin: 'Masuk ke Workspace Keuangan',
    btnRegister: 'Buat Akun Cloud & Mulai',
    btnReset: 'Kirim Tautan Reset Kata Sandi',
    resetSent: 'Tautan reset kata sandi telah dikirim ke email Anda.',
    googleBtn: 'Masuk dengan Google',
    googleConnecting: 'Menghubungkan ke Google...',
    orDivider: 'atau lanjutkan dengan email',
    googleSuccess: 'Berhasil masuk dengan akun Google!',
    googleFallbackHint: 'Autentikasi Google memerlukan konfigurasi domain Firebase aktif. Gunakan Mode Demo UMKM atau daftar dengan email.',

    // Navigation
    nav_dashboard: 'Dashboard',
    nav_income: 'Pemasukan',
    nav_expenses: 'Pengeluaran',
    nav_transactions: 'Transaksi',
    nav_pnl: 'Laba & Rugi',
    nav_cashflow: 'Arus Kas',
    nav_analytics: 'Analitik Keuangan',
    nav_inventory: 'Inventaris',
    nav_ai: 'Asisten Keuangan AI',
    nav_reports: 'Laporan',
    nav_settings: 'Pengaturan',

    // Header & Filters
    lossAlertBadge: 'Peringatan Rugi / Defisit',
    currencyLabel: 'Mata Uang: IDR (Rp)',
    filter_today: 'Hari Ini',
    filter_week: 'Minggu Ini',
    filter_month: 'Bulan Ini',
    filter_year: 'Tahun Ini',
    filter_all: 'Semua',
    filter_custom: 'Kustom',
    askAiBtn: 'Tanya AI',
    darkModeLabel: 'Dark Luxury Mode',
    lightModeLabel: 'Light Clean Mode',
    switchLabel: 'Ganti',
    logoutBtn: 'Keluar Sesi',
    cancelBtn: 'Batal',
    confirmDeleteBtn: 'Ya, Hapus',

    // Dashboard
    kpiRevTitle: 'Total Pendapatan (Revenue)',
    kpiExpTitle: 'Total Pengeluaran (Expenses)',
    kpiNetTitle: 'Laba Bersih (Net Profit)',
    kpiMarginTitle: 'Margin Laba (Profit Margin)',
    vsLastMonth: 'vs bln lalu',
    activePeriodData: 'Data periode aktif',
    activeCategories: 'kategori aktif',
    lossWarningShort: 'Peringatan: Pengeluaran > Pendapatan',
    positiveSurplus: 'Surplus operasional positif',
    noRevenueYet: 'Belum ada transaksi pendapatan',
    quickAddIncome: 'Catat Pemasukan',
    quickAddExpense: 'Catat Pengeluaran',
    quickPnL: 'Laporan Laba Rugi',
    quickAI: 'Analisis AI Bisnis',
    chartRevExpTitle: 'Pendapatan vs Pengeluaran & Tren Profit Bulanan',
    chartRevExpSub: 'Perbandingan arus pendapatan, biaya, dan laba bersih',
    cashBalanceBadge: 'Saldo Kas',
    noMonthlyData: 'Belum ada data transaksi untuk grafik bulanan.',
    chartExpDistTitle: 'Distribusi Pengeluaran',
    chartExpDistSub: 'Proporsi biaya operasional periode ini',
    noExpensePeriod: 'Belum ada pengeluaran tercatat pada periode ini.',
    chartProfitTrendTitle: 'Tren Laba Bersih & Arus Kas',
    chartProfitTrendSub: 'Lintasan pertumbuhan profitabilitas bisnis',
    recentTxTitle: 'Transaksi Terbaru',
    recentTxSub: 'Aktivitas pemasukan & pengeluaran terkini',
    viewAll: 'Lihat Semua',
    noTxFilter: 'Belum ada transaksi tercatat pada filter tanggal ini.',

    // CRUD Income & Expense
    totalIncomePeriod: 'Total Pemasukan Tercatat (Periode Filter)',
    totalExpensePeriod: 'Total Pengeluaran Tercatat (Periode Filter)',
    verifiedTxCount: 'transaksi terverifikasi',
    expCatChartTitle: 'Grafik Distribusi Kategori Pengeluaran',
    editIncome: 'Edit Pemasukan',
    editExpense: 'Edit Pengeluaran',
    addIncome: 'Catat Pemasukan Baru',
    addExpense: 'Catat Pengeluaran Baru',
    incomeTitleLabel: 'Judul Pemasukan *',
    expenseTitleLabel: 'Judul Pengeluaran *',
    amountLabel: 'Nominal (IDR) *',
    dateLabel: 'Tanggal *',
    cogsLabel: 'HPP / Direct COGS Langsung (Opsional, IDR)',
    categoryLabel: 'Kategori',
    paymentLabel: 'Metode Pembayaran',
    customerLabel: 'Nama Pelanggan (Opsional)',
    supplierLabel: 'Nama Supplier (Opsional)',
    receiptLabel: 'No. Bukti / Struk (Opsional)',
    descLabel: 'Catatan / Deskripsi',
    saveChanges: 'Simpan Perubahan',
    saveIncome: 'Simpan Pemasukan',
    saveExpense: 'Simpan Pengeluaran',
    historyIncome: 'Riwayat Pemasukan',
    historyExpense: 'Riwayat Pengeluaran',
    searchPlaceholder: 'Cari judul / pihak...',
    allCategories: 'Semua Kategori',
    noMatchingTx: 'Tidak ada data transaksi yang cocok dengan filter Anda.',
    colDate: 'Tanggal',
    colTitleDesc: 'Judul & Keterangan',
    colCategory: 'Kategori',
    colMethod: 'Metode',
    colAmount: 'Nominal',
    colAction: 'Aksi',

    // Transactions Ledger
    ledgerTitle: 'Buku Besar & Riwayat Transaksi Terpadu',
    ledgerSub: 'Klik baris untuk melihat rincian bukti transaksi',
    allTypes: 'Semua Jenis',
    sortNewest: 'Tanggal Terbaru',
    sortOldest: 'Tanggal Terlama',
    sortHighest: 'Nominal Terbesar',
    sortLowest: 'Nominal Terkecil',
    txDetailTitle: 'Detail Bukti Transaksi',

    // Profit & Loss
    pnlLossAlertTitle: 'Indikator Rugi Bersih (Financial Loss Alert)',
    pnlStatementBadge: 'Laporan Keuangan Resmi',
    pnlStatementTitle: 'Laporan Laba Rugi (Profit & Loss Statement)',
    exportExcel: 'Export Excel / CSV',
    printPdf: 'Cetak / PDF',
    pnlRevLine: 'Pendapatan Usaha (Total Revenue)',
    pnlCogsLine: 'Harga Pokok Penjualan (Cost of Goods Sold / COGS)',
    pnlGrossLine: 'LABA KOTOR (GROSS PROFIT)',
    pnlOpexLine: 'Beban Operasional (Operating Expenses)',
    pnlOpIncLine: 'Laba Operasional (Operating Profit)',
    pnlNetLossLine: 'RUGI BERSIH (NET LOSS)',
    pnlNetProfitLine: 'LABA BERSIH (NET PROFIT)',
    momRev: 'Pendapatan Bulan Ini vs Lalu',
    momProfit: 'Laba Bulan Ini vs Lalu',
    momGrowth: 'Pertumbuhan Profit MoM',

    // Cash Flow
    cfEduTitle: 'Perbedaan Arus Kas (Cash Flow) vs Laba Akuntansi (Accounting Profit):',
    cfEduBody: 'Arus Kas melacak pergerakan uang tunai & saldo bank riil yang masuk dan keluar dari rekening bisnis Anda (termasuk saldo awal kas), sedangkan Laba Akuntansi mengukur kinerja penjualan dikurangi HPP & beban operasional pada periode tertentu.',
    cfOpening: 'Saldo Kas Awal (Opening Balance)',
    cfInflows: 'Arus Kas Masuk (Cash Inflows)',
    cfOutflows: 'Arus Kas Keluar (Cash Outflows)',
    cfClosing: 'Saldo Kas Akhir (Closing Balance)',
    cfChartTitle: 'Visualisasi Arus Kas Masuk vs Keluar Harian',
    cfChartSub: 'Pergerakan likuiditas harian UMKM Anda',

    // Analytics
    healthScoreTitle: 'Skor Kesehatan Finansial Bisnis',
    pointsLabel: 'Poin',
    bestPeriodTitle: 'Periode Performa Terbaik',
    expenseRatioTitle: 'Rasio Biaya terhadap Pendapatan',
    marginTrendTitle: 'Tren Profit Margin Bulanan (%)',
    costStructureTitle: 'Struktur Biaya Berdasarkan Kategori',

    // Inventory
    invAssetValue: 'Nilai Modal Inventaris (Asset Value)',
    invRetailValue: 'Potensi Nilai Jual Stok',
    invLowStock: 'Peringatan Stok Menipis',
    invAddProduct: 'Tambah Produk Baru',
    invEditProduct: 'Edit Produk Inventaris',
    invListTitle: 'Daftar Produk & Integrasi Penjualan Otomatis',
    invSellBtn: 'Jual',
    invSaleModalTitle: 'Catat Penjualan Produk',
    invConfirmSale: 'Konfirmasi Penjualan',

    // AI Assistant
    aiAdvisorTitle: 'FINTRACK AI Advisor',
    aiAnalyzing: 'Menganalisis buku besar Anda...',
    aiReady: 'Siap Menganalisis Data Keuangan',
    aiZeroHallucination: 'Jaminan Tanpa Halusinasi Data',
    aiZeroHallucinationDesc: 'AI hanya membaca angka riil dari akun Anda dan tidak pernah mengarang data keuangan.',
    aiPlaceholder: 'Tanyakan sesuatu tentang keuangan bisnis Anda...',
    aiPrompt1: 'Kategori pengeluaran mana yang paling besar biayanya saat ini?',
    aiPrompt2: 'Bagaimana kesehatan laba bersih dan profit margin bisnis saya?',
    aiPrompt3: 'Apa langkah efisiensi konkret untuk meningkatkan profit bulan depan?',
    aiPrompt4: 'Bagaimana kondisi arus kas dan stok inventaris saya?',

    // Reports & Settings
    repTypeLabel: 'Jenis Laporan Keuangan',
    repFrom: 'Dari Tanggal',
    repTo: 'Sampai Tanggal',
    setBizTitle: 'Profil Bisnis & Pengaturan Akuntansi UMKM',
    setLangLabel: 'Bahasa Aplikasi (Language)',
    setSaveBtn: 'Simpan Pengaturan Bisnis',
    setAccountStatus: 'Status Akun & Sinkronisasi',
    setReloadDemo: 'Muat Ulang Data Sampel UMKM'
  },
  en: {
    // Auth & Hero
    badgeHero: '2030 Next-Gen MSME Fintech Intelligence',
    heroDesc: '3D Financial Management & AI Business Intelligence Platform for Indonesian MSMEs, Entrepreneurs, and Startups. Auto-calculate Profit & Loss, monitor Cash Flow, and consult your AI Advisor.',
    feat1Title: 'Auto P&L & COGS',
    feat1Desc: 'Real-time margin & COGS calculation in Indonesian Rupiah (IDR).',
    feat2Title: 'Gemini AI Advisor',
    feat2Desc: 'Expense diagnostics & profit recommendations grounded in real records.',
    demoBtn: 'Instant Access: MSME Demo Mode (Ready-to-Use Sample Data)',
    demoHint: 'Explore all features immediately with an Indonesian Roastery & Cafe simulation, or register a cloud account.',
    tabLogin: 'Sign In',
    tabRegister: 'Register Business',
    tabReset: 'Forgot Password',
    ownerLabel: 'Owner / Manager Name',
    bizNameLabel: 'Business / MSME Name',
    emailLabel: 'Business Email Address',
    passLabel: 'Password',
    passPlaceholder: 'Minimum 6 characters',
    processing: 'Processing...',
    btnLogin: 'Enter Financial Workspace',
    btnRegister: 'Create Cloud Account & Start',
    btnReset: 'Send Password Reset Link',
    resetSent: 'Password reset link has been sent to your email.',
    googleBtn: 'Continue with Google',
    googleConnecting: 'Connecting to Google...',
    orDivider: 'or continue with email',
    googleSuccess: 'Successfully signed in with Google!',
    googleFallbackHint: 'Google Sign-In requires an authorized Firebase domain. You can use MSME Demo Mode or Email Sign-In.',

    // Navigation
    nav_dashboard: 'Dashboard',
    nav_income: 'Income',
    nav_expenses: 'Expenses',
    nav_transactions: 'Transactions',
    nav_pnl: 'Profit & Loss',
    nav_cashflow: 'Cash Flow',
    nav_analytics: 'Financial Analytics',
    nav_inventory: 'Inventory',
    nav_ai: 'AI Financial Assistant',
    nav_reports: 'Reports',
    nav_settings: 'Settings',

    // Header & Filters
    lossAlertBadge: 'Financial Loss / Deficit Alert',
    currencyLabel: 'Currency: IDR (Rp)',
    filter_today: 'Today',
    filter_week: 'This Week',
    filter_month: 'This Month',
    filter_year: 'This Year',
    filter_all: 'All Time',
    filter_custom: 'Custom',
    askAiBtn: 'Ask AI',
    darkModeLabel: 'Dark Luxury Mode',
    lightModeLabel: 'Light Clean Mode',
    switchLabel: 'Switch',
    logoutBtn: 'Sign Out',
    cancelBtn: 'Cancel',
    confirmDeleteBtn: 'Yes, Delete',

    // Dashboard
    kpiRevTitle: 'Total Revenue',
    kpiExpTitle: 'Total Expenses',
    kpiNetTitle: 'Net Profit',
    kpiMarginTitle: 'Profit Margin',
    vsLastMonth: 'vs last mo',
    activePeriodData: 'Active period data',
    activeCategories: 'active categories',
    lossWarningShort: 'Alert: Expenses > Revenue',
    positiveSurplus: 'Positive operational surplus',
    noRevenueYet: 'No revenue transactions yet',
    quickAddIncome: 'Record Income',
    quickAddExpense: 'Record Expense',
    quickPnL: 'P&L Statement',
    quickAI: 'AI Business Analysis',
    chartRevExpTitle: 'Revenue vs Expense & Monthly Profit Trends',
    chartRevExpSub: 'Comparison of revenue inflows, expenses, and net profit',
    cashBalanceBadge: 'Cash Balance',
    noMonthlyData: 'No transaction data available for monthly charts.',
    chartExpDistTitle: 'Expense Distribution',
    chartExpDistSub: 'Proportion of operating costs in this period',
    noExpensePeriod: 'No expenses recorded in this period.',
    chartProfitTrendTitle: 'Net Profit & Cash Flow Trend',
    chartProfitTrendSub: 'Business profitability trajectory',
    recentTxTitle: 'Recent Transactions',
    recentTxSub: 'Latest income & expense activities',
    viewAll: 'View All',
    noTxFilter: 'No transactions recorded for this date filter.',

    // CRUD Income & Expense
    totalIncomePeriod: 'Total Recorded Income (Filtered Period)',
    totalExpensePeriod: 'Total Recorded Expenses (Filtered Period)',
    verifiedTxCount: 'verified transactions',
    expCatChartTitle: 'Expense Category Distribution Chart',
    editIncome: 'Edit Income',
    editExpense: 'Edit Expense',
    addIncome: 'Record New Income',
    addExpense: 'Record New Expense',
    incomeTitleLabel: 'Income Title *',
    expenseTitleLabel: 'Expense Title *',
    amountLabel: 'Amount (IDR) *',
    dateLabel: 'Transaction Date *',
    cogsLabel: 'Direct COGS / Product Cost (Optional, IDR)',
    categoryLabel: 'Category',
    paymentLabel: 'Payment Method',
    customerLabel: 'Customer Name (Optional)',
    supplierLabel: 'Supplier Name (Optional)',
    receiptLabel: 'Receipt / Invoice Ref (Optional)',
    descLabel: 'Notes / Description',
    saveChanges: 'Save Changes',
    saveIncome: 'Save Income',
    saveExpense: 'Save Expense',
    historyIncome: 'Income History',
    historyExpense: 'Expense History',
    searchPlaceholder: 'Search title / party...',
    allCategories: 'All Categories',
    noMatchingTx: 'No transactions match your current filter.',
    colDate: 'Date',
    colTitleDesc: 'Title & Description',
    colCategory: 'Category',
    colMethod: 'Method',
    colAmount: 'Amount',
    colAction: 'Actions',

    // Transactions Ledger
    ledgerTitle: 'Unified General Ledger & Transaction History',
    ledgerSub: 'Click any row to inspect receipt details',
    allTypes: 'All Types',
    sortNewest: 'Newest Date',
    sortOldest: 'Oldest Date',
    sortHighest: 'Highest Amount',
    sortLowest: 'Lowest Amount',
    txDetailTitle: 'Transaction Receipt Details',

    // Profit & Loss
    pnlLossAlertTitle: 'Financial Loss Indicator (Expenses Exceed Revenue)',
    pnlStatementBadge: 'Official Financial Statement',
    pnlStatementTitle: 'Profit & Loss Statement (Income Statement)',
    exportExcel: 'Export Excel / CSV',
    printPdf: 'Print / Save PDF',
    pnlRevLine: 'Total Revenue',
    pnlCogsLine: 'Cost of Goods Sold (COGS)',
    pnlGrossLine: 'GROSS PROFIT',
    pnlOpexLine: 'Operating Expenses',
    pnlOpIncLine: 'Operating Profit',
    pnlNetLossLine: 'NET LOSS',
    pnlNetProfitLine: 'NET PROFIT',
    momRev: 'Current vs Previous Month Revenue',
    momProfit: 'Current vs Previous Month Profit',
    momGrowth: 'MoM Profit Growth',

    // Cash Flow
    cfEduTitle: 'Cash Flow vs. Accounting Profit Distinction:',
    cfEduBody: 'Cash Flow tracks actual cash & bank liquidity entering and leaving your business accounts (including opening cash balance), whereas Accounting Profit measures earned revenue minus COGS and operating expenses for the period.',
    cfOpening: 'Opening Cash Balance',
    cfInflows: 'Cash Inflows (Period)',
    cfOutflows: 'Cash Outflows (Period)',
    cfClosing: 'Closing Cash Balance',
    cfChartTitle: 'Daily Cash Inflows vs. Outflows Visualization',
    cfChartSub: 'Daily liquidity movement of your business',

    // Analytics
    healthScoreTitle: 'Business Financial Health Score',
    pointsLabel: 'Points',
    bestPeriodTitle: 'Best-Performing Period',
    expenseRatioTitle: 'Expense-to-Revenue Ratio',
    marginTrendTitle: 'Monthly Profit Margin Trend (%)',
    costStructureTitle: 'Cost Structure by Category',

    // Inventory
    invAssetValue: 'Inventory Cost Value (Asset)',
    invRetailValue: 'Potential Retail Stock Value',
    invLowStock: 'Low Stock Alerts',
    invAddProduct: 'Add New Product',
    invEditProduct: 'Edit Inventory Product',
    invListTitle: 'Product Catalog & Automated Sales Integration',
    invSellBtn: 'Sell',
    invSaleModalTitle: 'Record Product Sale',
    invConfirmSale: 'Confirm Sale',

    // AI Assistant
    aiAdvisorTitle: 'FINTRACK AI Advisor',
    aiAnalyzing: 'Analyzing your general ledger...',
    aiReady: 'Ready to Analyze Financial Records',
    aiZeroHallucination: 'Zero-Hallucination Guarantee',
    aiZeroHallucinationDesc: 'AI strictly reads actual numbers from your database and never fabricates financial data.',
    aiPlaceholder: 'Ask anything about your business finances...',
    aiPrompt1: 'Which expense category costs the most right now?',
    aiPrompt2: 'How healthy are my net profit and profit margin?',
    aiPrompt3: 'What concrete actions can improve my profit next month?',
    aiPrompt4: 'How are my cash flow balance and inventory stock levels?',

    // Reports & Settings
    repTypeLabel: 'Financial Report Type',
    repFrom: 'Start Date',
    repTo: 'End Date',
    setBizTitle: 'Business Profile & Accounting Settings',
    setLangLabel: 'Application Language',
    setSaveBtn: 'Save Business Settings',
    setAccountStatus: 'Account & Sync Status',
    setReloadDemo: 'Reload MSME Sample Data'
  }
};

const CHART_COLORS = [
  '#28DDF5', // Neon Cyan
  '#3478F6', // Electric Blue
  '#28D99B', // Emerald Green
  '#FF647C', // Coral Red
  '#A855F7', // Vivid Violet
  '#F59E0B', // Amber Gold
  '#EC4899', // Magenta
  '#14B8A6', // Teal
  '#6366F1', // Indigo
  '#84CC16'  // Lime
];

const formatIDR = (amount, compact = false) => {
  if (amount === null || amount === undefined || isNaN(amount)) return 'Rp 0';
  const absVal = Math.abs(amount);
  const sign = amount < 0 ? '-' : '';
  if (compact) {
    if (absVal >= 1_000_000_000) return `${sign}Rp ${(absVal / 1_000_000_000).toFixed(2)} M`;
    if (absVal >= 1_000_000) return `${sign}Rp ${(absVal / 1_000_000).toFixed(1)} Jt`;
    if (absVal >= 1_000) return `${sign}Rp ${(absVal / 1_000).toFixed(0)} Rb`;
  }
  return `${sign}Rp ${Math.round(absVal).toLocaleString('id-ID')}`;
};

const getRelativeDate = (daysAgo) => {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString().split('T')[0];
};

const generateSeedData = () => {
  const transactions = [
    { id: 'tx-1', type: 'income', title: 'Penjualan Kopi Susu Gula Aren (Batch Harian)', amount: 4850000, cogs: 1650000, date: getRelativeDate(0), category: 'Product Sales', paymentMethod: 'QRIS', partyName: 'Pelanggan Walk-in', description: 'Penjualan outlet utama Sudirman & GrabFood', receiptRef: 'INV-2030-0891' },
    { id: 'tx-2', type: 'expense', title: 'Pembelian Biji Kopi Arabika Gayo 15kg', amount: 2400000, cogs: 0, date: getRelativeDate(1), category: 'Raw Materials', paymentMethod: 'Bank Transfer BCA', partyName: 'PT Roastery Nusantara', description: 'Stok biji kopi premium bulan ini', receiptRef: 'PO-4412' },
    { id: 'tx-3', type: 'income', title: 'Pesanan Catering Coffee Break Kantor', amount: 7500000, cogs: 2600000, date: getRelativeDate(2), category: 'Wholesale', paymentMethod: 'Bank Transfer Mandiri', partyName: 'PT Teknologi Maju Jakarta', description: '150 cup kopi & snack box rapat tahunan', receiptRef: 'INV-2030-0888' },
    { id: 'tx-4', type: 'expense', title: 'Gaji Barista & Crew Outlet (4 Orang)', amount: 14800000, cogs: 0, date: getRelativeDate(4), category: 'Employee Salaries', paymentMethod: 'Bank Transfer BCA', partyName: 'Tim Operasional', description: 'Payroll bulanan termasuk tunjangan transport', receiptRef: 'PAY-1102' },
    { id: 'tx-5', type: 'income', title: 'Penjualan Biji Kopi Kemasan Tokopedia & Shopee', amount: 6200000, cogs: 2100000, date: getRelativeDate(5), category: 'Online Marketplace', paymentMethod: 'Bank Transfer BCA', partyName: 'Marketplace Settlement', description: 'Pencairan dana penjualan online minggu ini', receiptRef: 'MKT-9921' },
    { id: 'tx-6', type: 'expense', title: 'Sewa Ruko Outlet & Gudang Kecil', amount: 6500000, cogs: 0, date: getRelativeDate(7), category: 'Rent', paymentMethod: 'Bank Transfer Mandiri', partyName: 'Bpk. Hendra Wijaya', description: 'Alokasi sewa tempat bulanan', receiptRef: 'RENT-09' },
    { id: 'tx-7', type: 'expense', title: 'Tagihan Listrik PLN & Internet Fiber Bisnis', amount: 1850000, cogs: 0, date: getRelativeDate(9), category: 'Electricity and Internet', paymentMethod: 'QRIS', partyName: 'PLN & Biznet', description: 'Operasional mesin espresso & Wi-Fi pelanggan', receiptRef: 'UTL-332' },
    { id: 'tx-8', type: 'income', title: 'Workshop Manual Brew & Konsultasi Kedai', amount: 3500000, cogs: 400000, date: getRelativeDate(12), category: 'Consulting', paymentMethod: 'GoPay / OVO / Dana', partyName: 'Komunitas Kopi Selatan', description: 'Pelatihan 10 peserta barista pemula', receiptRef: 'INV-2030-0872' },
    { id: 'tx-9', type: 'expense', title: 'Iklan Instagram Ads & Promo GoFood', amount: 1450000, cogs: 0, date: getRelativeDate(14), category: 'Marketing', paymentMethod: 'Bank Transfer BCA', partyName: 'Meta Ads Indonesia', description: 'Kampanye promo tanggal kembar', receiptRef: 'ADS-771' },
    { id: 'tx-10', type: 'income', title: 'Penjualan Minuman & Pastry Minggu 2', amount: 15400000, cogs: 5100000, date: getRelativeDate(18), category: 'Product Sales', paymentMethod: 'QRIS', partyName: 'Pelanggan Outlet', description: 'Rekap penjualan POS minggu ke-2', receiptRef: 'POS-W2' },
    { id: 'tx-11', type: 'expense', title: 'Susu Fresh Milk, Gula Aren & Cup Kemasan', amount: 3900000, cogs: 0, date: getRelativeDate(20), category: 'Raw Materials', paymentMethod: 'Bank Transfer BRI', partyName: 'CV Sumber Pangan Segar', description: 'Bahan baku pendukung produksi', receiptRef: 'PO-4390' },
    { id: 'tx-12', type: 'income', title: 'Penjualan Retail & Konsinyasi Bulan Lalu', amount: 28900000, cogs: 9400000, date: getRelativeDate(35), category: 'Product Sales', paymentMethod: 'Bank Transfer BCA', partyName: 'Rekap Bulanan', description: 'Total pendapatan bulan sebelumnya', receiptRef: 'INV-PREV-01' },
    { id: 'tx-13', type: 'expense', title: 'Operasional & Bahan Baku Bulan Lalu', amount: 19200000, cogs: 0, date: getRelativeDate(38), category: 'Operational Costs', paymentMethod: 'Bank Transfer BCA', partyName: 'Berbagai Supplier', description: 'Total pengeluaran operasional bulan lalu', receiptRef: 'EXP-PREV-01' },
    { id: 'tx-14', type: 'income', title: 'Penjualan Akhir Kuartal Sebelumnya', amount: 24500000, cogs: 8100000, date: getRelativeDate(65), category: 'Wholesale', paymentMethod: 'Bank Transfer Mandiri', partyName: 'Mitra Cafe Bandung', description: 'Suplai roasted beans mitra', receiptRef: 'INV-PREV-02' },
    { id: 'tx-15', type: 'expense', title: 'Pengadaan Grinder & Perawatan Mesin', amount: 15800000, cogs: 0, date: getRelativeDate(68), category: 'Equipment', paymentMethod: 'Bank Transfer BCA', partyName: 'PT Mesin Kopi Indo', description: 'Kalibrasi mesin & sparepart', receiptRef: 'EQP-109' }
  ];

  const products = [
    { id: 'prod-1', name: 'Kopi Susu Gula Aren 1L (Botol)', sku: 'KSGA-1000', purchasePrice: 28000, sellingPrice: 75000, stock: 42, minStock: 15 },
    { id: 'prod-2', name: 'Arabika Gayo Wine Roast 250g', sku: 'ARB-GY250', purchasePrice: 45000, sellingPrice: 115000, stock: 28, minStock: 10 },
    { id: 'prod-3', name: 'House Blend Espresso 1kg', sku: 'HB-ESP1K', purchasePrice: 110000, sellingPrice: 245000, stock: 8, minStock: 12 },
    { id: 'prod-4', name: 'Matcha Ceremonial Latte Pack', sku: 'MTC-500', purchasePrice: 52000, sellingPrice: 125000, stock: 19, minStock: 10 },
    { id: 'prod-5', name: 'Cold Brew Concentrate 500ml', sku: 'CB-500ML', purchasePrice: 22000, sellingPrice: 58000, stock: 6, minStock: 10 }
  ];

  const businessProfile = {
    businessName: 'Kopi Nusantara Roastery & Cafe',
    category: 'Food & Beverage (F&B)',
    description: 'UMKM roastery kopi spesialti dan kedai kopi modern berbasis di Jakarta Selatan dengan kanal penjualan offline & marketplace.',
    currency: 'IDR',
    ownerName: 'Raka Pratama',
    openingBalance: 45000000
  };

  return { transactions, products, businessProfile };
};

// ============================================================================
// 3. 3D WEBGL / CANVAS FUTURISTIC BACKGROUND & AI ORB COMPONENTS
// ============================================================================
const Futuristic3DBackground = ({ darkMode }) => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animationFrameId;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    // 3D Particle & Geometric Wireframe Nodes
    const particleCount = 48;
    const particles = Array.from({ length: particleCount }, () => ({
      x: (Math.random() - 0.5) * width * 1.4,
      y: (Math.random() - 0.5) * height * 1.4,
      z: Math.random() * 800 + 100,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      vz: (Math.random() - 0.5) * 0.6,
      size: Math.random() * 2.2 + 1,
      color: Math.random() > 0.5 ? '#28DDF5' : '#3478F6'
    }));

    // 3D Rotating Icosahedron/Crystal vertices
    const t = (1 + Math.sqrt(5)) / 2;
    const baseVertices = [
      [-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0],
      [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t],
      [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]
    ];
    const edges = [
      [0, 11], [0, 5], [0, 1], [0, 7], [0, 10],
      [1, 5], [5, 11], [11, 10], [10, 7], [7, 1],
      [3, 9], [3, 4], [3, 2], [3, 6], [3, 8],
      [4, 9], [2, 4], [6, 2], [8, 6], [9, 8],
      [4, 5], [9, 1], [8, 7], [6, 10], [2, 11]
    ];

    let angleX = 0;
    let angleY = 0;

    const project3D = (x, y, z, fov = 550) => {
      const scale = fov / (fov + z);
      return {
        x: x * scale + width / 2,
        y: y * scale + height / 2,
        scale
      };
    };

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      // Ambient radial glow
      const grad1 = ctx.createRadialGradient(width * 0.2, height * 0.2, 20, width * 0.2, height * 0.2, width * 0.55);
      grad1.addColorStop(0, darkMode ? 'rgba(52, 120, 246, 0.14)' : 'rgba(52, 120, 246, 0.08)');
      grad1.addColorStop(1, 'transparent');
      ctx.fillStyle = grad1;
      ctx.fillRect(0, 0, width, height);

      const grad2 = ctx.createRadialGradient(width * 0.85, height * 0.75, 20, width * 0.85, height * 0.75, width * 0.5);
      grad2.addColorStop(0, darkMode ? 'rgba(40, 221, 245, 0.11)' : 'rgba(40, 221, 245, 0.07)');
      grad2.addColorStop(1, 'transparent');
      ctx.fillStyle = grad2;
      ctx.fillRect(0, 0, width, height);

      // Draw Subtle 3D Perspective Grid at bottom
      ctx.strokeStyle = darkMode ? 'rgba(40, 221, 245, 0.05)' : 'rgba(52, 120, 246, 0.06)';
      ctx.lineWidth = 1;
      const horizon = height * 0.68;
      for (let i = -8; i <= 8; i++) {
        ctx.beginPath();
        ctx.moveTo(width / 2 + i * 50, horizon);
        ctx.lineTo(width / 2 + i * 240, height);
        ctx.stroke();
      }
      for (let j = 1; j <= 5; j++) {
        const yPos = horizon + Math.pow(j / 5, 1.8) * (height - horizon);
        ctx.beginPath();
        ctx.moveTo(0, yPos);
        ctx.lineTo(width, yPos);
        ctx.stroke();
      }

      // Draw Floating 3D Crystal Wireframe on Right Side
      if (!prefersReducedMotion) {
        angleX += 0.003;
        angleY += 0.0045;
      }
      const radius = Math.min(width, height) * 0.16;
      const projectedVerts = baseVertices.map(([vx, vy, vz]) => {
        // Rotate Y
        const x1 = vx * Math.cos(angleY) - vz * Math.sin(angleY);
        const z1 = vz * Math.cos(angleY) + vx * Math.sin(angleY);
        // Rotate X
        const y2 = vy * Math.cos(angleX) - z1 * Math.sin(angleX);
        const z2 = z1 * Math.cos(angleX) + vy * Math.sin(angleX);

        return {
          x: width * 0.82 + x1 * radius,
          y: height * 0.28 + y2 * radius,
          z: z2
        };
      });

      ctx.strokeStyle = darkMode ? 'rgba(40, 221, 245, 0.14)' : 'rgba(52, 120, 246, 0.12)';
      ctx.lineWidth = 1.2;
      edges.forEach(([a, b]) => {
        ctx.beginPath();
        ctx.moveTo(projectedVerts[a].x, projectedVerts[a].y);
        ctx.lineTo(projectedVerts[b].x, projectedVerts[b].y);
        ctx.stroke();
      });

      // Update & Draw 3D Particles + Constellation Links
      const projectedParticles = particles.map((p) => {
        if (!prefersReducedMotion) {
          p.x += p.vx;
          p.y += p.vy;
          p.z += p.vz;
          if (p.z < 80 || p.z > 900) p.vz *= -1;
          if (Math.abs(p.x) > width * 0.8) p.vx *= -1;
          if (Math.abs(p.y) > height * 0.8) p.vy *= -1;
        }
        return { ...project3D(p.x, p.y, p.z), color: p.color, size: p.size };
      });

      for (let i = 0; i < projectedParticles.length; i++) {
        const p1 = projectedParticles[i];
        ctx.beginPath();
        ctx.arc(p1.x, p1.y, Math.max(0.8, p1.size * p1.scale), 0, Math.PI * 2);
        ctx.fillStyle = p1.color;
        ctx.globalAlpha = darkMode ? 0.55 : 0.35;
        ctx.fill();

        for (let j = i + 1; j < projectedParticles.length; j++) {
          const p2 = projectedParticles[j];
          const dx = p1.x - p2.x;
          const dy = p1.y - p2.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 135) {
            ctx.beginPath();
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = '#28DDF5';
            ctx.globalAlpha = (1 - dist / 135) * (darkMode ? 0.14 : 0.08);
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        }
      }
      ctx.globalAlpha = 1;

      if (!prefersReducedMotion) {
        animationFrameId = requestAnimationFrame(render);
      }
    };

    render();
    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
    };
  }, [darkMode]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-0"
      aria-hidden="true"
    />
  );
};

// Interactive 3D AI Neural Orb Canvas
const AIOrb3D = ({ isThinking }) => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId;
    let phase = 0;

    const size = 180;
    canvas.width = size;
    canvas.height = size;
    const cx = size / 2;
    const cy = size / 2;

    const dots = Array.from({ length: 90 }, (_, i) => {
      const phi = Math.acos(-1 + (2 * i) / 90);
      const theta = Math.sqrt(90 * Math.PI) * phi;
      return { phi, theta };
    });

    const draw = () => {
      ctx.clearRect(0, 0, size, size);
      phase += isThinking ? 0.055 : 0.018;

      // Outer aura
      const aura = ctx.createRadialGradient(cx, cy, 10, cx, cy, 82);
      aura.addColorStop(0, isThinking ? 'rgba(40, 221, 245, 0.45)' : 'rgba(52, 120, 246, 0.32)');
      aura.addColorStop(0.6, 'rgba(40, 221, 245, 0.12)');
      aura.addColorStop(1, 'transparent');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(cx, cy, 85, 0, Math.PI * 2);
      ctx.fill();

      // Rotating 3D rings
      for (let r = 0; r < 3; r++) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(phase * (r % 2 === 0 ? 0.7 : -0.5) + r * 1.05);
        ctx.scale(1, 0.38 + Math.sin(phase + r) * 0.12);
        ctx.beginPath();
        ctx.arc(0, 0, 56 + r * 6, 0, Math.PI * 2);
        ctx.strokeStyle = r === 1 ? 'rgba(40, 221, 245, 0.55)' : 'rgba(52, 120, 246, 0.45)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.restore();
      }

      // 3D Sphere Fibonacci Lattice
      const baseR = 42 + (isThinking ? Math.sin(phase * 3) * 4 : Math.sin(phase) * 1.5);
      dots.forEach((d) => {
        const x0 = baseR * Math.cos(d.theta + phase) * Math.sin(d.phi);
        const y0 = baseR * Math.sin(d.theta + phase) * Math.sin(d.phi);
        const z0 = baseR * Math.cos(d.phi);

        // Tilt X
        const y1 = y0 * Math.cos(0.45) - z0 * Math.sin(0.45);
        const z1 = z0 * Math.cos(0.45) + y0 * Math.sin(0.45);

        const scale = 160 / (160 + z1);
        const px = cx + x0 * scale;
        const py = cy + y1 * scale;
        const alpha = Math.max(0.15, (z1 + baseR) / (2 * baseR));

        ctx.beginPath();
        ctx.arc(px, py, 1.8 * scale, 0, Math.PI * 2);
        ctx.fillStyle = z1 > 0 ? `rgba(40, 221, 245, ${alpha})` : `rgba(52, 120, 246, ${alpha * 0.7})`;
        ctx.fill();
      });

      animId = requestAnimationFrame(draw);
    };

    draw();
    return () => cancelAnimationFrame(animId);
  }, [isThinking]);

  return (
    <div className="relative flex items-center justify-center">
      <canvas ref={canvasRef} className="w-[160px] h-[160px] sm:w-[180px] sm:h-[180px]" />
    </div>
  );
};

// ============================================================================
// 4. INTERACTIVE 3D TILT GLASSMORPHISM CARD & ANIMATED COUNTER
// ============================================================================
const Tilt3DCard = ({ children, className = '', glowColor = 'cyan', darkMode = true }) => {
  const cardRef = useRef(null);
  const [transformStyle, setTransformStyle] = useState('perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)');

  const handleMouseMove = (e) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const rotateX = ((y - centerY) / centerY) * -5;
    const rotateY = ((x - centerX) / centerX) * 5;
    setTransformStyle(`perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) scale3d(1.015, 1.015, 1.015)`);
  };

  const handleMouseLeave = () => {
    setTransformStyle('perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)');
  };

  const borderGlow = {
    cyan: darkMode ? 'border-[#28DDF5]/30 hover:border-[#28DDF5]/70 shadow-[0_12px_35px_-10px_rgba(40,221,245,0.22)]' : 'border-cyan-500/30 hover:border-cyan-500/70 shadow-lg',
    blue: darkMode ? 'border-[#3478F6]/30 hover:border-[#3478F6]/70 shadow-[0_12px_35px_-10px_rgba(52,120,246,0.25)]' : 'border-blue-500/30 hover:border-blue-500/70 shadow-lg',
    emerald: darkMode ? 'border-[#28D99B]/30 hover:border-[#28D99B]/70 shadow-[0_12px_35px_-10px_rgba(40,217,155,0.22)]' : 'border-emerald-500/30 hover:border-emerald-500/70 shadow-lg',
    coral: darkMode ? 'border-[#FF647C]/30 hover:border-[#FF647C]/70 shadow-[0_12px_35px_-10px_rgba(255,100,124,0.22)]' : 'border-rose-500/30 hover:border-rose-500/70 shadow-lg'
  }[glowColor] || '';

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ transform: transformStyle, transition: 'transform 180ms cubic-bezier(0.22, 1, 0.36, 1)' }}
      className={`rounded-2xl border backdrop-blur-xl p-5 transition-colors duration-300 ${
        darkMode ? 'bg-[#101C35]/75 text-white' : 'bg-white/85 text-slate-900'
      } ${borderGlow} ${className}`}
    >
      {children}
    </div>
  );
};

const AnimatedNumber = ({ value, isCurrency = true, suffix = '' }) => {
  const [displayValue, setDisplayValue] = useState(value);

  useEffect(() => {
    let start = displayValue;
    const end = value;
    if (start === end) return;
    const duration = 450;
    const startTime = performance.now();

    const step = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = start + (end - start) * eased;
      setDisplayValue(current);
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [value]);

  if (isCurrency) return <span>{formatIDR(displayValue)}</span>;
  return <span>{displayValue.toFixed(1)}{suffix}</span>;
};

// ============================================================================
// 5. MAIN APPLICATION COMPONENT
// ============================================================================
export default function App() {
  // Language, Theme & Navigation State
  const [lang, setLang] = useState(() => {
    try {
      return localStorage.getItem('fintrack_lang') || 'id';
    } catch {
      return 'id';
    }
  });
  const t = useCallback((key) => TRANSLATIONS[lang]?.[key] || TRANSLATIONS.id[key] || key, [lang]);

  const toggleLanguage = (newLang) => {
    const target = newLang || (lang === 'id' ? 'en' : 'id');
    setLang(target);
    try {
      localStorage.setItem('fintrack_lang', target);
    } catch {}
  };

  const [darkMode, setDarkMode] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Auth & Mode State ('loading' | 'auth' | 'demo' | 'firebase')
  const [authMode, setAuthMode] = useState('loading');
  const [firebaseUser, setFirebaseUser] = useState(null);
  const [authFormMode, setAuthFormMode] = useState('login'); // 'login' | 'register' | 'reset'
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authName, setAuthName] = useState('');
  const [authBusinessName, setAuthBusinessName] = useState('');
  const [authError, setAuthError] = useState('');
  const [authSuccess, setAuthSuccess] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  // Core Business & Financial Data State
  const [businessProfile, setBusinessProfile] = useState({
    businessName: 'Usaha Maju Indonesia',
    category: 'Retail & Commerce',
    description: 'Platform operasional keuangan UMKM terintegrasi.',
    currency: 'IDR',
    ownerName: 'Pengusaha UMKM',
    openingBalance: 25000000
  });
  const [transactions, setTransactions] = useState([]);
  const [products, setProducts] = useState([]);

  // Date Filter State
  const [dateFilter, setDateFilter] = useState('month'); // 'today' | 'week' | 'month' | 'year' | 'all' | 'custom'
  const [customStartDate, setCustomStartDate] = useState(getRelativeDate(30));
  const [customEndDate, setCustomEndDate] = useState(getRelativeDate(0));

  // Global Notification Toast & Confirmation Modal
  const [toast, setToast] = useState(null);
  const [confirmDialog, setConfirmDialog] = useState(null);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3600);
  }, []);

  // ==========================================================================
  // FIREBASE AUTH & FIRESTORE REAL-TIME LISTENERS
  // ==========================================================================
  useEffect(() => {
    const initTokenAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        }
      } catch (err) {
        // Fallback to manual login/demo screen
      }
    };
    initTokenAuth();

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user && !user.isAnonymous) {
        setFirebaseUser(user);
        setAuthMode('firebase');
      } else {
        setFirebaseUser(null);
        setAuthMode((prev) => (prev === 'demo' ? 'demo' : 'auth'));
      }
    });

    return () => unsubscribe();
  }, []);

  // Sync Firestore Collections when authenticated with Firebase
  useEffect(() => {
    if (authMode !== 'firebase' || !firebaseUser) return;

    const uid = firebaseUser.uid;
    const profileDocRef = doc(db, 'artifacts', appId, 'users', uid, 'settings', 'profile');
    const txColRef = collection(db, 'artifacts', appId, 'users', uid, 'transactions');
    const prodColRef = collection(db, 'artifacts', appId, 'users', uid, 'products');

    const unsubProfile = onSnapshot(
      profileDocRef,
      (snap) => {
        if (snap.exists()) {
          setBusinessProfile((prev) => ({ ...prev, ...snap.data() }));
        }
      },
      (err) => console.error('Profile sync error:', err)
    );

    const unsubTx = onSnapshot(
      txColRef,
      (snapshot) => {
        const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
        list.sort((a, b) => new Date(b.date) - new Date(a.date));
        setTransactions(list);
      },
      (err) => console.error('Transactions sync error:', err)
    );

    const unsubProd = onSnapshot(
      prodColRef,
      (snapshot) => {
        const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
        setProducts(list);
      },
      (err) => console.error('Products sync error:', err)
    );

    return () => {
      unsubProfile();
      unsubTx();
      unsubProd();
    };
  }, [authMode, firebaseUser]);

  // Activate Demo UMKM Mode with Pre-loaded Realistic Indonesian MSME Records
  const activateDemoMode = () => {
    const seed = generateSeedData();
    setBusinessProfile(seed.businessProfile);
    setTransactions(seed.transactions);
    setProducts(seed.products);
    setAuthMode('demo');
    setActiveTab('dashboard');
    showToast(lang === 'id' ? 'Mode Demo UMKM Aktif! Data transaksi & inventaris siap dianalisis.' : 'MSME Demo Mode Active! Sample records ready.');
  };

  // Google OAuth Sign-In Handler
  const handleGoogleSignIn = async () => {
    setAuthError('');
    setAuthSuccess('');
    setGoogleLoading(true);

    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      const cred = await signInWithPopup(auth, provider);
      const user = cred.user;

      // Check if business profile already exists in Firestore; if not, initialize one
      const profileDocRef = doc(db, 'artifacts', appId, 'users', user.uid, 'settings', 'profile');
      const existingSnap = await getDoc(profileDocRef);

      if (!existingSnap.exists()) {
        const ownerName = user.displayName || user.email?.split('@')[0] || 'Pengusaha UMKM';
        const initialProfile = {
          businessName: `${ownerName} Enterprise`,
          category: 'Retail & Commerce',
          description: 'Bisnis terdaftar melalui Google di FINTRACK AI',
          currency: 'IDR',
          ownerName,
          openingBalance: 0
        };
        await setDoc(profileDocRef, initialProfile);
        setBusinessProfile(initialProfile);
      }

      showToast(t('googleSuccess'));
    } catch (err) {
      const code = err?.code || '';
      if (code === 'auth/popup-closed-by-user') {
        setAuthError(lang === 'id' ? 'Jendela login Google ditutup sebelum selesai.' : 'Google sign-in popup was closed before completion.');
      } else if (
        code === 'auth/unauthorized-domain' ||
        code === 'auth/invalid-api-key' ||
        code === 'auth/operation-not-allowed' ||
        firebaseConfig.apiKey === 'demo-api-key'
      ) {
        setAuthError(t('googleFallbackHint'));
      } else {
        setAuthError(err.message.replace('Firebase: ', ''));
      }
    } finally {
      setGoogleLoading(false);
    }
  };

  // Auth Form Handlers
  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthSuccess('');
    setAuthLoading(true);

    try {
      if (authFormMode === 'login') {
        await signInWithEmailAndPassword(auth, authEmail, authPassword);
        showToast('Berhasil masuk ke FINTRACK AI!');
      } else if (authFormMode === 'register') {
        const cred = await createUserWithEmailAndPassword(auth, authEmail, authPassword);
        if (authName) {
          await updateProfile(cred.user, { displayName: authName });
        }
        const initialProfile = {
          businessName: authBusinessName || 'UMKM Baru Indonesia',
          category: 'Retail & Commerce',
          description: 'Bisnis terdaftar di FINTRACK AI',
          currency: 'IDR',
          ownerName: authName || authEmail.split('@')[0],
          openingBalance: 0
        };
        await setDoc(doc(db, 'artifacts', appId, 'users', cred.user.uid, 'settings', 'profile'), initialProfile);
        setBusinessProfile(initialProfile);
        showToast('Akun & profil bisnis berhasil dibuat!');
      } else if (authFormMode === 'reset') {
        await sendPasswordResetEmail(auth, authEmail);
        setAuthSuccess('Tautan reset kata sandi telah dikirim ke email Anda.');
      }
    } catch (err) {
      setAuthError(err.message.replace('Firebase: ', ''));
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    if (authMode === 'firebase') {
      await signOut(auth);
    }
    setAuthMode('auth');
    setTransactions([]);
    setProducts([]);
    showToast('Anda telah keluar dari sesi.');
  };

  // ==========================================================================
  // CRUD OPERATIONS (SUPPORTS BOTH FIREBASE PERSISTENCE & DEMO SESSION STATE)
  // ==========================================================================
  const saveTransaction = async (txData, editingId = null) => {
    const cleanTx = {
      ...txData,
      amount: Number(txData.amount) || 0,
      cogs: Number(txData.cogs) || 0,
      updatedAt: new Date().toISOString()
    };

    if (authMode === 'firebase' && firebaseUser) {
      const uid = firebaseUser.uid;
      if (editingId) {
        await updateDoc(doc(db, 'artifacts', appId, 'users', uid, 'transactions', editingId), cleanTx);
        showToast('Transaksi berhasil diperbarui di database.');
      } else {
        await addDoc(collection(db, 'artifacts', appId, 'users', uid, 'transactions'), {
          ...cleanTx,
          createdAt: new Date().toISOString()
        });
        showToast('Transaksi baru berhasil disimpan.');
      }
    } else {
      if (editingId) {
        setTransactions((prev) => prev.map((t) => (t.id === editingId ? { ...t, ...cleanTx } : t)));
        showToast('Transaksi berhasil diperbarui.');
      } else {
        const newTx = { ...cleanTx, id: `tx-${Date.now()}`, createdAt: new Date().toISOString() };
        setTransactions((prev) => [newTx, ...prev]);
        showToast('Transaksi berhasil dicatat.');
      }
    }
  };

  const deleteTransaction = (txId) => {
    setConfirmDialog({
      title: 'Hapus Transaksi?',
      message: 'Tindakan ini akan menghapus catatan keuangan secara permanen dan memperbarui laporan Laba Rugi.',
      onConfirm: async () => {
        if (authMode === 'firebase' && firebaseUser) {
          await deleteDoc(doc(db, 'artifacts', appId, 'users', firebaseUser.uid, 'transactions', txId));
        } else {
          setTransactions((prev) => prev.filter((t) => t.id !== txId));
        }
        setConfirmDialog(null);
        showToast('Transaksi telah dihapus.', 'info');
      }
    });
  };

  const saveProduct = async (prodData, editingId = null) => {
    const cleanProd = {
      ...prodData,
      purchasePrice: Number(prodData.purchasePrice) || 0,
      sellingPrice: Number(prodData.sellingPrice) || 0,
      stock: Number(prodData.stock) || 0,
      minStock: Number(prodData.minStock) || 5
    };

    if (authMode === 'firebase' && firebaseUser) {
      const uid = firebaseUser.uid;
      if (editingId) {
        await updateDoc(doc(db, 'artifacts', appId, 'users', uid, 'products', editingId), cleanProd);
      } else {
        await addDoc(collection(db, 'artifacts', appId, 'users', uid, 'products'), cleanProd);
      }
    } else {
      if (editingId) {
        setProducts((prev) => prev.map((p) => (p.id === editingId ? { ...p, ...cleanProd } : p)));
      } else {
        setProducts((prev) => [{ ...cleanProd, id: `prod-${Date.now()}` }, ...prev]);
      }
    }
    showToast(editingId ? 'Produk inventaris diperbarui.' : 'Produk baru ditambahkan ke inventaris.');
  };

  const deleteProduct = (prodId) => {
    setConfirmDialog({
      title: 'Hapus Produk Inventaris?',
      message: 'Produk akan dihapus dari daftar stok Anda.',
      onConfirm: async () => {
        if (authMode === 'firebase' && firebaseUser) {
          await deleteDoc(doc(db, 'artifacts', appId, 'users', firebaseUser.uid, 'products', prodId));
        } else {
          setProducts((prev) => prev.filter((p) => p.id !== prodId));
        }
        setConfirmDialog(null);
        showToast('Produk dihapus dari inventaris.', 'info');
      }
    });
  };

  const recordInventorySale = async (product, quantity, paymentMethod, customerName) => {
    const qty = Number(quantity);
    if (qty <= 0 || qty > product.stock) {
      showToast('Jumlah penjualan melebihi stok tersedia!', 'error');
      return;
    }

    const totalRevenue = product.sellingPrice * qty;
    const totalCOGS = product.purchasePrice * qty;

    // 1. Deduct stock
    await saveProduct({ ...product, stock: product.stock - qty }, product.id);

    // 2. Record single Income transaction with embedded COGS (prevents double counting revenue!)
    await saveTransaction({
      type: 'income',
      title: `Penjualan Produk: ${product.name} (${qty}x)`,
      amount: totalRevenue,
      cogs: totalCOGS,
      date: getRelativeDate(0),
      category: 'Product Sales',
      paymentMethod,
      partyName: customerName || 'Pelanggan Retail',
      description: `SKU: ${product.sku} | HPP Otomatis: ${formatIDR(totalCOGS)}`,
      receiptRef: `SKU-${product.sku}-${Date.now().toString().slice(-4)}`
    });

    showToast(`Penjualan ${qty}x ${product.name} tercatat & stok otomatis berkurang!`);
  };

  const saveBusinessProfile = async (updatedProfile) => {
    setBusinessProfile(updatedProfile);
    if (authMode === 'firebase' && firebaseUser) {
      await setDoc(doc(db, 'artifacts', appId, 'users', firebaseUser.uid, 'settings', 'profile'), updatedProfile, { merge: true });
    }
    showToast('Profil bisnis & pengaturan saldo berhasil disimpan.');
  };

  // ==========================================================================
  // CORE FINANCIAL ENGINE (DYNAMIC REAL-TIME CALCULATIONS)
  // ==========================================================================
  const filteredTransactions = useMemo(() => {
    const now = new Date();
    const todayStr = now.toISOString().split('T')[0];

    return transactions.filter((tx) => {
      if (!tx.date) return true;
      if (dateFilter === 'all') return true;
      if (dateFilter === 'today') return tx.date === todayStr;

      const txDate = new Date(tx.date);
      if (dateFilter === 'week') {
        const weekAgo = new Date();
        weekAgo.setDate(now.getDate() - 7);
        return txDate >= weekAgo;
      }
      if (dateFilter === 'month') {
        const monthAgo = new Date();
        monthAgo.setDate(now.getDate() - 30);
        return txDate >= monthAgo;
      }
      if (dateFilter === 'year') {
        return txDate.getFullYear() === now.getFullYear();
      }
      if (dateFilter === 'custom') {
        return tx.date >= customStartDate && tx.date <= customEndDate;
      }
      return true;
    });
  }, [transactions, dateFilter, customStartDate, customEndDate]);

  const financialMetrics = useMemo(() => {
    const incomeTxs = filteredTransactions.filter((t) => t.type === 'income');
    const expenseTxs = filteredTransactions.filter((t) => t.type === 'expense');

    const totalRevenue = incomeTxs.reduce((sum, t) => sum + Number(t.amount || 0), 0);
    const totalExpenses = expenseTxs.reduce((sum, t) => sum + Number(t.amount || 0), 0);

    // COGS = Direct product costs recorded on sales + Raw Materials expenses
    const directSalesCOGS = incomeTxs.reduce((sum, t) => sum + Number(t.cogs || 0), 0);
    const rawMaterialsExpense = expenseTxs
      .filter((t) => t.category === 'Raw Materials')
      .reduce((sum, t) => sum + Number(t.amount || 0), 0);

    const totalCOGS = directSalesCOGS + rawMaterialsExpense;
    const operatingExpenses = Math.max(0, totalExpenses - rawMaterialsExpense);

    const grossProfit = totalRevenue - totalCOGS;
    const operatingProfit = grossProfit - operatingExpenses;
    const netProfit = totalRevenue - totalExpenses;

    // Safe division-by-zero handling
    const hasRevenue = totalRevenue > 0;
    const profitMargin = hasRevenue ? (netProfit / totalRevenue) * 100 : null;
    const isLoss = totalExpenses > totalRevenue;

    // Cash Flow Calculation (All-time for true cash balance + period inflows/outflows)
    const allInflows = transactions.filter((t) => t.type === 'income').reduce((s, t) => s + Number(t.amount || 0), 0);
    const allOutflows = transactions.filter((t) => t.type === 'expense').reduce((s, t) => s + Number(t.amount || 0), 0);
    const openingBalance = Number(businessProfile.openingBalance || 0);
    const closingCashBalance = openingBalance + allInflows - allOutflows;

    // Expense breakdown by category
    const expenseByCategoryMap = {};
    expenseTxs.forEach((t) => {
      const cat = t.category || 'Other Expenses';
      expenseByCategoryMap[cat] = (expenseByCategoryMap[cat] || 0) + Number(t.amount || 0);
    });
    const expenseDistribution = Object.entries(expenseByCategoryMap)
      .map(([name, value]) => ({
        name,
        value,
        percentage: totalExpenses > 0 ? ((value / totalExpenses) * 100).toFixed(1) : '0.0'
      }))
      .sort((a, b) => b.value - a.value);

    // Monthly Aggregation for Charts & MoM Comparison
    const monthlyMap = {};
    transactions.forEach((t) => {
      const monthKey = (t.date || '').slice(0, 7) || '2026-12';
      if (!monthlyMap[monthKey]) {
        monthlyMap[monthKey] = { month: monthKey, revenue: 0, expense: 0, profit: 0, cashFlow: 0 };
      }
      if (t.type === 'income') {
        monthlyMap[monthKey].revenue += Number(t.amount || 0);
      } else {
        monthlyMap[monthKey].expense += Number(t.amount || 0);
      }
      monthlyMap[monthKey].profit = monthlyMap[monthKey].revenue - monthlyMap[monthKey].expense;
      monthlyMap[monthKey].cashFlow = monthlyMap[monthKey].revenue - monthlyMap[monthKey].expense;
    });

    const monthlySeries = Object.values(monthlyMap)
      .sort((a, b) => a.month.localeCompare(b.month))
      .map((item) => ({
        ...item,
        label: new Date(`${item.month}-01`).toLocaleDateString('id-ID', { month: 'short', year: '2-digit' }),
        margin: item.revenue > 0 ? Number(((item.profit / item.revenue) * 100).toFixed(1)) : 0
      }));

    const currentMonthData = monthlySeries[monthlySeries.length - 1] || { revenue: 0, expense: 0, profit: 0 };
    const prevMonthData = monthlySeries[monthlySeries.length - 2] || { revenue: 0, expense: 0, profit: 0 };

    const revenueGrowth = prevMonthData.revenue > 0
      ? ((currentMonthData.revenue - prevMonthData.revenue) / prevMonthData.revenue) * 100
      : null;

    const profitGrowth = prevMonthData.profit !== 0
      ? ((currentMonthData.profit - prevMonthData.profit) / Math.abs(prevMonthData.profit)) * 100
      : null;

    // Inventory Metrics
    const totalInventoryCostValue = products.reduce((sum, p) => sum + p.purchasePrice * p.stock, 0);
    const totalInventoryRetailValue = products.reduce((sum, p) => sum + p.sellingPrice * p.stock, 0);
    const lowStockProducts = products.filter((p) => p.stock <= p.minStock);

    return {
      totalRevenue,
      totalExpenses,
      totalCOGS,
      grossProfit,
      operatingExpenses,
      operatingProfit,
      netProfit,
      profitMargin,
      hasRevenue,
      isLoss,
      openingBalance,
      periodInflows: totalRevenue,
      periodOutflows: totalExpenses,
      closingCashBalance,
      expenseDistribution,
      monthlySeries,
      currentMonthData,
      prevMonthData,
      revenueGrowth,
      profitGrowth,
      totalInventoryCostValue,
      totalInventoryRetailValue,
      lowStockProducts,
      txCount: filteredTransactions.length
    };
  }, [filteredTransactions, transactions, businessProfile.openingBalance, products]);

  // ==========================================================================
  // AUTHENTICATION SCREEN (LOGIN / REGISTER / RESET / INSTANT DEMO UMKM)
  // ==========================================================================
  if (authMode === 'loading') {
    return (
      <div className="min-h-screen bg-[#080F20] flex flex-col items-center justify-center text-white">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-[#3478F6] to-[#28DDF5] animate-spin flex items-center justify-center shadow-[0_0_40px_rgba(40,221,245,0.5)]">
          <div className="w-10 h-10 bg-[#080F20] rounded-xl" />
        </div>
        <p className="mt-4 text-sm tracking-widest uppercase text-[#28DDF5] font-semibold">Initializing FINTRACK AI 3D Engine...</p>
      </div>
    );
  }

  if (authMode === 'auth') {
    return (
      <div className="min-h-screen bg-[#080F20] text-white relative overflow-hidden flex items-center justify-center p-4 font-sans">
        <Futuristic3DBackground darkMode={true} />

        {/* Top-Right Language Switcher on Auth Screen */}
        <div className="fixed top-4 right-4 z-30 flex items-center gap-1.5 p-1 rounded-xl bg-[#101C35]/90 border border-[#28DDF5]/30 backdrop-blur-xl">
          <Globe className="w-4 h-4 text-[#28DDF5] ml-2" />
          <button
            type="button"
            onClick={() => toggleLanguage('id')}
            className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              lang === 'id' ? 'bg-gradient-to-r from-[#3478F6] to-[#28DDF5] text-white' : 'text-[#AAB5C8] hover:text-white'
            }`}
          >
            ID
          </button>
          <button
            type="button"
            onClick={() => toggleLanguage('en')}
            className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              lang === 'en' ? 'bg-gradient-to-r from-[#3478F6] to-[#28DDF5] text-white' : 'text-[#AAB5C8] hover:text-white'
            }`}
          >
            EN
          </button>
        </div>

        <div className="relative z-10 w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left Hero Column */}
          <div className="lg:col-span-6 space-y-6 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#101C35]/90 border border-[#28DDF5]/40 text-[#28DDF5] text-xs font-semibold tracking-wider uppercase shadow-[0_0_20px_rgba(40,221,245,0.2)]">
              <Sparkles className="w-3.5 h-3.5" /> {t('badgeHero')}
            </div>
            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight leading-tight">
              FINTRACK <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#3478F6] via-[#28DDF5] to-[#28D99B]">AI</span>
            </h1>
            <p className="text-[#AAB5C8] text-base sm:text-lg leading-relaxed">
              {t('heroDesc')}
            </p>

            <div className="grid grid-cols-2 gap-3 pt-2 text-left">
              <div className="p-3.5 rounded-xl bg-[#101C35]/70 border border-[#3478F6]/30 backdrop-blur-md">
                <div className="text-[#28DDF5] font-bold text-sm flex items-center gap-1.5">
                  <Calculator className="w-4 h-4" /> {t('feat1Title')}
                </div>
                <p className="text-xs text-[#AAB5C8] mt-1">{t('feat1Desc')}</p>
              </div>
              <div className="p-3.5 rounded-xl bg-[#101C35]/70 border border-[#28D99B]/30 backdrop-blur-md">
                <div className="text-[#28D99B] font-bold text-sm flex items-center gap-1.5">
                  <Bot className="w-4 h-4" /> {t('feat2Title')}
                </div>
                <p className="text-xs text-[#AAB5C8] mt-1">{t('feat2Desc')}</p>
              </div>
            </div>

            {/* Instant Demo UMKM Button */}
            <div className="pt-2">
              <button
                onClick={activateDemoMode}
                className="w-full sm:w-auto px-6 py-4 rounded-2xl bg-gradient-to-r from-[#28D99B] to-[#28DDF5] text-[#080F20] font-extrabold text-sm sm:text-base shadow-[0_0_30px_rgba(40,221,245,0.4)] hover:scale-[1.02] active:scale-[0.99] transition-all flex items-center justify-center gap-2.5 cursor-pointer"
              >
                <Sparkles className="w-5 h-5" />
                {t('demoBtn')}
              </button>
              <p className="text-xs text-[#AAB5C8] mt-2">
                {t('demoHint')}
              </p>
            </div>
          </div>

          {/* Right Auth Form Card */}
          <div className="lg:col-span-6">
            <div className="rounded-3xl bg-[#101C35]/80 backdrop-blur-2xl border border-[#28DDF5]/30 p-6 sm:p-8 shadow-[0_20px_60px_rgba(0,0,0,0.65)]">
              <div className="flex gap-2 p-1 rounded-xl bg-[#080F20]/80 border border-white/10 mb-6">
                {[
                  { id: 'login', label: t('tabLogin') },
                  { id: 'register', label: t('tabRegister') },
                  { id: 'reset', label: t('tabReset') }
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setAuthFormMode(tab.id);
                      setAuthError('');
                      setAuthSuccess('');
                    }}
                    className={`flex-1 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-all cursor-pointer ${
                      authFormMode === tab.id
                        ? 'bg-gradient-to-r from-[#3478F6] to-[#28DDF5] text-white shadow-md'
                        : 'text-[#AAB5C8] hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {authError && (
                <div className="mb-4 p-3 rounded-xl bg-[#FF647C]/15 border border-[#FF647C]/40 text-[#FF647C] text-xs flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{authError}</span>
                </div>
              )}

              {authSuccess && (
                <div className="mb-4 p-3 rounded-xl bg-[#28D99B]/15 border border-[#28D99B]/40 text-[#28D99B] text-xs flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{authSuccess}</span>
                </div>
              )}

              {/* Google OAuth Login Button */}
              {authFormMode !== 'reset' && (
                <div className="mb-5">
                  <button
                    type="button"
                    onClick={handleGoogleSignIn}
                    disabled={googleLoading || authLoading}
                    className="w-full py-3.5 px-4 rounded-xl bg-white hover:bg-slate-100 text-slate-900 font-bold text-sm shadow-[0_0_25px_rgba(255,255,255,0.18)] hover:scale-[1.01] active:scale-[0.99] transition-all flex items-center justify-center gap-3 cursor-pointer disabled:opacity-60"
                  >
                    <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                      <path
                        fill="#4285F4"
                        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 24c3.3 0 6.08-1.09 8.1-2.96l-3.88-3.05c-1.1.74-2.51 1.18-4.22 1.18-3.24 0-5.99-2.19-6.97-5.13H1.01v3.14C3.05 21.2 7.24 24 12 24Z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.03 14.04c-.25-.74-.39-1.54-.39-2.36 0-.82.14-1.62.39-2.36V6.18H1.01C.37 7.45 0 8.88 0 10.38s.37 2.93 1.01 4.2l4.02-3.14Z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 4.75c1.79 0 3.41.62 4.68 1.82l3.51-3.51C18.07 1.19 15.3 0 12 0 7.24 0 3.05 2.8 1.01 6.82l4.02 3.14c.98-2.94 3.73-5.21 6.97-5.21Z"
                      />
                    </svg>
                    <span>{googleLoading ? t('googleConnecting') : t('googleBtn')}</span>
                  </button>

                  <div className="relative flex items-center justify-center my-5">
                    <div className="border-t border-white/10 w-full" />
                    <span className="px-3 text-[11px] uppercase tracking-wider text-[#AAB5C8] bg-[#101C35] whitespace-nowrap">
                      {t('orDivider')}
                    </span>
                    <div className="border-t border-white/10 w-full" />
                  </div>
                </div>
              )}

              <form onSubmit={handleAuthSubmit} className="space-y-4">
                {authFormMode === 'register' && (
                  <>
                    <div>
                      <label className="block text-xs font-medium text-[#AAB5C8] mb-1">{t('ownerLabel')}</label>
                      <input
                        type="text"
                        required
                        value={authName}
                        onChange={(e) => setAuthName(e.target.value)}
                        placeholder="Contoh: Budi Santoso"
                        className="w-full px-4 py-3 rounded-xl bg-[#080F20]/90 border border-white/10 focus:border-[#28DDF5] outline-none text-sm text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#AAB5C8] mb-1">{t('bizNameLabel')}</label>
                      <input
                        type="text"
                        required
                        value={authBusinessName}
                        onChange={(e) => setAuthBusinessName(e.target.value)}
                        placeholder="Contoh: Kopi Kenangan Nusantara"
                        className="w-full px-4 py-3 rounded-xl bg-[#080F20]/90 border border-white/10 focus:border-[#28DDF5] outline-none text-sm text-white"
                      />
                    </div>
                  </>
                )}

                <div>
                  <label className="block text-xs font-medium text-[#AAB5C8] mb-1">{t('emailLabel')}</label>
                  <input
                    type="email"
                    required
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    placeholder="owner@umkmanda.id"
                    className="w-full px-4 py-3 rounded-xl bg-[#080F20]/90 border border-white/10 focus:border-[#28DDF5] outline-none text-sm text-white"
                  />
                </div>

                {authFormMode !== 'reset' && (
                  <div>
                    <label className="block text-xs font-medium text-[#AAB5C8] mb-1">{t('passLabel')}</label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={authPassword}
                      onChange={(e) => setAuthPassword(e.target.value)}
                      placeholder={t('passPlaceholder')}
                      className="w-full px-4 py-3 rounded-xl bg-[#080F20]/90 border border-white/10 focus:border-[#28DDF5] outline-none text-sm text-white"
                    />
                  </div>
                )}

                <button
                  type="submit"
                  disabled={authLoading}
                  className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#3478F6] to-[#28DDF5] hover:opacity-95 text-white font-bold text-sm shadow-[0_0_25px_rgba(52,120,246,0.45)] transition-all cursor-pointer disabled:opacity-50"
                >
                  {authLoading
                    ? t('processing')
                    : authFormMode === 'login'
                    ? t('btnLogin')
                    : authFormMode === 'register'
                    ? t('btnRegister')
                    : t('btnReset')}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================================================
  // NAVIGATION MENU ITEMS (11 REQUIRED MODULES)
  // ==========================================================================
  const navItems = [
    { id: 'dashboard', label: t('nav_dashboard'), icon: LayoutDashboard },
    { id: 'income', label: t('nav_income'), icon: TrendingUp },
    { id: 'expenses', label: t('nav_expenses'), icon: TrendingDown },
    { id: 'transactions', label: t('nav_transactions'), icon: ArrowLeftRight },
    { id: 'pnl', label: t('nav_pnl'), icon: Calculator },
    { id: 'cashflow', label: t('nav_cashflow'), icon: Wallet },
    { id: 'analytics', label: t('nav_analytics'), icon: BarChart3 },
    { id: 'inventory', label: t('nav_inventory'), icon: Package, badge: financialMetrics.lowStockProducts.length || null },
    { id: 'ai', label: t('nav_ai'), icon: Bot, highlight: true },
    { id: 'reports', label: t('nav_reports'), icon: FileText },
    { id: 'settings', label: t('nav_settings'), icon: Settings }
  ];

  // ==========================================================================
  // MAIN AUTHENTICATED / DEMO APPLICATION SHELL
  // ==========================================================================
  return (
    <div
      className={`min-h-screen transition-colors duration-300 font-sans relative overflow-x-hidden ${
        darkMode ? 'bg-[#080F20] text-white' : 'bg-slate-100 text-slate-900'
      }`}
    >
      {/* Immersive 3D Background */}
      <Futuristic3DBackground darkMode={darkMode} />

      {/* Toast Notification Banner */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 max-w-sm animate-bounce">
          <div
            className={`px-4 py-3 rounded-2xl border backdrop-blur-xl shadow-2xl flex items-center gap-3 text-sm font-medium ${
              toast.type === 'error'
                ? 'bg-[#FF647C]/90 border-[#FF647C] text-white'
                : 'bg-[#101C35]/95 border-[#28DDF5]/60 text-white'
            }`}
          >
            <Sparkles className="w-4 h-4 text-[#28DDF5] shrink-0" />
            <span>{toast.message}</span>
          </div>
        </div>
      )}

      {/* Custom Confirmation Dialog (Never uses window.confirm) */}
      {confirmDialog && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className={`max-w-md w-full rounded-2xl border p-6 shadow-2xl ${darkMode ? 'bg-[#101C35] border-[#FF647C]/40 text-white' : 'bg-white border-slate-200 text-slate-900'}`}>
            <div className="flex items-center gap-3 text-[#FF647C] mb-3">
              <AlertTriangle className="w-6 h-6" />
              <h3 className="text-lg font-bold">{confirmDialog.title}</h3>
            </div>
            <p className={`text-sm mb-6 ${darkMode ? 'text-[#AAB5C8]' : 'text-slate-600'}`}>{confirmDialog.message}</p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setConfirmDialog(null)}
                className={`px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer ${darkMode ? 'bg-white/10 hover:bg-white/20 text-white' : 'bg-slate-200 hover:bg-slate-300 text-slate-800'}`}
              >
                {t('cancelBtn')}
              </button>
              <button
                onClick={confirmDialog.onConfirm}
                className="px-4 py-2 rounded-xl text-sm font-semibold bg-[#FF647C] hover:bg-[#ff4b66] text-white shadow-lg cursor-pointer"
              >
                {t('confirmDeleteBtn')}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="relative z-10 flex min-h-screen">
        {/* Desktop Sidebar */}
        <aside
          className={`hidden lg:flex lg:w-68 xl:w-72 flex-col fixed inset-y-0 left-0 z-30 border-r backdrop-blur-2xl transition-colors ${
            darkMode ? 'bg-[#080F20]/85 border-white/10' : 'bg-white/90 border-slate-200'
          }`}
        >
          {/* Brand Logo */}
          <div className="p-6 flex items-center gap-3 border-b border-white/10">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#3478F6] to-[#28DDF5] flex items-center justify-center shadow-[0_0_20px_rgba(40,221,245,0.45)]">
              <Layers className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="font-extrabold text-lg tracking-tight">
                FINTRACK <span className="text-[#28DDF5]">AI</span>
              </span>
              <p className={`text-[11px] font-medium ${darkMode ? 'text-[#AAB5C8]' : 'text-slate-500'}`}>
                3D Financial OS • UMKM
              </p>
            </div>
          </div>

          {/* Business Pill */}
          <div className="px-4 pt-4">
            <div className={`p-3 rounded-xl border ${darkMode ? 'bg-[#101C35]/80 border-[#3478F6]/30' : 'bg-blue-50/80 border-blue-200'}`}>
              <div className="flex items-center justify-between">
                <span className="text-[10px] uppercase tracking-wider font-bold text-[#28DDF5]">
                  {authMode === 'demo' ? 'DEMO UMKM WORKSPACE' : 'CLOUD SYNCED'}
                </span>
                <span className="w-2 h-2 rounded-full bg-[#28D99B] animate-pulse" />
              </div>
              <p className="text-xs font-bold truncate mt-1">{businessProfile.businessName}</p>
              <p className={`text-[11px] truncate ${darkMode ? 'text-[#AAB5C8]' : 'text-slate-500'}`}>{businessProfile.category}</p>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                    isActive
                      ? 'bg-gradient-to-r from-[#3478F6] to-[#28DDF5]/90 text-white shadow-[0_4px_20px_rgba(52,120,246,0.4)]'
                      : item.highlight
                      ? darkMode
                        ? 'text-[#28DDF5] hover:bg-[#28DDF5]/10 border border-[#28DDF5]/20'
                        : 'text-blue-600 hover:bg-blue-50 border border-blue-200'
                      : darkMode
                      ? 'text-[#AAB5C8] hover:text-white hover:bg-white/5'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/70'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </span>
                  {item.badge ? (
                    <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-[#FF647C] text-white">
                      {item.badge}
                    </span>
                  ) : isActive ? (
                    <ChevronRight className="w-4 h-4 opacity-80" />
                  ) : null}
                </button>
              );
            })}
          </nav>

          {/* Bottom Theme & Logout Controls */}
          <div className="p-4 border-t border-white/10 space-y-2">
            <button
              onClick={() => setDarkMode(!darkMode)}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                darkMode ? 'bg-[#101C35]/70 border-white/10 text-[#AAB5C8] hover:text-white' : 'bg-slate-100 border-slate-200 text-slate-700'
              }`}
            >
              <span className="flex items-center gap-2">
                {darkMode ? <Moon className="w-4 h-4 text-[#28DDF5]" /> : <Sun className="w-4 h-4 text-amber-500" />}
                {darkMode ? t('darkModeLabel') : t('lightModeLabel')}
              </span>
              <span className="text-[10px] uppercase px-2 py-0.5 rounded bg-white/10">{t('switchLabel')}</span>
            </button>

            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-[#FF647C] hover:bg-[#FF647C]/10 transition-all cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>{t('logoutBtn')}</span>
            </button>
          </div>
        </aside>

        {/* Mobile Drawer Navigation */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div className="fixed inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setMobileMenuOpen(false)} />
            <div className={`relative w-72 max-w-[85vw] h-full flex flex-col z-10 p-4 overflow-y-auto ${darkMode ? 'bg-[#080F20] border-r border-white/10' : 'bg-white'}`}>
              <div className="flex items-center justify-between pb-4 border-b border-white/10">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#3478F6] to-[#28DDF5] flex items-center justify-center">
                    <Layers className="w-5 h-5 text-white" />
                  </div>
                  <span className="font-extrabold text-base">FINTRACK <span className="text-[#28DDF5]">AI</span></span>
                </div>
                <button onClick={() => setMobileMenuOpen(false)} className="p-2 rounded-lg hover:bg-white/10">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <nav className="flex-1 py-4 space-y-1">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        setActiveTab(item.id);
                        setMobileMenuOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-sm font-semibold ${
                        isActive
                          ? 'bg-gradient-to-r from-[#3478F6] to-[#28DDF5] text-white'
                          : darkMode
                          ? 'text-[#AAB5C8] hover:bg-white/5'
                          : 'text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <span className="flex items-center gap-3">
                        <Icon className="w-4 h-4" />
                        {item.label}
                      </span>
                      {item.badge && (
                        <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-[#FF647C] text-white">{item.badge}</span>
                      )}
                    </button>
                  );
                })}
              </nav>

              <div className="pt-3 border-t border-white/10 space-y-2">
                <div className="flex items-center justify-between px-3.5 py-2 rounded-xl bg-white/5 text-xs font-semibold">
                  <span className="flex items-center gap-2"><Globe className="w-4 h-4 text-[#28DDF5]" /> {t('setLangLabel')}</span>
                  <div className="flex gap-1">
                    <button onClick={() => toggleLanguage('id')} className={`px-2 py-1 rounded ${lang === 'id' ? 'bg-[#3478F6] text-white' : 'text-[#AAB5C8]'}`}>ID</button>
                    <button onClick={() => toggleLanguage('en')} className={`px-2 py-1 rounded ${lang === 'en' ? 'bg-[#3478F6] text-white' : 'text-[#AAB5C8]'}`}>EN</button>
                  </div>
                </div>
                <button
                  onClick={() => setDarkMode(!darkMode)}
                  className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold bg-white/5"
                >
                  <span>{darkMode ? t('darkModeLabel') : t('lightModeLabel')}</span>
                  {darkMode ? <Moon className="w-4 h-4 text-[#28DDF5]" /> : <Sun className="w-4 h-4 text-amber-500" />}
                </button>
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-[#FF647C]"
                >
                  <LogOut className="w-4 h-4" /> {t('logoutBtn')}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Main Content Area */}
        <div className="flex-1 lg:pl-68 xl:pl-72 flex flex-col min-w-0">
          {/* Top Header Bar */}
          <header
            className={`sticky top-0 z-20 backdrop-blur-xl border-b px-4 sm:px-8 py-3.5 flex flex-wrap items-center justify-between gap-3 ${
              darkMode ? 'bg-[#080F20]/75 border-white/10' : 'bg-white/80 border-slate-200'
            }`}
          >
            <div className="flex items-center gap-3">
              <button
                onClick={() => setMobileMenuOpen(true)}
                className="lg:hidden p-2.5 rounded-xl bg-[#3478F6]/15 text-[#28DDF5] border border-[#28DDF5]/30"
                aria-label="Open Navigation"
              >
                <Menu className="w-5 h-5" />
              </button>
              <div>
                <h1 className="text-lg sm:text-xl font-extrabold tracking-tight flex items-center gap-2">
                  {navItems.find((n) => n.id === activeTab)?.label}
                  {financialMetrics.isLoss && (
                    <span className="px-2.5 py-0.5 text-[10px] font-bold uppercase rounded-full bg-[#FF647C]/20 text-[#FF647C] border border-[#FF647C]/40">
                      {t('lossAlertBadge')}
                    </span>
                  )}
                </h1>
                <p className={`text-xs hidden sm:block ${darkMode ? 'text-[#AAB5C8]' : 'text-slate-500'}`}>
                  {businessProfile.businessName} • {t('currencyLabel')}
                </p>
              </div>
            </div>

            {/* Global Period Filter & Quick Actions */}
            <div className="flex flex-wrap items-center gap-2">
              <div className={`flex items-center p-1 rounded-xl border text-xs ${darkMode ? 'bg-[#101C35]/90 border-white/10' : 'bg-slate-100 border-slate-200'}`}>
                {[
                  { id: 'today', label: t('filter_today') },
                  { id: 'week', label: t('filter_week') },
                  { id: 'month', label: t('filter_month') },
                  { id: 'year', label: t('filter_year') },
                  { id: 'all', label: t('filter_all') },
                  { id: 'custom', label: t('filter_custom') }
                ].map((f) => (
                  <button
                    key={f.id}
                    onClick={() => setDateFilter(f.id)}
                    className={`px-2.5 py-1.5 rounded-lg font-semibold transition-all cursor-pointer ${
                      dateFilter === f.id
                        ? 'bg-[#3478F6] text-white shadow-sm'
                        : darkMode
                        ? 'text-[#AAB5C8] hover:text-white'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              {dateFilter === 'custom' && (
                <div className="flex items-center gap-1.5 text-xs">
                  <input
                    type="date"
                    value={customStartDate}
                    onChange={(e) => setCustomStartDate(e.target.value)}
                    className={`px-2.5 py-1.5 rounded-lg border outline-none ${darkMode ? 'bg-[#101C35] border-white/15 text-white' : 'bg-white border-slate-300'}`}
                  />
                  <span>-</span>
                  <input
                    type="date"
                    value={customEndDate}
                    onChange={(e) => setCustomEndDate(e.target.value)}
                    className={`px-2.5 py-1.5 rounded-lg border outline-none ${darkMode ? 'bg-[#101C35] border-white/15 text-white' : 'bg-white border-slate-300'}`}
                  />
                </div>
              )}

              <button
                onClick={() => setActiveTab('ai')}
                className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#3478F6] to-[#28DDF5] text-white text-xs font-bold shadow-[0_0_20px_rgba(40,221,245,0.35)] hover:opacity-95 cursor-pointer"
              >
                <Bot className="w-4 h-4" /> {t('askAiBtn')}
              </button>

              {/* Language Switcher Pill (ID / EN) */}
              <div className={`flex items-center p-1 rounded-xl border text-xs ${darkMode ? 'bg-[#101C35]/90 border-white/10' : 'bg-slate-100 border-slate-200'}`} title={t('setLangLabel')}>
                <Globe className="w-3.5 h-3.5 text-[#28DDF5] mx-1.5" />
                <button
                  type="button"
                  onClick={() => toggleLanguage('id')}
                  className={`px-2 py-1 rounded-lg font-bold transition-all cursor-pointer ${
                    lang === 'id'
                      ? 'bg-gradient-to-r from-[#3478F6] to-[#28DDF5] text-white shadow-sm'
                      : darkMode ? 'text-[#AAB5C8] hover:text-white' : 'text-slate-600'
                  }`}
                >
                  ID
                </button>
                <button
                  type="button"
                  onClick={() => toggleLanguage('en')}
                  className={`px-2 py-1 rounded-lg font-bold transition-all cursor-pointer ${
                    lang === 'en'
                      ? 'bg-gradient-to-r from-[#3478F6] to-[#28DDF5] text-white shadow-sm'
                      : darkMode ? 'text-[#AAB5C8] hover:text-white' : 'text-slate-600'
                  }`}
                >
                  EN
                </button>
              </div>
            </div>
          </header>

          {/* Dynamic Module Viewport */}
          <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1600px] w-full mx-auto space-y-6">
            {activeTab === 'dashboard' && (
              <DashboardModule
                metrics={financialMetrics}
                transactions={filteredTransactions}
                darkMode={darkMode}
                onNavigate={setActiveTab}
                t={t}
              />
            )}

            {activeTab === 'income' && (
              <TransactionCrudModule
                mode="income"
                transactions={filteredTransactions.filter((t) => t.type === 'income')}
                onSave={saveTransaction}
                onDelete={deleteTransaction}
                darkMode={darkMode}
                t={t}
              />
            )}

            {activeTab === 'expenses' && (
              <TransactionCrudModule
                mode="expense"
                transactions={filteredTransactions.filter((t) => t.type === 'expense')}
                onSave={saveTransaction}
                onDelete={deleteTransaction}
                darkMode={darkMode}
                expenseDistribution={financialMetrics.expenseDistribution}
                t={t}
              />
            )}

            {activeTab === 'transactions' && (
              <AllTransactionsModule
                transactions={filteredTransactions}
                onSave={saveTransaction}
                onDelete={deleteTransaction}
                darkMode={darkMode}
                t={t}
              />
            )}

            {activeTab === 'pnl' && (
              <ProfitAndLossModule
                metrics={financialMetrics}
                businessProfile={businessProfile}
                dateFilter={dateFilter}
                darkMode={darkMode}
                showToast={showToast}
                t={t}
              />
            )}

            {activeTab === 'cashflow' && (
              <CashFlowModule
                metrics={financialMetrics}
                transactions={filteredTransactions}
                onUpdateOpeningBalance={(val) =>
                  saveBusinessProfile({ ...businessProfile, openingBalance: Number(val) || 0 })
                }
                darkMode={darkMode}
                t={t}
              />
            )}

            {activeTab === 'analytics' && (
              <AnalyticsModule
                metrics={financialMetrics}
                darkMode={darkMode}
                t={t}
              />
            )}

            {activeTab === 'inventory' && (
              <InventoryModule
                products={products}
                metrics={financialMetrics}
                onSaveProduct={saveProduct}
                onDeleteProduct={deleteProduct}
                onRecordSale={recordInventorySale}
                darkMode={darkMode}
                t={t}
              />
            )}

            {activeTab === 'ai' && (
              <AIAssistantModule
                metrics={financialMetrics}
                businessProfile={businessProfile}
                transactions={filteredTransactions}
                products={products}
                darkMode={darkMode}
                lang={lang}
                t={t}
              />
            )}

            {activeTab === 'reports' && (
              <ReportsModule
                metrics={financialMetrics}
                transactions={transactions}
                businessProfile={businessProfile}
                darkMode={darkMode}
                showToast={showToast}
                t={t}
              />
            )}

            {activeTab === 'settings' && (
              <SettingsModule
                businessProfile={businessProfile}
                onSaveProfile={saveBusinessProfile}
                darkMode={darkMode}
                setDarkMode={setDarkMode}
                authMode={authMode}
                firebaseUser={firebaseUser}
                onLoadDemo={activateDemoMode}
                onLogout={handleLogout}
                lang={lang}
                toggleLanguage={toggleLanguage}
                t={t}
              />
            )}
          </main>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// MODULE 1: 3D FINANCIAL OVERVIEW DASHBOARD
// ============================================================================
function DashboardModule({ metrics, transactions, darkMode, onNavigate, t }) {
  const kpiCards = [
    {
      title: t('kpiRevTitle'),
      value: metrics.totalRevenue,
      isCurrency: true,
      glow: 'cyan',
      icon: TrendingUp,
      iconBg: 'from-[#3478F6] to-[#28DDF5]',
      trend: metrics.revenueGrowth !== null ? `${metrics.revenueGrowth >= 0 ? '+' : ''}${metrics.revenueGrowth.toFixed(1)}% ${t('vsLastMonth')}` : t('activePeriodData'),
      trendPositive: metrics.revenueGrowth === null || metrics.revenueGrowth >= 0
    },
    {
      title: t('kpiExpTitle'),
      value: metrics.totalExpenses,
      isCurrency: true,
      glow: 'coral',
      icon: TrendingDown,
      iconBg: 'from-[#FF647C] to-rose-500',
      trend: `${metrics.expenseDistribution.length} ${t('activeCategories')}`,
      trendPositive: false
    },
    {
      title: t('kpiNetTitle'),
      value: metrics.netProfit,
      isCurrency: true,
      glow: metrics.isLoss ? 'coral' : 'emerald',
      icon: DollarSign,
      iconBg: metrics.isLoss ? 'from-[#FF647C] to-orange-500' : 'from-[#28D99B] to-teal-400',
      trend: metrics.isLoss ? t('lossWarningShort') : t('positiveSurplus'),
      trendPositive: !metrics.isLoss
    },
    {
      title: t('kpiMarginTitle'),
      value: metrics.profitMargin ?? 0,
      isCurrency: false,
      suffix: '%',
      noData: !metrics.hasRevenue,
      glow: 'blue',
      icon: Activity,
      iconBg: 'from-indigo-500 to-[#3478F6]',
      trend: metrics.hasRevenue ? `Gross Profit: ${formatIDR(metrics.grossProfit, true)}` : t('noRevenueYet'),
      trendPositive: (metrics.profitMargin ?? 0) >= 15
    }
  ];

  return (
    <div className="space-y-6">
      {/* 4 Floating 3D Glassmorphism KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {kpiCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <Tilt3DCard key={idx} glowColor={card.glow} darkMode={darkMode}>
              <div className="flex items-start justify-between">
                <div>
                  <p className={`text-xs font-semibold uppercase tracking-wider ${darkMode ? 'text-[#AAB5C8]' : 'text-slate-500'}`}>
                    {card.title}
                  </p>
                  <div className="text-2xl sm:text-2xl font-extrabold mt-2 tracking-tight">
                    {card.noData ? (
                      <span className="text-base text-[#AAB5C8]">N/A (Rp 0 Rev)</span>
                    ) : (
                      <AnimatedNumber value={card.value} isCurrency={card.isCurrency} suffix={card.suffix} />
                    )}
                  </div>
                </div>
                <div className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${card.iconBg} flex items-center justify-center shadow-lg shrink-0`}>
                  <Icon className="w-5 h-5 text-white" />
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-xs">
                <span className={`font-semibold flex items-center gap-1 ${card.trendPositive ? 'text-[#28D99B]' : 'text-[#FF647C]'}`}>
                  {card.trendPositive ? <ArrowUpRight className="w-3.5 h-3.5" /> : <ArrowDownRight className="w-3.5 h-3.5" />}
                  {card.trend}
                </span>
              </div>
            </Tilt3DCard>
          );
        })}
      </div>

      {/* Quick Action Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <button
          onClick={() => onNavigate('income')}
          className="p-3.5 rounded-2xl bg-gradient-to-r from-[#28D99B]/20 to-[#28DDF5]/10 border border-[#28D99B]/40 hover:border-[#28D99B] flex items-center justify-center gap-2 text-xs sm:text-sm font-bold text-[#28D99B] transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" /> {t('quickAddIncome')}
        </button>
        <button
          onClick={() => onNavigate('expenses')}
          className="p-3.5 rounded-2xl bg-gradient-to-r from-[#FF647C]/20 to-rose-500/10 border border-[#FF647C]/40 hover:border-[#FF647C] flex items-center justify-center gap-2 text-xs sm:text-sm font-bold text-[#FF647C] transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" /> {t('quickAddExpense')}
        </button>
        <button
          onClick={() => onNavigate('pnl')}
          className="p-3.5 rounded-2xl bg-[#3478F6]/15 border border-[#3478F6]/40 hover:border-[#3478F6] flex items-center justify-center gap-2 text-xs sm:text-sm font-bold text-[#28DDF5] transition-all cursor-pointer"
        >
          <Calculator className="w-4 h-4" /> {t('quickPnL')}
        </button>
        <button
          onClick={() => onNavigate('ai')}
          className="p-3.5 rounded-2xl bg-gradient-to-r from-[#3478F6] to-[#28DDF5] text-white flex items-center justify-center gap-2 text-xs sm:text-sm font-bold shadow-[0_0_20px_rgba(40,221,245,0.3)] hover:opacity-95 transition-all cursor-pointer"
        >
          <Bot className="w-4 h-4" /> {t('quickAI')}
        </button>
      </div>

      {/* Charts Row 1: Revenue vs Expense + Expense Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Tilt3DCard glowColor="blue" darkMode={darkMode} className="lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <h3 className="text-base font-bold">{t('chartRevExpTitle')}</h3>
              <p className={`text-xs ${darkMode ? 'text-[#AAB5C8]' : 'text-slate-500'}`}>{t('chartRevExpSub')}</p>
            </div>
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#28DDF5]/15 text-[#28DDF5] border border-[#28DDF5]/30">
              {t('cashBalanceBadge')}: {formatIDR(metrics.closingCashBalance, true)}
            </span>
          </div>

          <div className="h-72 w-full">
            {metrics.monthlySeries.length === 0 ? (
              <div className="h-full flex items-center justify-center text-sm text-[#AAB5C8]">
                {t('noMonthlyData')}
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={metrics.monthlySeries}>
                  <defs>
                    <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#28DDF5" stopOpacity={0.95} />
                      <stop offset="100%" stopColor="#3478F6" stopOpacity={0.75} />
                    </linearGradient>
                    <linearGradient id="expGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#FF647C" stopOpacity={0.95} />
                      <stop offset="100%" stopColor="#be123c" stopOpacity={0.75} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke={darkMode ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)'} />
                  <XAxis dataKey="label" stroke={darkMode ? '#AAB5C8' : '#64748b'} fontSize={12} />
                  <YAxis stroke={darkMode ? '#AAB5C8' : '#64748b'} fontSize={11} tickFormatter={(v) => formatIDR(v, true)} />
                  <Tooltip
                    formatter={(value) => formatIDR(value)}
                    contentStyle={{
                      backgroundColor: darkMode ? '#101C35' : '#ffffff',
                      borderColor: '#28DDF5',
                      borderRadius: '12px',
                      color: darkMode ? '#fff' : '#0f172a'
                    }}
                  />
                  <Legend />
                  <Bar dataKey="revenue" name="Pendapatan (Revenue)" fill="url(#revGrad)" radius={[8, 8, 0, 0]} />
                  <Bar dataKey="expense" name="Pengeluaran (Expense)" fill="url(#expGrad)" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </Tilt3DCard>

        <Tilt3DCard glowColor="cyan" darkMode={darkMode} className="lg:col-span-4">
          <h3 className="text-base font-bold mb-1">{t('chartExpDistTitle')}</h3>
          <p className={`text-xs mb-3 ${darkMode ? 'text-[#AAB5C8]' : 'text-slate-500'}`}>{t('chartExpDistSub')}</p>

          <div className="h-52 w-full">
            {metrics.expenseDistribution.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-[#AAB5C8]">
                {t('noExpensePeriod')}
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={metrics.expenseDistribution}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={48}
                    outerRadius={78}
                    paddingAngle={4}
                  >
                    {metrics.expenseDistribution.map((_, idx) => (
                      <Cell key={idx} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(val) => formatIDR(val)}
                    contentStyle={{
                      backgroundColor: darkMode ? '#101C35' : '#fff',
                      borderColor: '#28DDF5',
                      borderRadius: '12px'
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>

          <div className="space-y-2 mt-2 max-h-28 overflow-y-auto pr-1">
            {metrics.expenseDistribution.slice(0, 4).map((item, idx) => (
              <div key={item.name} className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 truncate">
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: CHART_COLORS[idx % CHART_COLORS.length] }} />
                  <span className="truncate">{item.name}</span>
                </span>
                <span className="font-bold">{item.percentage}%</span>
              </div>
            ))}
          </div>
        </Tilt3DCard>
      </div>

      {/* Charts Row 2: Monthly Profit & Cash Flow Area + Recent Transactions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Tilt3DCard glowColor="emerald" darkMode={darkMode} className="lg:col-span-5">
          <h3 className="text-base font-bold mb-1">{t('chartProfitTrendTitle')}</h3>
          <p className={`text-xs mb-4 ${darkMode ? 'text-[#AAB5C8]' : 'text-slate-500'}`}>{t('chartProfitTrendSub')}</p>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={metrics.monthlySeries}>
                <defs>
                  <linearGradient id="profitArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#28D99B" stopOpacity={0.5} />
                    <stop offset="95%" stopColor="#28D99B" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={darkMode ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)'} />
                <XAxis dataKey="label" stroke={darkMode ? '#AAB5C8' : '#64748b'} fontSize={12} />
                <YAxis stroke={darkMode ? '#AAB5C8' : '#64748b'} fontSize={11} tickFormatter={(v) => formatIDR(v, true)} />
                <Tooltip
                  formatter={(v) => formatIDR(v)}
                  contentStyle={{
                    backgroundColor: darkMode ? '#101C35' : '#fff',
                    borderColor: '#28D99B',
                    borderRadius: '12px'
                  }}
                />
                <Area type="monotone" dataKey="profit" name="Net Profit" stroke="#28D99B" strokeWidth={3} fill="url(#profitArea)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Tilt3DCard>

        <Tilt3DCard glowColor="blue" darkMode={darkMode} className="lg:col-span-7">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold">{t('recentTxTitle')}</h3>
              <p className={`text-xs ${darkMode ? 'text-[#AAB5C8]' : 'text-slate-500'}`}>{t('recentTxSub')}</p>
            </div>
            <button
              onClick={() => onNavigate('transactions')}
              className="text-xs font-bold text-[#28DDF5] hover:underline flex items-center gap-1 cursor-pointer"
            >
              {t('viewAll')} <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
            {transactions.length === 0 ? (
              <div className="py-10 text-center text-sm text-[#AAB5C8]">
                {t('noTxFilter')}
              </div>
            ) : (
              transactions.slice(0, 6).map((tx) => (
                <div
                  key={tx.id}
                  className={`p-3 rounded-xl border flex items-center justify-between gap-3 ${
                    darkMode ? 'bg-[#080F20]/60 border-white/10' : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                        tx.type === 'income' ? 'bg-[#28D99B]/20 text-[#28D99B]' : 'bg-[#FF647C]/20 text-[#FF647C]'
                      }`}
                    >
                      {tx.type === 'income' ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold truncate">{tx.title}</p>
                      <p className={`text-[11px] truncate ${darkMode ? 'text-[#AAB5C8]' : 'text-slate-500'}`}>
                        {tx.date} • {tx.category} • {tx.paymentMethod}
                      </p>
                    </div>
                  </div>
                  <div className={`text-sm font-extrabold shrink-0 ${tx.type === 'income' ? 'text-[#28D99B]' : 'text-[#FF647C]'}`}>
                    {tx.type === 'income' ? '+' : '-'}{formatIDR(tx.amount)}
                  </div>
                </div>
              ))
            )}
          </div>
        </Tilt3DCard>
      </div>
    </div>
  );
}

// ============================================================================
// MODULE 2 & 3: INCOME MANAGEMENT & EXPENSE MANAGEMENT (FULL CRUD + CHARTS)
// ============================================================================
function TransactionCrudModule({ mode, transactions, onSave, onDelete, darkMode, expenseDistribution = [], t }) {
  const isIncome = mode === 'income';
  const categories = isIncome ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [editingId, setEditingId] = useState(null);

  const [formData, setFormData] = useState({
    title: '',
    amount: '',
    cogs: '',
    date: getRelativeDate(0),
    category: categories[0],
    paymentMethod: PAYMENT_METHODS[0],
    partyName: '',
    description: '',
    receiptRef: ''
  });

  useEffect(() => {
    setFormData((prev) => ({ ...prev, category: categories[0] }));
    setEditingId(null);
  }, [mode]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title || !formData.amount || Number(formData.amount) <= 0) return;

    await onSave(
      {
        ...formData,
        type: mode,
        amount: Number(formData.amount),
        cogs: isIncome ? Number(formData.cogs || 0) : 0
      },
      editingId
    );

    setEditingId(null);
    setFormData({
      title: '',
      amount: '',
      cogs: '',
      date: getRelativeDate(0),
      category: categories[0],
      paymentMethod: PAYMENT_METHODS[0],
      partyName: '',
      description: '',
      receiptRef: ''
    });
  };

  const startEdit = (tx) => {
    setEditingId(tx.id);
    setFormData({
      title: tx.title || '',
      amount: tx.amount || '',
      cogs: tx.cogs || '',
      date: tx.date || getRelativeDate(0),
      category: tx.category || categories[0],
      paymentMethod: tx.paymentMethod || PAYMENT_METHODS[0],
      partyName: tx.partyName || '',
      description: tx.description || '',
      receiptRef: tx.receiptRef || ''
    });
  };

  const filteredList = transactions.filter((t) => {
    const matchesSearch =
      t.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.partyName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCat = categoryFilter === 'ALL' || t.category === categoryFilter;
    return matchesSearch && matchesCat;
  });

  const totalAmount = filteredList.reduce((sum, t) => sum + Number(t.amount || 0), 0);

  return (
    <div className="space-y-6">
      {/* Top Summary & Optional Expense Distribution Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Tilt3DCard glowColor={isIncome ? 'emerald' : 'coral'} darkMode={darkMode} className={isIncome ? 'lg:col-span-12' : 'lg:col-span-5'}>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className={`text-xs font-bold uppercase tracking-wider ${isIncome ? 'text-[#28D99B]' : 'text-[#FF647C]'}`}>
                {isIncome ? t('totalIncomePeriod') : t('totalExpensePeriod')}
              </span>
              <h2 className="text-3xl font-extrabold mt-1">{formatIDR(totalAmount)}</h2>
              <p className={`text-xs mt-1 ${darkMode ? 'text-[#AAB5C8]' : 'text-slate-500'}`}>
                {filteredList.length} {t('verifiedTxCount')}
              </p>
            </div>
            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${isIncome ? 'bg-[#28D99B]/20 text-[#28D99B]' : 'bg-[#FF647C]/20 text-[#FF647C]'}`}>
              {isIncome ? <TrendingUp className="w-7 h-7" /> : <TrendingDown className="w-7 h-7" />}
            </div>
          </div>
        </Tilt3DCard>

        {!isIncome && (
          <Tilt3DCard glowColor="blue" darkMode={darkMode} className="lg:col-span-7">
            <h3 className="text-sm font-bold mb-2">{t('expCatChartTitle')}</h3>
            <div className="h-36 w-full">
              {expenseDistribution.length === 0 ? (
                <div className="h-full flex items-center justify-center text-xs text-[#AAB5C8]">{t('noExpensePeriod')}</div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={expenseDistribution.slice(0, 6)} layout="vertical">
                    <XAxis type="number" hide />
                    <YAxis type="category" dataKey="name" width={135} stroke={darkMode ? '#AAB5C8' : '#475569'} fontSize={11} />
                    <Tooltip formatter={(v) => formatIDR(v)} />
                    <Bar dataKey="value" fill="#FF647C" radius={[0, 6, 6, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </Tilt3DCard>
        )}
      </div>

      {/* Add / Edit Form + History Table */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Form Card */}
        <Tilt3DCard glowColor={isIncome ? 'cyan' : 'coral'} darkMode={darkMode} className="xl:col-span-4 h-fit">
          <h3 className="text-base font-bold mb-4 flex items-center gap-2">
            <Plus className="w-5 h-5 text-[#28DDF5]" />
            {editingId
              ? (isIncome ? t('editIncome') : t('editExpense'))
              : (isIncome ? t('addIncome') : t('addExpense'))}
          </h3>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <label className="block text-xs font-semibold mb-1">{isIncome ? t('incomeTitleLabel') : t('expenseTitleLabel')}</label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder={isIncome ? 'Penjualan Paket Kopi / Product Sales' : 'Pembelian Bahan Baku / Raw Materials'}
                className={`w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none ${darkMode ? 'bg-[#080F20]/80 border-white/15 focus:border-[#28DDF5]' : 'bg-slate-50 border-slate-300'}`}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">{t('amountLabel')}</label>
                <input
                  type="number"
                  required
                  min="1"
                  value={formData.amount}
                  onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                  placeholder="150000"
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none ${darkMode ? 'bg-[#080F20]/80 border-white/15 focus:border-[#28DDF5]' : 'bg-slate-50 border-slate-300'}`}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">{t('dateLabel')}</label>
                <input
                  type="date"
                  required
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none ${darkMode ? 'bg-[#080F20]/80 border-white/15 focus:border-[#28DDF5]' : 'bg-slate-50 border-slate-300'}`}
                />
              </div>
            </div>

            {isIncome && (
              <div>
                <label className="block text-xs font-semibold mb-1">{t('cogsLabel')}</label>
                <input
                  type="number"
                  min="0"
                  value={formData.cogs}
                  onChange={(e) => setFormData({ ...formData, cogs: e.target.value })}
                  placeholder="0"
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none ${darkMode ? 'bg-[#080F20]/80 border-white/15 focus:border-[#28DDF5]' : 'bg-slate-50 border-slate-300'}`}
                />
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">{t('categoryLabel')}</label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className={`w-full px-3 py-2.5 rounded-xl border text-sm outline-none ${darkMode ? 'bg-[#080F20] border-white/15' : 'bg-slate-50 border-slate-300'}`}
                >
                  {categories.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">{t('paymentLabel')}</label>
                <select
                  value={formData.paymentMethod}
                  onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value })}
                  className={`w-full px-3 py-2.5 rounded-xl border text-sm outline-none ${darkMode ? 'bg-[#080F20] border-white/15' : 'bg-slate-50 border-slate-300'}`}
                >
                  {PAYMENT_METHODS.map((m) => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">{isIncome ? t('customerLabel') : t('supplierLabel')}</label>
                <input
                  type="text"
                  value={formData.partyName}
                  onChange={(e) => setFormData({ ...formData, partyName: e.target.value })}
                  placeholder={isIncome ? 'PT Maju Jaya' : 'CV Supplier Utama'}
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none ${darkMode ? 'bg-[#080F20]/80 border-white/15' : 'bg-slate-50 border-slate-300'}`}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">{t('receiptLabel')}</label>
                <input
                  type="text"
                  value={formData.receiptRef}
                  onChange={(e) => setFormData({ ...formData, receiptRef: e.target.value })}
                  placeholder="INV-001"
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none ${darkMode ? 'bg-[#080F20]/80 border-white/15' : 'bg-slate-50 border-slate-300'}`}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">{t('descLabel')}</label>
              <textarea
                rows={2}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className={`w-full px-3.5 py-2 rounded-xl border text-sm outline-none ${darkMode ? 'bg-[#080F20]/80 border-white/15' : 'bg-slate-50 border-slate-300'}`}
              />
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="submit"
                className={`flex-1 py-3 rounded-xl font-bold text-sm text-white shadow-lg transition-all cursor-pointer ${
                  isIncome
                    ? 'bg-gradient-to-r from-[#28D99B] to-[#3478F6]'
                    : 'bg-gradient-to-r from-[#FF647C] to-rose-600'
                }`}
              >
                {editingId ? t('saveChanges') : (isIncome ? t('saveIncome') : t('saveExpense'))}
              </button>
              {editingId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(null);
                    setFormData({
                      title: '',
                      amount: '',
                      cogs: '',
                      date: getRelativeDate(0),
                      category: categories[0],
                      paymentMethod: PAYMENT_METHODS[0],
                      partyName: '',
                      description: '',
                      receiptRef: ''
                    });
                  }}
                  className="px-4 py-3 rounded-xl bg-white/10 text-xs font-bold cursor-pointer"
                >
                  {t('cancelBtn')}
                </button>
              )}
            </div>
          </form>
        </Tilt3DCard>

        {/* History List Card */}
        <Tilt3DCard glowColor="blue" darkMode={darkMode} className="xl:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <h3 className="text-base font-bold">{isIncome ? t('historyIncome') : t('historyExpense')}</h3>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#AAB5C8]" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder={t('searchPlaceholder')}
                  className={`pl-9 pr-3 py-2 rounded-xl border text-xs outline-none ${darkMode ? 'bg-[#080F20]/80 border-white/15' : 'bg-slate-50 border-slate-300'}`}
                />
              </div>

              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className={`px-3 py-2 rounded-xl border text-xs outline-none ${darkMode ? 'bg-[#080F20] border-white/15' : 'bg-slate-50 border-slate-300'}`}
              >
                <option value="ALL">{t('allCategories')}</option>
                {categories.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className={`border-b text-[11px] uppercase tracking-wider ${darkMode ? 'border-white/10 text-[#AAB5C8]' : 'border-slate-200 text-slate-500'}`}>
                  <th className="py-3 px-2">{t('colDate')}</th>
                  <th className="py-3 px-2">{t('colTitleDesc')}</th>
                  <th className="py-3 px-2">{t('colCategory')}</th>
                  <th className="py-3 px-2">{t('colMethod')}</th>
                  <th className="py-3 px-2 text-right">{t('colAmount')}</th>
                  <th className="py-3 px-2 text-center">{t('colAction')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10 text-sm">
                {filteredList.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-sm text-[#AAB5C8]">
                      {t('noMatchingTx')}
                    </td>
                  </tr>
                ) : (
                  filteredList.map((tx) => (
                    <tr key={tx.id} className="hover:bg-white/5 transition-colors">
                      <td className="py-3 px-2 whitespace-nowrap text-xs font-medium">{tx.date}</td>
                      <td className="py-3 px-2">
                        <p className="font-bold">{tx.title}</p>
                        <p className={`text-xs ${darkMode ? 'text-[#AAB5C8]' : 'text-slate-500'}`}>
                          {tx.partyName ? `${tx.partyName} • ` : ''}{tx.description || '-'}
                        </p>
                      </td>
                      <td className="py-3 px-2">
                        <span className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-[#3478F6]/15 text-[#28DDF5]">
                          {tx.category}
                        </span>
                      </td>
                      <td className="py-3 px-2 text-xs">{tx.paymentMethod}</td>
                      <td className={`py-3 px-2 text-right font-extrabold whitespace-nowrap ${isIncome ? 'text-[#28D99B]' : 'text-[#FF647C]'}`}>
                        {formatIDR(tx.amount)}
                      </td>
                      <td className="py-3 px-2">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => startEdit(tx)}
                            className="p-2 rounded-lg bg-[#3478F6]/15 text-[#28DDF5] hover:bg-[#3478F6]/30 cursor-pointer"
                            title="Edit"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => onDelete(tx.id)}
                            className="p-2 rounded-lg bg-[#FF647C]/15 text-[#FF647C] hover:bg-[#FF647C]/30 cursor-pointer"
                            title="Hapus"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Tilt3DCard>
      </div>
    </div>
  );
}

// ============================================================================
// MODULE 4: COMPLETE TRANSACTION HISTORY (UNIFIED LEDGER)
// ============================================================================
function AllTransactionsModule({ transactions, onDelete, darkMode, t }) {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [sortBy, setSortBy] = useState('date-desc');
  const [selectedTx, setSelectedTx] = useState(null);

  const processed = useMemo(() => {
    return transactions
      .filter((t) => {
        if (typeFilter !== 'ALL' && t.type !== typeFilter) return false;
        const q = search.toLowerCase();
        return (
          t.title?.toLowerCase().includes(q) ||
          t.category?.toLowerCase().includes(q) ||
          t.partyName?.toLowerCase().includes(q) ||
          t.receiptRef?.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (sortBy === 'date-desc') return new Date(b.date) - new Date(a.date);
        if (sortBy === 'date-asc') return new Date(a.date) - new Date(b.date);
        if (sortBy === 'amount-desc') return Number(b.amount) - Number(a.amount);
        if (sortBy === 'amount-asc') return Number(a.amount) - Number(b.amount);
        return 0;
      });
  }, [transactions, search, typeFilter, sortBy]);

  return (
    <div className="space-y-6">
      <Tilt3DCard glowColor="cyan" darkMode={darkMode}>
        <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
          <div>
            <h2 className="text-lg font-extrabold">{t('ledgerTitle')}</h2>
            <p className={`text-xs ${darkMode ? 'text-[#AAB5C8]' : 'text-slate-500'}`}>
              {processed.length} • {t('ledgerSub')}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#AAB5C8]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t('searchPlaceholder')}
                className={`pl-9 pr-3 py-2 rounded-xl border text-xs outline-none ${darkMode ? 'bg-[#080F20]/80 border-white/15' : 'bg-slate-50 border-slate-300'}`}
              />
            </div>

            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className={`px-3 py-2 rounded-xl border text-xs outline-none ${darkMode ? 'bg-[#080F20] border-white/15' : 'bg-slate-50 border-slate-300'}`}
            >
              <option value="ALL">{t('allTypes')}</option>
              <option value="income">{t('nav_income')} (Income)</option>
              <option value="expense">{t('nav_expenses')} (Expense)</option>
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className={`px-3 py-2 rounded-xl border text-xs outline-none ${darkMode ? 'bg-[#080F20] border-white/15' : 'bg-slate-50 border-slate-300'}`}
            >
              <option value="date-desc">{t('sortNewest')}</option>
              <option value="date-asc">{t('sortOldest')}</option>
              <option value="amount-desc">{t('sortHighest')}</option>
              <option value="amount-asc">{t('sortLowest')}</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className={`border-b text-[11px] uppercase tracking-wider ${darkMode ? 'border-white/10 text-[#AAB5C8]' : 'border-slate-200 text-slate-500'}`}>
                <th className="py-3 px-3">Tanggal</th>
                <th className="py-3 px-3">Tipe</th>
                <th className="py-3 px-3">Transaksi</th>
                <th className="py-3 px-3">Kategori</th>
                <th className="py-3 px-3">Metode</th>
                <th className="py-3 px-3 text-right">Jumlah (IDR)</th>
                <th className="py-3 px-3 text-center">Hapus</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10 text-sm">
              {processed.map((tx) => (
                <tr
                  key={tx.id}
                  onClick={() => setSelectedTx(tx)}
                  className="hover:bg-white/5 transition-colors cursor-pointer"
                >
                  <td className="py-3.5 px-3 text-xs whitespace-nowrap">{tx.date}</td>
                  <td className="py-3.5 px-3">
                    <span
                      className={`px-2.5 py-1 rounded-full text-[11px] font-bold uppercase ${
                        tx.type === 'income'
                          ? 'bg-[#28D99B]/20 text-[#28D99B]'
                          : 'bg-[#FF647C]/20 text-[#FF647C]'
                      }`}
                    >
                      {tx.type === 'income' ? 'Income' : 'Expense'}
                    </span>
                  </td>
                  <td className="py-3.5 px-3">
                    <p className="font-bold">{tx.title}</p>
                    <p className={`text-xs ${darkMode ? 'text-[#AAB5C8]' : 'text-slate-500'}`}>
                      {tx.receiptRef ? `[${tx.receiptRef}] ` : ''}{tx.partyName || ''}
                    </p>
                  </td>
                  <td className="py-3.5 px-3 text-xs">{tx.category}</td>
                  <td className="py-3.5 px-3 text-xs">{tx.paymentMethod}</td>
                  <td className={`py-3.5 px-3 text-right font-extrabold whitespace-nowrap ${tx.type === 'income' ? 'text-[#28D99B]' : 'text-[#FF647C]'}`}>
                    {tx.type === 'income' ? '+' : '-'}{formatIDR(tx.amount)}
                  </td>
                  <td className="py-3.5 px-3 text-center" onClick={(e) => e.stopPropagation()}>
                    <button
                      onClick={() => onDelete(tx.id)}
                      className="p-2 rounded-lg bg-[#FF647C]/15 text-[#FF647C] hover:bg-[#FF647C]/30 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Tilt3DCard>

      {/* Transaction Detail Modal */}
      {selectedTx && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setSelectedTx(null)}>
          <div
            onClick={(e) => e.stopPropagation()}
            className={`max-w-lg w-full rounded-3xl border p-6 shadow-2xl ${darkMode ? 'bg-[#101C35] border-[#28DDF5]/40 text-white' : 'bg-white border-slate-200 text-slate-900'}`}
          >
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <span className="text-xs font-bold uppercase tracking-widest text-[#28DDF5]">{t('txDetailTitle')}</span>
              <button onClick={() => setSelectedTx(null)} className="p-1.5 rounded-lg hover:bg-white/10 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="py-4 space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-[#AAB5C8]">Judul:</span>
                <span className="font-bold text-right">{selectedTx.title}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#AAB5C8]">Nominal:</span>
                <span className={`font-extrabold text-lg ${selectedTx.type === 'income' ? 'text-[#28D99B]' : 'text-[#FF647C]'}`}>
                  {formatIDR(selectedTx.amount)}
                </span>
              </div>
              {selectedTx.cogs > 0 && (
                <div className="flex justify-between">
                  <span className="text-[#AAB5C8]">HPP / Direct COGS:</span>
                  <span className="font-semibold">{formatIDR(selectedTx.cogs)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-[#AAB5C8]">Tanggal:</span>
                <span>{selectedTx.date}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#AAB5C8]">Kategori:</span>
                <span>{selectedTx.category}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#AAB5C8]">Metode Pembayaran:</span>
                <span>{selectedTx.paymentMethod}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#AAB5C8]">Pihak Terkait:</span>
                <span>{selectedTx.partyName || '-'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#AAB5C8]">Referensi Struk:</span>
                <span className="font-mono text-xs">{selectedTx.receiptRef || '-'}</span>
              </div>
              <div className="pt-2 border-t border-white/10">
                <span className="text-[#AAB5C8] block text-xs mb-1">Deskripsi:</span>
                <p className="text-xs leading-relaxed">{selectedTx.description || 'Tidak ada catatan tambahan.'}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// MODULE 5: AUTOMATIC PROFIT AND LOSS CALCULATOR & STATEMENT
// ============================================================================
function ProfitAndLossModule({ metrics, businessProfile, dateFilter, darkMode, showToast, t }) {
  const exportPnLCSV = () => {
    const rows = [
      ['FINTRACK AI - LAPORAN LABA RUGI (PROFIT & LOSS STATEMENT)'],
      ['Nama Bisnis', businessProfile.businessName],
      ['Periode Filter', dateFilter.toUpperCase()],
      ['Tanggal Cetak', new Date().toLocaleDateString('id-ID')],
      [''],
      ['Komponen Keuangan', 'Nilai (IDR)'],
      ['Total Revenue (Pendapatan Kotor)', metrics.totalRevenue],
      ['Cost of Goods Sold (COGS / HPP)', metrics.totalCOGS],
      ['Gross Profit (Laba Kotor)', metrics.grossProfit],
      ['Operating Expenses (Biaya Operasional)', metrics.operatingExpenses],
      ['Operating Profit (Laba Operasional)', metrics.operatingProfit],
      ['Net Profit (Laba Bersih)', metrics.netProfit],
      ['Profit Margin (%)', metrics.profitMargin !== null ? `${metrics.profitMargin.toFixed(2)}%` : 'N/A (0 Revenue)']
    ];

    const csvContent = 'data:text/csv;charset=utf-8,' + rows.map((e) => e.join(',')).join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Laporan_Laba_Rugi_${businessProfile.businessName.replace(/\s+/g, '_')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Laporan Laba Rugi berhasil diunduh dalam format Excel/CSV!');
  };

  return (
    <div className="space-y-6">
      {/* Loss Warning Banner if Expenses > Revenue */}
      {metrics.isLoss && (
        <div className="p-4 rounded-2xl bg-[#FF647C]/15 border border-[#FF647C] flex items-center gap-3 text-[#FF647C]">
          <AlertTriangle className="w-6 h-6 shrink-0" />
          <div>
            <h4 className="font-bold text-sm">{t('pnlLossAlertTitle')}</h4>
            <p className="text-xs opacity-90">
              {formatIDR(metrics.totalExpenses)} &gt; {formatIDR(metrics.totalRevenue)} ({formatIDR(Math.abs(metrics.netProfit))})
            </p>
          </div>
        </div>
      )}

      {/* Top 6 Formula Breakdown Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        <Tilt3DCard glowColor="cyan" darkMode={darkMode}>
          <p className="text-xs font-bold uppercase text-[#AAB5C8]">1. Total Revenue</p>
          <p className="text-2xl font-extrabold mt-1 text-[#28DDF5]">{formatIDR(metrics.totalRevenue)}</p>
          <p className="text-[11px] text-[#AAB5C8] mt-2">Formula: Σ Seluruh Pendapatan Tercatat</p>
        </Tilt3DCard>

        <Tilt3DCard glowColor="coral" darkMode={darkMode}>
          <p className="text-xs font-bold uppercase text-[#AAB5C8]">2. Cost of Goods Sold (COGS)</p>
          <p className="text-2xl font-extrabold mt-1 text-[#FF647C]">{formatIDR(metrics.totalCOGS)}</p>
          <p className="text-[11px] text-[#AAB5C8] mt-2">Formula: HPP Penjualan Produk + Bahan Baku</p>
        </Tilt3DCard>

        <Tilt3DCard glowColor="blue" darkMode={darkMode}>
          <p className="text-xs font-bold uppercase text-[#AAB5C8]">3. Gross Profit (Laba Kotor)</p>
          <p className="text-2xl font-extrabold mt-1">{formatIDR(metrics.grossProfit)}</p>
          <p className="text-[11px] text-[#AAB5C8] mt-2">Formula: Total Revenue - COGS</p>
        </Tilt3DCard>

        <Tilt3DCard glowColor="coral" darkMode={darkMode}>
          <p className="text-xs font-bold uppercase text-[#AAB5C8]">4. Operating Expenses</p>
          <p className="text-2xl font-extrabold mt-1">{formatIDR(metrics.operatingExpenses)}</p>
          <p className="text-[11px] text-[#AAB5C8] mt-2">Formula: Biaya Operasional Non-Bahan Baku</p>
        </Tilt3DCard>

        <Tilt3DCard glowColor={metrics.isLoss ? 'coral' : 'emerald'} darkMode={darkMode}>
          <p className="text-xs font-bold uppercase text-[#AAB5C8]">5. Net Profit (Laba Bersih)</p>
          <p className={`text-2xl font-extrabold mt-1 ${metrics.isLoss ? 'text-[#FF647C]' : 'text-[#28D99B]'}`}>
            {formatIDR(metrics.netProfit)}
          </p>
          <p className="text-[11px] text-[#AAB5C8] mt-2">Formula: Total Revenue - Total Expenses</p>
        </Tilt3DCard>

        <Tilt3DCard glowColor="cyan" darkMode={darkMode}>
          <p className="text-xs font-bold uppercase text-[#AAB5C8]">6. Profit Margin</p>
          <p className="text-2xl font-extrabold mt-1 text-[#28DDF5]">
            {metrics.profitMargin !== null ? `${metrics.profitMargin.toFixed(2)}%` : 'Data Kosong (0 Rev)'}
          </p>
          <p className="text-[11px] text-[#AAB5C8] mt-2">Formula: (Net Profit / Total Revenue) × 100%</p>
        </Tilt3DCard>
      </div>

      {/* Formal Profit & Loss Statement */}
      <Tilt3DCard glowColor="blue" darkMode={darkMode}>
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-white/10">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#28DDF5]">{t('pnlStatementBadge')}</span>
            <h2 className="text-xl font-extrabold mt-0.5">{t('pnlStatementTitle')}</h2>
            <p className={`text-xs ${darkMode ? 'text-[#AAB5C8]' : 'text-slate-500'}`}>
              {businessProfile.businessName}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={exportPnLCSV}
              className="px-4 py-2.5 rounded-xl bg-[#28D99B] text-[#080F20] font-bold text-xs flex items-center gap-2 hover:opacity-90 cursor-pointer"
            >
              <Download className="w-4 h-4" /> {t('exportExcel')}
            </button>
            <button
              onClick={() => window.print()}
              className="px-4 py-2.5 rounded-xl bg-[#3478F6] text-white font-bold text-xs flex items-center gap-2 hover:opacity-90 cursor-pointer"
            >
              <Printer className="w-4 h-4" /> {t('printPdf')}
            </button>
          </div>
        </div>

        <div className="py-4 space-y-3 text-sm">
          <div className="flex justify-between py-2 border-b border-white/10">
            <span className="font-semibold">{t('pnlRevLine')}</span>
            <span className="font-bold text-[#28D99B]">{formatIDR(metrics.totalRevenue)}</span>
          </div>
          <div className="flex justify-between py-2 border-b border-white/10">
            <span className="font-semibold">{t('pnlCogsLine')}</span>
            <span className="font-bold text-[#FF647C]">({formatIDR(metrics.totalCOGS)})</span>
          </div>
          <div className="flex justify-between py-2.5 px-3 rounded-xl bg-[#3478F6]/15 font-extrabold">
            <span>{t('pnlGrossLine')}</span>
            <span>{formatIDR(metrics.grossProfit)}</span>
          </div>
          <div className="flex justify-between py-2 border-b border-white/10">
            <span className="font-semibold">{t('pnlOpexLine')}</span>
            <span className="font-bold text-[#FF647C]">({formatIDR(metrics.operatingExpenses)})</span>
          </div>
          <div className="flex justify-between py-2 border-b border-white/10">
            <span className="font-semibold">{t('pnlOpIncLine')}</span>
            <span className="font-bold">{formatIDR(metrics.operatingProfit)}</span>
          </div>
          <div
            className={`flex justify-between py-3.5 px-4 rounded-2xl text-base font-extrabold ${
              metrics.isLoss ? 'bg-[#FF647C]/20 text-[#FF647C]' : 'bg-[#28D99B]/20 text-[#28D99B]'
            }`}
          >
            <span>{metrics.isLoss ? t('pnlNetLossLine') : t('pnlNetProfitLine')}</span>
            <span>{formatIDR(metrics.netProfit)}</span>
          </div>
        </div>

        {/* Previous Month Comparison Footer */}
        <div className={`mt-4 p-4 rounded-2xl border grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs ${darkMode ? 'bg-[#080F20]/70 border-white/10' : 'bg-slate-50 border-slate-200'}`}>
          <div>
            <span className="text-[#AAB5C8] block">{t('momRev')}</span>
            <span className="font-bold text-sm mt-0.5 block">
              {formatIDR(metrics.currentMonthData.revenue, true)} vs {formatIDR(metrics.prevMonthData.revenue, true)}
            </span>
          </div>
          <div>
            <span className="text-[#AAB5C8] block">{t('momProfit')}</span>
            <span className="font-bold text-sm mt-0.5 block">
              {formatIDR(metrics.currentMonthData.profit, true)} vs {formatIDR(metrics.prevMonthData.profit, true)}
            </span>
          </div>
          <div>
            <span className="text-[#AAB5C8] block">{t('momGrowth')}</span>
            <span className={`font-extrabold text-sm mt-0.5 block ${(metrics.profitGrowth ?? 0) >= 0 ? 'text-[#28D99B]' : 'text-[#FF647C]'}`}>
              {metrics.profitGrowth !== null ? `${metrics.profitGrowth >= 0 ? '+' : ''}${metrics.profitGrowth.toFixed(1)}%` : 'N/A'}
            </span>
          </div>
        </div>
      </Tilt3DCard>
    </div>
  );
}

// ============================================================================
// MODULE 6: CASH FLOW MANAGEMENT
// ============================================================================
function CashFlowModule({ metrics, transactions, onUpdateOpeningBalance, darkMode, t }) {
  const [openingInput, setOpeningInput] = useState(metrics.openingBalance);

  useEffect(() => {
    setOpeningInput(metrics.openingBalance);
  }, [metrics.openingBalance]);

  // Daily Cash Flow Series
  const dailyCashFlow = useMemo(() => {
    const map = {};
    transactions.forEach((t) => {
      if (!map[t.date]) map[t.date] = { date: t.date, inflow: 0, outflow: 0, net: 0 };
      if (t.type === 'income') map[t.date].inflow += Number(t.amount || 0);
      else map[t.date].outflow += Number(t.amount || 0);
      map[t.date].net = map[t.date].inflow - map[t.date].outflow;
    });
    return Object.values(map).sort((a, b) => a.date.localeCompare(b.date));
  }, [transactions]);

  return (
    <div className="space-y-6">
      {/* Educational Distinction Callout */}
      <div className={`p-4 rounded-2xl border flex items-start gap-3 ${darkMode ? 'bg-[#3478F6]/15 border-[#28DDF5]/40' : 'bg-blue-50 border-blue-200'}`}>
        <Info className="w-5 h-5 text-[#28DDF5] shrink-0 mt-0.5" />
        <div className="text-xs leading-relaxed">
          <span className="font-bold text-[#28DDF5] block mb-0.5">{t('cfEduTitle')}</span>
          {t('cfEduBody')}
        </div>
      </div>

      {/* 4 Cash Flow Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <Tilt3DCard glowColor="blue" darkMode={darkMode}>
          <p className="text-xs font-bold uppercase text-[#AAB5C8]">{t('cfOpening')}</p>
          <p className="text-2xl font-extrabold mt-1">{formatIDR(metrics.openingBalance)}</p>
          <div className="mt-3 flex gap-1.5">
            <input
              type="number"
              value={openingInput}
              onChange={(e) => setOpeningInput(e.target.value)}
              className={`w-full px-2.5 py-1.5 rounded-lg border text-xs outline-none ${darkMode ? 'bg-[#080F20] border-white/15' : 'bg-slate-50 border-slate-300'}`}
            />
            <button
              onClick={() => onUpdateOpeningBalance(openingInput)}
              className="px-3 py-1.5 rounded-lg bg-[#3478F6] text-white text-xs font-bold shrink-0 cursor-pointer"
            >
              Set
            </button>
          </div>
        </Tilt3DCard>

        <Tilt3DCard glowColor="emerald" darkMode={darkMode}>
          <p className="text-xs font-bold uppercase text-[#AAB5C8]">{t('cfInflows')}</p>
          <p className="text-2xl font-extrabold mt-1 text-[#28D99B]">+{formatIDR(metrics.periodInflows)}</p>
        </Tilt3DCard>

        <Tilt3DCard glowColor="coral" darkMode={darkMode}>
          <p className="text-xs font-bold uppercase text-[#AAB5C8]">{t('cfOutflows')}</p>
          <p className="text-2xl font-extrabold mt-1 text-[#FF647C]">-{formatIDR(metrics.periodOutflows)}</p>
        </Tilt3DCard>

        <Tilt3DCard glowColor="cyan" darkMode={darkMode}>
          <p className="text-xs font-bold uppercase text-[#AAB5C8]">{t('cfClosing')}</p>
          <p className="text-2xl font-extrabold mt-1 text-[#28DDF5]">{formatIDR(metrics.closingCashBalance)}</p>
          <p className="text-[11px] text-[#AAB5C8] mt-2">Opening + Inflows - Outflows</p>
        </Tilt3DCard>
      </div>

      {/* Interactive Cash Flow Chart */}
      <Tilt3DCard glowColor="cyan" darkMode={darkMode}>
        <h3 className="text-base font-bold mb-1">{t('cfChartTitle')}</h3>
        <p className={`text-xs mb-4 ${darkMode ? 'text-[#AAB5C8]' : 'text-slate-500'}`}>{t('cfChartSub')}</p>

        <div className="h-80 w-full">
          {dailyCashFlow.length === 0 ? (
            <div className="h-full flex items-center justify-center text-sm text-[#AAB5C8]">Belum ada pergerakan kas pada periode ini.</div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dailyCashFlow}>
                <CartesianGrid strokeDasharray="3 3" stroke={darkMode ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)'} />
                <XAxis dataKey="date" stroke={darkMode ? '#AAB5C8' : '#64748b'} fontSize={11} />
                <YAxis stroke={darkMode ? '#AAB5C8' : '#64748b'} fontSize={11} tickFormatter={(v) => formatIDR(v, true)} />
                <Tooltip
                  formatter={(v) => formatIDR(v)}
                  contentStyle={{
                    backgroundColor: darkMode ? '#101C35' : '#fff',
                    borderColor: '#28DDF5',
                    borderRadius: '12px'
                  }}
                />
                <Legend />
                <Bar dataKey="inflow" name="Cash Inflow" fill="#28D99B" radius={[6, 6, 0, 0]} />
                <Bar dataKey="outflow" name="Cash Outflow" fill="#FF647C" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </Tilt3DCard>
    </div>
  );
}

// ============================================================================
// MODULE 7: FINANCIAL ANALYTICS
// ============================================================================
function AnalyticsModule({ metrics, darkMode, t }) {
  const bestPeriod = useMemo(() => {
    if (metrics.monthlySeries.length === 0) return null;
    return [...metrics.monthlySeries].sort((a, b) => b.profit - a.profit)[0];
  }, [metrics.monthlySeries]);

  const healthScore = useMemo(() => {
    if (!metrics.hasRevenue) return 0;
    const marginScore = Math.min(50, Math.max(0, (metrics.profitMargin || 0) * 1.5));
    const cashScore = metrics.closingCashBalance > 0 ? 30 : 10;
    const efficiencyScore = metrics.totalExpenses < metrics.totalRevenue ? 20 : 5;
    return Math.round(marginScore + cashScore + efficiencyScore);
  }, [metrics]);

  return (
    <div className="space-y-6">
      {/* Top Business Health & Best Period Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <Tilt3DCard glowColor="emerald" darkMode={darkMode}>
          <span className="text-xs font-bold uppercase text-[#28D99B]">{t('healthScoreTitle')}</span>
          <div className="flex items-end gap-2 mt-2">
            <span className="text-4xl font-extrabold">{healthScore}</span>
            <span className="text-sm text-[#AAB5C8] mb-1">/ 100 {t('pointsLabel')}</span>
          </div>
          <div className="w-full h-2.5 rounded-full bg-white/10 mt-3 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#3478F6] via-[#28DDF5] to-[#28D99B]"
              style={{ width: `${healthScore}%` }}
            />
          </div>
        </Tilt3DCard>

        <Tilt3DCard glowColor="cyan" darkMode={darkMode}>
          <span className="text-xs font-bold uppercase text-[#28DDF5]">{t('bestPeriodTitle')}</span>
          <p className="text-2xl font-extrabold mt-2">{bestPeriod ? bestPeriod.label : 'N/A'}</p>
          <p className="text-xs text-[#28D99B] font-semibold mt-1">
            {bestPeriod ? `Net Profit: ${formatIDR(bestPeriod.profit)}` : '-'}
          </p>
        </Tilt3DCard>

        <Tilt3DCard glowColor="blue" darkMode={darkMode}>
          <span className="text-xs font-bold uppercase text-[#3478F6]">{t('expenseRatioTitle')}</span>
          <p className="text-2xl font-extrabold mt-2">
            {metrics.hasRevenue ? `${((metrics.totalExpenses / metrics.totalRevenue) * 100).toFixed(1)}%` : 'N/A'}
          </p>
        </Tilt3DCard>
      </div>

      {/* Profit Margin Trend Line & Expense Donut */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Tilt3DCard glowColor="blue" darkMode={darkMode} className="lg:col-span-7">
          <h3 className="text-base font-bold mb-4">{t('marginTrendTitle')}</h3>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={metrics.monthlySeries}>
                <CartesianGrid strokeDasharray="3 3" stroke={darkMode ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)'} />
                <XAxis dataKey="label" stroke={darkMode ? '#AAB5C8' : '#64748b'} fontSize={12} />
                <YAxis stroke={darkMode ? '#AAB5C8' : '#64748b'} fontSize={11} unit="%" />
                <Tooltip
                  formatter={(v) => `${v}%`}
                  contentStyle={{
                    backgroundColor: darkMode ? '#101C35' : '#fff',
                    borderColor: '#28DDF5',
                    borderRadius: '12px'
                  }}
                />
                <Line type="monotone" dataKey="margin" name="Profit Margin (%)" stroke="#28DDF5" strokeWidth={3} dot={{ r: 5, fill: '#3478F6' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Tilt3DCard>

        <Tilt3DCard glowColor="cyan" darkMode={darkMode} className="lg:col-span-5">
          <h3 className="text-base font-bold mb-4">{t('costStructureTitle')}</h3>

          <div className="h-72 w-full">
            {metrics.expenseDistribution.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-[#AAB5C8]">Belum ada data kategori pengeluaran.</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={metrics.expenseDistribution}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={88}
                    paddingAngle={3}
                  >
                    {metrics.expenseDistribution.map((_, idx) => (
                      <Cell key={idx} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v) => formatIDR(v)} />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </Tilt3DCard>
      </div>
    </div>
  );
}

// ============================================================================
// MODULE 8: BUSINESS INVENTORY & COGS INTEGRATION
// ============================================================================
function InventoryModule({ products, metrics, onSaveProduct, onDeleteProduct, onRecordSale, darkMode, t }) {
  const [editingId, setEditingId] = useState(null);
  const [prodForm, setProdForm] = useState({
    name: '',
    sku: '',
    purchasePrice: '',
    sellingPrice: '',
    stock: '',
    minStock: 10
  });

  // Quick Sale Modal State
  const [saleModalProduct, setSaleModalProduct] = useState(null);
  const [saleQty, setSaleQty] = useState(1);
  const [salePayment, setSalePayment] = useState(PAYMENT_METHODS[0]);
  const [saleCustomer, setSaleCustomer] = useState('');

  const handleProductSubmit = async (e) => {
    e.preventDefault();
    if (!prodForm.name || !prodForm.sku) return;
    await onSaveProduct(prodForm, editingId);
    setEditingId(null);
    setProdForm({ name: '', sku: '', purchasePrice: '', sellingPrice: '', stock: '', minStock: 10 });
  };

  const handleQuickSaleSubmit = async (e) => {
    e.preventDefault();
    if (!saleModalProduct) return;
    await onRecordSale(saleModalProduct, saleQty, salePayment, saleCustomer);
    setSaleModalProduct(null);
    setSaleQty(1);
    setSaleCustomer('');
  };

  return (
    <div className="space-y-6">
      {/* Inventory KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <Tilt3DCard glowColor="blue" darkMode={darkMode}>
          <p className="text-xs font-bold uppercase text-[#AAB5C8]">{t('invAssetValue')}</p>
          <p className="text-2xl font-extrabold mt-1">{formatIDR(metrics.totalInventoryCostValue)}</p>
          <p className="text-[11px] text-[#AAB5C8] mt-1">{products.length} SKU</p>
        </Tilt3DCard>

        <Tilt3DCard glowColor="emerald" darkMode={darkMode}>
          <p className="text-xs font-bold uppercase text-[#AAB5C8]">{t('invRetailValue')}</p>
          <p className="text-2xl font-extrabold mt-1 text-[#28D99B]">{formatIDR(metrics.totalInventoryRetailValue)}</p>
        </Tilt3DCard>

        <Tilt3DCard glowColor={metrics.lowStockProducts.length > 0 ? 'coral' : 'cyan'} darkMode={darkMode}>
          <p className="text-xs font-bold uppercase text-[#AAB5C8]">{t('invLowStock')}</p>
          <p className={`text-2xl font-extrabold mt-1 ${metrics.lowStockProducts.length > 0 ? 'text-[#FF647C]' : 'text-[#28DDF5]'}`}>
            {metrics.lowStockProducts.length} SKU
          </p>
        </Tilt3DCard>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Add / Edit Product Form */}
        <Tilt3DCard glowColor="cyan" darkMode={darkMode} className="xl:col-span-4 h-fit">
          <h3 className="text-base font-bold mb-4 flex items-center gap-2">
            <Package className="w-5 h-5 text-[#28DDF5]" />
            {editingId ? t('invEditProduct') : t('invAddProduct')}
          </h3>

          <form onSubmit={handleProductSubmit} className="space-y-3">
            <div>
              <label className="block text-xs font-semibold mb-1">Nama Produk *</label>
              <input
                type="text"
                required
                value={prodForm.name}
                onChange={(e) => setProdForm({ ...prodForm, name: e.target.value })}
                placeholder="Kopi Arabika 250g"
                className={`w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none ${darkMode ? 'bg-[#080F20]/80 border-white/15' : 'bg-slate-50 border-slate-300'}`}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Kode SKU *</label>
                <input
                  type="text"
                  required
                  value={prodForm.sku}
                  onChange={(e) => setProdForm({ ...prodForm, sku: e.target.value })}
                  placeholder="SKU-001"
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none ${darkMode ? 'bg-[#080F20]/80 border-white/15' : 'bg-slate-50 border-slate-300'}`}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Stok Saat Ini *</label>
                <input
                  type="number"
                  required
                  min="0"
                  value={prodForm.stock}
                  onChange={(e) => setProdForm({ ...prodForm, stock: e.target.value })}
                  placeholder="20"
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none ${darkMode ? 'bg-[#080F20]/80 border-white/15' : 'bg-slate-50 border-slate-300'}`}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Harga Beli / HPP *</label>
                <input
                  type="number"
                  required
                  min="0"
                  value={prodForm.purchasePrice}
                  onChange={(e) => setProdForm({ ...prodForm, purchasePrice: e.target.value })}
                  placeholder="45000"
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none ${darkMode ? 'bg-[#080F20]/80 border-white/15' : 'bg-slate-50 border-slate-300'}`}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Harga Jual *</label>
                <input
                  type="number"
                  required
                  min="0"
                  value={prodForm.sellingPrice}
                  onChange={(e) => setProdForm({ ...prodForm, sellingPrice: e.target.value })}
                  placeholder="95000"
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none ${darkMode ? 'bg-[#080F20]/80 border-white/15' : 'bg-slate-50 border-slate-300'}`}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Batas Minimum Alert Stok</label>
              <input
                type="number"
                min="1"
                value={prodForm.minStock}
                onChange={(e) => setProdForm({ ...prodForm, minStock: e.target.value })}
                className={`w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none ${darkMode ? 'bg-[#080F20]/80 border-white/15' : 'bg-slate-50 border-slate-300'}`}
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-gradient-to-r from-[#3478F6] to-[#28DDF5] text-white font-bold text-sm shadow-lg cursor-pointer"
            >
              {editingId ? 'Update Produk' : 'Simpan Produk ke Gudang'}
            </button>
          </form>
        </Tilt3DCard>

        {/* Product List & Integrated POS Sale Trigger */}
        <Tilt3DCard glowColor="blue" darkMode={darkMode} className="xl:col-span-8">
          <div className="mb-4">
            <h3 className="text-base font-bold">{t('invListTitle')}</h3>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className={`border-b text-[11px] uppercase tracking-wider ${darkMode ? 'border-white/10 text-[#AAB5C8]' : 'border-slate-200 text-slate-500'}`}>
                  <th className="py-3 px-2">Produk / SKU</th>
                  <th className="py-3 px-2 text-right">HPP</th>
                  <th className="py-3 px-2 text-right">Harga Jual</th>
                  <th className="py-3 px-2 text-center">Stok</th>
                  <th className="py-3 px-2 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10 text-sm">
                {products.map((p) => {
                  const isLow = p.stock <= p.minStock;
                  return (
                    <tr key={p.id} className="hover:bg-white/5">
                      <td className="py-3 px-2">
                        <p className="font-bold">{p.name}</p>
                        <span className="text-[11px] font-mono text-[#28DDF5]">{p.sku}</span>
                      </td>
                      <td className="py-3 px-2 text-right text-xs">{formatIDR(p.purchasePrice)}</td>
                      <td className="py-3 px-2 text-right font-bold text-[#28D99B]">{formatIDR(p.sellingPrice)}</td>
                      <td className="py-3 px-2 text-center">
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                            isLow ? 'bg-[#FF647C]/20 text-[#FF647C]' : 'bg-[#28D99B]/20 text-[#28D99B]'
                          }`}
                        >
                          {p.stock} unit
                        </span>
                      </td>
                      <td className="py-3 px-2">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            disabled={p.stock <= 0}
                            onClick={() => {
                              setSaleModalProduct(p);
                              setSaleQty(1);
                            }}
                            className="px-3 py-1.5 rounded-lg bg-[#28D99B] text-[#080F20] font-bold text-xs flex items-center gap-1 hover:opacity-90 disabled:opacity-40 cursor-pointer"
                          >
                            <ShoppingBag className="w-3.5 h-3.5" /> {t('invSellBtn')}
                          </button>
                          <button
                            onClick={() => {
                              setEditingId(p.id);
                              setProdForm(p);
                            }}
                            className="p-2 rounded-lg bg-[#3478F6]/15 text-[#28DDF5] cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => onDeleteProduct(p.id)}
                            className="p-2 rounded-lg bg-[#FF647C]/15 text-[#FF647C] cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Tilt3DCard>
      </div>

      {/* Record Inventory Sale Modal */}
      {saleModalProduct && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className={`max-w-md w-full rounded-3xl border p-6 shadow-2xl ${darkMode ? 'bg-[#101C35] border-[#28D99B]/50 text-white' : 'bg-white text-slate-900'}`}>
            <h3 className="text-lg font-extrabold">{t('invSaleModalTitle')}</h3>
            <p className="text-xs text-[#AAB5C8] mt-1">{saleModalProduct.name} (Stock: {saleModalProduct.stock})</p>

            <form onSubmit={handleQuickSaleSubmit} className="space-y-4 mt-4">
              <div>
                <label className="block text-xs font-semibold mb-1">Jumlah Terjual (Unit)</label>
                <input
                  type="number"
                  min="1"
                  max={saleModalProduct.stock}
                  required
                  value={saleQty}
                  onChange={(e) => setSaleQty(e.target.value)}
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none ${darkMode ? 'bg-[#080F20] border-white/15' : 'bg-slate-50 border-slate-300'}`}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Metode Pembayaran</label>
                <select
                  value={salePayment}
                  onChange={(e) => setSalePayment(e.target.value)}
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none ${darkMode ? 'bg-[#080F20] border-white/15' : 'bg-slate-50 border-slate-300'}`}
                >
                  {PAYMENT_METHODS.map((m) => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Nama Pembeli (Opsional)</label>
                <input
                  type="text"
                  value={saleCustomer}
                  onChange={(e) => setSaleCustomer(e.target.value)}
                  placeholder="Pelanggan Walk-in"
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none ${darkMode ? 'bg-[#080F20] border-white/15' : 'bg-slate-50 border-slate-300'}`}
                />
              </div>

              <div className="p-3 rounded-xl bg-[#28D99B]/15 border border-[#28D99B]/30 text-xs space-y-1">
                <div className="flex justify-between">
                  <span>Total Pendapatan Dicatat:</span>
                  <span className="font-bold text-[#28D99B]">{formatIDR(saleModalProduct.sellingPrice * saleQty)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Otomatis HPP (COGS):</span>
                  <span className="font-semibold">{formatIDR(saleModalProduct.purchasePrice * saleQty)}</span>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSaleModalProduct(null)}
                  className="px-4 py-2.5 rounded-xl bg-white/10 text-xs font-bold cursor-pointer"
                >
                  {t('cancelBtn')}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#28D99B] to-[#28DDF5] text-[#080F20] text-xs font-extrabold cursor-pointer"
                >
                  {t('invConfirmSale')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// MODULE 9: AI FINANCIAL ASSISTANT (3D ORB + REAL GEMINI API GROUNDED ON DATA)
// ============================================================================
function AIAssistantModule({ metrics, businessProfile, transactions, products, darkMode, lang, t }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const chatEndRef = useRef(null);

  // Initialize or update greeting when language changes if chat hasn't started
  useEffect(() => {
    setMessages((prev) => {
      if (prev.length > 1) return prev;
      const greeting =
        lang === 'en'
          ? `Hello **${businessProfile.ownerName || 'Entrepreneur'}**! I am **FINTRACK AI Advisor**, directly connected to the general ledger and inventory of **${businessProfile.businessName}**.\n\nAsk me about profitability, your highest expense categories, cash flow health, or actionable ways to boost your profit margins.`
          : `Halo **${businessProfile.ownerName || 'Pengusaha UMKM'}**! Saya **FINTRACK AI Advisor**. Saya telah terhubung langsung dengan buku besar dan data inventaris **${businessProfile.businessName}**.\n\nSilakan tanyakan analisis profitabilitas, pos pengeluaran terbesar, kesehatan arus kas, atau strategi peningkatan margin bisnis Anda.`;
      return [{ role: 'assistant', text: greeting }];
    });
  }, [lang, businessProfile.ownerName, businessProfile.businessName]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isThinking]);

  const suggestedPrompts = [
    t('aiPrompt1'),
    t('aiPrompt2'),
    t('aiPrompt3'),
    t('aiPrompt4')
  ];

  // Build strict factual JSON snapshot of actual user database records
  const buildFinancialContextSnapshot = () => {
    return {
      businessName: businessProfile.businessName,
      category: businessProfile.category,
      currency: 'IDR (Indonesian Rupiah)',
      metrics: {
        totalRevenue: metrics.totalRevenue,
        totalExpenses: metrics.totalExpenses,
        totalCOGS: metrics.totalCOGS,
        grossProfit: metrics.grossProfit,
        operatingExpenses: metrics.operatingExpenses,
        netProfit: metrics.netProfit,
        profitMarginPercent: metrics.profitMargin !== null ? Number(metrics.profitMargin.toFixed(2)) : null,
        isFinancialLoss: metrics.isLoss,
        openingCashBalance: metrics.openingBalance,
        closingCashBalance: metrics.closingCashBalance
      },
      expenseBreakdownByCategory: metrics.expenseDistribution,
      monthlyTrend: metrics.monthlySeries.slice(-6),
      recentTransactionsSample: transactions.slice(0, 12).map((t) => ({
        date: t.date,
        type: t.type,
        title: t.title,
        category: t.category,
        amount: t.amount
      })),
      inventoryAlerts: {
        totalProducts: products.length,
        totalAssetValue: metrics.totalInventoryCostValue,
        lowStockItems: metrics.lowStockProducts.map((p) => ({ name: p.name, stock: p.stock, minStock: p.minStock }))
      }
    };
  };

  const askGeminiFinancialAI = async (userQuestion) => {
    if (!userQuestion.trim() || isThinking) return;

    const newMessages = [...messages, { role: 'user', text: userQuestion }];
    setMessages(newMessages);
    setInput('');
    setIsThinking(true);

    const contextData = buildFinancialContextSnapshot();

    const responseLanguageInstruction =
      lang === 'en'
        ? 'Respond strictly in clear, professional English.'
        : 'Jawab secara eksklusif dalam Bahasa Indonesia yang profesional namun ramah.';

    const systemPrompt = `You are FINTRACK AI, a world-class business financial advisor specialized in Indonesian MSMEs (UMKM) and startups.
STRICT RULES:
1. Analyze ONLY based on the user's actual JSON database records provided below.
2. NEVER fabricate, guess, or invent financial figures not present in the data. If a value is 0 or empty, state it honestly based on database records.
3. Use clear Indonesian Rupiah (Rp) currency formatting.
4. Provide sharp, structured, bullet-pointed insights and practical recommendations to improve business profitability.
5. ${responseLanguageInstruction}

USER ACTUAL FINANCIAL RECORDS (REAL DATABASE SNAPSHOT):
${JSON.stringify(contextData, null, 2)}`;

    const apiKey = "";
    const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${apiKey}`;

    const payload = {
      contents: [{ parts: [{ text: userQuestion }] }],
      systemInstruction: { parts: [{ text: systemPrompt }] }
    };

    const fetchWithBackoff = async (retries = 3, delay = 1000) => {
      for (let i = 0; i < retries; i++) {
        try {
          const response = await fetch(apiUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
          });
          if (!response.ok) throw new Error(`HTTP ${response.status}`);
          return await response.json();
        } catch (err) {
          if (i === retries - 1) throw err;
          await new Promise((r) => setTimeout(r, delay * Math.pow(2, i)));
        }
      }
    };

    try {
      const result = await fetchWithBackoff();
      const replyText = result?.candidates?.[0]?.content?.parts?.[0]?.text;

      if (replyText) {
        setMessages((prev) => [...prev, { role: 'assistant', text: replyText }]);
      } else {
        throw new Error('Empty response');
      }
    } catch (error) {
      // Deterministic data-grounded fallback if API network is unavailable
      const topExp = metrics.expenseDistribution[0];
      const fallbackSummary =
        lang === 'en'
          ? `Based on the actual database records of **${businessProfile.businessName}**:\n\n` +
            `• **Total Revenue:** ${formatIDR(metrics.totalRevenue)}\n` +
            `• **Total Expenses:** ${formatIDR(metrics.totalExpenses)}\n` +
            `• **Net Profit:** ${formatIDR(metrics.netProfit)} ${metrics.profitMargin !== null ? `(Margin: ${metrics.profitMargin.toFixed(1)}%)` : ''}\n` +
            `• **Closing Cash Balance:** ${formatIDR(metrics.closingCashBalance)}\n` +
            (topExp
              ? `• **Highest Expense Category:** ${topExp.name} at ${formatIDR(topExp.value)} (${topExp.percentage}% of total expenses).\n\n**Recommendation:** Review cost efficiency in **${topExp.name}** and prioritize high-margin SKUs to grow net profit.`
              : `\nNo expenses recorded in this period yet. Add transactions for deeper category insights.`)
          : `Berdasarkan catatan database aktual **${businessProfile.businessName}** saat ini:\n\n` +
            `• **Total Pendapatan:** ${formatIDR(metrics.totalRevenue)}\n` +
            `• **Total Pengeluaran:** ${formatIDR(metrics.totalExpenses)}\n` +
            `• **Laba Bersih (Net Profit):** ${formatIDR(metrics.netProfit)} ${metrics.profitMargin !== null ? `(Margin: ${metrics.profitMargin.toFixed(1)}%)` : ''}\n` +
            `• **Saldo Kas Akhir:** ${formatIDR(metrics.closingCashBalance)}\n` +
            (topExp
              ? `• **Pos Biaya Terbesar:** ${topExp.name} sebesar ${formatIDR(topExp.value)} (${topExp.percentage}% dari total biaya).\n\n**Rekomendasi:** Evaluasi efisiensi pada kategori **${topExp.name}** dan pertahankan produk dengan margin tertinggi untuk mendongkrak laba bersih.`
              : `\nBelum ada catatan pengeluaran pada periode ini. Tambahkan transaksi untuk analisis kategori yang lebih mendalam.`);

      setMessages((prev) => [...prev, { role: 'assistant', text: fallbackSummary }]);
    } finally {
      setIsThinking(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Left 3D Glowing AI Orb Identity Panel */}
      <Tilt3DCard glowColor="cyan" darkMode={darkMode} className="lg:col-span-4 flex flex-col items-center text-center justify-between">
        <div className="w-full">
          <span className="px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-widest bg-[#28DDF5]/15 text-[#28DDF5] border border-[#28DDF5]/30">
            Neural Financial Core v3.0
          </span>
          <h2 className="text-xl font-extrabold mt-3">{t('aiAdvisorTitle')}</h2>
          <p className={`text-xs mt-1 ${darkMode ? 'text-[#AAB5C8]' : 'text-slate-500'}`}>
            {transactions.length} transactions • {products.length} SKU
          </p>
        </div>

        <div className="my-4">
          <AIOrb3D isThinking={isThinking} />
          <p className="text-xs font-semibold text-[#28DDF5] mt-1">
            {isThinking ? t('aiAnalyzing') : t('aiReady')}
          </p>
        </div>

        <div className={`w-full p-3.5 rounded-2xl border text-left text-xs space-y-1.5 ${darkMode ? 'bg-[#080F20]/80 border-white/10' : 'bg-slate-50 border-slate-200'}`}>
          <div className="flex items-center gap-1.5 font-bold text-[#28D99B]">
            <ShieldCheck className="w-4 h-4" /> {t('aiZeroHallucination')}
          </div>
          <p className="text-[11px] text-[#AAB5C8]">
            {t('aiZeroHallucinationDesc')}
          </p>
        </div>
      </Tilt3DCard>

      {/* Right Interactive Chat Interface */}
      <Tilt3DCard glowColor="blue" darkMode={darkMode} className="lg:col-span-8 flex flex-col h-[600px]">
        {/* Messages Feed */}
        <div className="flex-1 overflow-y-auto space-y-4 pr-2">
          {messages.map((msg, idx) => (
            <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-line ${
                  msg.role === 'user'
                    ? 'bg-gradient-to-r from-[#3478F6] to-[#28DDF5] text-white font-medium shadow-md'
                    : darkMode
                    ? 'bg-[#080F20]/85 border border-[#28DDF5]/25 text-slate-100'
                    : 'bg-slate-100 border border-slate-200 text-slate-800'
                }`}
              >
                {msg.text}
              </div>
            </div>
          ))}

          {isThinking && (
            <div className="flex justify-start">
              <div className={`px-4 py-3 rounded-2xl border flex items-center gap-2 text-xs ${darkMode ? 'bg-[#080F20]/85 border-[#28DDF5]/30 text-[#28DDF5]' : 'bg-slate-100 text-blue-600'}`}>
                <span className="w-2 h-2 rounded-full bg-[#28DDF5] animate-bounce" />
                <span className="w-2 h-2 rounded-full bg-[#28DDF5] animate-bounce [animation-delay:150ms]" />
                <span className="w-2 h-2 rounded-full bg-[#28DDF5] animate-bounce [animation-delay:300ms]" />
                <span className="ml-1 font-semibold">Menghitung metrik finansial...</span>
              </div>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        {/* Suggested Prompts */}
        <div className="pt-3 pb-2 flex flex-wrap gap-1.5 border-t border-white/10 mt-3">
          {suggestedPrompts.map((prompt, i) => (
            <button
              key={i}
              onClick={() => askGeminiFinancialAI(prompt)}
              disabled={isThinking}
              className={`text-[11px] px-3 py-1.5 rounded-full border transition-all cursor-pointer ${
                darkMode
                  ? 'bg-[#080F20]/70 border-[#28DDF5]/30 text-[#28DDF5] hover:bg-[#28DDF5]/15'
                  : 'bg-blue-50 border-blue-200 text-blue-700 hover:bg-blue-100'
              }`}
            >
              {prompt}
            </button>
          ))}
        </div>

        {/* Chat Input */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            askGeminiFinancialAI(input);
          }}
          className="flex gap-2 pt-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t('aiPlaceholder')}
            className={`flex-1 px-4 py-3 rounded-xl border text-sm outline-none ${
              darkMode ? 'bg-[#080F20]/90 border-white/15 focus:border-[#28DDF5]' : 'bg-slate-50 border-slate-300'
            }`}
          />
          <button
            type="submit"
            disabled={isThinking || !input.trim()}
            className="px-5 py-3 rounded-xl bg-gradient-to-r from-[#3478F6] to-[#28DDF5] text-white font-bold text-sm flex items-center gap-2 disabled:opacity-50 cursor-pointer"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </Tilt3DCard>
    </div>
  );
}

// ============================================================================
// MODULE 10: FINANCIAL REPORTS GENERATOR & EXPORTER (CSV / EXCEL / PRINT PDF)
// ============================================================================
function ReportsModule({ transactions, businessProfile, darkMode, showToast, t }) {
  const [reportType, setReportType] = useState('Monthly Financial Report');
  const [startDate, setStartDate] = useState(getRelativeDate(30));
  const [endDate, setEndDate] = useState(getRelativeDate(0));

  const reportTypes = [
    'Daily Financial Report',
    'Weekly Financial Report',
    'Monthly Financial Report',
    'Annual Financial Report',
    'Income Statement',
    'Profit and Loss Report',
    'Expense Report',
    'Cash Flow Report'
  ];

  const reportTransactions = useMemo(() => {
    return transactions.filter((t) => {
      if (t.date < startDate || t.date > endDate) return false;
      if (reportType === 'Income Statement') return t.type === 'income';
      if (reportType === 'Expense Report') return t.type === 'expense';
      return true;
    });
  }, [transactions, startDate, endDate, reportType]);

  const summary = useMemo(() => {
    const rev = reportTransactions.filter((t) => t.type === 'income').reduce((s, t) => s + Number(t.amount || 0), 0);
    const exp = reportTransactions.filter((t) => t.type === 'expense').reduce((s, t) => s + Number(t.amount || 0), 0);
    return { rev, exp, net: rev - exp };
  }, [reportTransactions]);

  const handleDownloadCSV = () => {
    const header = [
      [`FINTRACK AI - ${reportType.toUpperCase()}`],
      [`Bisnis: ${businessProfile.businessName}`],
      [`Periode: ${startDate} s/d ${endDate}`],
      [],
      ['Tanggal', 'Tipe', 'Judul', 'Kategori', 'Metode Pembayaran', 'Pihak Terkait', 'Nominal (IDR)']
    ];

    const body = reportTransactions.map((t) => [
      t.date,
      t.type.toUpperCase(),
      `"${(t.title || '').replace(/"/g, '""')}"`,
      t.category,
      t.paymentMethod,
      `"${(t.partyName || '-').replace(/"/g, '""')}"`,
      t.type === 'income' ? t.amount : -t.amount
    ]);

    const footer = [
      [],
      ['Total Pendapatan', summary.rev],
      ['Total Pengeluaran', summary.exp],
      ['Laba / Arus Kas Bersih', summary.net]
    ];

    const csv = 'data:text/csv;charset=utf-8,' + [...header, ...body, ...footer].map((r) => r.join(',')).join('\n');
    const link = document.createElement('a');
    link.setAttribute('href', encodeURI(csv));
    link.setAttribute('download', `${reportType.replace(/\s+/g, '_')}_${startDate}_${endDate}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast(`${reportType} berhasil diekspor ke Excel/CSV!`);
  };

  return (
    <div className="space-y-6">
      <Tilt3DCard glowColor="cyan" darkMode={darkMode}>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
          <div className="md:col-span-2">
            <label className="block text-xs font-bold uppercase text-[#AAB5C8] mb-1.5">{t('repTypeLabel')}</label>
            <select
              value={reportType}
              onChange={(e) => setReportType(e.target.value)}
              className={`w-full px-4 py-3 rounded-xl border text-sm font-semibold outline-none ${darkMode ? 'bg-[#080F20] border-white/15' : 'bg-slate-50 border-slate-300'}`}
            >
              {reportTypes.map((rt) => (
                <option key={rt} value={rt}>{rt}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-[#AAB5C8] mb-1.5">{t('repFrom')}</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className={`w-full px-3.5 py-3 rounded-xl border text-sm outline-none ${darkMode ? 'bg-[#080F20] border-white/15' : 'bg-slate-50 border-slate-300'}`}
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-[#AAB5C8] mb-1.5">{t('repTo')}</label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className={`w-full px-3.5 py-3 rounded-xl border text-sm outline-none ${darkMode ? 'bg-[#080F20] border-white/15' : 'bg-slate-50 border-slate-300'}`}
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 mt-5 pt-4 border-t border-white/10">
          <div className="text-xs text-[#AAB5C8]">
            <strong className="text-white">{reportTransactions.length}</strong> records
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleDownloadCSV}
              className="px-4 py-2.5 rounded-xl bg-[#28D99B] text-[#080F20] font-bold text-xs flex items-center gap-2 cursor-pointer"
            >
              <Download className="w-4 h-4" /> {t('exportExcel')}
            </button>
            <button
              onClick={() => window.print()}
              className="px-4 py-2.5 rounded-xl bg-[#3478F6] text-white font-bold text-xs flex items-center gap-2 cursor-pointer"
            >
              <Printer className="w-4 h-4" /> {t('printPdf')}
            </button>
          </div>
        </div>
      </Tilt3DCard>

      {/* Printable Report Preview */}
      <Tilt3DCard glowColor="blue" darkMode={darkMode}>
        <div className="border-b border-white/10 pb-4 mb-4 flex flex-wrap justify-between items-start gap-4">
          <div>
            <h2 className="text-xl font-extrabold">{reportType}</h2>
            <p className="text-xs text-[#28DDF5] font-semibold mt-0.5">{businessProfile.businessName} • {businessProfile.category}</p>
            <p className="text-xs text-[#AAB5C8] mt-0.5">Periode: {startDate} s/d {endDate}</p>
          </div>
          <div className="text-right text-xs space-y-1">
            <p>Total Pemasukan: <strong className="text-[#28D99B]">{formatIDR(summary.rev)}</strong></p>
            <p>Total Pengeluaran: <strong className="text-[#FF647C]">{formatIDR(summary.exp)}</strong></p>
            <p className="text-sm">Saldo Bersih Periode: <strong className="text-[#28DDF5]">{formatIDR(summary.net)}</strong></p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-white/15 text-[#AAB5C8] uppercase">
                <th className="py-2.5 px-2">Tanggal</th>
                <th className="py-2.5 px-2">Uraian Transaksi</th>
                <th className="py-2.5 px-2">Kategori</th>
                <th className="py-2.5 px-2">Metode</th>
                <th className="py-2.5 px-2 text-right">Jumlah (IDR)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {reportTransactions.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-[#AAB5C8]">Tidak ada transaksi pada rentang tanggal ini.</td>
                </tr>
              ) : (
                reportTransactions.map((t) => (
                  <tr key={t.id}>
                    <td className="py-2.5 px-2">{t.date}</td>
                    <td className="py-2.5 px-2 font-semibold">{t.title}</td>
                    <td className="py-2.5 px-2">{t.category}</td>
                    <td className="py-2.5 px-2">{t.paymentMethod}</td>
                    <td className={`py-2.5 px-2 text-right font-bold ${t.type === 'income' ? 'text-[#28D99B]' : 'text-[#FF647C]'}`}>
                      {t.type === 'income' ? '+' : '-'}{formatIDR(t.amount)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Tilt3DCard>
    </div>
  );
}

// ============================================================================
// MODULE 11: SETTINGS & BUSINESS PROFILE MANAGEMENT
// ============================================================================
function SettingsModule({ businessProfile, onSaveProfile, darkMode, setDarkMode, authMode, firebaseUser, onLoadDemo, onLogout, lang, toggleLanguage, t }) {
  const [form, setForm] = useState(businessProfile);

  useEffect(() => {
    setForm(businessProfile);
  }, [businessProfile]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSaveProfile(form);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <Tilt3DCard glowColor="cyan" darkMode={darkMode} className="lg:col-span-7">
        <div className="flex items-center gap-2.5 mb-5">
          <Building2 className="w-5 h-5 text-[#28DDF5]" />
          <h2 className="text-lg font-extrabold">{t('setBizTitle')}</h2>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">{t('bizNameLabel')}</label>
              <input
                type="text"
                required
                value={form.businessName}
                onChange={(e) => setForm({ ...form, businessName: e.target.value })}
                className={`w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none ${darkMode ? 'bg-[#080F20]/80 border-white/15' : 'bg-slate-50 border-slate-300'}`}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">{t('ownerLabel')}</label>
              <input
                type="text"
                value={form.ownerName}
                onChange={(e) => setForm({ ...form, ownerName: e.target.value })}
                className={`w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none ${darkMode ? 'bg-[#080F20]/80 border-white/15' : 'bg-slate-50 border-slate-300'}`}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">Kategori Sektor UMKM</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className={`w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none ${darkMode ? 'bg-[#080F20] border-white/15' : 'bg-slate-50 border-slate-300'}`}
              >
                <option value="Food & Beverage (F&B)">Food & Beverage (F&B)</option>
                <option value="Retail & Commerce">Retail & Commerce</option>
                <option value="Fashion & Kriya">Fashion & Kriya</option>
                <option value="Jasa & Konsultan">Jasa & Konsultan</option>
                <option value="Teknologi & Startup">Teknologi & Startup</option>
                <option value="Agribisnis & Manufaktur">Agribisnis & Manufaktur</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Saldo Kas Awal (Opening Balance IDR)</label>
              <input
                type="number"
                value={form.openingBalance}
                onChange={(e) => setForm({ ...form, openingBalance: Number(e.target.value) })}
                className={`w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none ${darkMode ? 'bg-[#080F20]/80 border-white/15' : 'bg-slate-50 border-slate-300'}`}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">Deskripsi Usaha</label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className={`w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none ${darkMode ? 'bg-[#080F20]/80 border-white/15' : 'bg-slate-50 border-slate-300'}`}
            />
          </div>

          <button
            type="submit"
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#3478F6] to-[#28DDF5] text-white font-bold text-sm shadow-lg cursor-pointer"
          >
            {t('setSaveBtn')}
          </button>
        </form>
      </Tilt3DCard>

      <div className="lg:col-span-5 space-y-6">
        <Tilt3DCard glowColor="blue" darkMode={darkMode}>
          <h3 className="text-base font-bold mb-3">{t('setAccountStatus')}</h3>
          <div className="space-y-2.5 text-xs">
            <div className="flex justify-between py-2 border-b border-white/10">
              <span className="text-[#AAB5C8]">Mode:</span>
              <span className="font-bold text-[#28D99B]">
                {authMode === 'firebase' ? 'Firebase Cloud Persistent' : 'Demo UMKM Interactive Session'}
              </span>
            </div>
            {firebaseUser && (
              <div className="flex justify-between py-2 border-b border-white/10">
                <span className="text-[#AAB5C8]">Email:</span>
                <span className="font-semibold">{firebaseUser.email}</span>
              </div>
            )}
            <div className="flex justify-between py-2 border-b border-white/10">
              <span className="text-[#AAB5C8]">Currency:</span>
              <span className="font-bold">IDR (Rupiah Indonesia)</span>
            </div>
          </div>

          <div className="mt-5 space-y-2.5">
            <div className="w-full py-2.5 px-4 rounded-xl border border-[#28DDF5]/30 text-xs font-bold flex items-center justify-between">
              <span className="flex items-center gap-2"><Globe className="w-4 h-4 text-[#28DDF5]" /> {t('setLangLabel')}</span>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => toggleLanguage('id')}
                  className={`px-2.5 py-1 rounded-lg cursor-pointer ${lang === 'id' ? 'bg-[#3478F6] text-white' : 'text-[#AAB5C8]'}`}
                >
                  Indonesia (ID)
                </button>
                <button
                  type="button"
                  onClick={() => toggleLanguage('en')}
                  className={`px-2.5 py-1 rounded-lg cursor-pointer ${lang === 'en' ? 'bg-[#3478F6] text-white' : 'text-[#AAB5C8]'}`}
                >
                  English (EN)
                </button>
              </div>
            </div>

            <button
              onClick={() => setDarkMode(!darkMode)}
              className="w-full py-2.5 px-4 rounded-xl border border-[#28DDF5]/30 text-xs font-bold flex items-center justify-between cursor-pointer"
            >
              <span>Theme</span>
              <span className="text-[#28DDF5]">{darkMode ? t('darkModeLabel') : t('lightModeLabel')}</span>
            </button>

            <button
              onClick={onLoadDemo}
              className="w-full py-2.5 px-4 rounded-xl bg-[#28D99B]/15 border border-[#28D99B]/40 text-[#28D99B] text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" /> {t('setReloadDemo')}
            </button>

            <button
              onClick={onLogout}
              className="w-full py-2.5 px-4 rounded-xl bg-[#FF647C]/15 border border-[#FF647C]/40 text-[#FF647C] text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
            >
              <LogOut className="w-4 h-4" /> {t('logoutBtn')}
            </button>
          </div>
        </Tilt3DCard>
      </div>
    </div>
  );
}