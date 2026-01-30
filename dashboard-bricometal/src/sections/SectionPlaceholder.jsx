import React from 'react';
import Card from '../components/ui/Card';

const SectionPlaceholder = ({ title }) => {
    return (
        <div style={{ height: '100%', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <header>
                <h2 style={{ fontSize: '1.875rem', fontWeight: '700', color: 'hsl(var(--text-primary))' }}>{title}</h2>
            </header>
            <Card>
                <div style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    height: '400px',
                    color: 'hsl(var(--text-secondary))',
                    textAlign: 'center'
                }}>
                    <p>Section en cours de développement.</p>
                    <p style={{ fontSize: '0.875rem', marginTop: '0.5rem' }}>L'intégration des données est prévue.</p>
                </div>
            </Card>
        </div>
    );
};

export default SectionPlaceholder;
