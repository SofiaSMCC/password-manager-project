import { useState } from 'react';
import { useVault } from './VaultContext';

export default function Auth() {
    const { handleLogin, handleRegister, loading, error } = useVault();
    const [mode, setMode] = useState('login'); // 'login' | 'register'
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [registerSuccess, setRegisterSuccess] = useState(false);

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
        <div style={{ maxWidth: 360, margin: '80px auto', fontFamily: 'sans-serif' }}>
            <h2>{mode === 'login' ? 'Iniciar sesión' : 'Crear cuenta'}</h2>

            {registerSuccess && (
                <p style={{ color: 'green' }}>Usuario creado. Ahora inicia sesión.</p>
            )}
            {error && <p style={{ color: 'red' }}>{error}</p>}

            <form onSubmit={handleSubmit}>
                <div style={{ marginBottom: 12 }}>
                    <label>Usuario</label><br />
                    <input
                        type="text"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        required
                        style={{ width: '100%', padding: 8 }}
                    />
                </div>

                <div style={{ marginBottom: 12 }}>
                    <label>Contraseña maestra</label><br />
                    <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        style={{ width: '100%', padding: 8 }}
                    />
                </div>

                {mode === 'register' && (
                    <div style={{ marginBottom: 12 }}>
                        <label>Confirmar contraseña</label><br />
                        <input
                            type="password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            required
                            style={{ width: '100%', padding: 8 }}
                        />
                    </div>
                )}

                <button type="submit" disabled={loading} style={{ width: '100%', padding: 10 }}>
                    {loading ? 'Cargando...' : (mode === 'login' ? 'Entrar' : 'Registrarse')}
                </button>
            </form>

            <p style={{ marginTop: 16, textAlign: 'center' }}>
                {mode === 'login' ? (
                    <>¿No tienes cuenta? <button onClick={() => setMode('register')} style={{ background: 'none', border: 'none', color: 'blue', cursor: 'pointer' }}>Regístrate</button></>
                ) : (
                    <>¿Ya tienes cuenta? <button onClick={() => setMode('login')} style={{ background: 'none', border: 'none', color: 'blue', cursor: 'pointer' }}>Inicia sesión</button></>
                )}
            </p>
        </div>
    );
}