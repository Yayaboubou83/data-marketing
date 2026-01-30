import React, { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import Card from '../components/ui/Card';
import { loadCSV } from '../utils/dataReader';
import { Loader2 } from 'lucide-react';

const AudienceAds = () => {
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const rawData = await loadCSV('/data/ads/Donnees_demographiques(Sexe_Age_2025.08.03-2026.01.29).csv');

                // Process data
                // Expected columns: "Sexe", "Tranche d'âge", "Impressions"
                // Transform into: { age: "25-34", Homme: 120, Femme: 80, Inconnu: 10 }

                const ageGroups = {};

                rawData.forEach(row => {
                    const age = row["Tranche d'âge"];
                    const gender = row["Sexe"];
                    // Remove spaces/special chars from impressions if strings, usually papaparse handles numbers if strict, 
                    // but currency/formatted numbers might need cleanup. 
                    // Checking typical Google Ads export, numbers might have spaces or %

                    let impressions = row["Impressions"];
                    if (typeof impressions === 'string') {
                        impressions = parseFloat(impressions.replace(/\s/g, '').replace(',', '.'));
                    }

                    if (age && gender && !isNaN(impressions)) {
                        if (!ageGroups[age]) {
                            ageGroups[age] = { name: age, Homme: 0, Femme: 0, Inconnu: 0 };
                        }
                        if (gender.includes('Homme')) ageGroups[age].Homme += impressions;
                        else if (gender.includes('Femme')) ageGroups[age].Femme += impressions;
                        else ageGroups[age].Inconnu += impressions;
                    }
                });

                const chartData = Object.values(ageGroups).sort((a, b) => a.name.localeCompare(b.name));
                setData(chartData);
            } catch (error) {
                console.error("Failed to load audience data", error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    if (loading) {
        return (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
                <Loader2 className="animate-spin" size={48} color="hsl(var(--accent-primary))" />
            </div>
        );
    }

    return (
        <div style={{ height: '100%', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <header>
                <h2 style={{ fontSize: '1.875rem', fontWeight: '700', color: 'hsl(var(--text-primary))' }}>Profil de l'audience Ads</h2>
                <p style={{ color: 'hsl(var(--text-secondary))' }}>Répartition des impressions par âge et sexe. Qui cible-t-on réellement ?</p>
            </header>

            <Card style={{ height: '500px' }}>
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                        data={data}
                        margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                    >
                        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border-color))" vertical={false} />
                        <XAxis dataKey="name" stroke="hsl(var(--text-secondary))" tick={{ fill: 'hsl(var(--text-secondary))' }} />
                        <YAxis stroke="hsl(var(--text-secondary))" tick={{ fill: 'hsl(var(--text-secondary))' }} />
                        <Tooltip
                            cursor={{ fill: 'hsl(var(--bg-tertiary))' }}
                            contentStyle={{ backgroundColor: 'hsl(var(--bg-secondary))', border: '1px solid hsl(var(--border-color))' }}
                        />
                        <Legend wrapperStyle={{ paddingTop: '20px' }} />
                        <Bar dataKey="Homme" stackId="a" fill="hsl(210, 100%, 60%)" name="Homme" />
                        <Bar dataKey="Femme" stackId="a" fill="hsl(330, 80%, 65%)" name="Femme" />
                        <Bar dataKey="Inconnu" stackId="a" fill="hsl(var(--text-secondary))" name="Inconnu" />
                    </BarChart>
                </ResponsiveContainer>
            </Card>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                <Card title="Analyse">
                    <p style={{ color: 'hsl(var(--text-secondary))' }}>
                        L'analyse montre une prédominance claire sur certaines tranches d'âge.
                        La répartition Homme/Femme permet d'ajuster le ton des annonces (Copywriting).
                        Si les "Inconnus" sont majoritaires, cela peut indiquer un ciblage trop large ou des restrictions de cookies.
                    </p>
                </Card>
                <Card title="Recommandation">
                    <p style={{ color: 'hsl(var(--text-secondary))' }}>
                        Si une tranche d'âge sous-performe malgré un volume élevé, excluez-la des campagnes pour économiser du budget.
                        Adaptez les visuels pour correspondre au segment démographique dominant.
                    </p>
                </Card>
            </div>
        </div>
    );
};

export default AudienceAds;
