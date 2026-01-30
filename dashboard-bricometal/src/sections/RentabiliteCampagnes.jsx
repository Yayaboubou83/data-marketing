import React, { useEffect, useState } from 'react';
import { ScatterChart, Scatter, XAxis, YAxis, ZAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine, Label } from 'recharts';
import Card from '../components/ui/Card';
import { loadCSV, formatCurrency } from '../utils/dataReader';
import { Loader2 } from 'lucide-react';

const RentabiliteCampagnes = () => {
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const rawData = await loadCSV('/data/ads/Campagnes(2025.08.03-2026.01.29).csv');

                const processed = rawData.map(row => {
                    // Need to handle different possible column names or positions
                    // Looking for Cost and Conversions
                    let cost = row['Coût'];
                    if (typeof cost === 'string') {
                        cost = parseFloat(cost.replace(/[^\d,.-]/g, '').replace(',', '.'));
                    }

                    let conv = row['Conversions'];
                    if (!conv) conv = row['Conv.']; // sometimes abbreviated
                    if (typeof conv === 'string') {
                        conv = parseFloat(conv.replace(',', '.'));
                    }

                    let clics = row['Clics'];
                    if (typeof clics === 'string') {
                        clics = parseFloat(clics.replace(/\s/g, ''));
                    }

                    return {
                        name: row['Nom de la campagne'] || 'Campagne',
                        cost: cost || 0,
                        conversions: conv || 0,
                        clics: clics || 10
                    };
                }).filter(d => d.cost > 0);

                setData(processed);
            } catch (error) {
                console.error("Error loading Rentabilite data", error);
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
                <h2 style={{ fontSize: '1.875rem', fontWeight: '700', color: 'hsl(var(--text-primary))' }}>Analyse de Rentabilité Campagnes</h2>
                <p style={{ color: 'hsl(var(--text-secondary))' }}>
                    Coût vs Conversions. Les campagnes sous la diagonale coûtent cher pour peu de résultats.
                </p>
            </header>

            <Card>
                <ResponsiveContainer width="100%" height={500}>
                    <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 10 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border-color))" />
                        <XAxis type="number" dataKey="cost" name="Coût" stroke="hsl(var(--text-secondary))" tickFormatter={(val) => `${val}€`} label={{ value: 'Coût Investi', position: 'bottom', fill: 'hsl(var(--text-secondary))' }} />
                        <YAxis type="number" dataKey="conversions" name="Conversions" stroke="hsl(var(--text-secondary))" label={{ value: 'Conversions', angle: -90, position: 'insideLeft', fill: 'hsl(var(--text-secondary))' }} />
                        <ZAxis type="number" dataKey="clics" range={[60, 400]} name="Clics" />
                        <Tooltip
                            cursor={{ strokeDasharray: '3 3' }}
                            contentStyle={{ backgroundColor: 'hsl(var(--bg-secondary))', borderColor: 'hsl(var(--border-color))', color: 'hsl(var(--text-primary))' }}
                            formatter={(value, name) => [name === 'Coût' ? formatCurrency(value) : value, name]}
                        />
                        {/* Conceptual Diagonal Line for CPA Target (e.g. 50€ CPA) -> y = x / 50 */}
                        {/* Hard to draw dynamic diagonal without fixed domain, but ReferenceLine is horizontal/vertical */}
                        <Scatter name="Campagnes" data={data} fill="hsl(var(--accent-primary))" />
                    </ScatterChart>
                </ResponsiveContainer>
            </Card>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1.5rem' }}>
                <Card title="Interprétation">
                    <p style={{ color: 'hsl(var(--text-secondary))' }}>
                        Plus un point est haut et à gauche, meilleur est le ROI (Beaucoup de conversions pour peu de coût).
                        Les points bas et à droite (Gros budget, 0 conversions) sont les campagnes à arrêter ou revoir.
                    </p>
                </Card>
            </div>
        </div>
    );
};

export default RentabiliteCampagnes;
