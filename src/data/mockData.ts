import type { Customer, Machine, ServiceRecord, SparePart } from '../types';

export const FAULT_CODES = [
  { code: 'M01', label: 'M01 — Periyodik Filtre Değişimi & Su Testi' },
  { code: 'M02', label: 'M02 — Periyodik Bakım & Kireç Temizliği' },
  { code: 'E01', label: 'E01 — Su Basınç Düşüklüğü / Pompa Hatası' },
  { code: 'E04', label: 'E04 — Kazan Isıtma / Termostat Arızası' },
  { code: 'E07', label: 'E07 — Akış Sensörü (Flowmeter) Hatası' },
  { code: 'E12', label: 'E12 — Grup Contası / Su Kaçağı' },
  { code: 'E15', label: 'E15 — Solenoid Valf Tıkanıklığı' },
  { code: 'E20', label: 'E20 — Elektronik Kart / Ekran Hatası' },
  { code: 'K01', label: 'K01 — Yeni Makine Kurulum & Devreye Alma' },
];

export const INITIAL_CUSTOMERS: Customer[] = [
  {
    id: 'cust-1',
    name: 'Mocca Roastery — Kadıköy Şubesi',
    contactName: 'Selin Demirtaş',
    phone: '+90 539 497 40 91',
    email: 'selin@moccaroastery.com.tr',
    address: 'Caferağa Mah. Moda Cad. No:48/A',
    district: 'Kadıköy',
    city: 'İstanbul',
    taxNo: '6210489210',
  },
  {
    id: 'cust-2',
    name: 'Bistro Riva — Nişantaşı',
    contactName: 'Emre Karahan',
    phone: '+90 539 497 40 91',
    email: 'emre.karahan@bistroriva.com',
    address: 'Teşvikiye Mah. Abdi İpekçi Cad. No:22',
    district: 'Şişli',
    city: 'İstanbul',
    taxNo: '1740823194',
  },
  {
    id: 'cust-3',
    name: 'Pera Pastanesi & Kafe — Bebek',
    contactName: 'Zeynep Aksoy',
    phone: '+90 539 497 40 91',
    email: 'zeynep@perapastanesi.com.tr',
    address: 'Bebek Mah. Cevdet Paşa Cad. No:74',
    district: 'Beşiktaş',
    city: 'İstanbul',
    taxNo: '7280194502',
  },
  {
    id: 'cust-4',
    name: 'Vadi Plaza Kurumsal Yemek & Kafe',
    contactName: 'Hakan Öztürk',
    phone: '+90 539 497 40 91',
    email: 'h.ozturk@vadiplaza.com.tr',
    address: 'Ayazağa Mah. Azerbaycan Cad. No:3B',
    district: 'Sarıyer',
    city: 'İstanbul',
    taxNo: '9210558301',
  },
];

