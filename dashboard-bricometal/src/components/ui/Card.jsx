import React from 'react';

const Card = ({ title, subtitle, children, style = {} }) => {
    return (
        <div className="card" style={{ display: 'flex', flexDirection: 'column', height: '100%', ...style }}>
            {(title || subtitle) && (
                <div style={{ marginBottom: '1.5rem' }}>
                    {title && <h3 style={{ fontSize: '1.125rem', color: 'hsl(var(--text-primary))', marginBottom: '0.25rem' }}>{title}</h3>}
                    {subtitle && <p style={{ fontSize: '0.875rem', color: 'hsl(var(--text-secondary))' }}>{subtitle}</p>}
                </div>
            )}
            <div style={{ flex: 1 }}>
                {children}
            </div>
        </div>
    );
};

export default Card;
