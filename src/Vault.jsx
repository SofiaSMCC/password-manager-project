import { useState, useMemo, useEffect, useCallback } from 'react';
import { useVault } from './VaultContext';

// --- Icons ---
const EyeIcon = ({ closed }) => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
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
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
        <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
    </svg>
);
const EditIcon = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
    </svg>
);
const TrashIcon = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="3 6 5 6 21 6"></polyline>
        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
        <line x1="10" y1="11" x2="10" y2="17"></line>
        <line x1="14" y1="11" x2="14" y2="17"></line>
    </svg>
);

// --- Utility Functions ---
function calculateEntropy(password) {
    if (!password) return 0;
    let poolSize = 0;
    if (/[a-z]/.test(password)) poolSize += 26;
    if (/[A-Z]/.test(password)) poolSize += 26;
    if (/[0-9]/.test(password)) poolSize += 10;
    if (/[^a-zA-Z0-9]/.test(password)) poolSize += 33; 
    
    if (poolSize === 0) return 0;
    const entropy = password.length * Math.log2(poolSize);
    return Math.round(entropy);
}

function getSecurityBadge(password) {
    const bits = calculateEntropy(password);
    if (bits < 40) return { label: 'Débil', class: 'danger' };
    if (bits < 60) return { label: 'Aceptable', class: 'warning' };
    if (bits < 80) return { label: 'Fuerte', class: 'success' };
    return { label: 'Muy Fuerte', class: 'success' };
}

// --- Main Vault Component ---
export default function Vault() {
    const { username, entries, addEntry, editEntry, deleteEntry, handleLogout } = useVault();
    const [activeTab, setActiveTab] = useState('dashboard');

    return (
        <div style={{ maxWidth: '100%', margin: '0 auto', paddingBottom: 40 }}>
            <div className="flex-row space-between" style={{ marginBottom: 24, borderBottom: '1px solid var(--border)', paddingBottom: 16 }}>
                <div>
                    <h2 style={{ color: 'var(--accent)', margin: 0, letterSpacing: '1px' }}>BÓVEDA DE {username?.toUpperCase()}</h2>
                </div>
                <button className="cyber-button outline" onClick={handleLogout}>CERRAR SESIÓN</button>
            </div>

            <div className="cyber-tabs">
                <button className={`cyber-tab ${activeTab === 'dashboard' ? 'active' : ''}`} onClick={() => setActiveTab('dashboard')}>DASHBOARD</button>
                <button className={`cyber-tab ${activeTab === 'vault' ? 'active' : ''}`} onClick={() => setActiveTab('vault')}>BÓVEDA</button>
                <button className={`cyber-tab ${activeTab === 'generator' ? 'active' : ''}`} onClick={() => setActiveTab('generator')}>GENERADOR</button>
                <button className={`cyber-tab ${activeTab === 'settings' ? 'active' : ''}`} onClick={() => setActiveTab('settings')}>AJUSTES</button>
            </div>

            <div className="tab-content" style={{ animation: 'fadeIn 0.3s' }}>
                {activeTab === 'dashboard' && <DashboardView entries={entries} />}
                {activeTab === 'vault' && <VaultView entries={entries} addEntry={addEntry} editEntry={editEntry} deleteEntry={deleteEntry} />}
                {activeTab === 'generator' && <GeneratorView />}
                {activeTab === 'settings' && <SettingsView />}
            </div>
        </div>
    );
}

