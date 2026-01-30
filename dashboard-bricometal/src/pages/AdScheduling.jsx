import { useState, useEffect } from 'react';
import Papa from 'papaparse';
import { ResponsiveContainer, Tooltip as RechartsTooltip } from 'recharts'; // Only using Tooltip from recharts if needed, but mainly custom CSS grid here

export default function AdScheduling() {
    const [heatmapData, setHeatmapData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({ max: 0, peaks: [], troughs: [] });

    const daysOfWeek = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];
    const hours = Array.from({ length: 24 }, (_, i) => i); // 0 to 23

    useEffect(() => {
        const fetchData = async () => {
            try {
                const response = await fetch('/data/ads/Jour_et_heure(Jour_Heure_2025.08.03-2026.01.29).csv');
                const csvText = await response.text();

                Papa.parse(csvText, {
                    header: true,
                    skipEmptyLines: true,
                    complete: (results) => {
                        const parsed = results.data;
                        let maxClicks = 0;
                        const grid = {}; // Key: "Day-Hour", Value: Clicks

                        // Initialize Grid
                        daysOfWeek.forEach(day => {
                            hours.forEach(hour => {
                                grid[`${day}-${hour}`] = 0;
                            });
                        });

                        parsed.forEach(row => {
                            const day = row['Jour'];
                            const hourRaw = row['Heure de début'] || ''; // "00 h"
                            const hour = parseInt(hourRaw.replace(' h', ''), 10);
                            const clicks = parseInt((row['Clics'] || '0').replace(/\s/g, ''), 10) || 0;

                            if (daysOfWeek.includes(day) && !isNaN(hour)) {
                                grid[`${day}-${hour}`] += clicks;
                                if (grid[`${day}-${hour}`] > maxClicks) maxClicks = grid[`${day}-${hour}`];
                            }
                        });

                        // Analyze Peaks and Troughs
                        const flatList = [];
                        daysOfWeek.forEach(day => {
                            hours.forEach(hour => {
                                const val = grid[`${day}-${hour}`];
                                flatList.push({ day, hour, val });
                            });
                        });

                        const sorted = [...flatList].sort((a, b) => b.val - a.val);
                        const peaks = sorted.slice(0, 3);
                        const troughs = sorted.filter(item => item.val < maxClicks * 0.05).slice(0, 3); // arbitrarily low < 5% of max

                        setHeatmapData(grid);
                        setStats({ max: maxClicks, peaks, troughs });
                        setLoading(false);
                    },
                    error: (error) => {
                        console.error(error);
                        setLoading(false);
                    }
                });
            } catch (error) {
                console.error(error);
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    if (loading) return <div className="p-4">Chargement de la Heatmap...</div>;

    return (
        <div className="ad-scheduling-container" style={{ padding: '20px', height: '100%', overflowY: 'auto' }}>
            <h2 style={{ marginBottom: '20px', color: '#333' }}>Heatmap des Clics (Jour x Heure)</h2>

            {/* Heatmap Grid */}
            <div style={{ overflowX: 'auto', marginBottom: '30px', background: '#fff', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '80px repeat(24, 1fr)', gap: '2px', minWidth: '800px' }}>
                    {/* Header Row (Hours) */}
                    <div style={{ textAlign: 'right', paddingRight: '10px', fontWeight: 'bold', fontSize: '12px' }}>Heure</div>
                    {hours.map(h => (
                        <div key={h} style={{ textAlign: 'center', fontSize: '10px', color: '#666' }}>{h}h</div>
                    ))}

                    {/* Rows (Days) */}
                    {daysOfWeek.map(day => (
                        <>
                            <div key={day} style={{ fontWeight: 'bold', fontSize: '12px', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', paddingRight: '10px' }}>
                                {day.substring(0, 3)}.
                            </div>
                            {hours.map(h => {
                                const val = heatmapData[`${day}-${h}`] || 0;
                                const intensity = stats.max > 0 ? val / stats.max : 0;
                                // Color Scale: White to Deep Orange/Red
                                // rgb(255, 255, 255) to rgb(255, 87, 34) (Deep Orange)
                                // A simplistic mix: 
                                // Low intensity -> Light Orange/Yellow
                                // High intensity -> Dark Red
                                const r = 255;
                                const g = Math.round(240 - (180 * intensity)); // 240 -> 60
                                const b = Math.round(220 - (200 * intensity)); // 220 -> 20

                                return (
                                    <div
                                        key={`${day}-${h}`}
                                        title={`${day} ${h}h: ${val} clics`}
                                        style={{
                                            backgroundColor: `rgb(${r}, ${g}, ${b})`,
                                            height: '30px',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            fontSize: '10px',
                                            color: intensity > 0.6 ? '#fff' : '#333',
                                            borderRadius: '2px',
                                            cursor: 'help'
                                        }}
                                    >
                                        {intensity > 0.5 ? val : ''}
                                    </div>
                                );
                            })}
                        </>
                    ))}
                </div>
                <div style={{ marginTop: '10px', textAlign: 'right', fontSize: '12px', color: '#666' }}>
                    * Les chiffres s'affichent pour les créneaux à forte intensité. Survolez les cases pour voir les détails.
                </div>
            </div>

            {/* Insights Panel */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>

                {/* Peaks */}
                <div style={{ background: '#fff', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)', borderLeft: '4px solid #4CAF50' }}>
                    <h3 style={{ marginTop: 0 }}>🔥 Créneaux Forts (Peaks)</h3>
                    <p>Moments où l'audience est maximale. Augmentez vos enchères ici.</p>
                    <ul>
                        {stats.peaks.map((p, idx) => (
                            <li key={idx}><strong>{p.day} à {p.hour}h</strong> : {p.val} clics</li>
                        ))}
                    </ul>
                    <div style={{ marginTop: '10px', fontStyle: 'italic', color: '#555' }}>
                        💡 Conseil : Boostez les enchères de +15-20% le {stats.peaks[0]?.day} vers {stats.peaks[0]?.hour}h.
                    </div>
                </div>

                {/* Troughs */}
                <div style={{ background: '#fff', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)', borderLeft: '4px solid #f44336' }}>
                    <h3 style={{ marginTop: 0 }}>💤 Zones Calmes (Creux)</h3>
                    <p>Trafic très faible. Économisez votre budget.</p>
                    <ul>
                        {stats.troughs.length > 0 ? (
                            stats.troughs.map((t, idx) => (
                                <li key={idx}><strong>{t.day} à {t.hour}h</strong> : {t.val} clics</li>
                            ))
                        ) : <li>Pas de creux significatif détecté (toutes les heures ont du trafic).</li>}
                    </ul>
                    <div style={{ marginTop: '10px', fontStyle: 'italic', color: '#555' }}>
                        💡 Conseil : Envisagez de réduire les enchères ou couper la diffusion la nuit (ex: 0h-5h) si le CPA est trop élevé.
                    </div>
                </div>

            </div>
        </div>
    );
}
