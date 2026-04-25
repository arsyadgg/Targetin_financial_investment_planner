import React, { useState, useMemo } from 'react';
import { 
  Target, 
  Calculator, 
  Shield, 
  TrendingUp, 
  Zap, 
  Clock, 
  TrendingUp as ProfitIcon, 
  HelpCircle,
  CheckCircle2,
  Heart,
  ChevronLeft,
  BarChart3
} from 'lucide-react';

const FinancialPlanner = () => {
  const [activeTab, setActiveTab] = useState('targetin');
  
  // --- STATE TARGETIN ---
  const [target, setTarget] = useState('');
  const [monthly, setMonthly] = useState('');
  const [initial, setInitial] = useState('');
  const [risk, setRisk] = useState('Moderat');
  const [isSharia, setIsSharia] = useState(false);
  const [showResult, setShowResult] = useState(false);
  const [showTooltip, setShowTooltip] = useState(false);

  // --- STATE KALKULATOR ---
  const [calcInitial, setCalcInitial] = useState('');
  const [calcMonthly, setCalcMonthly] = useState('');
  const [calcReturn, setCalcReturn] = useState('');
  const [calcDuration, setCalcDuration] = useState('');
  const [showCalcResult, setShowCalcResult] = useState(false);

  // --- UTILS ---
  const handleInputChange = (e, setter) => {
    const input = e.target;
    const rawValue = input.value.replace(/\D/g, '');
    const cursorSelection = input.selectionStart;
    const oldLength = input.value.length;
    setter(rawValue);
    setTimeout(() => {
      const formattedValue = formatForDisplay(rawValue);
      const newLength = formattedValue.length;
      const lengthDiff = newLength - oldLength;
      const newCursorPos = Math.max(0, cursorSelection + lengthDiff);
      input.setSelectionRange(newCursorPos, newCursorPos);
    }, 0);
  };

  const formatForDisplay = (value) => {
    if (!value) return '';
    const number = value.toString().replace(/\D/g, '');
    return 'Rp ' + number.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  };

  // --- DATA PROFIL RISIKO ---
  const riskProfiles = {
    Konservatif: { 
      rate: 0.04, icon: <Shield size={18} />, 
      desc: isSharia ? 'Fokus pada instrumen Sukuk negara dan reksadana pasar uang syariah dengan risiko rendah.' : 'Fokus pada keamanan aset utama dengan fluktuasi harga yang sangat rendah.',
      allocation: { rd: 70, saham: 10, emas: 20 },
      instruments: isSharia ? ['Pasar Uang Syariah', 'Saham ISSI', 'Emas Fisik'] : ['Pasar Uang', 'Saham Unggulan', 'Emas'],
      colors: ['bg-emerald-300', 'bg-emerald-500', 'bg-emerald-700'],
      textClass: 'text-emerald-600', bgClass: 'bg-emerald-50', borderClass: 'border-emerald-100'
    },
    Moderat: { 
      rate: 0.08, icon: <TrendingUp size={18} />, 
      desc: isSharia ? 'Keseimbangan antara Sukuk korporasi syariah dan saham-saham dalam Jakarta Islamic Index (JII).' : 'Menyeimbangkan pertumbuhan aset jangka panjang dengan risiko yang masih bisa ditoleransi.',
      allocation: { rd: 40, saham: 30, emas: 30 },
      instruments: isSharia ? ['Sukuk Korporasi', 'Saham JII', 'Emas Fisik'] : ['Obligasi', 'Saham Bluechip', 'Emas'],
      colors: ['bg-orange-300', 'bg-orange-500', 'bg-orange-600'],
      textClass: 'text-orange-600', bgClass: 'bg-orange-50', borderClass: 'border-orange-100'
    },
    Agresif: { 
      rate: 0.12, icon: <Zap size={18} />, 
      desc: isSharia ? 'Mengejar pertumbuhan maksimal pada saham-saham dalam Daftar Efek Syariah (DES) yang produktif.' : 'Mengejar imbal hasil maksimal dengan siap menerima fluktuasi pasar yang tinggi.',
      allocation: { rd: 10, saham: 70, emas: 20 },
      instruments: isSharia ? ['Pasar Uang Syariah', 'Saham Pertumbuhan DES', 'Emas Batangan'] : ['Pasar Uang', 'Saham Agresif', 'Emas'],
      colors: ['bg-red-300', 'bg-red-500', 'bg-red-700'],
      textClass: 'text-red-600', bgClass: 'bg-red-50', borderClass: 'border-red-100'
    }
  };

  // --- LOGIKA KALKULASI ---
  const targetResults = useMemo(() => {
    const targetNum = parseFloat(target) || 0;
    const monthlyNum = parseFloat(monthly) || 0;
    const initialNum = parseFloat(initial) || 0;
    if (targetNum <= 0 || monthlyNum <= 0) return { years: 0, totalProfit: 0, finalValue: 0 };
    const monthlyRate = riskProfiles[risk].rate / 12;
    let balance = initialNum;
    let totalInv = initialNum;
    let months = 0;
    while (balance < targetNum && months < 600) {
      months++; balance += monthlyNum; totalInv += monthlyNum; balance *= (1 + monthlyRate);
    }
    return { years: (months / 12).toFixed(1), totalProfit: Math.round(balance - totalInv), finalValue: Math.round(balance) };
  }, [target, monthly, initial, risk]);

  const calcResults = useMemo(() => {
    const initialNum = parseFloat(calcInitial) || 0;
    const monthlyNum = parseFloat(calcMonthly) || 0;
    const annualRate = (parseFloat(calcReturn) || 0) / 100;
    const durationMonths = parseFloat(calcDuration) || 0;
    const monthlyRate = annualRate / 12;
    let balance = initialNum;
    let totalInvested = initialNum;
    const report = [];
    report.push({ month: 0, invested: initialNum, profit: 0, balance: initialNum });
    for (let i = 1; i <= durationMonths; i++) {
      const profitThisMonth = balance * monthlyRate;
      balance = balance + monthlyNum + profitThisMonth;
      totalInvested += monthlyNum;
      report.push({ month: i, invested: totalInvested, profit: Math.round(profitThisMonth), balance: Math.round(balance) });
    }
    const totalProfit = balance - totalInvested;
    return { report, finalBalance: Math.round(balance), totalInvested, totalProfit: Math.round(totalProfit), profitMargin: totalInvested > 0 ? ((totalProfit / totalInvested) * 100).toFixed(2) : 0 };
  }, [calcInitial, calcMonthly, calcReturn, calcDuration]);

  return (
    <div className="flex flex-col min-h-screen bg-[#F8FAFC]">
      <header className="w-full bg-white border-b border-slate-100 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 py-4 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="bg-sky-500 p-2 rounded-lg text-white"><BarChart3 size={20} /></div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">Target<span className="text-sky-500">in</span>.</h1>
          </div>
          <div className="bg-slate-100 p-1 rounded-xl flex w-full md:w-auto">
            {['targetin', 'kalkulator'].map((tab) => (
              <button key={tab} onClick={() => setActiveTab(tab)} className={`flex-1 md:flex-none px-6 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === tab ? 'bg-white text-sky-600 shadow-sm' : 'text-slate-500'}`}>
                {tab === 'targetin' ? 'Rencana Target' : 'Kalkulator Aset'}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="flex-grow w-full max-w-6xl mx-auto p-4 py-8">
        {activeTab === 'targetin' ? (
          <div className="flex flex-col lg:flex-row gap-6 animate-in fade-in duration-500">
            {/* INPUT PANEL RENCANA TARGET */}
            <div className="w-full lg:w-1/3 bg-white p-8 rounded-3xl shadow-xl shadow-sky-100/20 border border-slate-100 self-start">
              <div className="flex items-center gap-3 mb-8">
                <div className="p-2.5 bg-sky-50 text-sky-500 rounded-xl"><Target size={22} /></div>
                <h2 className="text-xl font-bold text-slate-900 tracking-tight">Atur Target</h2>
              </div>
              <div className="space-y-6">
                {[
                  { label: 'Target Dana (Rp)', val: target, set: setTarget },
                  { label: 'Kemampuan Nabung (Bulan)', val: monthly, set: setMonthly },
                  { label: 'Modal Awal (Opsional)', val: initial, set: setInitial }
                ].map((item, i) => (
                  <div key={i}>
                    <label className="block text-[11px] font-bold text-slate-400 uppercase mb-2 ml-1 tracking-wider">{item.label}</label>
                    <input type="text" inputMode="numeric" placeholder="Rp 0" className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-sky-400 focus:bg-white outline-none transition-all font-bold text-lg" value={formatForDisplay(item.val)} onChange={(e) => handleInputChange(e, item.set)} />
                  </div>
                ))}
                <button onClick={() => { if (target && monthly) setShowResult(true); }} className="w-full bg-sky-500 hover:bg-sky-600 text-white font-extrabold py-4 rounded-2xl flex items-center justify-center gap-2 shadow-lg active:scale-95 transition-all mt-4"><Calculator size={22} /> Analisa Hasil</button>
              </div>
            </div>

            {/* HASIL PANEL RENCANA TARGET */}
            <div className="w-full lg:w-2/3">
              {!showResult ? (
                <div className="h-full min-h-[400px] border-2 border-dashed border-slate-200 rounded-[2.5rem] flex flex-col items-center justify-center text-center p-8 bg-white/50">
                  <Clock size={40} className="text-slate-200 mb-4 animate-pulse" />
                  <p className="text-slate-400 font-bold">Lakukan kalkulasi untuk melihat proyeksi kamu.</p>
                </div>
              ) : (
                <div className="bg-white rounded-[2.5rem] shadow-xl border border-slate-100">
                  <div className="flex flex-col sm:flex-row bg-slate-50/50 p-2 gap-2 border-b border-slate-100 rounded-t-[2.5rem]">
                    <div className="flex flex-1 gap-1">
                      {Object.keys(riskProfiles).map((name) => (
                        <button key={name} onClick={() => setRisk(name)} className={`flex-1 py-4 flex items-center justify-center gap-2 text-sm font-bold rounded-2xl transition-all ${risk === name ? `bg-white ${riskProfiles[name].textClass} shadow-sm border border-slate-100` : 'text-slate-400'}`}>
                          {riskProfiles[name].icon} {name}
                        </button>
                      ))}
                    </div>
                    <button onClick={() => setIsSharia(!isSharia)} className={`flex items-center justify-center gap-2 px-6 py-3 rounded-2xl text-xs font-bold transition-all border-2 ${isSharia ? 'bg-emerald-600 border-emerald-600 text-white shadow-lg' : 'bg-white border-slate-200 text-slate-400'}`}>
                      <CheckCircle2 size={16} /> {isSharia ? 'Syariah Aktif' : 'Prinsip Syariah'}
                    </button>
                  </div>
                  <div className="p-8">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                      <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100">
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Waktu Terkumpul</p>
                        <p className="text-3xl font-black mt-2 text-slate-900 tracking-tight">{targetResults.years.replace('.', ',')} <span className="text-xs font-bold text-slate-400">Thn</span></p>
                      </div>
                      <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100">
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Rate / Tahun</p>
                        <p className={`text-3xl font-black mt-2 ${riskProfiles[risk].textClass}`}>{(riskProfiles[risk].rate * 100)}%</p>
                      </div>
                      <div className="bg-emerald-600 p-6 rounded-3xl shadow-lg text-white relative">
                        <div className="flex items-center gap-1.5 mb-2">
                          <p className="text-[10px] font-bold text-white/70 uppercase tracking-widest">Total Profit</p>
                          <button onMouseEnter={() => setShowTooltip(true)} onMouseLeave={() => setShowTooltip(false)} className="text-white/60"><HelpCircle size={14} /></button>
                          {showTooltip && (
                            <div className="absolute z-50 bottom-full left-1/2 -translate-x-1/2 mb-4 w-64 p-4 bg-slate-900 text-white text-[11px] rounded-2xl shadow-2xl leading-relaxed">
                              <span className="text-emerald-400 font-bold block mb-1 uppercase tracking-tighter">Mekanisme Pertumbuhan:</span>
                              {isSharia ? "Proyeksi berdasarkan instrumen syariah, bebas Riba, Maysir, dan Gharar sesuai prinsip Islam." : "Hasil akumulasi investasi rutin ditambah bunga majemuk (compounding) dari rata-rata kinerja pasar."}
                              <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-slate-900 rotate-45"></div>
                            </div>
                          )}
                        </div>
                        <p className="text-xl font-black tracking-tight">Rp {targetResults.totalProfit.toLocaleString('id-ID')}</p>
                        <p className="text-[9px] font-bold text-white/60 uppercase mt-1">Estimasi: Rp {targetResults.finalValue.toLocaleString('id-ID')}</p>
                      </div>
                    </div>
                    {/* Karakter & Alokasi Targetin (Tetap Hijau/Orange/Merah Sesuai Risiko) */}
                    <div className={`flex items-start gap-4 p-6 rounded-[2rem] mb-8 border ${riskProfiles[risk].bgClass} ${riskProfiles[risk].borderClass}`}>
                      <div className={`p-3 bg-white rounded-xl shadow-sm ${riskProfiles[risk].textClass}`}>{riskProfiles[risk].icon}</div>
                      <div>
                        <h4 className="font-bold text-base text-slate-900 uppercase tracking-tight">Karakter {risk}</h4>
                        <p className="text-slate-600 text-xs leading-relaxed mt-1">{riskProfiles[risk].desc}</p>
                      </div>
                    </div>
                    <h4 className="font-bold text-slate-900 text-xs flex items-center gap-2 mb-4 uppercase tracking-widest"><ProfitIcon size={18} className={riskProfiles[risk].textClass} /> Strategi Alokasi Aset</h4>
                    <div className="w-full h-3 flex rounded-full overflow-hidden mb-6 bg-slate-100 shadow-inner">
                      <div className={`${riskProfiles[risk].colors[0]}`} style={{ width: `${riskProfiles[risk].allocation.rd}%` }}></div>
                      <div className={`${riskProfiles[risk].colors[1]}`} style={{ width: `${riskProfiles[risk].allocation.saham}%` }}></div>
                      <div className={`${riskProfiles[risk].colors[2]}`} style={{ width: `${riskProfiles[risk].allocation.emas}%` }}></div>
                    </div>
                    <div className="grid grid-cols-1 gap-3">
                      {riskProfiles[risk].instruments.map((label, idx) => (
                        <div key={idx} className="flex items-center gap-4 p-4 rounded-2xl border border-slate-50 bg-slate-50/40 hover:bg-white hover:shadow-md transition-all">
                          <div className={`w-10 h-10 flex items-center justify-center rounded-xl text-white font-black text-xs shadow-md ${riskProfiles[risk].colors[idx]}`}>
                            {idx === 0 ? riskProfiles[risk].allocation.rd : idx === 1 ? riskProfiles[risk].allocation.saham : riskProfiles[risk].allocation.emas}%
                          </div>
                          <div className="flex-1">
                            <h5 className="font-bold text-slate-900 text-sm flex items-center gap-2">{label} {isSharia && <CheckCircle2 size={14} className="text-emerald-500" />}</h5>
                            <p className="text-[10px] text-slate-400">Instrumen pilihan untuk verifikasi risiko.</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : (
          /* --- TAB KALKULATOR ASET --- */
          <div className="flex flex-col gap-8 animate-in fade-in duration-500">
            {!showCalcResult ? (
              <div className="max-w-2xl mx-auto w-full bg-white p-10 md:p-14 rounded-[2.5rem] shadow-2xl shadow-sky-100/40 border border-slate-100">
                <div className="text-center mb-10">
                  <h2 className="text-3xl font-black text-slate-900 mb-2">Kalkulator Aset 🚀</h2>
                  <p className="text-slate-400 font-medium">Hitung proyeksi aset berdasarkan pertumbuhan bulanan.</p>
                </div>
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-xs font-bold text-slate-500 mb-2 uppercase tracking-wider">Modal Awal</label>
                      <input type="text" inputMode="numeric" placeholder="Rp 0" className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-sky-400 outline-none transition-all font-bold" value={formatForDisplay(calcInitial)} onChange={(e) => handleInputChange(e, setCalcInitial)} />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-500 mb-2 uppercase tracking-wider">Nabung Bulanan</label>
                      <input type="text" inputMode="numeric" placeholder="Rp 0" className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-sky-400 outline-none transition-all font-bold" value={formatForDisplay(calcMonthly)} onChange={(e) => handleInputChange(e, setCalcMonthly)} />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-xs font-bold text-slate-500 mb-2 uppercase tracking-wider">Return (%/Tahun)</label>
                      <input type="number" placeholder="Ex: 8" className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-sky-400 outline-none transition-all font-bold" value={calcReturn} onChange={(e) => setCalcReturn(e.target.value)} />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-500 mb-2 uppercase tracking-wider">Durasi (Bulan)</label>
                      <input type="number" placeholder="0" className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-sky-400 outline-none transition-all font-bold" value={calcDuration} onChange={(e) => setCalcDuration(e.target.value)} />
                    </div>
                  </div>
                  <button onClick={() => { if (calcDuration && calcReturn) setShowCalcResult(true); }} className="w-full bg-sky-600 hover:bg-sky-700 text-white font-black py-5 rounded-3xl flex items-center justify-center gap-3 shadow-xl transition-all active:scale-[0.98] text-lg">Hitung Sekarang</button>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                <button onClick={() => setShowCalcResult(false)} className="flex items-center gap-2 text-slate-500 font-bold text-sm hover:text-slate-800 transition-colors"><ChevronLeft size={18} /> Hitung Ulang</button>
                
                {/* RINGKASAN INVESTASI (KEMBALI KE HIJAU) */}
                <div className="bg-white p-8 rounded-[2.5rem] shadow-xl border border-slate-100">
                  <div className="flex flex-col md:flex-row justify-between gap-8">
                    <div className="flex-1">
                      <p className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4">Ringkasan Investasi</p>
                      <p className="text-sm font-bold text-slate-500 mb-1">Estimasi Saldo Akhir</p>
                      <h3 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tighter mb-8">Rp {calcResults.finalBalance.toLocaleString('id-ID')}</h3>
                      <div className="flex gap-8 border-t border-slate-50 pt-8">
                        <div><p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Total Modal</p><p className="text-lg font-black text-slate-800">Rp {calcResults.totalInvested.toLocaleString('id-ID')}</p></div>
                        {/* Profit menjadi hijau */}
                        <div><p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Total Profit</p><p className="text-lg font-black text-emerald-600">+Rp {calcResults.totalProfit.toLocaleString('id-ID')}</p></div>
                      </div>
                    </div>
                    {/* Profit Margin Box menjadi hijau */}
                    <div className="bg-emerald-50 border border-emerald-100 p-8 rounded-3xl text-center min-w-[200px] flex flex-col justify-center">
                      <p className="text-xs font-bold text-emerald-600 uppercase mb-2 tracking-widest">Pertumbuhan</p>
                      <p className="text-4xl font-black text-emerald-700 tracking-tight">~{calcResults.profitMargin}%</p>
                      <div className="mt-4"><span className="bg-emerald-100 text-emerald-700 text-[10px] font-black px-3 py-1.5 rounded-full uppercase">Profit Margin</span></div>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-[2.5rem] shadow-xl border border-slate-100 overflow-hidden">
                  <div className="p-8 border-b border-slate-50 flex justify-between items-center"><h4 className="text-lg font-black text-slate-900">Laporan Bulanan</h4><span className="text-xs font-bold text-slate-400 uppercase tracking-widest">{calcDuration} Bulan</span></div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="bg-slate-50 text-slate-400 text-[10px] font-black uppercase tracking-widest"><th className="p-6">Bulan Ke-</th><th className="p-6">Modal Disetor</th><th className="p-6">Profit Bulanan</th><th className="p-6 text-right">Total Saldo</th></tr>
                      </thead>
                      <tbody className="divide-y divide-slate-50">
                        {calcResults.report.map((row) => (
                          <tr key={row.month} className="hover:bg-slate-50/50 transition-colors">
                            <td className="p-6 text-slate-900 font-bold">{row.month}</td>
                            <td className="p-6 text-slate-500">Rp {row.invested.toLocaleString('id-ID')}</td>
                            {/* Profit bulanan menjadi hijau */}
                            <td className="p-6 text-emerald-600">+{row.profit > 0 ? `Rp ${row.profit.toLocaleString('id-ID')}` : 'Rp 0'}</td>
                            <td className="p-6 text-right text-slate-900 font-black">Rp {row.balance.toLocaleString('id-ID')}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      <footer className="w-full py-12 px-4 text-center border-t border-slate-100 bg-white">
        <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.3em] mb-4">© 2026 Targetin Project</p>
        <div className="flex items-center justify-center gap-2 text-slate-500 text-xs font-bold">
          <span>Dibuat dengan</span><Heart size={14} className="text-red-500 fill-red-500" /><span>oleh</span><span className="text-slate-900 uppercase">Arsyad A</span>
        </div>
      </footer>
    </div>
  );
};

export default FinancialPlanner;