import React from "react";
import { Link } from "react-router-dom";
import { BookMarked, Wallet, BookMarked as LoginIcon } from "lucide-react";
import { motion } from "motion/react";

export default function Navbar() {
  return (
    <nav className="h-16 flex items-center justify-between px-8 bg-slate-900/50 backdrop-blur-md border-b border-white/5 shrink-0">
      <div className="flex items-center gap-6">
        <Link to="/" className="flex items-center gap-2">
          <BookMarked className="text-indigo-500" size={24} />
          <span className="text-lg font-bold tracking-tighter uppercase">BULLPEN</span>
        </Link>
      </div>

      <div className="hidden lg:flex items-center gap-6">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
          <span className="text-[10px] font-mono uppercase tracking-widest text-slate-400">Node Online</span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <Link to="/login" className="px-5 py-2 text-sm font-medium bg-white/5 border border-white/10 rounded hover:bg-white/10 transition-all">
          Login
        </Link>
        <Link to="/register">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="px-5 py-2 text-sm font-medium bg-indigo-600 rounded shadow-lg shadow-indigo-900/40 hover:bg-indigo-500 transition-all font-bold"
          >
            Register
          </motion.button>
        </Link>
      </div>
    </nav>
  );
}
