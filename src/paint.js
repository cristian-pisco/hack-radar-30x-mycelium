const INK = "#0b0a07";
const CARD = "#15140f";
const BORDER = "#26241f";
const SOFT = "#b5ad9c";
const FAINT = "#968f7e";
const CREAM = "#fbf9f6";
const MOSS = "#a8b59a";
const TEAL = "#5eead4";
const GOLD = "#e6d18a";
const DANGER = "#f4a4a4";

const HEAD = "'Inter Tight Variable', 'Inter Tight', sans-serif";
const BODY = "'Inter Variable', Inter, sans-serif";
const MONO = "'JetBrains Mono', monospace";

function rr(g, x, y, w, h, r, fill, stroke) {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  if (fill) {
    g.fillStyle = fill;
    g.fill();
  }
  if (stroke) {
    g.strokeStyle = stroke;
    g.lineWidth = 1.5;
    g.stroke();
  }
}

function text(g, s, x, y, font, color, align = "left") {
  g.font = font;
  g.fillStyle = color;
  g.textAlign = align;
  g.textBaseline = "alphabetic";
  g.fillText(s, x, y);
}

function wrap(g, s, x, y, maxW, lineH, font, color) {
  g.font = font;
  g.fillStyle = color;
  g.textAlign = "left";
  const words = s.split(" ");
  let line = "";
  let yy = y;
  words.forEach((w) => {
    const test = line ? line + " " + w : w;
    if (g.measureText(test).width > maxW && line) {
      g.fillText(line, x, yy);
      line = w;
      yy += lineH;
    } else line = test;
  });
  g.fillText(line, x, yy);
  return yy;
}

