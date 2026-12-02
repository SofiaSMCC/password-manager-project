import { useState, useMemo, useEffect } from 'react';
import QRCode from 'qrcode';
import { useVault } from './VaultContext';
import { TextField, CodeInput } from './fields';
import { APP_NAME } from './config';
import { REQUIREMENTS, countMet } from './passwordRules';
import { showToast, copyToClipboard } from './toast';
import {
    generateTotpSecret, verifyTotp, buildOtpauthUri,
    getTotpSecret, saveTotpSecret, removeTotpSecret,
} from './totp';
import {
    KeyIcon, ShieldCheckIcon, ChevronRightIcon, ArrowLeftIcon,
    CheckIcon, AlertIcon, CopyIcon,
} from './icons';

export default function SecurityView() {
    const { username } = useVault();
    const [view, setView] = useState('menu');
    const [twoFactorOn, setTwoFactorOn] = useState(() => !!getTotpSecret(username));

    if (view === 'password') {
        return <ChangePassword twoFactorOn={twoFactorOn} onBack={() => setView('menu')} />;
    }
    if (view === '2fa') {
        return <TwoFactor enabled={twoFactorOn} setEnabled={setTwoFactorOn} onBack={() => setView('menu')} />;
    }

    return (
        <div>
            <h1 className="page-title">Seguridad</h1>
            <p className="page-subtitle">Administra cómo inicias sesión en {APP_NAME}.</p>

            <h2 className="section-title">Cómo inicias sesión</h2>
            <div className="card">
                <button className="setting-row clickable" onClick={() => setView('password')}>
                    <span className="setting-icon"><KeyIcon size={18} /></span>
                    <span className="setting-text">
                        <span className="setting-title">Contraseña maestra</span>
                        <span className="setting-sub">Cámbiala si crees que alguien más la conoce</span>
                    </span>
                    <ChevronRightIcon size={20} />
                </button>
                <button className="setting-row clickable" onClick={() => setView('2fa')}>
                    <span className="setting-icon"><ShieldCheckIcon size={18} /></span>
                    <span className="setting-text">
                        <span className="setting-title">Verificación en dos pasos</span>
                        <span className="setting-sub">
                            {twoFactorOn
                                ? <span className="status on"><CheckIcon size={13} /> Activada · App autenticadora</span>
                                : <span className="status">Desactivada</span>}
                        </span>
                    </span>
                    <ChevronRightIcon size={20} />
                </button>
            </div>

            {!twoFactorOn && (
                <div className="tip-card">
                    <ShieldCheckIcon size={20} />
                    <div>
                        <div className="tip-card-title">Protege más tu cuenta</div>
                        <div className="tip-card-text">
                            Con la verificación en dos pasos, además de tu contraseña se te pedirá un código de tu teléfono.
                        </div>
                        <button className="btn btn-text tip-card-btn" onClick={() => setView('2fa')}>Activar ahora</button>
                    </div>
                </div>
            )}
        </div>
    );
}

