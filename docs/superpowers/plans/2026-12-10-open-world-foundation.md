# Plan de implementación — Bahía Esmeralda

## Objetivo
Crear una primera experiencia 3D local para navegador, con personaje humanoide articulado, ciudad original y conducción.

## Arquitectura
Módulos JavaScript ES. Three.js para renderizado; Cannon-es para cuerpos rígidos. La ciudad se genera proceduralmente con colisiones simplificadas.

## Tareas
1. Pruebas matemáticas y CI.
2. Física con unidades SI, gravedad y cuerpos rígidos.
3. Ciudad con calles, edificios, parque, puerto y puente.
4. Personaje humanoide y sedán conducible.
5. Cámara, controles, HUD, peatones, objetivo y audio.
6. Documentación y despliegue en GitHub Pages.

## Verificación pendiente
- Ejecutar npm test y npm run check:syntax en CI.
- Validar manualmente WebGL, cámara, colisiones y conducción en navegador.
- Habilitar GitHub Pages en Settings > Pages > GitHub Actions.
