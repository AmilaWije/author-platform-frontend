import React, { useState } from "react";
import { motion } from "motion/react";
import { Link, useNavigate } from "react-router-dom";
import { User, Lock, ChevronRight, Key, Loader2, AlertCircle } from "lucide-react";
import { api } from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await api.post<{ success: boolean; token: string; user: { id: number; f_name: string; l_name: string; username: string; role: string } }>(
        "/user/login",
        { username, password }
      );
      login(res.token, res.user);
      navigate("/dashboard");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-full p-8 lg:p-12">
      <div className="w-full max-w-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="glass-panel p-8 rounded-2xl shadow-2xl relative overflow-hidden"
        >
          <header className="mb-10 text-center relative z-10">
            <div className="w-12 h-12 bg-indigo-600/10 rounded-full flex items-center justify-center mx-auto mb-4 border border-indigo-500/20">
              <Key className="text-indigo-500" size={24} />
            </div>
            <h2 className="text-2xl font-bold tracking-tight">Access Protocol</h2>
            <p className="text-slate-400 text-sm mt-1 font-medium">Verify your blockchain identity.</p>
          </header>

          {error && (
            <div className="flex items-center gap-2 mb-6 p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-xs">
              <AlertCircle size={14} />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6 relative z-10">
            <div className="space-y-1.5">
              <label className="dense-label">Username</label>
              <div className="relative">
                <User className="absolute left-3 top-3.5 text-slate-500 w-4 h-4" />
                <input
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="your_username"
                  className="tech-input w-full pl-10"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="dense-label">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-3.5 text-slate-500 w-4 h-4" />
                <input
                  required
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••••••"
                  className="tech-input w-full pl-10 font-mono"
                />
              </div>
            </div>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={loading}
              className="w-full py-4 bg-white text-slate-950 font-bold rounded flex items-center justify-center gap-2 transition-all mt-8 shadow-xl disabled:opacity-60"
            >
              {loading ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <>
                  <span className="uppercase tracking-widest text-xs">Verify Credentials</span>
                  <ChevronRight size={16} />
                </>
              )}
            </motion.button>
          </form>

          <div className="mt-10 pt-8 border-t border-white/5 text-center relative z-10">
            <p className="text-sm text-slate-500">
              New node operator?{" "}
              <Link to="/register" className="text-indigo-400 hover:text-indigo-300 font-bold transition-colors">
                Initialize Account
              </Link>
            </p>
          </div>

          <div className="absolute -top-12 -right-12 w-32 h-32 bg-indigo-600/5 blur-3xl pointer-events-none"></div>
        </motion.div>
      </div>
    </div>
  );
}
