/** Mensajes por WhatsApp (por ejemplo al comprador o al veterinario) y teléfonos de Bolivia. */

/** Teléfono para WhatsApp: solo dígitos; 8 dígitos de Bolivia → con 591 delante. */
export function telefonoWhatsApp(telefono: string | null | undefined): string | null {
  const digitos = (telefono ?? '').replace(/\D/g, '');
  if (digitos.length === 8) return `591${digitos}`;
  if (digitos.length >= 10 && digitos.length <= 15) return digitos;
  return null;
}

export function enlaceWhatsApp(telefono: string | null | undefined, texto: string): string | null {
  const numero = telefonoWhatsApp(telefono);
  return numero ? `https://wa.me/${numero}?text=${encodeURIComponent(texto)}` : null;
}
