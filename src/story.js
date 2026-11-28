import * as THREE from "three";

const V = (x, y, z) => new THREE.Vector3(x, y, z);

export function buildSteps(api) {
  const { network, world, panel } = api;
  const img = (k) => `<img class="avatar" src="${api.base}chars/${k}.jpg" alt="${k}">`;
  const ctx = api.ctx;

  network.addNode("hub", V(7.47, 2.0, 3.07), "Diego", "source");
  network.addNode("gmail", V(4.6, 3.7, 3.4), "Gmail", "source");
  network.addNode("drive", V(6.0, 4.5, 1.2), "Drive", "source");
  network.addNode("whatsapp", V(8.9, 4.2, 1.0), "WhatsApp", "source");
  network.addNode("slack", V(10.3, 3.5, 2.6), "Slack", "source");
  network.addNode("calendar", V(3.7, 2.7, 5.0), "Calendar", "source");
  network.addNode("truck", V(-6.0, 3.7, 6.5), "Camión Ruta Norte", "thing");
  network.addNode("stock", V(2.2, 5.0, -9.2), "Bodega", "thing");
  network.addNode("board", V(7.0, 4.5, -5.2), "Tablero de rutas", "thing");

  const th = {};
  ["gmail", "drive", "whatsapp", "slack", "calendar"].forEach((id, i) => {
    th[id] = network.connect("hub", id, { lift: 0.5 + i * 0.12, sway: (i - 2) * 0.2 });
  });
  th.truck = network.connect("hub", "truck", { lift: 2.2, sway: 0 });
  th.stock = network.connect("hub", "stock", { lift: 2.4, sway: 0 });
  th.board = network.connect("hub", "board", { lift: 1.8, sway: 0.3 });

  const counts = { gmail: "1.204 correos", drive: "340 archivos", whatsapp: "3 grupos", slack: "2 canales", calendar: "86 eventos" };

  function resetScene() {
    network.clear();
    world.truckLight.material.color.set(0xe6a23a);
    world.truckLight.material.emissive.set(0xe6a23a);
    world.racks.forEach((r) => r.slots.forEach((s) => s.sacks.forEach((m) => (m.material.emissive.setHex(0x000000)))));
  }

  function stream(el, text, done) {
    el.classList.add("typing");
    el.textContent = "";
    let i = 0;
    const tick = () => {
      i += 2;
      el.textContent = text.slice(0, i);
      if (i < text.length) setTimeout(tick, 16);
      else {
        el.classList.remove("typing");
        if (done) done();
      }
    };
    tick();
  }

  function html(s) {
    panel.innerHTML = `<div class="fade">${s}</div>`;
  }

  const steps = [];

  steps.push({
    name: "Inicio",
    cam: { pos: [12.5, 3.4, 11.5], target: [-0.5, 1.8, -3] },
    enter() {
      resetScene();
      api.setScreen({ view: "empty" });
      html(`
        <p class="eyebrow">Reto Mycelium · Operaciones</p>
        <h1>Un lunes en Andina Alimentos</h1>
        <p>Diego entra por primera vez a Operaciones de una distribuidora de 28 personas. Las rutas viven en el WhatsApp de Don Jorge, el stock en una hoja que solo abre Sofía y los acuerdos con clientes en correos viejos.</p>
        <p>Este es el recorrido de <b>Diego en su primer día</b> con su segundo cerebro: cómo arranca, y los tres casos con los que lo usaría todos los días.</p>
        <div class="card"><h3>Qué vas a ver</h3><p>1. La entrevista inicial con Bolete<br>2. El mapa de dónde vive la información<br>3. Su primer día<br>4. Tres casos de uso con pasos que puedes tocar<br>5. Quién ve qué</p></div>
        <div class="actions"><button class="act primary" id="go">Empezar</button></div>
        <p style="margin-top:14px"><small>Usa las flechas del teclado o los puntos de abajo.</small></p>`);
      panel.querySelector("#go").onclick = () => api.go(1);
    },
  });

  steps.push({
    name: "Entrevista",
    cam: { pos: [5.4, 1.75, 6.0], target: [7.4, 1.35, 3.1] },
    enter() {
      resetScene();
      api.setScreen({ view: "empty" });
      ctx.answers = ctx.answers || {};
      const qs = [
        { key: "tiempo", q: "Para empezar: ¿qué te quita más tiempo en un día normal?", opts: ["Buscar dónde está un pedido", "Cuadrar el inventario", "Coordinar rutas por WhatsApp"] },
        { key: "gente", q: "¿Con quién hablas más?", opts: ["Conductores", "Proveedores", "Clientes grandes"] },
        { key: "critico", q: "¿Qué no puedes dejar de revisar cada mañana?", opts: ["Pedidos que salen hoy", "Stock que se agota", "Quejas de clientes"] },
        { key: "finanzas", q: "Última: ¿qué puede ver Finanzas de tu área?", opts: ["Solo costos de transporte", "Todo", "Nada, yo se lo paso"] },
      ];
      let idx = Object.keys(ctx.answers).length >= 4 ? 4 : 0;
      const render = () => {
        const done = qs.slice(0, idx).map((q) => `<div class="bubble">${q.q}</div><div class="bubble me">${ctx.answers[q.key]}</div>`).join("");
        if (idx >= qs.length) {
          html(`
            <p class="eyebrow">Entrevista inicial · 4 preguntas</p>
            <h2>Esto fue lo que Bolete entendió</h2>
            <div class="card"><dl class="kv">
              <dt>Quién eres</dt><dd>Diego, Operaciones, primer día</dd>
              <dt>Lo que más te frena</dt><dd>${ctx.answers.tiempo}</dd>
              <dt>Hablas con</dt><dd>${ctx.answers.gente}</dd>
              <dt>Revisas primero</dt><dd>${ctx.answers.critico}</dd>
              <dt>Finanzas ve</dt><dd>${ctx.answers.finanzas}</dd>
            </dl></div>
            <p>Con esto Bolete ya sabe qué buscar primero y qué no mostrarle a nadie más. Cuatro preguntas, menos de dos minutos, sin formularios.</p>
            <div class="actions"><button class="act ghost" id="redo">Responder de nuevo</button><button class="act primary" id="next2">Mapear mis fuentes</button></div>`);
          panel.querySelector("#redo").onclick = () => {
            ctx.answers = {};
            idx = 0;
            render();
          };
          panel.querySelector("#next2").onclick = () => api.go(2);
          return;
        }
        const q = qs[idx];
        html(`
          <div class="row" style="margin-bottom:14px">${img("bolete")}<div><p class="eyebrow" style="margin:0">Bolete · operaciones</p><b>Hola Diego, bienvenido</b></div></div>
          ${done}
          <div class="bubble">${q.q}</div>
          <div class="chips">${q.opts.map((o) => `<button class="chip" data-o="${o}">${o}</button>`).join("")}</div>
          <p><small>Pregunta ${idx + 1} de 4</small></p>`);
        panel.querySelectorAll(".chip").forEach((b) => {
          b.onclick = () => {
            ctx.answers[q.key] = b.dataset.o;
            idx++;
            render();
          };
        });
      };
      render();
    },
  });

  steps.push({
    name: "Mapa",
    cam: { pos: [4.0, 4.1, 10.2], target: [7.2, 2.7, 2.2] },
    enter() {
      resetScene();
      api.setScreen({ view: "empty" });
      network.show("hub", true);
      const ids = ["gmail", "drive", "whatsapp", "slack", "calendar"];
      ids.forEach((id) => network.setCount(id, counts[id]));
      network.growAll(ids.map((id) => th[id]), 0.35);
      ids.forEach((id, i) => setTimeout(() => network.firePulse(th[id]), 700 + i * 350));
      html(`
        <p class="eyebrow">Mapeo de la información</p>
        <h2>Dónde vive lo que Operaciones necesita</h2>
        <p>Bolete lee las cinco fuentes de Diego una sola vez y arma el mapa: <b>qué hay, dónde y quién lo cuida</b>. Cada honguito ve solo lo que su trabajo necesita.</p>
        <div class="card"><h3>Lo que encontró</h3><p>1.204 correos, 340 archivos, 3 grupos de WhatsApp, 2 canales de Slack y 86 eventos de calendario.</p></div>
        <div class="card gap"><h3>Hueco 1 · las rutas solo las sabe Jorge</h3><p>Viven en notas de voz y en un tablero a mano. Si él falta, se frena el reparto.</p></div>
        <div class="card gap"><h3>Hueco 2 · el stock mínimo no está a la vista</h3><p>Está en una hoja de Drive que solo abre Ventas.</p></div>
        <div class="card gap"><h3>Hueco 3 · los acuerdos de entrega están en correos de 2024</h3><p>Horarios por cliente, sin una nota que los reúna.</p></div>
        <div class="actions"><button class="act primary" id="ok">Aprobar estas conexiones</button></div>`);
      panel.querySelector("#ok").onclick = () => {
        api.toast("Conexiones aprobadas. Amanita las dejó en el registro.");
        setTimeout(() => api.go(3), 900);
      };
    },
  });

  steps.push({
    name: "Primer día",
    cam: { pos: [6.2, 1.6, 5.0], target: [7.47, 1.42, 3.07] },
    enter() {
      resetScene();
      network.show("hub", true);
      api.setScreen({ view: "home" });
      html(`
        <p class="eyebrow">Su primer día</p>
        <h2>Diego abre su Home y ya sabe por dónde empezar</h2>
        <p>No hay una página en blanco. Bolete le armó el día con lo que encontró en sus fuentes y con lo que Diego dijo que le importa.</p>
        <div class="card"><h3>Pedidos que salen hoy</h3><p>Hotel Casa Verde sale por la Ruta Norte. Bolete ya sabe quién maneja y a qué hora.</p></div>
        <div class="card"><h3>Stock que se agota</h3><p>Hay un producto en riesgo antes del 10 de diciembre. Lo ves en el caso 2.</p></div>
        <div class="card"><h3>Lo que nadie ha anotado</h3><p>Las rutas de Don Jorge. Lo ves en el caso 3.</p></div>
        <p>El valor se ve antes de la primera pregunta: <b>Diego sabe qué pasa hoy sin interrumpir a nadie.</b></p>
        <div class="actions"><button class="act primary" id="n">Probar el caso 1</button></div>`);
      panel.querySelector("#n").onclick = () => api.go(4);
    },
  });

  steps.push({
    name: "Caso 1",
    cam: { pos: [3.0, 3.4, 15.5], target: [-5.0, 2.0, 6.5] },
    enter() {
      resetScene();
      network.show("hub", true);
      api.setScreen({ view: "pregunta", q: "", a: "", thinking: false });
      let approved = false;
      const q = "¿Dónde está el pedido de Hotel Casa Verde?";
      const ans =
        "Salió hoy a las 6:40 con Don Jorge en la Ruta Norte: 120 kg de café de origen. Según su último mensaje llega entre las 9:00 y las 10:00. Paula Ríos, de compras del hotel, pidió que entre por el muelle 2.";
      const sources = ["WhatsApp de rutas · 06:42 · Don Jorge", "Correo de Paula Ríos · 27 de nov.", "Hoja de despachos · Drive"];
      const initial = () => {
        html(`
          <p class="eyebrow">Caso 1 · Seguimiento de pedidos</p>
          <h2>Dónde está mi pedido, sin llamar a nadie</h2>
          <p>Hoy lo resuelve quien conteste el WhatsApp. Con Mycelium, Diego pregunta y el cerebro cruza conductor, cliente y despacho.</p>
          <div class="chips"><button class="chip" id="q1">${q}</button><button class="chip" id="q2">¿Cuánto vale el dólar mañana?</button></div>
          <p><small>Toca una pregunta.</small></p>`);
        panel.querySelector("#q1").onclick = ask;
        panel.querySelector("#q2").onclick = askUnknown;
      };
      const ask = () => {
        api.setScreen({ view: "pregunta", q, a: "", thinking: true });
        ["whatsapp", "gmail", "drive"].forEach((id) => {
          network.show(id, true);
          th[id].target = 1;
          network.firePulse(th[id], true);
        });
        network.show("truck", true);
        th.truck.target = 1;
        network.firePulse(th.truck, true);
        html(`<p class="eyebrow">Caso 1</p><div class="bubble me">${q}</div><div class="bubble"><span id="r" class="typing"></span></div>`);
        panel.querySelector("#r").textContent = "Leyendo WhatsApp, correo y Drive";
        setTimeout(() => {
          const r = panel.querySelector("#r");
          stream(r, ans, () => {
            api.setScreen({ view: "pregunta", q, a: ans, thinking: false, sources });
            ["whatsapp", "gmail", "drive", "truck"].forEach((id) => network.flash(id));
            const box = panel.querySelector(".bubble:last-child");
            box.insertAdjacentHTML("beforeend", sources.map((s) => `<span class="source">${s}</span>`).join(""));
            panel.firstElementChild.insertAdjacentHTML(
              "beforeend",
              `<div class="card" style="margin-top:14px"><h3>Borrador para Paula · espera tu sí</h3><p>Hola Paula, tu pedido de 120 kg salió hoy a las 6:40 y llega entre las 9:00 y las 10:00. Entra por el muelle 2. Cualquier cambio te aviso.</p><div class="actions"><button class="act primary" id="ap">Aprobar y enviar</button><button class="act ghost" id="ed">Corregir</button></div></div>`
            );
            panel.querySelector("#ap").onclick = approve;
            panel.querySelector("#ed").onclick = () => api.toast("Aquí Diego edita el texto antes de enviar.");
          });
        }, 1700);
      };
      const askUnknown = () => {
        html(`<p class="eyebrow">Caso 1</p><div class="bubble me">¿Cuánto vale el dólar mañana?</div><div class="bubble">No encuentro eso en el cerebro de Andina Alimentos, así que no voy a inventar una respuesta. Busqué en 1.204 correos, 340 archivos y 3 grupos de WhatsApp.</div><p>Cuando algo no está, Bolete lo dice. Esa es la diferencia entre un asistente que ayuda y uno que adivina.</p><div class="actions"><button class="act primary" id="b">Volver</button></div>`);
        panel.querySelector("#b").onclick = initial;
      };
      const approve = () => {
        if (approved) return;
        approved = true;
        world.truckLight.material.color.set(0x5eead4);
        world.truckLight.material.emissive.set(0x5eead4);
        api.toast("Enviado con tu sí. Quedó en el registro de Amanita.");
        panel.querySelector(".card .actions").innerHTML = `<span class="source">Enviado a Paula Ríos · 7:58 a. m. · aprobado por Diego</span>`;
        panel.firstElementChild.insertAdjacentHTML("beforeend", `<p style="margin-top:12px">Diego resolvió en un minuto lo que antes eran tres mensajes y una llamada. Nada salió sin su aprobación.</p><div class="actions"><button class="act primary" id="n">Caso 2</button></div>`);
        panel.querySelector("#n").onclick = () => api.go(5);
      };
      initial();
    },
  });

  steps.push({
    name: "Caso 2",
    cam: { pos: [0.3, 3.7, 3.4], target: [0.3, 2.5, -9.2] },
    enter() {
      resetScene();
      network.show("hub", true);
      api.setScreen({ view: "pregunta", q: "", a: "", thinking: false });
      const q = "¿Qué producto se nos acaba antes del 10 de diciembre?";
      const ans =
        "Solo el cacao. Quedan 100 sacos y salen unos 12 al día, así que alcanza hasta el 8 de diciembre. El azúcar llega hasta el 14, el café y la harina están sobrados.";
      const sources = ["Inventario de bodega · Drive", "Pedidos de los últimos 30 días · Gmail", "Stock mínimo · hoja de Ventas"];
      const initial = () => {
        html(`
          <p class="eyebrow">Caso 2 · Inventario</p>
          <h2>Ver qué se acaba antes de que se acabe</h2>
          <p>Hoy el stock mínimo vive en una hoja que solo abre Ventas. Bolete cruza inventario, pedidos y ese mínimo.</p>
          <div class="chips"><button class="chip" id="q1">${q}</button></div>`);
        panel.querySelector("#q1").onclick = ask;
      };
      const ask = () => {
        api.setScreen({ view: "pregunta", q, a: "", thinking: true });
        network.show("stock", true);
        th.stock.target = 1;
        network.firePulse(th.stock, true);
        ["drive", "gmail"].forEach((id) => {
          network.show(id, true);
          th[id].target = 1;
          network.firePulse(th[id], true);
        });
        html(`<p class="eyebrow">Caso 2</p><div class="bubble me">${q}</div><div class="bubble"><span id="r" class="typing"></span></div>`);
        panel.querySelector("#r").textContent = "Cruzando inventario con pedidos";
        setTimeout(() => {
          stream(panel.querySelector("#r"), ans, () => {
            api.setScreen({ view: "pregunta", q, a: ans, thinking: false, sources });
            network.flash("stock");
            world.racks.forEach((r) => {
              if (r.label !== "CACAO") return;
              r.slots.forEach((s) => s.sacks.forEach((m) => m.material.emissive.setHex(0x6b4a10)));
            });
            panel.querySelector(".bubble:last-child").insertAdjacentHTML("beforeend", sources.map((s) => `<span class="source">${s}</span>`).join(""));
            panel.firstElementChild.insertAdjacentHTML(
              "beforeend",
              `<div class="card" style="margin-top:14px"><h3>Orden de compra · espera dos síes</h3><p>150 sacos de cacao al proveedor habitual, con entrega antes del 6 de diciembre. Bolete la redactó. Pasa por Martín (Finanzas) y por Laura porque supera el tope de compras de Operaciones.</p><div class="actions"><button class="act primary" id="ap">Enviar a revisión</button></div></div>`
            );
            panel.querySelector("#ap").onclick = () => {
              api.toast("En la Bandeja de Martín y Laura. Todavía no se compró nada.");
              panel.querySelector(".card .actions").innerHTML = `<span class="source">En revisión · Martín Rey (Finanzas) · Laura</span>`;
              panel.firstElementChild.insertAdjacentHTML("beforeend", `<p style="margin-top:12px">El cacao brilla en la bodega porque Bolete lo marcó en riesgo. Diego avisó a tiempo y no compró nada por su cuenta.</p><div class="actions"><button class="act primary" id="n">Caso 3</button></div>`);
              panel.querySelector("#n").onclick = () => api.go(6);
            };
          });
        }, 1700);
      };
      initial();
    },
  });

  steps.push({
    name: "Caso 3",
    cam: { pos: [3.4, 2.6, 3.6], target: [7.0, 2.0, -5.2] },
    enter() {
      resetScene();
      network.show("hub", true);
      api.setBoard({ captured: false });
      api.setScreen({ view: "home" });
      let done = false;
      html(`
        <p class="eyebrow">Caso 3 · El conocimiento de las personas</p>
        <h2>Las rutas de Don Jorge no pueden vivir solo en Don Jorge</h2>
        <p>Las rutas están en un tablero a mano y en notas de voz. Si Jorge sale de vacaciones, nadie sabe a qué hora recibe cada cliente.</p>
        <div class="card gap"><h3>Antes</h3><p>Solo Jorge sabe a qué muelle va cada pedido y qué sede de Café Altura recibe cada día.</p></div>
        <div class="actions"><button class="act primary" id="cap">Capturar sus rutas</button></div>`);
      panel.querySelector("#cap").onclick = () => {
        if (done) return;
        done = true;
        network.show("board", true);
        network.show("whatsapp", true);
        network.show("gmail", true);
        th.board.target = 1;
        th.whatsapp.target = 1;
        th.gmail.target = 1;
        [th.board, th.whatsapp, th.gmail].forEach((t) => network.firePulse(t));
        setTimeout(() => {
          api.setBoard({ captured: true });
          network.flash("board");
          html(`
            <p class="eyebrow">Caso 3 · Hecho</p>
            <h2>Ahora lo sabe toda la operación</h2>
            <p>Bolete leyó la nota de voz de Jorge, el grupo de rutas y tres correos, y dejó cada ruta con su fuente en el cerebro.</p>
            <div class="card"><h3>La pregunta de mañana</h3><p>Si Jorge no está y Diego pregunta <b>"¿a qué hora recibe la sede del parque de Café Altura?"</b>, Bolete responde: martes y viernes, con la fuente.</p></div>
            <span class="source">Fuente: nota de voz de Jorge · WhatsApp de rutas · 3 correos</span>
            <p style="margin-top:12px">Esto no es un reporte. Es el criterio de una persona que queda disponible para todo el equipo, aunque no esté.</p>
            <div class="actions"><button class="act primary" id="n">Ver quién ve qué</button></div>`);
          panel.querySelector("#n").onclick = () => api.go(7);
        }, 2200);
      };
    },
    leave() {
      api.setBoard({ captured: ctx.captured || false });
    },
  });

  steps.push({
    name: "Quién ve qué",
    cam: { pos: [12.5, 3.8, 11.5], target: [-0.5, 2.0, -3] },
    enter() {
      resetScene();
      api.setBoard({ captured: true });
      network.show("hub", true);
      ["gmail", "drive", "whatsapp", "slack", "calendar", "truck", "stock", "board"].forEach((id) => {
        network.show(id, true);
        th[id].target = 1;
      });
      const rows = [
        ["Rutas y horarios", [1, 0, 1]],
        ["Inventario", [1, 1, 1]],
        ["Costos de transporte", [1, 1, 0]],
        ["Precios por cliente", [0, 1, 1]],
      ];
      const cols = ["Operaciones", "Finanzas", "Ventas"];
      const log = [];
      const draw = () => {
        html(`
          <p class="eyebrow">Permisos · Amanita</p>
          <h2>Cada área ve solo lo que necesita</h2>
          <p>Diego eligió en la entrevista qué comparte Operaciones. Puedes cambiarlo: <b>cada cambio queda en el registro</b>.</p>
          <table class="perm"><thead><tr><th>Información</th>${cols.map((c) => `<th>${c}</th>`).join("")}</tr></thead><tbody>
            ${rows.map((r, i) => `<tr><td>${r[0]}</td>${r[1].map((v, j) => `<td><input type="checkbox" aria-label="${r[0]} para ${cols[j]}" data-i="${i}" data-j="${j}" ${v ? "checked" : ""}></td>`).join("")}</tr>`).join("")}
          </tbody></table>
          <div class="card"><h3>Registro de Amanita</h3><div class="log"><i>07:41</i> Bolete leyó el WhatsApp de rutas, permiso de Diego<br><i>07:52</i> Bolete redactó el correo para Paula Ríos, esperó el sí<br><i>07:58</i> Diego aprobó el envío<br>${log.map((l) => `<i>ahora</i> ${l}<br>`).join("")}</div></div>
          <p>El primer día se cierra con un segundo cerebro que <b>sabe quién eres, dónde vive la información y qué decide sin ti: nada</b>.</p>
          <div class="actions"><button class="act ghost" id="again">Volver a empezar</button></div>`);
        panel.querySelectorAll(".perm input").forEach((c) => {
          c.onchange = () => {
            const i = +c.dataset.i;
            const j = +c.dataset.j;
            rows[i][1][j] = c.checked ? 1 : 0;
            log.push(`${c.checked ? "Se dio" : "Se quitó"} acceso a ${cols[j]}: ${rows[i][0]}`);
            draw();
          };
        });
        panel.querySelector("#again").onclick = () => {
          ctx.answers = {};
          api.go(0);
        };
      };
      draw();
    },
  });

  return steps;
}
