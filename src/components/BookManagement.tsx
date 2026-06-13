import React, { useState, useEffect } from "react";
import {
  Plus,
  Edit3,
  Trash2,
  X,
  BookOpen,
  Calendar,
  Layers,
  Loader2,
  Search,
  User,
  BookMarked,
  FileSignature,
  AlertCircle,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { api } from "../services/api";
import { useAuth } from "../context/AuthContext";

interface Book {
  id: number;
  name: string;
  description: string;
  summary: string;
  createdAt: string;
  user?: { id: number; f_name: string; l_name: string; username: string };
}

// ─── Palette for card accents (cycles by index) ───────────────────────────────
const ACCENTS = [
  "from-indigo-600/20 to-violet-600/10 border-indigo-500/20",
  "from-emerald-600/20 to-teal-600/10 border-emerald-500/20",
  "from-amber-600/20 to-orange-600/10 border-amber-500/20",
  "from-rose-600/20 to-pink-600/10 border-rose-500/20",
  "from-sky-600/20 to-cyan-600/10 border-sky-500/20",
  "from-violet-600/20 to-purple-600/10 border-violet-500/20",
];
const ICON_COLORS = [
  "text-indigo-400", "text-emerald-400", "text-amber-400",
  "text-rose-400", "text-sky-400", "text-violet-400",
];

// ─── Publisher marketplace view ───────────────────────────────────────────────
function BookMarketplace() {
  const { user } = useAuth();
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  // Make Contract modal
  const [contractTarget, setContractTarget] = useState<Book | null>(null);
  const [contractForm, setContractForm] = useState({
    title: "", description: "", amount: "", endDate: "",
    royalty: "", duration: "", rights: "", documentId: "",
  });
  const [contracting, setContracting] = useState(false);
  const [contractError, setContractError] = useState("");
  const [contractSuccess, setContractSuccess] = useState(false);
  const [documentFetching, setDocumentFetching] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const res = await api.get<{ success: boolean; data: Book[] }>("/book");
        setBooks(res.data);
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : "Failed to load books");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const handleOpenContract = async (book: Book) => {
    setContractTarget(book);
    setContractForm({
      title: `Publishing Agreement — ${book.name}`,
      description: "", amount: "", endDate: "",
      royalty: "", duration: "", rights: "exclusive", documentId: "",
    });
    setContractError("");
    setContractSuccess(false);

    setDocumentFetching(true);
    try {
      const res = await api.get<{ success: boolean; data: { id: number } | null }>(`/document/by-book/${book.id}`);
      setContractForm((prev) => ({ ...prev, documentId: res.data ? String(res.data.id) : "" }));
    } catch {
      // non-critical — leave documentId empty
    } finally {
      setDocumentFetching(false);
    }
  };

  const handleContractChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setContractForm({ ...contractForm, [e.target.name]: e.target.value });
  };

  const handleContractSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contractTarget || !user) return;
    setContracting(true);
    setContractError("");
    try {
      await api.post("/agreement/create", {
        title: contractForm.title,
        description: contractForm.description || undefined,
        authorId: contractTarget.user!.id,
        publisherId: user.id,
        bookId: contractTarget.id,
        documentId: contractForm.documentId ? Number(contractForm.documentId) : undefined,
        amount: Number(contractForm.amount),
        endDate: new Date(contractForm.endDate).toISOString(),
        contractData: {
          royalty: contractForm.royalty,
          duration: contractForm.duration,
          rights: contractForm.rights,
        },
      });
      setContractSuccess(true);
    } catch (err: unknown) {
      setContractError(err instanceof Error ? err.message : "Failed to create agreement");
    } finally {
      setContracting(false);
    }
  };

  const filtered = books.filter(
    (b) =>
      b.name.toLowerCase().includes(search.toLowerCase()) ||
      b.description?.toLowerCase().includes(search.toLowerCase()) ||
      `${b.user?.f_name} ${b.user?.l_name}`.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Book Management</h1>
        <p className="text-slate-400 text-sm mt-1">
          Browse all story books available on the BULLPEN protocol.
        </p>
      </div>

      {/* Search */}
      <div className="relative w-full max-w-sm">
        <Search className="absolute left-3 top-2.5 text-slate-500 w-4 h-4" />
        <input
          type="text"
          placeholder="Search books or authors..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-slate-900 border border-white/5 rounded-lg py-2.5 pl-10 pr-4 text-xs focus:border-indigo-500 outline-none transition-all"
        />
      </div>

      {error && (
        <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-xs">{error}</div>
      )}

      {/* Grid */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 size={28} className="animate-spin text-slate-500" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 gap-3 text-slate-500">
          <BookOpen size={40} className="text-slate-600" />
          <p className="text-sm font-medium">No books found.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          <AnimatePresence>
            {filtered.map((book, i) => {
              const accent = ACCENTS[i % ACCENTS.length];
              const iconColor = ICON_COLORS[i % ICON_COLORS.length];
              return (
                <motion.div
                  key={book.id}
                  layout
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2, delay: (i % 8) * 0.04 }}
                  className={`relative bg-gradient-to-br ${accent} border rounded-2xl p-5 flex flex-col gap-3 hover:scale-[1.02] transition-transform duration-200 cursor-default`}
                >
                  {/* Book icon */}
                  <div className={`w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center border border-white/10 ${iconColor}`}>
                    <BookMarked size={20} />
                  </div>

                  {/* Title & description */}
                  <div className="flex-1">
                    <h3 className="text-sm font-bold text-white leading-snug line-clamp-2">{book.name}</h3>
                    {book.description && (
                      <p className="text-xs text-slate-400 mt-1 line-clamp-2 leading-relaxed">{book.description}</p>
                    )}
                  </div>

                  {/* Summary */}
                  {book.summary && (
                    <p className="text-[11px] text-slate-500 line-clamp-3 leading-relaxed border-t border-white/5 pt-3">
                      {book.summary}
                    </p>
                  )}

                  {/* Footer */}
                  <div className="flex items-center justify-between pt-2 border-t border-white/5">
                    <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                      <User size={11} className="text-slate-500" />
                      <span className="truncate max-w-[100px]">
                        {book.user ? `${book.user.f_name} ${book.user.l_name}` : "Unknown"}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 text-[10px] text-slate-500 font-mono">
                      <Calendar size={10} />
                      {new Date(book.createdAt).toLocaleDateString()}
                    </div>
                  </div>

                  {/* Make Contract button */}
                  <button
                    onClick={() => handleOpenContract(book)}
                    className="w-full mt-1 py-2 bg-white/5 hover:bg-indigo-600 border border-white/10 hover:border-indigo-500 text-slate-300 hover:text-white text-xs font-bold rounded-lg uppercase tracking-wider transition-all flex items-center justify-center gap-2"
                  >
                    <FileSignature size={13} />
                    Make Contract
                  </button>

                  {/* ID badge */}
                  <span className="absolute top-3 right-3 text-[9px] font-mono text-slate-500 bg-black/30 px-1.5 py-0.5 rounded">
                    #{book.id}
                  </span>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      {/* Make Contract Modal */}
      <AnimatePresence>
        {contractTarget && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setContractTarget(null)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="relative w-full max-w-lg bg-slate-900 border border-white/10 rounded-2xl p-6 shadow-2xl overflow-y-auto max-h-[90vh] text-left"
            >
              <button onClick={() => setContractTarget(null)} className="absolute top-4 right-4 p-1.5 rounded-full text-slate-400 hover:text-white hover:bg-white/5 transition-colors">
                <X size={18} />
              </button>

              {/* Header */}
              <div className="flex items-center gap-3 mb-5">
                <div className="p-2 bg-indigo-600/10 rounded-lg text-indigo-400 border border-indigo-500/20">
                  <FileSignature size={18} />
                </div>
                <div>
                  <h3 className="text-lg font-bold">Make Contract</h3>
                  <p className="text-xs text-slate-500 truncate max-w-xs">{contractTarget.name}</p>
                </div>
              </div>

              {contractSuccess ? (
                /* Success state */
                <div className="py-8 text-center space-y-4">
                  <div className="w-14 h-14 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto border border-emerald-500/20">
                    <FileSignature size={26} className="text-emerald-400" />
                  </div>
                  <div>
                    <h4 className="text-base font-bold text-white">Contract Deployed!</h4>
                    <p className="text-slate-400 text-xs mt-1">The agreement has been created and deployed on-chain.</p>
                  </div>
                  <button
                    onClick={() => setContractTarget(null)}
                    className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-lg uppercase tracking-wider transition-colors"
                  >
                    Close
                  </button>
                </div>
              ) : (
                <>
                  {/* Auto-filled parties */}
                  <div className="grid grid-cols-3 gap-2 mb-5">
                    {[
                      { label: "Book ID", value: `#${contractTarget.id}`, color: "text-indigo-400" },
                      { label: "Author", value: contractTarget.user ? `${contractTarget.user.f_name} ${contractTarget.user.l_name}` : "—", color: "text-slate-200" },
                      { label: "Publisher (You)", value: `${user?.f_name} ${user?.l_name}`, color: "text-slate-200" },
                    ].map((item) => (
                      <div key={item.label} className="p-2.5 bg-slate-950 rounded-lg border border-white/5 text-center">
                        <p className="text-[9px] font-mono text-slate-500 uppercase tracking-widest">{item.label}</p>
                        <p className={`text-xs font-semibold mt-0.5 truncate ${item.color}`}>{item.value}</p>
                      </div>
                    ))}
                  </div>

                  {contractError && (
                    <div className="flex items-center gap-2 mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-xs">
                      <AlertCircle size={12} /> {contractError}
                    </div>
                  )}

                  <form onSubmit={handleContractSubmit} className="space-y-4">
                    {/* Title */}
                    <div>
                      <label className="dense-label block mb-1 text-xs font-semibold uppercase tracking-wider text-slate-400">Title *</label>
                      <input name="title" required value={contractForm.title} onChange={handleContractChange} className="w-full bg-slate-950 border border-white/5 rounded-lg px-3 py-2.5 text-sm text-white outline-none focus:border-indigo-500 transition-colors" />
                    </div>

                    {/* Description */}
                    <div>
                      <label className="dense-label block mb-1 text-xs font-semibold uppercase tracking-wider text-slate-400">Description</label>
                      <input name="description" value={contractForm.description} onChange={handleContractChange} placeholder="e.g. Agreement for book publishing" className="w-full bg-slate-950 border border-white/5 rounded-lg px-3 py-2.5 text-sm text-white outline-none focus:border-indigo-500 transition-colors" />
                    </div>

                    {/* Contract Data section */}
                    <div className="border border-white/5 rounded-xl p-4 space-y-3 bg-slate-950/50">
                      <p className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">Contract Terms</p>
                      <div className="grid grid-cols-3 gap-3">
                        <div>
                          <label className="dense-label block mb-1 text-xs font-semibold uppercase tracking-wider text-slate-400">Royalty *</label>
                          <input name="royalty" required value={contractForm.royalty} onChange={handleContractChange} placeholder="e.g. 10%" className="w-full bg-slate-900 border border-white/5 rounded-lg px-3 py-2 text-xs text-white outline-none focus:border-indigo-500 transition-colors" />
                        </div>
                        <div>
                          <label className="dense-label block mb-1 text-xs font-semibold uppercase tracking-wider text-slate-400">Duration *</label>
                          <input name="duration" required value={contractForm.duration} onChange={handleContractChange} placeholder="e.g. 5 years" className="w-full bg-slate-900 border border-white/5 rounded-lg px-3 py-2 text-xs text-white outline-none focus:border-indigo-500 transition-colors" />
                        </div>
                        <div>
                          <label className="dense-label block mb-1 text-xs font-semibold uppercase tracking-wider text-slate-400">Rights *</label>
                          <select name="rights" required value={contractForm.rights} onChange={handleContractChange} className="w-full bg-slate-900 border border-white/5 rounded-lg px-3 py-2 text-xs text-white outline-none focus:border-indigo-500 transition-colors">
                            <option value="exclusive">Exclusive</option>
                            <option value="non-exclusive">Non-Exclusive</option>
                            <option value="limited">Limited</option>
                            <option value="worldwide">Worldwide</option>
                          </select>
                        </div>
                      </div>
                    </div>

                    {/* Amount, End Date, Document ID */}
                    <div className="grid grid-cols-3 gap-3">
                      <div>
                        <label className="dense-label block mb-1 text-xs font-semibold uppercase tracking-wider text-slate-400">Amount (ETH) *</label>
                        <input name="amount" required type="number" step="0.01" min="0.01" value={contractForm.amount} onChange={handleContractChange} placeholder="e.g. 4" className="w-full bg-slate-950 border border-white/5 rounded-lg px-3 py-2.5 text-sm text-white outline-none focus:border-indigo-500 transition-colors" />
                      </div>
                      <div>
                        <label className="dense-label block mb-1 text-xs font-semibold uppercase tracking-wider text-slate-400">End Date *</label>
                        <input name="endDate" required type="datetime-local" value={contractForm.endDate} onChange={handleContractChange} className="w-full bg-slate-950 border border-white/5 rounded-lg px-3 py-2.5 text-xs text-white outline-none focus:border-indigo-500 transition-colors font-mono" />
                      </div>
                      <div>
                        <label className="dense-label block mb-1 text-xs font-semibold uppercase tracking-wider text-slate-400">Document ID</label>
                        <div className="w-full bg-slate-950 border border-white/5 rounded-lg px-3 py-2.5 text-sm flex items-center gap-2 min-h-[42px]">
                          {documentFetching ? (
                            <><Loader2 size={12} className="animate-spin text-slate-500" /><span className="text-slate-500 text-xs">Fetching...</span></>
                          ) : contractForm.documentId ? (
                            <><span className="text-emerald-400 font-mono font-bold">#{contractForm.documentId}</span><span className="text-[10px] text-slate-500 ml-1">auto-detected</span></>
                          ) : (
                            <span className="text-slate-500 text-xs italic">No document found for this book</span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-3 pt-2 text-xs">
                      <button type="button" onClick={() => setContractTarget(null)} className="flex-1 py-2.5 border border-white/10 rounded-lg font-bold uppercase tracking-wider hover:bg-white/5 transition-colors text-slate-300">Cancel</button>
                      <button type="submit" disabled={contracting} className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-lg uppercase tracking-wider transition-colors flex items-center justify-center gap-2 disabled:opacity-60">
                        {contracting ? <><Loader2 size={12} className="animate-spin" /> Deploying...</> : "Deploy Contract"}
                      </button>
                    </div>
                  </form>
                </>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Author / default table view ──────────────────────────────────────────────
function BookTable() {
  const { user } = useAuth();
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBook, setEditingBook] = useState<Book | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [summary, setSummary] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    fetchBooks();
  }, [user]);

  const fetchBooks = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get<{ success: boolean; data: Book[] }>(`/book/${user!.id}`);
      setBooks(res.data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to load books");
    } finally {
      setLoading(false);
    }
  };

  const handleOpenAddModal = () => {
    setEditingBook(null);
    setName(""); setDescription(""); setSummary("");
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (book: Book) => {
    setEditingBook(book);
    setName(book.name); setDescription(book.description); setSummary(book.summary);
    setIsModalOpen(true);
  };

  const handleDeleteBook = (id: number) => {
    if (confirm("Are you sure you want to release this book from the bullpen?")) {
      setBooks(books.filter((b) => b.id !== id));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !description || !summary) return;
    setSaving(true);
    try {
      if (editingBook) {
        setBooks(books.map((b) => b.id === editingBook.id ? { ...b, name, description, summary } : b));
      } else {
        await api.post("/book/create", { name, description, summary, userId: user!.id });
        await fetchBooks();
      }
      setIsModalOpen(false);
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Failed to save book");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Book Management</h1>
          <p className="text-slate-400 text-sm mt-1">Configure and index your literary assets on the blockchain ledger.</p>
        </div>
        <button
          onClick={handleOpenAddModal}
          className="px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white text-xs font-bold rounded-lg uppercase tracking-wider transition-all flex items-center justify-center gap-2 shadow-lg shadow-indigo-950/45 self-start sm:self-center"
        >
          <Plus size={16} /> Space for Book
        </button>
      </div>

      {error && <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-xs">{error}</div>}

      <div className="glass-panel rounded-xl overflow-hidden border border-white/5 bg-slate-900/40">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/5 bg-slate-900/60 text-[10px] font-mono tracking-widest uppercase text-slate-400">
                <th className="py-4 px-6 font-semibold">ID</th>
                <th className="py-4 px-6 font-semibold">Name</th>
                <th className="py-4 px-6 font-semibold">Description</th>
                <th className="py-4 px-6 font-semibold">Summary</th>
                <th className="py-4 px-6 font-semibold">Created At</th>
                <th className="py-4 px-6 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {loading ? (
                <tr><td colSpan={6} className="py-12 text-center"><Loader2 size={24} className="animate-spin mx-auto text-slate-500" /></td></tr>
              ) : (
                <AnimatePresence initial={false}>
                  {books.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-12 text-center text-slate-500">
                        <div className="flex flex-col items-center gap-3">
                          <BookOpen size={32} className="text-slate-600" />
                          <p className="text-sm font-medium">No books logged in this bullpen.</p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    books.map((book) => (
                      <motion.tr key={book.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }} className="hover:bg-white/5 transition-colors group">
                        <td className="py-4 px-6 font-mono text-xs text-indigo-400">{book.id}</td>
                        <td className="py-4 px-6 font-semibold text-white text-sm">{book.name}</td>
                        <td className="py-4 px-6 text-xs text-slate-300 max-w-xs truncate" title={book.description}>{book.description}</td>
                        <td className="py-4 px-6 text-xs text-slate-400 max-w-sm truncate" title={book.summary}>{book.summary}</td>
                        <td className="py-4 px-6">
                          <div className="flex items-center gap-1.5 text-xs text-slate-400 font-mono">
                            <Calendar size={12} className="text-slate-500" />
                            {new Date(book.createdAt).toLocaleDateString()}
                          </div>
                        </td>
                        <td className="py-4 px-6 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button onClick={() => handleOpenEditModal(book)} className="p-1 px-2.5 bg-white/5 rounded-md hover:bg-indigo-600 hover:text-white text-slate-300 font-medium text-xs flex items-center gap-1 transition-colors">
                              <Edit3 size={11} /> Edit
                            </button>
                            <button onClick={() => handleDeleteBook(book.id)} className="p-1 px-2.5 bg-white/5 rounded-md hover:bg-rose-950 hover:text-rose-400 text-slate-300 font-medium text-xs flex items-center gap-1 transition-colors">
                              <Trash2 size={11} /> Delete
                            </button>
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
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsModalOpen(false)} className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
            <motion.div initial={{ opacity: 0, scale: 0.95, y: 15 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 15 }} className="relative w-full max-w-md bg-slate-900 border border-white/15 rounded-2xl p-6 shadow-2xl overflow-hidden">
              <button onClick={() => setIsModalOpen(false)} className="absolute top-4 right-4 p-1 rounded-full text-slate-400 hover:text-white hover:bg-white/5 transition-colors"><X size={18} /></button>
              <div className="flex items-center gap-2 mb-6">
                <div className="p-2 bg-indigo-600/10 rounded-lg text-indigo-400 border border-indigo-500/20"><Layers size={18} /></div>
                <h3 className="text-lg font-bold">{editingBook ? "Edit Book Registry" : "New Book Registry"}</h3>
              </div>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="dense-label block mb-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">Book Name</label>
                  <input type="text" required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Solidity 101" className="w-full bg-slate-950 border border-white/10 rounded-lg px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 transition-colors" />
                </div>
                <div>
                  <label className="dense-label block mb-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">Description</label>
                  <input type="text" required value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Brief description..." className="w-full bg-slate-950 border border-white/10 rounded-lg px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 transition-colors" />
                </div>
                <div>
                  <label className="dense-label block mb-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">Summary</label>
                  <textarea required rows={4} value={summary} onChange={(e) => setSummary(e.target.value)} placeholder="Detailed summary..." className="w-full bg-slate-950 border border-white/10 rounded-lg px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 transition-colors resize-none" />
                </div>
                <div className="pt-4 flex gap-3">
                  <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-2.5 border border-white/10 rounded-lg text-xs font-bold uppercase tracking-wider hover:bg-white/5 transition-colors">Cancel</button>
                  <button type="submit" disabled={saving} className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-lg uppercase tracking-wider transition-colors shadow-lg shadow-indigo-950/30 flex items-center justify-center gap-2 disabled:opacity-60">
                    {saving && <Loader2 size={12} className="animate-spin" />}
                    {editingBook ? "Save Changes" : "Create Record"}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Entry point: switch by role ──────────────────────────────────────────────
export default function BookManagement() {
  const { user } = useAuth();
  return user?.role === "Publisher" ? <BookMarketplace /> : <BookTable />;
}
