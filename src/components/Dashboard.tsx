import React, { useState, useEffect } from "react";
import { 
  Book, 
  Upload, 
  CheckCircle, 
  ShoppingCart, 
  FileText, 
  LayoutDashboard,
  Menu,
  X,
  LogOut,
  Bell,
  Search,
  Loader2,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useNavigate } from "react-router-dom";
import { api } from "../services/api";
import BookManagement from "./BookManagement";
import DocumentUploadManagement from "./DocumentUploadManagement";
import PurchaseContract from "./PurchaseContract";
import ContractAvailability from "./ContractAvailability";
import { useAuth } from "../context/AuthContext";
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
} from "recharts";

export default function Dashboard() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState("overview");
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const [balanceEth, setBalanceEth] = useState<string | null>(null);
  const [pendingCount, setPendingCount] = useState<number | null>(null);
  interface AgreementRow {
    id: number;
    title: string;
    status: string;
    amount: number;
    discountPrice: number | null;
    endDate: string;
    createdAt: string;
    blockchainAddress: string | null;
    book: { id: number; name: string };
    author: { id: number; f_name: string; l_name: string };
    publisher: { id: number; f_name: string; l_name: string };
    buyer: { id: number; f_name: string; l_name: string } | null;
  }

  const [agreements, setAgreements] = useState<AgreementRow[]>([]);
  const [agreementsLoading, setAgreementsLoading] = useState(false);
  const [agreementPage, setAgreementPage] = useState(1);
  const AGREEMENTS_PER_PAGE = 3;

  const STATUS_COLORS: Record<string, string> = {
    DRAFT:     'bg-slate-500/10 text-slate-400 border-slate-500/20',
    PENDING:   'bg-amber-500/10 text-amber-400 border-amber-500/20',
    APPROVED:  'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    REJECTED:  'bg-red-500/10 text-red-400 border-red-500/20',
    COMPLETED: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
    SELLING:   'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
    SOLD:      'bg-violet-500/10 text-violet-400 border-violet-500/20',
  };

  useEffect(() => {
    if (!user) return;

    api.get<{ balanceEth?: string }>(`/user/${user.id}/balance`)
      .then((d) => setBalanceEth(d.balanceEth ?? '0'))
      .catch(() => setBalanceEth('0'));

    setAgreementsLoading(true);
    api.get<{ success: boolean; data: AgreementRow[] }>('/agreement')
      .then((d) => {
        const all = d.data ?? [];
        setPendingCount(all.filter((a) => a.status === 'PENDING').length);
        setAgreements(all);
      })
      .catch(() => setPendingCount(0))
      .finally(() => setAgreementsLoading(false));
  }, [user]);

  const allMenuItems = [
    { id: "overview",      label: "Overview",                     icon: <LayoutDashboard size={18} />, roles: ["Author", "Publisher", "Buyer"] },
    { id: "books",         label: "Book Management",              icon: <Book size={18} />,            roles: ["Author", "Publisher"] },
    { id: "upload",        label: "Document Upload Management",   icon: <Upload size={18} />,          roles: ["Author"] },
    { id: "availability",  label: "Contract Availability",        icon: <CheckCircle size={18} />,     roles: ["Author", "Buyer"] },
    { id: "purchase",      label: "Purchase Contract",            icon: <ShoppingCart size={18} />,    roles: ["Author", "Publisher", "Buyer"] },
    { id: "contracts",     label: "Contract Management",          icon: <FileText size={18} />,        roles: ["Author", "Publisher"] },
  ];

  const menuItems = allMenuItems.filter((item) =>
    !user?.role || item.roles.includes(user.role)
  );

  return (
    <div className="flex h-full bg-slate-950 text-slate-200 overflow-hidden">
      {/* Dashboard Sidebar */}
      <motion.aside 
        initial={false}
        animate={{ width: isSidebarOpen ? 280 : 0, opacity: isSidebarOpen ? 1 : 0 }}
        className="bg-slate-900 border-r border-white/5 flex flex-col z-40 overflow-hidden"
      >
        <div className="p-6 border-b border-white/5">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-indigo-600 rounded flex items-center justify-center font-bold text-white shadow-lg shadow-indigo-900/20">B</div>
            <span className="font-bold tracking-tight uppercase text-sm">Bullpen Hub</span>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${
                activeTab === item.id 
                ? "bg-indigo-600 text-white shadow-lg shadow-indigo-900/20" 
                : "text-slate-400 hover:bg-white/5 hover:text-white"
              }`}
            >
              {item.icon}
              <span className="truncate">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-white/5">
          <button
            onClick={() => { logout(); navigate("/login"); }}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium text-red-400 hover:bg-red-500/10 transition-all"
          >
            <LogOut size={18} />
            <span>Sign Out</span>
          </button>
        </div>
      </motion.aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0">
        {/* Dashboard Header */}
        <header className="h-16 border-b border-white/5 bg-slate-900/50 backdrop-blur-md flex items-center justify-between px-6 shrink-0">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-2 hover:bg-white/5 rounded-lg transition-colors text-slate-400"
            >
              <Menu size={20} />
            </button>
            <div className="relative hidden sm:block">
              <Search className="absolute left-3 top-2.5 text-slate-500 w-4 h-4" />
              <input 
                type="text" 
                placeholder="Search ledger..." 
                className="bg-slate-950 border border-white/5 rounded-full py-2 pl-10 pr-4 text-xs w-64 focus:border-indigo-500 outline-none transition-all"
              />
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button className="p-2 hover:bg-white/5 rounded-full relative text-slate-400">
              <Bell size={20} />
              <span className="absolute top-2 right-2 w-2 h-2 bg-indigo-500 rounded-full border border-slate-900"></span>
            </button>
            <div className="h-8 w-[1px] bg-white/5 mx-2"></div>
            <div className="flex items-center gap-3 bg-white/5 p-1.5 pr-3 rounded-full border border-white/5">
              <div className="w-7 h-7 rounded-full bg-indigo-500 flex items-center justify-center text-[10px] font-bold">
                {user ? `${user.f_name[0]}${user.l_name[0]}`.toUpperCase() : "?"}
              </div>
              <span className="text-xs font-bold hidden md:block">{user?.username ?? "—"}</span>
            </div>
          </div>
        </header>

        {/* Dynamic Content and Footer Layout */}
        <div className="flex-1 overflow-y-auto p-8 flex flex-col justify-between">
          <div className="flex-1 pb-10">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                {activeTab === "books" ? (
                  <BookManagement />
                ) : activeTab === "upload" ? (
                  <DocumentUploadManagement />
                ) : activeTab === "purchase" ? (
                  <PurchaseContract />
                ) : activeTab === "availability" ? (
                  <ContractAvailability />
                ) : activeTab === "overview" ? (
                  <>
                    <div className="mb-8">
                      <h1 className="text-2xl font-bold tracking-tight">{menuItems.find(i => i.id === activeTab)?.label}</h1>
                      <p className="text-slate-400 text-sm mt-1">Manage your blockchain-backed assets and agreements.</p>
                    </div>

                    <div className="space-y-6">
                      {/* Active Ledger State - cards */}
                      <div className="glass-panel rounded-2xl border border-white/5 bg-slate-900/40 p-6">
                        <div className="flex items-center justify-between mb-6">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center">
                              <FileText size={16} className="text-indigo-400" />
                            </div>
                            <div>
                              <h3 className="text-sm font-bold text-white tracking-tight">Active Ledger State</h3>
                              <p className="text-[10px] text-slate-500 mt-0.5">All on-chain publishing agreements</p>
                            </div>
                          </div>
                          <span className="text-[10px] font-mono text-slate-400 bg-white/5 px-2.5 py-1 rounded-full border border-white/5">
                            {agreements.length} record{agreements.length !== 1 ? 's' : ''}
                          </span>
                        </div>

                        {agreementsLoading ? (
                          <div className="flex items-center justify-center py-16">
                            <Loader2 size={28} className="animate-spin text-slate-500" />
                          </div>
                        ) : agreements.length === 0 ? (
                          <div className="flex flex-col items-center justify-center py-16 gap-3 text-slate-600 border border-dashed border-white/10 rounded-xl">
                            <FileText size={36} />
                            <p className="text-xs font-medium text-slate-500">No agreements on the ledger yet.</p>
                          </div>
                        ) : (
                          <>
                          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                            {agreements.slice((agreementPage - 1) * AGREEMENTS_PER_PAGE, agreementPage * AGREEMENTS_PER_PAGE).map((a, i) => {
                              const GLOWS = [
                                'before:bg-indigo-500',
                                'before:bg-violet-500',
                                'before:bg-emerald-500',
                                'before:bg-amber-500',
                                'before:bg-sky-500',
                                'before:bg-rose-500',
                              ];
                              const ACCENTS = [
                                { border: 'border-indigo-500/20', tag: 'bg-indigo-500/10 text-indigo-300 border-indigo-500/20', dot: 'bg-indigo-400' },
                                { border: 'border-violet-500/20', tag: 'bg-violet-500/10 text-violet-300 border-violet-500/20', dot: 'bg-violet-400' },
                                { border: 'border-emerald-500/20', tag: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20', dot: 'bg-emerald-400' },
                                { border: 'border-amber-500/20',  tag: 'bg-amber-500/10 text-amber-300 border-amber-500/20',   dot: 'bg-amber-400'  },
                                { border: 'border-sky-500/20',    tag: 'bg-sky-500/10 text-sky-300 border-sky-500/20',         dot: 'bg-sky-400'    },
                                { border: 'border-rose-500/20',   tag: 'bg-rose-500/10 text-rose-300 border-rose-500/20',      dot: 'bg-rose-400'   },
                              ];
                              const accent = ACCENTS[i % ACCENTS.length];
                              return (
                                <motion.div
                                  key={a.id}
                                  initial={{ opacity: 0, y: 12 }}
                                  animate={{ opacity: 1, y: 0 }}
                                  transition={{ duration: 0.2, delay: (i % 6) * 0.05 }}
                                  className={`relative bg-slate-900 border ${accent.border} rounded-2xl p-5 flex flex-col gap-4 hover:bg-slate-800/60 transition-colors overflow-hidden group`}
                                >
                                  {/* top-left corner glow */}
                                  <div className={`absolute -top-6 -left-6 w-20 h-20 rounded-full blur-2xl opacity-20 ${GLOWS[i % GLOWS.length]}`} />

                                  {/* header row */}
                                  <div className="flex items-start justify-between gap-3 relative">
                                    <div className="flex items-center gap-2.5 min-w-0">
                                      <div className={`w-2 h-2 rounded-full shrink-0 ${accent.dot}`} />
                                      <p className="text-sm font-bold text-white leading-snug truncate">{a.title}</p>
                                    </div>
                                    <span className={`shrink-0 text-[9px] font-mono font-bold px-2 py-0.5 rounded border uppercase tracking-widest ${accent.tag}`}>
                                      #{a.id}
                                    </span>
                                  </div>

                                  {/* divider */}
                                  <div className="h-px bg-white/5" />

                                  {/* status badge */}
                                  <div className="flex items-center gap-2">
                                    <p className="text-[9px] font-mono text-slate-500 uppercase tracking-widest">Status</p>
                                    <span className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded border uppercase tracking-widest ${STATUS_COLORS[a.status] ?? 'bg-slate-500/10 text-slate-400 border-slate-500/20'}`}>
                                      {a.status}
                                    </span>
                                  </div>

                                  {/* blockchain address */}
                                  <div className="relative">
                                    <p className="text-[9px] font-mono text-slate-500 uppercase tracking-widest mb-1.5">Blockchain Address</p>
                                    {a.blockchainAddress ? (
                                      <div className="flex items-center gap-2 bg-slate-950/60 border border-white/5 rounded-lg px-3 py-2">
                                        <div className={`w-1.5 h-1.5 rounded-full shrink-0 animate-pulse ${accent.dot}`} />
                                        <p className="text-[11px] font-mono text-slate-300 truncate">{a.blockchainAddress}</p>
                                      </div>
                                    ) : (
                                      <div className="flex items-center gap-2 bg-slate-950/40 border border-white/5 border-dashed rounded-lg px-3 py-2">
                                        <div className="w-1.5 h-1.5 rounded-full bg-amber-400/60 shrink-0" />
                                        <p className="text-[11px] font-mono text-slate-500 italic">Pending on-chain deployment</p>
                                      </div>
                                    )}
                                  </div>
                                </motion.div>
                              );
                            })}
                          </div>

                          {/* Pagination */}
                          {agreements.length > AGREEMENTS_PER_PAGE && (() => {
                            const totalPages = Math.ceil(agreements.length / AGREEMENTS_PER_PAGE);
                            return (
                              <div className="flex items-center justify-between mt-5 pt-4 border-t border-white/5">
                                <p className="text-[10px] font-mono text-slate-500">
                                  Showing {(agreementPage - 1) * AGREEMENTS_PER_PAGE + 1}–{Math.min(agreementPage * AGREEMENTS_PER_PAGE, agreements.length)} of {agreements.length}
                                </p>
                                <div className="flex items-center gap-1">
                                  <button
                                    onClick={() => setAgreementPage((p) => Math.max(1, p - 1))}
                                    disabled={agreementPage === 1}
                                    className="w-7 h-7 rounded-lg border border-white/10 bg-white/5 hover:bg-indigo-600 hover:border-indigo-500 disabled:opacity-30 disabled:cursor-not-allowed transition-all flex items-center justify-center text-slate-300"
                                  >
                                    <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M7.5 9L4.5 6L7.5 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
                                  </button>
                                  {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((page) => (
                                    <button
                                      key={page}
                                      onClick={() => setAgreementPage(page)}
                                      className={`w-7 h-7 rounded-lg border text-[10px] font-mono font-bold transition-all ${
                                        page === agreementPage
                                          ? 'bg-indigo-600 border-indigo-500 text-white'
                                          : 'border-white/10 bg-white/5 hover:bg-white/10 text-slate-400'
                                      }`}
                                    >
                                      {page}
                                    </button>
                                  ))}
                                  <button
                                    onClick={() => setAgreementPage((p) => Math.min(totalPages, p + 1))}
                                    disabled={agreementPage === totalPages}
                                    className="w-7 h-7 rounded-lg border border-white/10 bg-white/5 hover:bg-indigo-600 hover:border-indigo-500 disabled:opacity-30 disabled:cursor-not-allowed transition-all flex items-center justify-center text-slate-300"
                                  >
                                    <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M4.5 3L7.5 6L4.5 9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
                                  </button>
                                </div>
                              </div>
                            );
                          })()}
                          </>
                        )}
                      </div>

                      {/* Metric cards row */}
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                          <div className="glass-panel p-6 rounded-xl border border-white/5">
                            <p className="dense-label mb-2">Total Earnings</p>
                            <h4 className="text-3xl font-black tracking-tighter text-indigo-400">
                              {balanceEth === null ? '...' : `${Number(balanceEth).toFixed(4)} ETH`}
                            </h4>
                            <div className="mt-4 h-12 w-full bg-indigo-500/5 rounded border border-indigo-500/10 flex items-center justify-center">
                              <span className="text-[10px] font-mono text-indigo-300 uppercase tracking-[0.2em]">Wallet Balance</span>
                            </div>
                          </div>
                          <div className="glass-panel p-6 rounded-xl border border-white/5">
                            <p className="dense-label mb-2">Pending Transactions</p>
                            <h4 className="text-3xl font-black tracking-tighter text-amber-500">
                              {pendingCount === null ? '...' : pendingCount}
                            </h4>
                            <div className="mt-4 h-12 w-full bg-amber-500/5 rounded border border-amber-500/10 flex items-center justify-center">
                              <span className="text-[10px] font-mono text-amber-300 uppercase tracking-[0.15em]">Pending Contracts</span>
                            </div>
                          </div>
                          <div className="glass-panel p-6 rounded-xl border border-white/5">
                            <p className="dense-label mb-2">Total Agreements</p>
                            <h4 className="text-3xl font-black tracking-tighter text-violet-400">
                              {agreements.length}
                            </h4>
                            <div className="mt-4 h-12 w-full bg-violet-500/5 rounded border border-violet-500/10 flex items-center justify-center">
                              <span className="text-[10px] font-mono text-violet-300 uppercase tracking-[0.15em]">On Ledger</span>
                            </div>
                          </div>
                        </div>

                      {/* Charts row */}
                      {(() => {
                        const STATUS_PIE_COLORS: Record<string, string> = {
                          DRAFT: '#64748b', PENDING: '#f59e0b', APPROVED: '#10b981',
                          REJECTED: '#ef4444', COMPLETED: '#3b82f6', SELLING: '#6366f1', SOLD: '#8b5cf6',
                        };

                        const userAgreements = agreements.filter((a) => {
                          if (!user) return false;
                          if (user.role === 'Author')    return a.author.id === user.id;
                          if (user.role === 'Publisher') return a.publisher.id === user.id;
                          if (user.role === 'Buyer')     return a.buyer?.id === user.id;
                          return false;
                        });

                        const noDataState = (label: string) => (
                          <div className="flex flex-col items-center justify-center h-40 gap-2 text-slate-600">
                            <FileText size={28} />
                            <p className="text-xs font-medium text-slate-500 text-center">{label}</p>
                          </div>
                        );

                        const statusChartData = Object.entries(
                          userAgreements.reduce<Record<string, number>>((acc, a) => {
                            acc[a.status] = (acc[a.status] || 0) + 1;
                            return acc;
                          }, {})
                        ).map(([status, count]) => ({ status, count }));

                        const monthlyMap = new Map<string, { month: string; count: number; sortKey: string }>();
                        userAgreements.forEach((a) => {
                          const d = new Date(a.createdAt);
                          const sortKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
                          const month = d.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
                          if (!monthlyMap.has(sortKey)) monthlyMap.set(sortKey, { month, count: 0, sortKey });
                          monthlyMap.get(sortKey)!.count++;
                        });
                        const monthlyChartData = Array.from(monthlyMap.values()).sort((a, b) => a.sortKey.localeCompare(b.sortKey));

                        return (
                          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

                            {/* Status Donut */}
                            <div className="glass-panel rounded-2xl border border-white/5 bg-slate-900/40 p-6">
                              <div className="flex items-center gap-3 mb-5">
                                <div className="w-8 h-8 rounded-lg bg-violet-500/10 border border-violet-500/20 flex items-center justify-center">
                                  <div className="w-3 h-3 rounded-full border-2 border-violet-400" />
                                </div>
                                <div>
                                  <h3 className="text-sm font-bold text-white">Status Distribution</h3>
                                  <p className="text-[10px] text-slate-500 mt-0.5">Your agreements by current state</p>
                                </div>
                              </div>
                              {statusChartData.length === 0 ? noDataState('No agreements found for your account.') : (
                                <div className="flex items-center gap-6">
                                  <ResponsiveContainer width="50%" height={160}>
                                    <PieChart>
                                      <Pie
                                        data={statusChartData}
                                        dataKey="count"
                                        nameKey="status"
                                        cx="50%" cy="50%"
                                        innerRadius={45}
                                        outerRadius={70}
                                        paddingAngle={3}
                                        strokeWidth={0}
                                      >
                                        {statusChartData.map((entry) => (
                                          <Cell key={entry.status} fill={STATUS_PIE_COLORS[entry.status] ?? '#64748b'} />
                                        ))}
                                      </Pie>
                                      <Tooltip
                                        contentStyle={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 10, fontSize: 11, fontFamily: 'monospace' }}
                                        itemStyle={{ color: '#e2e8f0' }}
                                        formatter={(value: number, name: string) => [value, name]}
                                      />
                                    </PieChart>
                                  </ResponsiveContainer>
                                  <div className="flex-1 space-y-2">
                                    {statusChartData.map((entry) => (
                                      <div key={entry.status} className="flex items-center justify-between gap-2">
                                        <div className="flex items-center gap-2 min-w-0">
                                          <div className="w-2 h-2 rounded-full shrink-0" style={{ background: STATUS_PIE_COLORS[entry.status] ?? '#64748b' }} />
                                          <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider truncate">{entry.status}</span>
                                        </div>
                                        <span className="text-[10px] font-mono font-bold text-white shrink-0">{entry.count}</span>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>

                            {/* Monthly Activity */}
                            <div className="glass-panel rounded-2xl border border-white/5 bg-slate-900/40 p-6">
                              <div className="flex items-center gap-3 mb-5">
                                <div className="w-8 h-8 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center">
                                  <div className="w-3.5 h-0.5 bg-indigo-400 rounded" />
                                </div>
                                <div>
                                  <h3 className="text-sm font-bold text-white">Monthly Activity</h3>
                                  <p className="text-[10px] text-slate-500 mt-0.5">Your agreements created per month</p>
                                </div>
                              </div>
                              {monthlyChartData.length === 0 ? noDataState('No activity data found for your account.') : (
                              <ResponsiveContainer width="100%" height={160}>
                                <AreaChart data={monthlyChartData} margin={{ top: 4, right: 4, left: -24, bottom: 0 }}>
                                  <defs>
                                    <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                                    </linearGradient>
                                  </defs>
                                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
                                  <XAxis dataKey="month" tick={{ fontSize: 10, fontFamily: 'monospace', fill: '#64748b' }} axisLine={false} tickLine={false} />
                                  <YAxis allowDecimals={false} tick={{ fontSize: 10, fontFamily: 'monospace', fill: '#64748b' }} axisLine={false} tickLine={false} />
                                  <Tooltip
                                    contentStyle={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 10, fontSize: 11, fontFamily: 'monospace' }}
                                    itemStyle={{ color: '#e2e8f0' }}
                                    formatter={(value: number) => [value, 'Agreements']}
                                  />
                                  <Area type="monotone" dataKey="count" stroke="#6366f1" strokeWidth={2} fill="url(#areaGrad)" dot={{ fill: '#6366f1', r: 3, strokeWidth: 0 }} activeDot={{ r: 5, fill: '#818cf8' }} />
                                </AreaChart>
                              </ResponsiveContainer>
                              )}
                            </div>

                          </div>
                        );
                      })()}

                    </div>
                  </>
                ) : (
                  <>
                    <div className="mb-8">
                      <h1 className="text-2xl font-bold tracking-tight">{menuItems.find(i => i.id === activeTab)?.label}</h1>
                      <p className="text-slate-400 text-sm mt-1">Manage your blockchain-backed assets and agreements.</p>
                    </div>

                    <div className="glass-panel p-12 rounded-xl border border-white/5 text-center max-w-2xl mx-auto mt-8 bg-slate-900/30">
                      <div className="w-16 h-16 bg-indigo-600/10 rounded-full flex items-center justify-center mx-auto mb-4 text-indigo-400">
                        {menuItems.find(i => i.id === activeTab)?.icon}
                      </div>
                      <h3 className="text-xl font-bold mb-2">{menuItems.find(i => i.id === activeTab)?.label} Node</h3>
                      <p className="text-slate-400 text-sm mb-6 leading-relaxed">
                        This submodule is currently actively loading sandbox variables on the BULLPEN testnet. 
                        Deploy your literary materials in Book Management first to link to active smart agreements.
                      </p>
                      <button 
                        onClick={() => setActiveTab("books")}
                        className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded uppercase tracking-widest transition-all"
                      >
                        Go to Book Management
                      </button>
                    </div>
                  </>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Premium Footer with Course Meta */}
          <footer className="mt-8 pt-6 border-t border-white/5 text-center text-[11px] font-mono tracking-wider text-slate-500">
            Powered By Blockchain - Developed By Amila Wijerathna - [Course - 2026 | MSC in IT]
          </footer>
        </div>
      </main>
    </div>
  );
}
