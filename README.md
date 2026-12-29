# Generador de Pino Navideño

Aplicación web interactiva desarrollada con **HTML5, CSS3 y JavaScript Vanilla** (cero dependencias externas) para generar un pino de Navidad personalizable a partir de `Alto`, `Base` y `Carácter`.

## Características

- **Lógica pura (`generarPino`)**: devuelve la estructura geométrica en texto plano (`\n`) con interpolación lineal independiente, simetría por paridad (base impar inicia en `1`, base par inicia en `2`) y validación estricta de tipos y rangos.
- **Interfaz interactiva**: panel de controles (`Alto`, `Base`, `Carácter`, `Ejecutar` y `Reiniciar`), animación de caja de regalo con mensaje *"¡Feliz Navidad!"* y luces navideñas animadas en tiempo real.
- **Despliegue en la nube**: listo para ejecutarse directamente en **GitHub Pages**.

## Estructura del proyecto

```text
generador-pino/
├── index.html           # Interfaz principal y controles
├── styles.css           # Estilos, animaciones de regalo y luces
├── src/
│   ├── pino.js          # Lógica pura: generarPino(alto, base, caracter)
│   └── app.js           # Control del DOM, validaciones visuales y animaciones
├── tests/
│   └── pino.test.js     # Pruebas unitarias nativas (node --test)
├── package.json         # Módulos ES y script de pruebas (sin dependencias)
└── README.md            # Documentación y ejemplos de uso
```

## Ejecución local

```bash
git clone https://github.com/hectorfuentesz/generador-pino.git
cd generador-pino
```

Inicia un servidor local (o usa una extensión como Live Server):

```bash
python3 -m http.server 8000
```

Abre `http://localhost:8000` en tu navegador. Abrir `index.html` con doble clic no funciona, porque los navegadores bloquean los módulos ES sin un servidor.

## Pruebas unitarias

Requiere Node.js 18+:

```bash
node --test
```
