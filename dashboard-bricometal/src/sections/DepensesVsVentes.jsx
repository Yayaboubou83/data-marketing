import React, { useEffect, useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import Card from '../components/ui/Card';
import { loadCSV, formatCurrency } from '../utils/dataReader';
import { Loader2 } from 'lucide-react';

const DepensesVsVentes = () => {
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);

    // Helper to parse "Semaine du 18 août 2025"
    const parseFrenchDate = (dateStr) => {
        // Basic mapping
        const months = {
            'janv.': '01', 'févr.': '02', 'mars': '03', 'avr.': '04', 'mai': '05', 'juin': '06',
            'juil.': '07', 'août': '08', 'sept.': '09', 'oct.': '10', 'nov.': '11', 'déc.': '12'
        };

        // remove "Semaine du "
        const clean = dateStr.replace('Semaine du ', ''); // "18 août 2025"
        const parts = clean.split(' '); // ["18", "août", "2025"]
        if (parts.length === 3) {
            const month = months[parts[1]];
            if (month) return `${parts[2]}-${month}-${parts[0].padStart(2, '0')}`;
        }
        return null;
    };

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [adsSeries, salesData] = await Promise.all([
                    loadCSV('/data/ads/Serie_temporelle(2025.07.28-2026.01.29).csv'),
                    loadCSV('/data/web/request_sql_2.csv', { delimiter: ';' })
                ]);

                console.log("Ads Sample:", adsSeries.slice(0, 2));
                console.log("Sales Sample:", salesData.slice(0, 2));

                // 1. Process Ads Data (Weekly Cost)
                // Format: Date (week start), Cost
                const weeklyData = {}; // Key: YYYY-MM-DD (Start of week)

                adsSeries.forEach(row => {
                    const dateStr = row['Semaine'];
                    if (dateStr) {
                        const dateKey = parseFrenchDate(dateStr);
                        if (dateKey) {
                            let cost = row['Coût'];
                            if (typeof cost === 'string') {
                                cost = parseFloat(cost.replace(/[^\d,.-]/g, '').replace(',', '.'));
                            }
                            if (!weeklyData[dateKey]) weeklyData[dateKey] = { date: dateKey, cost: 0, sales: 0 };
                            weeklyData[dateKey].cost += cost || 0;
                        }
                    }
                });

                // 2. Process Sales Data (Date -> aggregated to Week)
                // Sales Date: assume "YYYY-MM-DD" or similar
                // We need to map each sale date to the corresponding week start date in weeklyData.
                // Assuming weeklyData keys are sorted, specific Mondays.
                // We can find the closest previous Monday for each sale.

                const weekStarts = Object.keys(weeklyData).sort();

                salesData.forEach(row => {
                    const dateCmd = row['date_commande']; // "2025-08-04"
                    if (dateCmd) {
                        // Simple string compare to find bin
                        // Find week start <= dateCmd
                        let matchedWeek = null;
                        for (let w of weekStarts) {
                            if (dateCmd >= w) matchedWeek = w;
                            else break;
                        }

                        if (matchedWeek) {
                            // Count sales (number of orders)
                            weeklyData[matchedWeek].sales += 1;
                        }
                    }
                });

                const chartData = Object.values(weeklyData).sort((a, b) => a.date.localeCompare(b.date));
                setData(chartData);
            } catch (error) {
                console.error("Error loading Depenses vs Ventes", error);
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
                <h2 style={{ fontSize: '1.875rem', fontWeight: '700', color: 'hsl(var(--text-primary))' }}>Corrélation Dépenses vs Ventes</h2>
                <p style={{ color: 'hsl(var(--text-secondary))' }}>
                    Est-ce que dépenser plus fait vendre plus ? (Vue Hebdomadaire)
                </p>
            </header>

            <Card>
                <ResponsiveContainer width="100%" height={500}>
                    <LineChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border-color))" vertical={false} />
                        <XAxis dataKey="date" stroke="hsl(var(--text-secondary))" tickFormatter={d => d.slice(5)} />
                        <YAxis yAxisId="left" stroke="hsl(var(--accent-primary))" tickFormatter={val => `${val}€`} />
                        <YAxis yAxisId="right" orientation="right" stroke="hsl(var(--accent-success))" />
                        <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--bg-secondary))', borderColor: 'hsl(var(--border-color))' }} />
                        <Legend />
                        <Line yAxisId="left" type="monotone" dataKey="cost" name="Coût Ads" stroke="hsl(var(--accent-primary))" strokeWidth={3} dot={false} />
                        <Line yAxisId="right" type="monotone" dataKey="sales" name="Nombre de Commandes" stroke="hsl(var(--accent-success))" strokeWidth={3} dot={false} />
                    </LineChart>
                </ResponsiveContainer>
            </Card>
        </div>
    );
};

export default DepensesVsVentes;
