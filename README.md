# GTA4 — Bahía Esmeralda

Prototipo original de mundo abierto 3D para navegador. El nombre del repositorio es GTA4, pero el juego utiliza una ciudad, personajes, vehículos, misiones y recursos originales; no contiene activos ni código propietario de Rockstar.

## Qué incluye la primera versión

- Escena 3D en tercera persona con iluminación y sombras.
- Protagonista humanoide procedural con cabeza, rostro, torso, ropa y extremidades articuladas. No es un cubo ni un modelo LEGO.
- Movimiento a pie: caminar, correr y saltar.
- Sedán conducible con cuerpo rígido, fuerzas, frenado, giro y colisiones.
- Ciudad procedural de varios sectores, manzanas, edificios detallados, puente, muelles, parque, contenedores y farolas.
- Peatones con recorridos sencillos.
- Objetivo de exploración hasta el puerto.
- Minimapa, HUD, sonido sintético de motor y controles táctiles.

## Cómo jugar

La aplicación es estática y se puede publicar en GitHub Pages. Para probarla localmente, sirve la carpeta raíz con un servidor HTTP:

    npx serve .

Luego abre la URL local que indique el servidor. No abras index.html mediante file://, porque el navegador restringe los módulos ES. También se puede usar la extensión Live Server de Visual Studio Code.

## Controles

| Acción | Tecla |
|---|---|
| Caminar | W A S D |
| Correr | Shift |
| Saltar | Espacio |
| Girar cámara | Ratón |
| Capturar/liberar cámara | Clic en la escena / Escape |
| Entrar o salir del sedán | E |
| Conducir | W A S D |
| Frenar | Espacio |

En pantallas táctiles aparecen controles en pantalla.

## Publicar en GitHub Pages

1. Abre Settings → Pages.
2. En Build and deployment, selecciona GitHub Actions como fuente.
3. El workflow .github/workflows/pages.yml publica la página al hacer push en main.
4. Cuando termine la acción, GitHub mostrará la URL en la sección Pages y en el entorno del workflow.

## Pruebas

Requiere Node.js 22 o superior:

    npm test
    npm run check:syntax

## Tecnología

- Three.js 0.170.0: renderizado 3D.
- Cannon-es 0.20.0: simulación de cuerpos rígidos.
- JavaScript ES modules: lógica.
- Web Audio API: sonido sintético.
- GitHub Actions: pruebas y publicación.

Las dependencias 3D se cargan desde jsDelivr, por lo que la primera versión necesita conexión a Internet.

## Alcance y limitaciones honestas

Esta es una base jugable temprana, no un GTA IV completo ni un producto AAA. El personaje es una construcción procedural anatómica; todavía no usa un modelo humano profesional con captura de movimiento. La conducción utiliza un cuerpo rígido con fuerzas y giro simplificado; todavía no incorpora neumáticos con modelo de adherencia ni suspensión independiente por rueda. Los peatones siguen rutas simples; aún no tienen agendas, conversaciones ni percepción social avanzada. El objetivo actual es una prueba de exploración, no una campaña narrativa.

La hoja de ruta y el análisis de diseño están en docs/.


## Ajustes de jugabilidad (diciembre de 2026)

- Se alineó la altura visual del personaje con su cápsula de colisión para evitar que los pies atraviesen el suelo.
- Se refinó la geometría del personaje y la respuesta de movimiento en tierra.
- Se revisó la tracción y la dirección del sedán.
- El audio del motor ahora inicia desactivado y tiene un nivel más suave al activarlo.


## Controles actualizados

- **E:** entrar o salir del sedán cuando estés cerca.
- **W:** acelerar hacia delante.
- **S:** frenar y pasar a reversa.
- **A / D:** girar.
- **Espacio:** freno fuerte.
- **Ratón:** mover la cámara.

El sedán usa un controlador de conducción arcade con velocidad longitudinal, agarre lateral y giro progresivo. El tráfico de fondo y los peatones siguen rutas predefinidas para mantener el consumo de recursos moderado.
