import React, { useState } from 'react';
import { Copy, Check, ShieldCheck, ShieldAlert } from 'lucide-react';

export function ToolCard({ tool }) {
    const [copied, setCopied] = useState(false);

    // Default to verified command (win32 for demo)
    const command = `setupx get ${tool.id}`;

    const handleCopy = () => {
        navigator.clipboard.writeText(command);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="glass-effect rounded-xl p-6 hover:border-[var(--primary)] transition-all duration-300 group hover:-translate-y-1">
            <div className="flex justify-between items-start mb-4">
                <div className="w-12 h-12 rounded-lg bg-[var(--bg-dark)] border border-[var(--border)] flex items-center justify-center text-3xl shadow-lg group-hover:shadow-[var(--primary)]/20 transition-shadow">
                    {tool.icon}
                </div>
                {tool.verified ? (
                    <div className="flex items-center gap-1 px-2 py-1 rounded-md bg-[var(--success)]/10 border border-[var(--success)]/20 text-[var(--success)] text-xs font-semibold">
                        <ShieldCheck size={14} /> Verified
                    </div>
                ) : (
                    <div className="flex items-center gap-1 px-2 py-1 rounded-md bg-[var(--warning)]/10 border border-[var(--warning)]/20 text-[var(--warning)] text-xs font-semibold">
                        <ShieldAlert size={14} /> Community
                    </div>
                )}
            </div>

            <h3 className="text-xl font-bold mb-1">{tool.name}</h3>
            <p className="text-sm text-[var(--text-muted)] line-clamp-2 mb-4 h-10">
                {tool.description}
            </p>

            <div className="flex items-center justify-between mt-auto">
                <div className="text-xs text-[var(--text-muted)] font-mono">
                    v{tool.version}
                </div>

                <button
                    onClick={handleCopy}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[var(--bg-dark)] border border-[var(--border)] hover:bg-[var(--primary)] hover:border-[var(--primary)] hover:text-white text-[var(--text-muted)] transition-all text-sm font-medium"
                >
                    {copied ? (
                        <>
                            <Check size={14} /> Copied
                        </>
                    ) : (
                        <>
                            <Copy size={14} /> {command}
                        </>
                    )}
                </button>
            </div>
        </div>
    );
}
