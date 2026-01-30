import React, { useEffect, useState } from 'react';
import { ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceArea } from 'recharts';
import Card from '../components/ui/Card';
import { loadCSV } from '../utils/dataReader';
import { Loader2 } from 'lucide-react';

const OpportunitesCTR = () => {
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const rawData = await loadCSV('/data/seo/Requetes.csv');

                const processed = rawData.map(row => {
                    let ctr = row['CTR'];
                    if (typeof ctr === 'string') {
                        // "5,43 %" -> 5.43
                        ctr = parseFloat(ctr.replace('%', '').replace(',', '.').trim());
                    }

                    return {
                        query: row['Requête'],
                        impressions: Number(row['Impressions']) || 0,
                        ctr: ctr || 0
                    };
                }).filter(d => d.impressions > 100); // Filter low volume noise

                setData(processed);
            } catch (error) {
                console.error("Error loading CTR opportunities", error);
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
                <h2 style={{ fontSize: '1.875rem', fontWeight: '700', color: 'hsl(var(--text-primary))' }}>Opportunités de "Click-Through"</h2>
                <p style={{ color: 'hsl(var(--text-secondary))' }}>
                    Zone d'optimisation (En bas à droite) : Beaucoup d'impressions mais peu de clics. Améliorez vos titres et descriptions !
                </p>
            </header>

            <Card>
                <ResponsiveContainer width="100%" height={500}>
                    <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 10 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border-color))" />
                        <XAxis type="number" dataKey="impressions" name="Impressions" stroke="hsl(var(--text-secondary))" />
                        <YAxis type="number" dataKey="ctr" name="CTR" unit="%" stroke="hsl(var(--text-secondary))" />
                        <Tooltip cursor={{ strokeDasharray: '3 3' }} contentStyle={{ backgroundColor: 'hsl(var(--bg-secondary))', borderColor: 'hsl(var(--border-color))', color: 'hsl(var(--text-primary))' }} />

                        {/* Highlight Zone: High Impressions (e.g. > Avg), Low CTR (e.g. < Avg) */}
                        {/* Hard to know avg without calc, just conceptual visual */}

                        <Scatter name="Requêtes" data={data} fill="hsl(var(--accent-primary))" fillOpacity={0.6} />
                    </ScatterChart>
                </ResponsiveContainer>
            </Card>
        </div>
    );
};

export default OpportunitesCTR;
