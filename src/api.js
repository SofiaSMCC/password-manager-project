const API_URL = "https://s54m404kuc.execute-api.us-east-2.amazonaws.com/prod";

export async function register(username, passwordHashB64, saltB64) {
    const res = await fetch(`${API_URL}/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            username,
            password_hash: passwordHashB64,
            salt: saltB64
        })
    });
    if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Error al registrar");
    }
    return res.json();
}

export async function getSalt(username) {
    const res = await fetch(`${API_URL}/salt?username=${encodeURIComponent(username)}`);
    if (!res.ok) {
        throw new Error("Usuario o contraseña incorrectos");
    }
    return (await res.json()).salt;
}

export async function login(username, passwordHashB64) {
    const res = await fetch(`${API_URL}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password_hash: passwordHashB64 })
    });
    if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Credenciales incorrectas");
    }
    return (await res.json()).token;
}

export async function getBlob(token) {
    const res = await fetch(`${API_URL}/blob`, {
        headers: { "Authorization": `Bearer ${token}` }
    });
    if (!res.ok) throw new Error("Error al obtener la bóveda");
    return res.json();
}

export async function putBlob(token, blobCifrado, nonce) {
    const res = await fetch(`${API_URL}/blob`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ blob_cifrado: blobCifrado, nonce })
    });
    if (!res.ok) throw new Error("Error al guardar la bóveda");
    return res.json();
}

// --- Cambio de contraseña maestra (SIMULADO) ---
// El backend todavía no tiene esta ruta. Cuando exista, reemplazar el cuerpo por:
//
//   const res = await fetch(`${API_URL}/change-password`, {
//       method: "POST",
//       headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
//       body: JSON.stringify(payload)
//   });
//   if (!res.ok) throw new Error((await res.json()).error || "Error al cambiar la contraseña");
//   return { simulated: false };
//
// payload = { current_password_hash, new_password_hash, new_salt, blob_cifrado, nonce }
// El servidor debe verificar current_password_hash y guardar los 4 campos nuevos
// en una sola operación (atómica), para que la bóveda nunca quede inconsistente.
// eslint-disable-next-line no-unused-vars
export async function changePassword(token, payload) {
    await new Promise(r => setTimeout(r, 600));
    return { simulated: true };
}
