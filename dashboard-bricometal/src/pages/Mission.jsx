import { useState, useEffect } from 'react';
import Papa from 'papaparse';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
    Cell
} from 'recharts';

export default function Mission() {
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const response = await fetch('/data/ads/Campagnes(2025.08.03-2026.01.29).csv');
                const csvText = await response.text();

                Papa.parse(csvText, {
                    header: true,
                    skipEmptyLines: true,
                    complete: (results) => {
                        const processedData = results.data.map(row => {
                            // Parse Cost: "9 595,51 €" -> 9595.51
                            const costRaw = row['Coût'] || '0';
                            const cost = parseFloat(
                                costRaw
                                    .replace(/\s/g, '')
                                    .replace('€', '')
                                    .replace(',', '.')
                            ) || 0;

                            // Parse Clicks: "29 836" -> 29836
                            const clicksRaw = row['Clics'] || '0';
                            const clicks = parseInt(clicksRaw.replace(/\s/g, ''), 10) || 0;

                            // Calculate CPC
                            const cpc = clicks > 0 ? cost / clicks : 0;

                            return {
                                name: row['Nom de la campagne'],
                                cost: cost,
                                clicks: clicks,
                                cpc: parseFloat(cpc.toFixed(2))
                            };
                        }).filter(item => item.name); // Filter out empty names

                        // Sort by cost descending for better visualization
                        const sortedData = processedData.sort((a, b) => b.cost - a.cost);
                        setData(sortedData);
                        setLoading(false);
                    },
                    error: (error) => {
                        console.error('Error parsing CSV:', error);
                        setLoading(false);
                    }
                });
            } catch (error) {
                console.error('Error fetching data:', error);
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    if (loading) return <div className="p-4">Chargement des données...</div>;

    return (
        <div className="mission-container" style={{ padding: '20px', height: '100%', overflowY: 'auto' }}>
            <h2 style={{ marginBottom: '20px', color: '#333' }}>Analyse des Campagnes (Mission)</h2>

            <div className="chart-wrapper" style={{ height: '600px', backgroundColor: '#fff', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                        layout="vertical"
                        data={data}
                        margin={{ top: 20, right: 30, left: 200, bottom: 5 }}
                    >
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis type="number" />
                        <YAxis
                            dataKey="name"
                            type="category"
                            width={180}
                            tick={{ fontSize: 12 }}
                        />
                        <Tooltip
                            formatter={(value, name) => {
                                if (name === 'cost') return [`${value.toLocaleString('fr-FR')} €`, 'Coût'];
                                if (name === 'cpc') return [`${value.toLocaleString('fr-FR')} €`, 'CPC Moyen'];
                                return [value.toLocaleString('fr-FR'), 'Clics'];
                            }}
                        />
                        <Legend />
                        <Bar dataKey="cost" name="Coût" fill="#8884d8">
                            {data.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill="#8884d8" />
                            ))}
                        </Bar>
                        <Bar dataKey="clicks" name="Clics" fill="#82ca9d" />
                        <Bar dataKey="cpc" name="CPC Moyen" fill="#ffc658" />
                    </BarChart>
                </ResponsiveContainer>
            </div>

            <div style={{ marginTop: '20px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
                {/* Summary Cards */}
                <div style={{ background: '#fff', padding: '15px', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
                    <h3>Total Coût</h3>
                    <p style={{ fontSize: '24px', fontWeight: 'bold', color: '#8884d8' }}>
                        {data.reduce((acc, item) => acc + item.cost, 0).toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}
                    </p>
                </div>
                <div style={{ background: '#fff', padding: '15px', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
                    <h3>Total Clics</h3>
                    <p style={{ fontSize: '24px', fontWeight: 'bold', color: '#82ca9d' }}>
                        {data.reduce((acc, item) => acc + item.clicks, 0).toLocaleString('fr-FR')}
                    </p>
                </div>
            </div>
        </div>
    );
}
