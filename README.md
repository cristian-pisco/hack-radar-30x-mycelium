# Segundo cerebro de Ventas · Empresa X

Prototipo no code del reto **Comienza con tu segundo cerebro** (Mycelium, HackRadar 30X). Una simulación 3D navegable del onboarding de Mycelium para el área de **Ventas** de Empresa X, con foco en el manejo del correo de clientes y sus tres casos de uso más valiosos.

En este reto el prototipo reemplaza al repositorio. Este README explica la aplicación, sus flujos y su arquitectura.

Equipo: Jelouers.

## Qué es

Ana Torres, ejecutiva de cuentas de Empresa X, vende en Salud y Retail. Sus prospectos están en HubSpot, las llamadas en grabaciones de 40 minutos y lo que prometió por WhatsApp en su cabeza. El prototipo recorre, dentro de una oficina en 3D, cómo su segundo cerebro arranca (cuatro preguntas, conectar fuentes, primer día) y para qué lo usa todos los días. Sigue la misma historia y los mismos datos de la app web del equipo.

Todo es un ejemplo ilustrativo: Empresa X, sus personas, cifras y conversaciones son ficticias, como en las pantallas del reto. No se conectó ninguna fuente real.

## Las dos preguntas del reto

**¿Cómo arranca?**
1. Entrevista de cuatro preguntas con Truffle (qué le quita tiempo, con quién habla, qué revisa primero, qué puede ver Finanzas). Las respuestas se guardan y arman el perfil.
2. Mapeo de las cinco fuentes (Gmail, Drive, WhatsApp, Slack, Calendar): qué hay, dónde y tres huecos de conocimiento. Ana aprueba las conexiones.
3. Primer día: un Home armado con lo que dijo Ana y lo que Truffle encontró.

**¿Para qué lo usaría todos los días?**
1. **Radar de prospectos.** Cruza HubSpot, WhatsApp y correo, explica por qué se enfrió cada prospecto y redacta el seguimiento, que sale por WhatsApp o correo solo si Ana aprueba.
2. **Constructor de pitch.** Cruza la llamada del 25 de noviembre con los pitches de Salud que ya funcionaron y arma seis escenas en 4:50 de 5:00 para la reunión de las 15:00 con Farmacias Bienestar.
3. **Fichas de requerimientos.** Convierte la transcripción de una llamada de 38 minutos en una ficha con seis requerimientos y su fuente, disponible para todo el equipo.

Cierra con una matriz de permisos por área y el registro. También muestra qué hace Truffle cuando algo no está en el cerebro: lo dice y no inventa.

## Flujo

```
Inicio → Entrevista → Mapa de fuentes → Primer día → Caso 1 → Caso 2 → Caso 3 → Quién ve qué
```

Cada paso mueve la cámara, enciende hilos entre el escritorio de Ana y las fuentes o los objetos de la oficina (sala de reuniones, pipeline, cuentas clave) y cambia lo que muestra la pantalla del monitor. Navegación con flechas del teclado, los puntos o los botones.

## Arquitectura

| Archivo | Rol |
|---|---|
| `src/world.js` | Escena Three.js: oficina de ventas con escritorios, sala de reuniones de vidrio, pipeline en pared y tablero de cuentas. Materiales físicos, sombras suaves, texturas procedurales (concreto, yeso, madera). |
| `src/network.js` | La red de memoria: nodos, hilos que crecen y pulsos de recuperación en turquesa (el gesto de señal de la marca). |
| `src/paint.js` | Dibuja con canvas la pantalla del monitor (UI de Mycelium) y el tablero de rutas. |
| `src/story.js` | El guion: los ocho pasos, el contenido, las interacciones y las acciones sobre la escena. |
| `src/main.js` | Renderizador, luces, bloom, cámara y navegación. |
| `pitch.html` | Pitch en una página, con capturas del prototipo. |

Sin backend: todo corre en el navegador. Three.js y Vite, tipografías locales (Inter Tight, Inter y JetBrains Mono, la alternativa abierta de la marca).

## Marca

Usa el kit público de Mycelium (mycelium-ai.co/press): paleta Forest Floor oscura, turquesa solo en momentos de señal, personajes del kit en avatares, voz sin exclamaciones ni rayas largas.

## Correr

```bash
npm install
npm run dev
```

Build: `npm run build`. Para publicar en GitHub Pages se incluye el workflow `.github/workflows/pages.yml`.

## Límites

- El 3D usa geometría procedural; los personajes del kit se usan como avatares en la interfaz, no como modelos 3D.
- La demo está pensada para escritorio. En móvil funciona con el panel inferior, pero la experiencia completa es en pantalla grande.
- No se conectó Mycelium real: las respuestas son guion.
