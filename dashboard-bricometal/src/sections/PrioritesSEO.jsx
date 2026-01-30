import React, { useEffect, useState } from 'react';
import Card from '../components/ui/Card';
import { loadCSV } from '../utils/dataReader';
import { Loader2 } from 'lucide-react';

const PrioritesSEO = () => {
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const rawData = await loadCSV('/data/seo/Requetes.csv');

                const processed = rawData.map(row => {
                    const pos = Number(row['Position']);
                    const vol = Number(row['Impressions']);

                    let action = "Surveiller";
                    let priority = 1; // Lower is better

                    if (pos < 3) {
                        action = "🥇 Maintenir (Top 3)";
                        priority = 4;
                    } else if (pos >= 3 && pos <= 10) {
                        action = "🚀 Pousser Top 3 (Optimiser CTAs)";
                        priority = 1; // High priority leverage
                    } else if (pos > 10 && pos <= 20) {
                        action = "📝 Optimiser Contenu (Page 2 -> 1)";
                        priority = 2;
                    } else if (pos > 20) {
                        action = "🛠️ Créer/Refondre Page";
                        priority = 3;
                    }

                    return {
                        keyword: row['Requête'],
                        position: pos,
                        volume: vol,
                        ctr: row['CTR'],
                        action: action,
                        priorityScore: (vol * 0.1) / (pos + 1) // Heuristic
                    };
                })
                    .sort((a, b) => b.priorityScore - a.priorityScore)
                    .slice(0, 5);

                setData(processed);
            } catch (error) {
                console.error("Error loading SEO Priorities", error);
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
                <h2 style={{ fontSize: '1.875rem', fontWeight: '700', color: 'hsl(var(--text-primary))' }}>Top 5 Priorités SEO</h2>
                <p style={{ color: 'hsl(var(--text-secondary))' }}>
                    Actions concrètes basées sur l'écart de performance. Où investir vos efforts ?
                </p>
            </header>

            <Card>
                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', color: 'hsl(var(--text-primary))' }}>
                        <thead>
                            <tr style={{ borderBottom: '1px solid hsl(var(--border-color))' }}>
                                <th style={{ textAlign: 'left', padding: '1rem', color: 'hsl(var(--text-secondary))' }}>Mot-clé</th>
                                <th style={{ textAlign: 'left', padding: '1rem', color: 'hsl(var(--text-secondary))' }}>Pos.</th>
                                <th style={{ textAlign: 'left', padding: '1rem', color: 'hsl(var(--text-secondary))' }}>Volume</th>
                                <th style={{ textAlign: 'left', padding: '1rem', color: 'hsl(var(--text-secondary))' }}>Action Recommandée</th>
                            </tr>
                        </thead>
                        <tbody>
                            {data.map((row, index) => (
                                <tr key={index} style={{ borderBottom: '1px solid hsl(var(--border-color))' }}>
                                    <td style={{ padding: '1rem', fontWeight: 500 }}>{row.keyword}</td>
                                    <td style={{ padding: '1rem' }}>{row.position.toFixed(1)}</td>
                                    <td style={{ padding: '1rem' }}>{row.volume}</td>
                                    <td style={{ padding: '1rem' }}>
                                        <span style={{
                                            padding: '0.25rem 0.75rem',
                                            borderRadius: '999px',
                                            backgroundColor: 'hsl(var(--bg-tertiary))',
                                            fontSize: '0.875rem',
                                            whiteSpace: 'nowrap'
                                        }}>
                                            {row.action}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </Card>
        </div>
    );
};

export default PrioritesSEO;
