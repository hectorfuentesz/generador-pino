# Generador de Pino

Utilidad modular en Python para generar pinos navideños en texto plano con dimensiones personalizables, simetría por paridad, tronco opcional y validación estricta de entradas.

Desarrollado con **Python 3.10+** usando únicamente la librería estándar (cero dependencias externas).

## Estructura del proyecto

```text
generador-pino/
├── src/
│   ├── __init__.py
│   └── pino.py          # Lógica pura: generar_pino(alto, base, caracter, incluir_tronco)
├── tests/
│   └── test_pino.py     # Pruebas unitarias (casos normales, bordes y errores)
├── main.py              # Punto de entrada interactivo / argumentos CLI
└── README.md            # Documentación y ejemplos de uso
```

## Ejecución

```bash
git clone https://github.com/hectorfuentesz/generador-pino.git
cd generador-pino
```

**Modo CLI:**
```bash
python3 main.py 5 9 "*"
python3 main.py 5 9 "*" --tronco
```

**Modo interactivo:**
```bash
python3 main.py
```

## Pruebas unitarias

```bash
python3 -m unittest discover -s tests -v
```
