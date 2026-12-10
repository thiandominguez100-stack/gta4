# Diseño: primera base de mundo abierto de Bahía Esmeralda

## Intención
Crear una experiencia original de mundo abierto urbano para navegador, tomando como referencia conceptual la densidad sistémica y la física de GTA IV. El usuario necesita una base jugable, con un protagonista claramente humanoide y una ciudad explorable; no desea multijugador todavía.

## Objetivos
- Página web estática que ejecute una escena 3D.
- Protagonista humanoide con volúmenes anatómicos, cara, ropa y extremidades articuladas.
- Caminar, correr, saltar y controlar la cámara en tercera persona.
- Entrar en un sedán y conducirlo.
- Cuerpo rígido, gravedad, colisiones y fuerzas de movimiento.
- Ciudad procedural con varios distritos, calles, edificios con detalles, parque, muelles, puente y agua.
- Sombras, iluminación, niebla y HUD.
- Investigación como documentación técnica en el repositorio.
- Proyecto listo para GitHub Pages.

## No objetivos de esta entrega
- No reproducir GTA IV, Liberty City, sus personajes o sus activos.
- No crear una campaña completa.
- No implementar interiores completos ni multijugador.
- No prometer calidad gráfica AAA.
- No afirmar que el vehículo ya tiene modelo profesional de neumáticos y suspensión.

## Decisiones
- Aplicación web estática con módulos ES y CDN para evitar una compilación pesada.
- Three.js para renderizado 3D.
- Cannon-es para cuerpos rígidos y colisiones.
- Humanoide procedural original como primera base anatómica; migración futura a modelo riggeado de licencia compatible.
- Ciudad procedural determinista.
- Mapa de sombras acotado, pixel ratio limitado y ventanas instanciadas para hardware integrado.
- Pruebas unitarias con el runner nativo de Node.js.
- CI de pruebas y sintaxis; workflow separado para GitHub Pages.

## Restricciones
- Sin activos propietarios de Rockstar.
- Conexión a Internet necesaria para cargar Three.js y Cannon-es desde CDN.
- Navegador con WebGL.
- Simulación local sin servidor.
- Rendimiento dependiente de navegador, resolución y GPU.

## Criterios de aceptación
1. npm test pasa.
2. npm run check:syntax pasa.
3. La aplicación expone controles para caminar, correr, saltar, cámara y vehículo.
4. El protagonista no es un cubo y tiene silueta humana articulada.
5. La ciudad incluye edificios e infraestructura originales.
6. La documentación distingue lo implementado de lo pendiente.
