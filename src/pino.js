/** Valor máximo permitido para el alto y la base. */
export const MAX_DIMENSION = 100;

const CARACTER_TRONCO = "#";
const PROPORCION_TRONCO = 1 / 5;

/**
 * Valida una dimensión del pino.
 * @param {unknown} valor
 * @param {string} nombre Nombre usado en el mensaje de error.
 * @throws {TypeError} Si no es un número entero.
 * @throws {RangeError} Si está fuera de 1..MAX_DIMENSION.
 */
export function validarDimension(valor, nombre) {
  if (!Number.isInteger(valor)) {
    throw new TypeError(`${nombre} debe ser un número entero.`);
  }
  if (valor <= 0 || valor > MAX_DIMENSION) {
    throw new RangeError(`${nombre} debe estar entre 1 y ${MAX_DIMENSION}.`);
  }
}

/**
 * Valida el carácter de dibujo.
 * @param {unknown} caracter
 * @throws {TypeError} Si no es un string.
 * @throws {RangeError} Si no mide exactamente 1 o es un espacio en blanco.
 */
export function validarCaracter(caracter) {
  if (typeof caracter !== "string") {
    throw new TypeError("El carácter debe ser un texto.");
  }
  if (caracter.length !== 1) {
    throw new RangeError("El carácter debe ser exactamente uno (los emojis no son válidos).");
  }
  if (caracter.trim() === "") {
    throw new RangeError("El carácter no puede ser un espacio en blanco.");
  }
}

/** Ancho mínimo que conserva la paridad de la base: 1 si es impar, 2 si es par. */
function anchoMinimo(base) {
  return base % 2 === 0 ? 2 : 1;
}

/** Ancho de una fila: crece de dos en dos para conservar la paridad de la base. */
function calcularAnchoFila(fila, alto, base) {
  if (alto === 1) return base;
  const inicio = anchoMinimo(base);
  const incrementos = (base - inicio) / 2;
  return inicio + 2 * Math.round((incrementos * fila) / (alto - 1));
}

function dibujarFila(ancho, base, caracter) {
  const margen = Math.floor((base - ancho) / 2);
  return " ".repeat(margen) + caracter.repeat(ancho);
}

/**
 * Genera el triángulo del pino en texto plano, sin tronco.
 * @param {number} alto Número de filas (1..MAX_DIMENSION).
 * @param {number} base Ancho de la última fila (1..MAX_DIMENSION).
 * @param {string} caracter Carácter de dibujo.
 * @returns {string} Filas separadas por "\n".
 */
export function generarPino(alto, base, caracter) {
  validarDimension(alto, "El alto");
  validarDimension(base, "La base");
  validarCaracter(caracter);

  return Array.from({ length: alto }, (_, fila) =>
    dibujarFila(calcularAnchoFila(fila, alto, base), base, caracter),
  ).join("\n");
}

/**
 * Genera el tronco: cerca de 1/5 del alto y de la base, centrado y con la
 * misma paridad que la base para quedar alineado con el pino.
 * @param {number} alto Alto del pino.
 * @param {number} base Base del pino.
 * @returns {string} Filas separadas por "\n".
 */
export function generarTronco(alto, base) {
  validarDimension(alto, "El alto");
  validarDimension(base, "La base");

  const minimo = anchoMinimo(base);
  const incrementos = Math.max(0, Math.round((base * PROPORCION_TRONCO - minimo) / 2));
  const fila = dibujarFila(minimo + 2 * incrementos, base, CARACTER_TRONCO);
  const filas = Math.max(1, Math.round(alto * PROPORCION_TRONCO));
  return Array(filas).fill(fila).join("\n");
}
