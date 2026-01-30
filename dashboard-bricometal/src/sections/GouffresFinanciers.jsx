import React, { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import Card from '../components/ui/Card';
import { loadCSV, formatCurrency } from '../utils/dataReader';
import { Loader2 } from 'lucide-react';

const GouffresFinanciers = () => {
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const rawData = await loadCSV('/data/ads/Mots_cles_pour_le_Reseau_de_Recherche(2025.08.03-2026.01.29).csv');

                const processed = rawData.map(row => {
                    let cost = row['Coût'];
                    if (typeof cost === 'string') {
                        // Remove currency symbol, spaces, switch comma to dot
                        cost = parseFloat(cost.replace(/[^\d,.-]/g, '').replace(',', '.'));
                    }

                    let conversions = row['Conversions'];
                    if (typeof conversions === 'string') {
                        conversions = parseFloat(conversions.replace(',', '.'));
                    }

                    return {
                        keyword: row['Mot clé pour le Réseau de Recherche'],
                        cost: cost || 0,
                        conversions: conversions || 0
                    };
                });

                // Filter: High cost, 0 conversions
                const gouffres = processed
                    .filter(d => d.conversions === 0 && d.cost > 0)
                    .sort((a, b) => b.cost - a.cost)
                    .slice(0, 10);

                setData(gouffres);
            } catch (error) {
                console.error("Error loading financial data", error);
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
                <h2 style={{ fontSize: '1.875rem', fontWeight: '700', color: 'hsl(var(--text-primary))' }}>Top 10 des "Gouffres" financiers</h2>
                <p style={{ color: 'hsl(var(--text-secondary))' }}>
                    Mots-clés qui coûtent cher mais ne rapportent rien (0 conversion). À couper d'urgence !
                </p>
            </header>

            <Card>
                <ResponsiveContainer width="100%" height={500}>
                    <BarChart layout="vertical" data={data} margin={{ top: 20, right: 30, left: 100, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border-color))" horizontal={true} vertical={false} />
                        <XAxis type="number" stroke="hsl(var(--text-secondary))" tickFormatter={(val) => `${val}€`} />
                        <YAxis type="category" dataKey="keyword" stroke="hsl(var(--text-secondary))" width={150} />
                        <Tooltip
                            cursor={{ fill: 'hsl(var(--bg-tertiary))' }}
                            contentStyle={{ backgroundColor: 'hsl(var(--bg-secondary))', border: '1px solid hsl(var(--border-color))' }}
                            formatter={(value) => formatCurrency(value)}
                        />
                        <Bar dataKey="cost" name="Coût" radius={[0, 4, 4, 0]}>
                            {data.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill="hsl(var(--accent-danger))" />
                            ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </Card>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1.5rem' }}>
                <Card title="Action requise">
                    <p style={{ color: 'hsl(var(--text-secondary))' }}>
                        Ces {data.length} mots-clés ont consommé du budget sans générer aucune vente.
                        Pausez-les ou ajoutez-les en exclusion pour économiser immédiatement.
                    </p>
                </Card>
            </div>
        </div>
    );
};

export default GouffresFinanciers;
