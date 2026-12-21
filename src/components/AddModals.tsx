import React, { useState } from 'react';
import { X, QrCode, Building2, CheckCircle2 } from 'lucide-react';
import type { Customer, Machine } from '../types';

interface AddCustomerModalProps {
  onClose: () => void;
  onSave: (customer: Customer) => void;
}

export const AddCustomerModal: React.FC<AddCustomerModalProps> = ({ onClose, onSave }) => {
  const [name, setName] = useState('');
  const [contactName, setContactName] = useState('');
  const [phone, setPhone] = useState('+90 5');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [district, setDistrict] = useState('Kadıköy');
  const [city, setCity] = useState('İstanbul');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      id: `cust-${Date.now()}`,
      name,
      contactName,
      phone,
      email,
      address,
      district,
      city,
    });
  };

  return (
    <div className="absolute inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex flex-col justify-end animate-fade-in">
      <div className="bg-white rounded-t-[28px] max-h-[88%] flex flex-col overflow-hidden animate-slide-up">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2 font-display font-extrabold text-sm text-slate-900">
            <Building2 className="w-4 h-4 text-blue-600" />
            Yeni Müşteri Kaydı
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-3 overflow-y-auto no-scrollbar">
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">Müşteri Adı / Ünvanı *</label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Örn: EspressoLab — Etiler Şubesi"
              className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
            />
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">Yetkili Kişi *</label>
              <input
                required
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                placeholder="Ad Soyad"
                className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">Telefon *</label>
              <input
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs"
              />
            </div>
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">E-posta</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="yetkili@firma.com.tr"
              className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">Açık Adres *</label>
            <input
              required
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Mahalle, Cadde, No"
              className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs"
            />
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">İlçe</label>
              <input
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">İl</label>
              <input
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full mt-2 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center justify-center gap-1.5"
          >
            <CheckCircle2 className="w-4 h-4" />
            Müşteriyi Kaydet
          </button>
        </form>
      </div>
    </div>
  );
};

interface AddMachineModalProps {
  customers: Customer[];
  defaultCustomerId?: string;
  onClose: () => void;
  onSave: (machine: Machine) => void;
}

export const AddMachineModal: React.FC<AddMachineModalProps> = ({
  customers,
  defaultCustomerId,
  onClose,
  onSave,
}) => {
  const [customerId, setCustomerId] = useState(defaultCustomerId || customers[0]?.id || '');
  const [brand, setBrand] = useState('');
  const [model, setModel] = useState('');
  const [serialNumber, setSerialNumber] = useState('');
  const [category, setCategory] = useState('Espresso Makinesi');
  const [locationNote, setLocationNote] = useState('Ana Bar');
  const [filterBrand, setFilterBrand] = useState('Brita Purity C500 Quell ST');
  const [cycleMonths, setCycleMonths] = useState(6);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const today = '2026-12-21';
    const warrantyEnd = '2028-12-21';
    const nextDue = new Date('2026-12-21T12:00:00');
    nextDue.setMonth(nextDue.getMonth() + cycleMonths);

    const uniqueQr = `SRV-2026-${Math.floor(5000 + Math.random() * 4999)}`;

    onSave({
      id: `mach-${Date.now()}`,
      qrCode: uniqueQr,
      customerId,
      brand,
      model,
      serialNumber,
      category,
      installDate: today,
      warrantyEndDate: warrantyEnd,
      status: 'active',
      locationNote,
      filterInfo: {
        brandModel: filterBrand,
        lastChanged: today,
        cycleMonths,
        nextDueDate: nextDue.toISOString().split('T')[0],
        waterHardness: '12 °dH (Filtre Aktif)',
      },
    });
  };

  return (
    <div className="absolute inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex flex-col justify-end animate-fade-in">
      <div className="bg-white rounded-t-[28px] max-h-[90%] flex flex-col overflow-hidden animate-slide-up">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2 font-display font-extrabold text-sm text-slate-900">
            <QrCode className="w-4 h-4 text-blue-600" />
            Yeni Makine & Otomatik QR
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-3 overflow-y-auto no-scrollbar">
          <div className="p-3 rounded-xl bg-blue-50 border border-blue-200 text-[11px] text-blue-800">
            Kaydettiğinizde makine için <strong>benzersiz bir QR kod otomatik üretilecek</strong> ve etiket PDF çıktısı hazır olacaktır.
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">Müşteri *</label>
            <select
              value={customerId}
              onChange={(e) => setCustomerId(e.target.value)}
              className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
            >
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">Marka *</label>
              <input
                required
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                placeholder="Örn: La Marzocco"
                className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">Model *</label>
              <input
                required
                value={model}
                onChange={(e) => setModel(e.target.value)}
                placeholder="Örn: GB5 S 2 Grup"
                className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">Seri Numarası *</label>
              <input
                required
                value={serialNumber}
                onChange={(e) => setSerialNumber(e.target.value)}
                placeholder="LM-2026-XXXX"
                className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">Kategori</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs"
              >
                <option>Espresso Makinesi</option>
                <option>Endüstriyel Bulaşık</option>
                <option>Buz Makinesi</option>
                <option>Tam Otomatik Kahve</option>
                <option>Su Arıtma Ünitesi</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">Su Arıtma / Filtre Modeli</label>
            <input
              value={filterBrand}
              onChange={(e) => setFilterBrand(e.target.value)}
              className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs"
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">Filtre Bakım Döngüsü</label>
              <select
                value={cycleMonths}
                onChange={(e) => setCycleMonths(Number(e.target.value))}
                className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs"
              >
                <option value={3}>Her 3 Ay</option>
                <option value={6}>Her 6 Ay</option>
                <option value={12}>Her 12 Ay</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">Kurulum Noktası</label>
              <input
                value={locationNote}
                onChange={(e) => setLocationNote(e.target.value)}
                className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full mt-2 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center justify-center gap-1.5"
          >
            <QrCode className="w-4 h-4" />
            Makineyi Kaydet & QR Kod Üret
          </button>
        </form>
      </div>
    </div>
  );
};
