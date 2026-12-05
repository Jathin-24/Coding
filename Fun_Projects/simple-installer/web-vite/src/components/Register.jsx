import React, { useState } from 'react';
import { Lock, Shield, ArrowRight, AlertCircle, Mail, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function Register({ onRegisterSuccess, onSwitchToLogin }) {
    const [email, setEmail] = useState('');
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { register } = useAuth();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (password !== confirmPassword) {
            setError('Passwords do not match');
            return;
        }

        if (password.length < 6) {
            setError('Password must be at least 6 characters');
            return;
        }

        setLoading(true);
        const result = await register(email, username, password);

        if (result.success) {
            onRegisterSuccess();
        } else {
            setError(result.error);
        }
        setLoading(false);
    };

    return (
        <div className="min-h-[60vh] flex items-center justify-center px-4">
            <div className="w-full max-w-md animate-fade-in">
                <div className="glass-effect rounded-2xl p-8 border border-[var(--border)] shadow-2xl relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[var(--primary)] to-purple-500" />

                    <div className="text-center mb-8 relative z-10">
                        <div className="w-16 h-16 bg-[var(--bg-dark)] rounded-2xl flex items-center justify-center mx-auto mb-4 border border-[var(--border)]">
                            <Shield size={32} className="text-[var(--primary)]" />
                        </div>
                        <h2 className="text-2xl font-bold mb-2">Create Account</h2>
                        <p className="text-[var(--text-muted)] text-sm">
                            Join SetupX to submit and share tools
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
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full bg-[var(--bg-dark)] border border-[var(--border)] rounded-xl px-4 py-3 focus:outline-none focus:border-[var(--primary)] transition-all"
                                placeholder="you@example.com"
                                required
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-[var(--text-muted)] flex items-center gap-2">
                                <User size={14} /> Username
                            </label>
                            <input
                                type="text"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                className="w-full bg-[var(--bg-dark)] border border-[var(--border)] rounded-xl px-4 py-3 focus:outline-none focus:border-[var(--primary)] transition-all"
                                placeholder="johndoe"
                                required
                                minLength={3}
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-[var(--text-muted)] flex items-center gap-2">
                                <Lock size={14} /> Password
                            </label>
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full bg-[var(--bg-dark)] border border-[var(--border)] rounded-xl px-4 py-3 focus:outline-none focus:border-[var(--primary)] transition-all"
                                placeholder="••••••••"
                                required
                                minLength={6}
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-[var(--text-muted)] flex items-center gap-2">
                                <Lock size={14} /> Confirm Password
                            </label>
                            <input
                                type="password"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                className="w-full bg-[var(--bg-dark)] border border-[var(--border)] rounded-xl px-4 py-3 focus:outline-none focus:border-[var(--primary)] transition-all"
                                placeholder="••••••••"
                                required
                            />
                        </div>

                        {error && (
                            <div className="flex items-center gap-2 text-red-500 text-sm animate-shake p-3 bg-red-500/10 rounded-lg border border-red-500/20">
                                <AlertCircle size={16} /> {error}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-3 rounded-xl bg-gradient-to-r from-[var(--primary)] to-purple-600 text-white font-semibold hover:shadow-lg hover:shadow-[var(--primary)]/25 transition-all flex items-center justify-center gap-2 group disabled:opacity-50"
                        >
                            {loading ? 'Creating account...' : 'Create Account'} <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                        </button>
                    </form>

                    <div className="mt-6 text-center">
                        <button
                            onClick={onSwitchToLogin}
                            className="text-sm text-[var(--text-muted)] hover:text-[var(--primary)] transition-colors"
                        >
                            Already have an account? <span className="font-semibold">Sign In</span>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
