// Snackbar sencillo (mensaje temporal abajo a la izquierda)
export function showToast(message) {
    document.querySelectorAll('.snackbar').forEach(t => t.remove());
    const toast = document.createElement('div');
    toast.className = 'snackbar';
    toast.setAttribute('role', 'status');
    toast.textContent = message;
    document.body.appendChild(toast);
    setTimeout(() => toast.classList.add('leaving'), 2200);
    setTimeout(() => toast.remove(), 2500);
}

export function copyToClipboard(text, label) {
    navigator.clipboard.writeText(text);
    showToast(label || 'Copiado');
}
