import React, { useState, useEffect } from 'react';
import { Shield, Check, X, Clock, Package, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { adminAPI } from '../services/api';

export function AdminDashboard({ onLogout }) {
    const [pendingTools, setPendingTools] = useState([]);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(null);
    const { user } = useAuth();

    useEffect(() => {
        fetchPendingTools();
    }, []);

    const fetchPendingTools = async () => {
        try {
            const data = await adminAPI.getPendingTools();
            setPendingTools(data);
        } catch (error) {
            console.error('Failed to fetch pending tools:', error);
        }
        setLoading(false);
    };

    const handleApprove = async (id) => {
        setActionLoading(id);
        try {
            await adminAPI.approveTool(id);
            setPendingTools(pendingTools.filter(t => t.id !== id));
        } catch (error) {
            alert('Failed to approve tool');
        }
        setActionLoading(null);
    };

    const handleReject = async (id) => {
        const reason = prompt('Reason for rejection:');
        if (!reason) return;

        setActionLoading(id);
        try {
            await adminAPI.rejectTool(id, reason);
            setPendingTools(pendingTools.filter(t => t.id !== id));
        } catch (error) {
            alert('Failed to reject tool');
        }
        setActionLoading(null);
    };

    return (
        <div className="min-h-screen bg-[var(--bg-dark)] py-10">
            <div className="container">
                {/* Header */}
                <div className="flex justify-between items-center mb-8">
                    <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-xl bg-[var(--primary)]/20 flex items-center justify-center">
                            <Shield className="text-[var(--primary)]" size={24} />
                        </div>
                        <div>
                            <h1 className="text-3xl font-bold">Admin Dashboard</h1>
                            <p className="text-[var(--text-muted)]">Welcome, {user?.username}</p>
                        </div>
                    </div>
                    <button onClick={onLogout} className="btn btn-outline">
                        <LogOut size={18} /> Logout
                    </button>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    <div className="glass-effect p-6 rounded-xl">
                        <div className="flex items-center gap-3 mb-2">
                            <Clock className="text-yellow-500" size={20} />
                            <span className="text-[var(--text-muted)] text-sm">Pending</span>
                        </div>
                        <div className="text-3xl font-bold">{pendingTools.length}</div>
                    </div>
                    <div className="glass-effect p-6 rounded-xl">
                        <div className="flex items-center gap-3 mb-2">
                            <Check className="text-green-500" size={20} />
                            <span className="text-[var(--text-muted)] text-sm">Approved Today</span>
                        </div>
                        <div className="text-3xl font-bold">-</div>
                    </div>
                    <div className="glass-effect p-6 rounded-xl">
                        <div className="flex items-center gap-3 mb-2">
                            <Package className="text-blue-500" size={20} />
                            <span className="text-[var(--text-muted)] text-sm">Total Tools</span>
                        </div>
                        <div className="text-3xl font-bold">-</div>
                    </div>
                </div>

                {/* Pending Submissions */}
                <div className="glass-effect rounded-xl p-6">
                    <h2 className="text-xl font-bold mb-6">Pending Submissions</h2>

                    {loading ? (
                        <div className="text-center py-10 text-[var(--text-muted)]">Loading...</div>
                    ) : pendingTools.length === 0 ? (
                        <div className="text-center py-10">
                            <Check size={48} className="mx-auto text-green-500 mb-4" />
                            <p className="text-[var(--text-muted)]">No pending submissions</p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {pendingTools.map((tool) => (
                                <div key={tool.id} className="bg-[var(--bg-dark)] rounded-xl p-6 border border-[var(--border)]">
                                    <div className="flex justify-between items-start mb-4">
                                        <div className="flex items-center gap-4">
                                            <div className="text-4xl">{tool.icon}</div>
                                            <div>
                                                <h3 className="text-lg font-bold">{tool.name}</h3>
                                                <p className="text-sm text-[var(--text-muted)]">
                                                    {tool.category} • Submitted by {tool.submitted_by_username}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => handleApprove(tool.id)}
                                                disabled={actionLoading === tool.id}
                                                className="px-4 py-2 bg-green-600 hover:bg-green-700 rounded-lg flex items-center gap-2 disabled:opacity-50"
                                            >
                                                <Check size={16} /> Approve
                                            </button>
                                            <button
                                                onClick={() => handleReject(tool.id)}
                                                disabled={actionLoading === tool.id}
                                                className="px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg flex items-center gap-2 disabled:opacity-50"
                                            >
                                                <X size={16} /> Reject
                                            </button>
                                        </div>
                                    </div>

                                    <p className="text-[var(--text-muted)] mb-4">{tool.description}</p>

                                    <div className="bg-[var(--bg-card)] rounded-lg p-4 font-mono text-xs space-y-1">
                                        <div className="text-[var(--primary)] font-bold">setupx get {tool.tool_id}</div>
                                        {tool.versions && tool.versions[0] && (
                                            <>
                                                <div>🪟 {tool.versions[0].commands?.win32}</div>
                                                <div>🍎 {tool.versions[0].commands?.darwin}</div>
                                                <div>🐧 {tool.versions[0].commands?.linux}</div>
                                            </>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
