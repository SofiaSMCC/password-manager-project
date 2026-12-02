// TOTP (RFC 6238) sobre HOTP (RFC 4226) usando HMAC-SHA1 de Web Crypto.
// Compatible con Google Authenticator, Authy, Microsoft Authenticator, etc.
//
// NOTA: el backend todavía no soporta 2FA, así que el secreto se guarda en
// localStorage de este navegador (simulación local). En producción el secreto
// debe vivir en el servidor y la verificación hacerse allí.

const BASE32_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
const PERIOD = 30;   // segundos por código
const DIGITS = 6;

export function base32Encode(bytes) {
    let bits = 0, value = 0, out = '';
    for (const byte of bytes) {
        value = (value << 8) | byte;
        bits += 8;
        while (bits >= 5) {
            out += BASE32_ALPHABET[(value >>> (bits - 5)) & 31];
            bits -= 5;
        }
    }
    if (bits > 0) out += BASE32_ALPHABET[(value << (5 - bits)) & 31];
    return out;
}

export function base32Decode(str) {
    const clean = str.replace(/=+$/, '').replace(/\s+/g, '').toUpperCase();
    let bits = 0, value = 0;
    const out = [];
    for (const ch of clean) {
        const idx = BASE32_ALPHABET.indexOf(ch);
        if (idx === -1) throw new Error('Clave base32 inválida');
        value = (value << 5) | idx;
        bits += 5;
        if (bits >= 8) {
            out.push((value >>> (bits - 8)) & 255);
            bits -= 8;
        }
    }
    return new Uint8Array(out);
}

// Secreto de 160 bits (lo recomendado por el RFC para HMAC-SHA1)
export function generateTotpSecret() {
    return base32Encode(crypto.getRandomValues(new Uint8Array(20)));
}

async function hotp(secretBase32, counter) {
    const key = await crypto.subtle.importKey(
        'raw',
        base32Decode(secretBase32),
        { name: 'HMAC', hash: 'SHA-1' },
        false,
        ['sign']
    );

    // Contador de 8 bytes big-endian
    const msg = new ArrayBuffer(8);
    const view = new DataView(msg);
    view.setUint32(0, Math.floor(counter / 2 ** 32));
    view.setUint32(4, counter >>> 0);

    const hmac = new Uint8Array(await crypto.subtle.sign('HMAC', key, msg));

    // Truncamiento dinámico
    const offset = hmac[hmac.length - 1] & 0x0f;
    const binary =
        ((hmac[offset] & 0x7f) << 24) |
        (hmac[offset + 1] << 16) |
        (hmac[offset + 2] << 8) |
        hmac[offset + 3];

    return (binary % 10 ** DIGITS).toString().padStart(DIGITS, '0');
}

// Acepta el código actual y ±1 ventana de 30 s por desfase de reloj
export async function verifyTotp(secretBase32, code, window = 1) {
    if (!/^\d{6}$/.test(code)) return false;
    const counter = Math.floor(Date.now() / 1000 / PERIOD);
    for (let i = -window; i <= window; i++) {
        if (await hotp(secretBase32, counter + i) === code) return true;
    }
    return false;
}

export function buildOtpauthUri({ secret, account, issuer }) {
    const label = encodeURIComponent(`${issuer}:${account}`);
    const params = new URLSearchParams({ secret, issuer, algorithm: 'SHA1', digits: String(DIGITS), period: String(PERIOD) });
    return `otpauth://totp/${label}?${params}`;
}

// --- Almacenamiento local (simulación) ---
const storageKey = (username) => `totp_secret:${username}`;

export function getTotpSecret(username) {
    return username ? localStorage.getItem(storageKey(username)) : null;
}
export function saveTotpSecret(username, secret) {
    localStorage.setItem(storageKey(username), secret);
}
export function removeTotpSecret(username) {
    localStorage.removeItem(storageKey(username));
}
