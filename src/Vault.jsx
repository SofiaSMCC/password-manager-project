import { useState, useMemo, useEffect, useCallback } from 'react';
import { useVault } from './VaultContext';

// --- Icons ---
const EyeIcon = ({ closed }) => (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        {closed ? (
            <>
                <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
                <line x1="1" y1="1" x2="23" y2="23"></line>
            </>
        ) : (
            <>
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                <circle cx="12" cy="12" r="3"></circle>
            </>
        )}
    </svg>
);
const CopyIcon = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
        <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
    </svg>
);
const EditIcon = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
    </svg>
);
const TrashIcon = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="3 6 5 6 21 6"></polyline>
        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
        <line x1="10" y1="11" x2="10" y2="17"></line>
        <line x1="14" y1="11" x2="14" y2="17"></line>
    </svg>
);
const SearchIcon = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="11" cy="11" r="8"></circle>
        <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
    </svg>
);
const KeyIcon = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="7.5" cy="15.5" r="5.5"></circle>
        <path d="M21 2l-9.6 9.6"></path>
        <path d="M15.5 7.5l3 3L22 7l-3-3"></path>
    </svg>
);
const WandIcon = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M15 4V2m0 14v-2M8 9h2M20 9h2M17.8 11.8L19 13M15 9h.01M17.8 6.2L19 5M3 21l9-9M12.2 6.2L11 5"></path>
    </svg>
);
const SettingsIcon = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="3"></circle>
        <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
    </svg>
);
const LogoutIcon = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
        <polyline points="16 17 21 12 16 7"></polyline>
        <line x1="21" y1="12" x2="9" y2="12"></line>
    </svg>
);
const LockMark = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="11" width="18" height="11" rx="2"></rect>
        <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
    </svg>
);
const ChevronRightIcon = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="9 18 15 12 9 6"></polyline>
    </svg>
);
const ArrowLeftIcon = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <line x1="19" y1="12" x2="5" y2="12"></line>
        <polyline points="12 19 5 12 12 5"></polyline>
    </svg>
);
const AlertIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
        <line x1="12" y1="9" x2="12" y2="13"></line>
        <line x1="12" y1="17" x2="12.01" y2="17"></line>
    </svg>
);
const CloseIcon = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <line x1="18" y1="6" x2="6" y2="18"></line>
        <line x1="6" y1="6" x2="18" y2="18"></line>
    </svg>
);

// --- Utility ---
function calculateEntropy(password) {
    if (!password) return 0;
    let poolSize = 0;
    if (/[a-z]/.test(password)) poolSize += 26;
    if (/[A-Z]/.test(password)) poolSize += 26;
    if (/[0-9]/.test(password)) poolSize += 10;
    if (/[^a-zA-Z0-9]/.test(password)) poolSize += 33;
    if (poolSize === 0) return 0;
    return Math.round(password.length * Math.log2(poolSize));
}

function getSecurityBadge(password) {
    const bits = calculateEntropy(password);
    if (bits < 40) return { label: 'Débil', class: 'danger' };
    if (bits < 60) return { label: 'Aceptable', class: 'warning' };
    return { label: 'Fuerte', class: 'success' };
}

// Deterministic color per site name — gives every entry a recognizable, stable identity
function hashHue(str) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) hash = str.charCodeAt(i) + ((hash << 5) - hash);
    return Math.abs(hash) % 360;
}
function SiteAvatar({ name }) {
    const hue = hashHue(name || '?');
    return (
        <div className="site-avatar" style={{
            background: `hsla(${hue}, 65%, 55%, 0.16)`,
            color: `hsl(${hue}, 70%, 72%)`
        }}>
            {(name || '?').charAt(0)}
        </div>
    );
}

function showToast(message) {
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerText = message;
    document.body.appendChild(toast);
    setTimeout(() => document.body.removeChild(toast), 1800);
}

const NAV_ITEMS = [
    { id: 'vault', label: 'Contraseñas', icon: KeyIcon },
    { id: 'generator', label: 'Generador', icon: WandIcon },
    { id: 'settings', label: 'Ajustes', icon: SettingsIcon },
];

