import { useState, useMemo } from 'react';
import { useVault } from './VaultContext';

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

export default function Auth() {
    const { handleLogin, handleRegister, loading, error } = useVault();
    const [mode, setMode] = useState('login'); // 'login' | 'register'
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [registerSuccess, setRegisterSuccess] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    // Password strength logic
    const passwordStrength = useMemo(() => {
        if (!password) return 0; // 0 to 4
        let score = 0;
        if (password.length >= 8) score += 1;
        if (password.length >= 12) score += 1;
        if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
        if (/[0-9]/.test(password) && /[^A-Za-z0-9]/.test(password)) score += 1;
        return score; // 0-4
    }, [password]);

    const strengthColor = ['var(--danger)', 'var(--danger)', 'var(--warning)', 'var(--success)', 'var(--success)'][passwordStrength] || 'var(--bg-tertiary)';
    const strengthLabel = ['Muy Débil', 'Débil', 'Aceptable', 'Fuerte', 'Muy Fuerte'][passwordStrength] || '';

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
            } catch (err) {
                // el error ya queda en el contexto (error)
            }
        } else {
            try {
                await handleLogin(username, password);
            } catch (err) {
                // el error ya queda en el contexto (error)
            }
        }
    }

    return (
        <div className="cyber-card" style={{ maxWidth: 400, margin: '80px auto' }}>
            <h2 style={{ textAlign: 'center', marginBottom: 24, color: 'var(--accent)', letterSpacing: '2px' }}>
                {mode === 'login' ? 'INICIAR SESIÓN' : 'CREAR CUENTA'}
            </h2>

            {registerSuccess && (
                <div style={{ padding: 12, backgroundColor: 'rgba(77, 255, 136, 0.1)', color: 'var(--success)', borderRadius: 8, marginBottom: 16 }}>
                    ¡Ya estás registrado! Ya puedes iniciar sesión.
                </div>
            )}
            {error && (
                <div style={{ padding: 12, backgroundColor: 'rgba(255, 77, 77, 0.1)', color: 'var(--danger)', borderRadius: 8, marginBottom: 16 }}>
                    {error}
                </div>
            )}

            <form onSubmit={handleSubmit} className="flex-col">
                <div>
                    <label className="text-muted" style={{ display: 'block', marginBottom: 8 }}>Usuario</label>
                    <input
                        className="cyber-input"
                        type="text"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        required
                    />
                </div>

                <div>
                    <label className="text-muted" style={{ display: 'block', marginBottom: 8 }}>Contraseña Maestra</label>
                    <div style={{ position: 'relative' }}>
                        <input
                            className="cyber-input"
                            type={showPassword ? "text" : "password"}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            style={{ paddingRight: 40 }}
                        />
                        <button 
                            type="button" 
                            onClick={() => setShowPassword(!showPassword)}
                            style={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', display: 'flex' }}
                            title={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                        >
                            <EyeIcon closed={showPassword} />
                        </button>
                    </div>
                    {mode === 'register' && password && (
                        <div style={{ marginTop: 12 }}>
                            <div style={{ height: 6, width: '100%', backgroundColor: 'var(--bg-tertiary)', borderRadius: 3, overflow: 'hidden' }}>
                                <div style={{ height: '100%', width: `${(passwordStrength / 4) * 100}%`, backgroundColor: strengthColor, transition: 'all 0.3s' }}></div>
                            </div>
                            <div style={{ fontSize: 12, color: strengthColor, marginTop: 4, textAlign: 'right', fontWeight: 'bold' }}>
                                {strengthLabel}
                            </div>
                        </div>
                    )}
                </div>

                {mode === 'register' && (
                    <div>
                        <label className="text-muted" style={{ display: 'block', marginBottom: 8 }}>Confirmar Contraseña</label>
                        <div style={{ position: 'relative' }}>
                            <input
                                className="cyber-input"
                                type={showPassword ? "text" : "password"}
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                required
                                style={{ paddingRight: 40 }}
                            />
                        </div>
                    </div>
                )}

                <button type="submit" className="cyber-button" disabled={loading} style={{ marginTop: 16 }}>
                    {loading ? 'PROCESANDO...' : (mode === 'login' ? 'ENTRAR' : 'REGISTRARSE')}
                </button>
            </form>

            <div style={{ marginTop: 24, textAlign: 'center', color: 'var(--text-secondary)' }}>
                {mode === 'login' ? (
                    <>¿No tienes cuenta? <button onClick={() => setMode('register')} style={{ background: 'none', border: 'none', color: 'var(--accent)', cursor: 'pointer', fontWeight: 'bold', fontSize: 'inherit' }}>Regístrate</button></>
                ) : (
                    <>¿Ya tienes cuenta? <button onClick={() => setMode('login')} style={{ background: 'none', border: 'none', color: 'var(--accent)', cursor: 'pointer', fontWeight: 'bold', fontSize: 'inherit' }}>Inicia sesión</button></>
                )}
            </div>
        </div>
    );
}