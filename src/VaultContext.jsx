import { createContext, useContext, useState } from 'react';
import { deriveKeyAndHash, encryptBlob, decryptBlob, generateSalt } from './crypto';
import * as api from './api';

const VaultContext = createContext(null);

export function VaultProvider({ children }) {
    const [token, setToken] = useState(null);
    const [secretKey, setSecretKey] = useState(null);
    const [username, setUsername] = useState(null);
    const [entries, setEntries] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    async function handleRegister(user, password) {
        setLoading(true);
        setError(null);
        try {
            const salt = generateSalt();
            const { passwordHashB64 } = await deriveKeyAndHash(password, salt);
            await api.register(user, passwordHashB64, salt);
        } catch (e) {
            setError(e.message);
            throw e;
        } finally {
            setLoading(false);
        }
    }

    async function handleLogin(user, password) {
        setLoading(true);
        setError(null);
        try {
            const salt = await api.getSalt(user);
            const { passwordHashB64, secretKey: key } = await deriveKeyAndHash(password, salt);
            const jwt = await api.login(user, passwordHashB64);

            const blobData = await api.getBlob(jwt);
            let vault = [];
            if (!blobData.boveda_vacia) {
                vault = await decryptBlob(key, blobData.blob, blobData.nonce);
            }

            setToken(jwt);
            setSecretKey(key);
            setUsername(user);
            setEntries(vault);
        } catch (e) {
            setError(e.message);
            throw e;
        } finally {
            setLoading(false);
        }
    }

    function handleLogout() {
        setToken(null);
        setSecretKey(null);
        setUsername(null);
        setEntries([]);
    }

    function clearError() {
        setError(null);
    }

    async function saveVault(newEntries) {
        const { blob_cifrado, nonce } = await encryptBlob(secretKey, newEntries);
        await api.putBlob(token, blob_cifrado, nonce);
        setEntries(newEntries);
    }

    async function addEntry(entry) {
        const newEntries = [...entries, { id: crypto.randomUUID(), ...entry }];
        await saveVault(newEntries);
    }

    async function editEntry(id, changes) {
        const newEntries = entries.map(e => e.id === id ? { ...e, ...changes } : e);
        await saveVault(newEntries);
    }

    async function deleteEntry(id) {
        const newEntries = entries.filter(e => e.id !== id);
        await saveVault(newEntries);
    }

    return (
        <VaultContext.Provider value={{
            token, username, entries, loading, error,
            handleRegister, handleLogin, handleLogout, clearError,
            addEntry, editEntry, deleteEntry
        }}>
            {children}
        </VaultContext.Provider>
    );
}

export function useVault() {
    return useContext(VaultContext);
}