// --- Main Shell ---
export default function Vault() {
    const { username, entries, addEntry, editEntry, deleteEntry, handleLogout } = useVault();
    const [activeTab, setActiveTab] = useState('vault');

    return (
        <div className="app-shell">
            <aside className="sidebar">
                <div className="sidebar-brand">
                    <div className="sidebar-brand-mark"><LockMark /></div>
                    <span className="sidebar-brand-name">Bóveda</span>
                </div>

                <nav className="sidebar-nav">
                    {NAV_ITEMS.map(item => (
                        <button
                            key={item.id}
                            className={`sidebar-link ${activeTab === item.id ? 'active' : ''}`}
                            onClick={() => setActiveTab(item.id)}
                        >
                            <item.icon />
                            {item.label}
                        </button>
                    ))}
                </nav>

                <div className="sidebar-footer">
                    <div className="sidebar-user">
                        <div className="sidebar-user-avatar">{(username || '?').charAt(0).toUpperCase()}</div>
                        <span className="sidebar-user-name">{username}</span>
                    </div>
                    <button className="sidebar-logout" onClick={handleLogout}>
                        <LogoutIcon /> Cerrar sesión
                    </button>
                </div>
            </aside>

            <main className="main-content">
                {activeTab === 'vault' && <VaultView entries={entries} addEntry={addEntry} editEntry={editEntry} deleteEntry={deleteEntry} />}
                {activeTab === 'generator' && <GeneratorView />}
                {activeTab === 'settings' && <SettingsView />}
            </main>
        </div>
    );
}

