// Requisitos de la contraseña maestra (registro y cambio de contraseña)
export const REQUIREMENTS = [
    { id: 'len', label: 'Al menos 12 caracteres', test: (p) => p.length >= 12 },
    { id: 'upper', label: 'Una letra mayúscula', test: (p) => /[A-Z]/.test(p) },
    { id: 'lower', label: 'Una letra minúscula', test: (p) => /[a-z]/.test(p) },
    { id: 'number', label: 'Un número', test: (p) => /[0-9]/.test(p) },
    { id: 'symbol', label: 'Un símbolo (!@#$…)', test: (p) => /[^A-Za-z0-9]/.test(p) },
];

export function countMet(password) {
    return REQUIREMENTS.filter(r => r.test(password)).length;
}
