import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { MAX_DIMENSION, generarPino, generarTronco } from "../src/pino.js";

const filasDe = (texto) => texto.split("\n");
const anchosDe = (texto) => filasDe(texto).map((fila) => fila.trim().length);

describe("generarPino: geometría", () => {
  test("caso estándar (10, 10, '*')", () => {
    const esperado = [
      "    **",
      "    **",
      "   ****",
      "   ****",
      "  ******",
      "  ******",
      " ********",
      " ********",
      "**********",
      "**********",
    ].join("\n");
    assert.equal(generarPino(10, 10, "*"), esperado);
  });

  test("base impar: inicia en 1 y usa anchos impares", () => {
    assert.equal(generarPino(5, 9, "*"), "    *\n   ***\n  *****\n *******\n*********");
  });

  test("base par: inicia en 2 y usa anchos pares", () => {
    assert.equal(generarPino(4, 8, "o"), "   oo\n  oooo\n oooooo\noooooooo");
  });

  test("alto > base", () => {
    assert.deepEqual(anchosDe(generarPino(9, 5, "*")), [1, 1, 3, 3, 3, 3, 5, 5, 5]);
  });

  test("base > alto", () => {
    assert.deepEqual(anchosDe(generarPino(3, 21, "*")), [1, 11, 21]);
  });

  test("alto = 1 devuelve una sola línea con la base completa", () => {
    assert.equal(generarPino(1, 7, "*"), "*******");
    assert.equal(generarPino(1, 8, "*"), "********");
    assert.equal(generarPino(1, 1, "*"), "*");
  });

  test("base = 1 devuelve una columna vertical", () => {
    assert.equal(generarPino(4, 1, "*"), "*\n*\n*\n*");
  });

  test("todas las dimensiones válidas cumplen las reglas geométricas", () => {
    for (let alto = 1; alto <= MAX_DIMENSION; alto++) {
      for (let base = 1; base <= MAX_DIMENSION; base++) {
        const caso = `alto=${alto}, base=${base}`;
        const filas = filasDe(generarPino(alto, base, "x"));
        assert.equal(filas.length, alto, caso);
        assert.equal(filas.at(-1), "x".repeat(base), caso);
        if (alto > 1) assert.equal(filas[0].trim().length, base % 2 === 0 ? 2 : 1, caso);

        let anterior = 0;
        for (const fila of filas) {
          const ancho = fila.trim().length;
          const margen = fila.length - ancho;
          assert.equal(fila, " ".repeat(margen) + "x".repeat(ancho), caso);
          // Simetría: el margen izquierdo es igual al espacio restante a la derecha.
          assert.equal(margen * 2 + ancho, base, caso);
          assert.ok(ancho >= anterior, `${caso}: las filas no deben encogerse`);
          anterior = ancho;
        }
      }
    }
  });

  test("respeta la firma de tres parámetros", () => {
    assert.equal(generarPino.length, 3);
  });
});

describe("generarPino: validaciones", () => {
  const noEnteros = [true, false, "10", 10.5, NaN, Infinity, null, undefined, 10n, [], {}];
  const fueraDeRango = [0, -1, MAX_DIMENSION + 1];

  for (const valor of noEnteros) {
    const etiqueta = `${typeof valor} ${typeof valor === "object" ? JSON.stringify(valor) : String(valor)}`;
    test(`TypeError si alto o base es ${etiqueta}`, () => {
      assert.throws(() => generarPino(valor, 10, "*"), TypeError);
      assert.throws(() => generarPino(10, valor, "*"), TypeError);
    });
  }

  for (const valor of fueraDeRango) {
    test(`RangeError si alto o base es ${valor}`, () => {
      assert.throws(() => generarPino(valor, 10, "*"), RangeError);
      assert.throws(() => generarPino(10, valor, "*"), RangeError);
    });
  }

  test("acepta exactamente MAX_DIMENSION = 100", () => {
    assert.equal(MAX_DIMENSION, 100);
    assert.doesNotThrow(() => generarPino(MAX_DIMENSION, MAX_DIMENSION, "*"));
  });

  test("TypeError si el carácter no es string", () => {
    for (const valor of [1, true, null, undefined, ["*"], {}]) {
      assert.throws(() => generarPino(10, 10, valor), TypeError);
    }
  });

  test("RangeError si el carácter no mide 1 o es espacio en blanco", () => {
    for (const valor of ["", "**", "🎄", " ", "\t", "\n"]) {
      assert.throws(() => generarPino(10, 10, valor), RangeError);
    }
  });
});

describe("generarTronco", () => {
  test("es proporcional y centrado", () => {
    assert.equal(generarTronco(10, 10), "    ##\n    ##");
    assert.equal(generarTronco(15, 25), Array(3).fill(" ".repeat(10) + "#####").join("\n"));
  });

  test("queda alineado con el pino para cualquier base", () => {
    for (let base = 1; base <= MAX_DIMENSION; base++) {
      const fila = generarTronco(1, base);
      const ancho = fila.trim().length;
      assert.ok(ancho >= 1 && ancho <= base, `base=${base}`);
      assert.equal((fila.length - ancho) * 2 + ancho, base, `base=${base}`);
    }
  });

  test("valida sus dimensiones", () => {
    assert.throws(() => generarTronco("10", 10), TypeError);
    assert.throws(() => generarTronco(10, 0), RangeError);
  });
});
