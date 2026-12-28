(() => {
  const C = window.CONFIG;
  const $ = (s, el = document) => el.querySelector(s);
  const fecha = new Date(C.fecha);

  // ?estatica → sin portada ni animaciones (para revisar el diseño)
  const estatica = new URLSearchParams(location.search).has("estatica");
  if (estatica) document.documentElement.classList.add("estatica");

  /* ---------- portada ---------- */
  const intro = $("#intro");
  if (estatica) intro.classList.add("abierta");
  if (!estatica) document.body.classList.add("cerrada");
  const abrir = () => {
    if (intro.classList.contains("abierta")) return;
    intro.classList.add("abierta");
    document.body.classList.remove("cerrada");
    setTimeout(() => intro.remove(), 1600);
  };
  intro.addEventListener("click", abrir);
  intro.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); abrir(); } });

  /* ---------- aparición al hacer scroll ---------- */
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
  }, { threshold: 0.15, rootMargin: "0px 0px -6% 0px" });
  document.querySelectorAll(".reveal, .write, .draw, .float, .sway").forEach(el => io.observe(el));

  /* ---------- cuenta regresiva ---------- */
  const nums = {};
  document.querySelectorAll("#cuenta .num").forEach(n => nums[n.dataset.k] = n);
  const pad = (n, l = 2) => String(n).padStart(l, "0");
  function tic() {
    let t = Math.max(0, fecha - Date.now());
    if (t === 0) {
      $("#cuenta").hidden = true; $("#cuentaFin").hidden = false; return;
    }
    const s = Math.floor(t / 1000);
    const v = { d: Math.floor(s / 86400), h: Math.floor(s / 3600) % 24, m: Math.floor(s / 60) % 60, s: s % 60 };
    for (const k in v) {
      const txt = k === "d" ? pad(v.d, v.d > 99 ? 3 : 2) : pad(v[k]);
      if (nums[k].textContent !== txt) {
        nums[k].textContent = txt;
        nums[k].classList.remove("tick"); void nums[k].offsetWidth; nums[k].classList.add("tick");
      }
    }
  }
  tic(); setInterval(tic, 1000);

  /* ---------- modal reutilizable ---------- */
  const modal = $("#modal"), cuerpo = $("#modalCuerpo");
  const abrirModal = html => { cuerpo.innerHTML = html; modal.showModal(); };
  modal.addEventListener("click", e => { if (e.target === modal || e.target.closest("[data-cerrar]")) modal.close(); });

  const toast = (txt) => {
    const t = $("#toast"); t.textContent = txt; t.classList.add("ver");
    clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove("ver"), 2800);
  };
  const esc = s => s.replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* ---------- agendar ---------- */
  const fin = new Date(fecha.getTime() + C.duracionHoras * 3600e3);
  const utc = d => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  $("#btnAgendar").addEventListener("click", () => {
    const g = "https://calendar.google.com/calendar/render?action=TEMPLATE" +
      "&text=" + encodeURIComponent(C.titulo) + "&dates=" + utc(fecha) + "/" + utc(fin) +
      "&location=" + encodeURIComponent(C.lugar) + "&details=" + encodeURIComponent("¡Te esperamos!");
    abrirModal(`<h3>Agendar</h3><p>Guardá la fecha en tu calendario</p>
      <div class="opciones"><a href="${g}" target="_blank" rel="noopener">Google Calendar</a>
      <button id="ics">iPhone / Outlook (.ics)</button></div>`);
    $("#ics").addEventListener("click", () => {
      const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//FlorYGer//Tarjeta//ES", "BEGIN:VEVENT",
        "UID:boda-flor-ger@tarjeta", "DTSTAMP:" + utc(new Date()), "DTSTART:" + utc(fecha), "DTEND:" + utc(fin),
        "SUMMARY:" + C.titulo, "LOCATION:" + C.lugar, "BEGIN:VALARM", "TRIGGER:-P1D", "ACTION:DISPLAY",
        "DESCRIPTION:" + C.titulo, "END:VALARM", "END:VEVENT", "END:VCALENDAR"].join("\r\n");
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
      a.download = "boda-flor-y-ger.ics"; a.click();
      modal.close();
    });
  });

  /* ---------- mapa ---------- */
  $("#btnMapa").href = C.mapa || "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(C.lugar);

  /* ---------- carrusel de fotos ---------- */
  const car = $("#carrusel"), pista = $("#pista");
  const fotos = C.fotos.length ? C.fotos : Array(6).fill("");
  const vueltas = 3; // se repite para que el giro sea infinito
  for (let r = 0; r < vueltas; r++) fotos.forEach((src, i) => {
    const b = document.createElement("button");
    b.className = "foto"; b.type = "button";
    b.setAttribute("aria-label", "Ver foto " + (i + 1));
    if (r !== 1) b.tabIndex = -1;
    if (src) b.style.backgroundImage = `url("${src}")`;
    b.dataset.src = src;
    pista.appendChild(b);
  });
  const paso = () => pista.children[1].offsetLeft - pista.children[0].offsetLeft;
  const vuelta = () => paso() * fotos.length;
  // posición inicial igual al diseño: un círculo entero a 116u del borde
  const u = () => car.clientWidth / 1188;
  const inicio = () => { car.scrollLeft = vuelta() + paso() - 116 * u(); };
  let pos = 0, pausa = 0, arrastre = null, movido = false;
  addEventListener("load", () => { inicio(); pos = car.scrollLeft; });
  addEventListener("resize", () => { inicio(); pos = car.scrollLeft; });
  const reduce = estatica || matchMedia("(prefers-reduced-motion: reduce)").matches;
  const VELOCIDAD = 20; // unidades de diseño por segundo (más bajo = más lento)
  let antes = performance.now();
  (function anim() {
    const ahora = performance.now(), dt = Math.min(0.1, (ahora - antes) / 1000); antes = ahora;
    if (!arrastre && Date.now() > pausa && !reduce) {
      pos += VELOCIDAD * u() * dt;
      car.scrollLeft = pos;
    } else pos = car.scrollLeft;
    const v = vuelta();
    if (v) {
      if (car.scrollLeft >= 2 * v) { pos -= v; car.scrollLeft = pos; }
      if (car.scrollLeft < v * 0.5) { pos += v; car.scrollLeft = pos; }
    }
    // algunos celulares redondean el scroll a píxeles enteros: la fracción se completa acá
    pista.style.transform = `translateX(${car.scrollLeft - pos}px)`;
    requestAnimationFrame(anim);
  })();
  car.addEventListener("touchstart", () => pausa = Date.now() + 4000, { passive: true });
  car.addEventListener("wheel", () => pausa = Date.now() + 4000, { passive: true });
  car.addEventListener("pointerdown", e => {
    if (e.pointerType !== "mouse") return;
    arrastre = { x: e.clientX, s: car.scrollLeft }; movido = false;
    car.classList.add("arrastrando");
  });
  addEventListener("pointermove", e => {
    if (!arrastre) return;
    const dx = e.clientX - arrastre.x;
    if (Math.abs(dx) > 4) movido = true;
    car.scrollLeft = arrastre.s - dx;
  });
  addEventListener("pointerup", () => {
    if (!arrastre) return;
    arrastre = null; pausa = Date.now() + 3000; car.classList.remove("arrastrando");
  });
  pista.addEventListener("click", e => {
    const b = e.target.closest(".foto");
    if (!b || movido || !b.dataset.src) { movido = false; return; }
    $("#visorImg").src = b.dataset.src; $("#visor").hidden = false;
    pausa = Date.now() + 1e9;
  });
  $("#visor").addEventListener("click", () => { $("#visor").hidden = true; pausa = Date.now() + 1500; });
  addEventListener("keydown", e => { if (e.key === "Escape" && !$("#visor").hidden) $("#visor").click(); });

  /* ---------- envío de datos ---------- */
  async function enviar(tipo, datos) {
    const fila = { tipo, fecha: new Date().toLocaleString("es-AR"), ...datos };
    if (C.sheetsUrl) {
      await fetch(C.sheetsUrl, { method: "POST", mode: "no-cors", body: new URLSearchParams(fila) });
    } else {
      // modo prueba: se guarda solo en este navegador
      const k = "tarjeta-" + tipo, lista = JSON.parse(localStorage.getItem(k) || "[]");
      lista.push(fila); localStorage.setItem(k, JSON.stringify(lista));
      console.info("[modo prueba] " + tipo, fila);
    }
  }
  const marcarError = el => { el.classList.remove("error"); void el.offsetWidth; el.classList.add("error"); el.focus?.(); };

  /* ---------- playlist ---------- */
  $("#formPlaylist").addEventListener("submit", async e => {
    e.preventDefault();
    const f = e.target, inp = f.cancion, btn = f.querySelector("button");
    const v = inp.value.trim();
    if (!v) return marcarError(inp);
    btn.disabled = true;
    try {
      await enviar("playlist", { cancion: v });
      inp.value = "";
      notas(btn);
      btn.textContent = "¡AGREGADA!"; btn.classList.add("ok");
      toast("¡Anotada! Esa no va a faltar.");
    } catch { toast("No se pudo enviar. Probá de nuevo."); }
    setTimeout(() => { btn.textContent = "AGREGAR"; btn.classList.remove("ok"); btn.disabled = false; }, 2200);
  });
  function notas(el) {
    const r = el.getBoundingClientRect();
    for (let i = 0; i < 7; i++) {
      const n = document.createElement("span");
      n.className = "nota"; n.textContent = ["♪", "♫", "♥"][i % 3];
      n.style.left = r.left + r.width * (0.2 + Math.random() * 0.6) + "px";
      n.style.top = r.top + "px";
      n.style.setProperty("--dx", (Math.random() * 120 - 60) + "px");
      n.style.setProperty("--r", (Math.random() * 60 - 30) + "deg");
      n.style.animationDelay = i * 0.08 + "s";
      document.body.appendChild(n); setTimeout(() => n.remove(), 2400);
    }
  }

  /* ---------- libro de firmas ---------- */
  const ff = $("#formFirmas");
  ff.addEventListener("submit", async e => {
    e.preventDefault();
    const nom = ff.nombre.value.trim(), msg = ff.mensaje.value.trim();
    if (!nom) return marcarError(ff.nombre);
    if (!msg) return marcarError(ff.mensaje);
    try {
      await enviar("firma", { nombre: nom, mensaje: msg });
      const campos = [ff.nombre, ff.mensaje.parentElement];
      campos.forEach(c => c.hidden = true);
      const g = $("#graciasFirma");
      g.innerHTML = `¡Gracias, ${esc(nom)}!<small>Tu mensaje ya está en nuestro libro.</small><button type="button">Escribir otro</button>`;
      g.hidden = false;
      g.querySelector("button").onclick = () => { ff.reset(); g.hidden = true; campos.forEach(c => c.hidden = false); };
    } catch { toast("No se pudo enviar. Probá de nuevo."); }
  });

  /* ---------- regalos ---------- */
  $("#btnDatos").addEventListener("click", () => {
    const R = C.regalos;
    const fila = (lab, val, copiar) => `<div class="dato"><span><small>${lab}</small><b>${esc(val)}</b></span>${copiar ? `<button class="mini" data-copiar="${esc(val)}">Copiar</button>` : ""}</div>`;
    abrirModal(`<h3>Regalos</h3><p>¡Gracias por acompañarnos, de la forma que elijas!</p>
      ${fila("Alias", R.alias, true)}${fila("CBU", R.cbu, true)}${fila("Titular", R.titular)}${fila("Banco", R.banco)}`);
  });
  cuerpo.addEventListener("click", async e => {
    const b = e.target.closest("[data-copiar]"); if (!b) return;
    try { await navigator.clipboard.writeText(b.dataset.copiar); b.textContent = "¡Copiado!"; }
    catch { b.textContent = "Mantené apretado para copiar"; }
    setTimeout(() => b.textContent = "Copiar", 1800);
  });

  /* ---------- confirmación de asistencia ---------- */
  const fr = $("#formRsvp");
  fr.addEventListener("submit", async e => {
    e.preventDefault();
    const nom = fr.nombre.value.trim(), asiste = fr.asiste.value, rest = fr.restriccion.value.trim();
    if (!nom) return marcarError(fr.nombre);
    if (!asiste) return marcarError(fr.querySelector(".radios"));
    const btn = fr.querySelector("button[type=submit]");
    btn.disabled = true; btn.textContent = "ENVIANDO...";
    try {
      const datos = { nombre: nom, asiste: asiste === "si" ? "Sí" : "No", restriccion: rest };
      if (!C.sheetsUrl && C.whatsapp) {
        const txt = `Hola! Soy ${nom}. ${asiste === "si" ? "¡Confirmo mi asistencia!" : "No voy a poder asistir."}${rest ? " Restricción alimentaria: " + rest : ""}`;
        window.open(`https://wa.me/${C.whatsapp}?text=${encodeURIComponent(txt)}`, "_blank");
      } else await enviar("asistencia", datos);
      $("#sobre").classList.add("sobre-vuela");
      fr.querySelectorAll(".abs:not(.gracias-rsvp)").forEach(el => { el.style.transition = "opacity .5s"; el.style.opacity = 0; el.style.pointerEvents = "none"; });
      const g = $("#graciasRsvp");
      g.innerHTML = asiste === "si"
        ? `¡Gracias, ${esc(nom)}!<small>Ya estás en la lista. Nos vemos en la fiesta.</small>`
        : `Gracias por avisarnos, ${esc(nom)}.<small>Te vamos a extrañar.</small>`;
      setTimeout(() => g.hidden = false, 500);
    } catch {
      toast("No se pudo enviar. Probá de nuevo.");
      btn.disabled = false; btn.textContent = "ENVIAR";
    }
  });
})();
