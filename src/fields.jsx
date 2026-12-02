// Campo de texto "outlined" con etiqueta flotante (estilo Material)
export function TextField({ id, label, trailing, multiline, invalid, inputClassName = '', ...rest }) {
    const Tag = multiline ? 'textarea' : 'input';
    return (
        <div className={`tf ${multiline ? 'tf-multiline' : ''} ${invalid ? 'tf-invalid' : ''} ${trailing ? 'tf-has-trailing' : ''}`}>
            <Tag id={id} placeholder=" " className={inputClassName} {...rest} />
            <label htmlFor={id}>{label}</label>
            {trailing && <div className="tf-trailing">{trailing}</div>}
        </div>
    );
}

// Interruptor (switch) estilo Material
export function Switch({ checked }) {
    return (
        <span className={`switch ${checked ? 'on' : ''}`} aria-hidden="true">
            <span className="switch-thumb" />
        </span>
    );
}

// Campo para el código de 6 dígitos (app autenticadora)
export function CodeInput({ id, value, onChange, autoFocus, invalid }) {
    return (
        <input
            id={id}
            className={`code-input mono ${invalid ? 'invalid' : ''}`}
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            placeholder="000000"
            value={value}
            onChange={(e) => onChange(e.target.value.replace(/\D/g, '').slice(0, 6))}
            autoFocus={autoFocus}
            aria-label="Código de verificación de 6 dígitos"
        />
    );
}
