# Un lunes en Andina

Prototipo no code del reto **Comienza con tu segundo cerebro** (Mycelium, HackRadar 30X). Una simulación 3D navegable del onboarding de Mycelium para el área de **Ventas** de Andina Alimentos, con foco en el manejo del correo de clientes y sus tres casos de uso más valiosos.

En este reto el prototipo reemplaza al repositorio. Este README explica la aplicación, sus flujos y su arquitectura.

Equipo: Jelouers.

## Qué es

Diego entra por primera vez al equipo de Ventas de una distribuidora de 28 personas (la empresa de ejemplo del material del reto). Los correos de clientes se pierden entre 3.870 hilos, los precios están en propuestas viejas y cómo compra cada cuenta solo lo sabe Camila. El prototipo recorre, dentro de una oficina en 3D, cómo su segundo cerebro arranca y para qué lo usa todos los días.

Todo es un ejemplo ilustrativo: Andina Alimentos, sus personas, cifras y conversaciones son ficticias, como en las pantallas del reto. No se conectó ninguna fuente real.

## Las dos preguntas del reto

**¿Cómo arranca?**
1. Entrevista de cuatro preguntas con Truffle (qué le quita tiempo, con quién habla, qué revisa primero, qué puede ver Finanzas). Las respuestas se guardan y arman el perfil.
2. Mapeo de las cinco fuentes (Gmail, Drive, WhatsApp, Slack, Calendar): qué hay, dónde y tres huecos de conocimiento. Diego aprueba las conexiones.
3. Primer día: un Home armado con lo que dijo Diego y lo que Truffle encontró.

**¿Para qué lo usaría todos los días?**
1. **Correo de clientes.** Cruza correo, propuestas de Drive y calendario, responde con fuentes y redacta la respuesta al cliente con el precio de la última propuesta. Sale solo si Diego aprueba.
2. **Seguimiento.** Cruza correos enviados, pipeline y política de descuentos, marca las cotizaciones frías en el pipeline y redacta los seguimientos. El descuento que supera el tope espera el sí de Finanzas y de Laura.
3. **Si Camila no está.** Convierte la nota de voz de Camila, la hoja de seguimiento y doce correos en notas de cuenta que todo el equipo de ventas puede consultar, con fuente.

Cierra con una matriz de permisos por área y el registro de Amanita. También muestra qué hace Truffle cuando algo no está en el cerebro: lo dice y no inventa.

## Flujo

```
Inicio → Entrevista → Mapa de fuentes → Primer día → Caso 1 → Caso 2 → Caso 3 → Quién ve qué
```

Cada paso mueve la cámara, enciende hilos entre el escritorio de Diego y las fuentes o los objetos de la oficina (sala de reuniones, pipeline, cuentas clave) y cambia lo que muestra la pantalla del monitor. Navegación con flechas del teclado, los puntos o los botones.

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
