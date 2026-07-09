import { argon2id } from 'hash-wasm';

// Deriva password_hash (para login) y secretKey (para AES)
export async function deriveKeyAndHash(password, saltBase64) {
    const salt = base64ToBytes(saltBase64);

    const outputHex = await argon2id({
        password,
        salt,
        parallelism: 1,
        iterations: 3,
        memorySize: 65536, // 64 MB
        hashLength: 64,    // 32 bytes para password_hash, 32 bytes para secretKey
        outputType: 'hex'
    });

    const outputBytes = hexToBytes(outputHex);
    const passwordHashBytes = outputBytes.slice(0, 32);
    const secretKeyBytes = outputBytes.slice(32, 64);

    const secretKey = await crypto.subtle.importKey(
        "raw",
        secretKeyBytes,
        { name: "AES-GCM" },
        false,
        ["encrypt", "decrypt"]
    );

    return {
        passwordHashB64: bytesToBase64(passwordHashBytes),
        secretKey
    };
}

export async function encryptBlob(secretKey, vaultObject) {
    const nonce = crypto.getRandomValues(new Uint8Array(12));
    const plaintext = new TextEncoder().encode(JSON.stringify(vaultObject));

    const ciphertext = await crypto.subtle.encrypt(
        { name: "AES-GCM", iv: nonce },
        secretKey,
        plaintext
    );

    return {
        blob_cifrado: bytesToBase64(new Uint8Array(ciphertext)),
        nonce: bytesToBase64(nonce)
    };
}

export async function decryptBlob(secretKey, blobB64, nonceB64) {
    const ciphertext = base64ToBytes(blobB64);
    const nonce = base64ToBytes(nonceB64);

    const plaintext = await crypto.subtle.decrypt(
        { name: "AES-GCM", iv: nonce },
        secretKey,
        ciphertext
    );

    return JSON.parse(new TextDecoder().decode(plaintext));
}

export function generateSalt() {
    const saltBytes = crypto.getRandomValues(new Uint8Array(16));
    return bytesToBase64(saltBytes);
}

function bytesToBase64(bytes) {
    let binary = '';
    for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
    return btoa(binary);
}

function base64ToBytes(b64) {
    const binary = atob(b64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return bytes;
}

function hexToBytes(hex) {
    const bytes = new Uint8Array(hex.length / 2);
    for (let i = 0; i < bytes.length; i++) {
        bytes[i] = parseInt(hex.substr(i * 2, 2), 16);
    }
    return bytes;
}