// --- Vault View (list, like Google Password Manager) ---
function VaultView({ entries, addEntry, editEntry, deleteEntry }) {
    const [search, setSearch] = useState('');
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [form, setForm] = useState({ sitio: '', usuario: '', password: '', notas: '' });
    const [selectedId, setSelectedId] = useState(null);
    const [selectedGroupSite, setSelectedGroupSite] = useState(null);
    const [detailPasswordVisible, setDetailPasswordVisible] = useState(false);
    const [weakOnly, setWeakOnly] = useState(false);
    const [bannerDismissed, setBannerDismissed] = useState(false);
    const [groupPasswordVisible, setGroupPasswordVisible] = useState({});

    const selectedEntry = entries.find(e => e.id === selectedId) || null;
    const siblingCount = selectedEntry ? entries.filter(e => e.sitio === selectedEntry.sitio).length : 0;

    const stats = useMemo(() => {
        let weak = 0;
        entries.forEach(e => { if (calculateEntropy(e.password) < 40) weak++; });
        return { total: entries.length, weak };
    }, [entries]);

    const filtered = entries.filter(e => {
        const matchesSearch = e.sitio?.toLowerCase().includes(search.toLowerCase()) ||
            e.usuario?.toLowerCase().includes(search.toLowerCase());
        const matchesWeak = !weakOnly || calculateEntropy(e.password) < 40;
        return matchesSearch && matchesWeak;
    });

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
    function openDetail(entry) {
        setSelectedId(entry.id);
        setDetailPasswordVisible(false);
    }
    async function handleSubmit(e) {
        e.preventDefault();
        if (editingId) await editEntry(editingId, form);
        else await addEntry(form);
        setShowForm(false);
        showToast(editingId ? 'Entrada actualizada' : 'Entrada guardada');
    }
    async function handleDeleteEntry(entry) {
        if (confirm('¿Eliminar esta entrada permanentemente?')) {
            await deleteEntry(entry.id);
            if (selectedId === entry.id) setSelectedId(null);
            showToast('Entrada eliminada');
        }
    }
    function copyToClipboard(text, label) {
        navigator.clipboard.writeText(text);
        showToast(label || 'Copiado');
    }
    function openGroup(site) {
        setSelectedGroupSite(site);
    }

    // If the group we're viewing no longer has any entries (last one deleted/edited away), go back
    useEffect(() => {
        if (selectedGroupSite && !entries.some(e => (e.sitio || '').trim() === selectedGroupSite)) {
            setSelectedGroupSite(null);
        }
    }, [entries, selectedGroupSite]);

    // Group entries by site name — mirrors how Google Password Manager groups multiple
    // accounts for the same site into a single row
    const groupedFiltered = useMemo(() => {
        const map = new Map();
        filtered.forEach(e => {
            const key = (e.sitio || '').trim();
            if (!map.has(key)) map.set(key, []);
            map.get(key).push(e);
        });
        return Array.from(map.entries()).map(([site, items]) => ({ site, items }));
    }, [filtered]);

    // --- Edit / New entry form ---
    if (showForm) {
        return (
            <div>
                <div className="detail-header">
                    <button className="cyber-icon-button" onClick={() => setShowForm(false)} aria-label="Volver">
                        <ArrowLeftIcon />
                    </button>
                    <h1 className="page-title" style={{ margin: 0 }}>{editingId ? 'Editar entrada' : 'Nueva entrada'}</h1>
                </div>
                <div className="cyber-card detail-card">
                    <form onSubmit={handleSubmit} className="flex-col">
                        <div className="flex-row" style={{ gap: 16 }}>
                            <div style={{ flex: 1 }}>
                                <label className="text-muted" style={{ fontSize: 12, display: 'block', marginBottom: 5 }}>Sitio</label>
                                <input className="cyber-input" required value={form.sitio} onChange={e => setForm({ ...form, sitio: e.target.value })} />
                            </div>
                            <div style={{ flex: 1 }}>
                                <label className="text-muted" style={{ fontSize: 12, display: 'block', marginBottom: 5 }}>Usuario</label>
                                <input className="cyber-input" required value={form.usuario} onChange={e => setForm({ ...form, usuario: e.target.value })} />
                            </div>
                        </div>
                        <div>
                            <label className="text-muted" style={{ fontSize: 12, display: 'block', marginBottom: 5 }}>Contraseña</label>
                            <input className="cyber-input mono" required value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} />
                        </div>
                        <div>
                            <label className="text-muted" style={{ fontSize: 12, display: 'block', marginBottom: 5 }}>Notas (opcional)</label>
                            <input className="cyber-input" value={form.notas} onChange={e => setForm({ ...form, notas: e.target.value })} />
                        </div>
                        <div className="flex-row" style={{ marginTop: 6 }}>
                            <button type="submit" className="cyber-button">Guardar</button>
                            <button type="button" className="cyber-button outline" onClick={() => setShowForm(false)}>Cancelar</button>
                        </div>
                    </form>
                </div>
            </div>
        );
    }

    // --- Entry detail view ---
    if (selectedEntry) {
        const badge = getSecurityBadge(selectedEntry.password);
        return (
            <div>
                <div className="detail-header">
                    <button className="cyber-icon-button" onClick={() => setSelectedId(null)} aria-label="Volver">
                        <ArrowLeftIcon />
                    </button>
                    <SiteAvatar name={selectedEntry.sitio} />
                    <h1 className="page-title" style={{ margin: 0 }}>{selectedEntry.sitio}</h1>
                    <span className={`badge ${badge.class}`} style={{ marginLeft: 'auto' }}>{badge.label}</span>
                </div>

                <div className="cyber-card detail-card">
                    <div className="detail-grid">
                        <div className="detail-field">
                            <label>Nombre de usuario</label>
                            <div className="detail-value-row">
                                <span>{selectedEntry.usuario}</span>
                                <button className="cyber-icon-button" onClick={() => copyToClipboard(selectedEntry.usuario, 'Usuario copiado')} title="Copiar" aria-label="Copiar usuario">
                                    <CopyIcon />
                                </button>
                            </div>
                        </div>

                        <div className="detail-field">
                            <label>Sitio web</label>
                            <div className="detail-value-row">
                                <span className="mono">{selectedEntry.sitio}</span>
                            </div>
                        </div>

                        <div className="detail-field">
                            <label>Contraseña</label>
                            <div className="detail-value-row">
                                <span className="mono" style={{ letterSpacing: detailPasswordVisible ? 'normal' : '2px' }}>
                                    {detailPasswordVisible ? selectedEntry.password : '•'.repeat(Math.min(selectedEntry.password?.length || 10, 14))}
                                </span>
                                <div className="flex-row" style={{ gap: 2 }}>
                                    <button className="cyber-icon-button" onClick={() => setDetailPasswordVisible(v => !v)} title="Mostrar u ocultar" aria-label="Mostrar u ocultar contraseña">
                                        <EyeIcon closed={detailPasswordVisible} />
                                    </button>
                                    <button className="cyber-icon-button" onClick={() => copyToClipboard(selectedEntry.password, 'Contraseña copiada')} title="Copiar" aria-label="Copiar contraseña">
                                        <CopyIcon />
                                    </button>
                                </div>
                            </div>
                        </div>

                        <div className="detail-field">
                            <label>Nota</label>
                            <div className="detail-value-row">
                                <span className={selectedEntry.notas ? '' : 'text-muted'}>
                                    {selectedEntry.notas || 'No se ha añadido ninguna nota'}
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="detail-actions">
                        <button className="cyber-button outline" onClick={() => openEditForm(selectedEntry)}>
                            <EditIcon /> Editar
                        </button>
                        <button className="cyber-button danger" onClick={() => handleDeleteEntry(selectedEntry)}>
                            <TrashIcon /> Eliminar
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    // --- Grouped accounts view (multiple entries for the same site) ---
    if (selectedGroupSite) {
        const groupEntries = entries.filter(e => (e.sitio || '').trim() === selectedGroupSite);
        return (
            <div>
                <div className="detail-header">
                    <button className="cyber-icon-button" onClick={() => setSelectedGroupSite(null)} aria-label="Volver">
                        <ArrowLeftIcon />
                    </button>
                    <SiteAvatar name={selectedGroupSite} />
                    <h1 className="page-title" style={{ margin: 0 }}>{selectedGroupSite}</h1>
                    <span className="text-muted" style={{ marginLeft: 'auto', fontSize: 13.5 }}>
                        {groupEntries.length} cuenta{groupEntries.length !== 1 ? 's' : ''}
                    </span>
                </div>

                <div className="flex-col" style={{ gap: 16 }}>
                    {groupEntries.map(entry => {
                        const visible = !!groupPasswordVisible[entry.id];
                        const badge = getSecurityBadge(entry.password);
                        return (
                            <div key={entry.id} className="cyber-card detail-card">
                                <div className="flex-row space-between" style={{ marginBottom: 16 }}>
                                    <span className="entry-user" style={{ fontSize: 13.5 }}>{entry.usuario}</span>
                                    <span className={`badge ${badge.class}`}>{badge.label}</span>
                                </div>
                                <div className="detail-grid">
                                    <div className="detail-field">
                                        <label>Nombre de usuario</label>
                                        <div className="detail-value-row">
                                            <span>{entry.usuario}</span>
                                            <button className="cyber-icon-button" onClick={() => copyToClipboard(entry.usuario, 'Usuario copiado')} title="Copiar" aria-label="Copiar usuario">
                                                <CopyIcon />
                                            </button>
                                        </div>
                                    </div>

                                    <div className="detail-field">
                                        <label>Contraseña</label>
                                        <div className="detail-value-row">
                                            <span className="mono" style={{ letterSpacing: visible ? 'normal' : '2px' }}>
                                                {visible ? entry.password : '•'.repeat(Math.min(entry.password?.length || 10, 14))}
                                            </span>
                                            <div className="flex-row" style={{ gap: 2 }}>
                                                <button
                                                    className="cyber-icon-button"
                                                    onClick={() => setGroupPasswordVisible(v => ({ ...v, [entry.id]: !v[entry.id] }))}
                                                    title="Mostrar u ocultar"
                                                    aria-label="Mostrar u ocultar contraseña"
                                                >
                                                    <EyeIcon closed={visible} />
                                                </button>
                                                <button className="cyber-icon-button" onClick={() => copyToClipboard(entry.password, 'Contraseña copiada')} title="Copiar" aria-label="Copiar contraseña">
                                                    <CopyIcon />
                                                </button>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="detail-field" style={{ gridColumn: '1 / -1' }}>
                                        <label>Nota</label>
                                        <div className="detail-value-row">
                                            <span className={entry.notas ? '' : 'text-muted'}>
                                                {entry.notas || 'No se ha añadido ninguna nota'}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                <div className="detail-actions">
                                    <button className="cyber-button outline" onClick={() => openEditForm(entry)}>
                                        <EditIcon /> Editar
                                    </button>
                                    <button className="cyber-button danger" onClick={() => handleDeleteEntry(entry)}>
                                        <TrashIcon /> Eliminar
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        );
    }

    // --- List view ---
    return (
        <div>
            <h1 className="page-title">Contraseñas</h1>
            <p className="page-subtitle">
                {stats.total} guardada{stats.total !== 1 ? 's' : ''}
                {stats.weak > 0 && <> · <span style={{ color: 'var(--danger)' }}>{stats.weak} débil{stats.weak !== 1 ? 'es' : ''}</span></>}
            </p>

            {stats.weak > 0 && !bannerDismissed && !weakOnly && (
                <div className="review-banner">
                    <div className="review-banner-icon"><AlertIcon /></div>
                    <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 600, fontSize: 15, marginBottom: 4 }}>Revisión de contraseñas</div>
                        <p className="text-muted" style={{ margin: '0 0 12px', fontSize: 13.5, lineHeight: 1.5 }}>
                            Tienes {stats.weak} contraseña{stats.weak !== 1 ? 's' : ''} débil{stats.weak !== 1 ? 'es' : ''}. Refuérzalas para mejorar tu seguridad.
                        </p>
                        <button className="cyber-button" style={{ padding: '8px 16px', fontSize: 13 }} onClick={() => setWeakOnly(true)}>
                            Ver contraseñas débiles
                        </button>
                    </div>
                    <button className="cyber-icon-button" onClick={() => setBannerDismissed(true)} aria-label="Cerrar aviso">
                        <CloseIcon />
                    </button>
                </div>
            )}

            <div className="flex-row space-between" style={{ marginBottom: 22 }}>
                <div className="search-bar">
                    <SearchIcon />
                    <input
                        className="cyber-input pill"
                        type="text"
                        placeholder="Buscar sitio o usuario…"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
                <button className="cyber-button" onClick={openNewForm}>+ Añadir</button>
            </div>

            {weakOnly && (
                <button className="filter-chip" onClick={() => setWeakOnly(false)}>
                    Mostrando solo débiles <CloseIcon />
                </button>
            )}

            {groupedFiltered.length === 0 ? (
                <div className="empty-state">
                    <div className="empty-state-icon"><SearchIcon /></div>
                    <h3 style={{ margin: '0 0 4px', color: 'var(--text-primary)', fontFamily: 'var(--font-display)', fontSize: 16 }}>
                        {entries.length === 0 ? 'Tu bóveda está vacía' : 'Sin resultados'}
                    </h3>
                    <p style={{ margin: 0, fontSize: 13.5 }}>
                        {entries.length === 0 ? 'Añade tu primera contraseña para empezar.' : 'Prueba con otro término de búsqueda.'}
                    </p>
                </div>
            ) : (
                <div className="entry-list">
                    {groupedFiltered.map(group => (
                        <button
                            key={group.site}
                            className="entry-row-google"
                            onClick={() => group.items.length === 1 ? openDetail(group.items[0]) : openGroup(group.site)}
                        >
                            <SiteAvatar name={group.site} />
                            <div className="entry-info">
                                <div className="entry-site">{group.site}</div>
                                <div className="entry-user">
                                    {group.items.length === 1 ? group.items[0].usuario : `${group.items.length} cuentas`}
                                </div>
                            </div>
                            <ChevronRightIcon />
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}

// --- Generator View ---
function GeneratorView() {
    const getStored = (key, defaultVal) => {
        const v = localStorage.getItem(key);
        return v !== null ? JSON.parse(v) : defaultVal;
    };

    const [length, setLength] = useState(getStored('gen_length', 16));
    const [uppercase, setUppercase] = useState(getStored('gen_upper', true));
    const [lowercase, setLowercase] = useState(getStored('gen_lower', true));
    const [numbers, setNumbers] = useState(getStored('gen_numbers', true));
    const [symbols, setSymbols] = useState(getStored('gen_symbols', true));
    const [generated, setGenerated] = useState('');
    const [entropyBits, setEntropyBits] = useState(0);

    const generate = useCallback(() => {
        let chars = '';
        let poolSize = 0;
        if (uppercase) { chars += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'; poolSize += 26; }
        if (lowercase) { chars += 'abcdefghijklmnopqrstuvwxyz'; poolSize += 26; }
        if (numbers) { chars += '0123456789'; poolSize += 10; }
        if (symbols) { chars += '!@#$%^&*()_+~`|}{[]:;?><,./-='; poolSize += 33; }

        if (chars === '') {
            setGenerated('');
            setEntropyBits(0);
            return;
        }
        let pass = '';
        const randomValues = crypto.getRandomValues(new Uint32Array(length));
        for (let i = 0; i < length; i++) pass += chars[randomValues[i] % chars.length];
        setGenerated(pass);
        setEntropyBits(Math.round(length * Math.log2(poolSize)));
    }, [length, uppercase, lowercase, numbers, symbols]);

    useEffect(() => { generate(); }, [generate]);

    const badge = entropyBits < 40 ? { label: 'Débil', color: 'var(--danger)' } :
        entropyBits < 60 ? { label: 'Aceptable', color: 'var(--warning)' } :
            { label: 'Fuerte', color: 'var(--success)' };
    const percentage = Math.min((entropyBits / 100) * 100, 100);

    return (
        <div>
            <h1 className="page-title">Generador</h1>
            <p className="page-subtitle">Crea contraseñas aleatorias con alta entropía.</p>

            <div className="cyber-card" style={{ maxWidth: 640 }}>
                <div style={{ backgroundColor: 'var(--bg-input)', padding: 22, borderRadius: 'var(--radius-md)', marginBottom: 22, textAlign: 'center', border: '1px solid var(--border)' }}>
                    <div className="mono" style={{ fontSize: 22, wordBreak: 'break-all', color: 'var(--text-primary)', marginBottom: 20, minHeight: 30 }}>
                        {generated || 'Selecciona al menos un tipo de carácter'}
                    </div>
                    <div className="flex-row" style={{ justifyContent: 'center' }}>
                        <button className="cyber-button outline" onClick={generate}>Regenerar</button>
                        <button className="cyber-button" onClick={() => { navigator.clipboard.writeText(generated); showToast('Contraseña copiada'); }} disabled={!generated}>Copiar</button>
                    </div>
                </div>

                <div className="flex-col" style={{ gap: 22 }}>
                    <div>
                        <div className="flex-row space-between" style={{ marginBottom: 10 }}>
                            <span style={{ fontWeight: 600, fontSize: 14 }}>Longitud: {length}</span>
                        </div>
                        <input type="range" min="8" max="64" value={length} onChange={e => setLength(parseInt(e.target.value))} />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, backgroundColor: 'var(--bg-input)', padding: 16, borderRadius: 'var(--radius-md)' }}>
                        <label className="cyber-checkbox"><input type="checkbox" checked={uppercase} onChange={e => setUppercase(e.target.checked)} /> Mayúsculas</label>
                        <label className="cyber-checkbox"><input type="checkbox" checked={lowercase} onChange={e => setLowercase(e.target.checked)} /> Minúsculas</label>
                        <label className="cyber-checkbox"><input type="checkbox" checked={numbers} onChange={e => setNumbers(e.target.checked)} /> Números</label>
                        <label className="cyber-checkbox"><input type="checkbox" checked={symbols} onChange={e => setSymbols(e.target.checked)} /> Símbolos</label>
                    </div>

                    <div style={{ borderTop: '1px solid var(--border)', paddingTop: 18 }}>
                        <div className="flex-row space-between" style={{ marginBottom: 10 }}>
                            <span style={{ fontSize: 13.5 }}>Entropía: <strong className="mono" style={{ color: badge.color }}>{entropyBits} bits</strong></span>
                            <span style={{ color: badge.color, fontWeight: 600, fontSize: 13 }}>{badge.label}</span>
                        </div>
                        <div style={{ height: 6, width: '100%', backgroundColor: 'var(--bg-input)', borderRadius: 3, overflow: 'hidden' }}>
                            <div style={{ height: '100%', width: `${percentage}%`, backgroundColor: badge.color, transition: 'all 0.3s' }}></div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

// --- Settings View ---
function SettingsView() {
    const [autoLock, setAutoLock] = useState(localStorage.getItem('autoLock') || '15');
    const [timeLeft, setTimeLeft] = useState('');

    useEffect(() => {
        if (autoLock === 'never') { setTimeLeft('Desactivado'); return; }
        const interval = setInterval(() => {
            if (!window.autoLockExpiry) { setTimeLeft('Calculando…'); return; }
            const diff = window.autoLockExpiry - Date.now();
            if (diff <= 0) { setTimeLeft('00:00'); return; }
            const m = Math.floor(diff / 60000);
            const s = Math.floor((diff % 60000) / 1000);
            setTimeLeft(`${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`);
        }, 500);
        return () => clearInterval(interval);
    }, [autoLock]);

    function handleChangeAutoLock(value) {
        setAutoLock(value);
        localStorage.setItem('autoLock', value);
        window.dispatchEvent(new Event('mousemove'));
        showToast('Ajustes guardados');
    }

    return (
        <div>
            <h1 className="page-title">Ajustes</h1>
            <p className="page-subtitle">Controla la seguridad de tu sesión.</p>

            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 260px', gap: 20, alignItems: 'start' }}>
                <div className="cyber-card">
                    <h3 style={{ marginTop: 0, marginBottom: 6, fontFamily: 'var(--font-display)', fontSize: 15 }}>Bloqueo automático</h3>
                    <p className="text-muted" style={{ fontSize: 13, marginTop: 0, marginBottom: 16, lineHeight: 1.5 }}>
                        La sesión se cierra y la llave de cifrado se borra de la memoria tras el tiempo elegido de inactividad.
                    </p>
                    <select className="cyber-select" style={{ maxWidth: 260 }} value={autoLock} onChange={e => handleChangeAutoLock(e.target.value)}>
                        <option value="1">1 minuto</option>
                        <option value="5">5 minutos</option>
                        <option value="15">15 minutos</option>
                        <option value="never">Nunca</option>
                    </select>
                </div>

                <div className="cyber-card" style={{ textAlign: 'center' }}>
                    <div className="text-muted" style={{ fontSize: 12.5, marginBottom: 10 }}>Tiempo restante</div>
                    <div className="mono" style={{ fontSize: 34, color: 'var(--accent)' }}>{timeLeft}</div>
                </div>

                <div className="cyber-card" style={{ gridColumn: '1 / -1' }}>
                    <h3 style={{ marginTop: 0, marginBottom: 14, fontFamily: 'var(--font-display)', fontSize: 15 }}>Buenas prácticas</h3>
                    <ul className="text-muted" style={{ paddingLeft: 20, fontSize: 13.5, lineHeight: 1.7, margin: 0 }}>
                        <li>Nunca compartas tu contraseña maestra: es la única llave, nadie puede recuperarla por ti.</li>
                        <li>Usa contraseñas de alta entropía para los sitios más sensibles.</li>
                        <li>Cierra sesión manualmente si usas un dispositivo compartido o público.</li>
                    </ul>
                </div>
            </div>
        </div>
    );
}