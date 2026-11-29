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
  text(g, "Empresa X", 54, 60, `600 26px ${HEAD}`, CREAM);
  g.beginPath();
  g.arc(32, 52, 12, 0, Math.PI * 2);
  g.fillStyle = "#c9a24a";
  g.fill();
  const items = ["Inicio", "Prospectos", "Requerimientos", "Constructor de pitch", "Radar", "Preguntar a Mycelium"];
  items.forEach((it, i) => {
    const y = 120 + i * 48;
    if (it === active) rr(g, 14, y - 28, 222, 40, 10, "#26241f");
    text(g, it, 40, y, `500 20px ${BODY}`, it === active ? CREAM : SOFT);
  });
  text(g, "TU EQUIPO", 26, 440, `600 14px ${MONO}`, FAINT);
  [["Truffle", "Ventas", "truffle"], ["Bolete", "Operaciones", "bolete"], ["Reishi", "Finanzas", "reishi"], ["Muscaria", "Legal", "muscaria"]].forEach(([n, r, k], i) => {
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
  text(g, "A", 1218, 52, `600 20px ${HEAD}`, CREAM, "center");
}

function header(g, avatars, title, sub) {
  if (avatars.truffle) {
    g.save();
    g.beginPath();
    g.arc(330, 128, 34, 0, Math.PI * 2);
    g.clip();
    g.drawImage(avatars.truffle, 296, 94, 68, 68);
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
    text(g, "Esperando a Ana", W / 2, H / 2 + 40, `400 22px ${MONO}`, MOSS, "center");
    return;
  }
  if (view === "pregunta") {
    shell(g, W, H, avatars, "Preguntar a Mycelium");
    text(g, "Preguntar a Mycelium", 296, 130, `500 42px ${HEAD}`, CREAM);
    text(g, "Responde con lo que sabe Empresa X y te dice de dónde lo sacó.", 296, 164, `400 20px ${BODY}`, FAINT);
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
      text(g, "Leyendo correo, WhatsApp y Drive", 330, 340, `400 21px ${MONO}`, TEAL);
    }
    return;
  }
  shell(g, W, H, avatars, "Inicio");
  header(g, avatars, "Listo, Ana. Esto encontré en tus datos", "Soy Truffle, la memoria de ventas de Empresa X");
  ["Resumen", "Prospectos", "Radar", "Pitch", "Fichas"].forEach((t, i) => {
    text(g, t, 296 + i * 150, 214, `500 19px ${BODY}`, i === 0 ? CREAM : FAINT);
  });
  g.fillStyle = MOSS;
  g.fillRect(296, 224, 66, 3);
  rr(g, 296, 250, 870, 130, 16, CARD, BORDER);
  text(g, "VENTAS · EMPRESA X", 322, 290, `600 16px ${MONO}`, FAINT);
  const kpis = [["Meta del trimestre", "5 de 12", MOSS], ["Prospectos activos", "8", CREAM], ["Enfriados", "3 · USD 46.100", GOLD]];
  kpis.forEach(([l, v, c], i) => {
    text(g, l, 322 + i * 290, 322, `400 16px ${BODY}`, FAINT);
    text(g, v, 322 + i * 290, 366, `500 36px ${HEAD}`, c);
  });
  rr(g, 296, 400, 870, 330, 16, CARD, BORDER);
  text(g, "Hoy", 322, 440, `600 22px ${HEAD}`, CREAM);
  const rows = state.rows || [
    ["Reunión con Farmacias Bienestar, 15:00", "Truffle · hoy · pitch listo en 4:50"],
    ["Seguimiento a 3 prospectos enfriados", "Truffle · hoy · USD 46.100"],
    ["Revisar 3 llamadas transcritas", "Truffle · hoy · 1 ficha lista"],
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
  g.fillText("FICHA DE LA LLAMADA", 60, 100);
  g.fillStyle = "#6b6456";
  g.font = `400 26px ${MONO}`;
  g.fillText("Farmacias Bienestar · llamada 25 nov · 38 min", 60, 142);
  if (state.captured) {
    g.fillStyle = "#e3e6dd";
    g.fillRect(40, 170, W - 80, H - 210);
    g.fillStyle = "#3f4e34";
    g.font = `600 30px ${HEAD}`;
    g.fillText("Ficha lista en la memoria de Empresa X", 70, 220);
    const lines = [
      ["Necesita", "Responder pedidos en minutos, 24/7, por WhatsApp e Instagram (~8.000 conversaciones al mes)"],
      ["Decide", "Laura Méndez, con Operaciones y TI (Raúl Castro). Presupuesto USD 1.500 a 2.000"],
      ["Le preocupa", "Seguridad de datos de salud y cifrado. Ya tiene un número de WhatsApp y no quiere cambiarlo"],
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
    g.fillText("Fuente: Transcripción · llamada 25 nov", 70, H - 56);
  } else {
    g.fillStyle = "#2a3a8a";
    g.font = `400 40px 'Bradley Hand', 'Segoe Print', cursive`;
    const scribble = ["pedidos copiados a mano, tardan en contestar", "WhatsApp + Insta, ~8000 al mes??", "datos de salud: TI quiere ver seguridad", "presupuesto 1.5 a 2k, preguntar a Laura"];
    scribble.forEach((l, i) => g.fillText(l, 70, 250 + i * 84));
    g.strokeStyle = "rgba(200,60,40,0.7)";
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(70, 470);
    g.bezierCurveTo(300, 450, 600, 490, 820, 465);
    g.stroke();
    g.fillStyle = "#b03a2a";
    g.font = `600 28px ${MONO}`;
    g.fillText("Está solo en mi libreta", 860, 140);
  }
}

export const COLUMNS = ["Descubrimiento", "Pitch", "Seguimiento", "Reunión de suscripción", "Cerrado ganado"];
export const DEALS = [
  { id: "fresco", col: 0, name: "SuperMercado Fresco", amount: "USD 12.000", age: "2 días" },
  { id: "tecno", col: 0, name: "TecnoHogar", amount: "USD 10.800", age: "3 días" },
  { id: "bienestar", col: 1, name: "Farmacias Bienestar", amount: "USD 18.000", age: "4 días" },
  { id: "optica", col: 1, name: "Óptica Visión Clara", amount: "USD 7.200", age: "5 días" },
  { id: "santaelena", col: 2, name: "Clínica Santa Elena", amount: "USD 14.500", age: "23 días" },
  { id: "moda", col: 2, name: "ModaUrbana", amount: "USD 9.600", age: "19 días" },
  { id: "vida", col: 3, name: "Laboratorios Vida", amount: "USD 22.000", age: "17 días" },
  { id: "dental", col: 4, name: "Dental Sonrisa", amount: "USD 6.400", age: "ganado" },
];

export function paintPipeline(canvas, state) {
  const g = canvas.getContext("2d");
  const W = canvas.width;
  const H = canvas.height;
  g.fillStyle = "#0b0a07";
  g.fillRect(0, 0, W, H);
  const grad = g.createRadialGradient(W * 0.5, H, 0, W * 0.5, H, W * 0.6);
  grad.addColorStop(0, "rgba(60,80,40,0.28)");
  grad.addColorStop(1, "rgba(60,80,40,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, W, H);
  text(g, "Prospectos · Pipeline Q4", 48, 66, `500 44px ${HEAD}`, CREAM);
  text(g, "Empresa X · HubSpot · domingo 29 de noviembre", 48, 100, `400 20px ${MONO}`, FAINT);
  const highlight = state.highlight || [];
  const colW = (W - 96) / COLUMNS.length;
  COLUMNS.forEach((c, i) => {
    const x = 48 + i * colW;
    text(g, c.toUpperCase(), x + 8, 160, `600 18px ${MONO}`, SOFT);
    g.fillStyle = BORDER;
    g.fillRect(x, 174, colW - 20, 2);
  });
}

export function paintCard(canvas, d, st) {
  const g = canvas.getContext("2d");
  const W = canvas.width;
  const H = canvas.height;
  const hot = st.hot;
  g.fillStyle = hot ? "#2a2412" : "#15140f";
  g.fillRect(0, 0, W, H);
  g.strokeStyle = hot ? GOLD : BORDER;
  g.lineWidth = hot ? 6 : 3;
  g.strokeRect(3, 3, W - 6, H - 6);
  text(g, d.name, 30, 70, `500 44px ${BODY}`, CREAM);
  text(g, d.amount, 30, 150, `500 54px ${HEAD}`, hot ? GOLD : MOSS);
  text(g, d.age, W - 30, 150, `400 32px ${MONO}`, hot ? GOLD : FAINT, "right");
  if (st.sent) {
    rr(g, 30, 172, 270, 34, 10, "#0f2420", "#1f5a4f");
    text(g, "seguimiento listo", 46, 196, `400 22px ${MONO}`, TEAL);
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
