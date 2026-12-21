import { useEffect, useMemo, useState } from 'react';
import {
  Home,
  Users,
  QrCode,
  Cpu,
  Package,
  Search,
  Plus,
  Bell,
  ChevronRight,
  Phone,
  MapPin,
  MessageCircle,
  LogOut,
  ArrowLeft,
  AlertTriangle,
  CheckCircle2,
  Droplets,
  Wrench,
  RotateCcw,
  Sparkles,
  Smartphone,
  FileCheck2,
  Building2,
  Signal,
  Wifi,
  BatteryFull,
} from 'lucide-react';
import type {
  Customer,
  Machine,
  ServiceRecord,
  SparePart,
  UserProfile,
} from './types';
import {
  INITIAL_CUSTOMERS,
  INITIAL_MACHINES,
  INITIAL_SERVICE_RECORDS,
  INITIAL_SPARE_PARTS,
} from './data/mockData';
import { LoginScreen } from './components/LoginScreen';
import { QrScannerScreen } from './components/QrScannerScreen';
import { MachineDetailScreen } from './components/MachineDetailScreen';
import { ServiceOrderForm } from './components/ServiceOrderForm';
import { ServiceReportModal } from './components/ServiceReportModal';
import { AddCustomerModal, AddMachineModal } from './components/AddModals';
import { QrCodeImage } from './components/QrCodeImage';

type Tab = 'home' | 'customers' | 'machines' | 'inventory';

const STORAGE_KEY = 'servispro_demo_state_v1';

