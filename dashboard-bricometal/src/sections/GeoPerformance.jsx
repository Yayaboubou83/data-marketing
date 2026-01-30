import React, { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LabelList } from 'recharts';
import Card from '../components/ui/Card';
import { loadCSV } from '../utils/dataReader';
import { Loader2 } from 'lucide-react';

const GeoPerformance = () => {
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const rawData = await loadCSV('/data/seo/Pays.csv');

                const processed = rawData.map(row => {
                    let clics = Number(row['Clics']);
                    let ctr = row['CTR']; // "2,07%"
                    if (typeof ctr === 'string') {
                        ctr = ctr.replace('%', '').trim();
                    }
                    return {
                        country: row['Pays'],
                        clics: clics || 0,
                        ctr: ctr || "0"
                    };
                })
                    .sort((a, b) => b.clics - a.clics)
                    .slice(0, 15); // Top 15

                setData(processed);
            } catch (error) {
                console.error("Error loading Geo data", error);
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
                <h2 style={{ fontSize: '1.875rem', fontWeight: '700', color: 'hsl(var(--text-primary))' }}>Géo-Performance</h2>
                <p style={{ color: 'hsl(var(--text-secondary))' }}>
                    Top Pays par clics. La France est-elle saturée ?
                </p>
            </header>

            <Card>
                <ResponsiveContainer width="100%" height={500}>
                    <BarChart layout="vertical" data={data} margin={{ top: 20, right: 50, left: 100, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border-color))" horizontal={true} vertical={false} />
                        <XAxis type="number" stroke="hsl(var(--text-secondary))" />
                        <YAxis type="category" dataKey="country" stroke="hsl(var(--text-secondary))" width={100} />
                        <Tooltip
                            cursor={{ fill: 'hsl(var(--bg-tertiary))' }}
                            contentStyle={{ backgroundColor: 'hsl(var(--bg-secondary))', border: '1px solid hsl(var(--border-color))' }}
                        />
                        <Bar dataKey="clics" name="Clics" fill="hsl(var(--accent-secondary))" radius={[0, 4, 4, 0]}>
                            <LabelList dataKey="ctr" position="right" formatter={(val) => `${val}%`} fill="hsl(var(--text-secondary))" />
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </Card>
        </div>
    );
};

export default GeoPerformance;
