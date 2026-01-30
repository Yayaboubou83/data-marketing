import React, { useEffect, useState } from 'react';
import { Treemap, Tooltip, ResponsiveContainer } from 'recharts';
import Card from '../components/ui/Card';
import { loadCSV, formatCurrency } from '../utils/dataReader';
import { Loader2 } from 'lucide-react';

const CustomContent = (props) => {
    const { x, y, width, height, index, name, value, roi } = props;
    // Color logic: Low ROI -> Red, High ROI -> Green
    // ROI threshold: < 0.5 (Red), 0.5 - 2 (Orange), > 2 (Green)

    let fill = '#ef4444'; // Red (Danger)
    if (roi > 3) fill = '#22c55e'; // Green
    else if (roi > 1) fill = '#eab308'; // Yellow/Orange
    else if (roi > 0) fill = '#f97316'; // Orange

    return (
        <g>
            <rect
                x={x}
                y={y}
                width={width}
                height={height}
                style={{
                    fill: fill,
                    stroke: '#fff',
                    strokeWidth: 2 / (props.depth + 1e-10),
                    strokeOpacity: 1 / (props.depth + 1e-10),
                }}
            />
            {width > 50 && height > 30 && (
                <text x={x + width / 2} y={y + height / 2} textAnchor="middle" fill="#fff" fontSize={12} style={{ pointerEvents: 'none' }}>
                    {name.length > 10 ? name.substring(0, 10) + '...' : name}
                </text>
            )}
        </g>
    );
};

const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
        const data = payload[0].payload;
        return (
            <div style={{ backgroundColor: 'hsl(var(--bg-secondary))', padding: '10px', border: '1px solid hsl(var(--border-color))', borderRadius: '4px' }}>
                <p style={{ color: 'hsl(var(--text-primary))', fontWeight: 'bold' }}>{data.name}</p>
                <p style={{ color: 'hsl(var(--text-secondary))' }}>Coût: {formatCurrency(data.value)}</p>
                <p style={{ color: 'hsl(var(--text-secondary))' }}>ROI (Conv/k€): {data.roi.toFixed(2)}</p>
                <p style={{ color: 'hsl(var(--text-secondary))' }}>Conversions: {data.conversions}</p>
            </div>
        );
    }
    return null;
};

const CoupeBudgetaire = () => {
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const rawData = await loadCSV('/data/ads/Campagnes(2025.08.03-2026.01.29).csv');

                const processed = rawData.map(row => {
                    let cost = row['Coût'];
                    if (typeof cost === 'string') {
                        cost = parseFloat(cost.replace(/[^\d,.-]/g, '').replace(',', '.'));
                    }

                    let conv = row['Conversions'];
                    if (!conv) conv = row['Conv.'];
                    if (typeof conv === 'string') {
                        conv = parseFloat(conv.replace(',', '.'));
                    }

                    // ROI Metric: Conversions per 1000€ spent (just internal score for coloring)
                    const roi = cost > 0 ? (conv / cost) * 1000 : 0;

                    return {
                        name: row['Nom de la campagne'] || 'Campagne',
                        value: cost || 0, // Size by cost
                        conversions: conv || 0,
                        roi: roi
                    };
                }).filter(d => d.value > 0);

                setData(processed);
            } catch (error) {
                console.error("Error loading Treemap data", error);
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
                <h2 style={{ fontSize: '1.875rem', fontWeight: '700', color: 'hsl(var(--text-primary))' }}>Plan de Coupe Budgétaire (-20%)</h2>
                <p style={{ color: 'hsl(var(--text-secondary))' }}>
                    Surface = Coût. Couleur = ROI (Vert = Bon, Rouge = Mauvais). Supprimez les grosses zones rouges !
                </p>
            </header>

            <Card>
                <ResponsiveContainer width="100%" height={500}>
                    <Treemap
                        data={data}
                        dataKey="value"
                        aspectRatio={4 / 3}
                        stroke="#fff"
                        content={<CustomContent />}
                    >
                        <Tooltip content={<CustomTooltip />} />
                    </Treemap>
                </ResponsiveContainer>
            </Card>
        </div>
    );
};

export default CoupeBudgetaire;
