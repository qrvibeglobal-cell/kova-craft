"use client";

import Image from "next/image";
import { supabase } from "../lib/supabase";
import {
  Activity,
  ArrowRight,
  Award,
  BadgeCheck,
  BarChart3,
  Check,
  CheckCircle2,
  ChefHat,
  ChevronDown,
  ChevronRight,
  CircleDollarSign,
  ClipboardCheck,
  Coffee,
  Copy,
  Crown,
  Download,
  Globe2,
  HeartHandshake,
  LockKeyhole,
  MapPin,
  Menu,
  Package,
  PlayCircle,
  Plus,
  QrCode,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Store,
  TicketCheck,
  TrendingUp,
  Trophy,
  Upload,
  Users,
  Wallet,
  X,
  Zap,
} from "lucide-react";
import {
  ChangeEvent,
  FormEvent,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

type Language = "EN" | "ES" | "ID" | "FR";
type AppTab = "POS" | "COACH" | "EMPIRE" | "GROW";
type Track =
  | "KOVA WRAP & ROLL"
  | "KOVA COFFEE & TEA"
  | "KOVA BITES"
  | "KOVA TECH";
type Profile = {
  fullName: string;
  cityCountry: string;
  contact: string;
  track: Track;
  referral: string;
  refCode: string;
  mandateAcceptedAt: string;
  ownerId: string;
};
type MenuItem = {
  id: string;
  name: string;
  price: number;
  cost: number;
  source: "HQ" | "LOCAL";
};
type SaleLog = {
  id: string;
  itemName: string;
  quantity: number;
  amount: number;
  createdAt: string;
  location: {
    latitude: number | null;
    longitude: number | null;
    source: "gps" | "mock" | "unavailable";
  };
};
type LeaderboardEntry = { city_country: string; sales_total: number | string; sales_count: number | string };
type InstallPromptEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }> };
type MissionState = {
  mission1: boolean;
  proofImage: string;
  mission2: boolean;
  recipes: string[];
  customItem: { name: string; cost: number; price: number };
  mission3: boolean;
  demoPass: boolean;
};

const STORAGE = {
  profile: "kova.profile.v1",
  ownerId: "kova.owner-id.v1",
  language: "kova.language.v1",
  missions: "kova.missions.v1",
  sales: "kova.sales.v1",
  menu: "kova.menu.v1",
  invites: "kova.invites.v1",
  simulatorItems: "kova.simulator.items.v1",
  simulatorPrice: "kova.simulator.price.v1",
  activeTab: "kova.activeTab.v1",
};

const DEFAULT_MISSIONS: MissionState = {
  mission1: false,
  proofImage: "",
  mission2: false,
  recipes: [],
  customItem: { name: "", cost: 0, price: 0 },
  mission3: false,
  demoPass: false,
};

const RECIPES: MenuItem[] = [
  { id: "crispy-wrap", name: "KOVA Crispy Chicken Wrap", price: 4.5, cost: 1.65, source: "HQ" },
  { id: "craft-latte", name: "KOVA Iced Craft Latte", price: 3.5, cost: 1.1, source: "HQ" },
  { id: "crunchy-bites", name: "KOVA Crunchy Bites", price: 3, cost: 0.95, source: "HQ" },
];

