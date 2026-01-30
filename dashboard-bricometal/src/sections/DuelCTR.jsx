import React, { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import Card from '../components/ui/Card';
import { loadCSV } from '../utils/dataReader';
import { Loader2 } from 'lucide-react';

const DuelCTR = () => {
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);

    const getTheme = (keyword) => {
        if (!keyword) return 'Autre';
        const k = keyword.toLowerCase();
        if (k.includes('portail')) return 'Portail';
        if (k.includes('roulette') || k.includes('roue')) return 'Roulette';
        if (k.includes('fer forgé') || k.includes('fer forge')) return 'Fer Forgé';
        if (k.includes('charniere') || k.includes('paumelle')) return 'Charnière';
        if (k.includes('serrure') || k.includes('verrou')) return 'Serrurerie';
        if (k.includes('accessoire') || k.includes('embout')) return 'Accessoires';
        if (k.includes('rail') || k.includes('monture')) return 'Rail';
        return 'Autre';
    };

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [adsData, seoData] = await Promise.all([
                    loadCSV('/data/ads/Mots_cles_pour_le_Reseau_de_Recherche(2025.08.03-2026.01.29).csv'),
                    loadCSV('/data/seo/Requetes.csv')
                ]);

                const themes = {};

                // Helper to accumulate
                const accumulate = (list, type) => {
                    list.forEach(row => {
                        const kw = type === 'ads' ? row["Mot clé pour le Réseau de Recherche"] : row["Requête"];
                        if (!kw) return;
                        const theme = getTheme(kw);
                        if (!themes[theme]) themes[theme] = { name: theme, adsClicks: 0, adsImps: 0, seoClicks: 0, seoImps: 0 };

                        const clics = Number(row["Clics"]) || 0;
                        const imps = Number(row["Impressions"]) || 0;

                        if (type === 'ads') {
                            themes[theme].adsClicks += clics;
                            themes[theme].adsImps += imps;
                        } else {
                            themes[theme].seoClicks += clics;
                            themes[theme].seoImps += imps;
                        }
                    });
                };

                accumulate(adsData, 'ads');
                accumulate(seoData, 'seo');

                const chartData = Object.values(themes)
                    .filter(t => t.name !== 'Autre' && (t.adsImps > 0 || t.seoImps > 0))
                    .map(t => ({
                        name: t.name,
                        CTR_Ads: t.adsImps > 0 ? (t.adsClicks / t.adsImps) * 100 : 0,
                        CTR_SEO: t.seoImps > 0 ? (t.seoClicks / t.seoImps) * 100 : 0,
                    }))
                    .sort((a, b) => b.CTR_Ads - a.CTR_Ads);

                setData(chartData);
            } catch (error) {
                console.error("Error loading CTR data", error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    if (loading) return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}><Loader2 className="animate-spin" /></div>;

    return (
        <div style={{ height: '100%', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <header>
                <h2 style={{ fontSize: '1.875rem', fontWeight: '700', color: 'hsl(var(--text-primary))' }}>Duel de CTR : Ads vs SEO</h2>
                <p style={{ color: 'hsl(var(--text-secondary))' }}>
                    Comparaison du taux de clic moyen par thématique produit. Qui gagne ?
                </p>
            </header>

            <Card>
                <ResponsiveContainer width="100%" height={500}>
                    <BarChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border-color))" vertical={false} />
                        <XAxis dataKey="name" stroke="hsl(var(--text-secondary))" />
                        <YAxis stroke="hsl(var(--text-secondary))" unit="%" />
                        <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--bg-secondary))', borderColor: 'hsl(var(--border-color))' }} formatter={(value) => value.toFixed(2) + '%'} />
                        <Legend />
                        <Bar dataKey="CTR_Ads" fill="hsl(var(--accent-primary))" name="CTR Ads" radius={[4, 4, 0, 0]} />
                        <Bar dataKey="CTR_SEO" fill="hsl(var(--accent-secondary))" name="CTR SEO" radius={[4, 4, 0, 0]} />
                    </BarChart>
                </ResponsiveContainer>
            </Card>
        </div>
    );
};

export default DuelCTR;
