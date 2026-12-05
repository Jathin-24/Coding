import React, { useState } from 'react';
import { Search, Filter } from 'lucide-react';
import { ToolCard } from './ToolCard';
import { tools } from '../data/tools';

export function Registry() {
    const [searchTerm, setSearchTerm] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('All');

    const categories = ['All', 'Languages', 'Editors', 'DevOps', 'Runtimes'];

    const filteredTools = tools.filter(tool => {
        const matchesSearch = tool.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            tool.id.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesCategory = categoryFilter === 'All' || tool.category === categoryFilter;
        return matchesSearch && matchesCategory;
    });

    return (
        <section id="registry" className="py-20 bg-[var(--bg-dark)]">
            <div className="container">
                <div className="flex flex-col md:flex-row justify-between items-end mb-10 gap-6">
                    <div>
                        <h2 className="text-4xl font-bold mb-4">Package Registry</h2>
                        <p className="text-[var(--text-muted)] text-lg">
                            Discover verified installation templates for your stack.
                        </p>
                    </div>

                    <div className="flex flex-col md:flex-row gap-4 w-full md:w-auto">
                        {/* Search */}
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" size={20} />
                            <input
                                type="text"
                                placeholder="Search packages..."
                                className="w-full md:w-80 bg-[var(--bg-card)] border border-[var(--border)] rounded-xl py-3 pl-10 pr-4 text-[var(--text-main)] focus:outline-none focus:border-[var(--primary)] transition-colors"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>

                        {/* Filter */}
                        <div className="flex bg-[var(--bg-card)] border border-[var(--border)] rounded-xl p-1">
                            {categories.map(cat => (
                                <button
                                    key={cat}
                                    onClick={() => setCategoryFilter(cat)}
                                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${categoryFilter === cat
                                            ? 'bg-[var(--primary)] text-white shadow-lg'
                                            : 'text-[var(--text-muted)] hover:text-white'
                                        }`}
                                >
                                    {cat}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredTools.map(tool => (
                        <ToolCard key={tool.id} tool={tool} />
                    ))}
                </div>

                {filteredTools.length === 0 && (
                    <div className="text-center py-20">
                        <div className="inline-block p-4 rounded-full bg-[var(--bg-card)] mb-4">
                            <Filter size={32} className="text-[var(--text-muted)]" />
                        </div>
                        <h3 className="text-xl font-bold mb-2">No tools found</h3>
                        <p className="text-[var(--text-muted)]">
                            Try adjusting your search or category filter.
                        </p>
                    </div>
                )}
            </div>
        </section>
    );
}