export const INITIAL_MACHINES: Machine[] = [
  {
    id: 'mach-1',
    qrCode: 'SRV-2026-1042',
    customerId: 'cust-1',
    brand: 'La Marzocco',
    model: 'Linea PB 3 Grup AV',
    serialNumber: 'LM-PB3-240891',
    category: 'Espresso Makinesi',
    installDate: '2025-03-14',
    warrantyEndDate: '2027-03-14',
    status: 'maintenance_due',
    locationNote: 'Ana Bar — Sol Tezgah',
    filterInfo: {
      brandModel: 'Brita Purity C500 Quell ST',
      lastChanged: '2026-06-15',
      cycleMonths: 6,
      nextDueDate: '2026-12-18',
      waterHardness: '14 °dH (Filtre sonrası 4 °dH)',
    },
  },
  {
    id: 'mach-2',
    qrCode: 'SRV-2026-1088',
    customerId: 'cust-1',
    brand: 'Winterhalter',
    model: 'UC-M Tezgah Altı Bulaşık',
    serialNumber: 'WH-UCM-992104',
    category: 'Endüstriyel Bulaşık',
    installDate: '2024-09-02',
    warrantyEndDate: '2026-09-02',
    status: 'active',
    locationNote: 'Bar Arkası Yıkama Bölümü',
    filterInfo: {
      brandModel: 'Winterhalter RoMatik XS',
      lastChanged: '2026-09-10',
      cycleMonths: 6,
      nextDueDate: '2027-03-10',
      waterHardness: '14 °dH (RO Membran Aktif)',
    },
  },
  {
    id: 'mach-3',
    qrCode: 'SRV-2026-2105',
    customerId: 'cust-2',
    brand: 'Victoria Arduino',
    model: 'Black Eagle VA388 2 Grup',
    serialNumber: 'VA-388-550172',
    category: 'Espresso Makinesi',
    installDate: '2025-07-20',
    warrantyEndDate: '2027-07-20',
    status: 'fault',
    locationNote: 'Giriş Bar İstasyonu',
    filterInfo: {
      brandModel: 'BWT Bestmax V Premium',
      lastChanged: '2026-06-25',
      cycleMonths: 6,
      nextDueDate: '2026-12-25',
      waterHardness: '12 °dH (Bypass %30)',
    },
  },
  {
    id: 'mach-4',
    qrCode: 'SRV-2026-3091',
    customerId: 'cust-3',
    brand: 'Scotsman',
    model: 'EC 106 Küp Buz Makinesi',
    serialNumber: 'SC-106-781440',
    category: 'Buz Makinesi',
    installDate: '2025-11-10',
    warrantyEndDate: '2027-11-10',
    status: 'maintenance_due',
    locationNote: 'Soğuk İçecek Tezgahı Altı',
    filterInfo: {
      brandModel: '3M AP3-C765-S Kireç Önleyici',
      lastChanged: '2026-06-22',
      cycleMonths: 6,
      nextDueDate: '2026-12-22',
      waterHardness: '15 °dH',
    },
  },
  {
    id: 'mach-5',
    qrCode: 'SRV-2026-4410',
    customerId: 'cust-4',
    brand: 'Franke',
    model: 'A800 FreshMilk Tam Otomatik',
    serialNumber: 'FR-A800-310992',
    category: 'Tam Otomatik Kahve',
    installDate: '2026-01-18',
    warrantyEndDate: '2028-01-18',
    status: 'active',
    locationNote: '4. Kat Yönetici Lounge',
    filterInfo: {
      brandModel: 'Brita Purity C300 Finest',
      lastChanged: '2026-10-01',
      cycleMonths: 4,
      nextDueDate: '2027-02-01',
      waterHardness: '11 °dH',
    },
  },
];

export const INITIAL_SPARE_PARTS: SparePart[] = [
  { id: 'sp-1', code: 'FLT-C500', name: 'Brita Purity C500 Quell ST Kartuş', category: 'Su Arıtma & Filtre', stock: 14, unitPrice: 3450, unit: 'Adet' },
  { id: 'sp-2', code: 'FLT-BWT', name: 'BWT Bestmax V Filtre Kartuşu', category: 'Su Arıtma & Filtre', stock: 9, unitPrice: 3200, unit: 'Adet' },
  { id: 'sp-3', code: 'CNT-8MM', name: 'Silikon Grup Contası 8mm (LM/VA)', category: 'Conta & Sızdırmazlık', stock: 32, unitPrice: 280, unit: 'Adet' },
  { id: 'sp-4', code: 'DUS-SCR', name: 'Paslanmaz Duş Süzgeci (IMS)', category: 'Grup Parçaları', stock: 18, unitPrice: 650, unit: 'Adet' },
  { id: 'sp-5', code: 'VLF-220', name: '3 Yollu Solenoid Valf 220V Parker', category: 'Valf & Hidrolik', stock: 7, unitPrice: 1850, unit: 'Adet' },
  { id: 'sp-6', code: 'SNS-FLW', name: 'Gicar Akış Sensörü (Flowmeter)', category: 'Elektronik & Sensör', stock: 5, unitPrice: 1420, unit: 'Adet' },
  { id: 'sp-7', code: 'PMP-ROT', name: 'Rotary Su Pompası 200L/h', category: 'Pompa', stock: 4, unitPrice: 4100, unit: 'Adet' },
  { id: 'sp-8', code: 'KMY-DSC', name: 'Profesyonel Kireç Çözücü & Temizlik Seti', category: 'Bakım Kimyasalı', stock: 25, unitPrice: 490, unit: 'Set' },
];

