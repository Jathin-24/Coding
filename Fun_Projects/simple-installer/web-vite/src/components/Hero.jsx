import React, { useState, useEffect } from 'react';
import { Copy, Check, ChevronRight } from 'lucide-react';

export function Hero() {
    const [copied, setCopied] = useState(false);
    const command = "npm install -g setupx-cli";

    const handleCopy = () => {
        navigator.clipboard.writeText(command);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <section className="relative py-20 overflow-hidden">
            {/* Background Glow */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[500px] bg-indigo-600/20 blur-[120px] rounded-full -z-10" />

            <div className="container text-center relative z-10">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-effect border border-indigo-500/30 text-indigo-300 mb-8 animate-fade-in">
                    <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500"></span>
                    </span>
                    <span className="text-sm font-medium">v0.1.0 Beta is live</span>
                </div>

                <h1 className="text-5xl md:text-7xl font-black mb-6 tracking-tight bg-gradient-to-b from-white to-gray-400 bg-clip-text text-transparent hero-title animate-fade-in" style={{ animationDelay: '0.1s' }}>
                    Install Everything.<br />
                    Configure Nothing.
                </h1>

                <p className="text-xl text-[var(--text-muted)] max-w-2xl mx-auto mb-10 animate-fade-in" style={{ animationDelay: '0.2s' }}>
                    The universal CLI that sets up your development environment in one command.
                    Open Source, community-driven, and verified for security.
                </p>

                <div className="flex flex-col md:flex-row items-center justify-center gap-4 mb-16 animate-fade-in" style={{ animationDelay: '0.3s' }}>
                    <button className="btn btn-primary text-lg px-8 py-3">
                        Get Started <ChevronRight size={20} />
                    </button>

                    <div className="flex items-center gap-3 bg-[var(--bg-card)] border border-[var(--border)] rounded-xl px-4 py-3 cursor-pointer group hover:border-[var(--primary)] transition-colors" onClick={handleCopy}>
                        <span className="text-[var(--primary)] font-mono">$</span>
                        <span className="font-mono text-gray-300">{command}</span>
                        <div className="w-px h-6 bg-[var(--border)] mx-2" />
                        {copied ? <Check size={18} className="text-[var(--success)]" /> : <Copy size={18} className="text-[var(--text-muted)] group-hover:text-white transition-colors" />}
                    </div>
                </div>

                {/* Mock Terminal */}
                <div className="max-w-3xl mx-auto glass-effect rounded-xl border border-[var(--border)] p-1 overflow-hidden shadow-2xl animate-fade-in" style={{ animationDelay: '0.4s' }}>
                    <div className="bg-[#0f172a] rounded-lg p-6 text-left font-mono">
                        <div className="flex gap-2 mb-4">
                            <div className="w-3 h-3 rounded-full bg-red-500" />
                            <div className="w-3 h-3 rounded-full bg-yellow-500" />
                            <div className="w-3 h-3 rounded-full bg-green-500" />
                        </div>

                        <div className="space-y-2 text-sm md:text-base">
                            <div className="flex items-center gap-2">
                                <span className="text-pink-400">➜</span>
                                <span className="text-blue-400">~</span>
                                <span className="text-gray-300">setupx get python</span>
                            </div>

                            <div className="text-indigo-400 mt-2">🚀 SetupX is preparing to install: Python</div>

                            <div className="flex items-center gap-2 text-gray-400">
                                <span>? Which version?</span>
                                <span className="text-yellow-400">3.11.0 (Recommended)</span>
                            </div>

                            <div className="text-gray-500 mt-2">📋 Action Plan:</div>
                            <div className="text-gray-500 pl-4">- Run: winget install Python.Python.3.11 --silent</div>

                            <div className="text-[var(--success)] mt-4">✅ Python has been successfully set up!</div>

                            <div className="flex items-center gap-2 mt-4">
                                <span className="text-pink-400">➜</span>
                                <span className="text-blue-400">~</span>
                                <span className="inline-block w-2.5 h-5 bg-gray-500 animate-pulse align-middle" />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
