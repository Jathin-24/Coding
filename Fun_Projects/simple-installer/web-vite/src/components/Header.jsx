import React from 'react';
import { Package, Shield, UserPlus, LogOut, Plus } from 'lucide-react';

export function Header({ onNavigate, isAuthenticated, user, onLogout }) {
    return (
        <header className="sticky top-0 z-50 glass-effect border-b border-[var(--border)]">
            <div className="container flex justify-between items-center py-4">
                <div
                    className="flex items-center gap-2 cursor-pointer"
                    onClick={() => onNavigate('home')}
                >
                    <Package size={28} className="text-[var(--primary)]" />
                    <span className="text-xl font-black">SetupX</span>
                </div>

                <nav className="flex items-center gap-6">
                    <a href="#registry" className="text-[var(--text-muted)] hover:text-white transition-colors">
                        Registry
                    </a>

                    {isAuthenticated ? (
                        <>
                            {user?.role === 'admin' && (
                                <button
                                    onClick={() => onNavigate('admin')}
                                    className="text-[var(--text-muted)] hover:text-white transition-colors flex items-center gap-2"
                                >
                                    <Shield size={18} /> Admin
                                </button>
                            )}

                            <button
                                onClick={() => onNavigate('submit')}
                                className="btn btn-primary text-sm px-4 py-2"
                            >
                                <Plus size={16} /> Submit Tool
                            </button>

                            <button
                                onClick={onLogout}
                                className="text-[var(--text-muted)] hover:text-white transition-colors flex items-center gap-2"
                            >
                                <LogOut size={18} /> Logout
                            </button>
                        </>
                    ) : (
                        <>
                            <button
                                onClick={() => onNavigate('register')}
                                className="text-[var(--text-muted)] hover:text-white transition-colors flex items-center gap-2"
                            >
                                <UserPlus size={18} /> Register
                            </button>

                            <button
                                onClick={() => onNavigate('login')}
                                className="btn btn-primary text-sm px-4 py-2"
                            >
                                Login
                            </button>
                        </>
                    )}
                </nav>
            </div>
        </header>
    );
}
