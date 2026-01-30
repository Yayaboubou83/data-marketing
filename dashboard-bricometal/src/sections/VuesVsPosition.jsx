import React, { useEffect, useState } from 'react';
import { ScatterChart, Scatter, XAxis, YAxis, ZAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import Card from '../components/ui/Card';
import { loadCSV } from '../utils/dataReader';
import { Loader2 } from 'lucide-react';

const VuesVsPosition = () => {
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [kpiData, seoData] = await Promise.all([
                    loadCSV('/data/analytics/Pages_et_ecrans_Chemin_de_la_page_et_classe_de_lecran%20(1).csv', { comments: "#" }),
                    loadCSV('/data/seo/Pages.csv')
                ]);

                // Normalize SEO data: Map path to position
                const seoMap = {};
                seoData.forEach(row => {
                    // SEO pages usually full URL: https://bricometal.shop/some-page/
                    // Analytics: /some-page/
                    // Need to extract path from SEO URL
                    let url = row['Page'];
                    if (url) {
                        try {
                            const path = new URL(url).pathname;
                            // Remove trailing slash for matching if needed, or keep standard
                            const normPath = path.endsWith('/') && path.length > 1 ? path.slice(0, -1) : path;

                            if (!seoMap[normPath]) {
                                seoMap[normPath] = {
                                    position: Number(row['Position']) || 100,
                                    impressions: Number(row['Impressions']) || 0
                                };
                            }
                        } catch {
                            // if relative path
                            if (url.startsWith('/')) {
                                const normPath = url.endsWith('/') && url.length > 1 ? url.slice(0, -1) : url;
                                seoMap[normPath] = {
                                    position: Number(row['Position']) || 100,
                                    impressions: Number(row['Impressions']) || 0
                                };
                            }
                        }
                    }
                });

                // Map Analytics Data
                const chartData = [];
                kpiData.forEach(row => {
                    let path = row['Chemin de la page et classe de l\'écran'];
                    if (path) {
                        // formatting
                        const normPath = path.endsWith('/') && path.length > 1 ? path.slice(0, -1) : path;

                        if (seoMap[normPath]) {
                            const vues = Number(row['Vues']);
                            if (vues > 0) {
                                chartData.push({
                                    path: normPath,
                                    vues: vues,
                                    position: seoMap[normPath].position,
                                    impressions: seoMap[normPath].impressions
                                });
                            }
                        }
                    }
                });

                setData(chartData);
            } catch (error) {
                console.error("Error loading vues vs position data", error);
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
                <h2 style={{ fontSize: '1.875rem', fontWeight: '700', color: 'hsl(var(--text-primary))' }}>Corrélation Vues vs Position</h2>
                <p style={{ color: 'hsl(var(--text-secondary))' }}>
                    Les pages les plus vues sont-elles les mieux positionnées ? (Taille du point = Impressions SEO)
                </p>
            </header>

            <Card>
                <ResponsiveContainer width="100%" height={500}>
                    <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 10 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border-color))" />
                        <XAxis type="number" dataKey="vues" name="Vues (Analytics)" stroke="hsl(var(--text-secondary))" />
                        <YAxis type="number" dataKey="position" name="Position Moyenne" reversed stroke="hsl(var(--text-secondary))" />
                        <ZAxis type="number" dataKey="impressions" range={[50, 400]} name="Impressions" />
                        <Tooltip cursor={{ strokeDasharray: '3 3' }} contentStyle={{ backgroundColor: 'hsl(var(--bg-secondary))', borderColor: 'hsl(var(--border-color))', color: 'hsl(var(--text-primary))' }} />
                        <Scatter name="Pages" data={data} fill="hsl(var(--accent-secondary))" />
                    </ScatterChart>
                </ResponsiveContainer>
            </Card>
        </div>
    );
};

export default VuesVsPosition;