// --- Dashboard View ---
function DashboardView({ entries }) {
    const total = entries.length;
    let strong = 0;
    let weak = 0;

    entries.forEach(e => {
        const entropy = calculateEntropy(e.password);
        if (entropy >= 60) strong++;
        else if (entropy < 40) weak++;
    });

    const [lastSync, setLastSync] = useState(new Date().toLocaleTimeString());
    useEffect(() => {
        setLastSync(new Date().toLocaleTimeString());
    }, [entries]);

    const recent = [...entries].reverse().slice(0, 5);

    return (
        <div className="flex-col" style={{ gap: 24 }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
                <div className="cyber-card">
                    <div className="text-muted">Total Contraseñas</div>
                    <div style={{ fontSize: 32, color: 'var(--text-primary)', marginTop: 8 }}>{total}</div>
                </div>
                <div className="cyber-card">
                    <div className="text-muted">Contraseñas Fuertes</div>
                    <div style={{ fontSize: 32, color: 'var(--success)', marginTop: 8 }}>{strong}</div>
                </div>
                <div className="cyber-card">
                    <div className="text-muted">Contraseñas Débiles</div>
                    <div style={{ fontSize: 32, color: 'var(--danger)', marginTop: 8 }}>{weak}</div>
                </div>
                <div className="cyber-card">
                    <div className="text-muted">Última Sincronización</div>
                    <div style={{ fontSize: 24, color: 'var(--accent)', marginTop: 12 }}>{lastSync}</div>
                </div>
            </div>

            <div className="cyber-card">
                <h3 style={{ marginTop: 0, color: 'var(--text-primary)' }}>Accesos Recientes</h3>
                {recent.length === 0 ? <p className="text-muted">No hay contraseñas guardadas.</p> : (
                    <div className="flex-col" style={{ gap: 8 }}>
                        {recent.map(e => (
                            <div key={e.id} style={{ padding: 12, borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between' }}>
                                <span>{e.sitio}</span>
                                <span className="text-muted">{e.usuario}</span>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

// --- Vault View ---
function VaultView({ entries, addEntry, editEntry, deleteEntry }) {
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

    function togglePasswordVisibility(id) {
        setVisiblePasswords(prev => ({ ...prev, [id]: !prev[id] }));
    }

    function copyToClipboard(text) {
        navigator.clipboard.writeText(text);
        const toast = document.createElement('div');
        toast.innerText = '¡Copiado!';
        toast.style.position = 'fixed';
        toast.style.bottom = '20px';
        toast.style.right = '20px';
        toast.style.background = 'var(--accent)';
        toast.style.color = '#000';
        toast.style.padding = '8px 16px';
        toast.style.borderRadius = '4px';
        toast.style.zIndex = '9999';
        toast.style.fontWeight = 'bold';
        document.body.appendChild(toast);
        setTimeout(() => document.body.removeChild(toast), 2000);
    }

    return (
        <div>
            <div className="flex-row space-between" style={{ marginBottom: 24 }}>
                <input
                    className="cyber-input"
                    type="text"
                    placeholder="Buscar sitio, usuario..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    style={{ flex: 1, maxWidth: 400 }}
                />
                <button className="cyber-button" onClick={openNewForm}>+ NUEVA ENTRADA</button>
            </div>

            {showForm && (
                <div className="cyber-card" style={{ marginBottom: 24, borderColor: 'var(--accent)', boxShadow: '0 0 16px rgba(137, 208, 215, 0.2)' }}>
                    <h3 style={{ marginTop: 0, color: 'var(--accent)' }}>{editingId ? 'EDITAR ENTRADA' : 'NUEVA ENTRADA'}</h3>
                    <form onSubmit={handleSubmit} className="flex-col">
                        <div className="flex-row" style={{ gap: 16 }}>
                            <div style={{ flex: 1 }}>
                                <label className="text-muted" style={{ fontSize: 12, display: 'block', marginBottom: 4 }}>Sitio</label>
                                <input className="cyber-input" required value={form.sitio} onChange={e => setForm({...form, sitio: e.target.value})} />
                            </div>
                            <div style={{ flex: 1 }}>
                                <label className="text-muted" style={{ fontSize: 12, display: 'block', marginBottom: 4 }}>Usuario</label>
                                <input className="cyber-input" required value={form.usuario} onChange={e => setForm({...form, usuario: e.target.value})} />
                            </div>
                        </div>
                        <div>
                            <label className="text-muted" style={{ fontSize: 12, display: 'block', marginBottom: 4 }}>Contraseña</label>
                            <input className="cyber-input" required value={form.password} onChange={e => setForm({...form, password: e.target.value})} />
                        </div>
                        <div>
                            <label className="text-muted" style={{ fontSize: 12, display: 'block', marginBottom: 4 }}>Notas</label>
                            <input className="cyber-input" value={form.notas} onChange={e => setForm({...form, notas: e.target.value})} />
                        </div>
                        <div className="flex-row" style={{ marginTop: 16 }}>
                            <button type="submit" className="cyber-button">GUARDAR</button>
                            <button type="button" className="cyber-button outline" onClick={() => setShowForm(false)}>CANCELAR</button>
                        </div>
                    </form>
                </div>
            )}

            <div className="flex-col">
                {filtered.length === 0 && (
                    <div className="flex-col" style={{ alignItems: 'center', marginTop: 60, color: 'var(--text-secondary)' }}>
                        <div style={{ padding: 16, border: '1px solid var(--border)', borderRadius: '50%', marginBottom: 16, color: 'var(--border)' }}>
                            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round">
                                <circle cx="11" cy="11" r="8"></circle>
                                <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                                <line x1="11" y1="8" x2="11" y2="14"></line>
                                <line x1="8" y1="11" x2="14" y2="11"></line>
                            </svg>
                        </div>
                        <h3 style={{ margin: 0, color: 'var(--text-primary)' }}>No hay resultados</h3>
                        <p>No se encontraron contraseñas que coincidan con la búsqueda.</p>
                    </div>
                )}
                {filtered.map(entry => {
                    const badge = getSecurityBadge(entry.password);
                    return (
                        <div key={entry.id} className="vault-row">
                            <div style={{ flex: 2, minWidth: 150, overflow: 'hidden', paddingRight: 16 }}>
                                <div style={{ fontWeight: 'bold', color: 'var(--text-primary)', fontSize: 18, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{entry.sitio}</div>
                                <div className="text-muted" style={{ fontSize: 14, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{entry.usuario}</div>
                            </div>
                            
                            <div className="flex-row" style={{ flex: 3, background: 'var(--bg-primary)', padding: 8, borderRadius: 8 }}>
                                <div className="mono" style={{ flex: 1, letterSpacing: visiblePasswords[entry.id] ? 'normal' : '2px', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                    {visiblePasswords[entry.id] ? entry.password : '••••••••••••'}
                                </div>
                                <button className="cyber-icon-button" onClick={() => togglePasswordVisibility(entry.id)} title="Mostrar/Ocultar">
                                    <EyeIcon closed={visiblePasswords[entry.id]} />
                                </button>
                                <button className="cyber-icon-button" onClick={() => copyToClipboard(entry.password)} title="Copiar">
                                    <CopyIcon />
                                </button>
                            </div>

                            <div style={{ flex: 1, display: 'flex', justifyContent: 'center', minWidth: 100 }}>
                                <span className={`badge ${badge.class}`}>{badge.label}</span>
                            </div>

                            <div className="flex-row" style={{ flex: 1, justifyContent: 'flex-end', minWidth: 100 }}>
                                <button className="cyber-icon-button" onClick={() => openEditForm(entry)} title="Editar"><EditIcon /></button>
                                <button className="cyber-icon-button" onClick={() => { if(confirm('¿Eliminar esta entrada permanentemente?')) deleteEntry(entry.id); }} title="Eliminar" style={{ color: 'var(--danger)' }}><TrashIcon /></button>
                            </div>
                        </div>
                    );
                })}
            </div>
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

        const entropy = length * Math.log2(poolSize);
        setEntropyBits(Math.round(entropy));
    }, [length, uppercase, lowercase, numbers, symbols]);

    useEffect(() => {
        generate();
    }, [generate]);

    function copyToClipboard(text) {
        if (!text) return;
        navigator.clipboard.writeText(text);
        const toast = document.createElement('div');
        toast.innerText = '¡Contraseña Copiada!';
        toast.style.position = 'fixed';
        toast.style.bottom = '20px';
        toast.style.right = '20px';
        toast.style.background = 'var(--accent)';
        toast.style.color = '#000';
        toast.style.padding = '8px 16px';
        toast.style.borderRadius = '4px';
        toast.style.zIndex = '9999';
        toast.style.fontWeight = 'bold';
        document.body.appendChild(toast);
        setTimeout(() => document.body.removeChild(toast), 2000);
    }

    const badge = entropyBits < 40 ? { label: 'Débil', color: 'var(--danger)' } :
                  entropyBits < 60 ? { label: 'Aceptable', color: 'var(--warning)' } :
                  entropyBits < 80 ? { label: 'Fuerte', color: 'var(--success)' } :
                  { label: 'Muy Fuerte', color: 'var(--success)' };

    const percentage = Math.min((entropyBits / 100) * 100, 100);

    return (
        <div className="cyber-card" style={{ maxWidth: 700, margin: '0 auto' }}>
            <h3 style={{ marginTop: 0, color: 'var(--accent)' }}>Generador de Contraseñas</h3>
            
            <div style={{ backgroundColor: 'var(--bg-primary)', padding: 24, borderRadius: 8, marginBottom: 24, textAlign: 'center', border: '1px solid var(--border)' }}>
                <div className="mono" style={{ fontSize: 28, wordBreak: 'break-all', color: 'var(--text-primary)', marginBottom: 24, minHeight: 40 }}>
                    {generated || 'Selecciona al menos un tipo de caracter'}
                </div>
                <div className="flex-row" style={{ justifyContent: 'center' }}>
                    <button className="cyber-button outline" onClick={generate}>REGENERAR</button>
                    <button className="cyber-button" onClick={() => copyToClipboard(generated)}>COPIAR CONTRASEÑA</button>
                </div>
            </div>

            <div className="flex-col" style={{ gap: 24 }}>
                <div>
                    <div className="flex-row space-between" style={{ marginBottom: 12 }}>
                        <span style={{ fontWeight: 'bold' }}>Longitud: {length}</span>
                    </div>
                    <input type="range" min="8" max="64" value={length} onChange={e => setLength(parseInt(e.target.value))} />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, backgroundColor: 'var(--bg-primary)', padding: 16, borderRadius: 8 }}>
                    <label className="cyber-checkbox">
                        <input type="checkbox" checked={uppercase} onChange={e => setUppercase(e.target.checked)} /> Mayúsculas (A-Z)
                    </label>
                    <label className="cyber-checkbox">
                        <input type="checkbox" checked={lowercase} onChange={e => setLowercase(e.target.checked)} /> Minúsculas (a-z)
                    </label>
                    <label className="cyber-checkbox">
                        <input type="checkbox" checked={numbers} onChange={e => setNumbers(e.target.checked)} /> Números (0-9)
                    </label>
                    <label className="cyber-checkbox">
                        <input type="checkbox" checked={symbols} onChange={e => setSymbols(e.target.checked)} /> Símbolos (!@#$)
                    </label>
                </div>

                <div style={{ borderTop: '1px solid var(--border)', paddingTop: 24, marginTop: 8 }}>
                    <div className="flex-row space-between" style={{ marginBottom: 12 }}>
                        <span>Entropía Estimada: <strong style={{ color: badge.color, fontSize: 18 }}>{entropyBits} bits</strong></span>
                        <span style={{ color: badge.color, fontWeight: 'bold', fontSize: 16, textTransform: 'uppercase' }}>{badge.label}</span>
                    </div>
                    <div style={{ height: 8, width: '100%', backgroundColor: 'var(--bg-primary)', borderRadius: 4, overflow: 'hidden' }}>
                        <div style={{ height: '100%', width: `${percentage}%`, backgroundColor: badge.color, transition: 'all 0.3s' }}></div>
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
    
    const getStored = (key, defaultVal) => {
        const v = localStorage.getItem(key);
        return v !== null ? JSON.parse(v) : defaultVal;
    };
    const [genLength, setGenLength] = useState(getStored('gen_length', 16));
    const [genUpper, setGenUpper] = useState(getStored('gen_upper', true));
    const [genLower, setGenLower] = useState(getStored('gen_lower', true));
    const [genNumbers, setGenNumbers] = useState(getStored('gen_numbers', true));
    const [genSymbols, setGenSymbols] = useState(getStored('gen_symbols', true));

    useEffect(() => {
        if (autoLock === 'never') {
            setTimeLeft('Desactivado');
            return;
        }
        
        const interval = setInterval(() => {
            if (!window.autoLockExpiry) {
                setTimeLeft('Calculando...');
                return;
            }
            const diff = window.autoLockExpiry - Date.now();
            if (diff <= 0) {
                setTimeLeft('00:00');
            } else {
                const m = Math.floor(diff / 60000);
                const s = Math.floor((diff % 60000) / 1000);
                setTimeLeft(`${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`);
            }
        }, 500);
        return () => clearInterval(interval);
    }, [autoLock]);

    function handleSaveSettings() {
        localStorage.setItem('autoLock', autoLock);
        localStorage.setItem('gen_length', JSON.stringify(genLength));
        localStorage.setItem('gen_upper', JSON.stringify(genUpper));
        localStorage.setItem('gen_lower', JSON.stringify(genLower));
        localStorage.setItem('gen_numbers', JSON.stringify(genNumbers));
        localStorage.setItem('gen_symbols', JSON.stringify(genSymbols));
        
        window.dispatchEvent(new Event('mousemove')); // force timer reset

        const toast = document.createElement('div');
        toast.innerText = '¡Ajustes Guardados!';
        toast.style.position = 'fixed';
        toast.style.bottom = '20px';
        toast.style.right = '20px';
        toast.style.background = 'var(--success)';
        toast.style.color = '#000';
        toast.style.padding = '8px 16px';
        toast.style.borderRadius = '4px';
        toast.style.zIndex = '9999';
        toast.style.fontWeight = 'bold';
        document.body.appendChild(toast);
        setTimeout(() => document.body.removeChild(toast), 2000);
    }

    return (
        <div style={{ maxWidth: '100%' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 24 }}>
                {/* Columna Izquierda (60%) */}
                <div className="cyber-card" style={{ flex: '1 1 60%', minWidth: 300 }}>
                    <h3 style={{ marginTop: 0, marginBottom: 24, color: 'var(--accent)' }}>Ajustes del Sistema</h3>
                    
                    <div className="flex-col" style={{ gap: 32 }}>
                        <div>
                            <label className="text-muted" style={{ display: 'block', marginBottom: 8, fontWeight: 'bold' }}>Temporizador de Inactividad (Auto-Lock)</label>
                            <select className="cyber-select" value={autoLock} onChange={e => {
                                setAutoLock(e.target.value);
                                localStorage.setItem('autoLock', e.target.value);
                                window.dispatchEvent(new Event('mousemove'));
                            }}>
                                <option value="1">1 minuto</option>
                                <option value="5">5 minutos</option>
                                <option value="15">15 minutos</option>
                                <option value="never">Nunca</option>
                            </select>
                            <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 8, lineHeight: 1.5 }}>
                                El sistema borrará las llaves de la memoria RAM y cerrará la sesión automáticamente tras el tiempo de inactividad seleccionado.
                            </div>
                        </div>

                        <div>
                            <label className="text-muted" style={{ display: 'block', marginBottom: 16, fontWeight: 'bold' }}>Reglas por Defecto del Generador</label>
                            <div className="flex-col" style={{ gap: 16, backgroundColor: 'var(--bg-primary)', padding: 16, borderRadius: 8, border: '1px solid var(--border)' }}>
                                <div>
                                    <div className="flex-row space-between" style={{ marginBottom: 12 }}>
                                        <span style={{ fontWeight: 'bold' }}>Longitud Predeterminada: {genLength}</span>
                                    </div>
                                    <input type="range" min="8" max="64" value={genLength} onChange={e => setGenLength(parseInt(e.target.value))} />
                                </div>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                                    <label className="cyber-checkbox">
                                        <input type="checkbox" checked={genUpper} onChange={e => setGenUpper(e.target.checked)} /> Mayúsculas
                                    </label>
                                    <label className="cyber-checkbox">
                                        <input type="checkbox" checked={genLower} onChange={e => setGenLower(e.target.checked)} /> Minúsculas
                                    </label>
                                    <label className="cyber-checkbox">
                                        <input type="checkbox" checked={genNumbers} onChange={e => setGenNumbers(e.target.checked)} /> Números
                                    </label>
                                    <label className="cyber-checkbox">
                                        <input type="checkbox" checked={genSymbols} onChange={e => setGenSymbols(e.target.checked)} /> Símbolos
                                    </label>
                                </div>
                            </div>
                        </div>
                        
                        <button className="cyber-button" onClick={handleSaveSettings} style={{ alignSelf: 'flex-start' }}>GUARDAR AJUSTES</button>
                    </div>
                </div>

                {/* Columna Derecha (40%) */}
                <div style={{ flex: '1 1 35%', minWidth: 300, display: 'flex', flexDirection: 'column', gap: 24 }}>
                    <div className="cyber-card" style={{ textAlign: 'center', borderColor: 'var(--accent)', boxShadow: '0 0 16px rgba(137, 208, 215, 0.1)' }}>
                        <h4 style={{ color: 'var(--text-primary)', marginTop: 0 }}>Tiempo para Auto-Lock</h4>
                        <div className="mono" style={{ fontSize: 48, color: 'var(--accent)', margin: '16px 0', textShadow: '0 0 12px var(--accent-glow)' }}>
                            {timeLeft}
                        </div>
                        <p className="text-muted" style={{ fontSize: 12 }}>La sesión se cerrará automáticamente si no hay actividad.</p>
                    </div>

                    <div className="cyber-card">
                        <h4 style={{ color: 'var(--text-primary)', marginTop: 0 }}>Buenas Prácticas</h4>
                        <ul className="text-muted" style={{ paddingLeft: 20, fontSize: 14, lineHeight: 1.6, margin: 0 }}>
                            <li style={{ marginBottom: 8 }}>Nunca compartas tu <strong>Contraseña Maestra</strong>.</li>
                            <li style={{ marginBottom: 8 }}>Usa contraseñas de <strong>Alta Entropía</strong> para sitios críticos.</li>
                            <li style={{ marginBottom: 0 }}>Cierra sesión manualmente si usas un dispositivo público.</li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
}