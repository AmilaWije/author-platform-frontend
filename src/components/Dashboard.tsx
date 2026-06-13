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
  Search
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useNavigate } from "react-router-dom";
import BookManagement from "./BookManagement";
import DocumentUploadManagement from "./DocumentUploadManagement";
import PurchaseContract from "./PurchaseContract";
import ContractAvailability from "./ContractAvailability";
import { useAuth } from "../context/AuthContext";

export default function Dashboard() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState("overview");
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const [balanceEth, setBalanceEth] = useState<string | null>(null);
  const [pendingCount, setPendingCount] = useState<number | null>(null);

  useEffect(() => {
    if (!user) return;
    // Fetch wallet balance
    fetch(`http://localhost:5000/api/v1/user/${user.id}/balance`, {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
    })
      .then((r) => r.json())
      .then((d) => setBalanceEth(d.balanceEth ?? '0'))
      .catch(() => setBalanceEth('0'));

    // Fetch pending agreements count
    fetch(`http://localhost:5000/api/v1/agreement`, {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
    })
      .then((r) => r.json())
      .then((d) => {
        const all = d.data ?? [];
        const count = all.filter((a: { status: string }) => a.status === 'PENDING').length;
        setPendingCount(count);
      })
      .catch(() => setPendingCount(0));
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

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                      {/* Sample Content Cards */}
                      <div className="lg:col-span-2 space-y-6">
                        <div className="glass-panel p-6 rounded-xl border border-white/5">
                          <h3 className="dense-label mb-4">Active Ledger State</h3>
                          <div className="space-y-4">
                            {[1, 2, 3].map((i) => (
                              <div key={i} className="flex items-center justify-between p-4 bg-slate-950 rounded-lg border border-white/5">
                                <div className="flex items-center gap-4">
                                  <div className="w-10 h-10 bg-indigo-500/10 rounded-lg flex items-center justify-center">
                                    <FileText className="text-indigo-400" size={20} />
                                  </div>
                                  <div>
                                    <p className="text-sm font-bold">Contract_v{i}.tx</p>
                                    <p className="text-[10px] font-mono text-slate-500 tracking-wider">0x{Math.random().toString(16).slice(2, 10)}...confirmed</p>
                                  </div>
                                </div>
                                <span className="px-2 py-1 bg-emerald-500/10 text-emerald-400 text-[10px] font-bold rounded uppercase tracking-widest border border-emerald-500/20">Verified</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
                        </div>
                      </div>

                      <div className="space-y-6">
                        <div className="glass-panel p-6 rounded-xl border border-white/5">
                          <h3 className="dense-label mb-4">Quick Setup</h3>
                          <div className="space-y-3">
                            <button className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded uppercase tracking-widest transition-all">New Contract</button>
                          </div>
                        </div>
                      </div>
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
