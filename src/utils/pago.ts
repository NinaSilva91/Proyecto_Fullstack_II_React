// utils/pago.ts: validaciones del pago SIMULADO (las mismas reglas que revisa el backend).
// No se cobra dinero real: solo se revisa que los datos "parezcan" una tarjeta válida.

// algoritmo de Luhn: el dígito verificador de las tarjetas (como el DV del RUN)
export const luhnValido = (numero: string): boolean => {
  const limpio = numero.replace(/[\s-]/g, "");
  if (!/^\d{13,19}$/.test(limpio)) return false;
  let suma = 0;
  let doblar = false;
  for (let i = limpio.length - 1; i >= 0; i--) {
    let d = Number(limpio[i]);
    if (doblar) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    suma += d;
    doblar = !doblar;
  }
  return suma % 10 === 0;
};

// "MM/AA" y que no esté vencida (vale hasta el último día de ese mes)
export const vencimientoValido = (texto: string, hoy: Date = new Date()): boolean => {
  const partes = /^(0[1-9]|1[0-2])\/(\d{2})$/.exec(texto.trim());
  if (!partes) return false;
  const mes = Number(partes[1]);
  const anio = 2000 + Number(partes[2]);
  return anio > hoy.getFullYear() || (anio === hoy.getFullYear() && mes >= hoy.getMonth() + 1);
};

// agrupa de a 4 mientras se escribe: "4242424242424242" → "4242 4242 4242 4242"
export const formatearTarjeta = (texto: string): string =>
  texto.replace(/\D/g, "").slice(0, 19).replace(/(\d{4})(?=\d)/g, "$1 ");

export interface DatosTarjeta {
  numero: string;
  titular: string;
  vencimiento: string;
  cvv: string;
}

export const validarTarjeta = (t: DatosTarjeta): Partial<Record<keyof DatosTarjeta, string>> => {
  const errores: Partial<Record<keyof DatosTarjeta, string>> = {};
  if (!luhnValido(t.numero)) errores.numero = "El número de tarjeta no es válido.";
  if (!t.titular.trim()) errores.titular = "Escribe el nombre del titular.";
  if (!vencimientoValido(t.vencimiento)) errores.vencimiento = "Fecha inválida o vencida (MM/AA).";
  if (!/^\d{3,4}$/.test(t.cvv)) errores.cvv = "El CVV debe tener 3 o 4 números.";
  return errores;
};
