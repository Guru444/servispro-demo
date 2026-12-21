import React, { useState } from 'react';
import {
  ArrowLeft,
  Plus,
  Minus,
  Trash2,
  Camera,
  CalendarClock,
  CheckCircle2,
  Package,
  Sparkles,
  ImagePlus,
} from 'lucide-react';
import type { Customer, Machine, ServiceRecord, ServiceType, SparePart, UsedPart } from '../types';
import { FAULT_CODES, createSamplePhotoDataUrl } from '../data/mockData';
import { SignaturePad } from './SignaturePad';

interface ServiceOrderFormProps {
  machine: Machine;
  customer: Customer;
  spareParts: SparePart[];
  technicianName: string;
  onCancel: () => void;
  onSave: (record: ServiceRecord) => void;
}

function addMonthsIso(months: number): string {
  const d = new Date('2026-12-21T12:00:00');
  d.setMonth(d.getMonth() + months);
  return d.toISOString().split('T')[0];
}

export const ServiceOrderForm: React.FC<ServiceOrderFormProps> = ({
  machine,
  customer,
  spareParts,
  technicianName,
  onCancel,
  onSave,
}) => {
  const [type, setType] = useState<ServiceType>('filtre_degisimi');
  const [faultCode, setFaultCode] = useState<string>('M01');
  const [description, setDescription] = useState<string>(
    'Su arıtma filtresi kontrol edildi ve yenilendi. Basınç ve su sertlik değerleri test edilerek makine sorunsuz teslim edildi.'
  );
  const [usedParts, setUsedParts] = useState<UsedPart[]>([]);
  const [selectedPartId, setSelectedPartId] = useState<string>(spareParts[0]?.id || '');
  const [beforePhotos, setBeforePhotos] = useState<string[]>([]);
  const [afterPhotos, setAfterPhotos] = useState<string[]>([]);
  const [enableReminder, setEnableReminder] = useState<boolean>(true);
  const [reminderMonths, setReminderMonths] = useState<number>(6);
  const [nextMaintenanceDate, setNextMaintenanceDate] = useState<string>(addMonthsIso(6));
  const [nextMaintenanceNote, setNextMaintenanceNote] = useState<string>(
    `${machine.filterInfo.brandModel} Periyodik Değişim`
  );
  const [laborCost, setLaborCost] = useState<number>(1200);
  const [signerName, setSignerName] = useState<string>(customer.contactName);
  const [signature, setSignature] = useState<string | undefined>(undefined);

  const handleAddPart = () => {
    const part = spareParts.find((p) => p.id === selectedPartId);
    if (!part || part.stock <= 0) return;

    setUsedParts((prev) => {
      const existing = prev.find((u) => u.partId === part.id);
      if (existing) {
        if (existing.quantity >= part.stock) return prev;
        return prev.map((u) => (u.partId === part.id ? { ...u, quantity: u.quantity + 1 } : u));
      }
      return [
        ...prev,
        {
          partId: part.id,
          code: part.code,
          name: part.name,
          quantity: 1,
          unitPrice: part.unitPrice,
        },
      ];
    });
  };

  const updatePartQty = (partId: string, delta: number) => {
    const stockItem = spareParts.find((p) => p.id === partId);
    const maxStock = stockItem?.stock ?? 99;
    setUsedParts((prev) =>
      prev
        .map((u) =>
          u.partId === partId
            ? { ...u, quantity: Math.min(maxStock, Math.max(0, u.quantity + delta)) }
            : u
        )
        .filter((u) => u.quantity > 0)
    );
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>, target: 'before' | 'after') => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const res = reader.result as string;
      if (target === 'before') setBeforePhotos((p) => [...p, res]);
      else setAfterPhotos((p) => [...p, res]);
    };
    reader.readAsDataURL(file);
  };

  const addSamplePhoto = (target: 'before' | 'after') => {
    const url = createSamplePhotoDataUrl(`${machine.brand} ${machine.model}`, target);
    if (target === 'before') setBeforePhotos((p) => [...p, url]);
    else setAfterPhotos((p) => [...p, url]);
  };

  const handleSelectMonths = (m: number) => {
    setReminderMonths(m);
    setNextMaintenanceDate(addMonthsIso(m));
  };

  const partsTotal = usedParts.reduce((sum, p) => sum + p.quantity * p.unitPrice, 0);
  const grandTotal = partsTotal + laborCost;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const recordNo = `IE-2026-${Math.floor(420 + Math.random() * 570)}`;
    const newRecord: ServiceRecord = {
      id: `srv-${Date.now()}`,
      recordNo,
      machineId: machine.id,
      customerId: customer.id,
      date: new Date().toISOString(),
      type,
      faultCode,
      description,
      technicianName,
      usedParts,
      beforePhotos,
      afterPhotos,
      nextMaintenanceDate: enableReminder ? nextMaintenanceDate : undefined,
      nextMaintenanceNote: enableReminder ? nextMaintenanceNote : undefined,
      customerSignature: signature,
      signerName: signerName || customer.contactName,
      laborCost,
    };
    onSave(newRecord);
  };

  const serviceTypes: { id: ServiceType; label: string }[] = [
    { id: 'ariza', label: 'Arıza' },
    { id: 'filtre_degisimi', label: 'Filtre' },
    { id: 'periyodik_bakim', label: 'Bakım' },
    { id: 'kurulum', label: 'Kurulum' },
  ];

  return (
    <div className="h-full flex flex-col bg-slate-50 animate-slide-up">
      {/* Header */}
      <div className="bg-white border-b border-slate-200 px-4 py-3.5 flex items-center gap-3 shrink-0">
        <button
          onClick={onCancel}
          className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div className="min-w-0 flex-1">
          <h1 className="font-display text-sm font-extrabold text-slate-900 truncate">
            Yeni Servis Kaydı (İş Emri)
          </h1>
          <p className="text-[11px] text-slate-500 truncate">
            {machine.brand} {machine.model} • {customer.name}
          </p>
        </div>
      </div>

      {/* Form Content */}
      <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto no-scrollbar p-4 space-y-4 pb-28">
        {/* 1. İşlem Tipi & Arıza Kodu */}
        <div className="bg-white rounded-2xl p-4 border border-slate-200/80 space-y-3">
          <div className="text-xs font-bold text-slate-800 uppercase tracking-wide">
            1. İşlem & Arıza Bilgisi
          </div>

          <div className="grid grid-cols-4 gap-1.5">
            {serviceTypes.map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => setType(st.id)}
                className={`py-2 text-[11px] font-bold rounded-xl border transition-all ${
                  type === st.id
                    ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                    : 'bg-slate-50 text-slate-600 border-slate-200'
                }`}
              >
                {st.label}
              </button>
            ))}
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">Arıza / İşlem Kodu</label>
            <select
              value={faultCode}
              onChange={(e) => setFaultCode(e.target.value)}
              className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:border-blue-600"
            >
              {FAULT_CODES.map((fc) => (
                <option key={fc.code} value={fc.code}>
                  {fc.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">
              Yapılan İşlem Açıklaması
            </label>
            <textarea
              rows={3}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Yapılan kontroller, değişimler ve test sonuçlarını yazın..."
              className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-blue-600"
            />
          </div>
        </div>

        {/* 2. Değişen Yedek Parçalar (Stoktan Düşer) */}
        <div className="bg-white rounded-2xl p-4 border border-slate-200/80 space-y-3">
          <div className="flex items-center justify-between">
            <div className="text-xs font-bold text-slate-800 uppercase tracking-wide flex items-center gap-1.5">
              <Package className="w-3.5 h-3.5 text-blue-600" />
              2. Değişen Yedek Parçalar
            </div>
            <span className="text-[10px] font-bold bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full">
              Stoktan Otomatik Düşer
            </span>
          </div>

          <div className="flex gap-2">
            <select
              value={selectedPartId}
              onChange={(e) => setSelectedPartId(e.target.value)}
              className="flex-1 min-w-0 px-2.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800"
            >
              {spareParts.map((sp) => (
                <option key={sp.id} value={sp.id} disabled={sp.stock <= 0}>
                  {sp.name} (Stok: {sp.stock} • {sp.unitPrice.toLocaleString('tr-TR')} TL)
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={handleAddPart}
              className="px-3.5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold flex items-center gap-1 shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              Ekle
            </button>
          </div>

          {usedParts.length > 0 && (
            <div className="space-y-2 pt-1">
              {usedParts.map((up) => (
                <div
                  key={up.partId}
                  className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-bold text-slate-800 truncate">{up.name}</div>
                    <div className="text-[11px] text-slate-500">
                      {up.code} • {(up.quantity * up.unitPrice).toLocaleString('tr-TR')} TL
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => updatePartQty(up.partId, -1)}
                      className="w-7 h-7 rounded-lg bg-white border border-slate-200 flex items-center justify-center"
                    >
                      {up.quantity === 1 ? (
                        <Trash2 className="w-3.5 h-3.5 text-rose-500" />
                      ) : (
                        <Minus className="w-3.5 h-3.5 text-slate-600" />
                      )}
                    </button>
                    <span className="w-5 text-center text-xs font-bold">{up.quantity}</span>
                    <button
                      type="button"
                      onClick={() => updatePartQty(up.partId, 1)}
                      className="w-7 h-7 rounded-lg bg-white border border-slate-200 flex items-center justify-center"
                    >
                      <Plus className="w-3.5 h-3.5 text-slate-600" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
            <label className="text-slate-500 font-medium">Servis & İşçilik Ücreti (TL)</label>
            <input
              type="number"
              min={0}
              step={50}
              value={laborCost}
              onChange={(e) => setLaborCost(Number(e.target.value) || 0)}
              className="w-24 text-right px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg font-bold text-slate-900"
            />
          </div>
          <div className="flex items-center justify-between text-xs font-extrabold text-slate-900 bg-blue-50/70 px-3 py-2 rounded-xl">
            <span>Toplam Tutar</span>
            <span className="text-blue-700">{grandTotal.toLocaleString('tr-TR')} TL</span>
          </div>
        </div>

        {/* 3. Fotoğraf Ekleme (İşlem Öncesi / Sonrası) */}
        <div className="bg-white rounded-2xl p-4 border border-slate-200/80 space-y-3">
          <div className="text-xs font-bold text-slate-800 uppercase tracking-wide flex items-center gap-1.5">
            <Camera className="w-3.5 h-3.5 text-blue-600" />
            3. Fotoğraflar (Öncesi / Sonrası)
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            {/* Before */}
            <div className="p-3 rounded-xl bg-amber-50/60 border border-amber-200/80 space-y-2">
              <div className="text-[11px] font-bold text-amber-900">İşlem Öncesi</div>
              <div className="flex gap-1.5">
                <label className="flex-1 py-2 bg-white border border-amber-200 rounded-lg text-[11px] font-semibold text-amber-900 flex items-center justify-center gap-1 cursor-pointer hover:bg-amber-50">
                  <ImagePlus className="w-3.5 h-3.5" />
                  Çek/Yükle
                  <input
                    type="file"
                    accept="image/*"
                    capture="environment"
                    onChange={(e) => handlePhotoUpload(e, 'before')}
                    className="hidden"
                  />
                </label>
                <button
                  type="button"
                  onClick={() => addSamplePhoto('before')}
                  className="px-2 py-2 bg-amber-600 text-white rounded-lg text-[10px] font-bold"
                  title="Örnek fotoğraf ekle"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                </button>
              </div>
              {beforePhotos.length > 0 && (
                <div className="grid grid-cols-2 gap-1.5 pt-1">
                  {beforePhotos.map((src, i) => (
                    <img
                      key={i}
                      src={src}
                      alt="Öncesi"
                      className="w-full h-14 object-cover rounded-lg border border-amber-300"
                    />
                  ))}
                </div>
              )}
            </div>

            {/* After */}
            <div className="p-3 rounded-xl bg-emerald-50/60 border border-emerald-200/80 space-y-2">
              <div className="text-[11px] font-bold text-emerald-900">İşlem Sonrası</div>
              <div className="flex gap-1.5">
                <label className="flex-1 py-2 bg-white border border-emerald-200 rounded-lg text-[11px] font-semibold text-emerald-900 flex items-center justify-center gap-1 cursor-pointer hover:bg-emerald-50">
                  <ImagePlus className="w-3.5 h-3.5" />
                  Çek/Yükle
                  <input
                    type="file"
                    accept="image/*"
                    capture="environment"
                    onChange={(e) => handlePhotoUpload(e, 'after')}
                    className="hidden"
                  />
                </label>
                <button
                  type="button"
                  onClick={() => addSamplePhoto('after')}
                  className="px-2 py-2 bg-emerald-600 text-white rounded-lg text-[10px] font-bold"
                  title="Örnek fotoğraf ekle"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                </button>
              </div>
              {afterPhotos.length > 0 && (
                <div className="grid grid-cols-2 gap-1.5 pt-1">
                  {afterPhotos.map((src, i) => (
                    <img
                      key={i}
                      src={src}
                      alt="Sonrası"
                      className="w-full h-14 object-cover rounded-lg border border-emerald-300"
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 4. Otomatik Bakım Hatırlatması */}
        <div className="bg-white rounded-2xl p-4 border border-slate-200/80 space-y-3">
          <div className="flex items-center justify-between">
            <div className="text-xs font-bold text-slate-800 uppercase tracking-wide flex items-center gap-1.5">
              <CalendarClock className="w-3.5 h-3.5 text-blue-600" />
              4. Bakım Hatırlatması
            </div>
            <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-600 cursor-pointer">
              <input
                type="checkbox"
                checked={enableReminder}
                onChange={(e) => setEnableReminder(e.target.checked)}
                className="rounded text-blue-600"
              />
              Otomatik Kur
            </label>
          </div>

          {enableReminder && (
            <div className="space-y-2.5">
              <div className="grid grid-cols-3 gap-2">
                {[3, 6, 12].map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => handleSelectMonths(m)}
                    className={`py-2 rounded-xl text-xs font-bold border ${
                      reminderMonths === m
                        ? 'bg-blue-50 border-blue-600 text-blue-700'
                        : 'bg-slate-50 border-slate-200 text-slate-600'
                    }`}
                  >
                    +{m} Ay Sonra
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] font-semibold text-slate-500 mb-1">Hatırlatma Tarihi</label>
                  <input
                    type="date"
                    value={nextMaintenanceDate}
                    onChange={(e) => setNextMaintenanceDate(e.target.value)}
                    className="w-full px-2.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-slate-500 mb-1">Hatırlatma Notu</label>
                  <input
                    type="text"
                    value={nextMaintenanceNote}
                    onChange={(e) => setNextMaintenanceNote(e.target.value)}
                    className="w-full px-2.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* 5. Müşteri Dijital İmzası */}
        <div className="bg-white rounded-2xl p-4 border border-slate-200/80 space-y-3">
          <div className="text-xs font-bold text-slate-800 uppercase tracking-wide">
            5. Müşteri Dijital İmzası
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">
              Teslim Alan Yetkili Adı Soyadı
            </label>
            <input
              type="text"
              value={signerName}
              onChange={(e) => setSignerName(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
            />
          </div>

          <SignaturePad value={signature} onChange={setSignature} />
        </div>

        {/* Submit */}
        <button
          type="submit"
          className="w-full py-4 rounded-2xl bg-blue-600 hover:bg-blue-700 active:scale-[0.99] text-white font-bold text-sm shadow-xl shadow-blue-600/25 flex items-center justify-center gap-2 transition-all"
        >
          <CheckCircle2 className="w-5 h-5" />
          Servisi Tamamla & PDF Form Oluştur
        </button>
      </form>
    </div>
  );
};
