import { useState, useMemo, useEffect, useCallback } from 'react';
import { useVault } from './VaultContext';
import { TextField, Switch } from './fields';
import { APP_NAME } from './config';
import { showToast, copyToClipboard } from './toast';
import SecurityView from './Security';
import {
    EyeIcon, CopyIcon, EditIcon, TrashIcon, SearchIcon, KeyIcon, WandIcon,
    SettingsIcon, LogoutIcon, LockIcon, ChevronRightIcon, ArrowLeftIcon,
    AlertIcon, CloseIcon, PlusIcon, RefreshIcon, ShieldCheckIcon, ShieldIcon, ClockIcon, CheckIcon,
} from './icons';

// ---------------------------------------------------------------------------
// Utilidades
// ---------------------------------------------------------------------------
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

function getStrength(bits) {
    if (bits < 40) return { label: 'Débil', tone: 'error', color: 'var(--error)' };
    if (bits < 60) return { label: 'Aceptable', tone: 'warning', color: 'var(--warning)' };
    return { label: 'Fuerte', tone: 'success', color: 'var(--success)' };
}

const CHARSETS = {
    upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
    lower: 'abcdefghijklmnopqrstuvwxyz',
    numbers: '0123456789',
    symbols: '!@#$%^&*()_+~`|}{[]:;?><,./-=',
};
const POOL_SIZES = { upper: 26, lower: 26, numbers: 10, symbols: 33 };

// Genera con crypto.getRandomValues (CSPRNG del navegador)
function generatePassword(length, opts) {
    let chars = '';
    let poolSize = 0;
    for (const key of Object.keys(CHARSETS)) {
        if (opts[key]) { chars += CHARSETS[key]; poolSize += POOL_SIZES[key]; }
    }
    if (!chars) return { password: '', bits: 0 };
    const randomValues = crypto.getRandomValues(new Uint32Array(length));
    let password = '';
    for (let i = 0; i < length; i++) password += chars[randomValues[i] % chars.length];
    return { password, bits: Math.round(length * Math.log2(poolSize)) };
}

// Color determinista por nombre: cada sitio tiene un avatar estable
function hashHue(str) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) hash = str.charCodeAt(i) + ((hash << 5) - hash);
    return Math.abs(hash) % 360;
}

function Avatar({ name, size = 'md' }) {
    const hue = hashHue(name || '?');
    return (
        <div className={`avatar ${size}`} style={{ background: `hsl(${hue}, 48%, 46%)` }}>
            {(name || '?').charAt(0).toUpperCase()}
        </div>
    );
}

function StrengthMeter({ bits }) {
    const s = getStrength(bits);
    return (
        <div className="strength">
            <div className="strength-head">
                <span>Seguridad: <strong style={{ color: s.color }}>{s.label}</strong></span>
                <span className="mono text-secondary">{bits} bits</span>
            </div>
            <div className="linear-meter">
                <div style={{ width: `${Math.min(bits / 100, 1) * 100}%`, background: s.color }} />
            </div>
        </div>
    );
}

