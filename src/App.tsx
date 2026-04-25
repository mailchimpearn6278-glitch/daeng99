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
  AlertCircle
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
    <div className="min-h-screen bg-[#020617] text-slate-100 font-sans relative overflow-hidden">
      {/* Background Mesh Gradients */}
      <div className="fixed top-[-100px] left-[-100px] w-[500px] h-[500px] bg-indigo-600 rounded-full blur-[120px] opacity-20 pointer-events-none"></div>
      <div className="fixed bottom-[-150px] right-[-50px] w-[600px] h-[600px] bg-teal-500 rounded-full blur-[140px] opacity-10 pointer-events-none"></div>
      <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[300px] bg-purple-600 rounded-full blur-[160px] opacity-10 pointer-events-none"></div>

      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/5 backdrop-blur-2xl border-b border-white/10 px-6 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="bg-indigo-500 p-2 rounded-xl shadow-lg shadow-indigo-500/20">
            <Database size={24} className="text-white" />
          </div>
          <div>
            <h1 className="font-bold text-xl tracking-tight">Dashboard <span className="text-indigo-400">Cukai</span></h1>
            <p className="text-[10px] text-slate-400 font-mono uppercase tracking-widest">Real-time Sheet Sync</p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-1 max-w-xl md:ml-8">
          <div className="relative flex-1">
            <input 
              type="text" 
              placeholder="Paste Web App URL here..."
              className="w-full pl-3 pr-20 py-2 bg-white/5 border border-white/10 rounded-lg text-xs placeholder:text-slate-500 focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
            />
            <button 
              onClick={handleSaveUrl}
              className="absolute right-1 top-1 bottom-1 px-3 bg-indigo-600 text-white rounded-md text-[10px] font-bold hover:bg-indigo-500 transition-colors uppercase tracking-wider"
            >
              Connect
            </button>
          </div>
          <button 
            onClick={() => fetchData(gasUrl)}
            disabled={loading || !gasUrl}
            className="p-2 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 disabled:opacity-50 transition-colors"
          >
            <RefreshCcw size={18} className={cn("text-slate-300", loading && "animate-spin text-indigo-400")} />
          </button>
        </div>
      </header>

      <main className="p-6 max-w-[1600px] mx-auto space-y-8 relative z-10">
        {!gasUrl && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-12 flex flex-col items-center text-center space-y-4"
          >
            <div className="w-16 h-16 bg-indigo-500/20 rounded-full flex items-center justify-center text-indigo-400 mb-2">
              <AlertCircle size={32} />
            </div>
            <h2 className="text-2xl font-bold">Koneksi Diperlukan</h2>
            <p className="max-w-md text-slate-400">
              Silakan masukkan URL Google Apps Script Anda untuk memantau data Cukai. Lihat panduan di file <code className="bg-white/10 px-1 rounded text-indigo-300 italic">GOOGLE_APPS_SCRIPT.md</code>.
            </p>
          </motion.div>
        )}

        {error && (
          <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 px-4 py-3 rounded-lg flex items-center gap-3 backdrop-blur-md">
            <AlertCircle size={20} />
            <p className="text-sm font-medium">{error}</p>
          </div>
        )}

        {gasUrl && (
          <>
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                { label: 'Total CK4C', value: stats.totalCK4C, icon: <TrendingUp size={20}/>, color: 'text-indigo-400', bg: 'bg-indigo-500/10', border: 'border-indigo-500/20' },
                { label: 'Total CK5', value: stats.totalCK5, icon: <ChevronDown size={20}/>, color: 'text-fuchsia-400', bg: 'bg-fuchsia-500/10', border: 'border-fuchsia-500/20' },
                { label: 'Total P3C', value: stats.totalP3C, icon: <PieChartIcon size={20}/>, color: 'text-teal-400', bg: 'bg-teal-500/10', border: 'border-teal-500/20' },
                { label: 'Total Saldo', value: stats.totalSaldo, icon: <Building2 size={20}/>, color: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/20' },
              ].map((stat, i) => (
                <motion.div 
                  key={stat.label}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.1 }}
                  className="bg-white/5 backdrop-blur-xl border border-white/10 p-6 rounded-2xl hover:bg-white/10 transition-all group"
                >
                  <div className="flex justify-between items-start mb-4">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{stat.label}</span>
                    <div className={cn("p-2 rounded-lg border", stat.bg, stat.color, stat.border)}>{stat.icon}</div>
                  </div>
                  <div className="text-2xl font-bold font-mono tracking-tighter text-white">
                    {loading ? <span className="opacity-30">...</span> : formatCurrency(stat.value)}
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 bg-white/5 backdrop-blur-xl border border-white/10 p-6 rounded-2xl">
                <div className="flex justify-between items-center mb-8">
                  <div>
                    <h3 className="font-bold text-lg text-white">Perbandingan CK4C vs CK5</h3>
                    <p className="text-xs text-slate-500">Top 15 Perusahaan Teratas</p>
                  </div>
                  <div className="flex gap-4 text-[10px] text-slate-400 uppercase font-bold">
                    <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-indigo-500"></div> CK4C</div>
                    <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-indigo-300/30"></div> CK5</div>
                  </div>
                </div>
                <div className="h-[400px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={companyComparison}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#ffffff05" />
                      <XAxis 
                        dataKey="name" 
                        fontSize={10} 
                        tickLine={false} 
                        axisLine={false}
                        interval={0}
                        angle={-45}
                        textAnchor="end"
                        height={100}
                        stroke="#94a3b8"
                      />
                      <YAxis 
                        fontSize={10} 
                        tickLine={false} 
                        axisLine={false}
                        stroke="#94a3b8"
                        tickFormatter={(val) => `${(val / 1000000).toFixed(0)}M`}
                      />
                      <Tooltip 
                        cursor={{ fill: 'rgba(255,255,255,0.03)' }}
                        contentStyle={{ 
                          backgroundColor: 'rgba(15, 23, 42, 0.9)', 
                          borderRadius: '12px', 
                          border: '1px solid rgba(255,255,255,0.1)',
                          backdropFilter: 'blur(10px)',
                          color: '#fff'
                        }}
                        itemStyle={{ color: '#fff' }}
                        formatter={(val: number) => [formatCurrency(val), '']}
                      />
                      <Bar dataKey="ck4c" name="CK4C" fill="#6366f1" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="ck5" name="CK5" fill="rgba(99, 102, 241, 0.2)" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-6 rounded-2xl">
                <div className="flex justify-between items-center mb-8">
                  <div>
                    <h3 className="font-bold text-lg text-white">Distribusi HT</h3>
                    <p className="text-xs text-slate-500">Persentase Tipe Produksi</p>
                  </div>
                  <PieChartIcon className="text-slate-500" size={24} />
                </div>
                <div className="h-[400px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={htStats}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={90}
                        paddingAngle={8}
                        dataKey="value"
                        stroke="none"
                      >
                        {htStats.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip 
                         contentStyle={{ 
                           backgroundColor: 'rgba(15, 23, 42, 0.9)', 
                           borderRadius: '12px', 
                           border: '1px solid rgba(255,255,255,0.1)',
                           backdropFilter: 'blur(10px)'
                         }}
                      />
                      <Legend iconType="circle" />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Table Section */}
            <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden shadow-2xl">
              <div className="p-6 border-b border-white/5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <TableIcon className="text-indigo-400" size={20} />
                  <h3 className="font-bold text-base text-white">Rincian Data Master</h3>
                </div>
                
                <div className="flex flex-wrap items-center gap-3">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
                    <input 
                      type="text" 
                      placeholder="Cari perusahaan..." 
                      className="pl-10 pr-4 py-2 bg-white/5 border border-white/10 rounded-lg text-sm placeholder:text-slate-500 focus:ring-2 focus:ring-indigo-500 focus:outline-none w-full md:w-64"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>
                  
                  <div className="flex items-center gap-3 bg-white/5 px-3 py-2 rounded-lg border border-white/10">
                    <Filter size={14} className="text-slate-500" />
                    <div className="flex gap-4">
                      <select 
                        className="bg-transparent text-sm focus:outline-none font-medium text-slate-300"
                        value={selectedPeriode}
                        onChange={(e) => setSelectedPeriode(e.target.value)}
                      >
                        <option value="ALL" className="bg-slate-900">Semua Periode</option>
                        {Array.from(new Set(data.map(d => d.Periode))).sort().map(periode => (
                          <option key={periode} value={periode} className="bg-slate-900">{periode}</option>
                        ))}
                      </select>
                      
                      <div className="w-px h-4 bg-white/10 self-center" />

                      <select 
                        className="bg-transparent text-sm focus:outline-none font-medium text-slate-300"
                        value={selectedHT}
                        onChange={(e) => setSelectedHT(e.target.value)}
                      >
                        <option value="ALL" className="bg-slate-900">Semua Jenis HT</option>
                        {Array.from(new Set(data.map(d => d['Jenis HT']))).map(ht => (
                          <option key={ht} value={ht} className="bg-slate-900">{ht}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-white/5 text-[10px] uppercase tracking-widest text-slate-400 font-bold border-b border-white/5">
                      <th className="px-6 py-4">Periode</th>
                      <th className="px-6 py-4">Perusahaan</th>
                      <th className="px-6 py-4">Jenis HT</th>
                      <th className="px-6 py-4 text-right">CK4C</th>
                      <th className="px-6 py-4 text-right">CK5</th>
                      <th className="px-6 py-4 text-right">Saldo</th>
                      <th className="px-6 py-4">Satuan</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {filteredData.slice(0, 50).map((row, idx) => (
                      <tr key={idx} className="hover:bg-white/5 transition-colors group cursor-default">
                        <td className="px-6 py-4 text-sm font-medium text-slate-400">{row.Periode}</td>
                        <td className="px-6 py-4 text-sm font-bold text-slate-100">{row['Nama Perusahaan']}</td>
                        <td className="px-6 py-4">
                          <span className="px-2 py-1 bg-indigo-500/10 text-[10px] font-bold rounded text-indigo-400 border border-indigo-500/20 uppercase tracking-wider">
                            {row['Jenis HT']}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm font-mono text-right text-indigo-300">{formatCurrency(row.CK4C)}</td>
                        <td className="px-6 py-4 text-sm font-mono text-right text-fuchsia-300">{formatCurrency(row.CK5)}</td>
                        <td className="px-6 py-4 text-sm font-mono text-right font-bold text-white">{formatCurrency(row.SALDO)}</td>
                        <td className="px-6 py-4 text-xs font-medium text-slate-500 italic">{row.Satuan}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              
              <div className="p-4 bg-white/5 border-t border-white/5 text-center">
                <p className="text-xs text-slate-500 font-medium">Menampilkan {Math.min(50, filteredData.length)} dari {filteredData.length} entri</p>
              </div>
            </div>
          </>
        )}
      </main>

      <footer className="mt-12 p-8 border-t border-white/10 flex justify-between items-center text-[10px] text-slate-500 uppercase tracking-widest font-bold">
        <div className="flex gap-6">
          <span>GAS Status: <span className="text-teal-400">Connected</span></span>
          <span className="opacity-50">v1.2 Stable</span>
        </div>
        <div className="flex gap-4">
           <a href="#" className="hover:text-indigo-400 transition-colors">Documentation</a>
           <a href="#" className="hover:text-indigo-400 transition-colors">Privacy Policy</a>
        </div>
      </footer>
    </div>
  );
}
