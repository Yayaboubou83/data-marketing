import React from 'react';
import Sidebar from './Sidebar';

const DashboardLayout = ({ activeTab, onTabChange, children }) => {
    return (
        <div style={{ display: 'flex', height: '100vh', overflow: 'hidden', backgroundColor: 'hsl(var(--bg-primary))' }}>
            <Sidebar activeTab={activeTab} onTabChange={onTabChange} />
            <main style={{ flex: 1, overflowY: 'auto', padding: '2rem', position: 'relative' }}>
                {children}
            </main>
        </div>
    );
};

export default DashboardLayout;
