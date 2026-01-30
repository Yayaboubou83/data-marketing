import React, { useEffect, useState } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import Card from '../components/ui/Card';
import { loadCSV } from '../utils/dataReader';
import { Loader2 } from 'lucide-react';

const Saisonnalite = () => {
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);

    // Helper to parse "Semaine du 18 août 2025"
    const parseFrenchDate = (dateStr) => {
        const months = {
            'janv.': '01', 'févr.': '02', 'mars': '03', 'avr.': '04', 'mai': '05', 'juin': '06',
            'juil.': '07', 'août': '08', 'sept.': '09', 'oct.': '10', 'nov.': '11', 'déc.': '12'
        };
        const clean = dateStr.replace('Semaine du ', '');
        const parts = clean.split(' ');
        if (parts.length === 3) {
            const month = months[parts[1]];
            if (month) return `${parts[2]}-${month}-${parts[0].padStart(2, '0')}`;
        }
        return null;
    };

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [adsSeries, seoSeries] = await Promise.all([
                    loadCSV('/data/ads/Serie_temporelle(2025.07.28-2026.01.29).csv'),
                    loadCSV('/data/seo/Graphique.csv')
                ]);

                const timeline = {}; // Key: Week Start Date (YYYY-MM-DD)

                // 1. Process Ads (Weekly)
                adsSeries.forEach(row => {
                    const dateStr = row['Semaine'];
                    if (dateStr) {
                        const dateKey = parseFrenchDate(dateStr);
                        if (dateKey) {
                            const imps = typeof row['Impressions'] === 'string'
                                ? parseFloat(row['Impressions'].replace(/\s/g, ''))
                                : row['Impressions'];

                            if (!timeline[dateKey]) timeline[dateKey] = { date: dateKey, adsImps: 0, seoImps: 0 };
                            timeline[dateKey].adsImps += imps || 0;
                        }
                    }
                });

                // 2. Process SEO (Daily) -> Aggregate to Weekly
                // We map each daily entry to the closest previous week start existing in timeline
                const weekStarts = Object.keys(timeline).sort();

                seoSeries.forEach(row => {
                    const dateStr = row['Date']; // "2025-08-01"
                    if (dateStr) {
                        let matchedWeek = null;
                        for (let w of weekStarts) {
                            if (dateStr >= w) matchedWeek = w;
                            else break;
                        }
                        // If date is before first week, maybe ignore or add to first bucket
                        if (matchedWeek) {
                            const imps = typeof row['Impressions'] === 'string'
                                ? parseFloat(row['Impressions'].replace(/\s/g, ''))
                                : row['Impressions'];
                            timeline[matchedWeek].seoImps += imps || 0;
                        }
                    }
                });

                const chartData = Object.values(timeline).sort((a, b) => a.date.localeCompare(b.date));
                setData(chartData);
            } catch (error) {
                console.error("Error loading Seasonality data", error);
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
                <h2 style={{ fontSize: '1.875rem', fontWeight: '700', color: 'hsl(var(--text-primary))' }}>Saisonnalité Croisée</h2>
                <p style={{ color: 'hsl(var(--text-secondary))' }}>
                    Evolution des impressions Ads vs SEO. Quand faut-il accélérer ?
                </p>
            </header>

            <Card>
                <ResponsiveContainer width="100%" height={500}>
                    <AreaChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border-color))" vertical={false} />
                        <XAxis dataKey="date" stroke="hsl(var(--text-secondary))" tickFormatter={d => d.slice(5)} />
                        <YAxis stroke="hsl(var(--text-secondary))" />
                        <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--bg-secondary))', borderColor: 'hsl(var(--border-color))' }} />
                        <Legend />
                        <Area type="monotone" dataKey="adsImps" stackId="1" stroke="hsl(var(--accent-primary))" fill="hsl(var(--accent-primary))" fillOpacity={0.6} name="Impressions Ads" />
                        <Area type="monotone" dataKey="seoImps" stackId="1" stroke="hsl(var(--accent-secondary))" fill="hsl(var(--accent-secondary))" fillOpacity={0.6} name="Impressions SEO" />
                    </AreaChart>
                </ResponsiveContainer>
            </Card>
        </div>
    );
};

export default Saisonnalite;
