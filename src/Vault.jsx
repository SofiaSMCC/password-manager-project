import { useState } from 'react';
import { useVault } from './VaultContext';

export default function Vault() {
    const { username, entries, addEntry, editEntry, deleteEntry, handleLogout } = useVault();
    const [search, setSearch] = useState('');
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [form, setForm] = useState({ sitio: '', usuario: '', password: '', notas: '' });
    const [visiblePasswords, setVisiblePasswords] = useState({});

    const filtered = entries.filter(e =>
        e.sitio?.toLowerCase().includes(search.toLowerCase()) ||
        e.usuario?.toLowerCase().includes(search.toLowerCase())
    );

    function openNewForm() {
        setForm({ sitio: '', usuario: '', password: '', notas: '' });
        setEditingId(null);
        setShowForm(true);
    }

    function openEditForm(entry) {
        setForm({ sitio: entry.sitio, usuario: entry.usuario, password: entry.password, notas: entry.notas || '' });
        setEditingId(entry.id);
        setShowForm(true);
    }

    async function handleSubmit(e) {
        e.preventDefault();
        if (editingId) {
            await editEntry(editingId, form);
        } else {
            await addEntry(form);
        }
        setShowForm(false);
    }

    async function handleDelete(id) {
        if (confirm('¿Eliminar esta entrada?')) {
            await deleteEntry(id);
        }
    }

    function generatePassword() {
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*';
        let pass = '';
        const randomValues = crypto.getRandomValues(new Uint32Array(16));
        for (let i = 0; i < 16; i++) pass += chars[randomValues[i] % chars.length];
        setForm({ ...form, password: pass });
    }

    function togglePasswordVisibility(id) {
        setVisiblePasswords(prev => ({ ...prev, [id]: !prev[id] }));
    }

    function copyToClipboard(text) {
        navigator.clipboard.writeText(text);
    }

    return (
        <div style={{ maxWidth: 700, margin: '40px auto', fontFamily: 'sans-serif' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h2>Bóveda de {username}</h2>
                <button onClick={handleLogout}>Cerrar sesión</button>
            </div>

            <div style={{ display: 'flex', gap: 8, margin: '16px 0' }}>
                <input
                    type="text"
                    placeholder="Buscar por sitio o usuario..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    style={{ flex: 1, padding: 8 }}
                />
                <button onClick={openNewForm}>+ Nueva entrada</button>
            </div>

            {showForm && (
                <form onSubmit={handleSubmit} style={{ border: '1px solid #ccc', padding: 16, marginBottom: 16 }}>
                    <div style={{ marginBottom: 8 }}>
                        <label>Sitio</label><br />
                        <input
                            type="text"
                            value={form.sitio}
                            onChange={(e) => setForm({ ...form, sitio: e.target.value })}
                            required
                            style={{ width: '100%', padding: 6 }}
                        />
                    </div>
                    <div style={{ marginBottom: 8 }}>
                        <label>Usuario</label><br />
                        <input
                            type="text"
                            value={form.usuario}
                            onChange={(e) => setForm({ ...form, usuario: e.target.value })}
                            required
                            style={{ width: '100%', padding: 6 }}
                        />
                    </div>
                    <div style={{ marginBottom: 8 }}>
                        <label>Contraseña</label><br />
                        <div style={{ display: 'flex', gap: 8 }}>
                            <input
                                type="text"
                                value={form.password}
                                onChange={(e) => setForm({ ...form, password: e.target.value })}
                                required
                                style={{ flex: 1, padding: 6 }}
                            />
                            <button type="button" onClick={generatePassword}>Generar</button>
                        </div>
                    </div>
                    <div style={{ marginBottom: 8 }}>
                        <label>Notas (opcional)</label><br />
                        <input
                            type="text"
                            value={form.notas}
                            onChange={(e) => setForm({ ...form, notas: e.target.value })}
                            style={{ width: '100%', padding: 6 }}
                        />
                    </div>
                    <button type="submit">{editingId ? 'Guardar cambios' : 'Crear'}</button>
                    <button type="button" onClick={() => setShowForm(false)} style={{ marginLeft: 8 }}>Cancelar</button>
                </form>
            )}

            {filtered.length === 0 && <p>No hay entradas guardadas.</p>}

            {filtered.map(entry => (
                <div key={entry.id} style={{ border: '1px solid #eee', padding: 12, marginBottom: 8, borderRadius: 4 }}>
                    <strong>{entry.sitio}</strong> — {entry.usuario}
                    <div style={{ fontFamily: 'monospace', margin: '4px 0' }}>
                        {visiblePasswords[entry.id] ? entry.password : '••••••••'}
                        <button onClick={() => togglePasswordVisibility(entry.id)} style={{ marginLeft: 8 }}>
                            {visiblePasswords[entry.id] ? 'Ocultar' : 'Ver'}
                        </button>
                        <button onClick={() => copyToClipboard(entry.password)} style={{ marginLeft: 4 }}>Copiar</button>
                    </div>
                    {entry.notas && <p style={{ fontSize: 12, color: '#666' }}>{entry.notas}</p>}
                    <button onClick={() => openEditForm(entry)}>Editar</button>
                    <button onClick={() => handleDelete(entry.id)} style={{ marginLeft: 8 }}>Eliminar</button>
                </div>
            ))}
        </div>
    );
}