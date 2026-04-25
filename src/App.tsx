/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Database, 
  RefreshCcw, 
  TrendingUp, 
  Building2, 
  PieChart as PieChartIcon, 
  Table as TableIcon,
  ChevronDown,
  ExternalLink,
  Search,
  Filter,
  AlertCircle,
  AreaChart as AreaChartIcon
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Cell, 
  PieChart, 
  Pie,
  Legend,
  AreaChart,
  Area
} from 'recharts';
import { cn } from './lib/utils';

// Types based on the spreadsheet columns
interface DashboardData {
  Periode: string;
  'Nama Perusahaan': string;
  'Jenis BKC': string;
  'Jenis HT': string;
  CK4C: number;
  CK5: number;
  P3C: number;
  'CK-1': number;
  'CK-2': number;
  SALDO: number;
  'CK-1C': number;
  Satuan: string;
}

const COLORS = [
  '#2563eb', '#7c3aed', '#db2777', '#dc2626', 
  '#ea580c', '#ca8a04', '#16a34a', '#0891b2'
];

export default function App() {
  const [data, setData] = useState<DashboardData[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [gasUrl, setGasUrl] = useState<string>(localStorage.getItem('gas_url') || '');
  const [urlInput, setUrlInput] = useState(gasUrl);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedHT, setSelectedHT] = useState<string>('ALL');
  const [selectedPeriode, setSelectedPeriode] = useState<string>('ALL');
  const [activeTab, setActiveTab] = useState<'dashboard' | 'punggur'>('dashboard');

  const fetchData = async (url: string) => {
    if (!url) return;
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error('Gagal mengambil data dari Google Sheet');
      const json = await response.json();
      
      // Sanitize and convert values to numbers
      const sanitizeNumber = (val: any) => {
        if (typeof val === 'number') return val;
        if (typeof val === 'string') {
          // Remove dots (thousands separators) and handle comma as decimal if needed
          const cleaned = val.replace(/\./g, '').replace(/,/g, '.');
          return parseFloat(cleaned) || 0;
        }
        return 0;
      };

      const sanitized = json.map((item: any) => ({
        ...item,
        CK4C: sanitizeNumber(item.CK4C),
        CK5: sanitizeNumber(item.CK5),
        P3C: sanitizeNumber(item.P3C),
        'CK-1': sanitizeNumber(item['CK-1']),
        'CK-2': sanitizeNumber(item['CK-2']),
        SALDO: sanitizeNumber(item.SALDO),
        'CK-1C': sanitizeNumber(item['CK-1C']),
      }));
      
      setData(sanitized);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Terjadi kesalahan sistem');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (gasUrl) fetchData(gasUrl);
  }, [gasUrl]);

  const handleSaveUrl = () => {
    localStorage.setItem('gas_url', urlInput);
    setGasUrl(urlInput);
  };

  // Memoized Calculations
  const filteredData = useMemo(() => {
    return data.filter(item => {
      const matchesSearch = item['Nama Perusahaan'].toLowerCase().includes(searchQuery.toLowerCase()) ||
                          item.Periode.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesHT = selectedHT === 'ALL' || item['Jenis HT'] === selectedHT;
      const matchesPeriode = selectedPeriode === 'ALL' || item.Periode === selectedPeriode;
      return matchesSearch && matchesHT && matchesPeriode;
    });
  }, [data, searchQuery, selectedHT, selectedPeriode]);

  const stats = useMemo(() => {
    return {
      totalCK4C: filteredData.reduce((acc, curr) => acc + curr.CK4C, 0),
      totalCK5: filteredData.reduce((acc, curr) => acc + curr.CK5, 0),
      totalP3C: filteredData.reduce((acc, curr) => acc + curr.P3C, 0),
      totalSaldo: filteredData.reduce((acc, curr) => acc + curr.SALDO, 0),
    };
  }, [filteredData]);

  const htStats = useMemo(() => {
    const counts: Record<string, number> = {};
    filteredData.forEach(item => {
      counts[item['Jenis HT']] = (counts[item['Jenis HT']] || 0) + 1;
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [filteredData]);

  const companyComparison = useMemo(() => {
    const summary: Record<string, { name: string; ck4c: number; ck5: number }> = {};
    filteredData.slice(0, 15).forEach(item => {
      const name = item['Nama Perusahaan'];
      if (!summary[name]) {
        summary[name] = { name, ck4c: 0, ck5: 0 };
      }
      summary[name].ck4c += item.CK4C;
      summary[name].ck5 += item.CK5;
    });
    return Object.values(summary).sort((a, b) => b.ck4c - a.ck4c);
  }, [filteredData]);

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'decimal',
      minimumFractionDigits: 0,
    }).format(val);
  };

  return (
    <div className="min-h-screen bg-[#020617] text-slate-100 font-sans relative flex overflow-hidden">
      {/* Background Mesh Gradients */}
      <div className="fixed top-[-100px] left-[-100px] w-[500px] h-[500px] bg-indigo-600 rounded-full blur-[120px] opacity-20 pointer-events-none"></div>
      <div className="fixed bottom-[-150px] right-[-50px] w-[600px] h-[600px] bg-teal-500 rounded-full blur-[140px] opacity-10 pointer-events-none"></div>
      
      {/* Sidebar */}
      <aside className="w-72 h-screen bg-white/5 backdrop-blur-2xl border-r border-white/10 flex flex-col p-8 z-50 shrink-0">
        <div className="flex items-center gap-3 mb-12">
          <div className="w-12 h-12 bg-indigo-500 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <Database size={24} className="text-white" />
          </div>
          <div>
            <span className="text-xl font-black tracking-tight block">AIS <span className="text-indigo-400">TOOLS</span></span>
            <span className="text-[10px] text-slate-500 uppercase font-bold tracking-widest">Management v1.2</span>
          </div>
        </div>
        
        <nav className="space-y-3 flex-grow">
          <button 
            onClick={() => setActiveTab('dashboard')}
            className={cn(
              "w-full flex items-center gap-4 px-5 py-4 rounded-2xl transition-all duration-300 font-bold text-sm",
              activeTab === 'dashboard' ? "bg-white/10 text-white shadow-xl border border-white/10" : "text-slate-400 hover:bg-white/5 hover:text-slate-200"
            )}
          >
            <div className={cn("w-2 h-2 rounded-full", activeTab === 'dashboard' ? "bg-indigo-400 shadow-[0_0_10px_#818cf8]" : "bg-transparent")} />
            Dashboard Master
          </button>

          <button 
            onClick={() => setActiveTab('punggur')}
            className={cn(
              "w-full flex items-center gap-4 px-5 py-4 rounded-2xl transition-all duration-300 font-bold text-sm",
              activeTab === 'punggur' ? "bg-white/10 text-white shadow-xl border border-white/10" : "text-slate-400 hover:bg-white/5 hover:text-slate-200"
            )}
          >
            <div className={cn("w-2 h-2 rounded-full", activeTab === 'punggur' ? "bg-indigo-400 shadow-[0_0_10px_#818cf8]" : "bg-transparent")} />
            Monitoring Punggur
          </button>
        </nav>

        <div className="mt-auto p-5 bg-white/5 rounded-3xl border border-white/10 backdrop-blur-md">
          <p className="text-[10px] text-slate-500 uppercase tracking-widest mb-3 font-black">Active Data Source</p>
          <p className="text-xs font-bold text-indigo-300 truncate mb-4">
            {gasUrl ? "DB_Cukai_Master" : "Disconnected"}
          </p>
          <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: gasUrl ? "100%" : "0%" }}
              className="h-full bg-indigo-400"
            />
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 h-screen overflow-y-auto custom-scrollbar relative">
        {/* Header Overlay */}
        <header className="sticky top-0 z-40 bg-[#020617]/50 backdrop-blur-xl border-b border-white/10 px-8 py-6 flex items-center justify-between gap-8">
          <div className="flex-1 max-w-xl">
            <div className="relative group">
              <input 
                type="text" 
                placeholder="Google Web App API URL..."
                className="w-full pl-5 pr-28 py-3 bg-white/5 border border-white/10 rounded-2xl text-xs placeholder:text-slate-600 focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all font-medium"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
              />
              <button 
                onClick={handleSaveUrl}
                className="absolute right-1.5 top-1.5 bottom-1.5 px-4 bg-indigo-600 text-white rounded-xl text-[10px] font-black hover:bg-indigo-500 transition-all shadow-lg shadow-indigo-600/20 active:scale-95"
              >
                CONNECT
              </button>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <p className="text-right hidden md:block">
              <span className="block text-xs font-black text-slate-100 uppercase tracking-tighter">Sync Token: Active</span>
              <span className="block text-[10px] font-medium text-slate-500 italic">ID: {gasUrl ? gasUrl.slice(-8) : "N/A"}</span>
            </p>
            <button 
              onClick={() => fetchData(gasUrl)}
              disabled={loading || !gasUrl}
              className="p-3 bg-white/5 border border-white/10 rounded-2xl hover:bg-white/10 disabled:opacity-30 transition-all active:rotate-180 duration-500"
            >
              <RefreshCcw size={20} className={cn("text-slate-300", loading && "animate-spin text-indigo-400")} />
            </button>
          </div>
        </header>

        <main className="p-8 max-w-[1600px] mx-auto z-10 relative">
          <AnimatePresence mode="wait">
            {activeTab === 'dashboard' ? (
              <motion.div 
                key="dashboard"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-10"
              >
                {/* Intro Title */}
                <div className="flex justify-between items-end">
                  <div>
                    <h2 className="text-4xl font-black text-white tracking-tighter">Dashboard Master</h2>
                    <p className="text-slate-400 mt-2 flex items-center gap-3 text-sm">
                      <span className={cn("inline-block w-2.5 h-2.5 rounded-full", loading ? "bg-amber-500 animate-pulse" : "bg-emerald-500 shadow-[0_0_10px_#10b981]")}></span>
                      {loading ? "Sinkronisasi Data..." : "Statistik Perusahaan Cukai Real-time"}
                    </p>
                  </div>
                  <div className="hidden lg:flex gap-4">
                    <button className="px-5 py-2.5 bg-white/5 border border-white/10 rounded-2xl text-xs font-bold hover:bg-white/10 transition-all">Download Report</button>
                    <button className="px-5 py-2.5 bg-white/5 border border-white/10 rounded-2xl text-xs font-bold hover:bg-white/10 transition-all">Bulk Actions</button>
                  </div>
                </div>

                {!gasUrl ? (
                  <div className="bg-white/5 backdrop-blur-3xl border border-white/10 rounded-[32px] p-24 flex flex-col items-center text-center space-y-6">
                    <div className="w-24 h-24 bg-indigo-500/20 rounded-full flex items-center justify-center text-indigo-400 border border-indigo-500/30">
                      <AlertCircle size={48} />
                    </div>
                    <h2 className="text-3xl font-black">API Belum Terhubung</h2>
                    <p className="max-w-md text-slate-400 text-lg">
                      Masukkan URL Google Apps Script yang valid pada input di atas untuk mulai memvisualisasikan data rincian Cukai anda.
                    </p>
                  </div>
                ) : (
                  <>
                    {/* Stats Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                      {[
                        { label: 'Total CK4C', value: stats.totalCK4C, icon: <TrendingUp size={20}/>, color: 'text-indigo-400', bg: 'bg-indigo-500/10' },
                        { label: 'Total CK5', value: stats.totalCK5, icon: <ChevronDown size={20}/>, color: 'text-fuchsia-400', bg: 'bg-fuchsia-500/10' },
                        { label: 'Total P3C', value: stats.totalP3C, icon: <RefreshCcw size={20}/>, color: 'text-teal-400', bg: 'bg-teal-500/10' },
                        { label: 'Total Saldo', value: stats.totalSaldo, icon: <Building2 size={20}/>, color: 'text-amber-400', bg: 'bg-amber-500/10' },
                      ].map((stat, i) => (
                        <motion.div 
                          key={stat.label}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: i * 0.1 }}
                          className="bg-white/5 backdrop-blur-2xl border border-white/10 p-8 rounded-3xl hover:border-white/20 transition-all shadow-xl group"
                        >
                          <div className="flex justify-between items-start mb-6">
                            <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">{stat.label}</span>
                            <div className={cn("p-3 rounded-2xl border border-white/5", stat.bg, stat.color)}>{stat.icon}</div>
                          </div>
                          <div className="text-3xl font-black font-mono tracking-tighter text-white">
                            {loading ? "---" : formatCurrency(stat.value)}
                          </div>
                        </motion.div>
                      ))}
                    </div>

                    {/* Chart Row */}
                    <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
                      <div className="xl:col-span-2 bg-white/5 backdrop-blur-2xl border border-white/10 p-8 rounded-[32px] shadow-2xl">
                        <div className="flex justify-between items-center mb-12">
                          <h3 className="text-xl font-black flex items-center gap-3">
                            <AreaChartIcon className="text-indigo-400" size={24} />
                            Revenue Analysis
                          </h3>
                          <div className="flex gap-6 text-[10px] text-slate-500 uppercase font-black tracking-widest">
                            <div className="flex items-center gap-2"><div className="w-2.5 h-2.5 rounded-full bg-indigo-500 shadow-[0_0_10px_#6366f1]"></div> CK4C</div>
                            <div className="flex items-center gap-2"><div className="w-2.5 h-2.5 rounded-full bg-slate-700"></div> CK5</div>
                          </div>
                        </div>
                        <div className="h-96">
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={companyComparison}>
                              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.03)" />
                              <XAxis dataKey="name" fontSize={10} tick={{ fill: 'rgba(255,255,255,0.3)' }} axisLine={false} tickLine={false} interval={0} angle={-35} textAnchor="end" height={80} />
                              <YAxis fontSize={10} tick={{ fill: 'rgba(255,255,255,0.3)' }} axisLine={false} tickLine={false} tickFormatter={(val) => `${(val / 1000000).toFixed(0)}M`} />
                              <Tooltip cursor={{ fill: 'rgba(255,255,255,0.02)' }} contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.95)', borderRadius: '24px', border: '1px solid rgba(255,255,255,0.1)', backdropFilter: 'blur(20px)', padding: '20px' }} itemStyle={{ fontSize: '12px', fontWeight: 'bold' }} />
                              <Bar dataKey="ck4c" fill="#6366f1" radius={[8, 8, 0, 0]} barSize={32} />
                              <Bar dataKey="ck5" fill="rgba(255,255,255,0.05)" radius={[8, 8, 0, 0]} barSize={32} />
                            </BarChart>
                          </ResponsiveContainer>
                        </div>
                      </div>

                      <div className="bg-white/5 backdrop-blur-2xl border border-white/10 p-8 rounded-[32px] shadow-2xl">
                        <h3 className="text-xl font-black mb-12">HT Composition</h3>
                        <div className="h-96">
                          <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                              <Pie data={htStats} cx="50%" cy="50%" innerRadius={80} outerRadius={120} paddingAngle={10} dataKey="value">
                                {htStats.map((entry, index) => (
                                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                              </Pie>
                              <Tooltip contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.95)', borderRadius: '24px', border: '1px solid rgba(255,255,255,0.1)', backdropFilter: 'blur(20px)' }} />
                            </PieChart>
                          </ResponsiveContainer>
                        </div>
                      </div>
                    </div>

                    {/* Enhanced Data Table */}
                    <div className="bg-white/5 backdrop-blur-2xl border border-white/10 rounded-[40px] overflow-hidden shadow-3xl">
                      <div className="p-10 border-b border-white/5 flex flex-col xl:flex-row justify-between items-start xl:items-center gap-8 bg-white/[0.02]">
                        <div>
                          <h3 className="text-2xl font-black flex items-center gap-3">
                            <TableIcon className="text-indigo-400" size={28} />
                            Rincian Data Master
                          </h3>
                          <p className="text-slate-500 mt-2 font-medium">Monitoring rincian CK, P3C, dan Saldo Perusahaan</p>
                        </div>
                        
                        <div className="flex flex-wrap items-center gap-4 w-full xl:w-auto">
                          <div className="relative flex-1 xl:w-96">
                            <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-600" size={18} />
                            <input 
                              type="text" 
                              placeholder="Cari perusahaan..." 
                              className="w-full pl-14 pr-6 py-4 bg-white/5 border border-white/10 rounded-[20px] text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all placeholder:text-slate-600 font-bold"
                              value={searchQuery}
                              onChange={(e) => setSearchQuery(e.target.value)}
                            />
                          </div>
                          
                          <div className="flex items-center gap-5 bg-white/5 px-6 py-3 rounded-[20px] border border-white/10">
                            <Filter size={18} className="text-slate-600" />
                            <div className="flex gap-6">
                              <select 
                                className="bg-transparent text-xs focus:outline-none font-black text-slate-400 uppercase tracking-widest cursor-pointer"
                                value={selectedPeriode}
                                onChange={(e) => setSelectedPeriode(e.target.value)}
                              >
                                <option value="ALL" className="bg-slate-900">Semua Periode</option>
                                {Array.from(new Set(data.map(d => d.Periode))).sort().map(periode => (
                                  <option key={periode} value={periode} className="bg-slate-900">{periode}</option>
                                ))}
                              </select>
                              <div className="w-px h-5 bg-white/10 self-center" />
                              <select 
                                className="bg-transparent text-xs focus:outline-none font-black text-slate-400 uppercase tracking-widest cursor-pointer"
                                value={selectedHT}
                                onChange={(e) => setSelectedHT(e.target.value)}
                              >
                                <option value="ALL" className="bg-slate-900">Semua HT</option>
                                {Array.from(new Set(data.map(d => d['Jenis HT']))).map(ht => (
                                  <option key={ht} value={ht} className="bg-slate-900">{ht}</option>
                                ))}
                              </select>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse min-w-[1200px]">
                          <thead>
                            <tr className="bg-white/5 text-[10px] uppercase tracking-[0.3em] text-slate-500 font-black border-b border-white/5">
                              <th className="px-10 py-6">Periode</th>
                              <th className="px-10 py-6">Perusahaan</th>
                              <th className="px-10 py-6">Jenis HT</th>
                              <th className="px-10 py-6 text-right">CK4C</th>
                              <th className="px-10 py-6 text-right">CK5</th>
                              <th className="px-10 py-6 text-right">P3C</th>
                              <th className="px-10 py-6 text-right">CK-1</th>
                              <th className="px-10 py-6 text-right">Saldo</th>
                              <th className="px-10 py-6">Satuan</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-white/5">
                            {filteredData.slice(0, 50).map((row, idx) => (
                              <tr key={idx} className="hover:bg-white/10 transition-all duration-300 group cursor-default">
                                <td className="px-10 py-6 text-sm font-black text-slate-500">{row.Periode}</td>
                                <td className="px-10 py-6 text-sm font-black text-white group-hover:text-indigo-400 tracking-tight transition-colors">{row['Nama Perusahaan']}</td>
                                <td className="px-10 py-6">
                                  <span className="px-4 py-1.5 bg-white/5 text-[9px] font-black rounded-lg uppercase tracking-widest text-slate-400 border border-white/10 group-hover:border-indigo-500/30 transition-all">
                                    {row['Jenis HT']}
                                  </span>
                                </td>
                                <td className="px-10 py-6 text-sm font-mono text-right text-indigo-400 font-black">{formatCurrency(row.CK4C)}</td>
                                <td className="px-10 py-6 text-sm font-mono text-right text-fuchsia-400 font-black">{formatCurrency(row.CK5)}</td>
                                <td className="px-10 py-6 text-sm font-mono text-right text-teal-400">{formatCurrency(row.P3C)}</td>
                                <td className="px-10 py-6 text-sm font-mono text-right text-amber-400">{formatCurrency(row['CK-1'])}</td>
                                <td className="px-10 py-6 text-sm font-mono text-right font-black text-white shadow-indigo-500/10 drop-shadow-lg">{formatCurrency(row.SALDO)}</td>
                                <td className="px-10 py-6 text-[10px] font-black text-slate-600 italic uppercase tracking-tighter">{row.Satuan}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      <div className="p-8 bg-white/5 border-t border-white/5 flex justify-between items-center text-[10px] font-black uppercase tracking-[0.3em] text-slate-500">
                        <span>Total Records: {filteredData.length}</span>
                        <span>Auto-sync Interval: Manual</span>
                      </div>
                    </div>
                  </>
                )}
              </motion.div>
            ) : (
              <motion.div 
                key="punggur"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.05 }}
                className="h-[80vh] flex flex-col items-center justify-center p-20"
              >
                <div className="bg-white/5 backdrop-blur-3xl border border-white/10 rounded-[64px] p-24 text-center max-w-2xl shadow-3xl relative overflow-hidden group">
                  <div className="absolute -top-1/2 -left-1/2 w-full h-full bg-indigo-500/10 rounded-full blur-[100px] group-hover:bg-indigo-500/20 transition-all duration-700"></div>
                  
                  <div className="relative z-10 space-y-8">
                    <div className="w-32 h-32 bg-indigo-500/20 rounded-[40px] flex items-center justify-center text-indigo-400 border-2 border-indigo-500/20 mx-auto shadow-2xl">
                      <RefreshCcw size={64} className="animate-spin-slow" />
                    </div>
                    <h2 className="text-5xl font-black tracking-tighter text-white">Monitoring Punggur</h2>
                    <p className="text-xl text-slate-400 leading-relaxed">
                      Fitur monitoring rincian Punggur sedang dalam tahap pengembangan. Status integrasi database: <span className="text-amber-400 font-bold italic">Menunggu Update</span>.
                    </p>
                    <div className="pt-8">
                      <button 
                        onClick={() => setActiveTab('dashboard')}
                        className="px-10 py-5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-3xl font-black tracking-widest uppercase transition-all shadow-2xl shadow-indigo-600/30 active:scale-95"
                      >
                        Kembali ke Dashboard
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        <footer className="px-12 py-8 border-t border-white/5 flex justify-between items-center text-[10px] text-slate-600 uppercase tracking-[0.2em] font-black bg-[#020617]/50 backdrop-blur-xl">
          <div className="flex gap-10">
            <span>Server Status: <span className="text-emerald-500 italic">Excellent</span></span>
            <span>Latency: 24ms</span>
            <span className="opacity-50">v2.4.1 Build Prime</span>
          </div>
          <div>AIS Digital Infrastructure © 2024</div>
        </footer>
      </div>
    </div>
  );
}
