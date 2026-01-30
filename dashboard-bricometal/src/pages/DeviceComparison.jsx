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

export default function DeviceComparison() {
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [insights, setInsights] = useState([]);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [adsResponse, seoResponse] = await Promise.all([
                    fetch('/data/ads/Appareils(2025.08.03-2026.01.29).csv'),
                    fetch('/data/seo/Appareils.csv')
                ]);

                const adsText = await adsResponse.text();
                const seoText = await seoResponse.text();

                // Parse Ads Data
                const adsParsed = Papa.parse(adsText, { header: true, skipEmptyLines: true }).data;
                // Parse SEO Data
                const seoParsed = Papa.parse(seoText, { header: true, skipEmptyLines: true }).data;

                // Normalization Helpers
                const normalizeDeviceName = (name) => {
                    if (!name) return null;
                    const lower = name.toLowerCase();
                    if (lower.includes('ordinateur') || lower.includes('desktop')) return 'Desktop';
                    if (lower.includes('mobile')) return 'Mobile';
                    if (lower.includes('tablette')) return 'Tablet';
                    return null;
                };

                // Process Ads
                const adsTotals = { Desktop: 0, Mobile: 0, Tablet: 0, Total: 0 };
                adsParsed.forEach(row => {
                    const device = normalizeDeviceName(row["Type d'appareil"]);
                    if (device && adsTotals.hasOwnProperty(device)) {
                        // "Clics" might be "19 201" or similar string
                        const clicks = parseInt((row['Clics'] || '0').replace(/\s/g, ''), 10) || 0;
                        adsTotals[device] += clicks;
                        adsTotals.Total += clicks;
                    }
                });

                // Process SEO
                const seoTotals = { Desktop: 0, Mobile: 0, Tablet: 0, Total: 0 };
                seoParsed.forEach(row => {
                    const device = normalizeDeviceName(row['Appareil']);
                    if (device && seoTotals.hasOwnProperty(device)) {
                        // "Clics" is usually a plain number in this file, but safety first
                        const clicks = parseInt((row['Clics'] || '0').toString().replace(/\s/g, ''), 10) || 0;
                        seoTotals[device] += clicks;
                        seoTotals.Total += clicks;
                    }
                });

                // Combine for Charting (Calculate Shares)
                const categories = ['Desktop', 'Mobile', 'Tablet'];
                const chartData = categories.map(cat => {
                    const adsShare = adsTotals.Total > 0 ? (adsTotals[cat] / adsTotals.Total) * 100 : 0;
                    const seoShare = seoTotals.Total > 0 ? (seoTotals[cat] / seoTotals.Total) * 100 : 0;
                    return {
                        name: cat,
                        Ads: parseFloat(adsShare.toFixed(2)),
                        SEO: parseFloat(seoShare.toFixed(2)),
                        AdsVolume: adsTotals[cat], // For tooltip/insight
                        SEOVolume: seoTotals[cat]
                    };
                });

                setData(chartData);

                // Generate Insights
                const newInsights = [];
                const mobileDiff = chartData.find(d => d.name === 'Mobile');
                if (mobileDiff) {
                    if (mobileDiff.Ads > mobileDiff.SEO + 10) {
                        newInsights.push(`Le trafic Ads est fortement orienté Mobile (${mobileDiff.Ads}%) comparé au SEO (${mobileDiff.SEO}%). Une opportunité d'optimiser le SEO mobile ?`);
                    } else if (mobileDiff.SEO > mobileDiff.Ads + 10) {
                        newInsights.push(`Le SEO performe mieux sur Mobile (${mobileDiff.SEO}%) que les Ads (${mobileDiff.Ads}%).`);
                    } else {
                        newInsights.push(`La répartition Mobile est équilibrée entre Ads (${mobileDiff.Ads}%) et SEO (${mobileDiff.SEO}%).`);
                    }
                }

                const desktopDiff = chartData.find(d => d.name === 'Desktop');
                if (desktopDiff) {
                    if (desktopDiff.Ads > desktopDiff.SEO + 10) {
                        newInsights.push(`Les Ads captent une part plus importante de trafic Desktop (${desktopDiff.Ads}%) que le SEO (${desktopDiff.SEO}%).`);
                    }
                }

                setInsights(newInsights);
                setLoading(false);

            } catch (error) {
                console.error('Error fetching/processing data:', error);
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    if (loading) return <div className="p-4">Chargement des données comparatives...</div>;

    return (
        <div className="device-comparison-container" style={{ padding: '20px', height: '100%', overflowY: 'auto' }}>
            <h2 style={{ marginBottom: '20px', color: '#333' }}>Comparaison Appareils : Ads vs SEO</h2>

            <div className="chart-wrapper" style={{ height: '500px', backgroundColor: '#fff', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
                <h3 style={{ fontSize: '16px', marginBottom: '15px', color: '#666' }}>Répartition du trafic (Part de voix %)</h3>
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                        data={data}
                        margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                    >
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" />
                        <YAxis label={{ value: '% Part de Trafic', angle: -90, position: 'insideLeft' }} />
                        <Tooltip
                            formatter={(value, name, props) => {
                                const volume = name === 'Ads' ? props.payload.AdsVolume : props.payload.SEOVolume;
                                return [`${value}% (${volume.toLocaleString()} clics)`, name];
                            }}
                        />
                        <Legend />
                        <Bar dataKey="Ads" fill="#4285F4" name="Ads" />
                        <Bar dataKey="SEO" fill="#34A853" name="SEO" />
                    </BarChart>
                </ResponsiveContainer>
            </div>

            <div style={{ marginTop: '30px' }}>
                <h3 style={{ marginBottom: '15px', borderBottom: '2px solid #ddd', paddingBottom: '10px' }}>Insights Stratégiques</h3>
                {insights.length > 0 ? (
                    <ul style={{ listStyleType: 'none', padding: 0 }}>
                        {insights.map((insight, idx) => (
                            <li key={idx} style={{
                                background: '#e8f0fe',
                                color: '#1967d2',
                                padding: '15px',
                                marginBottom: '10px',
                                borderRadius: '6px',
                                borderLeft: '4px solid #4285F4'
                            }}>
                                <strong>💡 Analyse {idx + 1}:</strong> {insight}
                            </li>
                        ))}
                    </ul>
                ) : (
                    <p>Pas d'écart significatif détecté.</p>
                )}
            </div>
        </div>
    );
}
