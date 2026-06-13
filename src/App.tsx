/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Home from "./components/Home";
import Register from "./components/Register";
import Login from "./components/Login";
import Dashboard from "./components/Dashboard";

export default function App() {
  return (
    <Router>
      <div className="flex flex-col h-screen bg-slate-950 text-slate-200 overflow-hidden selection:bg-indigo-500/30">
        <Routes>
          <Route path="/" element={<><Navbar /><div className="flex-1 overflow-y-auto relative"><Home /><div className="absolute -bottom-24 -right-24 w-96 h-96 bg-indigo-600/10 blur-[120px] pointer-events-none"></div></div></>} />
          <Route path="/register" element={<><Navbar /><div className="flex-1 overflow-y-auto relative"><Register /><div className="absolute -bottom-24 -right-24 w-96 h-96 bg-indigo-600/10 blur-[120px] pointer-events-none"></div></div></>} />
          <Route path="/login" element={<><Navbar /><div className="flex-1 overflow-y-auto relative"><Login /><div className="absolute -bottom-24 -right-24 w-96 h-96 bg-indigo-600/10 blur-[120px] pointer-events-none"></div></div></>} />
          <Route path="/dashboard" element={<Dashboard />} />
        </Routes>
      </div>
    </Router>
  );
}


