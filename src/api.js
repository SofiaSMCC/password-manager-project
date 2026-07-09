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
        const err = await res.json();
        throw new Error(err.error || "Usuario no encontrado");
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