import React, { useEffect, useState } from 'react';
import { ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LabelList } from 'recharts';
import Card from '../components/ui/Card';
import { loadCSV } from '../utils/dataReader';
import { Loader2 } from 'lucide-react';

const Cannibalisation = () => {
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [adsData, seoData] = await Promise.all([
                    loadCSV('/data/ads/Mots_cles_pour_le_Reseau_de_Recherche(2025.08.03-2026.01.29).csv'),
                    loadCSV('/data/seo/Requetes.csv')
                ]);

                // Key: Normalized keyword
                const merged = {};

                // Process Ads
                adsData.forEach(row => {
                    const kw = row["Mot clé pour le Réseau de Recherche"];
                    if (kw) {
                        const norm = kw.toLowerCase().trim();
                        if (!merged[norm]) merged[norm] = { keyword: kw, adsClicks: 0, seoClicks: 0 };
                        merged[norm].adsClicks += Number(row["Clics"]) || 0;
                    }
                });

                // Process SEO
                seoData.forEach(row => {
                    const kw = row["Requête"]; // "Requetes" file usually has "Requête" or "Top queries"
                    if (kw) {
                        const norm = kw.toLowerCase().trim();
                        if (merged[norm]) {
                            merged[norm].seoClicks += Number(row["Clics"]) || 0;
                        } else {
                            // Only care about overlap for cannibalization? 
                            // Chart needs overlap OR just comparison. 
                            // Prompt says: "Identifie les mots-clés présents dans les deux fichiers"
                            // So we only keep intersection or show all? 
                            // "pour voir si on paie pour des clics déjà acquis gratuitement" -> Intersection is most interesting.
                            merged[norm] = { keyword: kw, adsClicks: 0, seoClicks: Number(row["Clics"]) || 0 };
                        }
                    }
                });

                // Filter: Keep only those with BOTH > 0 for strict cannibalization view, or at least exist in both files?
                // Let's keep those that exist in both files (i.e., keys present in Ads AND SEO maps - wait I did single map).
                // I want keywords where adsClicks > 0 AND seoClicks > 0 ideally.

                let chartData = Object.values(merged).filter(d => d.adsClicks > 0 && d.seoClicks > 0);

                // Limit to top 50 or 100 to avoid clutter if too many?
                chartData = chartData.sort((a, b) => (b.adsClicks + b.seoClicks) - (a.adsClicks + a.seoClicks)).slice(0, 100);

                setData(chartData);
            } catch (error) {
                console.error("Error loading cannibalization data", error);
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
                <h2 style={{ fontSize: '1.875rem', fontWeight: '700', color: 'hsl(var(--text-primary))' }}>Cannibalisation SEO vs Ads</h2>
                <p style={{ color: 'hsl(var(--text-secondary))' }}>
                    Analyse des mots-clés payants (Ads) qui génèrent déjà du trafic organique (SEO).
                </p>
            </header>

            <Card>
                <ResponsiveContainer width="100%" height={500}>
                    <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 10 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border-color))" />
                        <XAxis type="number" dataKey="adsClicks" name="Clics Ads" stroke="hsl(var(--text-secondary))" label={{ value: 'Clics Ads', position: 'bottom', fill: 'hsl(var(--text-secondary))' }} />
                        <YAxis type="number" dataKey="seoClicks" name="Clics SEO" stroke="hsl(var(--text-secondary))" label={{ value: 'Clics SEO', angle: -90, position: 'insideLeft', fill: 'hsl(var(--text-secondary))' }} />
                        <Tooltip cursor={{ strokeDasharray: '3 3' }} contentStyle={{ backgroundColor: 'hsl(var(--bg-secondary))', borderColor: 'hsl(var(--border-color))', color: 'hsl(var(--text-primary))' }} />
                        <Scatter name="Mots-clés" data={data} fill="hsl(var(--accent-primary))">

                        </Scatter>
                    </ScatterChart>
                </ResponsiveContainer>
            </Card>

            <Card title="Analyse">
                <p style={{ color: 'hsl(var(--text-secondary))' }}>
                    Les points en haut à droite représentent les mots-clés performants sur les deux canaux.
                    Si un mot-clé génère beaucoup de clics SEO (haut sur l'axe Y) mais que vous payez aussi pour beaucoup de clics Ads (loin sur l'axe X),
                    il y a potentiellement cannibalisation. Vous pourriez réduire le budget Ads sur ces termes.
                </p>
            </Card>
        </div>
    );
};

export default Cannibalisation;
