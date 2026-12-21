import React, { useState } from 'react';
import {
  ArrowLeft,
  Wrench,
  Droplets,
  ShieldCheck,
  ShieldAlert,
  Calendar,
  MapPin,
  FileDown,
  QrCode,
  Clock,
  ChevronRight,
  CheckCircle2,
  AlertTriangle,
  Building2,
} from 'lucide-react';
import type { Customer, Machine, ServiceRecord } from '../types';
import { QrCodeImage } from './QrCodeImage';
import { downloadMachineQrLabelPdf } from '../utils/pdfGenerator';

interface MachineDetailScreenProps {
  machine: Machine;
  customer?: Customer;
  records: ServiceRecord[];
  onBack: () => void;
  onStartService: () => void;
  onSelectRecord: (record: ServiceRecord) => void;
  onOpenCustomer: (customerId: string) => void;
  onNotify: (msg: string) => void;
}

function formatDateTR(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('tr-TR', { day: '2-digit', month: 'short', year: 'numeric' });
}

function daysBetween(targetIso: string) {
  const now = new Date('2026-12-21T12:00:00');
  const target = new Date(targetIso);
  return Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

export const MachineDetailScreen: React.FC<MachineDetailScreenProps> = ({
  machine,
  customer,
  records,
  onBack,
  onStartService,
  onSelectRecord,
  onOpenCustomer,
  onNotify,
}) => {
  const [downloadingQr, setDownloadingQr] = useState(false);
  const [showQrModal, setShowQrModal] = useState(false);

  const warrantyActive = daysBetween(machine.warrantyEndDate) >= 0;
  const filterDaysLeft = daysBetween(machine.filterInfo.nextDueDate);

  const sortedRecords = [...records].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  const handleDownloadQr = async () => {
    setDownloadingQr(true);
    try {
      await downloadMachineQrLabelPdf(machine, customer);
      onNotify(`QR Etiket PDF indirildi (${machine.qrCode})`);
    } finally {
      setDownloadingQr(false);
    }
  };

  const statusConfig = {
    active: { label: 'Aktif / Sorunsuz', cls: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30' },
    maintenance_due: { label: 'Bakım / Filtre Zamanı', cls: 'bg-amber-500/20 text-amber-200 border-amber-400/30' },
    fault: { label: 'Arıza Kaydı Açık', cls: 'bg-rose-500/20 text-rose-200 border-rose-400/30' },
  }[machine.status];

  const serviceTypeBadge: Record<ServiceRecord['type'], string> = {
    ariza: 'bg-rose-50 text-rose-700',
    periyodik_bakim: 'bg-blue-50 text-blue-700',
    filtre_degisimi: 'bg-cyan-50 text-cyan-700',
    kurulum: 'bg-emerald-50 text-emerald-700',
  };

  const serviceTypeLabel: Record<ServiceRecord['type'], string> = {
    ariza: 'Arıza',
    periyodik_bakim: 'Periyodik Bakım',
    filtre_degisimi: 'Filtre Değişimi',
    kurulum: 'Kurulum',
  };

  return (
    <div className="h-full flex flex-col bg-slate-50 overflow-hidden animate-slide-up">
      {/* Dark Navy Top Card */}
      <div className="bg-slate-900 text-white px-5 pt-4 pb-6 rounded-b-[26px] shadow-lg shrink-0">
        <div className="flex items-center justify-between mb-4">
          <button
            onClick={onBack}
            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <span className="text-xs font-bold tracking-wide text-slate-300">MAKİNE PROFİL KARTI</span>
          <button
            onClick={() => setShowQrModal(true)}
            className="w-9 h-9 rounded-full bg-blue-600 hover:bg-blue-500 flex items-center justify-center shadow"
            title="QR Kodu Göster"
          >
            <QrCode className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${statusConfig.cls}`}>
                {statusConfig.label}
              </span>
              <span className="text-[11px] font-mono text-slate-400">{machine.qrCode}</span>
            </div>
            <h1 className="font-display text-xl font-extrabold mt-2 leading-tight">
              {machine.brand} {machine.model}
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              {machine.category} • Seri No: <span className="text-slate-200 font-mono">{machine.serialNumber}</span>
            </p>
          </div>
        </div>

        {/* Primary CTA */}
        <div className="mt-5 flex gap-2.5">
          <button
            onClick={onStartService}
            className="flex-1 py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 active:scale-[0.99] text-white font-bold text-xs shadow-lg shadow-blue-600/30 flex items-center justify-center gap-2 transition-all"
          >
            <Wrench className="w-4 h-4" />
            Yeni Servis Kaydı Aç
          </button>
          <button
            onClick={handleDownloadQr}
            disabled={downloadingQr}
            className="py-3 px-3.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 text-white font-semibold text-xs flex items-center justify-center gap-1.5 transition-all"
          >
            <FileDown className="w-4 h-4" />
            {downloadingQr ? '...' : 'QR PDF'}
          </button>
        </div>
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto no-scrollbar px-4 py-4 space-y-3.5 pb-24">
        {/* Customer Link Card */}
        {customer && (
          <button
            onClick={() => onOpenCustomer(customer.id)}
            className="w-full bg-white p-3.5 rounded-2xl border border-slate-200/80 shadow-xs flex items-center justify-between text-left hover:border-blue-300 transition-colors"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center shrink-0">
                <Building2 className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="text-[11px] font-semibold text-slate-400">BAĞLI MÜŞTERİ</div>
                <div className="text-xs font-bold text-slate-900 truncate">{customer.name}</div>
                <div className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5 truncate">
                  <MapPin className="w-3 h-3 shrink-0" />
                  {machine.locationNote} • {customer.district}
                </div>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
          </button>
        )}

        {/* Warranty & Install Grid */}
        <div className="grid grid-cols-2 gap-2.5">
          <div className="bg-white p-3.5 rounded-2xl border border-slate-200/80">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
              <Calendar className="w-3.5 h-3.5 text-blue-600" />
              Kurulum Tarihi
            </div>
            <div className="text-sm font-bold text-slate-900 mt-1.5">{formatDateTR(machine.installDate)}</div>
            <div className="text-[11px] text-slate-400 mt-0.5">Yetkili Kurulum</div>
          </div>

          <div className="bg-white p-3.5 rounded-2xl border border-slate-200/80">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
              {warrantyActive ? (
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              ) : (
                <ShieldAlert className="w-3.5 h-3.5 text-rose-500" />
              )}
              Garanti Durumu
            </div>
            <div className={`text-sm font-bold mt-1.5 ${warrantyActive ? 'text-emerald-700' : 'text-rose-600'}`}>
              {warrantyActive ? 'Garanti Kapsamında' : 'Garanti Sona Erdi'}
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">Bitiş: {formatDateTR(machine.warrantyEndDate)}</div>
          </div>
        </div>

        {/* Water Purification / Filter Info */}
        <div className="bg-gradient-to-br from-cyan-50 to-blue-50/70 p-4 rounded-2xl border border-cyan-200/80">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-cyan-600 text-white flex items-center justify-center">
                <Droplets className="w-4 h-4" />
              </div>
              <div>
                <div className="text-[11px] font-bold text-cyan-900 uppercase tracking-wide">
                  Su Arıtma & Filtre Bilgisi
                </div>
                <div className="text-xs font-bold text-slate-900">{machine.filterInfo.brandModel}</div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 mt-3 text-[11px]">
            <div className="bg-white/80 rounded-xl p-2.5">
              <div className="text-slate-500">Son Değişim</div>
              <div className="font-bold text-slate-900 mt-0.5">{formatDateTR(machine.filterInfo.lastChanged)}</div>
            </div>
            <div className="bg-white/80 rounded-xl p-2.5">
              <div className="text-slate-500">Sonraki Bakım</div>
              <div
                className={`font-bold mt-0.5 flex items-center gap-1 ${
                  filterDaysLeft <= 0
                    ? 'text-rose-600'
                    : filterDaysLeft <= 10
                    ? 'text-amber-600'
                    : 'text-emerald-700'
                }`}
              >
                {filterDaysLeft <= 0 ? (
                  <>
                    <AlertTriangle className="w-3 h-3" />
                    {Math.abs(filterDaysLeft)} gün gecikti
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-3 h-3" />
                    {filterDaysLeft} gün kaldı
                  </>
                )}
              </div>
            </div>
          </div>
          <div className="mt-2.5 text-[11px] text-cyan-900/80 flex items-center justify-between px-1">
            <span>Su Sertliği: <strong>{machine.filterInfo.waterHardness}</strong></span>
            <span>Döngü: <strong>{machine.filterInfo.cycleMonths} Ay</strong></span>
          </div>
        </div>

        {/* Chronological Service History */}
        <div className="pt-1">
          <div className="flex items-center justify-between mb-2.5 px-1">
            <h2 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-blue-600" />
              Geçmiş Servis & Arıza Kayıtları ({sortedRecords.length})
            </h2>
          </div>

          {sortedRecords.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 text-center text-xs text-slate-500">
              Bu makine için henüz servis kaydı bulunmuyor.
            </div>
          ) : (
            <div className="space-y-2.5">
              {sortedRecords.map((rec) => {
                const total =
                  rec.laborCost + rec.usedParts.reduce((s, p) => s + p.quantity * p.unitPrice, 0);
                return (
                  <button
                    key={rec.id}
                    onClick={() => onSelectRecord(rec)}
                    className="w-full bg-white p-3.5 rounded-2xl border border-slate-200/80 hover:border-blue-400 transition-all text-left shadow-2xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${serviceTypeBadge[rec.type]}`}
                        >
                          {serviceTypeLabel[rec.type]}
                        </span>
                        <span className="text-[11px] font-mono font-bold text-slate-600">{rec.faultCode}</span>
                      </div>
                      <span className="text-[11px] text-slate-400">{formatDateTR(rec.date)}</span>
                    </div>
                    <p className="text-xs text-slate-700 mt-2 line-clamp-2 leading-relaxed">{rec.description}</p>
                    <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px]">
                      <span className="text-slate-500">
                        {rec.recordNo} • {rec.usedParts.length} parça
                      </span>
                      <span className="font-bold text-blue-700 flex items-center gap-1">
                        {total.toLocaleString('tr-TR')} TL • Rapor
                        <ChevronRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* QR Code Preview Modal */}
      {showQrModal && (
        <div
          className="absolute inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-5 animate-fade-in"
          onClick={() => setShowQrModal(false)}
        >
          <div
            className="bg-white rounded-3xl p-6 w-full max-w-[320px] text-center shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="text-xs font-bold text-blue-600 uppercase tracking-wider">Benzersiz Makine QR</div>
            <div className="font-display text-base font-extrabold text-slate-900 mt-1">
              {machine.brand} {machine.model}
            </div>
            <div className="text-xs text-slate-500">{machine.serialNumber}</div>

            <div className="my-5 p-4 bg-slate-50 border-2 border-dashed border-slate-200 rounded-2xl flex flex-col items-center">
              <QrCodeImage value={machine.qrCode} size={170} />
              <div className="mt-2 font-mono text-sm font-extrabold text-slate-900 tracking-wider">
                {machine.qrCode}
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={handleDownloadQr}
                className="flex-1 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center justify-center gap-1.5"
              >
                <FileDown className="w-4 h-4" />
                Etiket PDF İndir
              </button>
              <button
                onClick={() => setShowQrModal(false)}
                className="px-4 py-3 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold"
              >
                Kapat
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
