import { useState, useMemo } from 'react';
import { useVault } from './VaultContext';

const EyeIcon = ({ closed }) => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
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
const LockIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="11" width="18" height="11" rx="2"></rect>
        <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
    </svg>
);
const CheckIcon = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="20 6 9 17 4 12"></polyline>
    </svg>
);
const DotIcon = () => (
    <svg width="8" height="8" viewBox="0 0 8 8" fill="currentColor"><circle cx="4" cy="4" r="4" /></svg>
);

const REQUIREMENTS = [
    { id: 'len', label: 'Al menos 12 caracteres', test: (p) => p.length >= 12 },
    { id: 'upper', label: 'Una letra mayúscula', test: (p) => /[A-Z]/.test(p) },
    { id: 'lower', label: 'Una letra minúscula', test: (p) => /[a-z]/.test(p) },
    { id: 'number', label: 'Un número', test: (p) => /[0-9]/.test(p) },
    { id: 'symbol', label: 'Un símbolo (!@#$…)', test: (p) => /[^A-Za-z0-9]/.test(p) },
];

export default function Auth() {
    const { handleLogin, handleRegister, loading, error, clearError } = useVault();
    const [mode, setMode] = useState('login');
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [registerSuccess, setRegisterSuccess] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [passwordTouched, setPasswordTouched] = useState(false);

    const metRequirements = useMemo(
        () => REQUIREMENTS.filter(r => r.test(password)).length,
        [password]
    );

    function switchMode(newMode) {
        setMode(newMode);
        setUsername('');
        setPassword('');
        setConfirmPassword('');
        setPasswordTouched(false);
        setRegisterSuccess(false);
        clearError();
    }

    async function handleSubmit(e) {
        e.preventDefault();
        setRegisterSuccess(false);

        if (mode === 'register') {
            if (password !== confirmPassword) {
                alert('Las contraseñas no coinciden');
                return;
            }
            try {
                await handleRegister(username, password);
                setRegisterSuccess(true);
                setMode('login');
                setPassword('');
                setConfirmPassword('');
                setPasswordTouched(false);
            } catch { /* error ya está en el contexto */ }
        } else {
            try {
                await handleLogin(username, password);
            } catch { /* error ya está en el contexto */ }
        }
    }

    return (
        <div className="auth-centered">
            <div className="auth-card">
                <div className="auth-card-brand">
                    <div className="auth-pitch-mark"><LockIcon /></div>
                    <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 18 }}>Bóveda</span>
                </div>

                <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 22, margin: '0 0 6px', letterSpacing: '-0.01em', textAlign: 'center' }}>
                    {mode === 'login' ? 'Inicia sesión' : 'Crea tu cuenta'}
                </h1>
                <p className="text-muted" style={{ fontSize: 13.5, margin: '0 0 26px', textAlign: 'center' }}>
                    {mode === 'login'
                        ? 'Ingresa tu usuario y contraseña maestra.'
                        : 'Elige una contraseña maestra fuerte.'}
                </p>

                {registerSuccess && (
                    <div style={{ padding: 12, backgroundColor: 'var(--success-soft)', color: 'var(--success)', borderRadius: 'var(--radius-md)', marginBottom: 18, fontSize: 13.5 }}>
                        Cuenta creada. Ya puedes iniciar sesión.
                    </div>
                )}
                {error && (
                    <div style={{ padding: 12, backgroundColor: 'var(--danger-soft)', color: 'var(--danger)', borderRadius: 'var(--radius-md)', marginBottom: 18, fontSize: 13.5 }}>
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="flex-col">
                    <div>
                        <label className="text-muted" style={{ display: 'block', marginBottom: 6, fontSize: 13 }}>Usuario</label>
                        <input
                            className="cyber-input"
                            type="text"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            autoComplete="username"
                            required
                        />
                    </div>

                    <div>
                        <label className="text-muted" style={{ display: 'block', marginBottom: 6, fontSize: 13 }}>Contraseña maestra</label>
                        <div style={{ position: 'relative' }}>
                            <input
                                className="cyber-input"
                                type={showPassword ? 'text' : 'password'}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                onFocus={() => setPasswordTouched(true)}
                                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                                required
                                style={{ paddingRight: 42 }}
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                style={{ position: 'absolute', right: 6, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', display: 'flex', padding: 8 }}
                                title={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                                aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                            >
                                <EyeIcon closed={showPassword} />
                            </button>
                        </div>

                        {mode === 'register' && passwordTouched && (
                            <div className="requirement-list">
                                {REQUIREMENTS.map(req => {
                                    const met = req.test(password);
                                    return (
                                        <div key={req.id} className={`requirement-item ${met ? 'met' : ''}`}>
                                            <span className="requirement-mark">{met ? <CheckIcon /> : <DotIcon />}</span>
                                            {req.label}
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>

                    {mode === 'register' && (
                        <div>
                            <label className="text-muted" style={{ display: 'block', marginBottom: 6, fontSize: 13 }}>Confirmar contraseña</label>
                            <input
                                className="cyber-input"
                                type={showPassword ? 'text' : 'password'}
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                autoComplete="new-password"
                                required
                            />
                            {confirmPassword && (
                                <div style={{ fontSize: 12, marginTop: 6, color: confirmPassword === password ? 'var(--success)' : 'var(--danger)', fontWeight: 600 }}>
                                    {confirmPassword === password ? 'Las contraseñas coinciden' : 'Las contraseñas no coinciden'}
                                </div>
                            )}
                        </div>
                    )}

                    <button
                        type="submit"
                        className="cyber-button"
                        disabled={loading || (mode === 'register' && metRequirements < REQUIREMENTS.length)}
                        style={{ marginTop: 8, padding: '12px 20px' }}
                    >
                        {loading ? 'Procesando…' : (mode === 'login' ? 'Entrar' : 'Crear cuenta')}
                    </button>
                </form>

                <div style={{ marginTop: 22, textAlign: 'center', color: 'var(--text-secondary)', fontSize: 13.5 }}>
                    {mode === 'login' ? (
                        <>¿No tienes cuenta?{' '}
                            <button onClick={() => switchMode('register')} style={{ background: 'none', border: 'none', color: 'var(--accent)', cursor: 'pointer', fontWeight: 600, fontSize: 'inherit' }}>
                                Regístrate
                            </button>
                        </>
                    ) : (
                        <>¿Ya tienes cuenta?{' '}
                            <button onClick={() => switchMode('login')} style={{ background: 'none', border: 'none', color: 'var(--accent)', cursor: 'pointer', fontWeight: 600, fontSize: 'inherit' }}>
                                Inicia sesión
                            </button>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}