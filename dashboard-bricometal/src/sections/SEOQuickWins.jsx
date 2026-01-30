import React, { useEffect, useState } from 'react';
import { ScatterChart, Scatter, XAxis, YAxis, ZAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import Card from '../components/ui/Card';
import { loadCSV } from '../utils/dataReader';
import { Loader2 } from 'lucide-react';

const SEOQuickWins = () => {
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const rawData = await loadCSV('/data/seo/Requetes.csv');

                const processed = rawData.map(row => {
                    let pos = Number(row['Position']);
                    let vol = Number(row['Impressions']);
                    let clics = Number(row['Clics']);

                    return {
                        query: row['Requête'],
                        position: pos || 0,
                        volume: vol || 0,
                        visibility: clics || 0 // Using clics as proxy for 'Visibilité actuelle'
                    };
                }).filter(d => d.position >= 5 && d.position <= 15 && d.volume > 100);

                setData(processed);
            } catch (error) {
                console.error("Error loading SEO Quick Wins", error);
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
                <h2 style={{ fontSize: '1.875rem', fontWeight: '700', color: 'hsl(var(--text-primary))' }}>SEO Quick Wins</h2>
                <p style={{ color: 'hsl(var(--text-secondary))' }}>
                    Mots-clés en "2ème page" (Position 5-15) avec fort potentiel de trafic. Une petite optimisation pour passer en page 1 !
                </p>
            </header>

            <Card>
                <ResponsiveContainer width="100%" height={500}>
                    <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 10 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border-color))" />
                        <XAxis type="number" dataKey="position" name="Position" domain={[5, 15]} reversed stroke="hsl(var(--text-secondary))" label={{ value: 'Position (Inversé)', position: 'bottom', fill: 'hsl(var(--text-secondary))' }} />
                        <YAxis type="number" dataKey="volume" name="Volume (Impressions)" stroke="hsl(var(--text-secondary))" />
                        <ZAxis type="number" dataKey="visibility" range={[50, 500]} name="Clics Actuels" />
                        <Tooltip cursor={{ strokeDasharray: '3 3' }} contentStyle={{ backgroundColor: 'hsl(var(--bg-secondary))', borderColor: 'hsl(var(--border-color))', color: 'hsl(var(--text-primary))' }} />
                        <Scatter name="Opportunités" data={data} fill="hsl(var(--accent-secondary))" />
                    </ScatterChart>
                </ResponsiveContainer>
            </Card>
        </div>
    );
};

export default SEOQuickWins;
