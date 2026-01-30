import React from 'react';
import {
    Users, GitCompare, BarChart2, Eye, TrendingUp, DollarSign,
    MousePointerClick, Zap, Percent, Map, Scissors, ListOrdered,
    Calendar, ShoppingCart, FileText, LayoutDashboard
} from 'lucide-react';
import { motion } from 'framer-motion';

const NAV_ITEMS = [
    { id: 'audience', icon: Users, label: "Profil Audience Ads" },
    { id: 'cannibalisation', icon: GitCompare, label: "Cannibalisation SEO/Ads" },
    { id: 'duel_ctr', icon: BarChart2, label: "Duel de CTR" },
    { id: 'vues_position', icon: Eye, label: "Vues vs Position" },
    { id: 'depenses_ventes', icon: TrendingUp, label: "Dépenses vs Ventes" },
    { id: 'gouffres', icon: DollarSign, label: "Gouffres Financiers" },
    { id: 'ctr_opportunities', icon: MousePointerClick, label: "Opportunités CTR" },
    { id: 'seo_quick_wins', icon: Zap, label: "SEO Quick Wins" },
    { id: 'rentabilite', icon: Percent, label: "Rentabilité Campagnes" },
    { id: 'geo_perf', icon: Map, label: "Géo-Performance" },
    { id: 'coupe_budget', icon: Scissors, label: "Coupe Budgétaire (-20%)" },
    { id: 'priorites_seo', icon: ListOrdered, label: "Top 5 Priorités SEO" },
    { id: 'saisonnalite', icon: Calendar, label: "Saisonnalité Croisée" },
    { id: 'achats', icon: ShoppingCart, label: "Comportement Achat" },
    { id: 'synthese', icon: FileText, label: "Synthèse Direction" },
];

const Sidebar = ({ activeTab, onTabChange }) => {
    return (
        <aside style={{
            width: '280px',
            height: '100%',
            backgroundColor: 'hsl(var(--bg-secondary))',
            borderRight: '1px solid hsl(var(--border-color))',
            display: 'flex',
            flexDirection: 'column',
            padding: '1.5rem 1rem'
        }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '2rem', paddingLeft: '0.5rem' }}>
                <div style={{ padding: '0.5rem', borderRadius: '8px', backgroundColor: 'hsl(var(--accent-primary))', color: 'white' }}>
                    <LayoutDashboard size={24} />
                </div>
                <div>
                    <h1 style={{ fontSize: '1.25rem', fontWeight: '700', color: 'hsl(var(--text-primary))', lineHeight: 1.2 }}>Antigravity</h1>
                    <p style={{ fontSize: '0.75rem', color: 'hsl(var(--text-secondary))' }}>Bricometal Analytics</p>
                </div>
            </div>

            <nav style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                {NAV_ITEMS.map((item) => {
                    const isActive = activeTab === item.id;
                    const Icon = item.icon;

                    return (
                        <button
                            key={item.id}
                            onClick={() => onTabChange(item.id)}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.75rem',
                                width: '100%',
                                padding: '0.75rem 1rem',
                                borderRadius: '8px',
                                backgroundColor: isActive ? 'hsl(var(--accent-primary) / 0.15)' : 'transparent',
                                color: isActive ? 'hsl(var(--accent-primary))' : 'hsl(var(--text-secondary))',
                                fontSize: '0.875rem',
                                fontWeight: isActive ? 600 : 500,
                                textAlign: 'left',
                                transition: 'all 0.2s',
                                position: 'relative',
                                overflow: 'hidden'
                            }}
                        >
                            <Icon size={18} />
                            <span>{item.label}</span>
                            {isActive && (
                                <motion.div
                                    layoutId="activeIndicator"
                                    style={{
                                        position: 'absolute',
                                        left: 0,
                                        top: 0,
                                        bottom: 0,
                                        width: '3px',
                                        backgroundColor: 'hsl(var(--accent-primary))',
                                    }}
                                />
                            )}
                        </button>
                    );
                })}
            </nav>

            <div style={{ marginTop: 'auto', paddingTop: '1rem', borderTop: '1px solid hsl(var(--border-color))' }}>
                <p style={{ fontSize: '0.75rem', color: 'hsl(var(--text-secondary))', textAlign: 'center' }}>
                    By Antigravity Agent
                </p>
            </div>
        </aside>
    );
};

export default Sidebar;
