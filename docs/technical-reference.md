# Referencia técnica de diseño: mundo abierto urbano

Este documento registra principios de diseño investigados a partir de análisis públicos de Grand Theft Auto IV y documentación técnica comunitaria. Se utiliza como referencia conceptual para un juego original. No incluye mapas extraídos, modelos, texturas, voces, música, código propietario ni reproducciones exactas de Liberty City.

## 1. Arquitectura de mundo abierto

Un mundo urbano convincente combina capas que comparten coordenadas y reglas:

- Geometría visible: terreno, edificios, calles, puentes, vegetación y mobiliario.
- Colisión: volúmenes físicos simples, separados de la malla visual cuando resulte eficiente.
- Navegación: rutas peatonales, grafo vial y conexiones entre sectores.
- Simulación: personajes, vehículos, actividades, clima y eventos.
- Streaming: carga y descarga de sectores según distancia y presupuesto de memoria.
- Presentación: iluminación, sombras, materiales, sonido espacial y HUD.

GTA IV organiza su ciudad inspirada en Nueva York y Nueva Jersey en cinco grandes regiones: Broker, Dukes, Bohan, Algonquin y Alderney. Bahía Esmeralda utiliza una región costera original con cuatro sectores funcionales: centro metropolitano, residencial, industrial y puerto.

## 2. Diseño urbano y arquitectura

La ciudad debe leerse como una red coherente, no como un conjunto aleatorio de edificios.

### Tipologías

- Centro: torres, oficinas, hoteles, locales, plazas, calles comerciales y avenidas.
- Residencial: edificios bajos y medios, viviendas, comercios de proximidad, patios y parques.
- Industrial: depósitos, fábricas, contenedores, grúas, patios de carga y vías de servicio.
- Costero: muelles, paseo, defensas marítimas, embarcaciones y conexión con el puerto.
- Infraestructura: puentes, pasos elevados, túneles, intersecciones, semáforos y accesos.

### Detalle arquitectónico

Un edificio debe componerse por elementos de escala distinta:
1. Volumen principal y zócalo.
2. Fachada y ritmo de huecos.
3. Marcos de ventanas y cristales.
4. Puertas, escaparates y señalética.
5. Cornisas, pilastras y balcones.
6. Parapetos, casetas de ascensor y equipos de cubierta.
7. Colisión simplificada que coincide con su volumen físico.

Las ventanas repetidas deben instanciarse para reducir llamadas de dibujo. Las fachadas cercanas pueden usar geometría más detallada; las lejanas necesitan LOD.

## 3. Física y vehículos

### Unidades y convenciones

El proyecto usa metros, segundos, kilogramos y newtons. La aceleración gravitatoria inicial es 9,82 m/s² hacia abajo. La simulación física utiliza paso fijo de 1/60 s con acumulación limitada para reducir inestabilidad cuando cae la tasa de cuadros.

### Cuerpo rígido

Cada cuerpo físico debe declarar masa, centro de masa, forma de colisión, fricción, restitución, velocidad lineal y angular, amortiguación y restricciones de rotación cuando proceda.

La masa y el centro de gravedad cambian la respuesta inercial. La fricción controla el intercambio tangencial entre superficies; la restitución controla cuánto rebote queda tras un impacto.

### Vehículos

Un vehículo convincente requiere:
- Masa y distribución aproximada del peso.
- Fuerza de propulsión.
- Resistencia al avance.
- Dirección dependiente de la velocidad.
- Frenado y marcha atrás.
- Suspensión por rueda.
- Adherencia longitudinal y lateral.
- Transferencia de carga al frenar y girar.
- Daño físico y visual independiente.

La versión 0.1 usa un cuerpo rígido de Cannon-es, fuerzas longitudinales, amortiguación y control de guiñada simplificado. Las ruedas visuales giran, pero todavía no hay un modelo de neumático ni una suspensión raycast de cuatro ruedas. No debe describirse como simulación automotriz profesional hasta implementar y validar esos sistemas.

### Personaje

El colisionador del protagonista es una aproximación capsuleada de varias formas. La malla visual es independiente y articulada. El movimiento aplica aceleración horizontal gradual, gravedad y salto. Las animaciones deben seguir la velocidad real para evitar deslizamiento de pies.

## 4. Anatomía, biomecánica y animación

El protagonista de la primera versión es un humanoide procedural original, con silueta anatómica, torso de perfil continuo, cuello, cabeza, rostro, brazos, antebrazos, manos, muslos, rodillas, pantorrillas y pies.

