export interface ValidatorResult {
  valid: boolean;
  message?: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateEmail(email: string): ValidatorResult {
  const value = email.trim();
  if (!value) {
    return { valid: false, message: 'El email es obligatorio.' };
  }
  if (!EMAIL_REGEX.test(value)) {
    return { valid: false, message: 'Ingresa un email válido.' };
  }
  return { valid: true };
}

export function validatePassword(password: string): ValidatorResult {
  if (!password) {
    return { valid: false, message: 'La contraseña es obligatoria.' };
  }
  if (password.length < 6) {
    return { valid: false, message: 'Mínimo 6 caracteres.' };
  }
  return { valid: true };
}

export function validateName(name: string): ValidatorResult {
  const value = name.trim();
  if (!value) {
    return { valid: false, message: 'Tu nombre es obligatorio.' };
  }
  if (value.length < 2) {
    return { valid: false, message: 'El nombre debe tener al menos 2 caracteres.' };
  }
  return { valid: true };
}

export function validateWeight(value: string): ValidatorResult {
  const n = Number(value.replace(',', '.'));
  if (!value.trim() || Number.isNaN(n)) {
    return { valid: false, message: 'Ingresa un peso válido.' };
  }
  if (n < 1 || n > 500) {
    return { valid: false, message: 'El peso debe estar entre 1 y 500.' };
  }
  return { valid: true };
}

export function validateHeight(value: string): ValidatorResult {
  const n = Number(value.replace(',', '.'));
  if (!value.trim() || Number.isNaN(n)) {
    return { valid: false, message: 'Ingresa una altura válida.' };
  }
  if (n < 80 || n > 250) {
    return { valid: false, message: 'La altura debe estar entre 80 y 250 cm.' };
  }
  return { valid: true };
}

export function sanitizeText(value: string): string {
  return value.replace(/[<>]/g, '').trim();
}