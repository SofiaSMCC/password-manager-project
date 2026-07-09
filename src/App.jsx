import { useEffect, useCallback } from 'react';
import { useVault } from './VaultContext';
import Auth from './Auth';
import Vault from './Vault';
import './App.css';

function App() {
    const { token, handleLogout } = useVault();

    const resetTimer = useCallback(() => {
        if (!token) return;
        
        const autoLockStr = localStorage.getItem('autoLock') || '15';
        if (autoLockStr === 'never') return;

        const minutes = parseInt(autoLockStr, 10);
        if (isNaN(minutes)) return;

        if (window.inactivityTimer) {
            clearTimeout(window.inactivityTimer);
        }

        const ms = minutes * 60 * 1000;
        window.autoLockExpiry = Date.now() + ms;

        window.inactivityTimer = setTimeout(() => {
            console.log('Auto-locking due to inactivity...');
            handleLogout();
        }, ms);
    }, [token, handleLogout]);

    useEffect(() => {
        if (token) {
            resetTimer();
            window.addEventListener('mousemove', resetTimer);
            window.addEventListener('keydown', resetTimer);
            window.addEventListener('scroll', resetTimer);
            window.addEventListener('click', resetTimer);

            return () => {
                window.removeEventListener('mousemove', resetTimer);
                window.removeEventListener('keydown', resetTimer);
                window.removeEventListener('scroll', resetTimer);
                window.removeEventListener('click', resetTimer);
                if (window.inactivityTimer) {
                    clearTimeout(window.inactivityTimer);
                }
            };
        }
    }, [token, resetTimer]);

    return (
        <div className="app-container">
            {token ? <Vault /> : <Auth />}
        </div>
    );
}

export default App;