const COPY: Record<Language, Record<string, string>> = {
  EN: {
    landing: "Landing Page",
    ownerApp: "Owner App",
    goodDay: "Good day",
    freeBadge: "$0 FRANCHISE FEE • 100% FREE STARTER LICENSE",
    heroTitle: "Start Your Own Brand for $0 Today.",
    heroSub: "Turn a $50 street stall into a Starbucks-level brand in 72 hours. Get print-ready luxury logo files + the KOVA AI Store Manager App completely FREE. You only pay about $5 at your local print shop.",
    claim: "Claim Free Brand License ($0)",
    simulator: "Your daily profit, in real numbers",
    simulatorSub: "Adjust your daily sales and selling price to see the estimate.",
    itemsSold: "Daily items sold",
    pricePerItem: "Price per item",
    dailyRevenue: "Daily revenue",
    ingredientCost: "Ingredient & cup cost (25%)",
    takeHome: "Net daily take-home estimate",
    before: "Unbranded street stall",
    after: "KOVA CRAFT partner • $0 license",
    beforeDesc: "Generic packaging. Hard to stand out. Customers compare on price alone.",
    afterDesc: "A consistent identity, branded packaging, QR-led discovery and daily store coaching.",
    registerTitle: "Your KOVA license starts at $0.",
    registerSub: "Create your local owner profile. No franchise fee and no payment details.",
    fullName: "Full name",
    cityCountry: "City & country",
    contact: "WhatsApp / Telegram number",
    businessTrack: "Business track",
    referral: "Referral code (optional)",
    mandate: "I agree to the Terms of Service, confirm I will strictly use official KOVA CRAFT branding (\"Good Days Start Here.\"), and take sole responsibility for food hygiene and local permits.",
    activate: "Activate Free License & Enter Owner App",
    cancel: "Cancel",
    required: "Please complete the required fields and accept the brand mandate.",
    onboarding: "72-hour HQ onboarding mission",
    onboardingSub: "Complete all three missions to unlock the KOVA AI Store Manager.",
    mission1: "DAY 1 · PRINT & BRAND",
    mission2: "DAY 2 · GOLDEN MENU & SUPPLY",
    mission3: "DAY 3 · FIRST 10 SALES",
    mission1Title: "Local print shop execution",
    mission2Title: "Choose your menu and supply route",
    mission3Title: "Complete your first 10 sales",
    printFiles: "Print-ready brand files",
    printNote: "Take these files to a local print shop. Typical starter print spend: about $5; local prices vary.",
    brandMandate: "BRAND MANDATE",
    brandMandateText: "You MUST use the official KOVA CRAFT name and circular logo (\"Good Days Start Here.\") on your apron, cups / bags and stall banner.",
    uploadProof: "Upload a photo of your printed apron & branded packaging",
    uploadHint: "A clear photo showing the KOVA logo on your apron and packaging is required.",
    completeMission: "Complete mission",
    selectRecipes: "Select at least 2 HQ-approved recipes",
    customLocal: "Add 1 custom local item",
    itemName: "Local item name",
    cost: "Unit cost ($)",
    price: "Selling price ($)",
    saveMenu: "Save menu & complete mission",
    affiliateTitle: "Order plain cups & packaging",
    affiliateSub: "Use plain, food-safe supplies and apply your KOVA sticker or sleeve.",
    southeastAsia: "Southeast Asia wholesale",
    africa: "Africa wholesale",
    highTraffic: "Find a safe, legal, high-footfall selling spot.",
    highTrafficSub: "Look for commuter routes, office clusters, campuses and market entrances. Check local vending rules before trading.",
    firstTenRevenue: "Total revenue from your first 10 sales ($)",
    logFirstTen: "Log my first 10 sales",
    fastPass: "Demo Fast-Pass (Skip for Testing)",
    locked: "AI Store Manager locked",
    lockedSub: "Finish the 72-hour HQ missions to open all four tools.",
    pos: "POS",
    coach: "COACH",
    empire: "EMPIRE",
    grow: "GROW",
    todayRevenue: "Today's revenue",
    totalSales: "Total items sold",
    gpsSynced: "HQ GPS Hotspot Synced",
    gpsDemo: "Demo location fallback saved",
    gpsNote: "Your browser asks permission when you record a sale. Coordinates, when available, are attached to the Supabase sales record. If declined, the sale syncs without coordinates.",
    sponsored: "Sponsored partner banner",
    adReady: "Reserved space for a future verified sponsor or ad placement.",
    reserve: "30% restock reserve",
    safeProfit: "Safe take-home estimate",
    coachTitle: "Your store partner",
    restock: "Restock cups & bags",
    coachFallback: "One good shift at a time. Keep your reserve untouched, track every sale and protect tomorrow's opening cash.",
    rank: "Your KOVA rank",
    badges: "Achievement badges",
    leaderboard: "Global & country leaderboard",
    sampleBoard: "Sample board · not live rankings",
    inviteTitle: "Grow the KOVA street network",
    inviteText: "Invite 3 friends to launch free KOVA stalls and unlock the Gold Ambassador Badge + priority review for future programs.",
    copyLink: "Copy invite link",
    copied: "Copied",
    academy: "1-minute street academy",
    menuSaved: "Menu saved",
    profileMissing: "Register a free owner profile to continue.",
    localData: "Owner profile, proof photo and POS transactions sync to Supabase. Local settings and display history remain on this browser; this public-key demo does not provide verified sign-in.",
    legal: "Terms & brand mandate",
    close: "Close",
    salesLogged: "Sale logged",
    noAffiliate: "Marketplace link placeholder — add your tracked affiliate URL in Vercel environment variables.",
    download: "Download",
    copyPrintSpecs: "Copy print checklist",
  },
  ES: {
    landing: "Página principal",
    ownerApp: "App del vendedor",
    goodDay: "Buen día",
    freeBadge: "$0 DE FRANQUICIA • LICENCIA INICIAL 100% GRATIS",
    heroTitle: "Crea tu propia marca por $0 hoy.",
    heroSub: "Convierte un puesto callejero de $50 en una marca de nivel Starbucks en 72 horas. Obtén archivos de logo listos para imprimir y la app KOVA AI Store Manager GRATIS. Solo pagas unos $5 en tu imprenta local.",
    claim: "Solicitar licencia gratis ($0)",
    simulator: "Tu beneficio diario, en cifras",
    simulatorSub: "Ajusta las ventas y el precio para ver una estimación.",
    itemsSold: "Artículos vendidos al día",
    pricePerItem: "Precio por artículo",
    dailyRevenue: "Ingresos diarios",
    ingredientCost: "Ingredientes y vasos (25%)",
    takeHome: "Beneficio diario estimado",
    before: "Puesto sin marca",
    after: "Socio KOVA CRAFT • licencia $0",
    beforeDesc: "Envases genéricos. Difícil destacar. Los clientes solo comparan precios.",
    afterDesc: "Identidad coherente, envases de marca, descubrimiento por QR y asesoría diaria.",
    registerTitle: "Tu licencia KOVA empieza en $0.",
    registerSub: "Crea tu perfil local. Sin cuota de franquicia ni datos de pago.",
    fullName: "Nombre completo",
    cityCountry: "Ciudad y país",
    contact: "Número de WhatsApp / Telegram",
    businessTrack: "Tipo de negocio",
    referral: "Código de referido (opcional)",
    mandate: "Acepto los Términos del Servicio, confirmo que usaré estrictamente la marca oficial KOVA CRAFT (\"Good Days Start Here.\") y asumo toda la responsabilidad por la higiene alimentaria y los permisos locales.",
    activate: "Activar licencia gratis y entrar en la app",
    cancel: "Cancelar",
    required: "Completa los campos obligatorios y acepta el mandato de marca.",
    onboarding: "Misión de incorporación de 72 horas",
    onboardingSub: "Completa las tres misiones para desbloquear KOVA AI Store Manager.",
    mission1: "DÍA 1 · IMPRESIÓN Y MARCA",
    mission2: "DÍA 2 · MENÚ Y SUMINISTROS",
    mission3: "DÍA 3 · PRIMERAS 10 VENTAS",
    mission1Title: "Impresión en tienda local",
    mission2Title: "Elige tu menú y proveedores",
    mission3Title: "Completa tus primeras 10 ventas",
    printFiles: "Archivos de marca para imprimir",
    printNote: "Lleva estos archivos a una imprenta local. El gasto inicial típico ronda los $5; los precios varían.",
    brandMandate: "MANDATO DE MARCA",
    brandMandateText: "DEBES usar el nombre oficial KOVA CRAFT y el logo circular (\"Good Days Start Here.\") en tu delantal, vasos / bolsas y cartel del puesto.",
    uploadProof: "Sube una foto del delantal y los envases impresos",
    uploadHint: "Se requiere una foto clara con el logo KOVA en el delantal y los envases.",
    completeMission: "Completar misión",
    selectRecipes: "Selecciona al menos 2 recetas aprobadas por HQ",
    customLocal: "Añade 1 producto local personalizado",
    itemName: "Nombre del producto local",
    cost: "Costo unitario ($)",
    price: "Precio de venta ($)",
    saveMenu: "Guardar menú y completar misión",
    affiliateTitle: "Pide vasos y envases lisos",
    affiliateSub: "Usa materiales aptos para alimentos y añade tu pegatina KOVA.",
    southeastAsia: "Mayoristas del Sudeste Asiático",
    africa: "Mayoristas de África",
    highTraffic: "Busca un lugar seguro, legal y concurrido.",
    highTrafficSub: "Busca rutas de viajeros, oficinas, campus y mercados. Comprueba las normas locales.",
    firstTenRevenue: "Ingresos totales de tus primeras 10 ventas ($)",
    logFirstTen: "Registrar mis primeras 10 ventas",
    fastPass: "Acceso rápido de demostración (omitir pruebas)",
    locked: "AI Store Manager bloqueado",
    lockedSub: "Completa las misiones de HQ para abrir las cuatro herramientas.",
    pos: "TPV",
    coach: "GUÍA",
    empire: "IMPERIO",
    grow: "CRECER",
    todayRevenue: "Ingresos de hoy",
    totalSales: "Artículos vendidos",
    gpsSynced: "Punto GPS de HQ sincronizado",
    gpsDemo: "Guardada ubicación de demostración",
    gpsNote: "El navegador solicita permiso de ubicación al registrar una venta. Si lo rechazas, se guarda una ubicación de demostración identificada. Los datos permanecen en este dispositivo.",
    sponsored: "Anuncio de socio patrocinador",
    adReady: "Espacio reservado para un patrocinador verificado o anuncio futuro.",
    reserve: "Reserva del 30% para reposición",
    safeProfit: "Estimación segura para llevar a casa",
    coachTitle: "Tu socio de tienda",
    restock: "Reponer vasos y bolsas",
    coachFallback: "Un buen turno a la vez. No toques tu reserva, registra cada venta y protege el efectivo de mañana.",
    rank: "Tu rango KOVA",
    badges: "Insignias de logros",
    leaderboard: "Clasificación global y nacional",
    sampleBoard: "Tabla de ejemplo · no son datos en vivo",
    inviteTitle: "Haz crecer la red KOVA",
    inviteText: "Invita a 3 amigos a abrir puestos KOVA gratis y desbloquea la insignia Gold Ambassador y revisión prioritaria para futuros programas.",
    copyLink: "Copiar enlace de invitación",
    copied: "Copiado",
    academy: "Academia callejera de 1 minuto",
    menuSaved: "Menú guardado",
    profileMissing: "Registra un perfil gratuito para continuar.",
    localData: "El perfil, la foto de prueba y las ventas se sincronizan con Supabase. Los ajustes locales permanecen en este navegador; esta versión no incluye inicio de sesión verificado.",
    legal: "Términos y mandato de marca",
    close: "Cerrar",
    salesLogged: "Venta registrada",
    noAffiliate: "Enlace de marketplace de ejemplo: añade tu URL de afiliado en las variables de Vercel.",
    download: "Descargar",
    copyPrintSpecs: "Copiar lista de impresión",
  },
  ID: {
    landing: "Halaman Utama",
    ownerApp: "Aplikasi Pemilik",
    goodDay: "Selamat datang",
    freeBadge: "BIAYA WARALABA $0 • LISENSI AWAL 100% GRATIS",
    heroTitle: "Mulai merek sendiri seharga $0 hari ini.",
    heroSub: "Ubah kios jalanan $50 menjadi merek berkelas Starbucks dalam 72 jam. Dapatkan file logo siap cetak dan aplikasi KOVA AI Store Manager GRATIS. Anda hanya membayar sekitar $5 di percetakan lokal.",
    claim: "Klaim Lisensi Merek Gratis ($0)",
    simulator: "Estimasi laba harian Anda",
    simulatorSub: "Atur jumlah penjualan dan harga untuk melihat perkiraan.",
    itemsSold: "Barang terjual per hari",
    pricePerItem: "Harga per barang",
    dailyRevenue: "Pendapatan harian",
    ingredientCost: "Bahan & gelas (25%)",
    takeHome: "Estimasi laba bersih harian",
    before: "Kios tanpa merek",
    after: "Mitra KOVA CRAFT • lisensi $0",
    beforeDesc: "Kemasan biasa. Sulit menonjol. Pelanggan hanya membandingkan harga.",
    afterDesc: "Identitas konsisten, kemasan bermerek, penemuan lewat QR, dan panduan harian.",
    registerTitle: "Lisensi KOVA dimulai dari $0.",
    registerSub: "Buat profil pemilik lokal. Tanpa biaya waralaba dan tanpa data pembayaran.",
    fullName: "Nama lengkap",
    cityCountry: "Kota & negara",
    contact: "Nomor WhatsApp / Telegram",
    businessTrack: "Jenis bisnis",
    referral: "Kode referensi (opsional)",
    mandate: "Saya menyetujui Ketentuan Layanan, memastikan akan memakai merek resmi KOVA CRAFT (\"Good Days Start Here.\"), dan bertanggung jawab penuh atas kebersihan makanan serta izin setempat.",
    activate: "Aktifkan Lisensi Gratis & Masuk Aplikasi",
    cancel: "Batal",
    required: "Lengkapi kolom wajib dan setujui mandat merek.",
    onboarding: "Misi orientasi HQ 72 jam",
    onboardingSub: "Selesaikan ketiga misi untuk membuka KOVA AI Store Manager.",
    mission1: "HARI 1 · CETAK & MEREK",
    mission2: "HARI 2 · MENU & PASOKAN",
    mission3: "HARI 3 · 10 PENJUALAN PERTAMA",
    mission1Title: "Eksekusi percetakan lokal",
    mission2Title: "Pilih menu dan jalur pasokan",
    mission3Title: "Selesaikan 10 penjualan pertama",
    printFiles: "File merek siap cetak",
    printNote: "Bawa file ke percetakan lokal. Biaya awal biasanya sekitar $5; harga setempat berbeda.",
    brandMandate: "MANDAT MEREK",
    brandMandateText: "WAJIB gunakan nama resmi KOVA CRAFT dan logo lingkaran (\"Good Days Start Here.\") pada apron, gelas / tas, dan spanduk kios.",
    uploadProof: "Unggah foto apron dan kemasan bermerek yang sudah dicetak",
    uploadHint: "Foto jelas yang memperlihatkan logo KOVA pada apron dan kemasan wajib disertakan.",
    completeMission: "Selesaikan misi",
    selectRecipes: "Pilih minimal 2 resep yang disetujui HQ",
    customLocal: "Tambahkan 1 produk lokal khusus",
    itemName: "Nama produk lokal",
    cost: "Biaya per unit ($)",
    price: "Harga jual ($)",
    saveMenu: "Simpan menu & selesaikan misi",
    affiliateTitle: "Pesan gelas & kemasan polos",
    affiliateSub: "Gunakan bahan aman untuk makanan lalu pasang stiker KOVA.",
    southeastAsia: "Grosir Asia Tenggara",
    africa: "Grosir Afrika",
    highTraffic: "Cari lokasi ramai yang aman dan legal.",
    highTrafficSub: "Cari jalur komuter, kantor, kampus, dan pintu pasar. Periksa aturan pedagang lokal.",
    firstTenRevenue: "Total pendapatan dari 10 penjualan pertama ($)",
    logFirstTen: "Catat 10 penjualan pertama saya",
    fastPass: "Akses Cepat Demo (Lewati untuk Pengujian)",
    locked: "AI Store Manager terkunci",
    lockedSub: "Selesaikan misi HQ untuk membuka keempat alat.",
    pos: "KASIR",
    coach: "PELATIH",
    empire: "EMPIRE",
    grow: "TUMBUH",
    todayRevenue: "Pendapatan hari ini",
    totalSales: "Total barang terjual",
    gpsSynced: "Hotspot GPS HQ tersinkron",
    gpsDemo: "Lokasi demo disimpan",
    gpsNote: "Browser meminta izin lokasi saat Anda mencatat penjualan. Jika ditolak, lokasi demo yang diberi label akan disimpan. Data tetap di perangkat ini.",
    sponsored: "Banner mitra sponsor",
    adReady: "Ruang untuk sponsor terverifikasi atau iklan di masa depan.",
    reserve: "Cadangan stok ulang 30%",
    safeProfit: "Estimasi uang aman dibawa pulang",
    coachTitle: "Mitra toko Anda",
    restock: "Isi ulang gelas & tas",
    coachFallback: "Satu giliran baik setiap saat. Jaga cadangan, catat setiap penjualan, dan lindungi uang untuk buka besok.",
    rank: "Peringkat KOVA Anda",
    badges: "Lencana pencapaian",
    leaderboard: "Papan peringkat global & negara",
    sampleBoard: "Papan contoh · bukan peringkat langsung",
    inviteTitle: "Kembangkan jaringan KOVA",
    inviteText: "Ajak 3 teman membuka kios KOVA gratis dan dapatkan lencana Gold Ambassador serta tinjauan prioritas untuk program mendatang.",
    copyLink: "Salin tautan undangan",
    copied: "Tersalin",
    academy: "Akademi jalanan 1 menit",
    menuSaved: "Menu tersimpan",
    profileMissing: "Daftarkan profil pemilik gratis untuk melanjutkan.",
    localData: "Profil pemilik, foto bukti, dan transaksi POS disinkronkan ke Supabase. Pengaturan lokal tetap di browser; versi ini belum menyediakan login terverifikasi.",
    legal: "Ketentuan & mandat merek",
    close: "Tutup",
    salesLogged: "Penjualan dicatat",
    noAffiliate: "Tautan marketplace contoh — tambahkan URL afiliasi terlacak di variabel Vercel.",
    download: "Unduh",
    copyPrintSpecs: "Salin daftar cetak",
  },
  FR: {
    landing: "Accueil",
    ownerApp: "Application du vendeur",
    goodDay: "Bonjour",
    freeBadge: "FRAIS DE FRANCHISE : 0 $ • LICENCE DE DÉMARRAGE 100 % GRATUITE",
    heroTitle: "Lancez votre propre marque pour 0 $ aujourd'hui.",
    heroSub: "Transformez un stand de rue de 50 $ en une marque de niveau Starbucks en 72 heures. Recevez gratuitement les fichiers du logo prêts à imprimer et l'application KOVA AI Store Manager. Vous ne payez qu'environ 5 $ à l'imprimerie locale.",
    claim: "Obtenir la licence gratuite (0 $)",
    simulator: "Votre bénéfice quotidien en chiffres",
    simulatorSub: "Ajustez les ventes et le prix pour voir une estimation.",
    itemsSold: "Articles vendus par jour",
    pricePerItem: "Prix par article",
    dailyRevenue: "Chiffre d'affaires quotidien",
    ingredientCost: "Ingrédients et gobelets (25 %)",
    takeHome: "Estimation du bénéfice net quotidien",
    before: "Stand sans marque",
    after: "Partenaire KOVA CRAFT • licence 0 $",
    beforeDesc: "Emballages génériques. Difficile de se démarquer. Les clients ne comparent que les prix.",
    afterDesc: "Identité cohérente, emballages de marque, découverte par QR et conseils quotidiens.",
    registerTitle: "Votre licence KOVA commence à 0 $.",
    registerSub: "Créez votre profil local. Aucun frais de franchise ni moyen de paiement.",
    fullName: "Nom complet",
    cityCountry: "Ville et pays",
    contact: "Numéro WhatsApp / Telegram",
    businessTrack: "Type d'activité",
    referral: "Code de parrainage (facultatif)",
    mandate: "J'accepte les conditions d'utilisation, confirme que j'utiliserai strictement la marque officielle KOVA CRAFT (\"Good Days Start Here.\") et assume l'entière responsabilité de l'hygiène alimentaire et des autorisations locales.",
    activate: "Activer la licence gratuite et ouvrir l'application",
    cancel: "Annuler",
    required: "Remplissez les champs obligatoires et acceptez le mandat de marque.",
    onboarding: "Mission d'intégration HQ sur 72 heures",
    onboardingSub: "Terminez les trois missions pour débloquer KOVA AI Store Manager.",
    mission1: "JOUR 1 · IMPRESSION ET MARQUE",
    mission2: "JOUR 2 · MENU ET FOURNISSEURS",
    mission3: "JOUR 3 · 10 PREMIÈRES VENTES",
    mission1Title: "Impression chez un imprimeur local",
    mission2Title: "Choisissez votre menu et vos fournisseurs",
    mission3Title: "Réalisez vos 10 premières ventes",
    printFiles: "Fichiers de marque prêts à imprimer",
    printNote: "Apportez ces fichiers à un imprimeur local. Budget de départ habituel : environ 5 $ ; les prix varient.",
    brandMandate: "MANDAT DE MARQUE",
    brandMandateText: "Vous DEVEZ utiliser le nom officiel KOVA CRAFT et le logo circulaire (\"Good Days Start Here.\") sur votre tablier, vos gobelets / sacs et votre bannière.",
    uploadProof: "Téléversez une photo du tablier et des emballages imprimés",
    uploadHint: "Une photo nette montrant le logo KOVA sur le tablier et les emballages est obligatoire.",
    completeMission: "Terminer la mission",
    selectRecipes: "Sélectionnez au moins 2 recettes approuvées par HQ",
    customLocal: "Ajoutez 1 produit local personnalisé",
    itemName: "Nom du produit local",
    cost: "Coût unitaire ($)",
    price: "Prix de vente ($)",
    saveMenu: "Enregistrer le menu et terminer la mission",
    affiliateTitle: "Commander des gobelets et emballages neutres",
    affiliateSub: "Utilisez des fournitures alimentaires et apposez votre autocollant KOVA.",
    southeastAsia: "Grossistes d'Asie du Sud-Est",
    africa: "Grossistes d'Afrique",
    highTraffic: "Trouvez un emplacement fréquenté, sûr et légal.",
    highTrafficSub: "Ciblez les trajets domicile-travail, bureaux, campus et entrées de marché. Vérifiez les règles locales.",
    firstTenRevenue: "Chiffre d'affaires total des 10 premières ventes ($)",
    logFirstTen: "Enregistrer mes 10 premières ventes",
    fastPass: "Accès démo rapide (ignorer pour tester)",
    locked: "AI Store Manager verrouillé",
    lockedSub: "Terminez les missions HQ pour ouvrir les quatre outils.",
    pos: "CAISSE",
    coach: "COACH",
    empire: "EMPIRE",
    grow: "CROISSANCE",
    todayRevenue: "Chiffre d'affaires du jour",
    totalSales: "Total des articles vendus",
    gpsSynced: "Point GPS HQ synchronisé",
    gpsDemo: "Emplacement de démonstration enregistré",
    gpsNote: "Le navigateur demande l'accès à la localisation lors de l'enregistrement d'une vente. En cas de refus, un emplacement de démonstration clairement indiqué est enregistré. Les données restent sur cet appareil.",
    sponsored: "Bannière de partenaire sponsorisé",
    adReady: "Espace réservé à un futur sponsor vérifié ou à une annonce.",
    reserve: "Réserve de réapprovisionnement de 30 %",
    safeProfit: "Estimation du bénéfice disponible",
    coachTitle: "Votre partenaire de boutique",
    restock: "Réapprovisionner gobelets et sacs",
    coachFallback: "Un bon service à la fois. Préservez votre réserve, notez chaque vente et protégez la trésorerie de demain.",
    rank: "Votre rang KOVA",
    badges: "Badges de réussite",
    leaderboard: "Classement mondial et national",
    sampleBoard: "Tableau exemple · classement non réel",
    inviteTitle: "Développez le réseau KOVA",
    inviteText: "Invitez 3 amis à ouvrir gratuitement un stand KOVA et débloquez le badge Gold Ambassador ainsi qu'un examen prioritaire des futurs programmes.",
    copyLink: "Copier le lien d'invitation",
    copied: "Copié",
    academy: "Académie de rue en 1 minute",
    menuSaved: "Menu enregistré",
    profileMissing: "Créez un profil vendeur gratuit pour continuer.",
    localData: "Le profil, la photo de preuve et les ventes POS sont synchronisés avec Supabase. Les réglages restent dans ce navigateur ; cette version ne comprend pas de connexion vérifiée.",
    legal: "Conditions et mandat de marque",
    close: "Fermer",
    salesLogged: "Vente enregistrée",
    noAffiliate: "Lien marketplace provisoire : ajoutez votre URL affiliée suivie dans les variables d'environnement Vercel.",
    download: "Télécharger",
    copyPrintSpecs: "Copier la liste d’impression",
  },
};

const MARKET_LINKS = {
  shopee: process.env.NEXT_PUBLIC_SHOPEE_WHOLESALE_URL || "https://shopee.com/",
  lazada: process.env.NEXT_PUBLIC_LAZADA_WHOLESALE_URL || "https://www.lazada.com/",
  jumia: process.env.NEXT_PUBLIC_JUMIA_WHOLESALE_URL || "https://www.jumia.com/",
};

function money(value: number, language: Language = "EN") {
  const locale = { EN: "en-US", ES: "es-ES", ID: "id-ID", FR: "fr-FR" }[language];
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(value);
}

function localDateKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function readStorage<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    console.warn(`KOVA storage write failed for ${key}`, error);
    return false;
  }
}

