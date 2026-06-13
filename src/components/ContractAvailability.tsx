import React, { useState, useEffect } from "react";
import {
  CheckCircle,
  Search,
  ShoppingCart,
  Calendar,
  User,
  Link,
  X,
  FileCheck2,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { api } from "../services/api";
import { useAuth } from "../context/AuthContext";

interface AvailableContract {
  id: number;
  title: string;
  author: { id: number; f_name: string; l_name: string; username: string };
  blockchainAddress: string | null;
  status: string;
  discountPrice: number;
  createdAt: string;
  book: { id: number; name: string };
}

export default function ContractAvailability() {
  const { user } = useAuth();
  const [contracts, setContracts] = useState<AvailableContract[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  const [selectedContract, setSelectedContract] = useState<AvailableContract | null>(null);
  const [txSuccess, setTxSuccess] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [buyError, setBuyError] = useState("");

  useEffect(() => {
    fetchAvailable();
  }, []);

  const fetchAvailable = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get<{ success: boolean; data: AvailableContract[] }>("/agreement/available");
      setContracts(res.data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to load contracts");
    } finally {
      setLoading(false);
    }
  };

  const handleOpenBuyModal = (contract: AvailableContract) => {
    setSelectedContract(contract);
    setTxSuccess(false);
    setBuyError("");
    setIsProcessing(false);
  };

  const handleConfirmPurchase = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedContract || !user) return;
    setIsProcessing(true);
    setBuyError("");

    try {
      await api.post(`/agreement/${selectedContract.id}/buy`, { buyerId: user.id });
      setTxSuccess(true);
      setContracts((prev) => prev.filter((c) => c.id !== selectedContract.id));
    } catch (err: unknown) {
      setBuyError(err instanceof Error ? err.message : "Purchase failed");
    } finally {
      setIsProcessing(false);
    }
  };

  const filtered = contracts.filter((c) =>
    c.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    `${c.author.f_name} ${c.author.l_name}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.book.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Contract Availability</h1>
          <p className="text-slate-400 text-sm mt-1">Browse and secure smart agreements listed for sale on the blockchain.</p>
        </div>
        <button onClick={fetchAvailable} className="px-4 py-2 bg-white/5 hover:bg-white/10 text-slate-300 text-xs font-bold rounded-lg uppercase tracking-wider transition-all border border-white/5">
          Refresh
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-2 p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-xs">
          <AlertCircle size={14} />
          {error}
        </div>
      )}

      <div className="relative w-full md:w-96">
        <Search className="absolute left-3 top-2.5 text-slate-500 w-4 h-4" />
        <input
          type="text"
          placeholder="Search by title, author or book..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full bg-slate-900 border border-white/5 rounded-lg py-2.5 pl-10 pr-4 text-xs focus:border-indigo-500 outline-none transition-all"
        />
      </div>

      <div className="glass-panel rounded-xl border border-white/5 bg-slate-900/40 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/5 bg-slate-900/60 text-[10px] font-mono tracking-widest uppercase text-slate-400">
                <th className="py-4 px-6 font-semibold">ID</th>
                <th className="py-4 px-6 font-semibold">Title</th>
                <th className="py-4 px-6 font-semibold">Book</th>
                <th className="py-4 px-6 font-semibold">Author</th>
                <th className="py-4 px-6 font-semibold">Blockchain Address</th>
                <th className="py-4 px-6 font-semibold">Discount Price</th>
                <th className="py-4 px-6 font-semibold">Listed At</th>
                <th className="py-4 px-6 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {loading ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center">
                    <Loader2 size={24} className="animate-spin mx-auto text-slate-500" />
                  </td>
                </tr>
              ) : (
                <AnimatePresence initial={false}>
                  {filtered.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-16 text-center text-slate-500">
                        <div className="flex flex-col items-center justify-center gap-3">
                          <FileCheck2 size={36} className="text-slate-600" />
                          <p className="text-sm font-semibold">No available contracts found.</p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    filtered.map((con) => (
                      <motion.tr
                        key={con.id}
                        layout
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.15 }}
                        className="hover:bg-white/5 transition-colors text-xs"
                      >
                        <td className="py-4 px-6 font-mono text-indigo-400 font-semibold">{con.id}</td>
                        <td className="py-4 px-6 font-semibold text-white max-w-xs truncate" title={con.title}>{con.title}</td>
                        <td className="py-4 px-6 text-slate-300">{con.book.name}</td>
                        <td className="py-4 px-6 text-slate-300">{con.author.f_name} {con.author.l_name}</td>
                        <td className="py-4 px-6 font-mono text-slate-400">
                          <div className="flex items-center gap-1.5">
                            <Link size={11} className="text-slate-500 shrink-0" />
                            <span className="truncate max-w-[130px] inline-block">{con.blockchainAddress ?? "—"}</span>
                          </div>
                        </td>
                        <td className="py-4 px-6 font-bold text-emerald-400">{con.discountPrice} ETH</td>
                        <td className="py-4 px-6">
                          <div className="flex items-center gap-1.5 text-xs text-slate-400 font-mono">
                            <Calendar size={12} className="text-slate-500" />
                            {new Date(con.createdAt).toLocaleDateString()}
                          </div>
                        </td>
                        <td className="py-4 px-6 text-right">
                          <button
                            onClick={() => handleOpenBuyModal(con)}
                            disabled={user?.id === con.author.id}
                            className="px-3.5 py-1.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-semibold text-xs rounded-md shadow flex items-center gap-1.5 transition-all inline-flex justify-center float-right ml-auto disabled:opacity-40 disabled:cursor-not-allowed"
                          >
                            <ShoppingCart size={11} />
                            Buy
                          </button>
                        </td>
                      </motion.tr>
                    ))
                  )}
                </AnimatePresence>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <AnimatePresence>
        {selectedContract && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSelectedContract(null)} className="absolute inset-0 bg-black/85 backdrop-blur-sm" />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="relative w-full max-w-md bg-slate-900 border border-white/10 rounded-2xl p-6 shadow-2xl text-left overflow-hidden"
            >
              <button onClick={() => setSelectedContract(null)} className="absolute top-4 right-4 p-1 rounded-full text-slate-400 hover:text-white hover:bg-white/5 transition-colors">
                <X size={18} />
              </button>
              <div className="flex items-center gap-2 mb-4">
                <div className="p-2 bg-emerald-600/10 rounded-lg text-emerald-400 border border-emerald-500/20">
                  <ShoppingCart size={18} />
                </div>
                <h3 className="text-lg font-bold">Buy Smart Agreement</h3>
              </div>

              {!txSuccess ? (
                <form onSubmit={handleConfirmPurchase} className="space-y-4">
                  <div className="p-4 bg-slate-950 rounded-lg border border-white/5 space-y-2.5">
                    <div>
                      <p className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">Selected License</p>
                      <p className="text-sm font-semibold text-white mt-0.5">{selectedContract.title}</p>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">Author</p>
                        <p className="text-xs text-slate-200 font-medium mt-0.5">{selectedContract.author.f_name} {selectedContract.author.l_name}</p>
                      </div>
                      <div>
                        <p className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">Price</p>
                        <p className="text-xs text-emerald-400 font-bold mt-0.5">{selectedContract.discountPrice} ETH</p>
                      </div>
                    </div>
                    <div>
                      <p className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">Book</p>
                      <p className="text-xs text-slate-200 mt-0.5">{selectedContract.book.name}</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">Buyer</p>
                      <p className="text-xs text-indigo-400 font-mono mt-0.5">{user?.username} (ID: {user?.id})</p>
                    </div>
                  </div>

                  {buyError && (
                    <div className="flex items-center gap-2 p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-xs">
                      <AlertCircle size={12} />
                      {buyError}
                    </div>
                  )}

                  <div className="pt-2 flex gap-3 text-xs">
                    <button type="button" disabled={isProcessing} onClick={() => setSelectedContract(null)} className="flex-1 py-2.5 border border-white/10 rounded-lg font-bold uppercase tracking-wider hover:bg-white/5 transition-colors text-slate-300">Cancel</button>
                    <button type="submit" disabled={isProcessing} className="flex-1 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold rounded-lg uppercase tracking-wider transition-colors shadow-lg shadow-emerald-950/30 flex items-center justify-center gap-2 disabled:opacity-60">
                      {isProcessing ? <><Loader2 size={12} className="animate-spin" /> Signing Block...</> : "Confirm Buy"}
                    </button>
                  </div>
                </form>
              ) : (
                <div className="space-y-4 py-4 text-center">
                  <div className="w-12 h-12 bg-emerald-600/10 rounded-full flex items-center justify-center text-emerald-400 mx-auto border border-emerald-500/20">
                    <CheckCircle size={24} />
                  </div>
                  <div>
                    <h4 className="font-bold text-white text-base">Purchase Successful!</h4>
                    <p className="text-slate-400 text-xs mt-1.5 max-w-sm mx-auto">
                      Agreement block mined. You have purchased <strong>{selectedContract.title}</strong>.
                    </p>
                  </div>
                  <button onClick={() => setSelectedContract(null)} className="w-full mt-4 py-2 bg-slate-950 hover:bg-slate-900 border border-white/5 hover:border-white/10 text-slate-300 font-bold uppercase tracking-wider text-xs rounded-lg transition-colors">Close Window</button>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