function shell(g, W, H, avatars, active) {
  g.fillStyle = INK;
  g.fillRect(0, 0, W, H);
  const grad = g.createRadialGradient(W * 0.8, H, 0, W * 0.8, H, W * 0.7);
  grad.addColorStop(0, "rgba(60,80,40,0.35)");
  grad.addColorStop(1, "rgba(60,80,40,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, W, H);
  rr(g, 0, 0, 250, H, 0, "#100f0b");
  g.fillStyle = BORDER;
  g.fillRect(250, 0, 1.5, H);
  text(g, "Andina", 54, 60, `600 26px ${HEAD}`, CREAM);
  g.beginPath();
  g.arc(32, 52, 12, 0, Math.PI * 2);
  g.fillStyle = "#c9a24a";
  g.fill();
  const items = ["Pregúntale a tu cerebro", "Coaching", "Cerebro", "Documentos", "Conexiones", "Bandeja"];
  items.forEach((it, i) => {
    const y = 120 + i * 48;
    if (it === active) rr(g, 14, y - 28, 222, 40, 10, "#26241f");
    text(g, it, 40, y, `500 20px ${BODY}`, it === active ? CREAM : SOFT);
  });
  text(g, "TU EQUIPO", 26, 440, `600 14px ${MONO}`, FAINT);
  [["Bolete", "Operaciones", "bolete"], ["Truffle", "Ventas", "truffle"], ["Reishi", "Finanzas", "reishi"], ["Muscaria", "Legal", "muscaria"]].forEach(([n, r, k], i) => {
    const y = 482 + i * 62;
    if (avatars[k]) {
      g.save();
      g.beginPath();
      g.arc(46, y, 20, 0, Math.PI * 2);
      g.clip();
      g.drawImage(avatars[k], 26, y - 20, 40, 40);
      g.restore();
    }
    text(g, n, 78, y - 2, `600 19px ${BODY}`, CREAM);
    text(g, r, 78, y + 18, `400 15px ${BODY}`, FAINT);
  });
  rr(g, 280, 22, 560, 44, 12, "#15140f", BORDER);
  text(g, "Busca lo que sea", 304, 52, `400 19px ${BODY}`, FAINT);
  rr(g, 1030, 22, 130, 44, 12, "#26241f");
  text(g, "Pregúntale", 1052, 52, `500 19px ${BODY}`, CREAM);
  g.beginPath();
  g.arc(1218, 44, 20, 0, Math.PI * 2);
  g.fillStyle = "#6b7d57";
  g.fill();
  text(g, "D", 1218, 52, `600 20px ${HEAD}`, CREAM, "center");
}

function header(g, avatars, title, sub) {
  if (avatars.bolete) {
    g.save();
    g.beginPath();
    g.arc(330, 128, 34, 0, Math.PI * 2);
    g.clip();
    g.drawImage(avatars.bolete, 296, 94, 68, 68);
    g.restore();
  }
  text(g, title, 384, 126, `500 42px ${HEAD}`, CREAM);
  text(g, sub, 384, 158, `400 20px ${BODY}`, FAINT);
}

export function paintScreen(canvas, state, avatars) {
  const g = canvas.getContext("2d");
  const W = canvas.width;
  const H = canvas.height;
  const view = state.view || "home";
  if (view === "empty") {
    g.fillStyle = INK;
    g.fillRect(0, 0, W, H);
    text(g, "Mycelium", W / 2, H / 2 - 10, `500 54px ${HEAD}`, CREAM, "center");
    text(g, "Esperando a Diego", W / 2, H / 2 + 40, `400 22px ${MONO}`, MOSS, "center");
    return;
  }
  if (view === "pregunta") {
    shell(g, W, H, avatars, "Pregúntale a tu cerebro");
    text(g, "Pregúntale a tu cerebro", 296, 130, `500 42px ${HEAD}`, CREAM);
    text(g, "Responde con lo que sabe Andina Alimentos y te dice de dónde lo sacó.", 296, 164, `400 20px ${BODY}`, FAINT);
    rr(g, 296, 200, 880, 520, 16, CARD, BORDER);
    rr(g, 640, 224, 520, 52, 14, "#26241f");
    text(g, state.q || "", 664, 258, `400 21px ${BODY}`, CREAM);
    if (state.a) {
      wrap(g, state.a, 330, 330, 800, 32, `400 21px ${BODY}`, CREAM);
      if (state.sources) {
        state.sources.forEach((s, i) => {
          rr(g, 330, 540 + i * 44, 520, 34, 8, "#0f2420", "#1f5a4f");
          text(g, s, 346, 563 + i * 44, `400 16px ${MONO}`, TEAL);
        });
      }
    } else if (state.thinking) {
      text(g, "Leyendo WhatsApp, correo y Drive", 330, 340, `400 21px ${MONO}`, TEAL);
    }
    return;
  }
  shell(g, W, H, avatars, "Bandeja");
  header(g, avatars, "Buenas tardes, Diego", "Soy Bolete, tu jefa de operaciones");
  ["Inicio", "Pendientes", "Pedidos", "Inventario", "Rutas"].forEach((t, i) => {
    text(g, t, 296 + i * 150, 214, `500 19px ${BODY}`, i === 0 ? CREAM : FAINT);
  });
  g.fillStyle = MOSS;
  g.fillRect(296, 224, 66, 3);
  rr(g, 296, 250, 870, 130, 16, CARD, BORDER);
  text(g, "ANDINA", 322, 290, `600 16px ${MONO}`, FAINT);
  const kpis = [["Pedidos a tiempo", "96%", MOSS], ["Entregas hoy", "14", CREAM], ["Stock en riesgo", "3 productos", GOLD]];
  kpis.forEach(([l, v, c], i) => {
    text(g, l, 322 + i * 290, 322, `400 16px ${BODY}`, FAINT);
    text(g, v, 322 + i * 290, 366, `500 36px ${HEAD}`, c);
  });
  rr(g, 296, 400, 870, 330, 16, CARD, BORDER);
  text(g, "Hoy", 322, 440, `600 22px ${HEAD}`, CREAM);
  const rows = state.rows || [
    ["Confirmar la entrega a Hotel Casa Verde", "Bolete · viernes"],
    ["Revisar el stock de café antes del 10 de dic.", "Bolete · hoy"],
    ["Pasar las rutas de Don Jorge al cerebro", "Bolete · esta semana"],
  ];
  rows.forEach(([a, b], i) => {
    const y = 472 + i * 80;
    rr(g, 322, y, 818, 64, 10, "#100f0b", BORDER);
    text(g, a, 342, y + 28, `500 19px ${BODY}`, CREAM);
    text(g, b, 342, y + 52, `400 15px ${BODY}`, FAINT);
    rr(g, 1048, y + 16, 76, 32, 8, "#26241f");
    text(g, "Ver", 1086, y + 38, `500 16px ${BODY}`, CREAM, "center");
  });
}

export function paintBoard(canvas, state) {
  const g = canvas.getContext("2d");
  const W = canvas.width;
  const H = canvas.height;
  g.fillStyle = "#efeadc";
  g.fillRect(0, 0, W, H);
  for (let i = 0; i < 2400; i++) {
    g.fillStyle = `rgba(0,0,0,${Math.random() * 0.025})`;
    g.fillRect(Math.random() * W, Math.random() * H, 1 + Math.random() * 3, 1);
  }
  g.fillStyle = "#23303a";
  g.font = `700 54px ${HEAD}`;
  g.textAlign = "left";
  g.fillText("RUTAS DEL DÍA", 60, 100);
  g.fillStyle = "#6b6456";
  g.font = `400 26px ${MONO}`;
  g.fillText("Don Jorge · lunes 30 de noviembre", 60, 142);
  if (state.captured) {
    g.fillStyle = "#e3e6dd";
    g.fillRect(40, 170, W - 80, H - 210);
    g.fillStyle = "#3f4e34";
    g.font = `600 30px ${HEAD}`;
    g.fillText("Ya está en el cerebro de Andina", 70, 220);
    const lines = [
      ["Ruta Norte", "Hotel Casa Verde, Restaurante Brasa. Entrar por el muelle 2 antes de las 7:30"],
      ["Ruta Centro", "Café Altura (3 sedes). La sede del parque recibe solo martes y viernes"],
      ["Ruta Sur", "Panadería Trigo Fino. Pagan contra entrega, pedir firma de Rosa"],
    ];
    lines.forEach(([a, b], i) => {
      const y = 290 + i * 118;
      g.fillStyle = "#556746";
      g.font = `600 30px ${MONO}`;
      g.fillText(a, 70, y);
      wrap(g, b, 70, y + 42, W - 160, 36, `400 28px ${BODY}`, "#23303a");
    });
    g.fillStyle = "#0a6e5a";
    g.font = `500 24px ${MONO}`;
    g.fillText("Fuente: nota de voz de Don Jorge, WhatsApp de rutas, 3 correos", 70, H - 56);
  } else {
    g.fillStyle = "#2a3a8a";
    g.font = `400 40px 'Bradley Hand', 'Segoe Print', cursive`;
    const scribble = ["Norte: Casa Verde, Brasa (muelle 2??)", "Centro: Altura, sede parque solo mar/vie", "Sur: Trigo Fino, firma Rosa", "preguntar a Jorge si cambia"];
    scribble.forEach((l, i) => g.fillText(l, 70, 250 + i * 84));
    g.strokeStyle = "rgba(200,60,40,0.7)";
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(70, 470);
    g.bezierCurveTo(300, 450, 600, 490, 820, 465);
    g.stroke();
    g.fillStyle = "#b03a2a";
    g.font = `600 28px ${MONO}`;
    g.fillText("Solo Jorge sabe esto", 860, 140);
  }
}

export function loadAvatars(keys) {
  const out = {};
  return Promise.all(
    keys.map(
      (k) =>
        new Promise((res) => {
          const img = new Image();
          img.onload = () => {
            out[k] = img;
            res();
          };
          img.onerror = res;
          img.src = `${import.meta.env.BASE_URL}chars/${k}.jpg`;
        })
    )
  ).then(() => out);
}