// ---------------------------------------------------------------------------
// Cambiar contraseña maestra
// ---------------------------------------------------------------------------
function ChangePassword({ twoFactorOn, onBack }) {
    const { changeMasterPassword } = useVault();
    const [current, setCurrent] = useState('');
    const [next, setNext] = useState('');
    const [confirm, setConfirm] = useState('');
    const [code, setCode] = useState('');
    const [show, setShow] = useState(false);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState(null);
    const [result, setResult] = useState(null);

    const met = useMemo(() => countMet(next), [next]);
    const matches = next === confirm;
    const sameAsCurrent = next && next === current;
    const canSubmit = !busy && current && met === REQUIREMENTS.length && matches && !sameAsCurrent
        && (!twoFactorOn || code.length === 6);
    const pct = (met / REQUIREMENTS.length) * 100;
    const color = met <= 2 ? 'var(--error)' : met <= 4 ? 'var(--warning)' : 'var(--success)';

    async function handleSubmit(e) {
        e.preventDefault();
        setBusy(true);
        setError(null);
        try {
            const r = await changeMasterPassword(current, next, code);
            setResult(r);
            setCurrent(''); setNext(''); setConfirm(''); setCode('');
            showToast('Contraseña actualizada');
        } catch (err) {
            setError(err.message);
            setCode('');
        } finally {
            setBusy(false);
        }
    }

    return (
        <div>
            <div className="page-head">
                <button className="icon-btn" onClick={onBack} aria-label="Volver"><ArrowLeftIcon size={20} /></button>
                <h1 className="page-title">Contraseña maestra</h1>
            </div>

            {result ? (
                <div className="card card-padded">
                    <div className="result">
                        <div className="result-icon"><CheckIcon size={28} stroke={2.5} /></div>
                        <h2 className="result-title">Contraseña cambiada</h2>
                        <p className="result-text">
                            Se derivó una llave nueva con Argon2id y tu bóveda se volvió a cifrar con ella.
                        </p>
                        {result.simulated && (
                            <div className="notice warning">
                                <AlertIcon size={16} />
                                <span>
                                    <strong>Modo demostración:</strong> el servidor todavía no admite este cambio, así que no se guardó.
                                    Para iniciar sesión sigue usando tu contraseña anterior.
                                </span>
                            </div>
                        )}
                        <button className="btn btn-filled" onClick={onBack}>Listo</button>
                    </div>
                </div>
            ) : (
                <form className="card card-padded form" onSubmit={handleSubmit}>
                    <p className="setting-desc" style={{ margin: 0 }}>
                        Al cambiarla, se genera una sal nueva, se deriva otra llave y toda tu bóveda se vuelve a cifrar.
                        Elige una contraseña segura que no uses en otro lugar.
                    </p>

                    {error && <div className="notice error"><AlertIcon size={16} /> {error}</div>}

                    <TextField
                        id="cp-current"
                        label="Contraseña actual"
                        type={show ? 'text' : 'password'}
                        value={current}
                        onChange={e => setCurrent(e.target.value)}
                        autoComplete="current-password"
                        autoFocus
                        required
                    />

                    <div className="divider" />

                    <TextField
                        id="cp-new"
                        label="Contraseña nueva"
                        type={show ? 'text' : 'password'}
                        value={next}
                        onChange={e => setNext(e.target.value)}
                        autoComplete="new-password"
                        invalid={sameAsCurrent}
                        required
                    />
                    {sameAsCurrent && <div className="helper-text error">Debe ser distinta a la actual</div>}

                    {next && (
                        <div className="requirements">
                            <div className="linear-meter"><div style={{ width: `${pct}%`, background: color }} /></div>
                            {REQUIREMENTS.map(req => {
                                const ok = req.test(next);
                                return (
                                    <div key={req.id} className={`requirement ${ok ? 'met' : ''}`}>
                                        <span className="requirement-icon">{ok ? <CheckIcon size={14} /> : <span className="dot" />}</span>
                                        {req.label}
                                    </div>
                                );
                            })}
                        </div>
                    )}

                    <TextField
                        id="cp-confirm"
                        label="Confirmar contraseña nueva"
                        type={show ? 'text' : 'password'}
                        value={confirm}
                        onChange={e => setConfirm(e.target.value)}
                        autoComplete="new-password"
                        invalid={confirm && !matches}
                        required
                    />
                    {confirm && !matches && <div className="helper-text error">Las contraseñas no coinciden</div>}

                    <label className="checkbox-row">
                        <input type="checkbox" checked={show} onChange={e => setShow(e.target.checked)} />
                        Mostrar contraseñas
                    </label>

                    {twoFactorOn && (
                        <>
                            <div className="divider" />
                            <div>
                                <label className="field-label" htmlFor="cp-code">Código de tu app autenticadora</label>
                                <CodeInput id="cp-code" value={code} onChange={setCode} />
                            </div>
                        </>
                    )}

                    <div className="form-actions">
                        <button type="button" className="btn btn-text" onClick={onBack}>Cancelar</button>
                        <button type="submit" className="btn btn-filled" disabled={!canSubmit}>
                            {busy ? 'Volviendo a cifrar…' : 'Cambiar contraseña'}
                        </button>
                    </div>
                </form>
            )}
        </div>
    );
}

