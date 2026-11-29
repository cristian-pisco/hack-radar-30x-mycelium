import * as THREE from "three";

const V = (x, y, z) => new THREE.Vector3(x, y, z);

export function buildSteps(api) {
  const { network, world, panel } = api;
  const img = (k) => `<img class="avatar" src="${api.base}chars/${k}.jpg" alt="${k}">`;
  const ctx = api.ctx;

  network.addNode("hub", V(7.47, 2.0, 3.07), "Ana", "source");
  network.addNode("gmail", V(4.6, 3.7, 3.4), "Gmail", "source");
  network.addNode("drive", V(6.0, 4.5, 1.2), "Drive", "source");
  network.addNode("whatsapp", V(8.9, 4.2, 1.0), "WhatsApp", "source");
  network.addNode("hubspot", V(10.3, 3.5, 2.6), "HubSpot", "source");
  network.addNode("calendar", V(3.7, 2.7, 5.0), "Calendar", "source");
  network.addNode("sala", V(-6.0, 3.7, 6.5), "Reunión 15:00", "thing");
  network.addNode("pipeline", V(1.5, 6.6, -12.0), "Prospectos", "thing");
  network.addNode("ficha", V(11.3, 4.6, -5.5), "Ficha de la llamada", "thing");

  const th = {};
  ["gmail", "drive", "whatsapp", "hubspot", "calendar"].forEach((id, i) => {
    th[id] = network.connect("hub", id, { lift: 0.5 + i * 0.12, sway: (i - 2) * 0.2 });
  });
  th.sala = network.connect("hub", "sala", { lift: 2.2, sway: 0 });
  th.pipeline = network.connect("hub", "pipeline", { lift: 2.4, sway: 0 });
  th.ficha = network.connect("hub", "ficha", { lift: 1.8, sway: 0.3 });

  const counts = { gmail: "1.870 correos", drive: "340 archivos", whatsapp: "5 chats", hubspot: "8 prospectos", calendar: "36 reuniones" };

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

  function askFlow({ eyebrow, q, thinking, ans, sources, nodes, onAnswer }) {
    api.setScreen({ view: "pregunta", q, a: "", thinking: true });
    nodes.forEach((id) => {
      network.show(id, true);
      th[id].target = 1;
      network.firePulse(th[id], true);
    });
    html(`<p class="eyebrow">${eyebrow}</p><div class="bubble me">${q}</div><div class="bubble"><span id="r" class="typing"></span></div>`);
    panel.querySelector("#r").textContent = thinking;
    setTimeout(() => {
      stream(panel.querySelector("#r"), ans, () => {
        api.setScreen({ view: "pregunta", q, a: ans, thinking: false, sources });
        nodes.forEach((id) => network.flash(id));
        panel.querySelector(".bubble:last-child").insertAdjacentHTML("beforeend", sources.map((s) => `<span class="source">${s}</span>`).join(""));
        onAnswer();
      });
    }, 1700);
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
        <h1>Un domingo antes de la reunión de las 15:00</h1>
        <p>Ana Torres es ejecutiva de cuentas en Empresa X y vende en Salud y Retail. Sus prospectos están en HubSpot, las llamadas en grabaciones y lo que prometió por WhatsApp en su cabeza. Hoy tiene una reunión con Farmacias Bienestar.</p>
        <p>Este es el recorrido de <b>Ana en su primer día</b> con su segundo cerebro: cómo arranca, y los tres casos con los que lo usaría todos los días.</p>
        <div class="card"><h3>Qué vas a ver</h3><p>1. Conozcámonos: cuatro preguntas<br>2. Conecta tus fuentes<br>3. Tu primer día<br>4. Radar, pitch y fichas, con pasos que puedes tocar<br>5. Quién ve qué</p></div>
        <div class="actions"><button class="act primary" id="go">Empezar</button></div>
        <p style="margin-top:14px"><small>Usa las flechas del teclado o los puntos de abajo.</small></p>`);
      panel.querySelector("#go").onclick = () => api.go(1);
    },
  });

  steps.push({
    name: "Conozcámonos",
    cam: { pos: [5.4, 1.75, 6.0], target: [7.4, 1.35, 3.1] },
    enter() {
      resetScene();
      api.setScreen({ view: "empty" });
      ctx.answers = ctx.answers || {};
      const qs = [
        { key: "rol", q: "¡Hola, Ana! Soy Truffle, la memoria de Empresa X. ¿Cuál es tu rol en ventas?", opts: ["SDR", "Ejecutiva de cuentas", "Gerente"] },
        { key: "industria", q: "¿En qué industrias vendes?", opts: ["Salud", "Retail", "Ambas"] },
        { key: "tiempo", q: "¿Qué te quita más tiempo en una semana normal?", opts: ["Dar seguimiento a prospectos", "Preparar pitches", "Pasar llamadas a notas"] },
        { key: "critico", q: "Última: ¿qué no puedes dejar de revisar cada mañana?", opts: ["Prospectos fríos", "Reuniones de hoy", "Meta del trimestre"] },
      ];
      let idx = Object.keys(ctx.answers).length >= 4 ? 4 : 0;
      const render = () => {
        const done = qs.slice(0, idx).map((q) => `<div class="bubble">${q.q}</div><div class="bubble me">${ctx.answers[q.key]}</div>`).join("");
        if (idx >= qs.length) {
          html(`
            <p class="eyebrow">Paso 1 · Conozcámonos</p>
            <h2>Esto fue lo que Truffle entendió</h2>
            <div class="card"><dl class="kv">
              <dt>Quién eres</dt><dd>Ana Torres, ${ctx.answers.rol}</dd>
              <dt>Vendes en</dt><dd>${ctx.answers.industria}</dd>
              <dt>Lo que más te frena</dt><dd>${ctx.answers.tiempo}</dd>
              <dt>Revisas primero</dt><dd>${ctx.answers.critico}</dd>
            </dl></div>
            <p>Con esto Truffle ya sabe qué buscar primero y qué no mostrarle a nadie más. Cuatro preguntas, menos de dos minutos, sin formularios.</p>
            <div class="actions"><button class="act ghost" id="redo">Responder de nuevo</button><button class="act primary" id="next2">Conectar mis fuentes</button></div>`);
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
          <div class="row" style="margin-bottom:14px">${img("truffle")}<div><p class="eyebrow" style="margin:0">Truffle · ventas</p><b>4 preguntas rápidas para entender cómo vendes</b></div></div>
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
    name: "Conecta tus fuentes",
    cam: { pos: [4.0, 4.1, 10.2], target: [7.2, 2.7, 2.2] },
    enter() {
      resetScene();
      api.setScreen({ view: "empty" });
      network.show("hub", true);
      const ids = ["gmail", "drive", "whatsapp", "hubspot", "calendar"];
      ids.forEach((id) => network.setCount(id, counts[id]));
      network.growAll(ids.map((id) => th[id]), 0.35);
      ids.forEach((id, i) => setTimeout(() => network.firePulse(th[id]), 700 + i * 350));
      html(`
        <p class="eyebrow">Paso 2 · Conecta tus fuentes</p>
        <h2>El mapa de tu información</h2>
        <p>Truffle lee las cinco fuentes de Ana una sola vez y arma el mapa: <b>qué hay, dónde y qué falta</b>.</p>
        <div class="card"><h3>Lo que encontró</h3><p>1.870 correos, 340 archivos de Drive, 5 chats de WhatsApp, 8 prospectos en HubSpot y 36 reuniones de calendario.</p></div>
        <div class="card gap"><h3>Hueco 1 · las llamadas no quedan escritas</h3><p>Lo que dijo cada cliente vive en una grabación de 40 minutos que nadie vuelve a escuchar.</p></div>
        <div class="card gap"><h3>Hueco 2 · los prospectos se enfrían sin aviso</h3><p>Tres llevan más de dos semanas sin respuesta y nadie lo notó.</p></div>
        <div class="card gap"><h3>Hueco 3 · los pitches que funcionaron están en carpetas</h3><p>Hay escenas ya probadas con clientes de Salud que cada ejecutiva vuelve a armar desde cero.</p></div>
        <div class="actions"><button class="act primary" id="ok">Continuar</button></div>`);
      panel.querySelector("#ok").onclick = () => {
        api.toast("Conexiones aprobadas. Quedaron en el registro.");
        setTimeout(() => api.go(3), 900);
      };
    },
  });

  steps.push({
    name: "Tu primer día",
    cam: { pos: [6.2, 1.6, 5.0], target: [7.47, 1.42, 3.07] },
    enter() {
      resetScene();
      network.show("hub", true);
      api.setScreen({ view: "home" });
      html(`
        <p class="eyebrow">Paso 3 · Tu primer día</p>
        <h2>Listo, Ana. Esto encontré en tus datos</h2>
        <p>No hay una página en blanco. Truffle le armó el día con lo que encontró y con lo que Ana dijo que le importa.</p>
        <div class="card gap"><h3>3 prospectos se enfriaron</h3><p>Suman USD 46.100 y llevan más de 2 semanas sin responder. Lo ves en el caso 1.</p></div>
        <div class="card"><h3>Hoy 15:00 · Reunión con Farmacias Bienestar</h3><p>Laura Méndez y Raúl Castro, de TI. El pitch queda listo en 4:50. Lo ves en el caso 2.</p></div>
        <div class="card"><h3>3 llamadas por pasar a ficha</h3><p>Una ya está lista. Lo ves en el caso 3.</p></div>
        <p>El valor se ve antes de la primera pregunta: <b>Ana sabe qué prospecto se enfría sin abrir un solo hilo.</b></p>
        <div class="actions"><button class="act primary" id="n">Probar el caso 1</button></div>`);
      panel.querySelector("#n").onclick = () => api.go(4);
    },
  });

  steps.push({
    name: "Caso 1 · Radar",
    cam: { pos: [1.2, 3.8, 9.5], target: [1.2, 3.4, -12.8] },
    enter() {
      resetScene();
      network.show("hub", true);
      api.setScreen({ view: "pregunta", q: "", a: "", thinking: false });
      let approved = false;
      const q = "¿Qué prospectos se enfriaron y por qué?";
      const ans =
        "Tres, y suman USD 46.100. Clínica Santa Elena lleva 23 días: pidió aprobación de TI y no hubo respuesta. ModaUrbana lleva 19: tuvo dudas de precio tras el pitch. Laboratorios Vida lleva 17: la reunión se reprogramó sin nueva fecha.";
      const sources = ["HubSpot · 3 deals", "WhatsApp · 6 nov · Jorge Ríos", "Gmail · propuesta de ModaUrbana"];
      const initial = () => {
        html(`
          <p class="eyebrow">Caso 1 · Radar de prospectos</p>
          <h2>Ver qué prospecto se enfría antes de perderlo</h2>
          <p>Hoy nadie avisa cuando un prospecto deja de responder. Truffle cruza HubSpot, WhatsApp y correo y explica por qué se enfrió cada uno.</p>
          <div class="chips"><button class="chip" id="q1">${q}</button><button class="chip" id="q2">¿Cuánto vale el dólar mañana?</button></div>
          <p><small>Toca una pregunta.</small></p>`);
        panel.querySelector("#q1").onclick = ask;
        panel.querySelector("#q2").onclick = askUnknown;
      };
      const ask = () =>
        askFlow({
          eyebrow: "Caso 1",
          q,
          thinking: "Leyendo HubSpot, WhatsApp y correo",
          ans,
          sources,
          nodes: ["hubspot", "whatsapp", "gmail", "pipeline"],
          onAnswer: () => {
            api.setPipeline({ highlight: ["santaelena", "moda", "vida"] });
            panel.firstElementChild.insertAdjacentHTML(
              "beforeend",
              `<div class="card" style="margin-top:14px"><h3>Borrador para Jorge Ríos · espera tu sí</h3><p>Hola Jorge, ¿cómo vas? Te escribo por lo que conversamos el 6 de noviembre sobre la aprobación de TI. En el pitch vimos cómo los pacientes agendan citas sin salir de WhatsApp; te comparto el documento de seguridad para que TI lo revise. ¿Te parece una llamada de 15 minutos con ellos esta semana?</p><div class="actions"><button class="act primary" id="ap">Enviar por WhatsApp</button><button class="act ghost" id="em">Enviar por correo</button></div></div>`
            );
            panel.querySelector("#ap").onclick = () => approve("WhatsApp");
            panel.querySelector("#em").onclick = () => approve("correo");
          },
        });
      const askUnknown = () => {
        html(`<p class="eyebrow">Caso 1</p><div class="bubble me">¿Cuánto vale el dólar mañana?</div><div class="bubble">No encuentro eso en la memoria de Empresa X, así que no voy a inventar una respuesta. Busqué en 1.870 correos, 340 archivos, 5 chats y 8 prospectos.</div><p>Cuando algo no está, Truffle lo dice. Esa es la diferencia entre un asistente que ayuda y uno que adivina.</p><div class="actions"><button class="act primary" id="b">Volver</button></div>`);
        panel.querySelector("#b").onclick = initial;
      };
      const approve = (via) => {
        if (approved) return;
        approved = true;
        api.setPipeline({ highlight: ["moda", "vida"], sent: ["santaelena"] });
        api.toast(`Enviado por ${via} con tu sí. Quedó en el registro.`);
        panel.querySelector(".card .actions").innerHTML = `<span class="source">Enviado por ${via} a Jorge Ríos · aprobado por Ana</span>`;
        panel.firstElementChild.insertAdjacentHTML("beforeend", `<p style="margin-top:12px">Ana resolvió en un minuto lo que antes era buscar el chat, releer la propuesta y redactar. Nada salió sin su aprobación.</p><div class="actions"><button class="act primary" id="n">Caso 2</button></div>`);
        panel.querySelector("#n").onclick = () => api.go(5);
      };
      initial();
    },
  });

  steps.push({
    name: "Caso 2 · Pitch",
    cam: { pos: [3.0, 3.4, 15.5], target: [-5.0, 2.0, 6.5] },
    enter() {
      resetScene();
      network.show("hub", true);
      api.setScreen({ view: "pregunta", q: "", a: "", thinking: false });
      api.setPipeline({ highlight: ["bienestar"] });
      let saved = false;
      const q = "Prepárame el pitch para Farmacias Bienestar de las 15:00";
      const ans =
        "Listo en 4:50 de 5:00, en seis escenas armadas con lo que dijo Laura el 25 de noviembre. Reutilicé la escena de seguridad del pitch de Clínica del Norte y la demo de pedidos de Droguería Andina. Para Raúl, de TI, la escena 4 cubre cifrado y alojamiento regional.";
      const sources = ["Transcripción · llamada 25 nov", "HubSpot · Deal #482", "Drive · Pitches/Salud"];
      const initial = () => {
        html(`
          <p class="eyebrow">Caso 2 · Constructor de pitch</p>
          <h2>Llegar a la reunión con el pitch armado</h2>
          <p>Hoy cada ejecutiva arma el pitch desde cero. Truffle cruza lo que pidió el cliente con los pitches que ya funcionaron.</p>
          <div class="chips"><button class="chip" id="q1">${q}</button></div>`);
        panel.querySelector("#q1").onclick = ask;
      };
      const ask = () =>
        askFlow({
          eyebrow: "Caso 2",
          q,
          thinking: "Cruzando la llamada con tus pitches de Salud",
          ans,
          sources,
          nodes: ["calendar", "drive", "hubspot", "sala"],
          onAnswer: () => {
            panel.firstElementChild.insertAdjacentHTML(
              "beforeend",
              `<div class="card" style="margin-top:14px"><h3>Guion · 4:50 de 5:00</h3><p>1 Gancho 0:25 · 2 Su problema en sus palabras 0:45 · 3 Demo dentro del chat 1:20 · 4 Seguridad para datos de salud 0:50 · 5 Caso Farmacia Central 0:45 · 6 Plan y siguiente paso 0:45</p><div class="actions"><button class="act primary" id="sv">Guardar guion</button></div></div><div class="card"><h3>Objeción probable</h3><p>"¿Dónde quedan guardados los datos de los pacientes?" En la región, cifrados en tránsito y en reposo. Ofrecer el documento de seguridad para TI.</p></div>`
            );
            panel.querySelector("#sv").onclick = save;
          },
        });
      const save = () => {
        if (saved) return;
        saved = true;
        world.statusLight.material.color.set(0x5eead4);
        world.statusLight.material.emissive.set(0x5eead4);
        api.toast("Guion guardado. Reunión 15:00 lista.");
        panel.querySelector("#sv").parentElement.innerHTML = `<span class="source">Guardado · Pitch Farmacias Bienestar · 4:50</span>`;
        panel.firstElementChild.insertAdjacentHTML("beforeend", `<p style="margin-top:12px">La sala de reuniones se enciende porque el pitch está listo. Ana no armó nada desde cero y cada escena dice de dónde salió.</p><div class="actions"><button class="act primary" id="n">Caso 3</button></div>`);
        panel.querySelector("#n").onclick = () => api.go(6);
      };
      initial();
    },
  });

  steps.push({
    name: "Caso 3 · Fichas",
    cam: { pos: [6.8, 2.8, 3.0], target: [11.0, 2.0, -5.5] },
    enter() {
      resetScene();
      network.show("hub", true);
      api.setBoard({ captured: false });
      api.setScreen({ view: "home" });
      let done = false;
      html(`
        <p class="eyebrow">Caso 3 · Requerimientos</p>
        <h2>Lo que dijo el cliente no puede quedarse en una grabación</h2>
        <p>Las llamadas de descubrimiento duran casi 40 minutos y las notas quedan en una libreta. Si Ana no está, nadie sabe qué necesita Farmacias Bienestar.</p>
        <div class="card gap"><h3>Antes</h3><p>Notas sueltas de una llamada de 38 minutos: pedidos a mano, WhatsApp, datos de salud, presupuesto.</p></div>
        <div class="actions"><button class="act primary" id="cap">Pasar la llamada a ficha</button></div>`);
      panel.querySelector("#cap").onclick = () => {
        if (done) return;
        done = true;
        network.show("ficha", true);
        network.show("whatsapp", true);
        network.show("drive", true);
        th.ficha.target = 1;
        th.whatsapp.target = 1;
        th.drive.target = 1;
        [th.ficha, th.whatsapp, th.drive].forEach((t) => network.firePulse(t));
        setTimeout(() => {
          api.setBoard({ captured: true });
          network.flash("ficha");
          html(`
            <p class="eyebrow">Caso 3 · Hecho</p>
            <h2>Ahora lo sabe todo el equipo</h2>
            <p>Truffle transcribió la llamada, la cruzó con el deal de HubSpot y dejó seis requerimientos con su fuente, listos para armar el pitch.</p>
            <div class="card"><h3>La pregunta de mañana</h3><p>Si Ana no está y su gerente pregunta <b>"¿qué necesita Farmacias Bienestar?"</b>, Truffle responde: respuestas en minutos por WhatsApp e Instagram, seguridad para datos de salud y encaje con USD 1.500 a 2.000, con la fuente.</p></div>
            <span class="source">Fuente: Transcripción · llamada 25 nov · HubSpot · Deal #482</span>
            <p style="margin-top:12px">Esto no es un reporte. Es lo que dijo el cliente, con su fuente, disponible para todo el equipo.</p>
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
      ["gmail", "drive", "whatsapp", "hubspot", "calendar", "sala", "pipeline", "ficha"].forEach((id) => {
        network.show(id, true);
        th[id].target = 1;
      });
      const rows = [
        ["Prospectos y etapas", [1, 1, 0]],
        ["Transcripciones de llamadas", [1, 0, 0]],
        ["Precios y descuentos", [1, 1, 0]],
        ["Pitches reutilizables", [1, 0, 1]],
      ];
      const cols = ["Ejecutiva", "Gerente", "Marketing"];
      const log = [];
      const draw = () => {
        html(`
          <p class="eyebrow">Permisos · registro</p>
          <h2>Cada persona ve solo lo que necesita</h2>
          <p>Ana eligió en la entrevista qué comparte con su equipo. Puedes cambiarlo: <b>cada cambio queda en el registro</b>.</p>
          <table class="perm"><thead><tr><th>Información</th>${cols.map((c) => `<th>${c}</th>`).join("")}</tr></thead><tbody>
            ${rows.map((r, i) => `<tr><td>${r[0]}</td>${r[1].map((v, j) => `<td><input type="checkbox" aria-label="${r[0]} para ${cols[j]}" data-i="${i}" data-j="${j}" ${v ? "checked" : ""}></td>`).join("")}</tr>`).join("")}
          </tbody></table>
          <div class="card"><h3>Registro</h3><div class="log"><i>09:12</i> Truffle leyó HubSpot y WhatsApp, permiso de Ana<br><i>09:20</i> Truffle redactó el seguimiento para Jorge Ríos, esperó el sí<br><i>09:21</i> Ana aprobó el envío<br>${log.map((l) => `<i>ahora</i> ${l}<br>`).join("")}</div></div>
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
