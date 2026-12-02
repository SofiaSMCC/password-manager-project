import { createContext, useContext, useState } from 'react';
import { deriveKeyAndHash, encryptBlob, decryptBlob, generateSalt } from './crypto';
import { getTotpSecret, verifyTotp } from './totp';
import * as api from './api';

const VaultContext = createContext(null);

export function VaultProvider({ children }) {
    const [token, setToken] = useState(null);
    const [secretKey, setSecretKey] = useState(null);
    const [username, setUsername] = useState(null);
    const [entries, setEntries] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    // Sesión descifrada que espera el código de verificación en dos pasos
    const [pendingMfa, setPendingMfa] = useState(null);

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

    function startSession({ jwt, key, user, vault }) {
        setToken(jwt);
        setSecretKey(key);
        setUsername(user);
        setEntries(vault);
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

            const session = { jwt, key, user, vault };
            if (getTotpSecret(user)) {
                setPendingMfa(session);   // falta el segundo factor
            } else {
                startSession(session);
            }
        } catch (e) {
            setError(e.message);
            throw e;
        } finally {
            setLoading(false);
        }
    }

    async function verifyMfa(code) {
        if (!pendingMfa) return;
        setLoading(true);
        setError(null);
        try {
            const ok = await verifyTotp(getTotpSecret(pendingMfa.user), code);
            if (!ok) throw new Error('Código incorrecto. Inténtalo de nuevo.');
            startSession(pendingMfa);
            setPendingMfa(null);
        } catch (e) {
            setError(e.message);
            throw e;
        } finally {
            setLoading(false);
        }
    }

    function cancelMfa() {
        setPendingMfa(null);
        setError(null);
    }

    function handleLogout() {
        setToken(null);
        setSecretKey(null);
        setUsername(null);
        setEntries([]);
        setPendingMfa(null);
    }

    function clearError() {
        setError(null);
    }

    // Cambia la contraseña maestra: verifica la actual, deriva una llave nueva con
    // sal nueva y vuelve a cifrar toda la bóveda con ella.
    async function changeMasterPassword(currentPassword, newPassword, totpCode) {
        const salt = await api.getSalt(username);
        const { passwordHashB64: currentHash } = await deriveKeyAndHash(currentPassword, salt);
        try {
            await api.login(username, currentHash);
        } catch {
            throw new Error('La contraseña actual es incorrecta');
        }

        const totpSecret = getTotpSecret(username);
        if (totpSecret && !(await verifyTotp(totpSecret, totpCode || ''))) {
            throw new Error('El código de verificación es incorrecto');
        }

        const newSalt = generateSalt();
        const { passwordHashB64: newHash, secretKey: newKey } = await deriveKeyAndHash(newPassword, newSalt);
        const { blob_cifrado, nonce } = await encryptBlob(newKey, entries);

        const result = await api.changePassword(token, {
            current_password_hash: currentHash,
            new_password_hash: newHash,
            new_salt: newSalt,
            blob_cifrado,
            nonce,
        });

        // Solo cambiamos la llave en memoria si el servidor aplicó el cambio.
        // En modo simulado el servidor sigue con la contraseña anterior, así que
        // seguir usando la llave vieja evita dejar la bóveda inaccesible.
        if (!result.simulated) setSecretKey(newKey);
        return result;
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
            token, username, entries, loading, error, pendingMfa,
            handleRegister, handleLogin, handleLogout, clearError,
            verifyMfa, cancelMfa, changeMasterPassword,
            addEntry, editEntry, deleteEntry
        }}>
            {children}
        </VaultContext.Provider>
    );
}

export function useVault() {
    return useContext(VaultContext);
}
