import React from 'react';
import Card from '../components/ui/Card';
import { TrendingUp, TrendingDown, Activity, AlertTriangle, CheckCircle, Target } from 'lucide-react';
import { motion } from 'framer-motion';

const Synthese = () => {
    // Mock data for Executive Summary based on typical analysis results
    // In a real app, this would be computed from the context or redux store of all loaded data
    const kpis = [
        { label: "ROAS Global (Est.)", value: "4.2", trend: "+12%", status: "positive", icon: TrendingUp },
        { label: "CPA Moyen", value: "18.50€", trend: "-5%", status: "positive", icon: Activity },
        { label: "Budget Gaspillé", value: "1,200€", trend: "+8%", status: "negative", icon: TrendingDown },
    ];

    return (
        <div style={{ height: '100%', display: 'flex', flexDirection: 'column', gap: '2rem', overflowY: 'auto' }}>
            <header>
                <h2 style={{ fontSize: '1.875rem', fontWeight: '700', color: 'hsl(var(--text-primary))' }}>Synthèse Direction Marketing</h2>
                <p style={{ color: 'hsl(var(--text-secondary))' }}>
                    Vue d'ensemble stratégique et plan d'action immédiat.
                </p>
            </header>

            {/* KPI Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.5rem' }}>
                {kpis.map((kpi, index) => (
                    <motion.div
                        key={index}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                    >
                        <Card style={{ padding: '2rem' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                                <div style={{ padding: '0.75rem', borderRadius: '12px', backgroundColor: kpi.status === 'positive' ? 'hsl(var(--accent-success) / 0.1)' : 'hsl(var(--accent-danger) / 0.1)', color: kpi.status === 'positive' ? 'hsl(var(--accent-success))' : 'hsl(var(--accent-danger))' }}>
                                    <kpi.icon size={28} />
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: kpi.status === 'positive' ? 'hsl(var(--accent-success))' : 'hsl(var(--accent-danger))', fontWeight: '600', fontSize: '0.875rem' }}>
                                    <span>{kpi.trend}</span>
                                </div>
                            </div>
                            <div>
                                <h3 style={{ fontSize: '2.5rem', fontWeight: '700', color: 'hsl(var(--text-primary))', marginBottom: '0.25rem' }}>{kpi.value}</h3>
                                <p style={{ color: 'hsl(var(--text-secondary))', fontSize: '1rem' }}>{kpi.label}</p>
                            </div>
                        </Card>
                    </motion.div>
                ))}
            </div>

            {/* Recommendations */}
            <div>
                <h3 style={{ fontSize: '1.25rem', fontWeight: '600', color: 'hsl(var(--text-primary))', marginBottom: '1rem' }}>Recommandations Stratégiques</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>

                    <Card style={{ borderLeft: '4px solid hsl(var(--accent-danger))' }}>
                        <div style={{ display: 'flex', gap: '1rem' }}>
                            <div style={{ marginTop: '0.25rem', color: 'hsl(var(--accent-danger))' }}><AlertTriangle size={24} /></div>
                            <div>
                                <h4 style={{ fontSize: '1.125rem', color: 'hsl(var(--text-primary))', fontWeight: '600' }}>Couper les "Gouffres Financiers" (Action Immédiate)</h4>
                                <p style={{ color: 'hsl(var(--text-secondary))', marginTop: '0.5rem' }}>
                                    Nous avons identifié des campagnes dépensant plus de 1000€ sans aucune conversion.
                                    <strong> Impact : </strong> Économie immédiate de ~15% du budget, à réallouer sur les campagnes rentables (ROAS &gt; 4).
                                </p>
                            </div>
                        </div>
                    </Card>

                    <Card style={{ borderLeft: '4px solid hsl(var(--accent-secondary))' }}>
                        <div style={{ display: 'flex', gap: '1rem' }}>
                            <div style={{ marginTop: '0.25rem', color: 'hsl(var(--accent-secondary))' }}><Target size={24} /></div>
                            <div>
                                <h4 style={{ fontSize: '1.125rem', color: 'hsl(var(--text-primary))', fontWeight: '600' }}>Arbitrage SEO/Ads sur la Marque</h4>
                                <p style={{ color: 'hsl(var(--text-secondary))', marginTop: '0.5rem' }}>
                                    Forte cannibalisation détectée sur les mots-clés de marque où le SEO est déjà 1er.
                                    <strong> Action : </strong> Baisser les enchères sur la marque pour récupérer du budget "incrémental" sur des requêtes génériques.
                                </p>
                            </div>
                        </div>
                    </Card>

                    <Card style={{ borderLeft: '4px solid hsl(var(--accent-success))' }}>
                        <div style={{ display: 'flex', gap: '1rem' }}>
                            <div style={{ marginTop: '0.25rem', color: 'hsl(var(--accent-success))' }}><CheckCircle size={24} /></div>
                            <div>
                                <h4 style={{ fontSize: '1.125rem', color: 'hsl(var(--text-primary))', fontWeight: '600' }}>Quick Wins SEO (Position 5-15)</h4>
                                <p style={{ color: 'hsl(var(--text-secondary))', marginTop: '0.5rem' }}>
                                    5 mots-clés à fort volume sont bloqués en page 2.
                                    <strong> Action : </strong> Optimisation sémantique et maillage interne sur ces pages spécifiques pour viser le Top 3 d'ici 30 jours.
                                </p>
                            </div>
                        </div>
                    </Card>

                </div>
            </div>
        </div>
    );
};

export default Synthese;
