import React, { useState, useEffect } from "react";
import {
  Plus,
  X,
  Search,
  Layers,
  Calendar,
  FileCheck2,
  Filter,
  Loader2,
  AlertCircle,
  Tag,
  ShoppingBag,
  Eye,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { api } from "../services/api";
import { useAuth } from "../context/AuthContext";

interface Agreement {
  id: number;
  title: string;
  description: string | null;
  author: { id: number; f_name: string; l_name: string };
  publisher: { id: number; f_name: string; l_name: string };
  buyer: { id: number; f_name: string; l_name: string } | null;
  book: { id: number; name: string };
  status: string;
  amount: number;
  discountPrice: number | null;
  startDate: string;
  endDate: string;
  blockchainAddress: string | null;
  pdfPath: string | null;
  createdAt: string;
}

interface Book {
  id: number;
  name: string;
}

const STATUS_COLORS: Record<string, string> = {
  DRAFT: "bg-slate-500/10 text-slate-400 border-slate-500/20",
  PENDING: "bg-amber-500/10 text-amber-400 border-amber-500/20",
  APPROVED: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  REJECTED: "bg-red-500/10 text-red-400 border-red-500/20",
  COMPLETED: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  SELLING: "bg-indigo-500/10 text-indigo-400 border-indigo-500/20",
  SOLD: "bg-violet-500/10 text-violet-400 border-violet-500/20",
};

export default function PurchaseContract() {
  const { user } = useAuth();
  const [agreements, setAgreements] = useState<Agreement[]>([]);
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [form, setForm] = useState({
    title: "",
    description: "",
    publisherId: "",
    bookId: "",
    documentId: "",
    amount: "",
    endDate: "",
    authorShare: "70",
  });

  const [sellTarget, setSellTarget] = useState<Agreement | null>(null);
  const [discountPrice, setDiscountPrice] = useState("");
  const [selling, setSelling] = useState(false);
  const [sellError, setSellError] = useState("");

  const [previewAgreement, setPreviewAgreement] = useState<Agreement | null>(null);

  const getPdfUrl = (id: number) => {
    const base = (import.meta.env.VITE_API_URL as string) || 'http://localhost:5000/api/v1';
    return `${base}/agreement/${id}/pdf`;
  };

  useEffect(() => {
    fetchAll();
  }, [user]);

  const fetchAll = async () => {
    setLoading(true);
    setError("");
    try {
      const [agreeRes, booksRes] = await Promise.all([
        api.get<{ success: boolean; data: Agreement[] }>("/agreement"),
        user ? api.get<{ success: boolean; data: Book[] }>(`/book/${user.id}`) : Promise.resolve({ data: [] as Book[] }),
      ]);
      setAgreements(agreeRes.data);
      setBooks((booksRes as { data: Book[] }).data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to load data");
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = () => {
    setForm({ title: "", description: "", publisherId: "", bookId: books[0]?.id?.toString() ?? "", documentId: "", amount: "", endDate: "", authorShare: "70" });
    setFormError("");
    setIsModalOpen(true);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    setFormError("");

    try {
      await api.post("/agreement/create", {
        title: form.title,
        description: form.description || undefined,
        authorId: user.id,
        publisherId: Number(form.publisherId),
        bookId: Number(form.bookId),
        documentId: form.documentId ? Number(form.documentId) : undefined,
        amount: Number(form.amount),
        endDate: new Date(form.endDate).toISOString(),
        contractData: { authorShare: Number(form.authorShare) },
      });
      await fetchAll();
      setIsModalOpen(false);
    } catch (err: unknown) {
      setFormError(err instanceof Error ? err.message : "Failed to create agreement");
    } finally {
      setSaving(false);
    }
  };

  const handleOpenSell = (agreement: Agreement) => {
    setSellTarget(agreement);
    setDiscountPrice("");
    setSellError("");
  };

  const handleConfirmSell = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sellTarget) return;
    setSelling(true);
    setSellError("");
    try {
      await api.post(`/agreement/${sellTarget.id}/sell`, { discountPrice: Number(discountPrice) });
      setAgreements((prev) =>
        prev.map((a) => a.id === sellTarget.id ? { ...a, status: "SELLING", discountPrice: Number(discountPrice) } : a)
      );
      setSellTarget(null);
    } catch (err: unknown) {
      setSellError(err instanceof Error ? err.message : "Sell failed");
    } finally {
      setSelling(false);
    }
  };

  const filtered = agreements.filter((a) => {
    const matchesSearch =
      a.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      `${a.author.f_name} ${a.author.l_name}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.book.name.toLowerCase().includes(searchTerm.toLowerCase());
    return statusFilter === "All" ? matchesSearch : matchesSearch && a.status === statusFilter;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Purchase Contract</h1>
          <p className="text-slate-400 text-sm mt-1">View and create blockchain-backed publishing agreements.</p>
        </div>
        {user?.role !== 'Author' && (
          <button
            onClick={handleOpenModal}
            id="btn-create-agreement"
            className="px-5 py-2.5 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white text-xs font-bold rounded-lg uppercase tracking-wider transition-all flex items-center justify-center gap-2 shadow-lg shadow-amber-950/45 self-start sm:self-center"
          >
            <Plus size={16} />
            Create Agreement
          </button>
        )}
      </div>

      {error && (
        <div className="flex items-center gap-2 p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-xs">
          <AlertCircle size={14} />
          {error}
        </div>
      )}

      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-3 top-2.5 text-slate-500 w-4 h-4" />
          <input
            type="text"
            placeholder="Search by title, author or book..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-900 border border-white/5 rounded-lg py-2.5 pl-10 pr-4 text-xs focus:border-amber-500 outline-none transition-all"
          />
        </div>
        <div className="flex items-center gap-2 w-full md:w-auto justify-end">
          <Filter size={14} className="text-slate-400" />
          <span className="text-xs text-slate-400">Status:</span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-slate-900 border border-white/5 rounded-lg py-1.5 px-3 text-xs focus:border-amber-500 outline-none font-medium text-slate-200"
          >
            {["All", "DRAFT", "PENDING", "APPROVED", "REJECTED", "COMPLETED", "SELLING", "SOLD"].map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="glass-panel rounded-xl border border-white/5 bg-slate-900/40 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[1100px]">
            <thead>
              <tr className="border-b border-white/5 bg-slate-900/60 text-[10px] font-mono tracking-widest uppercase text-slate-400">
                <th className="py-4 px-5 font-semibold sticky left-0 bg-slate-900/90 z-10">ID</th>
                <th className="py-4 px-5 font-semibold">Title</th>
                <th className="py-4 px-5 font-semibold">Book</th>
                <th className="py-4 px-5 font-semibold">Author</th>
                <th className="py-4 px-5 font-semibold">Publisher</th>
                <th className="py-4 px-5 font-semibold">Buyer</th>
                <th className="py-4 px-5 font-semibold">Status</th>
                <th className="py-4 px-5 font-semibold">Amount</th>
                <th className="py-4 px-5 font-semibold">Discount</th>
                <th className="py-4 px-5 font-semibold">End Date</th>
                <th className="py-4 px-5 font-semibold">Blockchain</th>
                <th className="py-4 px-5 font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {loading ? (
                <tr>
                  <td colSpan={11} className="py-12 text-center">
                    <Loader2 size={24} className="animate-spin mx-auto text-slate-500" />
                  </td>
                </tr>
              ) : (
                <AnimatePresence initial={false}>
                  {filtered.length === 0 ? (
                    <tr>
                      <td colSpan={11} className="py-16 text-center text-slate-500">
                        <div className="flex flex-col items-center justify-center gap-3">
                          <FileCheck2 size={40} className="text-slate-600 animate-pulse" />
                          <p className="text-base font-semibold text-slate-300">No agreements found.</p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    filtered.map((a) => (
                      <motion.tr
                        key={a.id}
                        layout
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.15 }}
                        className="hover:bg-white/5 transition-colors text-xs"
                      >
                        <td className="py-4 px-5 font-mono text-amber-400 font-semibold sticky left-0 bg-slate-950/80 backdrop-blur-md z-10">{a.id}</td>
                        <td className="py-4 px-5 font-semibold text-white max-w-xs truncate" title={a.title}>{a.title}</td>
                        <td className="py-4 px-5 text-indigo-300">{a.book.name}</td>
                        <td className="py-4 px-5 text-slate-200">{a.author.f_name} {a.author.l_name}</td>
                        <td className="py-4 px-5 text-slate-200">{a.publisher.f_name} {a.publisher.l_name}</td>
                        <td className="py-4 px-5 text-slate-400">{a.buyer ? `${a.buyer.f_name} ${a.buyer.l_name}` : "—"}</td>
                        <td className="py-4 px-5">
                          <span className={`px-2 py-1 rounded text-[9px] font-mono font-bold uppercase tracking-wider border ${STATUS_COLORS[a.status] ?? "bg-slate-500/10 text-slate-400 border-slate-500/20"}`}>
                            {a.status}
                          </span>
                        </td>
                        <td className="py-4 px-5 font-mono font-bold text-emerald-400">{a.amount} ETH</td>
                        <td className="py-4 px-5 font-mono text-amber-400">{a.discountPrice != null ? `${a.discountPrice} ETH` : "—"}</td>
                        <td className="py-4 px-5 font-mono text-slate-400">{new Date(a.endDate).toLocaleDateString()}</td>
                        <td className="py-4 px-5 font-mono text-indigo-400 truncate max-w-[120px]" title={a.blockchainAddress ?? ""}>{a.blockchainAddress ? `${a.blockchainAddress.slice(0, 10)}...` : "—"}</td>
                        <td className="py-4 px-5">
                          <div className="flex items-center gap-2">
                            {a.pdfPath && (
                              <button
                                onClick={() => setPreviewAgreement(a)}
                                className="px-3 py-1.5 bg-white/5 hover:bg-indigo-600 border border-white/10 hover:border-indigo-500 text-slate-300 hover:text-white font-semibold text-xs rounded-md flex items-center gap-1.5 transition-all whitespace-nowrap"
                              >
                                <Eye size={11} />
                                Preview
                              </button>
                            )}
                            {a.status === "APPROVED" && user?.role === "Author" && (
                              <button
                                onClick={() => handleOpenSell(a)}
                                className="px-3 py-1.5 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-semibold text-xs rounded-md flex items-center gap-1.5 transition-all whitespace-nowrap"
                              >
                                <ShoppingBag size={11} />
                                Sell Contract
                              </button>
                            )}
                          </div>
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
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsModalOpen(false)} className="absolute inset-0 bg-black/80 backdrop-blur-sm" />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="relative w-full max-w-lg bg-slate-900 border border-white/10 rounded-2xl p-6 shadow-2xl overflow-y-auto max-h-[90vh] text-left"
            >
              <button onClick={() => setIsModalOpen(false)} className="absolute top-4 right-4 p-1.5 rounded-full text-slate-400 hover:text-white hover:bg-white/5 transition-colors">
                <X size={18} />
              </button>
              <div className="flex items-center gap-2 mb-6">
                <div className="p-2 bg-amber-600/10 rounded-lg text-amber-400 border border-amber-500/20">
                  <Layers size={18} />
                </div>
                <h3 className="text-lg font-bold">New Publishing Agreement</h3>
              </div>

              {formError && (
                <div className="flex items-center gap-2 mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-xs">
                  <AlertCircle size={12} />
                  {formError}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="dense-label block mb-1 text-xs font-semibold text-slate-400 uppercase tracking-wider">Title *</label>
                  <input name="title" required value={form.title} onChange={handleChange} placeholder="e.g. Commercial Royalty Agreement" className="w-full bg-slate-950 border border-white/5 rounded-lg px-3 py-2 text-xs text-white outline-none focus:border-amber-500 transition-colors" />
                </div>

                <div>
                  <label className="dense-label block mb-1 text-xs font-semibold text-slate-400 uppercase tracking-wider">Description</label>
                  <input name="description" value={form.description} onChange={handleChange} placeholder="Optional description..." className="w-full bg-slate-950 border border-white/5 rounded-lg px-3 py-2 text-xs text-white outline-none focus:border-amber-500 transition-colors" />
                </div>

                <div className="p-3 bg-indigo-500/5 border border-indigo-500/20 rounded-lg text-xs text-indigo-300">
                  Author: <span className="font-bold">{user?.f_name} {user?.l_name}</span> (ID: {user?.id})
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="dense-label block mb-1 text-xs font-semibold text-slate-400 uppercase tracking-wider">Publisher ID *</label>
                    <input name="publisherId" required type="number" value={form.publisherId} onChange={handleChange} placeholder="e.g. 2" className="w-full bg-slate-950 border border-white/5 rounded-lg px-3 py-2 text-xs text-white outline-none focus:border-amber-500 transition-colors" />
                  </div>
                  <div>
                    <label className="dense-label block mb-1 text-xs font-semibold text-slate-400 uppercase tracking-wider">Document ID</label>
                    <input name="documentId" type="number" value={form.documentId} onChange={handleChange} placeholder="Optional" className="w-full bg-slate-950 border border-white/5 rounded-lg px-3 py-2 text-xs text-white outline-none focus:border-amber-500 transition-colors" />
                  </div>
                </div>

                <div>
                  <label className="dense-label block mb-1 text-xs font-semibold text-slate-400 uppercase tracking-wider">Book *</label>
                  {books.length === 0 ? (
                    <p className="text-xs text-amber-400">No books found. Create a book first in Book Management.</p>
                  ) : (
                    <select name="bookId" required value={form.bookId} onChange={handleChange} className="w-full bg-slate-950 border border-white/5 rounded-lg px-3 py-2 text-xs text-white outline-none focus:border-amber-500 transition-colors">
                      {books.map((b) => <option key={b.id} value={b.id}>{b.name} (ID: {b.id})</option>)}
                    </select>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="dense-label block mb-1 text-xs font-semibold text-slate-400 uppercase tracking-wider">Amount (ETH) *</label>
                    <input name="amount" required type="number" step="0.01" value={form.amount} onChange={handleChange} placeholder="e.g. 4" className="w-full bg-slate-950 border border-white/5 rounded-lg px-3 py-2 text-xs text-white outline-none focus:border-amber-500 transition-colors" />
                  </div>
                  <div>
                    <label className="dense-label block mb-1 text-xs font-semibold text-slate-400 uppercase tracking-wider">Author Share % *</label>
                    <input name="authorShare" required type="number" min="1" max="99" value={form.authorShare} onChange={handleChange} placeholder="70" className="w-full bg-slate-950 border border-white/5 rounded-lg px-3 py-2 text-xs text-white outline-none focus:border-amber-500 transition-colors" />
                  </div>
                </div>

                <div>
                  <label className="dense-label block mb-1 text-xs font-semibold text-slate-400 uppercase tracking-wider">End Date *</label>
                  <input name="endDate" required type="datetime-local" value={form.endDate} onChange={handleChange} className="w-full bg-slate-950 border border-white/5 rounded-lg px-3 py-2 text-xs text-white outline-none focus:border-amber-500 transition-colors font-mono" />
                </div>

                <div className="pt-4 flex gap-3 text-xs">
                  <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-2.5 border border-white/5 rounded-lg font-bold uppercase tracking-wider hover:bg-white/5 transition-colors text-slate-300">Cancel</button>
                  <button type="submit" disabled={saving || books.length === 0} className="flex-1 py-2.5 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white font-bold rounded-lg uppercase tracking-wider transition-colors shadow-lg shadow-amber-950/30 flex items-center justify-center gap-2 disabled:opacity-60">
                    {saving ? <><Loader2 size={12} className="animate-spin" /> Deploying...</> : "Deploy to Chain"}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Sell Contract Modal */}
      <AnimatePresence>
        {sellTarget && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSellTarget(null)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="relative w-full max-w-md bg-slate-900 border border-white/10 rounded-2xl p-6 shadow-2xl text-left"
            >
              <button onClick={() => setSellTarget(null)} className="absolute top-4 right-4 p-1.5 rounded-full text-slate-400 hover:text-white hover:bg-white/5 transition-colors">
                <X size={18} />
              </button>

              <div className="flex items-center gap-2 mb-5">
                <div className="p-2 bg-indigo-600/10 rounded-lg text-indigo-400 border border-indigo-500/20">
                  <ShoppingBag size={18} />
                </div>
                <h3 className="text-lg font-bold">Sell Contract</h3>
              </div>

              {/* Agreement summary */}
              <div className="p-4 bg-slate-950 rounded-lg border border-white/5 space-y-2 mb-4">
                <div>
                  <p className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">Agreement</p>
                  <p className="text-sm font-semibold text-white mt-0.5">{sellTarget.title}</p>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <p className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">Original Amount</p>
                    <p className="text-xs font-bold text-emerald-400 mt-0.5">{sellTarget.amount} ETH</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">Book</p>
                    <p className="text-xs text-slate-200 mt-0.5">{sellTarget.book.name}</p>
                  </div>
                </div>
              </div>

              {sellError && (
                <div className="flex items-center gap-2 mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-xs">
                  <AlertCircle size={12} />
                  {sellError}
                </div>
              )}

              <form onSubmit={handleConfirmSell} className="space-y-4">
                <div>
                  <label className="dense-label block mb-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Discount Price (ETH) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    min="0.01"
                    max={sellTarget.amount - 0.01}
                    value={discountPrice}
                    onChange={(e) => setDiscountPrice(e.target.value)}
                    placeholder={`Must be less than ${sellTarget.amount} ETH`}
                    className="w-full bg-slate-950 border border-white/10 rounded-lg px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 transition-colors text-white"
                  />
                  <p className="text-[10px] text-slate-500 mt-1">Must be less than the original amount of {sellTarget.amount} ETH.</p>
                </div>

                <div className="flex gap-3 pt-2 text-xs">
                  <button type="button" onClick={() => setSellTarget(null)} className="flex-1 py-2.5 border border-white/10 rounded-lg font-bold uppercase tracking-wider hover:bg-white/5 transition-colors text-slate-300">
                    Cancel
                  </button>
                  <button type="submit" disabled={selling} className="flex-1 py-2.5 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-bold rounded-lg uppercase tracking-wider transition-colors flex items-center justify-center gap-2 disabled:opacity-60">
                    {selling ? <><Loader2 size={12} className="animate-spin" /> Listing...</> : "List for Sale"}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* PDF Preview Modal */}
      <AnimatePresence>
        {previewAgreement && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setPreviewAgreement(null)}
              className="absolute inset-0 bg-black/85 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.97, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 10 }}
              className="relative w-full max-w-4xl h-[85vh] bg-slate-900 border border-white/10 rounded-2xl shadow-2xl flex flex-col overflow-hidden"
            >
              <div className="flex items-center justify-between px-5 py-4 border-b border-white/5 shrink-0">
                <div className="flex items-center gap-3">
                  <div className="p-1.5 bg-indigo-600/10 rounded-lg text-indigo-400 border border-indigo-500/20">
                    <Eye size={16} />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-white truncate max-w-md">{previewAgreement.title}</p>
                    <p className="text-[10px] text-slate-500 font-mono">Agreement #{previewAgreement.id} &mdash; {previewAgreement.book.name}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <a
                    href={getPdfUrl(previewAgreement.id)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-lg uppercase tracking-wider transition-colors"
                  >
                    Open in Tab
                  </a>
                  <button
                    onClick={() => setPreviewAgreement(null)}
                    className="p-1.5 rounded-full text-slate-400 hover:text-white hover:bg-white/5 transition-colors"
                  >
                    <X size={18} />
                  </button>
                </div>
              </div>
              <div className="flex-1 bg-slate-950">
                <iframe
                  src={getPdfUrl(previewAgreement.id)}
                  className="w-full h-full border-0"
                  title={previewAgreement.title}
                />
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
