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
  network.addNode("sala", V(-6.0, 3.7, 6.5), "Reunión con cliente", "thing");
  network.addNode("pipeline", V(1.5, 6.6, -12.0), "Pipeline de ventas", "thing");
  network.addNode("cuentas", V(11.3, 4.6, -5.5), "Cuentas clave", "thing");

  const th = {};
  ["gmail", "drive", "whatsapp", "slack", "calendar"].forEach((id, i) => {
    th[id] = network.connect("hub", id, { lift: 0.5 + i * 0.12, sway: (i - 2) * 0.2 });
  });
  th.sala = network.connect("hub", "sala", { lift: 2.2, sway: 0 });
  th.pipeline = network.connect("hub", "pipeline", { lift: 2.4, sway: 0 });
  th.cuentas = network.connect("hub", "cuentas", { lift: 1.8, sway: 0.3 });

  const counts = { gmail: "3.870 correos", drive: "412 propuestas", whatsapp: "5 grupos", slack: "3 canales", calendar: "124 reuniones" };

  function resetScene() {
    network.clear();
    world.statusLight.material.color.set(0xe6a23a);
    world.statusLight.material.emissive.set(0xe6a23a);
    api.setPipeline({ highlight: [], sent: [] });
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
    cam: { pos: [12.5, 3.4, 11.5], target: [-0.5, 2.4, -3] },
    enter() {
      resetScene();
      api.setScreen({ view: "empty" });
      html(`
        <p class="eyebrow">Reto Mycelium · Ventas</p>
        <h1>Un lunes en Ventas de Andina Alimentos</h1>
        <p>Diego entra por primera vez al equipo de ventas de una distribuidora de 28 personas. Los correos de clientes se pierden entre 3.870 hilos, los precios están en propuestas viejas y cómo compra cada cuenta solo lo sabe Camila.</p>
        <p>Este es el recorrido de <b>Diego en su primer día</b> con su segundo cerebro: cómo arranca, y los tres casos con los que lo usaría todos los días, empezando por el correo.</p>
        <div class="card"><h3>Qué vas a ver</h3><p>1. La entrevista inicial con Truffle<br>2. El mapa de dónde vive la información<br>3. Su primer día<br>4. Tres casos de uso con pasos que puedes tocar<br>5. Quién ve qué</p></div>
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
        { key: "tiempo", q: "Para empezar: ¿qué te quita más tiempo en un día normal?", opts: ["Responder correos de clientes", "Dar seguimiento a cotizaciones", "Buscar precios y condiciones anteriores"] },
        { key: "gente", q: "¿Con quién hablas más?", opts: ["Clientes recurrentes", "Prospectos nuevos", "Compras de los clientes"] },
        { key: "critico", q: "¿Qué no puedes dejar de revisar cada mañana?", opts: ["Correos sin respuesta", "Cotizaciones por vencer", "Renovaciones del mes"] },
        { key: "finanzas", q: "Última: ¿qué puede ver Finanzas de tu área?", opts: ["Solo descuentos aprobados", "Todo", "Nada, yo se lo paso"] },
      ];
      let idx = Object.keys(ctx.answers).length >= 4 ? 4 : 0;
      const render = () => {
        const done = qs.slice(0, idx).map((q) => `<div class="bubble">${q.q}</div><div class="bubble me">${ctx.answers[q.key]}</div>`).join("");
        if (idx >= qs.length) {
          html(`
            <p class="eyebrow">Entrevista inicial · 4 preguntas</p>
            <h2>Esto fue lo que Truffle entendió</h2>
            <div class="card"><dl class="kv">
              <dt>Quién eres</dt><dd>Diego, Ventas, primer día</dd>
              <dt>Lo que más te frena</dt><dd>${ctx.answers.tiempo}</dd>
              <dt>Hablas con</dt><dd>${ctx.answers.gente}</dd>
              <dt>Revisas primero</dt><dd>${ctx.answers.critico}</dd>
              <dt>Finanzas ve</dt><dd>${ctx.answers.finanzas}</dd>
            </dl></div>
            <p>Con esto Truffle ya sabe qué buscar primero y qué no mostrarle a nadie más. Cuatro preguntas, menos de dos minutos, sin formularios.</p>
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
          <div class="row" style="margin-bottom:14px">${img("truffle")}<div><p class="eyebrow" style="margin:0">Truffle · ventas</p><b>Hola Diego, bienvenido</b></div></div>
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
        <h2>Dónde vive lo que Ventas necesita</h2>
        <p>Truffle lee las cinco fuentes de Diego una sola vez y arma el mapa: <b>qué hay, dónde y quién lo cuida</b>. Cada honguito ve solo lo que su trabajo necesita.</p>
        <div class="card"><h3>Lo que encontró</h3><p>3.870 correos, 412 propuestas, 5 grupos de WhatsApp, 3 canales de Slack y 124 reuniones de calendario.</p></div>
        <div class="card gap"><h3>Hueco 1 · los seguimientos prometidos se pierden</h3><p>Frases como "te escribo el lunes" quedan sueltas dentro de hilos de correo. Nadie las junta.</p></div>
        <div class="card gap"><h3>Hueco 2 · los precios están en propuestas viejas</h3><p>El precio de cada cliente vive en un PDF de octubre que hay que encontrar a mano.</p></div>
        <div class="card gap"><h3>Hueco 3 · cómo compra cada cuenta solo lo sabe Camila</h3><p>A quién escribirle, cuándo y por qué canal. Si ella falta, se enfría la cuenta.</p></div>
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
        <p>No hay una bandeja de entrada con 3.870 correos. Truffle le armó el día con lo que encontró en sus fuentes y con lo que Diego dijo que le importa.</p>
        <div class="card"><h3>Correos sin respuesta</h3><p>Tres clientes esperan desde ayer. El más urgente es Paula Ríos, de Hotel Casa Verde. Lo ves en el caso 1.</p></div>
        <div class="card"><h3>Cotizaciones por vencer</h3><p>Tres propuestas llevan más de 5 días sin respuesta. Lo ves en el caso 2.</p></div>
        <div class="card"><h3>Lo que nadie ha anotado</h3><p>Cómo compra cada cuenta de Camila. Lo ves en el caso 3.</p></div>
        <p>El valor se ve antes de la primera pregunta: <b>Diego sabe qué cliente espera respuesta sin abrir un solo hilo.</b></p>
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
      const q = "¿Qué correos de clientes llevan sin respuesta desde ayer?";
      const ans =
        "Tres. Paula Ríos, de Hotel Casa Verde, pide renovar el pedido mensual de café: 150 kg, y su contrato vence el 10 de diciembre. Mateo Ibarra, de Café Altura, preguntó por la sede del parque. Rosa Villamar, de Trigo Fino, pide la factura corregida. El de Paula es el más urgente.";
      const sources = ["Correo de Paula Ríos · 27 de nov.", "Propuesta Hotel Casa Verde · octubre · Drive", "Hilo de Café Altura · 28 de nov."];
      const initial = () => {
        html(`
          <p class="eyebrow">Caso 1 · Correo de clientes</p>
          <h2>Responder a quien espera, sin abrir 3.870 hilos</h2>
          <p>Hoy cada respuesta empieza buscando el hilo y el precio de la última propuesta. Con Mycelium, Diego pregunta y el cerebro cruza correo, propuesta y calendario.</p>
          <div class="chips"><button class="chip" id="q1">${q}</button><button class="chip" id="q2">¿Cuánto vale el dólar mañana?</button></div>
          <p><small>Toca una pregunta.</small></p>`);
        panel.querySelector("#q1").onclick = ask;
        panel.querySelector("#q2").onclick = askUnknown;
      };
      const ask = () => {
        api.setScreen({ view: "pregunta", q, a: "", thinking: true });
        ["gmail", "drive", "calendar"].forEach((id) => {
          network.show(id, true);
          th[id].target = 1;
          network.firePulse(th[id], true);
        });
        network.show("sala", true);
        th.sala.target = 1;
        network.firePulse(th.sala, true);
        html(`<p class="eyebrow">Caso 1</p><div class="bubble me">${q}</div><div class="bubble"><span id="r" class="typing"></span></div>`);
        panel.querySelector("#r").textContent = "Leyendo correo, Drive y calendario";
        setTimeout(() => {
          const r = panel.querySelector("#r");
          stream(r, ans, () => {
            api.setScreen({ view: "pregunta", q, a: ans, thinking: false, sources });
            ["gmail", "drive", "calendar", "sala"].forEach((id) => network.flash(id));
            const box = panel.querySelector(".bubble:last-child");
            box.insertAdjacentHTML("beforeend", sources.map((s) => `<span class="source">${s}</span>`).join(""));
            panel.firstElementChild.insertAdjacentHTML(
              "beforeend",
              `<div class="card" style="margin-top:14px"><h3>Borrador para Paula · espera tu sí</h3><p>Hola Paula, con gusto renovamos. Para 150 kg de café de origen te mantengo el precio de la propuesta de octubre, $8,40 por kg, con entrega semanal. Te dejo la propuesta actualizada adjunta y quedo atento para cerrarlo antes del 10 de diciembre.</p><div class="actions"><button class="act primary" id="ap">Aprobar y enviar</button><button class="act ghost" id="ed">Corregir</button></div></div>`
            );
            panel.querySelector("#ap").onclick = approve;
            panel.querySelector("#ed").onclick = () => api.toast("Aquí Diego edita el texto antes de enviar.");
          });
        }, 1700);
      };
      const askUnknown = () => {
        html(`<p class="eyebrow">Caso 1</p><div class="bubble me">¿Cuánto vale el dólar mañana?</div><div class="bubble">No encuentro eso en el cerebro de Andina Alimentos, así que no voy a inventar una respuesta. Busqué en 3.870 correos, 412 propuestas y 5 grupos de WhatsApp.</div><p>Cuando algo no está, Truffle lo dice. Esa es la diferencia entre un asistente que ayuda y uno que adivina.</p><div class="actions"><button class="act primary" id="b">Volver</button></div>`);
        panel.querySelector("#b").onclick = initial;
      };
      const approve = () => {
        if (approved) return;
        approved = true;
        world.statusLight.material.color.set(0x5eead4);
        world.statusLight.material.emissive.set(0x5eead4);
        api.toast("Enviado con tu sí. Quedó en el registro de Amanita.");
        panel.querySelector(".card .actions").innerHTML = `<span class="source">Enviado a Paula Ríos · 7:58 a. m. · aprobado por Diego</span>`;
        panel.firstElementChild.insertAdjacentHTML("beforeend", `<p style="margin-top:12px">Diego resolvió en un minuto lo que antes era buscar el hilo, abrir la propuesta de octubre y redactar. Nada salió sin su aprobación.</p><div class="actions"><button class="act primary" id="n">Caso 2</button></div>`);
        panel.querySelector("#n").onclick = () => api.go(5);
      };
      initial();
    },
  });

  steps.push({
    name: "Caso 2",
    cam: { pos: [1.2, 3.8, 9.5], target: [1.2, 3.4, -12.8] },
    enter() {
      resetScene();
      network.show("hub", true);
      api.setScreen({ view: "pregunta", q: "", a: "", thinking: false });
      const q = "¿Qué cotizaciones llevan más de 5 días sin respuesta?";
      const ans =
        "Tres: Café Altura, 7 días; Catering Andes, 6; y Hotel Casa Verde, 5. Juntas suman $8.900. Además, Supermercados La Ceiba, la cuenta más grande con $9.600, pidió 15% de descuento y está en negociación.";
      const sources = ["Cotizaciones enviadas · Gmail", "Pipeline de ventas · hoja de Drive", "Política de descuentos · Drive"];
      const initial = () => {
        html(`
          <p class="eyebrow">Caso 2 · Seguimiento</p>
          <h2>Ver qué cotización se enfría antes de que se enfríe</h2>
          <p>Hoy el seguimiento depende de que alguien se acuerde. Truffle cruza correos enviados, pipeline y política de descuentos.</p>
          <div class="chips"><button class="chip" id="q1">${q}</button></div>`);
        panel.querySelector("#q1").onclick = ask;
      };
      const ask = () => {
        api.setScreen({ view: "pregunta", q, a: "", thinking: true });
        network.show("pipeline", true);
        th.pipeline.target = 1;
        network.firePulse(th.pipeline, true);
        ["drive", "gmail"].forEach((id) => {
          network.show(id, true);
          th[id].target = 1;
          network.firePulse(th[id], true);
        });
        html(`<p class="eyebrow">Caso 2</p><div class="bubble me">${q}</div><div class="bubble"><span id="r" class="typing"></span></div>`);
        panel.querySelector("#r").textContent = "Cruzando correos con el pipeline";
        setTimeout(() => {
          stream(panel.querySelector("#r"), ans, () => {
            api.setScreen({ view: "pregunta", q, a: ans, thinking: false, sources });
            network.flash("pipeline");
            api.setPipeline({ highlight: ["altura", "andes", "casaverde"] });
            panel.querySelector(".bubble:last-child").insertAdjacentHTML("beforeend", sources.map((s) => `<span class="source">${s}</span>`).join(""));
            panel.firstElementChild.insertAdjacentHTML(
              "beforeend",
              `<div class="card" style="margin-top:14px"><h3>Seguimientos · esperan tu sí</h3><p>Tres correos cortos, uno por cotización, con el precio y la fecha de vencimiento de cada una. Truffle los redactó con el tono de cada cliente.</p><div class="actions"><button class="act primary" id="ap">Aprobar los tres</button></div></div><div class="card"><h3>Descuento de La Ceiba · espera dos síes</h3><p>15% supera el tope de Ventas, que es 10%. Pasa por Martín (Finanzas) y por Laura antes de salir.</p><div class="actions"><button class="act ghost" id="rv">Enviar a revisión</button></div></div>`
            );
            panel.querySelector("#ap").onclick = () => {
              api.toast("Tres seguimientos enviados con tu sí.");
              api.setPipeline({ highlight: [], sent: ["altura", "andes", "casaverde"] });
              panel.querySelector("#ap").parentElement.innerHTML = `<span class="source">Enviados · Café Altura, Catering Andes, Hotel Casa Verde · aprobados por Diego</span>`;
            };
            panel.querySelector("#rv").onclick = () => {
              api.toast("En la Bandeja de Martín y Laura. Todavía no se prometió nada.");
              panel.querySelector("#rv").parentElement.innerHTML = `<span class="source">En revisión · Martín Rey (Finanzas) · Laura</span>`;
              panel.firstElementChild.insertAdjacentHTML("beforeend", `<p style="margin-top:12px">Las cotizaciones brillan en el pipeline porque Truffle las marcó. Diego no prometió el descuento por su cuenta.</p><div class="actions"><button class="act primary" id="n">Caso 3</button></div>`);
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
    cam: { pos: [6.8, 2.8, 3.0], target: [11.0, 2.0, -5.5] },
    enter() {
      resetScene();
      network.show("hub", true);
      api.setBoard({ captured: false });
      api.setScreen({ view: "home" });
      let done = false;
      html(`
        <p class="eyebrow">Caso 3 · El conocimiento de las personas</p>
        <h2>Cómo compra cada cuenta no puede vivir solo en Camila</h2>
        <p>Las notas están en una libreta y en notas de voz. Si Camila sale de vacaciones, nadie sabe a quién escribirle ni por qué canal.</p>
        <div class="card gap"><h3>Antes</h3><p>Solo Camila sabe que el Sr. Ortiz, de La Ceiba, no lee correos y contesta por WhatsApp antes de las 10.</p></div>
        <div class="actions"><button class="act primary" id="cap">Capturar sus cuentas</button></div>`);
      panel.querySelector("#cap").onclick = () => {
        if (done) return;
        done = true;
        network.show("cuentas", true);
        network.show("whatsapp", true);
        network.show("gmail", true);
        th.cuentas.target = 1;
        th.whatsapp.target = 1;
        th.gmail.target = 1;
        [th.cuentas, th.whatsapp, th.gmail].forEach((t) => network.firePulse(t));
        setTimeout(() => {
          api.setBoard({ captured: true });
          network.flash("cuentas");
          html(`
            <p class="eyebrow">Caso 3 · Hecho</p>
            <h2>Ahora lo sabe todo el equipo</h2>
            <p>Truffle leyó la nota de voz de Camila, la hoja de seguimiento y doce correos, y dejó cada cuenta con su fuente en el cerebro.</p>
            <div class="card"><h3>La pregunta de mañana</h3><p>Si Camila no está y Diego pregunta <b>"¿cómo le escribo a Supermercados La Ceiba?"</b>, Truffle responde: por WhatsApp al Sr. Ortiz, antes de las 10, con la fuente.</p></div>
            <span class="source">Fuente: nota de voz de Camila · hoja de seguimiento · 12 correos</span>
            <p style="margin-top:12px">Esto no es un reporte. Es el criterio de una persona que queda disponible para todo el equipo, aunque no esté.</p>
            <div class="actions"><button class="act primary" id="n">Ver quién ve qué</button></div>`);
          panel.querySelector("#n").onclick = () => api.go(7);
        }, 2200);
      };
    },
  });

  steps.push({
    name: "Quién ve qué",
    cam: { pos: [12.5, 3.8, 11.5], target: [-0.5, 2.6, -3] },
    enter() {
      resetScene();
      api.setBoard({ captured: true });
      network.show("hub", true);
      ["gmail", "drive", "whatsapp", "slack", "calendar", "sala", "pipeline", "cuentas"].forEach((id) => {
        network.show(id, true);
        th[id].target = 1;
      });
      const rows = [
        ["Correos de clientes", [1, 0, 0]],
        ["Precios por cliente", [1, 1, 0]],
        ["Margen y costos", [0, 1, 0]],
        ["Horarios de entrega", [1, 0, 1]],
      ];
      const cols = ["Ventas", "Finanzas", "Operaciones"];
      const log = [];
      const draw = () => {
        html(`
          <p class="eyebrow">Permisos · Amanita</p>
          <h2>Cada área ve solo lo que necesita</h2>
          <p>Diego eligió en la entrevista qué comparte Ventas. Puedes cambiarlo: <b>cada cambio queda en el registro</b>.</p>
          <table class="perm"><thead><tr><th>Información</th>${cols.map((c) => `<th>${c}</th>`).join("")}</tr></thead><tbody>
            ${rows.map((r, i) => `<tr><td>${r[0]}</td>${r[1].map((v, j) => `<td><input type="checkbox" aria-label="${r[0]} para ${cols[j]}" data-i="${i}" data-j="${j}" ${v ? "checked" : ""}></td>`).join("")}</tr>`).join("")}
          </tbody></table>
          <div class="card"><h3>Registro de Amanita</h3><div class="log"><i>07:41</i> Truffle leyó el Gmail de ventas, permiso de Diego<br><i>07:52</i> Truffle redactó el correo para Paula Ríos, esperó el sí<br><i>07:58</i> Diego aprobó el envío<br>${log.map((l) => `<i>ahora</i> ${l}<br>`).join("")}</div></div>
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
