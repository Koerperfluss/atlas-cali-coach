
import React from 'react';

export const ModularShell = ({ children, activeModule }: { children: React.ReactNode, activeModule: string }) => {
    return (
        <div className="atlas-commercial-shell" style={{ 
            backgroundColor: '#000', 
            color: '#fff', 
            minHeight: '100vh', 
            fontFamily: 'Inter, sans-serif',
            display: 'flex',
            flexDirection: 'column'
        }}>
            <nav style={{ padding: '20px', borderBottom: '1px solid #333', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#f59e0b' }}>ATLAS AI COACH <small style={{fontSize: '0.8rem', color: '#aaa'}}>V2</small></h1>
                <div style={{ fontSize: '0.9rem', color: '#888' }}>Active: <span style={{color: '#fff'}}>{activeModule}</span></div>
            </nav>
            <div style={{ flex: 1 }}>
                {children}
            </div>
            <footer style={{ padding: '10px', borderTop: '1px solid #333', textAlign: 'center', fontSize: '0.8rem', color: '#555' }}>
                S-STACK SYSTEM STATUS: ALL ENGINES OPERATIONAL
            </footer>
        </div>
    );
};
