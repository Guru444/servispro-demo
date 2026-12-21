import React, { useEffect, useRef, useState } from 'react';
import {
  X,
  Camera,
  QrCode,
  Search,
  Flashlight,
  Sparkles,
  ChevronRight,
  AlertCircle,
} from 'lucide-react';
import type { Customer, Machine } from '../types';

interface QrScannerScreenProps {
  machines: Machine[];
  customers: Customer[];
  onScanSuccess: (machineId: string) => void;
  onClose: () => void;
}

export const QrScannerScreen: React.FC<QrScannerScreenProps> = ({
  machines,
  customers,
  onScanSuccess,
  onClose,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [manualCode, setManualCode] = useState('');
  const [manualError, setManualError] = useState('');
  const [flashOn, setFlashOn] = useState(false);
  const [scanningId, setScanningId] = useState<string | null>(null);

  useEffect(() => {
    let stream: MediaStream | null = null;
    const startCamera = async () => {
      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraError('Kamera önizlemesi bu cihazda kullanılamıyor. Aşağıdan örnek QR okutabilirsiniz.');
        return;
      }
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment' },
          audio: false,
        });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          setCameraActive(true);
        }
      } catch {
        setCameraError('Kamera izni verilmedi veya kamera bulunamadı. Aşağıdan örnek QR okutarak deneyin.');
      }
    };
    startCamera();
    return () => {
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  const handleSimulatedScan = (machineId: string) => {
    setScanningId(machineId);
    setTimeout(() => {
      onScanSuccess(machineId);
    }, 450);
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = manualCode.trim().toLowerCase();
    const found = machines.find(
      (m) =>
        m.qrCode.toLowerCase() === q ||
        m.serialNumber.toLowerCase() === q ||
        m.qrCode.toLowerCase().includes(q)
    );
    if (found) {
      handleSimulatedScan(found.id);
    } else {
      setManualError('Bu QR / Seri numarasına ait makine bulunamadı.');
    }
  };

  return (
    <div className="h-full flex flex-col bg-slate-950 text-white relative animate-fade-in">
      {/* Header */}
      <div className="px-5 pt-5 pb-3 flex items-center justify-between z-20">
        <button
          onClick={onClose}
          className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center backdrop-blur"
        >
          <X className="w-5 h-5" />
        </button>
        <div className="text-center">
          <div className="text-sm font-bold">QR Kod Okut</div>
          <div className="text-[11px] text-slate-400">Makine etiketini çerçeveye hizalayın</div>
        </div>
        <button
          onClick={() => setFlashOn(!flashOn)}
          className={`w-9 h-9 rounded-full flex items-center justify-center backdrop-blur transition-colors ${
            flashOn ? 'bg-amber-400 text-slate-950' : 'bg-white/10 text-white'
          }`}
          title="Flaş"
        >
          <Flashlight className="w-4 h-4" />
        </button>
      </div>

      {/* Camera Viewfinder */}
      <div className="relative mx-5 rounded-2xl overflow-hidden bg-slate-900 border border-slate-800 h-[250px] flex items-center justify-center">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className={`absolute inset-0 w-full h-full object-cover ${cameraActive ? 'opacity-80' : 'opacity-0'}`}
        />

        {!cameraActive && (
          <div className="absolute inset-0 bg-gradient-to-b from-slate-900 via-slate-900/95 to-slate-950 flex flex-col items-center justify-center px-6 text-center">
            <Camera className="w-8 h-8 text-slate-600 mb-2" />
            <p className="text-[11px] text-slate-400 max-w-[240px]">
              {cameraError || 'Kamera başlatılıyor...'}
            </p>
          </div>
        )}

        {/* Viewfinder frame */}
        <div className="relative z-10 w-[210px] h-[210px]">
          <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-blue-400 rounded-tl-xl" />
          <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-blue-400 rounded-tr-xl" />
          <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-blue-400 rounded-bl-xl" />
          <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-blue-400 rounded-br-xl" />

          {/* Animated laser */}
          <div className="absolute top-0 left-2 right-2 h-0.5 bg-blue-400 shadow-[0_0_12px_2px_rgba(96,165,250,0.9)] animate-scanline" />

          {scanningId && (
            <div className="absolute inset-0 bg-emerald-500/20 backdrop-blur-[1px] rounded-xl flex items-center justify-center">
              <div className="bg-emerald-500 text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-lg">
                ✓ QR Okundu!
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Sheet: Instant Demo Scans + Manual Entry */}
      <div className="flex-1 mt-4 bg-white text-slate-900 rounded-t-[26px] px-5 pt-5 pb-6 overflow-y-auto no-scrollbar">
        <div className="flex items-center gap-2 mb-3">
          <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider bg-blue-50 text-blue-700 px-2.5 py-1 rounded-full">
            <Sparkles className="w-3 h-3" />
            Hızlı Demo QR Simülasyonu
          </span>
        </div>
        <p className="text-xs text-slate-500 mb-3">
          Fiziksel etiket olmadan denemek için aşağıdaki bir makine QR koduna dokunun:
        </p>

        <div className="space-y-2 mb-5">
          {machines.slice(0, 4).map((m) => {
            const cust = customers.find((c) => c.id === m.customerId);
            return (
              <button
                key={m.id}
                onClick={() => handleSimulatedScan(m.id)}
                className="w-full p-3 rounded-xl border border-slate-200 hover:border-blue-500 hover:bg-blue-50/40 active:scale-[0.99] transition-all flex items-center gap-3 text-left"
              >
                <div className="w-10 h-10 rounded-lg bg-slate-900 text-white flex items-center justify-center shrink-0">
                  <QrCode className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-900 truncate">
                      {m.brand} {m.model}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-500 truncate">
                    {cust?.name} • <span className="font-mono text-blue-700 font-semibold">{m.qrCode}</span>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
              </button>
            );
          })}
        </div>

        {/* Manual code entry */}
        <form onSubmit={handleManualSubmit} className="pt-3 border-t border-slate-100">
          <label className="block text-[11px] font-semibold text-slate-500 mb-1.5">
            Veya QR / Seri Numarasını Elle Girin
          </label>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={manualCode}
                onChange={(e) => {
                  setManualCode(e.target.value);
                  setManualError('');
                }}
                placeholder="Örn: SRV-2026-1042"
                className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:border-blue-600"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2.5 bg-slate-900 text-white text-xs font-bold rounded-xl hover:bg-slate-800"
            >
              Bul
            </button>
          </div>
          {manualError && (
            <div className="mt-2 flex items-center gap-1.5 text-[11px] text-rose-600 font-medium">
              <AlertCircle className="w-3.5 h-3.5" />
              {manualError}
            </div>
          )}
        </form>
      </div>
    </div>
  );
};