function makeId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return `kova-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function compressImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Unable to read image"));
    reader.onload = () => {
      const image = new window.Image();
      image.onerror = () => reject(new Error("Unable to load image"));
      image.onload = () => {
        const maxEdge = 760;
        const ratio = Math.min(1, maxEdge / Math.max(image.width, image.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(image.width * ratio));
        canvas.height = Math.max(1, Math.round(image.height * ratio));
        const context = canvas.getContext("2d");
        if (!context) return reject(new Error("Image canvas unavailable"));
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        // Aim for roughly 100 KB while preserving enough detail for a brand review.
        let quality = 0.68;
        let result = canvas.toDataURL("image/jpeg", quality);
        while (result.length > 145_000 && quality > 0.32) {
          quality = Math.max(0.32, quality - 0.08);
          result = canvas.toDataURL("image/jpeg", quality);
        }
        if (result.length > 145_000) {
          const shrink = Math.sqrt(145_000 / result.length) * 0.92;
          canvas.width = Math.max(1, Math.round(canvas.width * shrink));
          canvas.height = Math.max(1, Math.round(canvas.height * shrink));
          const resized = document.createElement("canvas");
          resized.width = canvas.width;
          resized.height = canvas.height;
          const resizedContext = resized.getContext("2d");
          if (!resizedContext) return reject(new Error("Image canvas unavailable"));
          resizedContext.drawImage(image, 0, 0, resized.width, resized.height);
          result = resized.toDataURL("image/jpeg", 0.42);
        }
        resolve(result);
      };
      image.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

function getRank(sales: number) {
  if (sales < 100) return { name: "Street Starter", next: 100, start: 0, color: "from-orange-500 to-orange-300" };
  if (sales < 1000) return { name: "Local Hustler", next: 1000, start: 100, color: "from-slate-500 to-slate-300" };
  if (sales < 5000) return { name: "City Boss", next: 5000, start: 1000, color: "from-amber-500 to-yellow-300" };
  return { name: "KOVA Empire", next: 5000, start: 5000, color: "from-neutral-800 to-neutral-500" };
}

export default function HomePage() {
  const [ready, setReady] = useState(false);
  const [language, setLanguage] = useState<Language>("EN");
  const [view, setView] = useState<"landing" | "owner">("landing");
  const [activeTab, setActiveTab] = useState<AppTab>("POS");
  const [profile, setProfile] = useState<Profile | null>(null);
  const [missions, setMissions] = useState<MissionState>(DEFAULT_MISSIONS);
  const [salesLogs, setSalesLogs] = useState<SaleLog[]>([]);
  const [leaderboardData, setLeaderboardData] = useState<LeaderboardEntry[]>([]);
  const [backendStatus, setBackendStatus] = useState<"checking" | "connected" | "offline">("checking");
  const [backendMessage, setBackendMessage] = useState("");
  const [registering, setRegistering] = useState(false);
  const [installPrompt, setInstallPrompt] = useState<InstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [installHelpOpen, setInstallHelpOpen] = useState(false);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [inviteCount, setInviteCount] = useState(0);
  const [registrationOpen, setRegistrationOpen] = useState(false);
  const [termsOpen, setTermsOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const [itemsPerDay, setItemsPerDay] = useState(30);
  const [pricePerItem, setPricePerItem] = useState(2.5);
  const [proofBusy, setProofBusy] = useState(false);
  const [firstTenRevenue, setFirstTenRevenue] = useState("30");
  const [customName, setCustomName] = useState("");
  const [customCost, setCustomCost] = useState("1");
  const [customPrice, setCustomPrice] = useState("2.5");
  const [openLesson, setOpenLesson] = useState<number | null>(null);
  const [inviteCopied, setInviteCopied] = useState(false);
  const [inviteLink, setInviteLink] = useState("https://kovacraft.app/?ref=KOVA123");

  const [formName, setFormName] = useState("");
  const [formCity, setFormCity] = useState("");
  const [formContact, setFormContact] = useState("");
  const [formTrack, setFormTrack] = useState<Track>("KOVA COFFEE & TEA");
  const [formReferral, setFormReferral] = useState("");
  const [mandateAccepted, setMandateAccepted] = useState(false);
  const [formError, setFormError] = useState("");

  const t = useCallback((key: string) => COPY[language][key] || COPY.EN[key] || key, [language]);
  const refreshLeaderboard = useCallback(async () => {
    const { data, error } = await supabase.rpc("get_global_leaderboard");
    if (error) {
      setBackendStatus("offline");
      setBackendMessage(error.message);
      return;
    }
    setLeaderboardData((data || []) as LeaderboardEntry[]);
    setBackendStatus("connected");
    setBackendMessage("");
  }, []);

  const handleInstall = async () => {
    if (installPrompt) {
      try {
        await installPrompt.prompt();
        const choice = await installPrompt.userChoice;
        if (choice.outcome === "accepted") setNotice("KOVA added to your home screen.");
        setInstallPrompt(null);
      } catch {
        setInstallHelpOpen(true);
      }
      return;
    }
    setInstallHelpOpen(true);
  };

  useEffect(() => {
    document.documentElement.lang = { EN: "en", ES: "es", ID: "id", FR: "fr" }[language];
  }, [language]);

  useEffect(() => {
    const initialize = async () => {
      let savedProfile = readStorage<Profile | null>(STORAGE.profile, null);
      const savedOwnerId = readStorage<string>(STORAGE.ownerId, "");
      const savedLanguage = readStorage<Language>(STORAGE.language, "EN");
      const savedMissions = readStorage<MissionState>(STORAGE.missions, DEFAULT_MISSIONS);
      const savedSales = readStorage<SaleLog[]>(STORAGE.sales, []);
      const savedMenu = readStorage<MenuItem[]>(STORAGE.menu, []);
      const savedInvites = readStorage<number>(STORAGE.invites, 0);
      if (savedProfile && !savedProfile.ownerId && savedOwnerId) savedProfile = { ...savedProfile, ownerId: savedOwnerId };
      // Migrate profiles created by the previous local-only build into Supabase once.
      if (savedProfile && !savedProfile.ownerId) {
        const { data, error } = await supabase.rpc("register_owner", {
          p_full_name: savedProfile.fullName,
          p_city_country: savedProfile.cityCountry,
          p_contact: savedProfile.contact,
          p_track: savedProfile.track,
          p_referral_code: savedProfile.referral || null,
        });
        if (!error && typeof data === "string") {
          savedProfile = { ...savedProfile, ownerId: data };
          writeStorage(STORAGE.ownerId, data);
          writeStorage(STORAGE.profile, savedProfile);
        } else {
          setBackendStatus("offline");
          setBackendMessage(error?.message || "Could not migrate the saved owner profile.");
        }
      }
      setProfile(savedProfile);
      setLanguage(savedLanguage);
      setMissions(savedMissions);
      setSalesLogs(savedSales);
      setMenuItems(savedMenu.length ? savedMenu : RECIPES.slice(0, 2));
      setInviteCount(savedInvites);
      setItemsPerDay(readStorage<number>(STORAGE.simulatorItems, 30));
      setPricePerItem(readStorage<number>(STORAGE.simulatorPrice, 2.5));
      setActiveTab(readStorage<AppTab>(STORAGE.activeTab, "POS"));
      if (savedMissions.customItem?.name) {
        setCustomName(savedMissions.customItem.name);
        setCustomCost(String(savedMissions.customItem.cost));
        setCustomPrice(String(savedMissions.customItem.price));
      }
      if (savedProfile) {
        setView("owner");
        setFormName(savedProfile.fullName);
        setFormCity(savedProfile.cityCountry);
        setFormContact(savedProfile.contact);
        setFormTrack(savedProfile.track);
      }
      setReady(true);
    };
    void initialize();
  }, []);

  useEffect(() => {
    if (ready && profile?.ownerId) void refreshLeaderboard();
  }, [ready, profile?.ownerId, refreshLeaderboard]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const standalone = window.matchMedia("(display-mode: standalone)").matches || ("standalone" in navigator && Boolean((navigator as Navigator & { standalone?: boolean }).standalone));
    setIsInstalled(standalone);
    const onBeforeInstall = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as InstallPromptEvent);
    };
    const onInstalled = () => {
      setIsInstalled(true);
      setInstallPrompt(null);
      setInstallHelpOpen(false);
      setNotice("KOVA installed successfully.");
    };
    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onInstalled);
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch((error) => console.warn("KOVA service worker registration failed", error));
    }
    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const code = profile?.refCode || "KOVA123";
      const origin = window.location.origin || "https://kovacraft.app";
      setInviteLink(`${origin}/?ref=${encodeURIComponent(code)}`);
    }
  }, [profile]);

  useEffect(() => {
    if (ready) writeStorage(STORAGE.activeTab, activeTab);
  }, [activeTab, ready]);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(""), 3200);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const totalRevenue = useMemo(() => salesLogs.reduce((sum, log) => sum + log.amount, 0), [salesLogs]);
  const todayRevenue = useMemo(
    () => salesLogs.filter((log) => localDateKey(new Date(log.createdAt)) === localDateKey()).reduce((sum, log) => sum + log.amount, 0),
    [salesLogs],
  );
  const totalSales = useMemo(() => salesLogs.reduce((sum, log) => sum + log.quantity, 0), [salesLogs]);
  const todaySales = useMemo(
    () => salesLogs.filter((log) => localDateKey(new Date(log.createdAt)) === localDateKey()).reduce((sum, log) => sum + log.quantity, 0),
    [salesLogs],
  );
  const restockReserve = todayRevenue * 0.3;
  const safeTakeHome = todayRevenue - restockReserve;
  const rank = getRank(totalSales);
  const rankProgress = rank.name === "KOVA Empire" ? 100 : Math.max(0, Math.min(100, ((totalSales - rank.start) / (rank.next - rank.start)) * 100));
  const unlocked = missions.mission1 && missions.mission2 && missions.mission3;
  const simRevenue = itemsPerDay * pricePerItem;
  const simCost = simRevenue * 0.25;
  const simProfit = simRevenue - simCost;

  const saveMissions = (next: MissionState) => {
    setMissions(next);
    const saved = writeStorage(STORAGE.missions, next);
    if (!saved) setNotice("Browser storage is full. Try a smaller verification photo.");
  };

  const saveSales = (next: SaleLog[]) => {
    setSalesLogs(next);
    const saved = writeStorage(STORAGE.sales, next);
    if (!saved) setNotice("Unable to save sales. Browser storage may be full.");
  };

  const saveMenu = (next: MenuItem[]) => {
    setMenuItems(next);
    writeStorage(STORAGE.menu, next);
  };

  const openOwner = () => {
    if (!profile) {
      setRegistrationOpen(true);
      return;
    }
    setView("owner");
  };

  const submitRegistration = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!formName.trim() || !formCity.trim() || !formContact.trim() || !mandateAccepted) {
      setFormError(t("required"));
      return;
    }
    setRegistering(true);
    setFormError("");
    try {
      const { data, error } = await supabase.rpc("register_owner", {
        p_full_name: formName.trim(),
        p_city_country: formCity.trim(),
        p_contact: formContact.trim(),
        p_track: formTrack,
        p_referral_code: formReferral.trim() || null,
      });
      if (error || typeof data !== "string") {
        throw new Error(error?.message || "Supabase did not return an owner ID. Run the KOVA SQL setup first.");
      }
      const code = `KOVA${data.replaceAll("-", "").slice(0, 8).toUpperCase()}`;
      const next: Profile = {
        fullName: formName.trim(),
        cityCountry: formCity.trim(),
        contact: formContact.trim(),
        track: formTrack,
        referral: formReferral.trim(),
        refCode: code,
        mandateAcceptedAt: new Date().toISOString(),
        ownerId: data,
      };
      setProfile(next);
      writeStorage(STORAGE.profile, next);
      writeStorage(STORAGE.ownerId, data);
      setRegistrationOpen(false);
      setView("owner");
      setActiveTab("POS");
      setBackendStatus("connected");
      setNotice("Your KOVA owner profile is registered with HQ.");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Registration failed.";
      setFormError(`Supabase registration failed: ${message}`);
      setBackendStatus("offline");
    } finally {
      setRegistering(false);
    }
  };

  const onProofUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setNotice("Please select an image file.");
      return;
    }
    setProofBusy(true);
    try {
      if (!profile?.ownerId) throw new Error("Owner ID is missing. Please register again.");
      const data = await compressImage(file);
      const { error } = await supabase
        .from("owners")
        .update({ proof_image_data: data })
        .eq("id", profile.ownerId);
      if (error) throw error;
      const next = { ...missions, proofImage: data };
      saveMissions(next);
      setBackendStatus("connected");
      setNotice(`Verification photo uploaded to KOVA HQ (${Math.round(data.length / 1024)} KB).`);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown upload error";
      setBackendStatus("offline");
      setNotice(`Photo upload failed: ${message}`);
    } finally {
      setProofBusy(false);
      event.target.value = "";
    }
  };

  const toggleRecipe = (id: string) => {
    const selected = missions.recipes.includes(id)
      ? missions.recipes.filter((item) => item !== id)
      : [...missions.recipes, id];
    saveMissions({ ...missions, recipes: selected, mission2: false });
  };

  const completeMission1 = () => {
    if (!missions.proofImage) {
      setNotice("Upload the apron and branded packaging photo first.");
      return;
    }
    saveMissions({ ...missions, mission1: true });
    setNotice("Mission 1 complete. Your compressed brand proof is saved to KOVA HQ and this device.");
  };

  const completeMission2 = () => {
    const name = customName.trim();
    const cost = Number(customCost);
    const price = Number(customPrice);
    if (missions.recipes.length < 2) {
      setNotice("Select at least two HQ-approved recipes.");
      return;
    }
    if (!name || !Number.isFinite(cost) || !Number.isFinite(price) || cost < 0 || price <= 0 || price < cost) {
      setNotice("Add a valid local item. Selling price must cover unit cost.");
      return;
    }
    const custom = { name, cost, price };
    const selectedRecipes = RECIPES.filter((item) => missions.recipes.includes(item.id));
    const nextMenu: MenuItem[] = [
      ...selectedRecipes,
      { id: "local-custom", name, cost, price, source: "LOCAL" },
    ];
    saveMenu(nextMenu);
    saveMissions({ ...missions, customItem: custom, mission2: true });
    setNotice(t("menuSaved"));
  };

  const addFirstTenSales = async () => {
    const revenue = Number(firstTenRevenue);
    if (!Number.isFinite(revenue) || revenue <= 0) {
      setNotice("Enter the actual combined revenue from your first ten sales.");
      return;
    }
    const now = new Date().toISOString();
    const challengeLog: SaleLog = {
      id: makeId(),
      itemName: "First 10 sales challenge",
      quantity: 10,
      amount: revenue,
      createdAt: now,
      location: { latitude: null, longitude: null, source: "unavailable" },
    };
    saveSales([...salesLogs, challengeLog]);
    saveMissions({ ...missions, mission3: true });
    if (profile?.ownerId) {
      const { error } = await supabase.from("owners").update({ mission_completed: true }).eq("id", profile.ownerId);
      if (error) {
        setBackendStatus("offline");
        setNotice(`Mission saved locally; HQ completion sync failed: ${error.message}`);
        return;
      }
      setBackendStatus("connected");
    }
    setNotice("First 10 sales recorded. Street Starter badge unlocked!");
  };

  const demoFastPass = () => {
    const demoCustom = { name: "Local Special", cost: 1, price: 2.5 };
    const menu: MenuItem[] = [
      ...RECIPES.slice(0, 2),
      { id: "local-custom", name: demoCustom.name, cost: demoCustom.cost, price: demoCustom.price, source: "LOCAL" },
    ];
    saveMenu(menu);
    setCustomName(demoCustom.name);
    setCustomCost(String(demoCustom.cost));
    setCustomPrice(String(demoCustom.price));
    saveMissions({
      mission1: true,
      proofImage: missions.proofImage,
      mission2: true,
      recipes: [RECIPES[0].id, RECIPES[1].id],
      customItem: demoCustom,
      mission3: true,
      demoPass: true,
    });
    setActiveTab("POS");
    if (profile?.ownerId) {
      void supabase.from("owners").update({ mission_completed: true }).eq("id", profile.ownerId)
        .then(({ error }) => { if (error) setBackendMessage(error.message); else setBackendStatus("connected"); });
    }
    setNotice("Demo Fast-Pass enabled. No sales were fabricated.");
  };

  const saveSaleWithLocation = (item: MenuItem) => {
    const createdAt = new Date().toISOString();
    const log: SaleLog = {
      id: makeId(),
      itemName: item.name,
      quantity: 1,
      amount: item.price,
      createdAt,
      location: { latitude: null, longitude: null, source: "unavailable" },
    };
    // Update the tactile POS immediately; the HQ insert follows as soon as GPS resolves.
    setSalesLogs((previous) => {
      const next = [...previous, log];
      writeStorage(STORAGE.sales, next);
      return next;
    });
    setNotice(t("salesLogged"));

    const getLocation = () => new Promise<SaleLog["location"]>((resolve) => {
      if (typeof navigator === "undefined" || !navigator.geolocation) {
        resolve({ latitude: null, longitude: null, source: "mock" });
        return;
      }
      navigator.geolocation.getCurrentPosition(
        (position) => resolve({ latitude: position.coords.latitude, longitude: position.coords.longitude, source: "gps" }),
        () => resolve({ latitude: null, longitude: null, source: "mock" }),
        { enableHighAccuracy: false, timeout: 3500, maximumAge: 60_000 },
      );
    });

    void getLocation().then(async (location) => {
      setSalesLogs((previous) => {
        const next = previous.map((entry) => entry.id === log.id ? { ...entry, location } : entry);
        writeStorage(STORAGE.sales, next);
        return next;
      });
      if (!profile?.ownerId) {
        setBackendStatus("offline");
        setNotice("Sale saved on this device, but no Supabase owner ID is linked.");
        return;
      }
      const { error } = await supabase.from("sales_logs").insert({
        owner_id: profile.ownerId,
        city_country: profile.cityCountry,
        item_name: item.name,
        amount: item.price,
        latitude: location.latitude,
        longitude: location.longitude,
      });
      if (error) {
        setBackendStatus("offline");
        setBackendMessage(error.message);
        setNotice(`Sale saved locally; HQ sync failed: ${error.message}`);
      } else {
        setBackendStatus("connected");
        setBackendMessage("");
        setNotice("Sale synced to KOVA HQ.");
        void refreshLeaderboard();
      }
    });
  };

  const copyInvite = async () => {
    try {
      await navigator.clipboard.writeText(inviteLink);
      setInviteCopied(true);
      setNotice(`${t("copied")} — invite link ready.`);
      window.setTimeout(() => setInviteCopied(false), 1800);
    } catch {
      setNotice("Clipboard unavailable. Select and copy the invite link manually.");
    }
  };

  const incrementInviteDemo = () => {
    const next = inviteCount + 1;
    setInviteCount(next);
    writeStorage(STORAGE.invites, next);
    setNotice("Demo referral count updated locally.");
  };

  const downloadCards = [
    { file: "01_KOVA_Stickers_A4.pdf", description: "A4 sticker sheet · 12 circular logo stickers" },
    { file: "02_KOVA_Apron_Logo.png", description: "High-resolution circular logo for apron printing" },
    { file: "03_KOVA_Stall_Banner.pdf", description: "A3 landscape stall banner artwork" },
    { file: "04_KOVA_72H_Playbook.pdf", description: "Three-page 72-hour launch playbook" },
  ];

  const menuForSale = menuItems.length ? menuItems : RECIPES.slice(0, 2);
  const saleDateKeys = new Set(salesLogs.map((log) => localDateKey(new Date(log.createdAt))));
  const currentStreak = (() => {
    const cursor = new Date();
    cursor.setHours(0, 0, 0, 0);
    if (!saleDateKeys.has(localDateKey(cursor))) cursor.setDate(cursor.getDate() - 1);
    let days = 0;
    while (days < 365) {
      const check = new Date(cursor);
      check.setDate(cursor.getDate() - days);
      if (!saleDateKeys.has(localDateKey(check))) break;
      days += 1;
    }
    return days;
  })();
  const badges = [
    { title: "Street Starter", description: "Complete the first 10 sales challenge", earned: missions.mission3, icon: Award },
    { title: "7-Day Streak", description: "Record sales on 7 different days", earned: currentStreak >= 7, icon: Zap },
    { title: "First 100 Sold", description: "Sell 100 items", earned: totalSales >= 100, icon: TicketCheck },
    { title: "Brand Ambassador", description: "Invite 3 new KOVA owners", earned: inviteCount >= 3, icon: Crown },
    { title: "Top 10 City", description: "Future verified city leaderboard badge", earned: false, icon: Trophy },
    { title: "Gold Ambassador", description: "Invite 3 owners and pass HQ review", earned: inviteCount >= 3, icon: Sparkles },
  ];

  const mergedLeaderboard = useMemo(() => {
    const liveRows = leaderboardData.map((row) => ({
      city: `KOVA ${row.city_country.split(",")[0].trim()}`,
      cityKey: row.city_country.toLowerCase(),
      sales: Number(row.sales_count) || 0,
      revenue: Number(row.sales_total) || 0,
      live: true,
      own: Boolean(profile?.cityCountry && profile.cityCountry.toLowerCase() === row.city_country.toLowerCase()),
    }));
    const samples = [
      { city: "KOVA Manila", cityKey: "manila, philippines", sales: 5240, revenue: 0, live: false, own: false },
      { city: "KOVA Jakarta", cityKey: "jakarta, indonesia", sales: 4880, revenue: 0, live: false, own: false },
      { city: "KOVA Lagos", cityKey: "lagos, nigeria", sales: 4120, revenue: 0, live: false, own: false },
    ];
    const combined = [...liveRows];
    for (const sample of samples) {
      if (!combined.some((row) => row.cityKey === sample.cityKey || row.city.toLowerCase() === sample.city.toLowerCase())) combined.push(sample);
    }
    const ownCity = profile?.cityCountry;
    if (ownCity && !combined.some((row) => row.cityKey === ownCity.toLowerCase())) {
      combined.push({ city: `KOVA ${ownCity.split(",")[0].trim()}`, cityKey: ownCity.toLowerCase(), sales: totalSales, revenue: totalRevenue, live: false, own: true });
    }
    return combined.sort((a, b) => b.sales - a.sales).slice(0, 6);
  }, [leaderboardData, profile, totalSales, totalRevenue]);
  const coachMessage = (() => {
    if (language === "ES") return `Buen trabajo, ${profile?.fullName || "socio"}. Hoy ingresaste ${money(todayRevenue, language)}. Aparta ${money(restockReserve, language)} para reponer mañana. Protege ese dinero antes de retirar beneficios.`;
    if (language === "ID") return `Kerja bagus, ${profile?.fullName || "mitra"}. Pendapatan hari ini ${money(todayRevenue, language)}. Sisihkan ${money(restockReserve, language)} untuk stok besok sebelum mengambil keuntungan.`;
    if (language === "FR") return `Beau travail, ${profile?.fullName || "partenaire"}. Vous avez encaissé ${money(todayRevenue, language)} aujourd'hui. Mettez ${money(restockReserve, language)} de côté pour le réapprovisionnement de demain avant tout retrait.`;
    return `Strong work, ${profile?.fullName || "partner"}. You brought in ${money(todayRevenue, language)} today. Set aside ${money(restockReserve, language)} for tomorrow's restock before taking money home.`;
  })();

  const languagePills = (
    <div className="flex items-center gap-1 rounded-full border border-neutral-200 bg-white p-1 shadow-sm" aria-label="Language selector">
      {(["EN", "ES", "ID", "FR"] as Language[]).map((lang) => (
        <button
          key={lang}
          onClick={() => {
            setLanguage(lang);
            writeStorage(STORAGE.language, lang);
          }}
          className={`rounded-full px-3 py-1.5 text-[11px] font-bold tracking-[0.12em] transition ${language === lang ? "bg-[#0A0A0A] text-white" : "text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900"}`}
          aria-pressed={language === lang}
        >
          {lang}
        </button>
      ))}
    </div>
  );

  const topNavigation = (
    <header className="sticky top-0 z-40 border-b border-neutral-200/80 bg-white/95 backdrop-blur-xl">
      <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <button onClick={() => setView("landing")} className="flex min-w-0 items-center gap-3 text-left" aria-label="KOVA home">
          <Image src="/kova-logo.png" alt="KOVA circular crown and steam logo" width={52} height={52} priority className="h-11 w-11 rounded-full object-cover sm:h-12 sm:w-12" />
          <span className="block min-w-0">
            <span className="block text-[18px] font-black leading-none tracking-[0.1em] text-[#0A0A0A]">KOVA</span>
            <span className="mt-1 block text-[9px] font-semibold tracking-[0.25em] text-neutral-500">KOVA CRAFT</span>
          </span>
        </button>
        <div className="hidden sm:block">{languagePills}</div>
        <div className="flex items-center gap-2">
          <div className="hidden sm:flex rounded-full border border-neutral-200 p-1">
            <button onClick={() => setView("landing")} className={`rounded-full px-3 py-2 text-xs font-semibold transition ${view === "landing" ? "bg-neutral-100 text-black" : "text-neutral-500 hover:text-black"}`}>{t("landing")}</button>
            <button onClick={openOwner} className={`rounded-full px-3 py-2 text-xs font-semibold transition ${view === "owner" ? "bg-neutral-100 text-black" : "text-neutral-500 hover:text-black"}`}>{t("ownerApp")}</button>
          </div>
          <button onClick={() => setRegistrationOpen(true)} className="rounded-full bg-[#0A0A0A] px-4 py-2.5 text-[11px] font-bold tracking-wide text-white transition hover:bg-neutral-700 sm:hidden">$0 FREE</button>
        </div>
      </div>
      <div className="flex items-center justify-between border-t border-neutral-100 px-4 py-2 sm:hidden">
        <span className="text-[10px] font-semibold uppercase tracking-[0.15em] text-neutral-400">Language</span>
        {languagePills}
        <div className="flex gap-1 rounded-full bg-neutral-100 p-1">
          <button onClick={() => setView("landing")} className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${view === "landing" ? "bg-white text-black shadow-sm" : "text-neutral-500"}`}>Home</button>
          <button onClick={openOwner} className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${view === "owner" ? "bg-white text-black shadow-sm" : "text-neutral-500"}`}>App</button>
        </div>
      </div>
    </header>
  );

  const registrationModal = registrationOpen ? (
    <div className="fixed inset-0 z-[80] flex items-center justify-center overflow-y-auto bg-black/60 px-3 py-8 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="registration-title">
      <div className="relative my-auto w-full max-w-xl rounded-[28px] bg-white p-6 shadow-2xl sm:p-8">
        <button onClick={() => setRegistrationOpen(false)} className="absolute right-5 top-5 rounded-full p-2 text-neutral-400 hover:bg-neutral-100 hover:text-black" aria-label="Close registration"><X size={18} /></button>
        <div className="mb-5 flex items-center gap-3">
          <Image src="/kova-logo.png" alt="KOVA logo" width={54} height={54} className="h-12 w-12 rounded-full" />
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#FF4D00]">100% FREE STARTER LICENSE</p>
            <h2 id="registration-title" className="mt-1 text-2xl font-black tracking-tight text-[#0A0A0A]">{t("registerTitle")}</h2>
          </div>
        </div>
        <p className="mb-6 text-sm leading-6 text-neutral-500">{t("registerSub")}</p>
        <form onSubmit={submitRegistration} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block sm:col-span-1">
              <span className="mb-1.5 block text-xs font-bold text-neutral-700">{t("fullName")} *</span>
              <input value={formName} onChange={(e) => setFormName(e.target.value)} required autoComplete="name" className="w-full rounded-xl border border-neutral-200 bg-[#F5F5F4] px-4 py-3 text-sm outline-none transition focus:border-[#FF4D00] focus:bg-white" placeholder="Alex Morgan" />
            </label>
            <label className="block sm:col-span-1">
              <span className="mb-1.5 block text-xs font-bold text-neutral-700">{t("cityCountry")} *</span>
              <input value={formCity} onChange={(e) => setFormCity(e.target.value)} required autoComplete="address-level2" className="w-full rounded-xl border border-neutral-200 bg-[#F5F5F4] px-4 py-3 text-sm outline-none transition focus:border-[#FF4D00] focus:bg-white" placeholder="Manila, Philippines" />
            </label>
            <label className="block sm:col-span-2">
              <span className="mb-1.5 block text-xs font-bold text-neutral-700">{t("contact")} *</span>
              <input value={formContact} onChange={(e) => setFormContact(e.target.value)} required autoComplete="tel" className="w-full rounded-xl border border-neutral-200 bg-[#F5F5F4] px-4 py-3 text-sm outline-none transition focus:border-[#FF4D00] focus:bg-white" placeholder="+63 ..." />
            </label>
            <label className="block sm:col-span-2">
              <span className="mb-1.5 block text-xs font-bold text-neutral-700">{t("businessTrack")} *</span>
              <select value={formTrack} onChange={(e) => setFormTrack(e.target.value as Track)} className="w-full rounded-xl border border-neutral-200 bg-[#F5F5F4] px-4 py-3 text-sm outline-none focus:border-[#FF4D00] focus:bg-white">
                <option>KOVA WRAP & ROLL</option>
                <option>KOVA COFFEE & TEA</option>
                <option>KOVA BITES</option>
                <option>KOVA TECH</option>
              </select>
            </label>
            <label className="block sm:col-span-2">
              <span className="mb-1.5 block text-xs font-bold text-neutral-700">{t("referral")}</span>
              <input value={formReferral} onChange={(e) => setFormReferral(e.target.value)} className="w-full rounded-xl border border-neutral-200 bg-[#F5F5F4] px-4 py-3 text-sm outline-none focus:border-[#FF4D00] focus:bg-white" placeholder="KOVA123" />
            </label>
          </div>
          <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-neutral-200 bg-[#F5F5F4] p-4">
            <input type="checkbox" checked={mandateAccepted} onChange={(e) => setMandateAccepted(e.target.checked)} required className="mt-1 h-4 w-4 accent-[#FF4D00]" />
            <span className="text-xs leading-5 text-neutral-600">{t("mandate")} <button type="button" onClick={() => setTermsOpen(true)} className="font-bold text-[#FF4D00] underline underline-offset-2">{t("legal")}</button></span>
          </label>
          {formError && <p role="alert" className="text-xs font-semibold text-red-600">{formError}</p>}
          <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end">
            <button type="button" onClick={() => setRegistrationOpen(false)} className="rounded-full border border-neutral-200 px-5 py-3 text-sm font-bold text-neutral-600 transition hover:bg-neutral-50">{t("cancel")}</button>
            <button type="submit" disabled={registering} className="inline-flex items-center justify-center gap-2 rounded-full bg-[#FF4D00] px-6 py-3 text-sm font-black text-white shadow-lg shadow-orange-500/20 transition hover:bg-[#e74400] disabled:cursor-wait disabled:opacity-60">{registering ? "Registering with HQ…" : t("activate")} <ArrowRight size={16} /></button>
          </div>
          <p className="text-center text-[10px] leading-4 text-neutral-400">No franchise fee. No payment details. Your owner profile is registered in KOVA HQ via Supabase.</p>
        </form>
      </div>
    </div>
  ) : null;

  const termsModal = termsOpen ? (
    <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/60 p-4" role="dialog" aria-modal="true" aria-labelledby="terms-title">
      <div className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-7 shadow-2xl">
        <div className="flex items-center justify-between">
          <h2 id="terms-title" className="text-xl font-black">{t("legal")}</h2>
          <button onClick={() => setTermsOpen(false)} className="rounded-full p-2 hover:bg-neutral-100" aria-label="Close terms"><X size={18} /></button>
        </div>
        <div className="mt-5 space-y-4 text-sm leading-6 text-neutral-600">
          <p><strong className="text-black">Free starter license.</strong> KOVA CRAFT provides the starter brand files and this browser-based owner-app prototype at no charge. This is not a franchise sale, investment offer, loan commitment or guarantee of revenue.</p>
          <p><strong className="text-black">Brand use.</strong> Use the official KOVA CRAFT name, circular logo and “Good Days Start Here.” tagline on the apron, cups / bags and stall banner. Do not alter the emblem or imply HQ approval of unapproved claims.</p>
          <p><strong className="text-black">Vendor responsibility.</strong> The owner is solely responsible for food hygiene, product safety, allergen disclosure, local trading permits, taxes, employment rules and any location permissions.</p>
          <p><strong className="text-black">Supabase data sync.</strong> Owner profile details, compressed proof photos and POS sales are sent to the configured Supabase project. This starter uses a public publishable key and permissive anonymous registration/sales policies; it does not verify owner identity. Do not use this configuration for credit decisions, fraud-sensitive incentives or highly sensitive personal data without adding authentication, abuse controls and a retention policy.</p>
          <p><strong className="text-black">Partners and advertisements.</strong> Marketplace links and sponsor placements may be configured by the platform operator. Availability, prices, delivery, tracking and partner terms are controlled by the third party.</p>
        </div>
        <button onClick={() => setTermsOpen(false)} className="mt-6 w-full rounded-full bg-[#0A0A0A] px-5 py-3 text-sm font-bold text-white">{t("close")}</button>
      </div>
    </div>
  ) : null;

  const landingPage = (
    <main>
      <section className="relative overflow-hidden bg-white">
        <div className="absolute -right-32 -top-40 h-[520px] w-[520px] rounded-full bg-[#F5F5F4] blur-3xl" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 pb-16 pt-14 sm:px-6 sm:pb-24 sm:pt-20 lg:grid-cols-[1.05fr_.95fr] lg:px-8 lg:pt-24">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-white px-3 py-2 text-[9px] font-extrabold tracking-[0.15em] text-neutral-700 shadow-sm sm:text-[10px]">
              <span className="h-2 w-2 rounded-full bg-[#FF4D00]" /> {t("freeBadge")}
            </div>
            <h1 className="mt-7 max-w-2xl text-[42px] font-black leading-[1.03] tracking-[-0.055em] text-[#0A0A0A] sm:text-6xl lg:text-[68px]">{t("heroTitle")}</h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-neutral-500 sm:text-lg sm:leading-8">{t("heroSub")}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <button onClick={() => setRegistrationOpen(true)} className="inline-flex items-center justify-center gap-3 rounded-full bg-[#FF4D00] px-7 py-4 text-sm font-black text-white shadow-xl shadow-orange-500/20 transition hover:-translate-y-0.5 hover:bg-[#e74400]">
                {t("claim")} <ArrowRight size={18} />
              </button>
              <div className="flex items-center gap-2 px-2 text-xs font-semibold text-neutral-400"><ShieldCheck size={15} className="text-neutral-700" /> No franchise fee. No setup charge.</div>
            </div>
            <div className="mt-10 flex flex-wrap gap-x-6 gap-y-3 border-t border-neutral-100 pt-6 text-[10px] font-bold uppercase tracking-[0.16em] text-neutral-400">
              <span className="inline-flex items-center gap-2"><CheckCircle2 size={14} className="text-[#FF4D00]" /> Free brand files</span>
              <span className="inline-flex items-center gap-2"><CheckCircle2 size={14} className="text-[#FF4D00]" /> Owner app included</span>
              <span className="inline-flex items-center gap-2"><CheckCircle2 size={14} className="text-[#FF4D00]" /> Local print only</span>
            </div>
          </div>
          <div className="relative mx-auto w-full max-w-[560px]">
            <div className="absolute -inset-4 rounded-[42px] bg-gradient-to-br from-neutral-100 via-white to-neutral-200" />
            <div className="relative overflow-hidden rounded-[34px] border border-neutral-200 bg-[#F5F5F4] p-4 shadow-2xl shadow-black/10 sm:p-6">
              <div className="flex items-center justify-between px-1 pb-4">
                <div><p className="text-[9px] font-bold uppercase tracking-[0.22em] text-neutral-400">KOVA CRAFT</p><p className="mt-1 text-sm font-black tracking-tight">A better street-side ritual.</p></div>
                <span className="rounded-full bg-white px-3 py-1 text-[9px] font-black uppercase tracking-widest text-[#FF4D00]">$0 License</span>
              </div>
              <div className="grid grid-cols-[1fr_.72fr] gap-3">
                <div className="flex min-h-[275px] flex-col justify-between rounded-[24px] bg-[#0A0A0A] p-5 text-white sm:min-h-[330px] sm:p-7">
                  <div className="flex items-start justify-between"><span className="text-[9px] font-bold uppercase tracking-[0.25em] text-white/50">THE KOVA STANDARD</span><Crown size={19} className="text-white/80" /></div>
                  <Image src="/kova-logo.png" alt="KOVA Good Days Start Here circular emblem" width={190} height={190} className="mx-auto h-36 w-36 rounded-full object-cover ring-4 ring-white/10 sm:h-44 sm:w-44" />
                  <div><p className="text-2xl font-black tracking-[0.08em]">KOVA</p><p className="mt-1 text-[8px] font-bold tracking-[0.25em] text-white/60">GOOD DAYS START HERE.</p></div>
                </div>
                <div className="flex flex-col gap-3">
                  <div className="flex flex-1 flex-col justify-between rounded-[24px] bg-white p-4 shadow-sm sm:p-5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-neutral-100"><Coffee size={18} /></div>
                    <div><p className="text-[9px] font-bold uppercase tracking-widest text-neutral-400">CRAFT LATTE</p><p className="mt-1 text-2xl font-black">$3.50</p><p className="mt-1 text-[10px] text-neutral-400">A daily classic.</p></div>
                  </div>
                  <div className="flex flex-1 flex-col justify-between rounded-[24px] bg-[#FF4D00] p-4 text-white shadow-sm sm:p-5">
                    <QrCode size={22} />
                    <div><p className="text-[9px] font-bold uppercase tracking-widest text-white/65">SCAN. SHARE.</p><p className="mt-1 text-xl font-black leading-tight">Grow your corner.</p><p className="mt-2 text-[10px] text-white/75">One brand. More good days.</p></div>
                  </div>
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between rounded-2xl bg-white px-4 py-3">
                <div className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-green-500" /><span className="text-[10px] font-bold text-neutral-600">Store manager ready</span></div>
                <span className="text-[9px] font-bold uppercase tracking-widest text-neutral-300">KOVA / 001</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[#F5F5F4] px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[.8fr_1.2fr] lg:items-center">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.22em] text-[#FF4D00]">THE SIMPLE MATH</p>
            <h2 className="mt-3 max-w-md text-3xl font-black tracking-[-0.04em] text-[#0A0A0A] sm:text-4xl">{t("simulator")}</h2>
            <p className="mt-4 max-w-md text-sm leading-6 text-neutral-500">{t("simulatorSub")} The estimate assumes ingredient and cup costs equal 25% of revenue. It excludes rent, labour, tax and other overhead.</p>
          </div>
          <div className="rounded-[28px] border border-neutral-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="grid gap-8 sm:grid-cols-2">
              <div>
                <div className="flex items-center justify-between gap-3"><label htmlFor="items-slider" className="text-xs font-bold text-neutral-600">{t("itemsSold")}</label><span className="rounded-full bg-neutral-100 px-3 py-1.5 text-sm font-black tabular-nums">{itemsPerDay}</span></div>
                <input id="items-slider" type="range" min="5" max="200" step="1" value={itemsPerDay} onChange={(e) => { const value = Number(e.target.value); setItemsPerDay(value); writeStorage(STORAGE.simulatorItems, value); }} className="mt-5 w-full accent-[#FF4D00]" />
                <div className="mt-1 flex justify-between text-[10px] text-neutral-300"><span>5</span><span>200</span></div>
              </div>
              <div>
                <div className="flex items-center justify-between gap-3"><label htmlFor="price-slider" className="text-xs font-bold text-neutral-600">{t("pricePerItem")}</label><span className="rounded-full bg-neutral-100 px-3 py-1.5 text-sm font-black tabular-nums">{money(pricePerItem, language)}</span></div>
                <input id="price-slider" type="range" min="1" max="10" step="0.25" value={pricePerItem} onChange={(e) => { const value = Number(e.target.value); setPricePerItem(value); writeStorage(STORAGE.simulatorPrice, value); }} className="mt-5 w-full accent-[#FF4D00]" />
                <div className="mt-1 flex justify-between text-[10px] text-neutral-300"><span>$1</span><span>$10</span></div>
              </div>
            </div>
            <div className="mt-8 grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl bg-[#F5F5F4] p-4"><p className="text-[9px] font-bold uppercase tracking-widest text-neutral-400">{t("dailyRevenue")}</p><p className="mt-2 text-2xl font-black tabular-nums">{money(simRevenue, language)}</p></div>
              <div className="rounded-2xl bg-[#F5F5F4] p-4"><p className="text-[9px] font-bold uppercase tracking-widest text-neutral-400">{t("ingredientCost")}</p><p className="mt-2 text-2xl font-black tabular-nums">{money(simCost, language)}</p></div>
              <div className="rounded-2xl bg-[#0A0A0A] p-4 text-white"><p className="text-[9px] font-bold uppercase tracking-widest text-white/55">{t("takeHome")}</p><p className="mt-2 text-2xl font-black tabular-nums text-[#FF4D00]">{money(simProfit, language)}</p></div>
            </div>
            <p className="mt-4 text-[10px] leading-5 text-neutral-400">Illustrative estimate only. Actual results depend on local prices, demand, permits, operating costs and sales mix. KOVA does not guarantee earnings.</p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div><p className="text-[10px] font-black uppercase tracking-[0.22em] text-[#FF4D00]">A DIFFERENT FIRST IMPRESSION</p><h2 className="mt-3 text-3xl font-black tracking-[-0.04em] sm:text-4xl">One stall. A stronger brand.</h2></div>
          <p className="max-w-sm text-sm leading-6 text-neutral-500">The license is free. Local printing and day-to-day operations remain the owner's responsibility.</p>
        </div>
        <div className="mt-9 grid gap-4 md:grid-cols-2">
          <div className="overflow-hidden rounded-[28px] border border-neutral-200 bg-[#F5F5F4]">
            <div className="flex items-center justify-between border-b border-neutral-200 bg-white px-5 py-4"><span className="text-[10px] font-black uppercase tracking-[0.18em] text-neutral-400">01 / BEFORE</span><span className="rounded-full bg-neutral-100 px-3 py-1 text-[10px] font-bold text-neutral-500">Generic</span></div>
            <div className="relative flex h-60 items-end justify-center overflow-hidden bg-gradient-to-b from-[#d9d9d5] to-[#b9b9b1] p-6">
              <div className="absolute left-8 top-8 h-14 w-28 rotate-[-5deg] rounded border-2 border-dashed border-neutral-500/40 bg-white/50 p-2 text-center text-[10px] font-bold text-neutral-500">COFFEE<br />$1</div>
              <div className="absolute right-8 top-12 flex h-20 w-14 rotate-6 items-center justify-center rounded-lg border border-neutral-500/30 bg-white/75"><ShoppingBag className="text-neutral-400" size={28} /></div>
              <div className="relative w-[80%] rounded-t-2xl border-x-8 border-t-8 border-neutral-600 bg-[#8a8a84] px-5 pb-5 pt-4 shadow-xl"><div className="flex items-end justify-center gap-3"><div className="h-20 w-16 rounded-lg bg-neutral-500"/><div className="h-24 w-16 rounded-lg bg-neutral-400"/><div className="h-16 w-14 rounded-lg bg-neutral-300"/></div><div className="mt-3 h-4 rounded bg-neutral-600"/></div>
            </div>
            <div className="p-6"><h3 className="text-xl font-black">{t("before")}</h3><p className="mt-2 text-sm leading-6 text-neutral-500">{t("beforeDesc")}</p><div className="mt-5 flex flex-wrap gap-2"><span className="rounded-full bg-neutral-100 px-3 py-1.5 text-[10px] font-bold text-neutral-500">No brand recall</span><span className="rounded-full bg-neutral-100 px-3 py-1.5 text-[10px] font-bold text-neutral-500">Price pressure</span><span className="rounded-full bg-neutral-100 px-3 py-1.5 text-[10px] font-bold text-neutral-500">Manual tracking</span></div></div>
          </div>
          <div className="overflow-hidden rounded-[28px] border border-neutral-800 bg-[#0A0A0A] text-white">
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4"><span className="text-[10px] font-black uppercase tracking-[0.18em] text-white/45">02 / AFTER</span><span className="rounded-full bg-[#FF4D00] px-3 py-1 text-[10px] font-black text-white">$0 LICENSE</span></div>
            <div className="relative flex h-60 items-center justify-center overflow-hidden bg-gradient-to-br from-[#292929] via-[#0A0A0A] to-[#343434] p-6">
              <div className="absolute left-6 top-7 rotate-[-7deg] rounded-xl border border-white/15 bg-white/5 p-3"><Image src="/kova-logo.png" alt="KOVA sticker" width={65} height={65} className="rounded-full"/><span className="mt-1 block text-center text-[7px] font-bold tracking-widest text-white/70">KOVA</span></div>
              <div className="absolute right-8 top-8 rotate-6 rounded-xl border border-white/15 bg-white/5 p-3"><Image src="/kova-logo.png" alt="KOVA packaging label" width={54} height={54} className="rounded-full"/><span className="mt-1 block text-center text-[7px] font-bold tracking-widest text-white/70">GOOD DAYS</span></div>
              <div className="relative w-[82%] rounded-t-2xl border-x-8 border-t-8 border-neutral-500 bg-neutral-900 px-5 pb-5 pt-4 shadow-2xl"><div className="absolute -top-10 left-0 right-0 mx-auto flex w-[86%] items-center justify-center rounded-t-xl border border-white/10 bg-black py-2"><Image src="/kova-logo.png" alt="KOVA official stall logo" width={54} height={54} className="rounded-full"/><span className="ml-3 text-sm font-black tracking-[0.2em]">KOVA CRAFT</span></div><div className="mt-5 flex items-end justify-center gap-3"><div className="flex h-20 w-16 items-center justify-center rounded-lg bg-black ring-1 ring-white/10"><Coffee className="text-white" size={25}/></div><div className="flex h-24 w-16 items-center justify-center rounded-lg bg-black ring-1 ring-white/10"><Coffee className="text-white" size={25}/></div><div className="flex h-16 w-14 items-center justify-center rounded-lg bg-black ring-1 ring-white/10"><ShoppingBag className="text-white" size={24}/></div></div><div className="mt-3 h-4 rounded bg-[#FF4D00]"/></div>
            </div>
            <div className="p-6"><h3 className="text-xl font-black">{t("after")}</h3><p className="mt-2 text-sm leading-6 text-white/60">{t("afterDesc")}</p><div className="mt-5 flex flex-wrap gap-2"><span className="rounded-full bg-white/10 px-3 py-1.5 text-[10px] font-bold text-white/75">Brand consistency</span><span className="rounded-full bg-white/10 px-3 py-1.5 text-[10px] font-bold text-white/75">QR discovery</span><span className="rounded-full bg-white/10 px-3 py-1.5 text-[10px] font-bold text-white/75">Daily coaching</span></div></div>
          </div>
        </div>
      </section>

      <section className="bg-[#0A0A0A] px-4 py-16 text-white sm:px-6 sm:py-20 lg:px-8">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 md:flex-row md:items-center">
          <div className="max-w-2xl"><p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#FF4D00]">GOOD DAYS START HERE.</p><h2 className="mt-3 text-3xl font-black tracking-[-0.04em] sm:text-5xl">No franchise fee. Just the next good day.</h2><p className="mt-4 text-sm leading-6 text-white/55">Free starter files and the owner-app prototype. No payment details required.</p></div>
          <button onClick={() => setRegistrationOpen(true)} className="inline-flex shrink-0 items-center gap-3 rounded-full bg-[#FF4D00] px-7 py-4 text-sm font-black text-white transition hover:bg-[#e74400]">{t("claim")} <ArrowRight size={17}/></button>
        </div>
      </section>
    </main>
  );

  const onboardingPage = (
    <section className="bg-[#F5F5F4] px-1 py-2 sm:px-2">
      <div className="mx-auto max-w-5xl">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div><div className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-2 text-[9px] font-black uppercase tracking-[0.18em] text-[#FF4D00]"><LockKeyhole size={13}/> HQ ACTIVATION</div><h1 className="mt-4 text-3xl font-black tracking-[-0.04em] text-[#0A0A0A] sm:text-4xl">{t("onboarding")}</h1><p className="mt-2 max-w-2xl text-sm leading-6 text-neutral-500">{t("onboardingSub")}</p></div>
          <div className="rounded-2xl border border-neutral-200 bg-white px-5 py-4"><p className="text-[9px] font-bold uppercase tracking-widest text-neutral-400">OWNER PROFILE</p><p className="mt-1 text-sm font-black">{profile?.fullName || "KOVA Owner"}</p><p className="mt-0.5 text-xs text-neutral-400">{profile?.cityCountry}</p></div>
        </div>
        <div className="mt-8 grid grid-cols-3 gap-2">
          {[missions.mission1, missions.mission2, missions.mission3].map((done, index) => <div key={index} className="h-1.5 rounded-full bg-neutral-200"><div className={`h-full rounded-full transition-all ${done ? "w-full bg-[#FF4D00]" : "w-0"}`} /></div>)}
        </div>
        <div className="mt-8 space-y-5">
          <section className={`overflow-hidden rounded-[26px] border bg-white shadow-sm ${missions.mission1 ? "border-green-200" : "border-neutral-200"}`}>
            <div className="flex flex-col gap-3 border-b border-neutral-100 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6"><div className="flex items-start gap-3"><div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-neutral-100"><PrinterIcon /></div><div><p className="text-[9px] font-black uppercase tracking-[0.18em] text-[#FF4D00]">{t("mission1")}</p><h2 className="mt-1 text-xl font-black tracking-tight">{t("mission1Title")}</h2></div></div>{missions.mission1 ? <span className="inline-flex items-center gap-1.5 self-start rounded-full bg-green-50 px-3 py-1.5 text-[10px] font-black text-green-700"><CheckCircle2 size={14}/> COMPLETE</span> : <span className="self-start rounded-full bg-neutral-100 px-3 py-1.5 text-[10px] font-bold text-neutral-500">REQUIRED</span>}</div>
            <div className="grid gap-6 p-5 sm:p-6 lg:grid-cols-[1.05fr_.95fr]">
              <div>
                <h3 className="text-xs font-black uppercase tracking-widest text-neutral-500">{t("printFiles")}</h3>
                <div className="mt-3 space-y-2">
                  {downloadCards.map((card) => <div key={card.file} className="flex items-center justify-between gap-3 rounded-2xl border border-neutral-200 p-3"><div className="flex min-w-0 items-center gap-3"><div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F5F5F4] text-neutral-600"><Download size={16}/></div><div className="min-w-0"><p className="truncate text-xs font-bold">{card.file}</p><p className="mt-0.5 text-[10px] text-neutral-400">{card.description}</p></div></div><a href={`/print/${card.file}`} download className="shrink-0 rounded-full bg-neutral-100 px-3 py-2 text-[10px] font-black text-neutral-700 transition hover:bg-neutral-200">{t("download")}</a></div>)}
                </div>
                <p className="mt-3 text-[10px] leading-5 text-neutral-400">{t("printNote")}</p>
                <button onClick={async () => { const checklist = "KOVA CRAFT print checklist\n01_KOVA_Stickers_A4.pdf — print 12 logo stickers on adhesive label stock.\n02_KOVA_Apron_Logo.png — print or embroider the official circular logo on a matte black apron.\n03_KOVA_Stall_Banner.pdf — print A3 landscape banner.\n04_KOVA_72H_Playbook.pdf — print one field playbook.\nKeep logo proportions and black-and-white colours unchanged."; try { await navigator.clipboard.writeText(checklist); setNotice(`${t("copied")} — print checklist ready.`); } catch { setNotice("Clipboard unavailable. Use the four download links above."); } }} className="mt-3 inline-flex items-center gap-2 rounded-full border border-neutral-200 px-4 py-2 text-[10px] font-black text-neutral-600 hover:bg-neutral-50"><Copy size={12}/>{t("copyPrintSpecs")}</button>
                <div className="mt-5 rounded-2xl border border-[#FF4D00]/20 bg-orange-50 p-4"><div className="flex items-center gap-2 text-[10px] font-black tracking-[0.15em] text-[#FF4D00]"><ShieldCheck size={14}/> {t("brandMandate")}</div><p className="mt-2 text-xs font-semibold leading-5 text-neutral-700">{t("brandMandateText")}</p></div>
              </div>
              <div className="rounded-2xl bg-[#F5F5F4] p-4 sm:p-5">
                <div className="flex items-center gap-2"><Upload size={16}/><h3 className="text-sm font-black">{t("uploadProof")}</h3></div>
                <p className="mt-2 text-xs leading-5 text-neutral-500">{t("uploadHint")}</p>
                {missions.proofImage ? <div className="relative mt-4 overflow-hidden rounded-2xl border border-neutral-200 bg-white"><img src={missions.proofImage} alt="Uploaded KOVA apron and branded packaging proof" className="max-h-64 w-full object-contain"/><div className="absolute left-3 top-3 rounded-full bg-green-600 px-3 py-1 text-[9px] font-black text-white">PHOTO ADDED</div></div> : <label className="mt-4 flex min-h-48 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-neutral-300 bg-white px-5 py-8 text-center transition hover:border-[#FF4D00]"><Upload size={26} className="text-neutral-400"/><span className="mt-3 text-xs font-black">Choose verification photo</span><span className="mt-1 text-[10px] text-neutral-400">JPG, PNG or WEBP · compressed on device</span><input type="file" accept="image/*" onChange={onProofUpload} className="sr-only"/></label>}
                {missions.proofImage && <label className="mt-3 inline-flex cursor-pointer items-center gap-2 text-xs font-bold text-neutral-500 underline underline-offset-4">Replace photo<input type="file" accept="image/*" onChange={onProofUpload} className="sr-only"/></label>}
                <button disabled={!missions.proofImage || proofBusy || missions.mission1} onClick={completeMission1} className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-[#0A0A0A] px-5 py-3 text-xs font-black text-white transition hover:bg-neutral-700 disabled:cursor-not-allowed disabled:bg-neutral-300">{proofBusy ? "Processing..." : missions.mission1 ? "Mission 1 completed" : t("completeMission")} <ArrowRight size={14}/></button>
              </div>
            </div>
          </section>

          <section className={`overflow-hidden rounded-[26px] border bg-white shadow-sm ${missions.mission2 ? "border-green-200" : "border-neutral-200"} ${!missions.mission1 ? "opacity-55" : ""}`}>
            <div className="flex flex-col gap-3 border-b border-neutral-100 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6"><div className="flex items-start gap-3"><div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-neutral-100"><ChefHat size={19}/></div><div><p className="text-[9px] font-black uppercase tracking-[0.18em] text-[#FF4D00]">{t("mission2")}</p><h2 className="mt-1 text-xl font-black tracking-tight">{t("mission2Title")}</h2></div></div>{missions.mission2 ? <span className="inline-flex items-center gap-1.5 self-start rounded-full bg-green-50 px-3 py-1.5 text-[10px] font-black text-green-700"><CheckCircle2 size={14}/> COMPLETE</span> : <span className="self-start rounded-full bg-neutral-100 px-3 py-1.5 text-[10px] font-bold text-neutral-500">{missions.mission1 ? "READY" : "LOCKED UNTIL DAY 1"}</span>}</div>
            <div className="grid gap-6 p-5 sm:p-6 lg:grid-cols-2">
              <div>
                <h3 className="text-xs font-black uppercase tracking-widest text-neutral-500">{t("selectRecipes")}</h3>
                <div className="mt-3 space-y-2">
                  {RECIPES.map((recipe) => <label key={recipe.id} className="flex cursor-pointer items-center gap-3 rounded-2xl border border-neutral-200 p-3 transition hover:border-neutral-400"><input type="checkbox" checked={missions.recipes.includes(recipe.id)} disabled={!missions.mission1 || missions.mission2} onChange={() => toggleRecipe(recipe.id)} className="h-4 w-4 accent-[#FF4D00]"/><span className="min-w-0 flex-1"><span className="block text-xs font-bold">{recipe.name}</span><span className="mt-1 block text-[10px] text-neutral-400">Cost {money(recipe.cost)} · Menu {money(recipe.price)}</span></span><span className="rounded-full bg-neutral-100 px-2 py-1 text-[9px] font-black">HQ</span></label>)}
                </div>
              </div>
              <div>
                <h3 className="text-xs font-black uppercase tracking-widest text-neutral-500">{t("customLocal")}</h3>
                <div className="mt-3 space-y-3 rounded-2xl bg-[#F5F5F4] p-4">
                  <label className="block"><span className="mb-1.5 block text-[10px] font-bold text-neutral-600">{t("itemName")}</span><input disabled={!missions.mission1 || missions.mission2} value={customName} onChange={(e) => setCustomName(e.target.value)} placeholder="Local favourite" className="w-full rounded-xl border border-neutral-200 bg-white px-3 py-2.5 text-xs outline-none focus:border-[#FF4D00]"/></label>
                  <div className="grid grid-cols-2 gap-3"><label><span className="mb-1.5 block text-[10px] font-bold text-neutral-600">{t("cost")}</span><input disabled={!missions.mission1 || missions.mission2} type="number" min="0" step="0.01" value={customCost} onChange={(e) => setCustomCost(e.target.value)} className="w-full rounded-xl border border-neutral-200 bg-white px-3 py-2.5 text-xs outline-none focus:border-[#FF4D00]"/></label><label><span className="mb-1.5 block text-[10px] font-bold text-neutral-600">{t("price")}</span><input disabled={!missions.mission1 || missions.mission2} type="number" min="0.01" step="0.01" value={customPrice} onChange={(e) => setCustomPrice(e.target.value)} className="w-full rounded-xl border border-neutral-200 bg-white px-3 py-2.5 text-xs outline-none focus:border-[#FF4D00]"/></label></div>
                  <button disabled={!missions.mission1 || missions.mission2} onClick={completeMission2} className="flex w-full items-center justify-center gap-2 rounded-full bg-[#0A0A0A] px-5 py-3 text-xs font-black text-white transition hover:bg-neutral-700 disabled:bg-neutral-300">{missions.mission2 ? "Menu confirmed" : t("saveMenu")} <ArrowRight size={14}/></button>
                  <p className="text-[9px] leading-4 text-neutral-400">HQ recipes and your local item will appear as POS buttons after onboarding.</p>
                </div>
              </div>
            </div>
            <div className="border-t border-neutral-100 p-5 sm:p-6"><div className="flex flex-col gap-4 rounded-2xl border border-neutral-200 p-4 sm:flex-row sm:items-center sm:justify-between"><div><div className="flex items-center gap-2"><Package size={17}/><h3 className="text-sm font-black">{t("affiliateTitle")}</h3></div><p className="mt-1 text-xs text-neutral-500">{t("affiliateSub")}</p><p className="mt-2 text-[9px] text-neutral-400">{t("noAffiliate")}</p></div><div className="flex shrink-0 flex-wrap gap-2"><a href={MARKET_LINKS.shopee} target="_blank" rel="noopener noreferrer" className="rounded-full border border-neutral-200 px-4 py-2.5 text-[10px] font-black text-neutral-700 hover:bg-neutral-50">Shopee</a><a href={MARKET_LINKS.lazada} target="_blank" rel="noopener noreferrer" className="rounded-full border border-neutral-200 px-4 py-2.5 text-[10px] font-black text-neutral-700 hover:bg-neutral-50">Lazada</a><a href={MARKET_LINKS.jumia} target="_blank" rel="noopener noreferrer" className="rounded-full border border-neutral-200 px-4 py-2.5 text-[10px] font-black text-neutral-700 hover:bg-neutral-50">Jumia</a></div></div></div>
          </section>

          <section className={`overflow-hidden rounded-[26px] border bg-white shadow-sm ${missions.mission3 ? "border-green-200" : "border-neutral-200"} ${!missions.mission2 ? "opacity-55" : ""}`}>
            <div className="flex flex-col gap-3 border-b border-neutral-100 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6"><div className="flex items-start gap-3"><div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-neutral-100"><TicketCheck size={19}/></div><div><p className="text-[9px] font-black uppercase tracking-[0.18em] text-[#FF4D00]">{t("mission3")}</p><h2 className="mt-1 text-xl font-black tracking-tight">{t("mission3Title")}</h2></div></div>{missions.mission3 ? <span className="inline-flex items-center gap-1.5 self-start rounded-full bg-green-50 px-3 py-1.5 text-[10px] font-black text-green-700"><Award size={14}/> STREET STARTER</span> : <span className="self-start rounded-full bg-neutral-100 px-3 py-1.5 text-[10px] font-bold text-neutral-500">{missions.mission2 ? "READY" : "LOCKED UNTIL DAY 2"}</span>}</div>
            <div className="grid gap-5 p-5 sm:grid-cols-[1fr_.8fr] sm:p-6">
              <div><h3 className="text-sm font-black">{t("highTraffic")}</h3><p className="mt-2 text-xs leading-6 text-neutral-500">{t("highTrafficSub")}</p><div className="mt-4 flex flex-wrap gap-2"><span className="rounded-full bg-neutral-100 px-3 py-1.5 text-[10px] font-bold text-neutral-500">Commuter exits</span><span className="rounded-full bg-neutral-100 px-3 py-1.5 text-[10px] font-bold text-neutral-500">Office clusters</span><span className="rounded-full bg-neutral-100 px-3 py-1.5 text-[10px] font-bold text-neutral-500">Campus routes</span><span className="rounded-full bg-neutral-100 px-3 py-1.5 text-[10px] font-bold text-neutral-500">Market gates</span></div></div>
              <div className="rounded-2xl bg-[#F5F5F4] p-4"><label className="block"><span className="mb-1.5 block text-[10px] font-bold text-neutral-600">{t("firstTenRevenue")}</span><div className="flex items-center rounded-xl border border-neutral-200 bg-white px-3"><span className="text-sm text-neutral-400">$</span><input disabled={!missions.mission2 || missions.mission3} type="number" min="0.01" step="0.01" value={firstTenRevenue} onChange={(e) => setFirstTenRevenue(e.target.value)} className="w-full border-0 bg-transparent px-2 py-3 text-sm font-bold outline-none"/></div></label><button disabled={!missions.mission2 || missions.mission3} onClick={addFirstTenSales} className="mt-3 flex w-full items-center justify-center gap-2 rounded-full bg-[#FF4D00] px-5 py-3 text-xs font-black text-white transition hover:bg-[#e74400] disabled:bg-neutral-300">{missions.mission3 ? "10 sales logged" : t("logFirstTen")} <ArrowRight size={14}/></button><p className="mt-2 text-[9px] leading-4 text-neutral-400">Enter your actual combined revenue. This creates one 10-item summary entry; it does not invent ten separate transactions.</p></div>
            </div>
          </section>
        </div>
        {unlocked && <div className="mt-6 flex items-center gap-3 rounded-2xl border border-green-200 bg-green-50 p-4 text-green-800"><BadgeCheck size={22}/><div><p className="text-sm font-black">KOVA AI Store Manager unlocked.</p><p className="mt-0.5 text-xs">All three HQ missions are complete. Your four tools are ready.</p></div><button onClick={() => setActiveTab("POS")} className="ml-auto rounded-full bg-green-700 px-4 py-2 text-[10px] font-black text-white">Open App</button></div>}
        <div className="mt-8 text-center"><button onClick={demoFastPass} className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold text-neutral-400 underline decoration-dashed underline-offset-4 transition hover:text-neutral-700"><Zap size={13}/> {t("fastPass")}</button></div>
      </div>
    </section>
  );

  const posTab = (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-2"><div className="rounded-2xl bg-[#0A0A0A] p-5 text-white"><p className="text-[9px] font-bold uppercase tracking-[0.18em] text-white/45">{t("todayRevenue")}</p><p className="mt-2 text-3xl font-black tabular-nums">{money(todayRevenue, language)}</p><p className="mt-2 text-[10px] text-white/45">{todaySales} items recorded today</p></div><div className="rounded-2xl border border-neutral-200 bg-white p-5"><p className="text-[9px] font-bold uppercase tracking-[0.18em] text-neutral-400">{t("totalSales")}</p><p className="mt-2 text-3xl font-black tabular-nums">{totalSales.toLocaleString()}</p><p className="mt-2 text-[10px] text-neutral-400">All-time recorded items · local history</p></div></div>
      <div><div className="mb-3 flex items-end justify-between"><div><h2 className="text-lg font-black tracking-tight">Tap to register</h2><p className="mt-1 text-xs text-neutral-400">One tap = one sale. Prices are in USD.</p></div><span className="rounded-full bg-green-50 px-3 py-1.5 text-[9px] font-black uppercase tracking-widest text-green-700">POS READY</span></div><div className="grid gap-3 sm:grid-cols-2">{menuForSale.map((item) => <button key={item.id} onClick={() => saveSaleWithLocation(item)} className="group flex min-h-28 items-center justify-between gap-4 rounded-2xl border border-neutral-200 bg-white p-4 text-left transition hover:-translate-y-0.5 hover:border-[#FF4D00] hover:shadow-lg hover:shadow-orange-500/5 active:translate-y-0"><span className="flex min-w-0 items-center gap-3"><span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#F5F5F4] transition group-hover:bg-orange-50"><Coffee size={21} className="text-neutral-700 group-hover:text-[#FF4D00]"/></span><span className="min-w-0"><span className="block text-sm font-black leading-5">{item.name}</span><span className="mt-1 block text-[9px] font-bold uppercase tracking-widest text-neutral-400">{item.source === "HQ" ? "HQ APPROVED" : "LOCAL ITEM"}</span></span></span><span className="shrink-0 text-right"><span className="block text-xl font-black tabular-nums">{money(item.price, language)}</span><span className="mt-1 inline-flex items-center gap-1 text-[9px] font-black text-[#FF4D00]">ADD SALE <Plus size={11}/></span></span></button>)}</div></div>
      <div className="flex items-start gap-3 rounded-2xl border border-blue-100 bg-blue-50 p-4"><MapPin size={17} className="mt-0.5 shrink-0 text-blue-600"/><div><p className="text-xs font-black text-blue-900">{salesLogs.some((log) => log.location.source === "gps") ? t("gpsSynced") : t("gpsDemo")}</p><p className="mt-1 text-[10px] leading-5 text-blue-800/70">{t("gpsNote")}</p></div></div>
      <div className="rounded-2xl border border-neutral-200 bg-white p-5"><div className="flex items-center justify-between gap-3"><div className="flex items-center gap-2"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-neutral-100"><Activity size={17}/></span><div><p className="text-xs font-black">{t("sponsored")}</p><p className="text-[9px] text-neutral-400">PARTNER SLOT 01</p></div></div><span className="rounded-full bg-neutral-100 px-2.5 py-1 text-[8px] font-black uppercase tracking-widest text-neutral-400">AD SPACE</span></div><div className="mt-4 flex min-h-20 items-center justify-center rounded-xl border border-dashed border-neutral-200 bg-[#F5F5F4] px-4 text-center"><div><p className="text-xs font-bold text-neutral-500">{t("adReady")}</p><p className="mt-1 text-[9px] text-neutral-400">No ad network is loaded in this starter build.</p></div></div></div>
    </div>
  );

  const coachTab = (
    <div className="space-y-5">
      <div className="overflow-hidden rounded-[26px] bg-[#0A0A0A] p-6 text-white sm:p-8"><div className="flex items-center gap-2 text-[#FF4D00]"><HeartHandshake size={19}/><span className="text-[9px] font-black uppercase tracking-[0.2em]">{t("coachTitle")}</span></div><p className="mt-5 max-w-2xl text-xl font-bold leading-8 sm:text-2xl">“{coachMessage}”</p><p className="mt-5 text-[10px] font-bold uppercase tracking-widest text-white/40">KOVA DAILY CHECK-IN</p></div>
      <div className="grid gap-3 sm:grid-cols-3"><div className="rounded-2xl border border-neutral-200 bg-white p-5"><p className="text-[9px] font-bold uppercase tracking-widest text-neutral-400">{t("todayRevenue")}</p><p className="mt-2 text-2xl font-black">{money(todayRevenue, language)}</p></div><div className="rounded-2xl border border-neutral-200 bg-white p-5"><p className="text-[9px] font-bold uppercase tracking-widest text-neutral-400">{t("reserve")}</p><p className="mt-2 text-2xl font-black">{money(restockReserve, language)}</p><p className="mt-1 text-[9px] text-neutral-400">Locked for tomorrow's ingredients.</p></div><div className="rounded-2xl bg-[#0A0A0A] p-5 text-white"><p className="text-[9px] font-bold uppercase tracking-widest text-white/45">{t("safeProfit")}</p><p className="mt-2 text-2xl font-black text-[#FF4D00]">{money(safeTakeHome, language)}</p><p className="mt-1 text-[9px] text-white/45">After the 30% reserve, before taxes and other costs.</p></div></div>
      <div className="flex flex-col gap-4 rounded-2xl border border-neutral-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between"><div><div className="flex items-center gap-2"><Package size={17}/><h3 className="text-sm font-black">Protect tomorrow's opening.</h3></div><p className="mt-1 text-xs text-neutral-500">Keep your 30% restock reserve separate from personal cash.</p></div><a href={MARKET_LINKS.shopee} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-2 rounded-full bg-[#FF4D00] px-5 py-3 text-xs font-black text-white hover:bg-[#e74400]">{t("restock")} <ArrowRight size={14}/></a></div>
      <div className="rounded-2xl bg-[#F5F5F4] p-4 text-[10px] leading-5 text-neutral-500">Cash-flow model: the app earmarks 30% of recorded revenue as a restock reserve and labels the remaining 70% as an estimate. It is not an accounting statement and does not deduct rent, wages, fees or taxes.</div>
    </div>
  );

  const empireTab = (
    <div className="space-y-5">
      <div className="rounded-[26px] bg-[#0A0A0A] p-6 text-white sm:p-8"><div className="flex items-center justify-between gap-4"><div><p className="text-[9px] font-black uppercase tracking-[0.2em] text-white/45">{t("rank")}</p><h2 className="mt-2 text-3xl font-black tracking-tight">{rank.name}</h2><p className="mt-1 text-xs text-white/50">{totalSales.toLocaleString()} lifetime items sold</p></div><div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/10"><Crown size={30} className="text-[#FF4D00]"/></div></div><div className="mt-7"><div className="flex justify-between text-[9px] font-bold uppercase tracking-widest text-white/50"><span>{rank.name}</span><span>{rank.name === "KOVA Empire" ? "TOP TIER" : `${rank.next.toLocaleString()} items`}</span></div><div className="mt-2 h-2 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-[#FF4D00] transition-all" style={{ width: `${rankProgress}%` }}/></div><p className="mt-2 text-[10px] text-white/40">{rank.name === "KOVA Empire" ? "Priority access to future KOVA Capital program review. Not a loan promise." : `${Math.max(0, rank.next - totalSales).toLocaleString()} more items to the next rank.`}</p></div></div>
      <div className="rounded-2xl border border-neutral-200 bg-white p-5"><div className="flex items-center justify-between"><h3 className="text-sm font-black">{t("badges")}</h3><span className="text-[10px] font-bold text-neutral-400">{badges.filter((badge) => badge.earned).length} / {badges.length} EARNED</span></div><div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">{badges.map((badge) => { const Icon = badge.icon; return <div key={badge.title} className={`rounded-2xl border p-4 ${badge.earned ? "border-orange-200 bg-orange-50" : "border-neutral-200 bg-neutral-50 opacity-60"}`}><div className={`flex h-9 w-9 items-center justify-center rounded-xl ${badge.earned ? "bg-[#FF4D00] text-white" : "bg-neutral-200 text-neutral-500"}`}><Icon size={17}/></div><p className="mt-3 text-xs font-black">{badge.title}</p><p className="mt-1 text-[9px] leading-4 text-neutral-500">{badge.description}</p><p className={`mt-2 text-[8px] font-black uppercase tracking-widest ${badge.earned ? "text-[#FF4D00]" : "text-neutral-400"}`}>{badge.earned ? "UNLOCKED" : "LOCKED"}</p></div>; })}</div></div>
      <div className="rounded-2xl border border-neutral-200 bg-white p-5"><div className="flex items-center justify-between gap-3"><h3 className="text-sm font-black">{t("leaderboard")}</h3><span className={`rounded-full px-3 py-1.5 text-[8px] font-black uppercase tracking-widest ${backendStatus === "connected" ? "bg-green-50 text-green-700" : "bg-neutral-100 text-neutral-500"}`}>{backendStatus === "connected" ? "LIVE HQ DATA" : "LIVE DATA PENDING"}</span></div><p className="mt-1 text-[10px] text-neutral-400">Live city aggregates from Supabase, supplemented by clearly marked illustrative benchmarks.</p><div className="mt-4 divide-y divide-neutral-100">{mergedLeaderboard.map((row, index) => <div key={row.cityKey} className={`flex items-center gap-3 py-3 ${row.own ? "font-black" : ""}`}><span className="w-8 text-xs font-black text-neutral-300">#{String(index + 1).padStart(2, "0")}</span><span className="flex-1 text-xs">{row.city}{row.own ? <span className="ml-2 rounded-full bg-orange-50 px-2 py-1 text-[8px] font-black text-[#FF4D00]">YOU</span> : null}<span className={`ml-2 rounded-full px-1.5 py-0.5 text-[7px] font-black ${row.live ? "bg-green-50 text-green-700" : "bg-neutral-100 text-neutral-400"}`}>{row.live ? "LIVE" : "BENCHMARK"}</span></span><span className="text-xs tabular-nums text-neutral-500">{row.sales.toLocaleString()} sales</span></div>)}</div>{backendMessage && <p className="mt-2 text-[9px] text-amber-700">Supabase: {backendMessage}</p>}<p className="mt-2 text-[9px] leading-4 text-neutral-400">Benchmark locations are examples, not verified KOVA stores. Live totals are city-wide, not per-vendor rankings.</p></div>
    </div>
  );

  const lessons = [
    { title: "The 60-second opening routine", tag: "STORE SETUP", body: "Wipe the counter, set out clean cups and bags, display the menu clearly, check change and keep handwashing supplies ready. Put the KOVA logo where customers can see it." },
    { title: "Build a signature iced latte", tag: "KOVA COFFEE & TEA", body: "Measure the espresso or coffee concentrate consistently, add chilled milk, ice and the approved syrup portion. Use a clean cup, secure the lid and hand it over with a friendly greeting." },
    { title: "Sell the wrap in one sentence", tag: "KOVA WRAP & ROLL", body: "Lead with the main benefit, state the price clearly and offer one simple add-on. Keep hot food at safe temperatures and use separate tools for raw and ready-to-eat ingredients." },
    { title: "Turn one buyer into a neighbour", tag: "STREET SELLING", body: "Ask permission before sharing a QR card. Invite customers to follow your store page, keep the queue moving and note which menu item sells best by time of day." },
  ];

  const growTab = (
    <div className="space-y-5">
      <div className="overflow-hidden rounded-[26px] bg-[#0A0A0A] p-6 text-white sm:p-8"><div className="flex items-center gap-2 text-[#FF4D00]"><Users size={18}/><span className="text-[9px] font-black uppercase tracking-[0.2em]">KOVA INVITE NETWORK</span></div><h2 className="mt-4 text-2xl font-black tracking-tight">{t("inviteTitle")}</h2><p className="mt-2 max-w-xl text-sm leading-6 text-white/55">{t("inviteText")}</p><div className="mt-6 flex flex-col gap-2 rounded-2xl bg-white/10 p-3 sm:flex-row sm:items-center"><div className="min-w-0 flex-1 truncate px-2 text-xs font-semibold text-white/75">{inviteLink}</div><button onClick={copyInvite} className="inline-flex items-center justify-center gap-2 rounded-full bg-[#FF4D00] px-5 py-3 text-xs font-black text-white hover:bg-[#e74400]"><Copy size={14}/>{inviteCopied ? t("copied") : t("copyLink")}</button></div><div className="mt-5 flex items-center justify-between gap-4"><div><p className="text-[9px] font-bold uppercase tracking-widest text-white/40">DEMO REFERRAL TRACKER</p><p className="mt-1 text-xl font-black">{inviteCount} / 3 friends</p></div><button onClick={incrementInviteDemo} className="rounded-full border border-white/20 px-4 py-2.5 text-[10px] font-bold text-white/75 hover:bg-white/10">+ Add demo referral</button></div><p className="mt-3 text-[9px] text-white/35">Demo counter only. Production referral attribution requires a server-side invite and validation flow.</p></div>
      <div><div className="mb-3 flex items-end justify-between gap-3"><div><h3 className="text-lg font-black tracking-tight">{t("academy")}</h3><p className="mt-1 text-xs text-neutral-400">Short practical guides for the first days.</p></div><span className="rounded-full bg-neutral-100 px-3 py-1.5 text-[9px] font-black text-neutral-500">4 GUIDES</span></div><div className="space-y-2">{lessons.map((lesson, index) => <div key={lesson.title} className="overflow-hidden rounded-2xl border border-neutral-200 bg-white"><button onClick={() => setOpenLesson(openLesson === index ? null : index)} className="flex w-full items-center gap-3 p-4 text-left"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F5F5F4]"><PlayCircle size={19}/></span><span className="min-w-0 flex-1"><span className="block text-[8px] font-black uppercase tracking-widest text-[#FF4D00]">{lesson.tag} · 1 MIN</span><span className="mt-1 block text-sm font-black">{lesson.title}</span></span>{openLesson === index ? <ChevronDown size={17}/> : <ChevronRight size={17}/>}</button>{openLesson === index && <div className="border-t border-neutral-100 bg-[#F5F5F4] px-4 py-4 pl-[68px]"><p className="text-xs leading-6 text-neutral-600">{lesson.body}</p></div>}</div>)}</div></div>
    </div>
  );

  const ownerApp = (
    <main className="min-h-[calc(100vh-76px)] bg-[#F5F5F4] px-4 py-6 pb-32 sm:px-6 sm:py-9 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><div className="flex items-center gap-2"><span className="rounded-full bg-[#0A0A0A] px-3 py-1.5 text-[9px] font-black uppercase tracking-[0.18em] text-white">OWNER HQ</span><span className={`inline-flex items-center gap-1 text-[9px] font-bold uppercase tracking-widest ${backendStatus === "connected" ? "text-green-700" : "text-amber-600"}`}><span className={`h-1.5 w-1.5 rounded-full ${backendStatus === "connected" ? "bg-green-500" : "bg-amber-500"}`}/> {backendStatus === "connected" ? "SUPABASE HQ SYNC" : backendStatus === "checking" ? "CONNECTING HQ" : "HQ SYNC ISSUE"}</span></div><h1 className="mt-3 text-3xl font-black tracking-[-0.04em] text-[#0A0A0A]">{t("goodDay")}, {profile?.fullName?.split(" ")[0] || "partner"}.</h1><p className="mt-1 text-xs text-neutral-500">{profile?.track} <span className="mx-1 text-neutral-300">/</span> {profile?.cityCountry}</p></div><div className="flex flex-wrap items-center gap-2"><div className="rounded-2xl border border-neutral-200 bg-white px-4 py-3"><p className="text-[8px] font-bold uppercase tracking-widest text-neutral-400">YOUR STORE ID</p><p className="mt-1 text-xs font-black">{profile?.refCode}</p></div><button onClick={handleInstall} className="inline-flex items-center gap-2 rounded-full bg-[#FF4D00] px-4 py-3 text-[10px] font-black text-white hover:bg-[#e74400] disabled:opacity-60" disabled={isInstalled}>{isInstalled ? "✓ KOVA Installed" : <><span className="sm:hidden">📲 Install</span><span className="hidden sm:inline">📲 Install KOVA App to Home Screen</span></>}</button><button onClick={() => setView("landing")} className="rounded-full border border-neutral-200 bg-white px-4 py-3 text-[10px] font-bold text-neutral-500 hover:text-black">Public page</button></div></div>
        {installHelpOpen && <div className="mb-5 rounded-2xl border border-neutral-200 bg-white p-5"><div className="flex items-start justify-between gap-3"><div><p className="text-sm font-black">Install KOVA on your home screen</p><p className="mt-2 text-xs leading-5 text-neutral-600">iPhone / iPad: open this site in Safari, tap the Share icon, then choose “Add to Home Screen”. Android: open the browser menu and choose “Install app” or “Add to Home screen”. If the install option is unavailable, use the latest browser and make sure the site is served over HTTPS.</p></div><button onClick={() => setInstallHelpOpen(false)} aria-label="Close install instructions" className="rounded-full p-2 text-neutral-400 hover:bg-neutral-100"><X size={16}/></button></div></div>}
        {!unlocked ? <>{onboardingPage}</> : <>
          <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4">{[{ label: t("todayRevenue"), value: money(todayRevenue, language), icon: CircleDollarSign }, { label: t("totalSales"), value: totalSales.toLocaleString(), icon: ShoppingBag }, { label: t("reserve"), value: money(restockReserve, language), icon: Wallet }, { label: "KOVA RANK", value: rank.name, icon: Trophy }].map((item) => { const Icon = item.icon; return <div key={item.label} className="rounded-2xl border border-neutral-200 bg-white p-4"><div className="flex items-center justify-between"><span className="text-[8px] font-black uppercase tracking-widest text-neutral-400">{item.label}</span><Icon size={15} className="text-neutral-400"/></div><p className="mt-2 truncate text-lg font-black tracking-tight">{item.value}</p></div>; })}</div>
          <div className="grid gap-5 lg:grid-cols-[1fr_280px]">
            <section className="min-w-0 rounded-[26px] border border-neutral-200 bg-white p-4 shadow-sm sm:p-6">
              <div className="mb-5 flex items-center justify-between gap-3"><div><p className="text-[9px] font-black uppercase tracking-[0.2em] text-[#FF4D00]">KOVA AI STORE MANAGER</p><h2 className="mt-1 text-xl font-black tracking-tight">{t(activeTab.toLowerCase())}</h2></div><span className="rounded-full bg-green-50 px-3 py-1.5 text-[9px] font-black uppercase tracking-widest text-green-700">UNLOCKED</span></div>
              {activeTab === "POS" && posTab}
              {activeTab === "COACH" && coachTab}
              {activeTab === "EMPIRE" && empireTab}
              {activeTab === "GROW" && growTab}
            </section>
            <aside className="space-y-4">
              <div className="rounded-[24px] bg-[#0A0A0A] p-5 text-white"><div className="flex items-center gap-2 text-[#FF4D00]"><Crown size={16}/><span className="text-[9px] font-black uppercase tracking-widest">GOOD DAYS START HERE.</span></div><p className="mt-4 text-lg font-black">{rank.name}</p><p className="mt-1 text-[10px] leading-5 text-white/45">Every clean shift builds your store history. Keep your brand consistent and your cash flow disciplined.</p><div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-[#FF4D00]" style={{ width: `${rankProgress}%` }}/></div></div>
              <div className="rounded-[24px] border border-neutral-200 bg-white p-5"><div className="flex items-center gap-2"><ShieldCheck size={17}/><h3 className="text-xs font-black">Your brand mandate</h3></div><p className="mt-2 text-[10px] leading-5 text-neutral-500">Official circular logo, KOVA CRAFT name and “Good Days Start Here.” tagline on apron, packaging and banner.</p><button onClick={() => setTermsOpen(true)} className="mt-3 text-[10px] font-black text-[#FF4D00] underline underline-offset-4">View terms</button></div>
              <div className="rounded-[24px] border border-neutral-200 bg-white p-5"><div className="flex items-center gap-2"><BarChart3 size={17}/><h3 className="text-xs font-black">Store data</h3></div><p className="mt-2 text-[10px] leading-5 text-neutral-500">{t("localData")}</p></div>
            </aside>
          </div>
          <nav className="fixed bottom-3 left-1/2 z-40 flex w-[calc(100%-24px)] max-w-xl -translate-x-1/2 items-center justify-between rounded-full border border-neutral-200 bg-white/95 p-2 shadow-2xl shadow-black/10 backdrop-blur-xl" aria-label="Owner app tabs">{(["POS", "COACH", "EMPIRE", "GROW"] as AppTab[]).map((tab) => { const Icon = { POS: Store, COACH: HeartHandshake, EMPIRE: Trophy, GROW: TrendingUp }[tab]; return <button key={tab} onClick={() => setActiveTab(tab)} className={`flex min-w-0 flex-1 flex-col items-center gap-1 rounded-full px-3 py-2.5 transition ${activeTab === tab ? "bg-[#0A0A0A] text-white" : "text-neutral-400 hover:bg-neutral-100 hover:text-neutral-800"}`}><Icon size={17}/><span className="text-[8px] font-black tracking-[0.13em]">{t(tab.toLowerCase())}</span></button>; })}</nav>
        </>}
      </div>
    </main>
  );

  if (!ready) {
    return <div className="flex min-h-screen items-center justify-center bg-white"><div className="flex flex-col items-center gap-3"><Image src="/kova-logo.png" alt="KOVA" width={64} height={64} className="rounded-full"/><span className="text-[10px] font-black tracking-[0.25em] text-neutral-400">KOVA CRAFT</span></div></div>;
  }

  return (
    <div className="min-h-screen bg-white text-[#0A0A0A] antialiased">
      {topNavigation}
      {view === "landing" ? landingPage : profile ? ownerApp : <main className="flex min-h-[70vh] flex-col items-center justify-center px-5 text-center"><LockKeyhole size={30} className="text-neutral-300"/><h1 className="mt-4 text-2xl font-black">{t("profileMissing")}</h1><button onClick={() => setRegistrationOpen(true)} className="mt-5 rounded-full bg-[#FF4D00] px-6 py-3 text-sm font-black text-white">{t("claim")}</button></main>}
      <footer className="border-t border-neutral-100 bg-white px-4 py-8 sm:px-6 lg:px-8"><div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 sm:flex-row sm:items-center"><div className="flex items-center gap-3"><Image src="/kova-logo.png" alt="KOVA logo" width={34} height={34} className="rounded-full"/><div><p className="text-xs font-black tracking-[0.18em]">KOVA CRAFT</p><p className="mt-1 text-[9px] text-neutral-400">GOOD DAYS START HERE.</p></div></div><p className="max-w-xl text-[9px] leading-5 text-neutral-400">KOVA CRAFT starter platform concept. No earnings, loan or licensing outcome is guaranteed. Vendors remain responsible for permits, hygiene and safe operations.</p><button onClick={() => setTermsOpen(true)} className="self-start text-[10px] font-bold text-neutral-500 underline underline-offset-4 sm:self-auto">{t("legal")}</button></div></footer>
      {registrationModal}
      {termsModal}
      {notice && <div role="status" className="fixed bottom-24 left-1/2 z-[100] w-[calc(100%-32px)] max-w-md -translate-x-1/2 rounded-2xl bg-[#0A0A0A] px-5 py-3 text-center text-xs font-semibold text-white shadow-2xl">{notice}</div>}
    </div>
  );
}

function PrinterIcon() {
  return <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 9V3h12v6M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 14h12v7H6zM18 12h.01"/></svg>;
}
