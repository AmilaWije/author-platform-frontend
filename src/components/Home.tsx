import React from "react";
import { motion } from "motion/react";
import { Link } from "react-router-dom";
import { BookOpen, ShieldCheck, Zap, ArrowRight, Terminal } from "lucide-react";

export default function Home() {
  return (
    <div className="relative p-8 lg:p-16 h-full flex items-center justify-center">
      <div className="max-w-4xl w-full">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 mb-8">
            <Terminal size={14} className="text-indigo-400" />
            <span className="text-[10px] uppercase tracking-[0.2em] font-bold text-indigo-400">Node initialized</span>
          </div>
          
          <h1 className="text-5xl lg:text-7xl font-black tracking-tighter mb-6 bg-gradient-to-b from-white to-slate-500 bg-clip-text text-transparent uppercase">
            BULLPEN PROTOCOL
          </h1>
          
          <p className="text-lg text-slate-400 max-w-xl mx-auto mb-12 leading-relaxed font-medium">
            The next generation of contract management for the literary world. 
            Secure smart-signed agreements with automated royalty distribution.
          </p>

          <div className="flex justify-center">
            <Link to="/register">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="px-8 py-4 bg-indigo-600 text-white font-bold rounded shadow-2xl shadow-indigo-500/40 hover:bg-indigo-500 flex items-center gap-3 transition-all uppercase tracking-widest text-xs"
              >
                Join the BULLPEN
                <ArrowRight size={18} />
              </motion.button>
            </Link>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-24">
          <StatBox 
            label="Active Contracts"
            value="14,842"
            trend="+156"
          />
          <StatBox 
            label="Today Total Transactions"
            value="4,902,112"
            trend="Stable"
          />
        </div>
      </div>
    </div>
  );
}

function StatBox({ label, value, trend }: { label: string, value: string, trend: string }) {
  return (
    <div className="glass-panel p-6 rounded-xl relative overflow-hidden group">
      <div className="absolute top-0 right-0 p-2 opacity-5">
        <Activity size={40} className="text-white" />
      </div>
      <p className="dense-label mb-2">{label}</p>
      <div className="flex items-baseline justify-between">
        <h3 className="text-2xl font-bold tracking-tight">{value}</h3>
        <span className={`text-[10px] font-mono font-bold ${trend.startsWith('+') ? 'text-emerald-400' : 'text-slate-500'}`}>
          {trend}
        </span>
      </div>
    </div>
  );
}

import { Activity } from "lucide-react";