// ---------------------------------------------------------------------------
// Verificación en dos pasos (TOTP)
// ---------------------------------------------------------------------------
function TwoFactor({ enabled, setEnabled, onBack }) {
    const { username } = useVault();
    const [secret] = useState(() => generateTotpSecret());
    const [qr, setQr] = useState('');
    const [code, setCode] = useState('');
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (enabled) return;
        const uri = buildOtpauthUri({ secret, account: username, issuer: APP_NAME });
        QRCode.toDataURL(uri, { width: 200, margin: 1, color: { dark: '#1f1f1f', light: '#ffffff' } })
            .then(setQr)
            .catch(() => setQr(''));
    }, [enabled, secret, username]);

    async function handleEnable(e) {
        e.preventDefault();
        setBusy(true);
        setError(null);
        if (await verifyTotp(secret, code)) {
            saveTotpSecret(username, secret);
            setEnabled(true);
            setCode('');
            showToast('Verificación en dos pasos activada');
        } else {
            setError('Código incorrecto. Revisa que la hora de tu teléfono esté bien y vuelve a intentarlo.');
            setCode('');
        }
        setBusy(false);
    }

    async function handleDisable(e) {
        e.preventDefault();
        setBusy(true);
        setError(null);
        if (await verifyTotp(getTotpSecret(username), code)) {
            removeTotpSecret(username);
            setEnabled(false);
            setCode('');
            showToast('Verificación en dos pasos desactivada');
        } else {
            setError('Código incorrecto.');
            setCode('');
        }
        setBusy(false);
    }

    const groupedSecret = secret.match(/.{1,4}/g).join(' ');

    return (
        <div>
            <div className="page-head">
                <button className="icon-btn" onClick={onBack} aria-label="Volver"><ArrowLeftIcon size={20} /></button>
                <h1 className="page-title">Verificación en dos pasos</h1>
            </div>

            {enabled ? (
                <form className="card card-padded form" onSubmit={handleDisable}>
                    <div className="twofa-status">
                        <span className="checkup-icon ok-icon"><ShieldCheckIcon size={22} /></span>
                        <div>
                            <div className="setting-title">Está activada</div>
                            <div className="setting-sub">Al iniciar sesión se te pedirá un código de tu app autenticadora.</div>
                        </div>
                    </div>
                    <div className="divider" />
                    <p className="setting-desc" style={{ margin: 0 }}>Para desactivarla, ingresa el código actual de tu app.</p>
                    {error && <div className="notice error"><AlertIcon size={16} /> {error}</div>}
                    <CodeInput id="2fa-off" value={code} onChange={setCode} invalid={!!error} />
                    <div className="form-actions">
                        <button type="submit" className="btn btn-text danger" disabled={busy || code.length !== 6}>
                            Desactivar verificación
                        </button>
                    </div>
                </form>
            ) : (
                <form className="card card-padded" onSubmit={handleEnable}>
                    <p className="setting-desc">
                        Además de tu contraseña, se te pedirá un código que cambia cada 30 segundos.
                        Funciona con Google Authenticator, Microsoft Authenticator, Authy y otras.
                    </p>

                    <ol className="steps">
                        <li>
                            <span className="step-num">1</span>
                            <div className="step-body">
                                <div className="setting-title">Escanea este código QR con tu app</div>
                                <div className="qr-box">
                                    {qr ? <img src={qr} alt="Código QR para la app autenticadora" width="200" height="200" /> : <div className="qr-placeholder" />}
                                </div>
                                <div className="setting-sub">¿No puedes escanearlo? Ingresa esta clave manualmente:</div>
                                <div className="secret-row">
                                    <code className="mono">{groupedSecret}</code>
                                    <button type="button" className="icon-btn sm" onClick={() => copyToClipboard(secret, 'Clave copiada')} aria-label="Copiar clave">
                                        <CopyIcon size={16} />
                                    </button>
                                </div>
                            </div>
                        </li>
                        <li>
                            <span className="step-num">2</span>
                            <div className="step-body">
                                <div className="setting-title">Ingresa el código de 6 dígitos que muestra la app</div>
                                {error && <div className="notice error"><AlertIcon size={16} /> {error}</div>}
                                <CodeInput id="2fa-on" value={code} onChange={setCode} invalid={!!error} />
                            </div>
                        </li>
                    </ol>

                    <div className="form-actions">
                        <button type="button" className="btn btn-text" onClick={onBack}>Cancelar</button>
                        <button type="submit" className="btn btn-filled" disabled={busy || code.length !== 6}>
                            {busy ? 'Verificando…' : 'Activar'}
                        </button>
                    </div>

                    <p className="fine-print">
                        Demostración local: la configuración se guarda solo en este navegador.
                    </p>
                </form>
            )}
        </div>
    );
}
