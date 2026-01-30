import React, { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import Card from '../components/ui/Card';
import { loadCSV, formatCurrency } from '../utils/dataReader';
import { Loader2 } from 'lucide-react';

const ComportementAchat = () => {
    const [basketData, setBasketData] = useState([]);
    const [clientData, setClientData] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const rawData = await loadCSV('/data/web/request_sql_2.csv', { delimiter: ';' });

                const clients = {};
                const baskets = [];

                rawData.forEach(row => {
                    const client = row['client'];
                    const total = parseFloat(row['total_ht']);

                    if (client && !isNaN(total)) {
                        // Client aggregation
                        if (!clients[client]) clients[client] = { name: client, orders: 0, totalSpend: 0 };
                        clients[client].orders += 1;
                        clients[client].totalSpend += total;

                        // Basket distribution
                        baskets.push(total);
                    }
                });

                // 1. Histogram (Basket distribution)
                // Binning: <50, 50-100, 100-200, 200-500, >500
                const bins = {
                    '< 50€': 0, '50-100€': 0, '100-200€': 0, '200-500€': 0, '> 500€': 0
                };

                baskets.forEach(amount => {
                    if (amount < 50) bins['< 50€']++;
                    else if (amount < 100) bins['50-100€']++;
                    else if (amount < 200) bins['100-200€']++;
                    else if (amount < 500) bins['200-500€']++;
                    else bins['> 500€']++;
                });

                const histogramData = Object.keys(bins).map(key => ({ range: key, count: bins[key] }));

                // 2. Top Clients
                const topClients = Object.values(clients)
                    .sort((a, b) => b.orders - a.orders)
                    .slice(0, 10);

                setBasketData(histogramData);
                setClientData(topClients);

            } catch (error) {
                console.error("Error loading Purchase Behavior data", error);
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
                <h2 style={{ fontSize: '1.875rem', fontWeight: '700', color: 'hsl(var(--text-primary))' }}>Comportement Achat</h2>
                <p style={{ color: 'hsl(var(--text-secondary))' }}>
                    Distribution des paniers et Top Clients.
                </p>
            </header>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', height: '100%' }}>
                <Card title="Distribution des Montants de Paniers">
                    <ResponsiveContainer width="100%" height={400}>
                        <BarChart data={basketData} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border-color))" vertical={false} />
                            <XAxis dataKey="range" stroke="hsl(var(--text-secondary))" />
                            <YAxis stroke="hsl(var(--text-secondary))" />
                            <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--bg-secondary))', borderColor: 'hsl(var(--border-color))' }} />
                            <Bar dataKey="count" fill="hsl(var(--accent-primary))" name="Nombre de commandes" />
                        </BarChart>
                    </ResponsiveContainer>
                </Card>

                <Card title="Top 10 Clients (Nombre de Commandes)">
                    <ResponsiveContainer width="100%" height={400}>
                        <BarChart layout="vertical" data={clientData} margin={{ top: 20, right: 30, left: 100, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border-color))" horizontal={true} vertical={false} />
                            <XAxis type="number" stroke="hsl(var(--text-secondary))" />
                            <YAxis type="category" dataKey="name" stroke="hsl(var(--text-secondary))" width={100} />
                            <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--bg-secondary))', borderColor: 'hsl(var(--border-color))' }} />
                            <Bar dataKey="orders" fill="hsl(var(--accent-success))" name="Commandes" radius={[0, 4, 4, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </Card>
            </div>
        </div>
    );
};

export default ComportementAchat;
