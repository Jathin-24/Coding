import React, { useState } from 'react';
import { Lock, Shield, ArrowRight, AlertCircle, Mail, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function Login({ onLoginSuccess, onSwitchToRegister }) {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        const result = await login(email, password);

        if (result.success) {
            onLoginSuccess();
        } else {
            setError(result.error);
            setPassword('');
        }
        setLoading(false);
    };

    return (
        <div className="min-h-[60vh] flex items-center justify-center px-4">
            <div className="w-full max-w-md animate-fade-in">
                <div className="glass-effect rounded-2xl p-8 border border-[var(--border)] shadow-2xl relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[var(--primary)] to-purple-500" />
                    <div className="absolute -top-10 -right-10 w-32 h-32 bg-[var(--primary)]/10 rounded-full blur-2xl" />

                    <div className="text-center mb-8 relative z-10">
                        <div className="w-16 h-16 bg-[var(--bg-dark)] rounded-2xl flex items-center justify-center mx-auto mb-4 border border-[var(--border)] shadow-inner">
                            <Shield size={32} className="text-[var(--primary)]" />
                        </div>
                        <h2 className="text-2xl font-bold mb-2">Welcome Back</h2>
                        <p className="text-[var(--text-muted)] text-sm">
                            Sign in to submit tools and manage your account
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-[var(--text-muted)] flex items-center gap-2">
                                <Mail size={14} /> Email
                            </label>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => {
                                    setEmail(e.target.value);
                                    setError('');
                                }}
                                className={`w-full bg-[var(--bg-dark)] border ${error ? 'border-red-500' : 'border-[var(--border)]'} rounded-xl px-4 py-3 focus:outline-none focus:border-[var(--primary)] transition-all`}
                                placeholder="you@example.com"
                                required
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-[var(--text-muted)] flex items-center gap-2">
                                <Lock size={14} /> Password
                            </label>
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => {
                                    setPassword(e.target.value);
                                    setError('');
                                }}
                                className={`w-full bg-[var(--bg-dark)] border ${error ? 'border-red-500' : 'border-[var(--border)]'} rounded-xl px-4 py-3 focus:outline-none focus:border-[var(--primary)] transition-all`}
                                placeholder="••••••••"
                                required
                            />
                            {error && (
                                <div className="flex items-center gap-2 text-red-500 text-xs animate-shake">
                                    <AlertCircle size={12} /> {error}
                                </div>
                            )}
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-3 rounded-xl bg-gradient-to-r from-[var(--primary)] to-purple-600 text-white font-semibold hover:shadow-lg hover:shadow-[var(--primary)]/25 transition-all flex items-center justify-center gap-2 group disabled:opacity-50"
                        >
                            {loading ? 'Signing in...' : 'Sign In'} <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                        </button>
                    </form>

                    <div className="mt-6 text-center">
                        <button
                            onClick={onSwitchToRegister}
                            className="text-sm text-[var(--text-muted)] hover:text-[var(--primary)] transition-colors"
                        >
                            Don't have an account? <span className="font-semibold">Register</span>
                        </button>
                    </div>

                    <p className="text-center mt-6 text-xs text-[var(--text-muted)]">
                        Secured by SetupX Guard™
                    </p>
                </div>
            </div>
        </div>
    );
}