export const INITIAL_SERVICE_RECORDS: ServiceRecord[] = [
  {
    id: 'srv-101',
    recordNo: 'IE-2026-0392',
    machineId: 'mach-1',
    customerId: 'cust-1',
    date: '2026-06-15T10:30:00',
    type: 'filtre_degisimi',
    faultCode: 'M01',
    description:
      '6 aylık periyodik Brita Purity C500 kartuş değişimi yapıldı. Su sertlik ölçümü (4 °dH) doğrulandı, 3 grup contası ve duş süzgeçleri yenilendi. Pompa basıncı 9 bar olarak kalibre edildi.',
    technicianName: 'Ahmet Yılmaz',
    usedParts: [
      { partId: 'sp-1', code: 'FLT-C500', name: 'Brita Purity C500 Quell ST Kartuş', quantity: 1, unitPrice: 3450 },
      { partId: 'sp-3', code: 'CNT-8MM', name: 'Silikon Grup Contası 8mm (LM/VA)', quantity: 3, unitPrice: 280 },
    ],
    beforePhotos: [],
    afterPhotos: [],
    nextMaintenanceDate: '2026-12-18',
    nextMaintenanceNote: '6 Aylık Brita C500 Filtre Değişimi',
    signerName: 'Selin Demirtaş',
    laborCost: 1200,
  },
  {
    id: 'srv-102',
    recordNo: 'IE-2026-0284',
    machineId: 'mach-1',
    customerId: 'cust-1',
    date: '2026-02-08T14:15:00',
    type: 'ariza',
    faultCode: 'E07',
    description:
      '2. grup dozajlama tutarsızlığı şikayeti üzerine akış sensörü söküldü, kireçlenme tespit edilerek yeni Gicar flowmeter ile değiştirildi. Test çekimleri sorunsuz.',
    technicianName: 'Ahmet Yılmaz',
    usedParts: [
      { partId: 'sp-6', code: 'SNS-FLW', name: 'Gicar Akış Sensörü (Flowmeter)', quantity: 1, unitPrice: 1420 },
    ],
    beforePhotos: [],
    afterPhotos: [],
    signerName: 'Selin Demirtaş',
    laborCost: 950,
  },
  {
    id: 'srv-103',
    recordNo: 'IE-2026-0411',
    machineId: 'mach-3',
    customerId: 'cust-2',
    date: '2026-11-12T11:00:00',
    type: 'ariza',
    faultCode: 'E15',
    description:
      '1. grup tahliye valfinde tıkanıklık giderildi, 3 yollu solenoid valf yenilendi. Buhar kazanı emniyet ventili kontrol edildi.',
    technicianName: 'Ahmet Yılmaz',
    usedParts: [
      { partId: 'sp-5', code: 'VLF-220', name: '3 Yollu Solenoid Valf 220V Parker', quantity: 1, unitPrice: 1850 },
    ],
    beforePhotos: [],
    afterPhotos: [],
    nextMaintenanceDate: '2026-12-25',
    nextMaintenanceNote: 'BWT Bestmax V Filtre Değişimi',
    signerName: 'Emre Karahan',
    laborCost: 1100,
  },
];

// Generates clean, realistic offline sample photos (SVG Data URL) for demoing before/after uploads
export function createSamplePhotoDataUrl(label: string, variant: 'before' | 'after'): string {
  const bg = variant === 'before' ? '#1e293b' : '#064e3b';
  const accent = variant === 'before' ? '#f59e0b' : '#10b981';
  const statusText = variant === 'before' ? 'ISLEM ONCESI TESPIT' : 'ISLEM SONRASI KONTROL';
  const detailText =
    variant === 'before'
      ? 'Grup contasi & filtre basinci kontrolu'
      : 'Yeni kartus montaji & 9 Bar test OK';

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${bg}"/>
        <stop offset="100%" stop-color="#0f172a"/>
      </linearGradient>
    </defs>
    <rect width="600" height="400" fill="url(#g)"/>
    <rect x="28" y="28" width="544" height="344" rx="18" fill="none" stroke="${accent}" stroke-width="2" stroke-dasharray="8 6" opacity="0.5"/>
    <circle cx="300" cy="155" r="54" fill="${accent}" opacity="0.16"/>
    <circle cx="300" cy="155" r="34" fill="${accent}" opacity="0.32"/>
    <path d="M286 155 L296 165 L316 143" fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="170" y="232" width="260" height="32" rx="16" fill="${accent}"/>
    <text x="300" y="253" font-family="Inter, Arial, sans-serif" font-size="13" font-weight="700" fill="#0f172a" text-anchor="middle">${statusText}</text>
    <text x="300" y="294" font-family="Inter, Arial, sans-serif" font-size="18" font-weight="700" fill="#f8fafc" text-anchor="middle">${label}</text>
    <text x="300" y="322" font-family="Inter, Arial, sans-serif" font-size="13" fill="#cbd5e1" text-anchor="middle">${detailText}</text>
    <text x="48" y="356" font-family="monospace" font-size="11" fill="#94a3b8">ServisPro Kamera • 21.12.2026</text>
  </svg>`;

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
