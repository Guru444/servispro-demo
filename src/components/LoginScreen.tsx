import React, { useState } from 'react';
import {
  Wrench,
  Lock,
  Mail,
  Eye,
  EyeOff,
  Fingerprint,
  ShieldCheck,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';
import type { UserProfile } from '../types';

interface LoginScreenProps {
  onLogin: (user: UserProfile) => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ onLogin }) => {
  const [role, setRole] = useState<'teknisyen' | 'yonetici'>('teknisyen');
  const [email, setEmail] = useState('ahmet.yilmaz@servispro.com.tr');
  const [password, setPassword] = useState('••••••••');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleRoleChange = (nextRole: 'teknisyen' | 'yonetici') => {
    setRole(nextRole);
    if (nextRole === 'teknisyen') {
      setEmail('ahmet.yilmaz@servispro.com.tr');
    } else {
      setEmail('murat.kaya@servispro.com.tr');
    }
  };

  const triggerLogin = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      onLogin(
        role === 'teknisyen'
          ? {
              name: 'Ahmet Yılmaz',
              role: 'teknisyen',
              roleLabel: 'Kıdemli Saha Teknisyeni',
              email: 'ahmet.yilmaz@servispro.com.tr',
              companyName: 'ServisPro Teknik A.Ş.',
              phone: '+90 532 100 44 78',
            }
          : {
              name: 'Murat Kaya',
              role: 'yonetici',
              roleLabel: 'Servis Operasyon Yöneticisi',
              email: 'murat.kaya@servispro.com.tr',
              companyName: 'ServisPro Teknik A.Ş.',
              phone: '+90 532 100 44 00',
            }
      );
    }, 350);
  };

  return (
    <div className="h-full flex flex-col bg-slate-950 text-white overflow-y-auto no-scrollbar relative">
      {/* Top gradient hero */}
      <div className="relative px-6 pt-12 pb-8 overflow-hidden">
        <div className="absolute -top-24 -right-24 w-64 h-64 bg-blue-600/30 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-12 -left-20 w-52 h-52 bg-cyan-500/20 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center shadow-lg shadow-blue-600/30 border border-blue-400/30">
            <Wrench className="w-6 h-6 text-white" />
          </div>
          <div>
            <div className="font-display text-2xl font-extrabold tracking-tight flex items-center gap-1.5">
              ServisPro
              <span className="text-[10px] font-bold uppercase tracking-wider bg-blue-500/20 text-blue-300 border border-blue-400/30 px-2 py-0.5 rounded-full">
                MOBİL
              </span>
            </div>
            <p className="text-xs text-slate-400">QR Makine Takip & Saha Servis Yönetimi</p>
          </div>
        </div>

        <div className="relative z-10 mt-7">
          <h1 className="font-display text-2xl font-bold leading-snug">
            Saha operasyonunuzu <span className="text-blue-400">tek dokunuşla</span> yönetin.
          </h1>
          <p className="text-xs text-slate-400 mt-2 leading-relaxed">
            QR kod okutun, makine geçmişini görün, iş emri açıp dijital imzalı PDF servis formunu anında paylaşın.
          </p>
        </div>
      </div>

      {/* Bottom white card */}
      <div className="flex-1 bg-white text-slate-900 rounded-t-[28px] px-6 pt-6 pb-8 shadow-2xl flex flex-col justify-between">
        <form onSubmit={triggerLogin} className="space-y-4">
          {/* Role selector */}
          <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-xl">
            <button
              type="button"
              onClick={() => handleRoleChange('teknisyen')}
              className={`py-2 text-xs font-semibold rounded-lg transition-all ${
                role === 'teknisyen'
                  ? 'bg-white text-blue-700 shadow-sm'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              Saha Teknisyeni
            </button>
            <button
              type="button"
              onClick={() => handleRoleChange('yonetici')}
              className={`py-2 text-xs font-semibold rounded-lg transition-all ${
                role === 'yonetici'
                  ? 'bg-white text-blue-700 shadow-sm'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              Servis Yöneticisi
            </button>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                Kurumsal E-posta
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">Şifre</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full pl-10 pr-11 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs pt-0.5">
            <label className="flex items-center gap-2 text-slate-600 cursor-pointer">
              <input type="checkbox" defaultChecked className="rounded border-slate-300 text-blue-600" />
              Beni hatırla
            </label>
            <span className="text-blue-600 font-semibold">Demo Hesabı Hazır</span>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 active:scale-[0.99] text-white font-bold text-sm shadow-lg shadow-blue-600/25 flex items-center justify-center gap-2 transition-all"
          >
            {loading ? (
              <span>Giriş yapılıyor...</span>
            ) : (
              <>
                <span>Giriş Yap</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => triggerLogin()}
            className="w-full py-3 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 font-semibold text-xs flex items-center justify-center gap-2 transition-all"
          >
            <Fingerprint className="w-4 h-4 text-blue-600" />
            FaceID / Hızlı Demo Girişi
          </button>
        </form>

        <div className="mt-6 pt-4 border-t border-slate-100">
          <div className="flex items-center justify-center gap-4 text-[11px] text-slate-500">
            <span className="flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              SSL Güvenli
            </span>
            <span className="flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-blue-600" />
              Çevrimdışı Senkron
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
