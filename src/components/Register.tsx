import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { User, Mail, Lock, Globe, Wallet, Key, Loader2, CheckCircle2, ChevronRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { api } from "../services/api";

export default function Register() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [formData, setFormData] = useState({
    f_name: "",
    l_name: "",
    username: "",
    password: "",
    email: "",
    country: "",
    role: "Buyer",
    walletId: "",
    privateKey: "",
  });

  const roles = ["Author", "Publisher", "Buyer"];

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await api.post("/user/register", formData);
      setSuccess(true);
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Registration failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-full p-8 lg:p-12">
      <div className="w-full max-w-2xl">
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="glass-panel p-8 rounded-2xl shadow-2xl relative overflow-hidden"
        >
          <header className="mb-10 relative z-10">
            <h2 className="text-2xl font-bold tracking-tight">Join the BULLPEN</h2>
            <p className="text-slate-400 text-sm mt-1 font-medium">Initialize your blockchain identity and contract wallet.</p>
          </header>

          <AnimatePresence mode="wait">
            {success ? (
              <motion.div
                key="success"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center py-16"
              >
                <div className="w-20 h-20 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto mb-6 border border-emerald-500/20">
                  <CheckCircle2 className="w-10 h-10 text-emerald-500" />
                </div>
                <h3 className="text-2xl font-bold mb-2">Block Committed</h3>
                <p className="text-slate-400 mb-8 max-w-sm mx-auto">Your identity has been verified and added to the BULLPEN protocol.</p>
                <button
                  onClick={() => navigate("/login")}
                  className="px-8 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded shadow-lg shadow-indigo-900/40 transition-all"
                >
                  Go to Login
                </button>
              </motion.div>
            ) : (
              <motion.form key="form" onSubmit={handleSubmit} className="grid grid-cols-2 gap-x-6 gap-y-4 relative z-10">
                <div className="space-y-1.5 text-left">
                  <label className="dense-label">First Name</label>
                  <input
                    required
                    name="f_name"
                    placeholder="e.g. Isaac"
                    className="tech-input w-full"
                    onChange={handleChange}
                  />
                </div>
                <div className="space-y-1.5 text-left">
                  <label className="dense-label">Last Name</label>
                  <input
                    required
                    name="l_name"
                    placeholder="e.g. Asimov"
                    className="tech-input w-full"
                    onChange={handleChange}
                  />
                </div>
                
                <div className="space-y-1.5 text-left col-span-2 sm:col-span-1">
                  <label className="dense-label">Username</label>
                  <input
                    required
                    name="username"
                    placeholder="unique_handle"
                    className="tech-input w-full"
                    onChange={handleChange}
                  />
                </div>

                <div className="space-y-1.5 text-left col-span-2 sm:col-span-1">
                  <label className="dense-label">Password</label>
                  <input
                    required
                    type="password"
                    name="password"
                    placeholder="••••••••"
                    className="tech-input w-full"
                    onChange={handleChange}
                  />
                </div>

                <div className="space-y-1.5 text-left col-span-2">
                  <label className="dense-label">Email Address</label>
                  <input
                    required
                    type="email"
                    name="email"
                    placeholder="author@domain.com"
                    className="tech-input w-full"
                    onChange={handleChange}
                  />
                </div>

                <div className="space-y-1.5 text-left">
                  <label className="dense-label">Country</label>
                  <input
                    required
                    name="country"
                    placeholder="Sri Lanka"
                    className="tech-input w-full"
                    onChange={handleChange}
                  />
                </div>

                <div className="col-span-2 space-y-2 py-4">
                  <label className="dense-label">Ecosystem Role</label>
                  <div className="grid grid-cols-3 gap-3">
                    {roles.map(role => (
                      <label 
                        key={role}
                        className={`flex-1 border p-3 rounded flex items-center gap-3 cursor-pointer transition-all ${
                          formData.role === role 
                          ? 'border-indigo-600/50 bg-indigo-600/10 ring-1 ring-indigo-500/50' 
                          : 'border-slate-800 bg-slate-950/50 hover:border-slate-700'
                        }`}
                      >
                        <input
                          type="radio"
                          name="role"
                          value={role}
                          className="hidden"
                          onChange={handleChange}
                          checked={formData.role === role}
                        />
                        <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                          formData.role === role ? 'border-indigo-500' : 'border-slate-600'
                        }`}>
                          {formData.role === role && <div className="w-2 h-2 rounded-full bg-indigo-500" />}
                        </div>
                        <span className="text-xs font-bold uppercase tracking-wider">{role}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5 text-left">
                  <label className="dense-label">Public Wallet ID</label>
                  <input
                    required
                    name="walletId"
                    placeholder="0x..."
                    className="tech-input w-full font-mono text-[11px] text-indigo-300"
                    onChange={handleChange}
                  />
                </div>

                <div className="space-y-1.5 text-left">
                  <label className="dense-label">Private Access Key</label>
                  <input
                    required
                    type="password"
                    name="privateKey"
                    placeholder="SHA-256 Key"
                    className="tech-input w-full font-mono text-[11px]"
                    onChange={handleChange}
                  />
                </div>

                <div className="col-span-2 mt-6">
                  <motion.button
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                    disabled={loading}
                    type="submit"
                    className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded shadow-xl shadow-indigo-900/40 flex items-center justify-center gap-3 transition-all disabled:opacity-50"
                  >
                    {loading ? (
                      <>
                        <Loader2 size={18} className="animate-spin text-indigo-200" />
                        <span className="uppercase tracking-widest text-xs">Transmitting...</span>
                      </>
                    ) : (
                      <>
                        <span className="uppercase tracking-widest text-xs">Execute Registration (POST /register)</span>
                        <ChevronRight size={16} />
                      </>
                    )}
                  </motion.button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>
          
          {/* Subtle logo bg icon */}
          <div className="absolute -bottom-8 -left-8 opacity-5 rotate-12 -z-0">
            <BookMarked size={160} />
          </div>
        </motion.div>
      </div>
    </div>
  );
}

import { BookMarked } from "lucide-react";
