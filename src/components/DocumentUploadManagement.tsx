import React, { useState, useRef, useEffect } from "react";
import {
  Upload,
  Trash2,
  File,
  X,
  Calendar,
  CloudUpload,
  Database,
  CheckCircle2,
  Loader2,
  Eye,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { api } from "../services/api";
import { useAuth } from "../context/AuthContext";

interface Book {
  id: number;
  name: string;
}

interface UploadedDocument {
  id: number;
  file_name: string;
  file_path: string;
  book_id: number;
  book?: { id: number; name: string };
  createdAt: string;
}

export default function DocumentUploadManagement() {
  const { user } = useAuth();
  const [documents, setDocuments] = useState<UploadedDocument[]>([]);
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [selectedBookId, setSelectedBookId] = useState("");
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [previewDoc, setPreviewDoc] = useState<UploadedDocument | null>(null);

  const getPreviewUrl = (filePath: string) => {
    const filename = filePath.replace(/\\/g, '/').split('/').pop();
    const base = (import.meta.env.VITE_API_URL as string) || 'http://localhost:5000/api/v1';
    return `${base}/document/file/${filename}`;
  };

  useEffect(() => {
    if (!user) return;
    fetchAll();
  }, [user]);

  const fetchAll = async () => {
    setLoading(true);
    setError("");

    // Fetch books and documents independently so one failure doesn't block the other
    try {
      const booksRes = await api.get<{ success: boolean; data: Book[] }>(`/book/${user!.id}`);
      setBooks(booksRes.data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to load books");
    }

    try {
      const docsRes = await api.get<{ success: boolean; data: UploadedDocument[] }>(
        `/document/get-document?userId=${user!.id}`,
      );
      setDocuments(docsRes.data);
    } catch {
      // Documents load failure is non-critical; table stays empty
    }

    setLoading(false);
  };

  const handleOpenModal = async () => {
    setSelectedFile(null);
    setIsModalOpen(true);

    // Re-fetch books every time the modal opens so the list is always fresh
    try {
      const booksRes = await api.get<{ success: boolean; data: Book[] }>(`/book/${user!.id}`);
      setBooks(booksRes.data);
      setSelectedBookId(booksRes.data[0]?.id?.toString() ?? "");
    } catch {
      setSelectedBookId("");
    }
  };

  const handleDeleteDoc = (id: number) => {
    if (confirm("Are you sure you want to delete this document from the storage pool?")) {
      setDocuments(documents.filter((d) => d.id !== id));
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) setSelectedFile(e.target.files[0]);
  };

  const handleDragOver = (e: React.DragEvent) => { e.preventDefault(); setIsDragging(true); };
  const handleDragLeave = () => setIsDragging(false);
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files?.[0]) setSelectedFile(e.dataTransfer.files[0]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile || !selectedBookId) return;
    setUploading(true);

    try {
      const form = new FormData();
      form.append("file", selectedFile);
      form.append("book_id", selectedBookId);
      await api.postForm("/document", form);
      await fetchAll();
      setIsModalOpen(false);
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Document Upload Management</h1>
          <p className="text-slate-400 text-sm mt-1">Upload and manage PDF documents for your books.</p>
        </div>
        <button
          onClick={handleOpenModal}
          id="btn-push-story-sheet"
          className="px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white text-xs font-bold rounded-lg uppercase tracking-wider transition-all flex items-center justify-center gap-2 shadow-lg shadow-indigo-950/45 self-start sm:self-center"
        >
          <Upload size={16} />
          Push Story Sheet
        </button>
      </div>

      {error && (
        <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-xs">{error}</div>
      )}

      <div className="glass-panel rounded-xl overflow-hidden border border-white/5 bg-slate-900/40">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/5 bg-slate-900/60 text-[10px] font-mono tracking-widest uppercase text-slate-400">
                <th className="py-4 px-6 font-semibold">ID</th>
                <th className="py-4 px-6 font-semibold">Book</th>
                <th className="py-4 px-6 font-semibold">File Name</th>
                <th className="py-4 px-6 font-semibold">File Path</th>
                <th className="py-4 px-6 font-semibold">Created At</th>
                <th className="py-4 px-6 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center">
                    <Loader2 size={24} className="animate-spin mx-auto text-slate-500" />
                  </td>
                </tr>
              ) : (
                <AnimatePresence initial={false}>
                  {documents.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-12 text-center text-slate-500">
                        <div className="flex flex-col items-center justify-center gap-3">
                          <File size={32} className="text-slate-600" />
                          <p className="text-sm font-medium">No files registered on storage pool.</p>
                          <p className="text-xs text-slate-600">Click &quot;Push Story Sheet&quot; to secure your first manuscript.</p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    documents.map((doc) => (
                      <motion.tr
                        key={doc.id}
                        layout
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.15 }}
                        className="hover:bg-white/5 transition-colors"
                      >
                        <td className="py-4 px-6 font-mono text-xs text-indigo-400">{doc.id}</td>
                        <td className="py-4 px-6 font-semibold text-slate-200 text-sm">{doc.book?.name ?? `Book #${doc.book_id}`}</td>
                        <td className="py-4 px-6 font-semibold text-white text-sm max-w-xs truncate" title={doc.file_name}>
                          <div className="flex items-center gap-2">
                            <File size={16} className="text-indigo-400 shrink-0" />
                            <span className="truncate">{doc.file_name}</span>
                          </div>
                        </td>
                        <td className="py-4 px-6 text-xs text-slate-400 font-mono">
                          <span className="bg-slate-950 px-2 py-1 rounded border border-white/5 text-[11px] font-mono text-slate-300 block max-w-sm truncate" title={doc.file_path}>
                            {doc.file_path}
                          </span>
                        </td>
                        <td className="py-4 px-6">
                          <div className="flex items-center gap-1.5 text-xs text-slate-400 font-mono">
                            <Calendar size={12} className="text-slate-500" />
                            {new Date(doc.createdAt).toLocaleDateString()}
                          </div>
                        </td>
                        <td className="py-4 px-6 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => setPreviewDoc(doc)}
                              className="p-1 px-2.5 bg-white/5 rounded-md hover:bg-indigo-600 hover:text-white text-slate-300 font-medium text-xs flex items-center gap-1 transition-colors"
                            >
                              <Eye size={11} />
                              Preview
                            </button>
                            <button
                              onClick={() => handleDeleteDoc(doc.id)}
                              className="p-1 px-2.5 bg-white/5 rounded-md hover:bg-rose-950 hover:text-rose-400 text-slate-300 font-medium text-xs flex items-center gap-1 transition-colors"
                            >
                              <Trash2 size={11} />
                              Delete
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

      {/* PDF Preview Modal */}
      <AnimatePresence>
        {previewDoc && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setPreviewDoc(null)}
              className="absolute inset-0 bg-black/85 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.97, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 10 }}
              className="relative w-full max-w-4xl h-[85vh] bg-slate-900 border border-white/10 rounded-2xl shadow-2xl flex flex-col overflow-hidden"
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between px-5 py-4 border-b border-white/5 shrink-0">
                <div className="flex items-center gap-3">
                  <div className="p-1.5 bg-indigo-600/10 rounded-lg text-indigo-400 border border-indigo-500/20">
                    <Eye size={16} />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-white truncate max-w-md">{previewDoc.file_name}</p>
                    <p className="text-[10px] text-slate-500 font-mono">{previewDoc.book?.name ?? `Book #${previewDoc.book_id}`}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <a
                    href={getPreviewUrl(previewDoc.file_path)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-lg uppercase tracking-wider transition-colors"
                  >
                    Open in Tab
                  </a>
                  <button
                    onClick={() => setPreviewDoc(null)}
                    className="p-1.5 rounded-full text-slate-400 hover:text-white hover:bg-white/5 transition-colors"
                  >
                    <X size={18} />
                  </button>
                </div>
              </div>

              {/* PDF Viewer */}
              <div className="flex-1 bg-slate-950">
                <iframe
                  src={getPreviewUrl(previewDoc.file_path)}
                  className="w-full h-full border-0"
                  title={previewDoc.file_name}
                />
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Upload Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="relative w-full max-w-md bg-slate-900 border border-white/15 rounded-2xl p-6 shadow-2xl overflow-hidden text-left"
            >
              <button onClick={() => setIsModalOpen(false)} className="absolute top-4 right-4 p-1 rounded-full text-slate-400 hover:text-white hover:bg-white/5 transition-colors">
                <X size={18} />
              </button>
              <div className="flex items-center gap-2 mb-6">
                <div className="p-2 bg-indigo-600/10 rounded-lg text-indigo-400 border border-indigo-500/20">
                  <Database size={18} />
                </div>
                <h3 className="text-lg font-bold">Push Story Sheet</h3>
              </div>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`border-2 border-dashed rounded-xl p-6 flex flex-col items-center justify-center gap-2 text-center cursor-pointer transition-all ${
                    isDragging
                      ? "border-indigo-500 bg-indigo-600/10"
                      : selectedFile
                        ? "border-emerald-500/50 bg-emerald-500/5"
                        : "border-white/10 hover:border-white/20 hover:bg-white/5"
                  }`}
                >
                  <input type="file" accept="application/pdf" ref={fileInputRef} onChange={handleFileChange} className="hidden" />
                  {selectedFile ? (
                    <>
                      <CheckCircle2 className="text-emerald-400 w-8 h-8" />
                      <p className="text-xs font-semibold text-white truncate max-w-[280px]">{selectedFile.name}</p>
                      <p className="text-[10px] text-emerald-400 font-mono uppercase tracking-wide">PDF ready to upload</p>
                    </>
                  ) : (
                    <>
                      <CloudUpload className="text-indigo-400 w-8 h-8" />
                      <p className="text-xs font-semibold text-white">Drag &amp; drop or click to select PDF</p>
                      <p className="text-[10px] text-slate-500">Only PDF files are accepted.</p>
                    </>
                  )}
                </div>

                <div>
                  <label className="dense-label block mb-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">Book</label>
                  {books.length === 0 ? (
                    <p className="text-xs text-amber-400">No books found. Create a book first in Book Management.</p>
                  ) : (
                    <select
                      required
                      value={selectedBookId}
                      onChange={(e) => setSelectedBookId(e.target.value)}
                      className="w-full bg-slate-950 border border-white/10 rounded-lg px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 transition-colors text-white"
                    >
                      {books.map((b) => (
                        <option key={b.id} value={b.id}>{b.name}</option>
                      ))}
                    </select>
                  )}
                </div>

                <div className="pt-4 flex gap-3">
                  <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-2.5 border border-white/10 rounded-lg text-xs font-bold uppercase tracking-wider hover:bg-white/5 transition-colors">Cancel</button>
                  <button type="submit" disabled={uploading || !selectedFile || books.length === 0} className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-lg uppercase tracking-wider transition-colors shadow-lg shadow-indigo-950/30 flex items-center justify-center gap-2 disabled:opacity-60">
                    {uploading ? <><Loader2 size={12} className="animate-spin" /> Uploading...</> : "Upload"}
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
