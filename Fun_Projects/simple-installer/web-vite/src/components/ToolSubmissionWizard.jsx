import React, { useState } from 'react';
import { ArrowRight, ArrowLeft, Check, Package, Code, FileText, AlertCircle } from 'lucide-react';
import { toolsAPI } from '../services/api';

export function ToolSubmissionWizard({ onSuccess, onCancel }) {
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    // Form data
    const [formData, setFormData] = useState({
        tool_id: '',
        name: '',
        description: '',
        icon: '📦',
        category: 'Languages',
        version: '',
        binary: '',
        win32Command: '',
        darwinCommand: '',
        linuxCommand: ''
    });

    const categories = ['Languages', 'Editors', 'DevOps', 'Runtimes', 'Tools', 'Databases'];

    const handleSubmit = async () => {
        setLoading(true);
        setError('');

        const toolData = {
            tool_id: formData.tool_id,
            name: formData.name,
            description: formData.description,
            icon: formData.icon,
            category: formData.category,
            binary: formData.binary || formData.tool_id,
            versions: [{
                version: formData.version || 'latest',
                commands: {
                    win32: formData.win32Command,
                    darwin: formData.darwinCommand,
                    linux: formData.linuxCommand
                }
            }]
        };

        try {
            await toolsAPI.submit(toolData);
            onSuccess();
        } catch (err) {
            setError(err.response?.data?.error || 'Submission failed');
        }
        setLoading(false);
    };

    const renderStep = () => {
        switch (step) {
            case 1:
                return (
                    <div className="space-y-4">
                        <div className="flex items-center gap-3 mb-6">
                            <Package className="text-[var(--primary)]" size={24} />
                            <h3 className="text-xl font-bold">Basic Information</h3>
                        </div>

                        <div>
                            <label className="text-sm font-medium text-[var(--text-muted)] block mb-2">Tool ID (lowercase, no spaces)</label>
                            <div className="relative">
                                <input
                                    type="text"
                                    value={formData.tool_id}
                                    onChange={(e) => {
                                        setFormData({ ...formData, tool_id: e.target.value.toLowerCase().replace(/\s/g, '-') });
                                        setError(''); // Clear error on change
                                    }}
                                    onBlur={async (e) => {
                                        const id = e.target.value;
                                        if (id.length > 2) {
                                            try {
                                                const { available, reason } = await toolsAPI.checkAvailability(id);
                                                if (!available) {
                                                    setError(`ID '${id}' is taken: ${reason}`);
                                                }
                                            } catch (err) {
                                                console.error('Check failed', err);
                                            }
                                        }
                                    }}
                                    className={`w-full bg-[var(--bg-dark)] border ${error ? 'border-red-500' : 'border-[var(--border)]'} rounded-xl px-4 py-3`}
                                    placeholder="python"
                                    required
                                />
                                {error && <div className="absolute right-3 top-3 text-red-500"><AlertCircle size={20} /></div>}
                            </div>
                            {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
                        </div>

                        <div>
                            <label className="text-sm font-medium text-[var(--text-muted)] block mb-2">Name</label>
                            <input
                                type="text"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                className="w-full bg-[var(--bg-dark)] border border-[var(--border)] rounded-xl px-4 py-3"
                                placeholder="Python"
                                required
                            />
                        </div>

                        <div>
                            <label className="text-sm font-medium text-[var(--text-muted)] block mb-2">Description</label>
                            <textarea
                                value={formData.description}
                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                className="w-full bg-[var(--bg-dark)] border border-[var(--border)] rounded-xl px-4 py-3 h-24"
                                placeholder="A powerful programming language..."
                                required
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="text-sm font-medium text-[var(--text-muted)] block mb-2">Icon (emoji)</label>
                                <input
                                    type="text"
                                    value={formData.icon}
                                    onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
                                    className="w-full bg-[var(--bg-dark)] border border-[var(--border)] rounded-xl px-4 py-3 text-center text-2xl"
                                    maxLength={2}
                                />
                            </div>

                            <div>
                                <label className="text-sm font-medium text-[var(--text-muted)] block mb-2">Category</label>
                                <select
                                    value={formData.category}
                                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                    className="w-full bg-[var(--bg-dark)] border border-[var(--border)] rounded-xl px-4 py-3"
                                >
                                    {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                                </select>
                            </div>
                        </div>
                    </div>
                );

            case 2:
                return (
                    <div className="space-y-4">
                        <div className="flex items-center gap-3 mb-6">
                            <Code className="text-[var(--primary)]" size={24} />
                            <h3 className="text-xl font-bold">Installation Commands</h3>
                        </div>

                        <div>
                            <label className="text-sm font-medium text-[var(--text-muted)] block mb-2">Version (Optional)</label>
                            <input
                                type="text"
                                value={formData.version}
                                onChange={(e) => setFormData({ ...formData, version: e.target.value })}
                                className="w-full bg-[var(--bg-dark)] border border-[var(--border)] rounded-xl px-4 py-3"
                                placeholder="latest"
                            />
                        </div>

                        <div>
                            <label className="text-sm font-medium text-[var(--text-muted)] block mb-2">Check Command (Binary Name)</label>
                            <input
                                type="text"
                                value={formData.binary}
                                onChange={(e) => setFormData({ ...formData, binary: e.target.value })}
                                className="w-full bg-[var(--bg-dark)] border border-[var(--border)] rounded-xl px-4 py-3 font-mono text-sm"
                                placeholder={`e.g., '${formData.tool_id || 'python'}' (leave empty if same as ID)`}
                            />
                            <p className="text-xs text-[var(--text-muted)] mt-1">Found via "where {formData.binary || formData.tool_id || 'tool'}"</p>
                        </div>

                        <div>
                            <label className="text-sm font-medium text-[var(--text-muted)] block mb-2">🪟 Windows Command</label>
                            <input
                                type="text"
                                value={formData.win32Command}
                                onChange={(e) => setFormData({ ...formData, win32Command: e.target.value })}
                                className="w-full bg-[var(--bg-dark)] border border-[var(--border)] rounded-xl px-4 py-3 font-mono text-sm"
                                placeholder="winget install Python.Python.3.11 --silent"
                                required
                            />
                        </div>

                        <div>
                            <label className="text-sm font-medium text-[var(--text-muted)] block mb-2">🍎 macOS Command</label>
                            <input
                                type="text"
                                value={formData.darwinCommand}
                                onChange={(e) => setFormData({ ...formData, darwinCommand: e.target.value })}
                                className="w-full bg-[var(--bg-dark)] border border-[var(--border)] rounded-xl px-4 py-3 font-mono text-sm"
                                placeholder="brew install python@3.11"
                                required
                            />
                        </div>

                        <div>
                            <label className="text-sm font-medium text-[var(--text-muted)] block mb-2">🐧 Linux Command</label>
                            <input
                                type="text"
                                value={formData.linuxCommand}
                                onChange={(e) => setFormData({ ...formData, linuxCommand: e.target.value })}
                                className="w-full bg-[var(--bg-dark)] border border-[var(--border)] rounded-xl px-4 py-3 font-mono text-sm"
                                placeholder="sudo apt install python3.11"
                                required
                            />
                        </div>
                    </div>
                );

            case 3:
                return (
                    <div className="space-y-4">
                        <div className="flex items-center gap-3 mb-6">
                            <FileText className="text-[var(--primary)]" size={24} />
                            <h3 className="text-xl font-bold">Review & Submit</h3>
                        </div>

                        <div className="glass-effect p-6 rounded-xl space-y-4">
                            <div className="flex items-center gap-4">
                                <div className="text-4xl">{formData.icon}</div>
                                <div>
                                    <h4 className="text-lg font-bold">{formData.name}</h4>
                                    <p className="text-sm text-[var(--text-muted)]">{formData.category} • v{formData.version}</p>
                                </div>
                            </div>

                            <p className="text-[var(--text-muted)]">{formData.description}</p>

                            <div className="border-t border-[var(--border)] pt-4 space-y-2">
                                <div className="text-xs text-[var(--text-muted)] font-mono">
                                    <div className="font-bold mb-1">setupx get {formData.tool_id}</div>
                                    <div>🪟 {formData.win32Command}</div>
                                    <div>🍎 {formData.darwinCommand}</div>
                                    <div>🐧 {formData.linuxCommand}</div>
                                </div>
                            </div>
                        </div>

                        {error && (
                            <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-500 text-sm">
                                {error}
                            </div>
                        )}
                    </div>
                );
        }
    };

    return (
        <div className="max-w-2xl mx-auto p-6">
            <div className="glass-effect rounded-2xl p-8 border border-[var(--border)]">
                {/* Progress */}
                <div className="flex justify-between mb-8">
                    {[1, 2, 3].map(s => (
                        <div key={s} className="flex items-center">
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${step >= s ? 'bg-[var(--primary)] text-white' : 'bg-[var(--bg-dark)] text-[var(--text-muted)]'}`}>
                                {step > s ? <Check size={20} /> : s}
                            </div>
                            {s < 3 && <div className={`w-20 h-1 ${step > s ? 'bg-[var(--primary)]' : 'bg-[var(--border)]'}`} />}
                        </div>
                    ))}
                </div>

                {renderStep()}

                {/* Navigation */}
                <div className="flex justify-between mt-8">
                    <button
                        onClick={() => step === 1 ? onCancel() : setStep(step - 1)}
                        className="btn btn-outline"
                    >
                        <ArrowLeft size={18} /> {step === 1 ? 'Cancel' : 'Back'}
                    </button>

                    {step < 3 ? (
                        <button
                            onClick={() => setStep(step + 1)}
                            className="btn btn-primary"
                        >
                            Next <ArrowRight size={18} />
                        </button>
                    ) : (
                        <button
                            onClick={handleSubmit}
                            disabled={loading}
                            className="btn btn-primary disabled:opacity-50"
                        >
                            {loading ? 'Submitting...' : 'Submit for Review'} <Check size={18} />
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}
