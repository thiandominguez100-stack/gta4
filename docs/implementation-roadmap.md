# Hoja de ruta de GTA4 — Bahía Esmeralda

## Estado de la versión 0.1

Implementado como primera base jugable para navegador:
- Escena 3D original y cámara de tercera persona.
- Protagonista humanoide procedural con articulaciones visuales y anatomía básica, no un cubo.
- Movimiento a pie con aceleración gradual, correr y saltar.
- Cuerpo físico del protagonista con gravedad y colisión.
- Sedán original conducible con cuerpo rígido, aceleración por fuerza, frenado, dirección y colisiones.
- Ciudad procedural de cuatro sectores, aproximadamente 36 manzanas y edificios con fachadas, ventanas instanciadas, cubiertas y equipos.
- Calles, aceras, señalización horizontal, farolas, parque, muelles, contenedores y puente.
- Sombras direccionales, materiales PBR básicos, niebla y agua.
- Peatones con rutas peatonales simples.
- Objetivo de exploración hasta el puerto.
- HUD, minimapa, controles de teclado y controles táctiles básicos.
- Sonido sintético de motor mediante Web Audio.
- Pruebas unitarias de funciones matemáticas y comprobación de sintaxis.

## Fase 0.2 — locomoción y vehículo

- Reemplazar el humanoide procedural por un personaje riggeado con licencia compatible.
- Retarget de animaciones de reposo, caminar, correr, salto, aterrizaje, giro, entrada y salida del vehículo.
- IK de pies y adaptación a pendientes/escaleras.
- Modelo de neumático con adherencia longitudinal y lateral.
- Suspensión independiente por rueda con raycast.
- Centro de masa configurable y transferencia de carga.
- Modelo de daño de carrocería y componentes.

## Fase 0.3 — simulación urbana

- Grafo vial con carriles, intersecciones y semáforos.
- Vehículos de tráfico con rutas y control de velocidad.
- Peatones con objetivos, evitación de obstáculos y agendas.
- Eventos ambientales y reacciones contextuales.
- Cruces peatonales y transporte urbano.

## Fase 0.4 — mundo y arquitectura

- Ampliar el mapa mediante sectores conectados.
- LOD por distancia y carga/descarga por celdas.
- Interiores modulares y entradas funcionales.
- Texturas de fachada y señalética original.
- Puentes, túneles, parques y zonas rurales.
- Densidad urbana variable por distrito.

## Fase 0.5 — ambientación

- Ciclo horario completo con transición de temperatura de color.
- Lluvia, viento, niebla variable, charcos y superficies mojadas.
- Agua animada y reflejos de coste controlado.
- Sonido espacial de ambiente, tráfico, pasos y colisiones.
- Mezcla interior/exterior y oclusión acústica.

## Fase 0.6 — misiones y persistencia

- Sistema declarativo de misiones y objetivos.
- Personajes con diálogos originales.
- Guardado local validado y versionado.
- Propiedades, talleres, tiendas e inventario.
- Actividades secundarias y eventos dinámicos.

## Fase futura — multijugador

Fuera de alcance por ahora. Requiere diseño de autoridad del servidor, sincronización física, persistencia, validación de acciones y prevención de trampas. No se debe añadir hasta estabilizar la simulación local.
