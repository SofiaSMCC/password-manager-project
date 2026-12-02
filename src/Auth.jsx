import { useState, useMemo } from 'react';
import { useVault } from './VaultContext';
import { TextField, CodeInput } from './fields';
import { APP_NAME } from './config';
import { REQUIREMENTS, countMet } from './passwordRules';
import { LockIcon, CheckIcon, AlertIcon, ShieldCheckIcon } from './icons';

export default function Auth() {
    const { handleLogin, handleRegister, loading, error, clearError, pendingMfa, verifyMfa, cancelMfa } = useVault();
    const [mode, setMode] = useState('login');
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [registerSuccess, setRegisterSuccess] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [code, setCode] = useState('');

    const isRegister = mode === 'register';
    const metRequirements = useMemo(() => countMet(password), [password]);
    const passwordsMatch = password === confirmPassword;
    const canSubmit = !loading && (!isRegister || (metRequirements === REQUIREMENTS.length && passwordsMatch));
    const strengthPct = (metRequirements / REQUIREMENTS.length) * 100;
    const strengthColor = metRequirements <= 2 ? 'var(--error)' : metRequirements <= 4 ? 'var(--warning)' : 'var(--success)';

    function switchMode(newMode) {
        setMode(newMode);
        setUsername('');
        setPassword('');
        setConfirmPassword('');
        setRegisterSuccess(false);
        clearError();
    }

    async function handleSubmit(e) {
        e.preventDefault();
        setRegisterSuccess(false);

        if (isRegister) {
            if (!passwordsMatch) return;
            try {
                await handleRegister(username, password);
                setRegisterSuccess(true);
                setMode('login');
                setPassword('');
                setConfirmPassword('');
            } catch { /* error ya está en el contexto */ }
        } else {
            try {
                await handleLogin(username, password);
                setCode('');
            } catch { /* error ya está en el contexto */ }
        }
    }

    async function handleVerify(e) {
        e.preventDefault();
        try {
            await verifyMfa(code);
        } catch {
            setCode('');
        }
    }

    function handleCancelMfa() {
        cancelMfa();
        setPassword('');
        setCode('');
    }

    // --- Paso 2: verificación en dos pasos ---
    if (pendingMfa) {
        return (
            <div className="auth-page">
                <div className="auth-card" key="mfa">
                    {loading && <div className="progress-bar" />}
                    <div className="auth-left">
                        <div className="brand-mark"><ShieldCheckIcon size={24} /></div>
                        <h1 className="auth-title">Verificación en dos pasos</h1>
                        <p className="auth-subtitle">
                            Abre tu app autenticadora e ingresa el código de 6 dígitos de <strong>{APP_NAME}</strong>.
                        </p>
                        <div className="account-chip">
                            <span className="account-chip-avatar">{pendingMfa.user.charAt(0).toUpperCase()}</span>
                            {pendingMfa.user}
                        </div>
                    </div>

                    <form className="auth-right" onSubmit={handleVerify}>
                        {error && <div className="notice error"><AlertIcon size={16} /> {error}</div>}
                        <label className="field-label" htmlFor="mfa-code">Código de verificación</label>
                        <CodeInput id="mfa-code" value={code} onChange={setCode} autoFocus invalid={!!error} />
                        <p className="helper-text">El código cambia cada 30 segundos.</p>
                        <div className="auth-actions">
                            <button type="button" className="btn btn-text" onClick={handleCancelMfa}>Cancelar</button>
                            <button type="submit" className="btn btn-filled" disabled={loading || code.length !== 6}>
                                {loading ? 'Verificando…' : 'Verificar'}
                            </button>
                        </div>
                    </form>
                </div>
                <footer className="auth-footer"><ShieldCheckIcon size={15} /> Cifrado seguro</footer>
            </div>
        );
    }

    // --- Paso 1: usuario y contraseña ---
    return (
        <div className="auth-page">
            <div className="auth-card" key={mode}>
                {loading && <div className="progress-bar" />}

                <div className="auth-left">
                    <div className="brand-mark"><LockIcon size={22} stroke={2.2} /></div>
                    <h1 className="auth-title">{isRegister ? 'Crear una cuenta' : 'Iniciar sesión'}</h1>
                    <p className="auth-subtitle">
                        {isRegister
                            ? 'Elige un usuario y una contraseña maestra segura. Si la olvidas, nadie podrá recuperarla.'
                            : `Usa tu cuenta de ${APP_NAME}`}
                    </p>
                </div>

                <form className="auth-right" onSubmit={handleSubmit}>
                    {registerSuccess && (
                        <div className="notice success"><CheckIcon size={16} /> Cuenta creada. Ya puedes iniciar sesión.</div>
                    )}
                    {error && (
                        <div className="notice error"><AlertIcon size={16} /> {error}</div>
                    )}

                    <TextField
                        id="auth-user"
                        label="Usuario"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        autoComplete="username"
                        autoFocus
                        required
                    />

                    <TextField
                        id="auth-pass"
                        label={isRegister ? 'Contraseña maestra' : 'Ingresa tu contraseña'}
                        type={showPassword ? 'text' : 'password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        autoComplete={isRegister ? 'new-password' : 'current-password'}
                        required
                    />

                    {isRegister && password && (
                        <div className="requirements">
                            <div className="linear-meter">
                                <div style={{ width: `${strengthPct}%`, background: strengthColor }} />
                            </div>
                            {REQUIREMENTS.map(req => {
                                const met = req.test(password);
                                return (
                                    <div key={req.id} className={`requirement ${met ? 'met' : ''}`}>
                                        <span className="requirement-icon">{met ? <CheckIcon size={14} /> : <span className="dot" />}</span>
                                        {req.label}
                                    </div>
                                );
                            })}
                        </div>
                    )}

                    {isRegister && (
                        <TextField
                            id="auth-confirm"
                            label="Confirmar contraseña"
                            type={showPassword ? 'text' : 'password'}
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            autoComplete="new-password"
                            invalid={confirmPassword && !passwordsMatch}
                            required
                        />
                    )}
                    {isRegister && confirmPassword && !passwordsMatch && (
                        <div className="helper-text error">Las contraseñas no coinciden</div>
                    )}

                    <label className="checkbox-row">
                        <input type="checkbox" checked={showPassword} onChange={(e) => setShowPassword(e.target.checked)} />
                        Mostrar contraseña
                    </label>

                    <div className="auth-actions">
                        <button type="button" className="btn btn-text" onClick={() => switchMode(isRegister ? 'login' : 'register')}>
                            {isRegister ? 'Ya tengo cuenta' : 'Crear cuenta'}
                        </button>
                        <button type="submit" className="btn btn-filled" disabled={!canSubmit}>
                            {loading ? (isRegister ? 'Creando…' : 'Descifrando…') : (isRegister ? 'Crear' : 'Siguiente')}
                        </button>
                    </div>
                </form>
            </div>

            <footer className="auth-footer">
                <ShieldCheckIcon size={15} />
                Cifrado seguro
            </footer>
        </div>
    );
}
