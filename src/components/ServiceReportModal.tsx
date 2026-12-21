import React, { useState } from 'react';
import {
  X,
  CheckCircle2,
  FileDown,
  MessageCircle,
  Mail,
  MessageSquare,
  Calendar,
  Wrench,
  UserCheck,
} from 'lucide-react';
import type { Customer, Machine, ServiceRecord } from '../types';
import { downloadServiceReportPdf } from '../utils/pdfGenerator';

interface ServiceReportModalProps {
  record: ServiceRecord;
  machine: Machine;
  customer: Customer;
  isNew?: boolean;
  onClose: () => void;
  onNotify: (msg: string) => void;
}

export const ServiceReportModal: React.FC<ServiceReportModalProps> = ({
  record,
  machine,
  customer,
  isNew = false,
  onClose,
  onNotify,
}) => {
  const [downloading, setDownloading] = useState(false);

  const partsTotal = record.usedParts.reduce((s, p) => s + p.quantity * p.unitPrice, 0);
  const grandTotal = partsTotal + record.laborCost;

  const summaryText = `Sayın ${customer.contactName} (${customer.name}),\n\n${machine.brand} ${machine.model} (Seri: ${machine.serialNumber}) cihazınız için ${record.recordNo} numaralı teknik servis işlemi tamamlanmıştır.\n\nYapılan İşlem: ${record.description}\nToplam Tutar: ${grandTotal.toLocaleString('tr-TR')} TL\n${
    record.nextMaintenanceDate
      ? `Sonraki Planlı Bakım: ${new Date(record.nextMaintenanceDate).toLocaleDateString('tr-TR')}\n`
      : ''
  }\nPDF Servis Formu ektedir. İyi çalışmalar dileriz.\n— ServisPro Teknik Servis`;

  const handleDownloadPdf = async () => {
    setDownloading(true);
    try {
      await downloadServiceReportPdf(record, machine, customer);
      onNotify(`Servis Formu PDF indirildi (${record.recordNo})`);
    } finally {
      setDownloading(false);
    }
  };

  const handleShareWhatsApp = () => {
    const cleanPhone = customer.phone.replace(/[^\d]/g, '');
    const url = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(summaryText)}`;
    window.open(url, '_blank');
    onNotify('WhatsApp paylaşım ekranı açıldı!');
  };

  const handleShareEmail = () => {
    const subject = `Servis Formu (${record.recordNo}) — ${machine.brand} ${machine.model}`;
    window.location.href = `mailto:${customer.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(summaryText)}`;
    onNotify('E-posta istemcisi açıldı!');
  };

  const handleShareSms = () => {
    const cleanPhone = customer.phone.replace(/[^\d+]/g, '');
    window.location.href = `sms:${cleanPhone}?body=${encodeURIComponent(summaryText)}`;
    onNotify('SMS paylaşım ekranı açıldı!');
  };

  return (
    <div className="absolute inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex flex-col justify-end animate-fade-in">
      <div className="bg-white rounded-t-[28px] max-h-[92%] flex flex-col overflow-hidden shadow-2xl animate-slide-up">
        {/* Top bar */}
        <div className="px-5 pt-5 pb-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <div className="font-display text-sm font-extrabold text-slate-900">
                {isNew ? 'Servis Kaydı Tamamlandı!' : 'Dijital Servis Formu'}
              </div>
              <div className="text-[11px] font-mono text-slate-500">{record.recordNo}</div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-600"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Report preview body */}
        <div className="flex-1 overflow-y-auto no-scrollbar p-5 space-y-4">
          <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200/80 space-y-2.5 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-500">Müşteri</span>
              <span className="font-bold text-slate-900 text-right">{customer.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Makine</span>
              <span className="font-bold text-slate-900 text-right">
                {machine.brand} {machine.model}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Arıza / İşlem Kodu</span>
              <span className="font-mono font-bold text-blue-700">{record.faultCode}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Tarih</span>
              <span className="font-semibold text-slate-800">
                {new Date(record.date).toLocaleString('tr-TR', {
                  day: '2-digit',
                  month: 'short',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </span>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="text-[11px] font-bold text-slate-500 uppercase flex items-center gap-1">
              <Wrench className="w-3.5 h-3.5 text-blue-600" />
              Yapılan İşlem
            </div>
            <p className="text-xs text-slate-700 leading-relaxed bg-white border border-slate-200 rounded-xl p-3">
              {record.description}
            </p>
          </div>

          {record.usedParts.length > 0 && (
            <div className="space-y-1.5">
              <div className="text-[11px] font-bold text-slate-500 uppercase">Değişen Parçalar</div>
              <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
                {record.usedParts.map((p) => (
                  <div key={p.partId} className="px-3 py-2 flex justify-between text-xs">
                    <span className="text-slate-700">
                      {p.name} <strong className="text-slate-500">x{p.quantity}</strong>
                    </span>
                    <span className="font-bold text-slate-900">
                      {(p.quantity * p.unitPrice).toLocaleString('tr-TR')} TL
                    </span>
                  </div>
                ))}
                <div className="px-3 py-2 flex justify-between text-xs bg-slate-50 font-extrabold">
                  <span>Genel Toplam (İşçilik Dahil)</span>
                  <span className="text-blue-700">{grandTotal.toLocaleString('tr-TR')} TL</span>
                </div>
              </div>
            </div>
          )}

          {record.nextMaintenanceDate && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center gap-2.5 text-xs text-emerald-900">
              <Calendar className="w-4 h-4 text-emerald-600 shrink-0" />
              <div>
                <div className="font-bold">Sonraki Bakım Hatırlatması Kuruldu</div>
                <div className="text-[11px] text-emerald-800">
                  {new Date(record.nextMaintenanceDate).toLocaleDateString('tr-TR')} — {record.nextMaintenanceNote}
                </div>
              </div>
            </div>
          )}

          {(record.beforePhotos.length > 0 || record.afterPhotos.length > 0) && (
            <div className="flex gap-2 overflow-x-auto no-scrollbar">
              {record.beforePhotos.map((src, i) => (
                <div key={`b-${i}`} className="shrink-0 w-28">
                  <img src={src} alt="Öncesi" className="w-28 h-20 object-cover rounded-xl border border-amber-300" />
                  <div className="text-[10px] font-bold text-amber-700 text-center mt-1">Öncesi</div>
                </div>
              ))}
              {record.afterPhotos.map((src, i) => (
                <div key={`a-${i}`} className="shrink-0 w-28">
                  <img src={src} alt="Sonrası" className="w-28 h-20 object-cover rounded-xl border border-emerald-300" />
                  <div className="text-[10px] font-bold text-emerald-700 text-center mt-1">Sonrası</div>
                </div>
              ))}
            </div>
          )}

          {/* Customer Digital Signature Preview */}
          <div className="p-3 rounded-xl border border-slate-200 flex items-center justify-between">
            <div>
              <div className="text-[10px] font-bold text-slate-400 uppercase flex items-center gap-1">
                <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
                Müşteri Dijital İmzası
              </div>
              <div className="text-xs font-bold text-slate-800 mt-0.5">{record.signerName || customer.contactName}</div>
            </div>
            {record.customerSignature ? (
              <img src={record.customerSignature} alt="İmza" className="h-11 max-w-[130px] object-contain" />
            ) : (
              <span className="text-[11px] font-semibold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-lg">
                Onaylandı
              </span>
            )}
          </div>
        </div>

        {/* Action Footer: PDF Download + 1-click Share */}
        <div className="p-4 border-t border-slate-100 bg-slate-50 space-y-2.5">
          <button
            onClick={handleDownloadPdf}
            disabled={downloading}
            className="w-full py-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md transition-all"
          >
            <FileDown className="w-4 h-4" />
            {downloading ? 'PDF Oluşturuluyor...' : 'Servis Formunu PDF Olarak İndir'}
          </button>

          <div className="grid grid-cols-3 gap-2">
            <button
              onClick={handleShareWhatsApp}
              className="py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] flex items-center justify-center gap-1.5"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              WhatsApp
            </button>
            <button
              onClick={handleShareEmail}
              className="py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-[11px] flex items-center justify-center gap-1.5"
            >
              <Mail className="w-3.5 h-3.5" />
              E-posta
            </button>
            <button
              onClick={handleShareSms}
              className="py-2.5 rounded-xl bg-slate-700 hover:bg-slate-800 text-white font-bold text-[11px] flex items-center justify-center gap-1.5"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              SMS
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
