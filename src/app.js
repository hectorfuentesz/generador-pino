import { generarPino, generarTronco, validarCaracter, validarDimension } from "./pino.js";

// Tiempos de la caja en milisegundos; styles.css usa los mismos valores.
const INICIO_REVELADO = 1000;
const FIN_REVELADO = 1500;

const SEPARACION_LUCES = 7;
const CICLO_LUCES = 6; // segundos; igual que la animación "luces" de styles.css
const COLORES_LUCES = 4;

const formulario = document.getElementById("formulario");
const botonEjecutar = document.getElementById("ejecutar");
const botonReiniciar = document.getElementById("reiniciar");
const mensajeError = document.getElementById("error");
const escenario = document.getElementById("escenario");
const leyenda = document.getElementById("leyenda");
const caja = document.getElementById("caja");
const pino = document.getElementById("pino");
const campos = {
  alto: document.getElementById("alto"),
  base: document.getElementById("base"),
  caracter: document.getElementById("caracter"),
};

const movimientoReducido = window.matchMedia("(prefers-reduced-motion: reduce)");

/** Estados: cerrada → abriendo → revelando → lista. */
let estado = "cerrada";
let temporizadores = [];

function cambiarEstado(nuevo) {
  estado = nuevo;
  escenario.dataset.estado = nuevo;
  const animando = nuevo === "abriendo" || nuevo === "revelando";
  // aria-disabled, a diferencia de disabled, no le quita el foco al botón.
  botonEjecutar.setAttribute("aria-disabled", String(animando));
}

// ---------- Entradas y errores ----------

/** Un campo vacío o no numérico se convierte en NaN para que la validación lo rechace. */
function leerNumero(campo) {
  return campo.value.trim() === "" ? NaN : Number(campo.value);
}

function leerValores() {
  return {
    alto: leerNumero(campos.alto),
    base: leerNumero(campos.base),
    caracter: campos.caracter.value,
  };
}

/** Marca los campos inválidos y devuelve si todos son correctos. */
function validarFormulario({ alto, base, caracter }) {
  const validaciones = [
    [campos.alto, () => validarDimension(alto, "El alto")],
    [campos.base, () => validarDimension(base, "La base")],
    [campos.caracter, () => validarCaracter(caracter)],
  ];
  const errores = [];
  for (const [campo, validar] of validaciones) {
    campo.removeAttribute("aria-invalid");
    try {
      validar();
    } catch (error) {
      campo.setAttribute("aria-invalid", "true");
      errores.push(error.message);
    }
  }
  mensajeError.textContent = errores.join(" ");
  return errores.length === 0;
}

function limpiarErrores() {
  mensajeError.textContent = "";
  Object.values(campos).forEach((campo) => campo.removeAttribute("aria-invalid"));
}

function animar(elemento, fotogramas, duracion) {
  if (movimientoReducido.matches) return;
  elemento.getAnimations().forEach((animacion) => {
    // Solo se cancelan las creadas aquí, no las definidas en CSS.
    if (animacion.id === "app") animacion.cancel();
  });
  elemento.animate(fotogramas, { id: "app", duration: duracion, easing: "ease-out" });
}

function vibrar(elemento) {
  const desplazamientos = [0, -8, 8, -6, 6, -3, 0];
  animar(elemento, desplazamientos.map((x) => ({ transform: `translateX(${x}px)` })), 400);
}

// ---------- Dibujo del pino ----------

/** Guirnaldas diagonales medidas desde el centro de cada fila. */
function esLuz(fila, columna, ancho) {
  const desdeCentro = columna - Math.floor((ancho - 1) / 2);
  return (fila * 3 + desdeCentro + 4) % SEPARACION_LUCES === 0;
}

function crearLuz(caracter, indice) {
  const luz = document.createElement("span");
  luz.className = "luz";
  luz.textContent = caracter;
  // El retraso negativo hace que luces vecinas empiecen en colores distintos.
  luz.style.animationDelay = `${-(indice % COLORES_LUCES) * (CICLO_LUCES / COLORES_LUCES)}s`;
  return luz;
}

function crearFila(clase, contenido) {
  const fila = document.createElement("div");
  fila.className = clase;
  fila.append(...contenido);
  return fila;
}

/** Ancho del carácter respecto al tamaño de fuente (★ o 木 son más anchos que *). */
function medirCaracter(caracter) {
  const muestra = document.createElement("span");
  muestra.className = "muestra";
  muestra.textContent = caracter.repeat(10);
  escenario.append(muestra);
  const proporcion = muestra.getBoundingClientRect().width / 10 / 100;
  muestra.remove();
  return proporcion;
}

function dibujarPino({ alto, base, caracter }) {
  // El centrado lo hace CSS, así que se descarta el margen de espacios.
  const sinMargen = (texto) => texto.split("\n").map((linea) => linea.trimStart());
  const filasPino = sinMargen(generarPino(alto, base, caracter));
  const filasTronco = sinMargen(generarTronco(alto, base));

  let luces = 0;
  const elementos = filasPino.map((linea, fila) => {
    if (fila === 0) return crearFila("punta", [linea]);
    const contenido = Array.from(linea, (letra, columna) =>
      esLuz(fila, columna, linea.length) ? crearLuz(letra, luces++) : letra,
    );
    return crearFila("follaje", contenido);
  });
  elementos.push(...filasTronco.map((linea) => crearFila("tronco", [linea])));

  // styles.css calcula el tamaño de fuente a partir de estas variables.
  pino.style.setProperty("--columnas", base);
  pino.style.setProperty("--filas", elementos.length);
  pino.style.setProperty("--ancho-caracter", Math.max(medirCaracter(caracter), medirCaracter("#")));
  pino.setAttribute("aria-label", `Pino de ${alto} filas y base ${base}, dibujado con ${caracter}`);
  pino.replaceChildren(...elementos);
}

// ---------- Secuencia ----------

function mostrarPino() {
  pino.hidden = false;
  animar(
    pino,
    [
      { opacity: 0, transform: "scale(0.94)" },
      { opacity: 1, transform: "scale(1)" },
    ],
    FIN_REVELADO - INICIO_REVELADO,
  );
}

function abrirCaja(valores) {
  leyenda.textContent = "¡Feliz Navidad!";
  dibujarPino(valores);

  if (movimientoReducido.matches) {
    mostrarPino();
    cambiarEstado("lista");
    return;
  }

  cambiarEstado("abriendo");
  temporizadores = [
    setTimeout(() => {
      cambiarEstado("revelando");
      mostrarPino();
    }, INICIO_REVELADO),
    setTimeout(() => cambiarEstado("lista"), FIN_REVELADO),
  ];
}

function ejecutar(evento) {
  evento.preventDefault();
  if (estado === "abriendo" || estado === "revelando") return;

  const valores = leerValores();
  if (!validarFormulario(valores)) {
    vibrar(estado === "cerrada" ? caja : pino);
    return;
  }

  if (estado === "cerrada") {
    abrirCaja(valores);
  } else {
    dibujarPino(valores);
    mostrarPino();
  }
}

function reiniciar() {
  temporizadores.forEach(clearTimeout);
  temporizadores = [];
  formulario.reset();
  limpiarErrores();
  leyenda.textContent = "";
  pino.hidden = true;
  pino.replaceChildren();
  cambiarEstado("cerrada");
}

formulario.addEventListener("submit", ejecutar);
botonReiniciar.addEventListener("click", reiniciar);