function ConfirmDialog({ title, message, confirmLabel, onConfirm, onCancel }) {
    useEffect(() => {
        const onKey = (e) => { if (e.key === 'Escape') onCancel(); };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [onCancel]);

    return (
        <div className="scrim" onClick={onCancel}>
            <div className="dialog" role="alertdialog" aria-modal="true" aria-labelledby="dlg-title" onClick={e => e.stopPropagation()}>
                <h2 id="dlg-title" className="dialog-title">{title}</h2>
                <p className="dialog-text">{message}</p>
                <div className="dialog-actions">
                    <button className="btn btn-text" onClick={onCancel} autoFocus>Cancelar</button>
                    <button className="btn btn-text danger" onClick={onConfirm}>{confirmLabel}</button>
                </div>
            </div>
        </div>
    );
}

const NAV_ITEMS = [
    { id: 'vault', label: 'Contraseñas', icon: KeyIcon },
    { id: 'generator', label: 'Generador', icon: WandIcon },
    { id: 'security', label: 'Seguridad', icon: ShieldIcon },
    { id: 'settings', label: 'Ajustes', icon: SettingsIcon },
];

// ---------------------------------------------------------------------------
// Estructura principal
// ---------------------------------------------------------------------------
export default function Vault() {
    const { username, entries, addEntry, editEntry, deleteEntry, handleLogout } = useVault();
    const [activeTab, setActiveTab] = useState('vault');

    return (
        <div className="app">
            <header className="topbar">
                <div className="topbar-brand">
                    <div className="brand-mark sm"><LockIcon size={16} stroke={2.4} /></div>
                    <span>{APP_NAME}</span>
                </div>
                <div className="topbar-right">
                    <button className="icon-btn" onClick={handleLogout} title="Cerrar sesión" aria-label="Cerrar sesión">
                        <LogoutIcon size={20} />
                    </button>
                    <div title={username}><Avatar name={username} size="sm" /></div>
                </div>
            </header>

            <div className="layout">
                <nav className="drawer">
                    {NAV_ITEMS.map(item => (
                        <button
                            key={item.id}
                            className={`drawer-item ${activeTab === item.id ? 'active' : ''}`}
                            onClick={() => setActiveTab(item.id)}
                            aria-current={activeTab === item.id ? 'page' : undefined}
                        >
                            <item.icon size={20} />
                            {item.label}
                        </button>
                    ))}
                </nav>

                <main className="main">
                    <div className="page" key={activeTab}>
                        {activeTab === 'vault' && <VaultView entries={entries} addEntry={addEntry} editEntry={editEntry} deleteEntry={deleteEntry} />}
                        {activeTab === 'generator' && <GeneratorView />}
                        {activeTab === 'security' && <SecurityView />}
                        {activeTab === 'settings' && <SettingsView />}
                    </div>
                </main>
            </div>

            <nav className="bottom-nav">
                {NAV_ITEMS.map(item => (
                    <button
                        key={item.id}
                        className={activeTab === item.id ? 'active' : ''}
                        onClick={() => setActiveTab(item.id)}
                    >
                        <span className="bottom-nav-pill"><item.icon size={20} /></span>
                        {item.label}
                    </button>
                ))}
            </nav>
        </div>
    );
}

// ---------------------------------------------------------------------------
// Fila de detalle (etiqueta + valor + acciones)
// ---------------------------------------------------------------------------
function InfoRow({ label, children, actions }) {
    return (
        <div className="info-row">
            <div className="info-main">
                <div className="info-label">{label}</div>
                <div className="info-value">{children}</div>
            </div>
            {actions && <div className="info-actions">{actions}</div>}
        </div>
    );
}

function EntryCard({ entry, visible, onToggleVisible, onEdit, onDelete, showSite = true }) {
    return (
        <div className="card">
            <InfoRow
                label="Nombre de usuario"
                actions={
                    <button className="icon-btn" onClick={() => copyToClipboard(entry.usuario, 'Usuario copiado')} title="Copiar" aria-label="Copiar usuario">
                        <CopyIcon size={18} />
                    </button>
                }
            >
                {entry.usuario}
            </InfoRow>

            <InfoRow
                label="Contraseña"
                actions={
                    <>
                        <button className="icon-btn" onClick={onToggleVisible} title={visible ? 'Ocultar' : 'Mostrar'} aria-label="Mostrar u ocultar contraseña">
                            <EyeIcon closed={visible} size={18} />
                        </button>
                        <button className="icon-btn" onClick={() => copyToClipboard(entry.password, 'Contraseña copiada')} title="Copiar" aria-label="Copiar contraseña">
                            <CopyIcon size={18} />
                        </button>
                    </>
                }
            >
                <span className="mono password-value">
                    {visible ? entry.password : '•'.repeat(Math.min(entry.password?.length || 10, 16))}
                </span>
            </InfoRow>

            {showSite && <InfoRow label="Sitio">{entry.sitio}</InfoRow>}

            <InfoRow label="Nota">
                <span className={entry.notas ? 'note-value' : 'text-secondary'}>{entry.notas || 'Sin notas'}</span>
            </InfoRow>

            <div className="card-section">
                <StrengthMeter bits={calculateEntropy(entry.password)} />
            </div>

            <div className="card-actions">
                <button className="btn btn-outlined" onClick={onEdit}><EditIcon size={16} /> Editar</button>
                <button className="btn btn-text danger" onClick={onDelete}><TrashIcon size={16} /> Eliminar</button>
            </div>
        </div>
    );
}

// ---------------------------------------------------------------------------
// Vista: Contraseñas
// ---------------------------------------------------------------------------
function VaultView({ entries, addEntry, editEntry, deleteEntry }) {
    const [search, setSearch] = useState('');
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [form, setForm] = useState({ sitio: '', usuario: '', password: '', notas: '' });
    const [formPasswordVisible, setFormPasswordVisible] = useState(false);
    const [saving, setSaving] = useState(false);
    const [selectedId, setSelectedId] = useState(null);
    const [selectedGroupSite, setSelectedGroupSite] = useState(null);
    const [detailPasswordVisible, setDetailPasswordVisible] = useState(false);
    const [weakOnly, setWeakOnly] = useState(false);
    const [groupPasswordVisible, setGroupPasswordVisible] = useState({});
    const [pendingDelete, setPendingDelete] = useState(null);

    const selectedEntry = entries.find(e => e.id === selectedId) || null;

    const weakCount = useMemo(
        () => entries.filter(e => calculateEntropy(e.password) < 40).length,
        [entries]
    );

    const filtered = entries.filter(e => {
        const matchesSearch = e.sitio?.toLowerCase().includes(search.toLowerCase()) ||
            e.usuario?.toLowerCase().includes(search.toLowerCase());
        const matchesWeak = !weakOnly || calculateEntropy(e.password) < 40;
        return matchesSearch && matchesWeak;
    });

    function openNewForm() {
        setForm({ sitio: '', usuario: '', password: '', notas: '' });
        setEditingId(null);
        setFormPasswordVisible(false);
        setShowForm(true);
    }
    function openEditForm(entry) {
        setForm({ sitio: entry.sitio, usuario: entry.usuario, password: entry.password, notas: entry.notas || '' });
        setEditingId(entry.id);
        setFormPasswordVisible(false);
        setShowForm(true);
    }
    function openDetail(entry) {
        setSelectedId(entry.id);
        setDetailPasswordVisible(false);
    }
    async function handleSubmit(e) {
        e.preventDefault();
        setSaving(true);
        try {
            if (editingId) await editEntry(editingId, form);
            else await addEntry(form);
            setShowForm(false);
            showToast(editingId ? 'Contraseña actualizada' : 'Contraseña guardada');
        } finally {
            setSaving(false);
        }
    }
    async function confirmDelete() {
        const entry = pendingDelete;
        setPendingDelete(null);
        await deleteEntry(entry.id);
        if (selectedId === entry.id) setSelectedId(null);
        showToast('Contraseña eliminada');
    }
    const cancelDelete = useCallback(() => setPendingDelete(null), []);

    function fillGenerated() {
        const { password } = generatePassword(20, { upper: true, lower: true, numbers: true, symbols: true });
        setForm(f => ({ ...f, password }));
        setFormPasswordVisible(true);
    }

    // Si el grupo que vemos se queda sin entradas, regresamos a la lista
    useEffect(() => {
        if (selectedGroupSite && !entries.some(e => (e.sitio || '').trim() === selectedGroupSite)) {
            setSelectedGroupSite(null);
        }
    }, [entries, selectedGroupSite]);

    // Agrupa entradas por sitio (varias cuentas del mismo sitio = una fila)
    const groupedFiltered = useMemo(() => {
        const map = new Map();
        filtered.forEach(e => {
            const key = (e.sitio || '').trim();
            if (!map.has(key)) map.set(key, []);
            map.get(key).push(e);
        });
        return Array.from(map.entries())
            .map(([site, items]) => ({ site, items }))
            .sort((a, b) => a.site.localeCompare(b.site, 'es', { sensitivity: 'base' }));
    }, [filtered]);

    const dialog = pendingDelete && (
        <ConfirmDialog
            title="¿Eliminar contraseña?"
            message={<>Se eliminará la contraseña de <strong>{pendingDelete.usuario}</strong> en <strong>{pendingDelete.sitio}</strong>. Esta acción no se puede deshacer.</>}
            confirmLabel="Eliminar"
            onConfirm={confirmDelete}
            onCancel={cancelDelete}
        />
    );

    // --- Formulario ---
    if (showForm) {
        return (
            <div>
                <div className="page-head">
                    <button className="icon-btn" onClick={() => setShowForm(false)} aria-label="Volver"><ArrowLeftIcon size={20} /></button>
                    <h1 className="page-title">{editingId ? 'Editar contraseña' : 'Añadir contraseña'}</h1>
                </div>

                <form className="card card-padded form" onSubmit={handleSubmit}>
                    <TextField id="f-site" label="Sitio" required value={form.sitio} onChange={e => setForm({ ...form, sitio: e.target.value })} autoFocus />
                    <TextField id="f-user" label="Nombre de usuario" required value={form.usuario} onChange={e => setForm({ ...form, usuario: e.target.value })} />
                    <TextField
                        id="f-pass"
                        label="Contraseña"
                        type={formPasswordVisible ? 'text' : 'password'}
                        required
                        value={form.password}
                        onChange={e => setForm({ ...form, password: e.target.value })}
                        autoComplete="new-password"
                        inputClassName="mono"
                        trailing={
                            <>
                                <button type="button" className="icon-btn" onClick={fillGenerated} title="Generar contraseña segura" aria-label="Generar contraseña segura">
                                    <WandIcon size={18} />
                                </button>
                                <button type="button" className="icon-btn" onClick={() => setFormPasswordVisible(v => !v)} title="Mostrar u ocultar" aria-label="Mostrar u ocultar contraseña">
                                    <EyeIcon closed={formPasswordVisible} size={18} />
                                </button>
                            </>
                        }
                    />
                    {form.password && <StrengthMeter bits={calculateEntropy(form.password)} />}
                    <TextField id="f-notes" label="Nota (opcional)" multiline rows={3} value={form.notas} onChange={e => setForm({ ...form, notas: e.target.value })} />

                    <div className="form-actions">
                        <button type="button" className="btn btn-text" onClick={() => setShowForm(false)}>Cancelar</button>
                        <button type="submit" className="btn btn-filled" disabled={saving}>{saving ? 'Guardando…' : 'Guardar'}</button>
                    </div>
                </form>
            </div>
        );
    }

    // --- Detalle de una entrada ---
    if (selectedEntry) {
        return (
            <div>
                <div className="page-head">
                    <button className="icon-btn" onClick={() => setSelectedId(null)} aria-label="Volver"><ArrowLeftIcon size={20} /></button>
                    <Avatar name={selectedEntry.sitio} />
                    <h1 className="page-title ellipsis">{selectedEntry.sitio}</h1>
                </div>
                <EntryCard
                    entry={selectedEntry}
                    visible={detailPasswordVisible}
                    onToggleVisible={() => setDetailPasswordVisible(v => !v)}
                    onEdit={() => openEditForm(selectedEntry)}
                    onDelete={() => setPendingDelete(selectedEntry)}
                />
                {dialog}
            </div>
        );
    }

    // --- Varias cuentas del mismo sitio ---
    if (selectedGroupSite) {
        const groupEntries = entries.filter(e => (e.sitio || '').trim() === selectedGroupSite);
        return (
            <div>
                <div className="page-head">
                    <button className="icon-btn" onClick={() => setSelectedGroupSite(null)} aria-label="Volver"><ArrowLeftIcon size={20} /></button>
                    <Avatar name={selectedGroupSite} />
                    <div className="ellipsis">
                        <h1 className="page-title ellipsis">{selectedGroupSite}</h1>
                        <div className="text-secondary small">{groupEntries.length} cuentas</div>
                    </div>
                </div>
                <div className="stack">
                    {groupEntries.map(entry => (
                        <EntryCard
                            key={entry.id}
                            entry={entry}
                            showSite={false}
                            visible={!!groupPasswordVisible[entry.id]}
                            onToggleVisible={() => setGroupPasswordVisible(v => ({ ...v, [entry.id]: !v[entry.id] }))}
                            onEdit={() => openEditForm(entry)}
                            onDelete={() => setPendingDelete(entry)}
                        />
                    ))}
                </div>
                {dialog}
            </div>
        );
    }

    // --- Lista ---
    return (
        <div>
            <h1 className="page-title">Contraseñas</h1>
            <p className="page-subtitle">Tus contraseñas se cifran en este dispositivo antes de guardarse.</p>

            {entries.length > 0 && (
                <button
                    className={`checkup ${weakCount ? 'warn' : 'ok'}`}
                    onClick={() => weakCount && setWeakOnly(true)}
                    disabled={!weakCount}
                >
                    <span className="checkup-icon">{weakCount ? <AlertIcon size={20} /> : <ShieldCheckIcon size={20} />}</span>
                    <span className="checkup-text">
                        <span className="checkup-title">Revisión de contraseñas</span>
                        <span className="checkup-sub">
                            {weakCount
                                ? `${weakCount} contraseña${weakCount !== 1 ? 's' : ''} débil${weakCount !== 1 ? 'es' : ''}`
                                : 'No se encontraron contraseñas débiles'}
                        </span>
                    </span>
                    {weakCount > 0 && <ChevronRightIcon size={20} />}
                </button>
            )}

            <div className="toolbar">
                <div className="search">
                    <SearchIcon size={18} />
                    <input
                        type="text"
                        placeholder="Buscar contraseñas"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        aria-label="Buscar contraseñas"
                    />
                    {search && (
                        <button className="icon-btn sm" onClick={() => setSearch('')} aria-label="Limpiar búsqueda"><CloseIcon size={16} /></button>
                    )}
                </div>
                <button className="btn btn-filled" onClick={openNewForm}><PlusIcon size={18} /> Añadir</button>
            </div>

            {weakOnly && (
                <button className="chip" onClick={() => setWeakOnly(false)}>
                    <CheckIcon size={14} /> Solo débiles <CloseIcon size={14} />
                </button>
            )}

            {groupedFiltered.length === 0 ? (
                <div className="empty">
                    <div className="empty-icon">{entries.length === 0 ? <KeyIcon size={28} /> : <SearchIcon size={26} />}</div>
                    <h3>{entries.length === 0 ? 'Aún no tienes contraseñas' : 'Sin resultados'}</h3>
                    <p>{entries.length === 0 ? 'Las contraseñas que guardes aparecerán aquí.' : 'Prueba con otro término de búsqueda.'}</p>
                </div>
            ) : (
                <>
                    <div className="list-caption">
                        {groupedFiltered.length} sitio{groupedFiltered.length !== 1 ? 's' : ''}
                    </div>
                    <div className="list">
                        {groupedFiltered.map(group => {
                            const single = group.items.length === 1 ? group.items[0] : null;
                            const isWeak = group.items.some(e => calculateEntropy(e.password) < 40);
                            return (
                                <button
                                    key={group.site}
                                    className="list-item"
                                    onClick={() => single ? openDetail(single) : setSelectedGroupSite(group.site)}
                                >
                                    <Avatar name={group.site} />
                                    <span className="list-text">
                                        <span className="list-title">{group.site}</span>
                                        <span className="list-sub">{single ? single.usuario : `${group.items.length} cuentas`}</span>
                                    </span>
                                    {isWeak && <span className="weak-tag">Débil</span>}
                                    <ChevronRightIcon size={20} />
                                </button>
                            );
                        })}
                    </div>
                </>
            )}
            {dialog}
        </div>
    );
}

// ---------------------------------------------------------------------------
// Vista: Generador
// ---------------------------------------------------------------------------
const OPTION_DEFS = [
    { key: 'upper', storage: 'gen_upper', label: 'Mayúsculas', sample: 'A-Z' },
    { key: 'lower', storage: 'gen_lower', label: 'Minúsculas', sample: 'a-z' },
    { key: 'numbers', storage: 'gen_numbers', label: 'Números', sample: '0-9' },
    { key: 'symbols', storage: 'gen_symbols', label: 'Símbolos', sample: '!@#$' },
];

function GeneratorView() {
    const getStored = (key, defaultVal) => {
        const v = localStorage.getItem(key);
        return v !== null ? JSON.parse(v) : defaultVal;
    };

    const [length, setLength] = useState(getStored('gen_length', 16));
    const [opts, setOpts] = useState(() => Object.fromEntries(OPTION_DEFS.map(o => [o.key, getStored(o.storage, true)])));
    const [generated, setGenerated] = useState('');
    const [entropyBits, setEntropyBits] = useState(0);

    const generate = useCallback(() => {
        const { password, bits } = generatePassword(length, opts);
        setGenerated(password);
        setEntropyBits(bits);
    }, [length, opts]);

    useEffect(() => { generate(); }, [generate]);

    useEffect(() => {
        localStorage.setItem('gen_length', JSON.stringify(length));
        OPTION_DEFS.forEach(o => localStorage.setItem(o.storage, JSON.stringify(opts[o.key])));
    }, [length, opts]);

    const fill = ((length - 8) / (64 - 8)) * 100;

    return (
        <div>
            <h1 className="page-title">Generador</h1>
            <p className="page-subtitle">Crea contraseñas aleatorias y seguras.</p>

            <div className="card card-padded">
                <div className="gen-output mono" aria-live="polite">
                    {generated || <span className="text-secondary gen-empty">Activa al menos un tipo de carácter</span>}
                </div>
                {generated && <StrengthMeter bits={entropyBits} />}
                <div className="gen-actions">
                    <button className="btn btn-outlined" onClick={generate} disabled={!generated}><RefreshIcon size={16} /> Regenerar</button>
                    <button className="btn btn-filled" onClick={() => copyToClipboard(generated, 'Contraseña copiada')} disabled={!generated}>
                        <CopyIcon size={16} /> Copiar
                    </button>
                </div>
            </div>

            <h2 className="section-title">Opciones</h2>
            <div className="card">
                <div className="setting-row">
                    <div className="setting-text">
                        <div className="setting-title">Longitud</div>
                        <input
                            type="range"
                            min="8"
                            max="64"
                            value={length}
                            onChange={e => setLength(parseInt(e.target.value))}
                            style={{ '--fill': `${fill}%` }}
                            aria-label="Longitud de la contraseña"
                        />
                    </div>
                    <span className="length-value mono">{length}</span>
                </div>
                {OPTION_DEFS.map(o => (
                    <button
                        key={o.key}
                        className="setting-row clickable"
                        role="switch"
                        aria-checked={opts[o.key]}
                        onClick={() => setOpts(prev => ({ ...prev, [o.key]: !prev[o.key] }))}
                    >
                        <span className="setting-text">
                            <span className="setting-title">{o.label}</span>
                            <span className="setting-sub mono">{o.sample}</span>
                        </span>
                        <Switch checked={opts[o.key]} />
                    </button>
                ))}
            </div>
        </div>
    );
}

// ---------------------------------------------------------------------------
// Vista: Ajustes
// ---------------------------------------------------------------------------
const AUTOLOCK_OPTIONS = [
    { value: '1', label: '1 min' },
    { value: '5', label: '5 min' },
    { value: '15', label: '15 min' },
    { value: 'never', label: 'Nunca' },
];

const SECURITY_INFO = [
    { title: 'Derivación de llave', sub: 'Argon2id · 64 MB de memoria · 3 iteraciones' },
    { title: 'Cifrado', sub: 'AES-256-GCM con nonce aleatorio de 96 bits' },
    { title: 'Sal', sub: '128 bits aleatorios, única por usuario' },
    { title: 'Servidor', sub: 'Solo guarda tus datos cifrados; nunca ve tu contraseña maestra' },
];

function SettingsView() {
    const [autoLock, setAutoLock] = useState(localStorage.getItem('autoLock') || '15');
    const [timeLeft, setTimeLeft] = useState('');

    useEffect(() => {
        if (autoLock === 'never') { setTimeLeft(''); return; }
        const tick = () => {
            if (!window.autoLockExpiry) return;
            const diff = Math.max(window.autoLockExpiry - Date.now(), 0);
            const m = Math.floor(diff / 60000);
            const s = Math.floor((diff % 60000) / 1000);
            setTimeLeft(`${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`);
        };
        tick();
        const interval = setInterval(tick, 500);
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

            <h2 className="section-title">Bloqueo automático</h2>
            <div className="card card-padded">
                <p className="setting-desc">
                    Tras este tiempo sin actividad se cierra la sesión y la llave de cifrado se borra de la memoria.
                </p>
                <div className="segmented" role="radiogroup" aria-label="Bloqueo automático">
                    {AUTOLOCK_OPTIONS.map(o => (
                        <button
                            key={o.value}
                            role="radio"
                            aria-checked={autoLock === o.value}
                            className={autoLock === o.value ? 'active' : ''}
                            onClick={() => handleChangeAutoLock(o.value)}
                        >
                            {autoLock === o.value && <CheckIcon size={14} />}
                            {o.label}
                        </button>
                    ))}
                </div>
                <div className="lock-status">
                    <ClockIcon size={16} />
                    {autoLock === 'never'
                        ? 'El bloqueo automático está desactivado'
                        : <>Se bloqueará en <strong className="mono">{timeLeft || '…'}</strong></>}
                </div>
            </div>

            <h2 className="section-title">Cómo se protegen tus datos</h2>
            <div className="card">
                {SECURITY_INFO.map(item => (
                    <div key={item.title} className="setting-row">
                        <span className="setting-icon"><LockIcon size={16} stroke={2} /></span>
                        <span className="setting-text">
                            <span className="setting-title">{item.title}</span>
                            <span className="setting-sub">{item.sub}</span>
                        </span>
                    </div>
                ))}
            </div>

            <h2 className="section-title">Consejos</h2>
            <div className="card">
                <div className="setting-row"><span className="setting-text"><span className="setting-sub strong">Nunca compartas tu contraseña maestra: es la única llave y nadie puede recuperarla por ti.</span></span></div>
                <div className="setting-row"><span className="setting-text"><span className="setting-sub strong">Usa contraseñas de más de 60 bits de entropía para tus cuentas más importantes.</span></span></div>
                <div className="setting-row"><span className="setting-text"><span className="setting-sub strong">Cierra sesión si usas un dispositivo compartido o público.</span></span></div>
            </div>
        </div>
    );
}