Es una plataforma de prototipado, no un modelo escaneado ni una reproducción de calidad de captura de movimiento. Una futura etapa debe migrar a un modelo humano riggeado con licencia compatible, pesos de piel y clips de animación dedicados.

Principios de animación:
- Cadena cinemática coherente desde pelvis a extremidades.
- Fases opuestas de brazos y piernas al caminar.
- Flexión de rodilla durante la oscilación.
- Inclinación moderada del torso al acelerar.
- Transiciones suaves entre reposo, caminar, correr, salto, aterrizaje y frenado.
- Ajuste de velocidad de animación según velocidad real.
- IK de pies para escaleras y pendientes en una fase posterior.

Los movimientos se deben validar con medidas de velocidad, longitud de paso, frecuencia de zancada y estabilidad de contacto con el suelo.

## 5. Peatones e inteligencia artificial

Cada peatón debe mantener un estado y un objetivo independiente. Una arquitectura adecuada separa objetivo, plan, acción, animación, percepción y replanificación.

La versión inicial usa rutas peatonales cíclicas de baja complejidad. No implementa todavía percepción social, evitación multiagente, agendas por hora ni tráfico autónomo completo.

## 6. Iluminación, materiales y clima

La calidad visual se obtiene con coherencia entre materiales, exposición, sombras y atmósfera:
- Materiales PBR: color base, rugosidad y metalicidad.
- Luz direccional: sol o fuente dominante.
- Luz hemisférica: relleno ambiental.
- Sombras: mapa acotado al área útil.
- Niebla: oculta el límite del mundo y aporta profundidad.
- Agua: material de baja rugosidad con animación y reflejos futuros.
- Clima: lluvia, nubes, charcos y cambios de visibilidad.
- Ciclo horario: temperatura de color, intensidad del sol y luces artificiales según hora.

La versión 0.1 incorpora luz direccional, sombras suaves, luz hemisférica, niebla y agua material. No implementa todavía lluvia física ni reflejos en tiempo real.

## 7. Audio

El diseño de sonido debe utilizar capas ambientales y fuentes espaciales:
- Motor y neumáticos por vehículo.
- Tráfico urbano y bocinas.
- Pasos y movimiento del personaje.
- Conversaciones y actividades peatonales.
- Viento, agua y ambiente industrial.
- Reverberación y filtrado según interior/exterior.
- Radio con contenido original y licenciado.

La investigación pública sobre el audio de GTA IV describe miles de efectos y combinaciones de capas. La lección transferible es la mezcla contextual y espacial; no se copian grabaciones, emisoras, canciones ni diálogos del juego original.

La versión 0.1 produce un tono de motor sintético mediante Web Audio y no contiene grabaciones comerciales.

## 8. Misiones y progresión

Una misión debe modelarse como una máquina de estados: disponible, iniciada, objetivo activo, en progreso, completada, fallida o cancelada. Los objetivos deben depender de eventos del mundo (llegar a una zona, entrar en un vehículo, interactuar con un personaje) y no de pantallas independientes. La versión 0.1 contiene un objetivo de exploración que se completa al llegar al puerto.

## 9. Optimización para hardware modesto

El proyecto apunta a navegadores WebGL con presupuesto conservador:
- Limitar pixel ratio.
- Instanciar elementos repetidos.
- Usar colisiones simplificadas.
- Limitar luces dinámicas.
- Acotar distancia de cámara y niebla.
- Separar simulación cercana de decoración distante.
- Reducir peatones activos fuera de cámara.
- Evitar postprocesado costoso.
- Mantener los recursos por sector.

La referencia de desarrollo incluye CPU de dos núcleos, 8 GB de RAM y GPU integrada. Por eso la calidad de sombras y el pixel ratio se limitan para priorizar estabilidad.

## 10. Fuentes de referencia

- LibertyFlux, análisis comunitario de la arquitectura de GTA IV: https://monstercameron.github.io/LibertyFlux/engine.html
- GamesRadar, entrevista al equipo de audio de Rockstar North: https://www.gamesradar.com/grand-theft-auto-iv-audio-qa/
- GTABase, guía geográfica de Liberty City: https://www.gtabase.com/grand-theft-auto-iv/map-locations/

Estas fuentes sirven para estudiar ideas y sistemas. Los activos, el código, la geografía y la narrativa del proyecto deben ser originales.