function daysBetween(targetIso: string) {
  const now = new Date('2026-12-21T12:00:00');
  const target = new Date(targetIso);
  return Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

export function App() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [activeTab, setActiveTab] = useState<Tab>('home');

  // Core data with localStorage persistence
  const [customers, setCustomers] = useState<Customer[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved).customers || INITIAL_CUSTOMERS;
    } catch {}
    return INITIAL_CUSTOMERS;
  });

  const [machines, setMachines] = useState<Machine[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved).machines || INITIAL_MACHINES;
    } catch {}
    return INITIAL_MACHINES;
  });

  const [serviceRecords, setServiceRecords] = useState<ServiceRecord[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved).serviceRecords || INITIAL_SERVICE_RECORDS;
    } catch {}
    return INITIAL_SERVICE_RECORDS;
  });

  const [spareParts, setSpareParts] = useState<SparePart[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved).spareParts || INITIAL_SPARE_PARTS;
    } catch {}
    return INITIAL_SPARE_PARTS;
  });

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ customers, machines, serviceRecords, spareParts })
      );
    } catch {}
  }, [customers, machines, serviceRecords, spareParts]);

  // Navigation overlays
  const [showScanner, setShowScanner] = useState(false);
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);
  const [selectedMachineId, setSelectedMachineId] = useState<string | null>(null);
  const [serviceFormMachineId, setServiceFormMachineId] = useState<string | null>(null);
  const [viewingReport, setViewingReport] = useState<{ record: ServiceRecord; isNew?: boolean } | null>(
    null
  );
  const [showAddCustomer, setShowAddCustomer] = useState(false);
  const [addMachineDefaultCustomer, setAddMachineDefaultCustomer] = useState<string | undefined>(
    undefined
  );
  const [showAddMachine, setShowAddMachine] = useState(false);

  // Search states
  const [customerQuery, setCustomerQuery] = useState('');
  const [machineQuery, setMachineQuery] = useState('');

  // Toast notification
  const [toast, setToast] = useState<string | null>(null);
  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((curr) => (curr === msg ? null : curr)), 3200);
  };

  // Maintenance reminders sorted by urgency
  const maintenanceReminders = useMemo(() => {
    return machines
      .map((m) => ({
        machine: m,
        customer: customers.find((c) => c.id === m.customerId),
        daysLeft: daysBetween(m.filterInfo.nextDueDate),
      }))
      .filter((item) => item.daysLeft <= 45)
      .sort((a, b) => a.daysLeft - b.daysLeft);
  }, [machines, customers]);

  const filteredCustomers = useMemo(() => {
    const q = customerQuery.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.contactName.toLowerCase().includes(q) ||
        c.district.toLowerCase().includes(q)
    );
  }, [customers, customerQuery]);

  const filteredMachines = useMemo(() => {
    const q = machineQuery.trim().toLowerCase();
    if (!q) return machines;
    return machines.filter((m) => {
      const cust = customers.find((c) => c.id === m.customerId);
      return (
        m.brand.toLowerCase().includes(q) ||
        m.model.toLowerCase().includes(q) ||
        m.serialNumber.toLowerCase().includes(q) ||
        m.qrCode.toLowerCase().includes(q) ||
        (cust?.name.toLowerCase().includes(q) ?? false)
      );
    });
  }, [machines, customers, machineQuery]);

  const handleSaveServiceRecord = (record: ServiceRecord) => {
    // 1. Add service record
    setServiceRecords((prev) => [record, ...prev]);

    // 2. Deduct used spare parts from inventory
    if (record.usedParts.length > 0) {
      setSpareParts((prev) =>
        prev.map((sp) => {
          const used = record.usedParts.find((u) => u.partId === sp.id);
          if (!used) return sp;
          return { ...sp, stock: Math.max(0, sp.stock - used.quantity) };
        })
      );
    }

    // 3. Update machine status & next filter/maintenance date
    setMachines((prev) =>
      prev.map((m) => {
        if (m.id !== record.machineId) return m;
        return {
          ...m,
          status: 'active',
          filterInfo: record.nextMaintenanceDate
            ? {
                ...m.filterInfo,
                lastChanged: new Date().toISOString().split('T')[0],
                nextDueDate: record.nextMaintenanceDate,
              }
            : m.filterInfo,
        };
      })
    );

    setServiceFormMachineId(null);
    setViewingReport({ record, isNew: true });
    notify('İş emri kaydedildi ve stok güncellendi!');
  };

  const handleResetDemo = () => {
    localStorage.removeItem(STORAGE_KEY);
    setCustomers(INITIAL_CUSTOMERS);
    setMachines(INITIAL_MACHINES);
    setServiceRecords(INITIAL_SERVICE_RECORDS);
    setSpareParts(INITIAL_SPARE_PARTS);
    setSelectedCustomerId(null);
    setSelectedMachineId(null);
    setServiceFormMachineId(null);
    setViewingReport(null);
    notify('Demo verileri başlangıç haline sıfırlandı.');
  };

  const selectedMachine = machines.find((m) => m.id === selectedMachineId);
  const selectedCustomer = customers.find((c) => c.id === selectedCustomerId);
  const serviceFormMachine = machines.find((m) => m.id === serviceFormMachineId);

  const currentUrl = typeof window !== 'undefined' ? window.location.href : 'https://servispro.demo';

  // Quick demo trigger from desktop sidebar
  const ensureLoggedIn = () => {
    if (!user) {
      setUser({
        name: 'Ahmet Yılmaz',
        role: 'teknisyen',
        roleLabel: 'Kıdemli Saha Teknisyeni',
        email: 'ahmet.yilmaz@servispro.com.tr',
        companyName: 'ServisPro Teknik A.Ş.',
        phone: '+90 532 100 44 78',
      });
    }
  };

  const renderMobileContent = () => {
    if (!user) {
      return <LoginScreen onLogin={(u) => setUser(u)} />;
    }

    if (showScanner) {
      return (
        <QrScannerScreen
          machines={machines}
          customers={customers}
          onClose={() => setShowScanner(false)}
          onScanSuccess={(machineId) => {
            setShowScanner(false);
            setSelectedMachineId(machineId);
            notify('QR Kod doğrulandı — Makine kartı açıldı');
          }}
        />
      );
    }

    if (serviceFormMachine) {
      const cust = customers.find((c) => c.id === serviceFormMachine.customerId) || customers[0];
      return (
        <ServiceOrderForm
          machine={serviceFormMachine}
          customer={cust}
          spareParts={spareParts}
          technicianName={user.name}
          onCancel={() => setServiceFormMachineId(null)}
          onSave={handleSaveServiceRecord}
        />
      );
    }

    if (selectedMachine) {
      const cust = customers.find((c) => c.id === selectedMachine.customerId);
      const recs = serviceRecords.filter((r) => r.machineId === selectedMachine.id);
      return (
        <MachineDetailScreen
          machine={selectedMachine}
          customer={cust}
          records={recs}
          onBack={() => setSelectedMachineId(null)}
          onStartService={() => setServiceFormMachineId(selectedMachine.id)}
          onSelectRecord={(record) => setViewingReport({ record, isNew: false })}
          onOpenCustomer={(cid) => {
            setSelectedMachineId(null);
            setSelectedCustomerId(cid);
            setActiveTab('customers');
          }}
          onNotify={notify}
        />
      );
    }

    if (selectedCustomer && activeTab === 'customers') {
      const custMachines = machines.filter((m) => m.customerId === selectedCustomer.id);
      const cleanPhone = selectedCustomer.phone.replace(/[^\d]/g, '');
      const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        `${selectedCustomer.address}, ${selectedCustomer.district}, ${selectedCustomer.city}`
      )}`;

      return (
        <div className="h-full flex flex-col bg-slate-50 animate-slide-up">
          <div className="bg-slate-900 text-white px-5 pt-4 pb-6 rounded-b-[26px] shrink-0">
            <div className="flex items-center justify-between mb-3">
              <button
                onClick={() => setSelectedCustomerId(null)}
                className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <span className="text-xs font-bold text-slate-300">MÜŞTERİ KARTI</span>
              <div className="w-9" />
            </div>

            <h1 className="font-display text-lg font-extrabold leading-snug">{selectedCustomer.name}</h1>
            <p className="text-xs text-slate-300 mt-1">Yetkili: {selectedCustomer.contactName}</p>
            <p className="text-[11px] text-slate-400 mt-1 flex items-start gap-1">
              <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5 text-blue-400" />
              {selectedCustomer.address}, {selectedCustomer.district}/{selectedCustomer.city}
            </p>

            <div className="grid grid-cols-3 gap-2 mt-4">
              <a
                href={`tel:${selectedCustomer.phone}`}
                className="py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold flex items-center justify-center gap-1.5"
              >
                <Phone className="w-3.5 h-3.5 text-blue-400" />
                Ara
              </a>
              <a
                href={`https://wa.me/${cleanPhone}`}
                target="_blank"
                rel="noreferrer"
                className="py-2.5 rounded-xl bg-emerald-600/90 hover:bg-emerald-600 text-xs font-semibold flex items-center justify-center gap-1.5"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                WhatsApp
              </a>
              <a
                href={mapsUrl}
                target="_blank"
                rel="noreferrer"
                className="py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold flex items-center justify-center gap-1.5"
              >
                <MapPin className="w-3.5 h-3.5 text-amber-400" />
                Konum
              </a>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto no-scrollbar p-4 space-y-3 pb-24">
            <div className="flex items-center justify-between px-1">
              <span className="text-xs font-bold text-slate-700 uppercase">
                Bağlı Makineler ({custMachines.length})
              </span>
              <button
                onClick={() => {
                  setAddMachineDefaultCustomer(selectedCustomer.id);
                  setShowAddMachine(true);
                }}
                className="text-xs font-bold text-blue-600 flex items-center gap-1 bg-blue-50 px-2.5 py-1 rounded-lg"
              >
                <Plus className="w-3.5 h-3.5" />
                Makine Ekle
              </button>
            </div>

            {custMachines.length === 0 ? (
              <div className="bg-white rounded-2xl p-6 text-center text-xs text-slate-500 border border-slate-200">
                Bu müşteriye bağlı makine henüz yok.
              </div>
            ) : (
              custMachines.map((m) => (
                <button
                  key={m.id}
                  onClick={() => setSelectedMachineId(m.id)}
                  className="w-full bg-white p-3.5 rounded-2xl border border-slate-200/80 hover:border-blue-400 transition-all flex items-center gap-3 text-left shadow-2xs"
                >
                  <div className="w-11 h-11 rounded-xl bg-slate-900 text-white flex items-center justify-center shrink-0">
                    <QrCode className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-bold text-slate-900 truncate">
                      {m.brand} {m.model}
                    </div>
                    <div className="text-[11px] text-slate-500 truncate">
                      {m.serialNumber} • {m.filterInfo.brandModel}
                    </div>
                    <div className="mt-1 flex items-center gap-2">
                      <span className="text-[10px] font-mono bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded">
                        {m.qrCode}
                      </span>
                      {m.status === 'maintenance_due' && (
                        <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded">
                          Bakım Zamanı
                        </span>
                      )}
                      {m.status === 'fault' && (
                        <span className="text-[10px] font-bold text-rose-700 bg-rose-50 px-1.5 py-0.5 rounded">
                          Arıza Açık
                        </span>
                      )}
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400" />
                </button>
              ))
            )}
          </div>
        </div>
      );
    }

    // Main tabbed views
    return (
      <div className="h-full flex flex-col bg-slate-50 overflow-hidden">
        {/* TAB 1: HOME */}
        {activeTab === 'home' && (
          <div className="flex-1 overflow-y-auto no-scrollbar pb-24">
            {/* Header */}
            <div className="bg-slate-900 text-white px-5 pt-5 pb-6 rounded-b-[28px]">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center font-display font-extrabold text-sm">
                    {user.name
                      .split(' ')
                      .map((w) => w[0])
                      .join('')}
                  </div>
                  <div>
                    <div className="text-[11px] text-slate-400">Hoş geldiniz,</div>
                    <div className="font-display text-sm font-extrabold">{user.name}</div>
                  </div>
                </div>
                <button
                  onClick={() => setUser(null)}
                  className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center"
                  title="Çıkış Yap"
                >
                  <LogOut className="w-4 h-4 text-slate-300" />
                </button>
              </div>

              {/* Hero QR Scan CTA */}
              <button
                onClick={() => setShowScanner(true)}
                className="w-full mt-5 p-4 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 active:scale-[0.99] shadow-lg shadow-blue-600/30 flex items-center justify-between transition-all text-left"
              >
                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-xl bg-white/15 backdrop-blur flex items-center justify-center">
                    <QrCode className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <div className="font-display text-sm font-extrabold">QR Kod Okut</div>
                    <div className="text-[11px] text-blue-100 mt-0.5">
                      Makine kartını aç ve servis kaydı başlat
                    </div>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-blue-200" />
              </button>

              {/* KPI Strip */}
              <div className="grid grid-cols-3 gap-2 mt-4">
                <div className="bg-white/8 border border-white/10 rounded-xl p-2.5 text-center">
                  <div className="font-display text-lg font-extrabold">{machines.length}</div>
                  <div className="text-[10px] text-slate-400">Kayıtlı Makine</div>
                </div>
                <div className="bg-amber-500/15 border border-amber-400/20 rounded-xl p-2.5 text-center">
                  <div className="font-display text-lg font-extrabold text-amber-300">
                    {maintenanceReminders.length}
                  </div>
                  <div className="text-[10px] text-amber-200/80">Bakım Uyarısı</div>
                </div>
                <div className="bg-emerald-500/15 border border-emerald-400/20 rounded-xl p-2.5 text-center">
                  <div className="font-display text-lg font-extrabold text-emerald-300">
                    {serviceRecords.length}
                  </div>
                  <div className="text-[10px] text-emerald-200/80">İş Emri</div>
                </div>
              </div>
            </div>

            <div className="px-4 pt-4 space-y-4">
              {/* Maintenance & Filter Reminders */}
              <div>
                <div className="flex items-center justify-between mb-2.5 px-1">
                  <h2 className="text-xs font-bold text-slate-800 uppercase tracking-wide flex items-center gap-1.5">
                    <Bell className="w-3.5 h-3.5 text-amber-600" />
                    Otomatik Bakım & Filtre Hatırlatmaları
                  </h2>
                </div>
                <div className="space-y-2">
                  {maintenanceReminders.map(({ machine, customer, daysLeft }) => {
                    const overdue = daysLeft <= 0;
                    return (
                      <button
                        key={machine.id}
                        onClick={() => setSelectedMachineId(machine.id)}
                        className={`w-full p-3.5 rounded-2xl border text-left transition-all flex items-center gap-3 ${
                          overdue
                            ? 'bg-rose-50/70 border-rose-200 hover:border-rose-400'
                            : 'bg-amber-50/60 border-amber-200 hover:border-amber-400'
                        }`}
                      >
                        <div
                          className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                            overdue ? 'bg-rose-600 text-white' : 'bg-amber-500 text-white'
                          }`}
                        >
                          {overdue ? (
                            <AlertTriangle className="w-5 h-5" />
                          ) : (
                            <Droplets className="w-5 h-5" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-slate-900 truncate">
                              {machine.brand} {machine.model}
                            </span>
                            <span
                              className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full shrink-0 ${
                                overdue ? 'bg-rose-600 text-white' : 'bg-amber-500 text-white'
                              }`}
                            >
                              {overdue ? `${Math.abs(daysLeft)} gün gecikti` : `${daysLeft} gün kaldı`}
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-600 truncate mt-0.5">
                            {customer?.name}
                          </div>
                          <div className="text-[10px] text-slate-500 truncate mt-0.5">
                            Filtre: {machine.filterInfo.brandModel}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Recent Service Orders */}
              <div>
                <div className="flex items-center justify-between mb-2.5 px-1">
                  <h2 className="text-xs font-bold text-slate-800 uppercase tracking-wide flex items-center gap-1.5">
                    <Wrench className="w-3.5 h-3.5 text-blue-600" />
                    Son Servis Kayıtları
                  </h2>
                </div>
                <div className="space-y-2">
                  {serviceRecords.slice(0, 4).map((rec) => {
                    const m = machines.find((x) => x.id === rec.machineId);
                    const c = customers.find((x) => x.id === rec.customerId);
                    if (!m || !c) return null;
                    return (
                      <button
                        key={rec.id}
                        onClick={() => setViewingReport({ record: rec, isNew: false })}
                        className="w-full bg-white p-3.5 rounded-2xl border border-slate-200/80 hover:border-blue-400 text-left flex items-center justify-between gap-3 shadow-2xs"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-mono font-bold bg-blue-50 text-blue-700 px-1.5 py-0.5 rounded">
                              {rec.recordNo}
                            </span>
                            <span className="text-[10px] text-slate-400">
                              {new Date(rec.date).toLocaleDateString('tr-TR')}
                            </span>
                          </div>
                          <div className="text-xs font-bold text-slate-900 truncate mt-1">
                            {m.brand} {m.model}
                          </div>
                          <div className="text-[11px] text-slate-500 truncate">{c.name}</div>
                        </div>
                        <div className="text-right shrink-0">
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-lg">
                            PDF
                            <ChevronRight className="w-3.5 h-3.5" />
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: CUSTOMERS */}
        {activeTab === 'customers' && (
          <div className="flex-1 flex flex-col overflow-hidden">
            <div className="bg-white border-b border-slate-200 px-4 pt-4 pb-3 space-y-3 shrink-0">
              <div className="flex items-center justify-between">
                <h1 className="font-display text-lg font-extrabold text-slate-900">Müşteriler</h1>
                <button
                  onClick={() => setShowAddCustomer(true)}
                  className="px-3 py-1.5 rounded-xl bg-blue-600 text-white text-xs font-bold flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Yeni Müşteri
                </button>
              </div>
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={customerQuery}
                  onChange={(e) => setCustomerQuery(e.target.value)}
                  placeholder="Müşteri adı, yetkili veya ilçe ara..."
                  className="w-full pl-9 pr-3 py-2.5 bg-slate-100 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto no-scrollbar p-4 space-y-2.5 pb-24">
              {filteredCustomers.map((c) => {
                const count = machines.filter((m) => m.customerId === c.id).length;
                return (
                  <button
                    key={c.id}
                    onClick={() => setSelectedCustomerId(c.id)}
                    className="w-full bg-white p-4 rounded-2xl border border-slate-200/80 hover:border-blue-400 text-left flex items-center gap-3 shadow-2xs transition-all"
                  >
                    <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center shrink-0">
                      <Building2 className="w-5 h-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-bold text-slate-900 truncate">{c.name}</div>
                      <div className="text-[11px] text-slate-500 truncate mt-0.5">
                        {c.contactName} • {c.phone}
                      </div>
                      <div className="flex items-center gap-2 mt-1.5">
                        <span className="text-[10px] font-semibold text-slate-500 flex items-center gap-0.5">
                          <MapPin className="w-3 h-3 text-slate-400" />
                          {c.district}, {c.city}
                        </span>
                        <span className="text-[10px] font-bold bg-slate-100 text-slate-700 px-2 py-0.5 rounded-full">
                          {count} Makine
                        </span>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 3: MACHINES */}
        {activeTab === 'machines' && (
          <div className="flex-1 flex flex-col overflow-hidden">
            <div className="bg-white border-b border-slate-200 px-4 pt-4 pb-3 space-y-3 shrink-0">
              <div className="flex items-center justify-between">
                <h1 className="font-display text-lg font-extrabold text-slate-900">Makineler & QR</h1>
                <button
                  onClick={() => {
                    setAddMachineDefaultCustomer(undefined);
                    setShowAddMachine(true);
                  }}
                  className="px-3 py-1.5 rounded-xl bg-blue-600 text-white text-xs font-bold flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Yeni Makine
                </button>
              </div>
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={machineQuery}
                  onChange={(e) => setMachineQuery(e.target.value)}
                  placeholder="Marka, model, seri no veya QR kodu ara..."
                  className="w-full pl-9 pr-3 py-2.5 bg-slate-100 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto no-scrollbar p-4 space-y-2.5 pb-24">
              {filteredMachines.map((m) => {
                const cust = customers.find((c) => c.id === m.customerId);
                return (
                  <button
                    key={m.id}
                    onClick={() => setSelectedMachineId(m.id)}
                    className="w-full bg-white p-3.5 rounded-2xl border border-slate-200/80 hover:border-blue-400 text-left flex items-center gap-3 shadow-2xs transition-all"
                  >
                    <div className="w-11 h-11 rounded-xl bg-slate-900 text-white flex items-center justify-center shrink-0">
                      <QrCode className="w-5 h-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-slate-900 truncate">
                          {m.brand} {m.model}
                        </span>
                        <span
                          className={`w-2 h-2 rounded-full shrink-0 ${
                            m.status === 'active'
                              ? 'bg-emerald-500'
                              : m.status === 'maintenance_due'
                              ? 'bg-amber-500'
                              : 'bg-rose-500'
                          }`}
                        />
                      </div>
                      <div className="text-[11px] text-slate-500 truncate mt-0.5">{cust?.name}</div>
                      <div className="flex items-center gap-2 mt-1.5">
                        <span className="text-[10px] font-mono font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded">
                          {m.qrCode}
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono truncate">
                          SN: {m.serialNumber}
                        </span>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 4: INVENTORY & SETTINGS */}
        {activeTab === 'inventory' && (
          <div className="flex-1 flex flex-col overflow-hidden">
            <div className="bg-white border-b border-slate-200 px-4 pt-4 pb-3 shrink-0">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="font-display text-lg font-extrabold text-slate-900">Yedek Parça Stoku</h1>
                  <p className="text-[11px] text-slate-500">
                    İş emrinde kullanılan parçalar stoktan otomatik düşer
                  </p>
                </div>
                <button
                  onClick={handleResetDemo}
                  className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600"
                  title="Demo Verilerini Sıfırla"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto no-scrollbar p-4 space-y-2.5 pb-24">
              {spareParts.map((sp) => {
                const low = sp.stock <= 5;
                return (
                  <div
                    key={sp.id}
                    className="bg-white p-3.5 rounded-2xl border border-slate-200/80 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-mono font-bold text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">
                          {sp.code}
                        </span>
                        <span className="text-[10px] text-slate-400">{sp.category}</span>
                      </div>
                      <div className="text-xs font-bold text-slate-900 mt-1 truncate">{sp.name}</div>
                      <div className="text-[11px] font-semibold text-blue-700 mt-0.5">
                        {sp.unitPrice.toLocaleString('tr-TR')} TL / {sp.unit}
                      </div>
                    </div>
                    <div className="text-right shrink-0 flex flex-col items-end gap-1">
                      <span
                        className={`text-xs font-extrabold px-2.5 py-1 rounded-lg ${
                          low ? 'bg-rose-50 text-rose-700' : 'bg-emerald-50 text-emerald-700'
                        }`}
                      >
                        {sp.stock} {sp.unit}
                      </span>
                      <button
                        onClick={() => {
                          setSpareParts((prev) =>
                            prev.map((x) => (x.id === sp.id ? { ...x, stock: x.stock + 5 } : x))
                          );
                          notify(`${sp.code} stoğuna +5 eklendi`);
                        }}
                        className="text-[10px] font-bold text-blue-600 hover:underline"
                      >
                        +5 Stok Ekle
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Bottom Navigation Bar */}
        <div className="bg-white border-t border-slate-200 px-2 pt-2 pb-4 flex items-center justify-around relative shrink-0 z-20">
          <button
            onClick={() => {
              setActiveTab('home');
              setSelectedCustomerId(null);
            }}
            className={`flex flex-col items-center gap-0.5 w-16 ${
              activeTab === 'home' ? 'text-blue-600' : 'text-slate-400'
            }`}
          >
            <Home className="w-5 h-5" />
            <span className="text-[10px] font-bold">Ana Sayfa</span>
          </button>

          <button
            onClick={() => {
              setActiveTab('customers');
              setSelectedCustomerId(null);
            }}
            className={`flex flex-col items-center gap-0.5 w-16 ${
              activeTab === 'customers' ? 'text-blue-600' : 'text-slate-400'
            }`}
          >
            <Users className="w-5 h-5" />
            <span className="text-[10px] font-bold">Müşteriler</span>
          </button>

          {/* Center QR Scanner FAB */}
          <button
            onClick={() => setShowScanner(true)}
            className="-mt-7 w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white shadow-xl shadow-blue-600/35 flex items-center justify-center active:scale-95 transition-transform border-4 border-white"
            title="QR Kod Okut"
          >
            <QrCode className="w-6 h-6" />
          </button>

          <button
            onClick={() => {
              setActiveTab('machines');
              setSelectedCustomerId(null);
            }}
            className={`flex flex-col items-center gap-0.5 w-16 ${
              activeTab === 'machines' ? 'text-blue-600' : 'text-slate-400'
            }`}
          >
            <Cpu className="w-5 h-5" />
            <span className="text-[10px] font-bold">Makineler</span>
          </button>

          <button
            onClick={() => {
              setActiveTab('inventory');
              setSelectedCustomerId(null);
            }}
            className={`flex flex-col items-center gap-0.5 w-16 ${
              activeTab === 'inventory' ? 'text-blue-600' : 'text-slate-400'
            }`}
          >
            <Package className="w-5 h-5" />
            <span className="text-[10px] font-bold">Stok</span>
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-[100dvh] w-full bg-slate-950 lg:bg-gradient-to-br lg:from-slate-950 lg:via-slate-900 lg:to-blue-950 flex items-center justify-center lg:p-6">
      <div className="w-full h-[100dvh] lg:h-auto lg:max-w-5xl flex items-center justify-center gap-12">
        {/* Desktop Presentation Side Panel (hidden on mobile phones!) */}
        <div className="hidden lg:flex flex-col max-w-md text-white space-y-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/15 border border-blue-400/30 text-blue-300 text-xs font-bold mb-4">
              <Sparkles className="w-3.5 h-3.5" />
              İNTERAKTİF MOBİL UYGULAMA DEMOSU
            </div>
            <h1 className="font-display text-4xl font-extrabold leading-tight tracking-tight">
              ServisPro <span className="text-blue-400">Mobil</span>
            </h1>
            <p className="text-slate-300 text-sm mt-3 leading-relaxed">
              Müşteri yönetimi, otomatik QR etiket üretimi, kamera ile makine kartı okutma, stoktan düşen iş emri, dijital imza ve tek tıkla PDF/WhatsApp servis raporu.
            </p>
          </div>

          {/* Quick Interactive Demo Shortcuts */}
          <div className="bg-white/5 border border-white/10 rounded-2xl p-5 space-y-3 backdrop-blur">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Hızlı Test Adımları
            </div>
            <div className="space-y-2">
              <button
                onClick={() => {
                  ensureLoggedIn();
                  setShowScanner(true);
                }}
                className="w-full p-3 rounded-xl bg-white/5 hover:bg-blue-600/20 border border-white/10 hover:border-blue-400/40 flex items-center gap-3 text-left transition-all"
              >
                <QrCode className="w-5 h-5 text-blue-400 shrink-0" />
                <div>
                  <div className="text-xs font-bold">1. QR Kod Okutmayı Dene</div>
                  <div className="text-[11px] text-slate-400">Kamera veya simülasyonla makine kartını aç</div>
                </div>
              </button>

              <button
                onClick={() => {
                  ensureLoggedIn();
                  setShowScanner(false);
                  setSelectedMachineId('mach-1');
                  setServiceFormMachineId('mach-1');
                }}
                className="w-full p-3 rounded-xl bg-white/5 hover:bg-blue-600/20 border border-white/10 hover:border-blue-400/40 flex items-center gap-3 text-left transition-all"
              >
                <Wrench className="w-5 h-5 text-emerald-400 shrink-0" />
                <div>
                  <div className="text-xs font-bold">2. Yeni Servis Kaydı & İmza</div>
                  <div className="text-[11px] text-slate-400">Parça seç, fotoğraf ekle, dijital imza at</div>
                </div>
              </button>

              <button
                onClick={() => {
                  ensureLoggedIn();
                  setShowScanner(false);
                  setViewingReport({ record: serviceRecords[0], isNew: false });
                }}
                className="w-full p-3 rounded-xl bg-white/5 hover:bg-blue-600/20 border border-white/10 hover:border-blue-400/40 flex items-center gap-3 text-left transition-all"
              >
                <FileCheck2 className="w-5 h-5 text-amber-400 shrink-0" />
                <div>
                  <div className="text-xs font-bold">3. PDF Servis Formu & WhatsApp</div>
                  <div className="text-[11px] text-slate-400">Gerçek PDF indir veya WhatsApp ile paylaş</div>
                </div>
              </button>
            </div>
          </div>

          {/* Open on Phone QR */}
          <div className="bg-white/5 border border-white/10 rounded-2xl p-4 flex items-center gap-4">
            <div className="bg-white p-1.5 rounded-xl shrink-0">
              <QrCodeImage value={currentUrl} size={76} />
            </div>
            <div>
              <div className="text-xs font-bold flex items-center gap-1.5">
                <Smartphone className="w-4 h-4 text-blue-400" />
                Telefonunuzda Açın
              </div>
              <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                Bu QR kodu telefon kameranızla okutarak demoyu tam ekran mobil uygulama olarak deneyimleyebilirsiniz.
              </p>
            </div>
          </div>
        </div>

        {/* Mobile Device Frame (Full-screen on mobile, iPhone Pro frame on desktop) */}
        <div className="w-full h-full lg:w-[396px] lg:h-[824px] lg:rounded-[48px] lg:border-[10px] lg:border-slate-800 lg:shadow-[0_30px_90px_rgba(0,0,0,0.65)] bg-slate-950 relative overflow-hidden flex flex-col shrink-0">
          {/* Desktop-only realistic iOS Status Bar & Dynamic Island */}
          <div className="hidden lg:flex items-center justify-between px-7 pt-3 pb-1.5 bg-slate-900 text-white text-[11px] font-semibold select-none shrink-0 z-30">
            <span>12:30</span>
            <div className="w-24 h-5 bg-black rounded-full" />
            <div className="flex items-center gap-1.5">
              <Signal className="w-3 h-3" />
              <Wifi className="w-3 h-3" />
              <BatteryFull className="w-4 h-4" />
            </div>
          </div>

          {/* App Viewport */}
          <div className="flex-1 relative overflow-hidden">
            {renderMobileContent()}

            {/* Modals */}
            {showAddCustomer && (
              <AddCustomerModal
                onClose={() => setShowAddCustomer(false)}
                onSave={(cust) => {
                  setCustomers((prev) => [cust, ...prev]);
                  setShowAddCustomer(false);
                  setSelectedCustomerId(cust.id);
                  setActiveTab('customers');
                  notify(`${cust.name} eklendi!`);
                }}
              />
            )}

            {showAddMachine && (
              <AddMachineModal
                customers={customers}
                defaultCustomerId={addMachineDefaultCustomer}
                onClose={() => setShowAddMachine(false)}
                onSave={(mach) => {
                  setMachines((prev) => [mach, ...prev]);
                  setShowAddMachine(false);
                  setSelectedMachineId(mach.id);
                  notify(`Makine kaydedildi & QR (${mach.qrCode}) üretildi!`);
                }}
              />
            )}

            {viewingReport && (() => {
              const m = machines.find((x) => x.id === viewingReport.record.machineId);
              const c = customers.find((x) => x.id === viewingReport.record.customerId);
              if (!m || !c) return null;
              return (
                <ServiceReportModal
                  record={viewingReport.record}
                  machine={m}
                  customer={c}
                  isNew={viewingReport.isNew}
                  onClose={() => setViewingReport(null)}
                  onNotify={notify}
                />
              );
            })()}

            {/* Floating Toast */}
            {toast && (
              <div className="absolute top-3 left-4 right-4 z-[60] animate-slide-up pointer-events-none">
                <div className="bg-slate-900/95 text-white text-xs font-semibold px-4 py-3 rounded-2xl shadow-xl border border-white/10 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>{toast}</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
