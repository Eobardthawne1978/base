console.log("Script cargado ✅");

// ================================
// GENERADOR DE ID PARA VEHÍCULOS
// ================================
function generarIdVehiculo() {
    let ultimo = localStorage.getItem("ultimoIdVehiculo");
    if (!ultimo) ultimo = 0;

    ultimo = parseInt(ultimo) + 1;

    localStorage.setItem("ultimoIdVehiculo", ultimo);

    return "vehiculo_" + String(ultimo).padStart(5, "0");
}

// ================================
// SCRIPT PRINCIPAL REORGANIZADO
// ================================

document.addEventListener("DOMContentLoaded", () => {
  
  // Inicializar todos los módulos
  initLoginModule();
  initCarruselOfertasExclusivas();
  initCarruselesGenericos();
  initListadoProductos();
  initFiltrosComponentes();
  initEstadoCuenta();
  initMisCompras();
  initFiltrosVehiculos();


 initInfoFlotaEditar();
  initModalVehiculo();
  initEditarFlotaForm();
});




// ================================
// MÓDULO LOGIN
// ================================
function initLoginModule() {
  const loginForm = document.getElementById("loginForm");
  const passwordInput = document.getElementById("password");
  const togglePassword = document.getElementById("togglePassword");

  // Si NO existe el formulario, no ejecuta nada
  if (!loginForm) return;

  // LOGIN BÁSICO
  loginForm.addEventListener("submit", function(e) {
    e.preventDefault();

    const username = document.getElementById('username').value;
    const password = passwordInput.value;
    const rememberMe = document.getElementById('rememberMe').checked;
    const errorMsg = document.getElementById('error-msg');

    // Guardar "Recordar contraseña"
    if (rememberMe) {
      localStorage.setItem("rememberUser", username);
      localStorage.setItem("rememberCheck", "true");
    } else {
      localStorage.removeItem("rememberUser");
      localStorage.removeItem("rememberCheck");
    }

    // Validación simple
    if (username === "gonzalo" && password === "vidal") {
      window.location.href = "../mis flotas/index.html";
    } else {
      errorMsg.style.display = 'block';
    }
  });

  // CARGAR CONFIGURACIÓN GUARDADA
  const savedUser = localStorage.getItem("rememberUser");
  const savedCheck = localStorage.getItem("rememberCheck");

  if (savedCheck === "true" && savedUser) {
    document.getElementById("username").value = savedUser;
    document.getElementById("rememberMe").checked = true;
  }

  // MOSTRAR / OCULTAR CONTRASEÑA
  if (togglePassword && passwordInput) {
    togglePassword.addEventListener("click", () => {
      if (passwordInput.type === "password") {
        passwordInput.type = "text";
        togglePassword.src = "IMG/Mostrar contraseña.svg";
      } else {
        passwordInput.type = "password";
        togglePassword.src = "IMG/Ocultar contraseña.svg";
      }
    });
  }
}
// cliente-index-flotas.js
document.addEventListener('DOMContentLoaded', async () => {
  // Elementos
  const selectFlotas = document.querySelector('.section-header select');
  const track = document.querySelector('.main-carousel .carousel-track');
  const favTrack = document.querySelector('.favorites-section .carousel-track');

  if (!selectFlotas || !track) return;

  // Obtener lista de flotas
  const resp = await fetch('/api/flotas');
  const flotas = await resp.json();
  if (!Array.isArray(flotas)) return;

  // rellenar dropdown
  selectFlotas.innerHTML = '<option value="">Seleccionar flota</option>';
  flotas.forEach(f => {
    const opt = document.createElement('option');
    opt.value = f.id;
    opt.textContent = f.nombre;
    selectFlotas.appendChild(opt);
  });

// No seleccionar automáticamente ninguna flota
selectFlotas.value = "";
track.innerHTML = "";


// =====================================================
// BOTÓN "EDITAR FLOTA" — ENVÍA EL ID CORRECTO DESDE INDEX
// =====================================================

document.addEventListener("DOMContentLoaded", () => {

    const selectFlotas = document.querySelector(".section-header select");
    const btnEditar = document.getElementById("btn-editar-flota");

    if (!selectFlotas || !btnEditar) return;

    btnEditar.addEventListener("click", () => {
        const id = selectFlotas.value;

        if (!id || id === "" || id === "Seleccionar flota") {
            alert("Selecciona una flota primero.");
            return;
        }

        // CORREGIDO → encodeURIComponent para evitar flota inválida en la URL
        window.location.href = `editar flota.html?id=${encodeURIComponent(id)}`;
    });
});



  // Al cambiar selección, cargar flota
  selectFlotas.addEventListener('change', async () => {
    const id = selectFlotas.value;
    if (!id) {
      track.innerHTML = '';
      if (typeof initCarruselOfertasExclusivas === 'function') initCarruselOfertasExclusivas();
      return;
    }
    await cargarYRenderizarFlota(id);
  });

  async function cargarYRenderizarFlota(id) {
    const res = await fetch(`/api/flota/${id}`);
    const body = await res.json();
    if (!body.ok) { console.error(body); return; }
    const vehiculos = body.vehiculos || [];

    // limpiar carrusel
    track.innerHTML = '';

 // -----------------------------
  // NUEVO: funciones para imágenes
  // -----------------------------
  // =======================
// REGLAS AUTOMÁTICAS DE IMÁGENES
// =======================

function norm(str) {
  if (!str) return "";
  return String(str).toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").trim();
}

// EXCEPCIONES MANUALES (marca + modelo => diseño)
// Úsalas para casos concretos que quieras forzar
const mapaManual = {
  // ejemplo: "volvo fh": "europeo.png"
  // Añade aquí si quieres forzar algo concreto.
};

// Lista de marcas que consideramos "europeas" (si marca coincide -> europeo)
const marcasEuropeas = new Set([
  "volvo","scania","mercedesbenz","man","iveco","daf","renault","volkswagen","hino"
]);

// Marcas americanas
const marcasAmericanas = new Set([
  "freightliner","international","kenworth","mack"
]);

// Mapas por palabras clave en modelo (si modelo contiene 'sprinter' -> mini bus, etc.)
const modeloKeywords = [
  { keys: ["sprinter","sprinter"], tipoImg: "mini bus.png" },
  { keys: ["vito","vito"], tipoImg: "van de transporte.png" },
  { keys: ["sprinter","lo 916","lo916"], tipoImg: "mini bus.png" },
  { keys: ["of ","o 500","o500","of 1721","of 1621"], tipoImg: "bus urbano.png" },
  { keys: ["b6","b7","b8","b9","b10","b11","b12","bus","zk","e10","e11","e12","u11","u12","u13","u15","u18"], tipoImg: "bus urbano.png" },
  { keys: ["interurb","interurbano","interubano","interurbano"], tipoImg: "bus interurbano.png" },
  { keys: ["constellation","delivery","9.180","11.180"], tipoImg: "mini bus.png" },
  { keys: ["hilux","ranger","silverado","f-150","navara","titan","l200","montana","frontier","np300","s10","colorado","maverick"], tipoImg: "pick up.png" },
  { keys: ["fortuner","4runner","land cruiser","prado","sportage","sorento","outlander","pajero"], tipoImg: "suv.png" },
  { keys: ["3-4","nkr","npr","nqr","ftr","frr","nlr","qlr","traviz"], tipoImg: "3-4.png" },
  { keys: ["trakker","trailer","rampla","s.ko","s.ko 24","mega liner","profi liner","rampla","tolva"], tipoImg: "rampla.png" },
  { keys: ["tolva","volcadora","basculante","tolva.png"], tipoImg: "tolva.png" },
];

// fallback por tipo textual si nada coincide
function fallbackByTipo(tipo) {
  if (!tipo) return "/vehiculosexpertos/default.png";
  const t = norm(tipo);
  if (t.includes("camión") || t.includes("camion")) return "/vehiculosexpertos/europeo.png";
  if (t.includes("bus")) return "/vehiculosexpertos/bus urbano.png";
  if (t.includes("camioneta")) return "/vehiculosexpertos/pick up.png";
  if (t.includes("3/4") || t.includes("3-4")) return "/vehiculosexpertos/3-4.png";
  if (t.includes("rampla")) return "/vehiculosexpertos/rampla.png";
  return "/vehiculosexpertos/default.png";
}

// Función principal que devuelve la ruta de la imagen del vehículo
function rutaModelo(tipo, marca, modelo) {
  // normalizar
  const mNorm = norm(marca || "");
  const moNorm = norm(modelo || "");
  const tNorm = String(tipo || "").toLowerCase();

  // 1) chequeo manual
  const manualKey = `${mNorm} ${moNorm}`.trim();
  if (mapaManual[manualKey]) return `/vehiculosexpertos/${mapaManual[manualKey]}`;

  // 2) palabras clave en el modelo
  for (const entry of modeloKeywords) {
    for (const k of entry.keys) {
      if (moNorm.includes(norm(k))) {
        return `/vehiculosexpertos/${entry.tipoImg}`;
      }
    }
  }

  // 3) si la marca es claramente europea -> europeo
  if (marcasEuropeas.has(mNorm)) return "/vehiculosexpertos/europeo.png";

  // 4) marca americana -> americano
  if (marcasAmericanas.has(mNorm)) return "/vehiculosexpertos/americano.png";

  // 5) si modelo contiene indicios de americano (kenworth, ken, w900, t680, etc.)
  const americanModelHints = ["kenworth","mack","cascadia","w900","t680","t880","t800","t660","t600","cl 120"];
  for (const h of americanModelHints) if (moNorm.includes(h)) return "/vehiculosexpertos/americano.png";

  // 6) fallback por tipo
  return fallbackByTipo(tipo);
}

// Ruta del logo por marca (mantén tus logos con nombres sin espacios)
function rutaMarca(marca) {
  if (!marca) return "/logosvehiculos/default.png";
  const limpio = marca.replace(/\s+/g, "").toLowerCase();
  return `/logosvehiculos/${limpio}.png`;
}


    // crear tarjetas
    vehiculos.forEach(v => {
  
      
  const imgModelo = rutaModelo(v.tipo, v.marca, v.modelo);
  const imgMarca = rutaMarca(v.marca);
  v.logo = imgMarca;  // 🔥 Copia la ruta REAL que usa la tarjeta


  const card = document.createElement('div');
card.className = 'vehicle-card';
card.dataset.vehiculoId = v.id; // ← ESTA LÍNEA ES FUNDAMENTAL

 card.innerHTML = `
  <div class="vehicle-header">
    <p class="vehicle-model">${v.modelo || v.tipo || ''}</p>
    <img src="${imgMarca}" alt="${v.marca || ''}" class="vehicle-brand">
  </div>
  <img src="${imgModelo}" alt="Vehículo" class="vehicle-img">
<p class="model">
    <span class="patente-text">${v.patente || ''}</span>
    <span class="conductor-text">${v.conductor ? `(${v.conductor})` : ""}</span>
</p>


`;  

  track.appendChild(card);
});


    // favoritos 4x1: lo dejamos vacío por defecto
    if (favTrack) favTrack.innerHTML = '';

    // volver a inicializar tu carrusel para que organice en 2x5
    if (typeof initCarruselOfertasExclusivas === 'function') {
      initCarruselOfertasExclusivas();
    }
    if (typeof initCarruselesGenericos === 'function') initCarruselesGenericos();
  }
});

// ========================================================
//  EDITAR FLOTAS – MÓDULO PARA USAR DENTRO DE script.js
// ========================================================

// -----------------------
// NORMALIZADOR DE STRINGS
// -----------------------
function norm(str) {
    if (!str) return "";
    return String(str)
        .toLowerCase()
        .normalize("NFKD")
        .replace(/[\u0300-\u036f]/g, "")
        .trim();
}

// ==============================
// SISTEMA DE IMÁGENES COMPARTIDO
// MISMAS REGLAS QUE INDEX
// ==============================

// EXCEPCIONES MANUALES
const mapaManualEditar = {};

// MARCAS
const marcasEuropeasEditar = new Set([
    "volvo","scania","mercedesbenz","man",
    "iveco","daf","renault","volkswagen","hino"
]);

const marcasAmericanasEditar = new Set([
    "freightliner","international","kenworth","mack"
]);

// MODELOS
const modeloKeywordsEditar = [
    { keys: ["sprinter"], tipoImg: "mini bus.png" },
    { keys: ["vito"], tipoImg: "van de transporte.png" },
    { keys: ["lo 916","lo916"], tipoImg: "mini bus.png" },
    { keys: ["of ","o 500","of 1721","of 1621"], tipoImg: "bus urbano.png" },
    { keys: ["b7","b8","b9","b10","b11","zk"], tipoImg: "bus urbano.png" },
    { keys: ["interurb"], tipoImg: "bus interurbano.png" },
    { keys: ["hilux","ranger","silverado","l200"], tipoImg: "pick up.png" },
    { keys: ["fortuner","4runner","prado","pajero"], tipoImg: "suv.png" },
    { keys: ["3-4","nkr","npr","nqr"], tipoImg: "3-4.png" },
    { keys: ["rampla","trailer"], tipoImg: "rampla.png" },
    { keys: ["tolva","volcadora"], tipoImg: "tolva.png" }
];

// fallback por tipo
function fallbackEditar(tipo) {
    const t = norm(tipo);

    if (t.includes("camion")) return "/vehiculosexpertos/europeo.png";
    if (t.includes("bus")) return "/vehiculosexpertos/bus urbano.png";
    if (t.includes("camioneta")) return "/vehiculosexpertos/pick up.png";
    if (t.includes("3/4") || t.includes("3-4")) return "/vehiculosexpertos/3-4.png";
    if (t.includes("rampla")) return "/vehiculosexpertos/rampla.png";

    return "/vehiculosexpertos/default.png";
}

// ----------------------
// RUTA IMAGEN DE MODELO
// ----------------------
function rutaModeloEditar(tipo, marca, modelo) {
    const mNorm = norm(marca);
    const moNorm = norm(modelo);

    const manualKey = `${mNorm} ${moNorm}`.trim();
    if (mapaManualEditar[manualKey])
        return `/vehiculosexpertos/${mapaManualEditar[manualKey]}`;

    for (const entry of modeloKeywordsEditar) {
        for (const key of entry.keys) {
            if (moNorm.includes(norm(key)))
                return `/vehiculosexpertos/${entry.tipoImg}`;
        }
    }

    if (marcasEuropeasEditar.has(mNorm))
        return "/vehiculosexpertos/europeo.png";

    if (marcasAmericanasEditar.has(mNorm))
        return "/vehiculosexpertos/americano.png";

    return fallbackEditar(tipo);
}

// ----------------------
// RUTA IMAGEN DE MARCA
// ----------------------
function rutaMarcaEditar(marca) {
    if (!marca) return "/logosvehiculos/default.png";
    // Normalizar: quitar espacios y prefijos tipo "bus-", "3/4-", "3-4-", "3_4-", "3/4-"
    let limpio = String(marca).trim().toLowerCase();
    // reemplazar barras por guiones
    limpio = limpio.replace(/[\/]+/g, "-");
    // si contiene guion, tomar la última parte (ej: "bus-scania" -> "scania")
    if (limpio.indexOf('-') !== -1) {
      limpio = limpio.split('-').filter(Boolean).slice(-1)[0];
    }
    // eliminar caracteres no alfanuméricos al inicio
    limpio = limpio.replace(/^[^a-z]+/,'');
    // eliminar espacios residuales
    limpio = limpio.replace(/\s+/g,'');
    return `/logosvehiculos/${limpio}.png`;
}



const p = window.location.pathname.toLowerCase();
if (p.includes("editar flota.html") || p.includes("editar%20flota.html")) {
    initEditarFlota();
}


// ========================================================
// 1) Obtener última flota del backend
// ========================================================
async function obtenerUltimaFlotaEditar() {
    const res = await fetch("/api/flotas");
    const flotas = await res.json();

    if (!Array.isArray(flotas) || !flotas.length) return null;
    return flotas[flotas.length - 1];
}

// ========================================================
// 2) Obtener sus vehículos
// ========================================================
async function obtenerVehiculosFlotaEditar(id) {
    const res = await fetch(`/api/flota/${id}`);
    const data = await res.json();

    if (!data.ok) return [];
    return data.vehiculos || [];
}

// ========================================================
// 3) Renderizar tarjetas en #vehiculosGrid
// ========================================================
function renderizarTarjetasEditar(vehiculos) {
    const grid = document.getElementById("vehiculosGrid");
    if (!grid) return;

    grid.innerHTML = ""; // limpiar el grid

    // --- ACTUALIZAR CONTADOR DE VEHÍCULOS ---
    const countSpan = document.querySelector(".vehiculos-count");
    if (countSpan) {
        countSpan.textContent = `${vehiculos.length} vehículos encontrados`;
    }

    // --- PAGINACIÓN BÁSICA 1/1 ---
    const paginaInfo = document.querySelector(".pagina-info");
    if (paginaInfo) {
        paginaInfo.textContent = "Página 1 de 1";
    }

    // --- RECORRER VEHÍCULOS ---
    vehiculos.forEach((v, i) => {

        const card = document.createElement("div");
        card.className = "vehiculo-card";

        // CREAR HTML DE LA TARJETA
        card.innerHTML = `
            <div class="vehiculo-img">
                <img src="${rutaModeloEditar(v.tipo, v.marca, v.modelo)}" class="vehiculo-foto">
            </div>

            <div class="vehiculo-info">

                <span class="vehiculo-nombre" data-fulltext="${v.marca} ${v.modelo}">
                    ${v.marca} ${v.modelo}
                </span>

                <span class="vehiculo-ano">${v.anio || "Año no registrado"}</span>

                <p class="model">
                    <span class="patente-text">${v.patente || ''}</span>
                    <span class="conductor-text">${v.conductor ? `(${v.conductor})` : ""}</span>
                </p>

                <span class="vehiculo-tipo" style="display:none;">${v.tipo || ""}</span>
                <span class="vehiculo-motor" style="display:none;">${v.motor || ""}</span>

                <button class="btn-secondary btn-secondary-fixed btn-editar-vehiculo" data-index="${i}">
                    <img src="../img/Editar flota.svg"> Editar
                </button>

            </div>
        `;

        // 🔥 LIMPIAR TARJETAS CORRUPTAS DESPUÉS DE CREAR EL HTML
        const pat = card.querySelector(".patente-text");
        const con = card.querySelector(".conductor-text");

        if (pat && pat.innerHTML.includes("<strong>")) {

            // Extraer nombre desde <strong>
            const m = pat.innerHTML.match(/<strong>(.*?)<\/strong>/i);
            const nombreConductor = m ? m[1] : "";

            // Restaurar patente normal
            pat.textContent = (v.patente || "").trim();

            // Colocar conductor en span correcto
            if (con) {
                con.textContent = nombreConductor ? `(${nombreConductor})` : "";
            }
        }

        // Agregar tarjeta al DOM
        grid.appendChild(card);
    });
}


// alternativa: tooltip flotante que se añade al body para NO depender de overflow
(function(){
  let tipEl = null;
  document.addEventListener('mouseover', function(e){
    const t = e.target.closest('.vehiculo-nombre');
    if(!t) return;
    const text = (t.textContent || '').trim();
    if(!text) return;
    if(!tipEl){
      tipEl = document.createElement('div');
      tipEl.style.position = 'fixed';
      tipEl.style.background = '#252425';
      tipEl.style.color = '#fff';
      tipEl.style.padding = '6px 10px';
      tipEl.style.borderRadius = '6px';
      tipEl.style.fontSize = '12px';
      tipEl.style.boxShadow = '0 6px 12px rgba(0,0,0,0.22)';
      tipEl.style.zIndex = '99999';
      tipEl.style.whiteSpace = 'nowrap';
      document.body.appendChild(tipEl);
    }
    tipEl.textContent = text;
    const r = t.getBoundingClientRect();
    // posicionar arriba del elemento (si no cabe arriba, lo ponemos debajo)
    let top = r.top - 8; // cerca del top
    let left = r.left;
    tipEl.style.left = (left) + 'px';
    // si no cabe arriba (r.top < 40), lo ponemos debajo
    if (r.top < 40) tipEl.style.top = (r.bottom + 8) + 'px';
    else tipEl.style.top = (r.top - tipEl.offsetHeight - 8) + 'px';
    tipEl.style.display = 'block';
  });
  document.addEventListener('mouseout', function(e){
    const t = e.target.closest('.vehiculo-nombre');
    if(!t) return;
    if(tipEl) tipEl.style.display = 'none';
  });
})();

// Render favorites carousel based on VEHICULOS_CURRENT
function renderizarFavoritos() {
  const favTrack = document.querySelector('.favorites-section .carousel-track');
  if (!favTrack) return;
  favTrack.innerHTML = '';
  const favs = (VEHICULOS_CURRENT || []).filter(v=>v && (v.favorito || v.fav || v.star));
  favs.forEach((v,i)=>{
   const card = document.createElement('div');
card.className = 'vehicle-card';
card.dataset.vehiculoId = v.id; // ← ESTA LÍNEA ES FUNDAMENTAL

    card.innerHTML = `
      <div class="vehicle-header">
        <p class="vehicle-model">${v.modelo || ''}</p>
        <img src="${rutaMarcaEditar(v.marca||'')}" class="vehicle-logo" alt="${v.marca||''}">
      </div>
      <div class="vehicle-body">
       <p class="model">
    <span class="patente-text">${v.patente || ''}</span>
    <span class="conductor-text">${v.conductor ? `(${v.conductor})` : ""}</span>
</p>


        <p class="vehicle-driver">${v.conductor || ''}</p>
      </div>
    `;
    favTrack.appendChild(card);
  });
}




// =====================================================
//  BOTÓN "EDITAR FLOTA" — ENVÍA EL ID DE LA FLOTA CORRECTA
// =====================================================

document.addEventListener("DOMContentLoaded", () => {

    // Selecciona la lista de flotas del INDEX
    const selectFlotas = document.querySelector(".section-header select");

    // Botón "Editar flota"
    const btnEditar = document.getElementById("btn-editar-flota");

    // Si no existen (otra página), salir
    if (!selectFlotas || !btnEditar) return;

    btnEditar.addEventListener("click", () => {

        let id = selectFlotas.value;

        // Validación
        if (!id || id === "" || id === "Seleccionar flota") {
            alert("Selecciona una flota primero.");
            return;
        }

        // Asegurar limpieza + encode
        id = id.trim();

        // 🔵 REDIRECCIÓN SEGURA (IMPORTANTE)
        window.location.href = `editar flota.html?id=${encodeURIComponent(id)}`;
    });
});






/* ===========================================================
   Módulo unificado: Editar / Guardar / Eliminar / Asignar conductor
   Pegar AL FINAL de script.js
   =========================================================== */
(function() {
  // Estado
  let VEHICULOS_CURRENT = [];
  let EDIT_INDEX = null;
  let CURRENT_FLOTA_ID = null;

  // Helpers
  const qs = (sel, parent = document) => parent.querySelector(sel);
  const qsa = (sel, parent = document) => Array.from(parent.querySelectorAll(sel));
 const getFlotaIdFromUrl = () => {
  const id = new URLSearchParams(window.location.search).get("id");
  return id ? decodeURIComponent(id) : null;
};


  // Public: sincronizar array tras renderizar
  window._syncVehiculosEditar = function(vehiculos, idFlota) {
    VEHICULOS_CURRENT = Array.isArray(vehiculos) ? vehiculos : [];
    CURRENT_FLOTA_ID = idFlota || getFlotaIdFromUrl();
    console.log("SYNC vehiculos:", VEHICULOS_CURRENT.length, "flota:", CURRENT_FLOTA_ID);
  };

  // Abrir modal por índice (se asegura que array exista)
  function openModalIndex(index) {
    const idx = Number(index);
    if (!Number.isFinite(idx)) return console.warn("openModalIndex: index inválido", index);
    if (!VEHICULOS_CURRENT || VEHICULOS_CURRENT.length === 0) {
      // recargar si hace falta
      const id = CURRENT_FLOTA_ID || getFlotaIdFromUrl();
      if (!id) return console.warn("No hay ID de flota para recargar");
      fetch(`/api/flota/${id}`).then(r=>r.json()).then(b=>{
        VEHICULOS_CURRENT = b.vehiculos || [];
        CURRENT_FLOTA_ID = id;
        _openWithIndex(idx);
      }).catch(e=>console.error(e));
    } else {
      _openWithIndex(idx);
    }
  }
  function _openWithIndex(idx) {
    EDIT_INDEX = idx;
    const v = VEHICULOS_CURRENT[idx];
    if (!v) return console.warn("vehículo no encontrado en index", idx);
    const overlay = document.getElementById("overlay-editar-vehiculo");
    if (!overlay) return console.warn("overlay no encontrado");
    overlay.style.display = "flex";
    overlay.setAttribute("aria-hidden","false");

    // rellenar inputs dentro del overlay (scope local)
    qs(".anio", overlay).value = v.anio || "";
    qs(".motor", overlay).value = v.motor || "";
    qs(".patente", overlay).value = v.patente || "";
    qs(".tipo-vehiculo", overlay).value = v.tipo || "";

    const marcaSel = qs(".marca", overlay);
    const modeloSel = qs(".modelo", overlay);
    if (marcaSel) { marcaSel.innerHTML = `<option value="${v.marca||''}">${v.marca||''}</option>`; marcaSel.disabled=false; }
    if (modeloSel){ modeloSel.innerHTML = `<option value="${v.modelo||''}">${v.modelo||''}</option>`; modeloSel.disabled=false; }

    const foto = qs(".modal-vehiculo-foto-unique", overlay);
    // =======================
// LOGO MARCA EN LA MODAL
// =======================
const logoMarca = overlay.querySelector('img[alt="Marca"]');

if (logoMarca) {
    const rutaLogo = rutaMarcaEditar(v.marca);
    console.log("LOGO MODAL:", rutaLogo);
    logoMarca.src = rutaLogo;
}

    if (foto && typeof rutaModeloEditar === "function") foto.src = rutaModeloEditar(v.tipo, v.marca, v.modelo);

    // rellenar input conductor si existe
    const inputConductor = qs(".input-asignar-conductor", overlay);
    if (inputConductor) inputConductor.value = v.conductor || "";
  }

  // Delegación en grid para abrir modal desde botón editar
  function attachGridDelegation() {
    const grid = document.getElementById("vehiculosGrid");
    if (!grid) return;
    if (grid.dataset._editDelegAttached === "true") return;
    grid.dataset._editDelegAttached = "true";
    grid.addEventListener("click", (e) => {
      const btn = e.target.closest(".btn-editar-vehiculo");
      if (!btn) return;
      // index prioritario del botón, luego del card, luego inferir
      let idx = btn.dataset.index ?? btn.closest(".vehiculo-card")?.dataset.index;
      if (typeof idx === "undefined") {
        const card = btn.closest(".vehiculo-card");
        idx = Array.from(grid.querySelectorAll(".vehiculo-card")).indexOf(card);
      }
      idx = Number(idx);
      if (!Number.isFinite(idx) || idx < 0) return console.warn("Índice inválido para editar:", idx);
      openModalIndex(idx);
    });


    
  }

  // Cerrar modal (X, Cancel, click fuera, ESC)
  function attachCloseHandlers() {
    const overlay = document.getElementById("overlay-editar-vehiculo");
    if (!overlay) return;
    const btnX = document.getElementById("cerrar-editar-vehiculo");
    if (btnX && !btnX.dataset._closeAttached) {
      btnX.dataset._closeAttached = "true";
      btnX.addEventListener("click", () => { overlay.style.display="none"; overlay.setAttribute("aria-hidden","true"); EDIT_INDEX=null; });
    }
    const btnCancelar = qs(".modal-cancelar-unique", overlay);
    if (btnCancelar && !btnCancelar.dataset._cancelAttached) {
      btnCancelar.dataset._cancelAttached = "true";
      btnCancelar.addEventListener("click", () => { overlay.style.display="none"; overlay.setAttribute("aria-hidden","true"); EDIT_INDEX=null; });
    }
    if (!overlay.dataset._overlayClick) {
      overlay.dataset._overlayClick = "true";
      overlay.addEventListener("click", (ev)=> { if (ev.target === overlay) { overlay.style.display="none"; overlay.setAttribute("aria-hidden","true"); EDIT_INDEX=null; } });
    }
    if (!document.body.dataset._escAttached) {
      document.body.dataset._escAttached = "true";
      document.addEventListener("keydown", (e)=> { if (e.key === "Escape") { overlay.style.display="none"; overlay.setAttribute("aria-hidden","true"); EDIT_INDEX=null; } });
    }
  }

  // Guardar cambios (confirmar → aplicar → PUT → re-render → cerrar)
  function attachSaveHandler() {
    const overlay = document.getElementById("overlay-editar-vehiculo");
    if (!overlay) return;
    const btnGuardar = qs(".modal-guardar-unique", overlay);
    if (!btnGuardar || btnGuardar.dataset._saveAttached === "true") return;
    btnGuardar.dataset._saveAttached = "true";

    btnGuardar.addEventListener("click", async (ev) => {
      ev.preventDefault();
      if (EDIT_INDEX === null) return console.warn("Guardar: EDIT_INDEX null");
      const vBefore = VEHICULOS_CURRENT[EDIT_INDEX] || {};
      const modeloAntes = `${vBefore.marca||''} ${vBefore.modelo||''}`.trim();
      if (!confirm(`¿Seguro que deseas guardar los cambios en "${modeloAntes}"?`)) return;

      // leer inputs
      const anioEl = qs(".anio", overlay);
      const motorEl = qs(".motor", overlay);
      const patenteEl = qs(".patente", overlay);
      const tipoEl = qs(".tipo-vehiculo", overlay);
      const marcaSel = qs(".marca", overlay);
      const modeloSel = qs(".modelo", overlay);
      const inputConductor = qs(".input-asignar-conductor", overlay);

      const veh = VEHICULOS_CURRENT[EDIT_INDEX] || {};
      veh.anio = anioEl ? anioEl.value.trim() : veh.anio;
      veh.motor = motorEl ? motorEl.value.trim() : veh.motor;
      veh.patente = patenteEl ? patenteEl.value.trim() : veh.patente;
      veh.tipo = tipoEl ? tipoEl.value.trim() : veh.tipo;
      veh.marca = marcaSel ? (marcaSel.value || marcaSel.options[0]?.text || veh.marca) : veh.marca;
      veh.modelo = modeloSel ? (modeloSel.value || modeloSel.options[0]?.text || veh.modelo) : veh.modelo;
      if (inputConductor) veh.conductor = inputConductor.value.trim();

      // PUT al backend
      const idFlota = CURRENT_FLOTA_ID || getFlotaIdFromUrl();
      if (!idFlota) { alert("No se detectó ID de flota. Recarga la página."); return; }

      // UI feedback
      btnGuardar.disabled = true;
      const oldTxt = btnGuardar.textContent;
      btnGuardar.textContent = "Guardando...";

      try {
        const resp = await fetch(`/api/flota/${idFlota}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ vehiculos: VEHICULOS_CURRENT })
        });
        const body = await resp.json();
        if (!resp.ok || (body && body.ok === false)) throw new Error(body.msg || "Error guardando");
      } catch (err) {
        console.error("Error guardando flota:", err);
        alert("Error guardando cambios. Revisa la consola.");
        btnGuardar.disabled = false;
        btnGuardar.textContent = oldTxt;
        return;
      }

      // re-render
      if (typeof renderizarTarjetasEditar === "function") renderizarTarjetasEditar(VEHICULOS_CURRENT);
      overlay.style.display = "none";
      overlay.setAttribute("aria-hidden","true");
      EDIT_INDEX = null;
      btnGuardar.disabled = false;
      btnGuardar.textContent = oldTxt;
    });
  }

  // Eliminar vehículo (botón dentro del modal)
  function attachDeleteHandler() {
    const overlay = document.getElementById("overlay-editar-vehiculo");
    if (!overlay) return;
    const btnDelete = qs(".btn-delete-vehiculo-unique", overlay);
    if (!btnDelete || btnDelete.dataset._delAttached === "true") return;
    btnDelete.dataset._delAttached = "true";

    btnDelete.addEventListener("click", async () => {
      if (EDIT_INDEX === null) return;
      if (!confirm("¿Eliminar este vehículo? Esta acción no se puede deshacer.")) return;
      // quitar del array
      VEHICULOS_CURRENT.splice(EDIT_INDEX, 1);

      // persistir
      const idFlota = CURRENT_FLOTA_ID || getFlotaIdFromUrl();
      try {
        const resp = await fetch(`/api/flota/${idFlota}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ vehiculos: VEHICULOS_CURRENT })
        });
        const body = await resp.json();
        if (!resp.ok || (body && body.ok === false)) throw new Error(body.msg || "Error al eliminar");
      } catch (err) {
        console.error("Error eliminando vehículo:", err);
        alert("Error eliminando vehículo. Revisa la consola.");
        return;
      }

      // re-render y cerrar
      if (typeof renderizarTarjetasEditar === "function") renderizarTarjetasEditar(VEHICULOS_CURRENT);
      const overlayEl = document.getElementById("overlay-editar-vehiculo");
      if (overlayEl) { overlayEl.style.display = "none"; overlayEl.setAttribute("aria-hidden","true"); }
      EDIT_INDEX = null;
    });
  }

  // Asignar conductor al apretar ENTER en input dentro del modal
  function attachConductorInputHandler() {
    const overlay = document.getElementById("overlay-editar-vehiculo");
    if (!overlay) return;
    const input = qs(".input-asignar-conductor", overlay);
    if (!input || input.dataset._conductorAttached === "true") return;
    input.dataset._conductorAttached = "true";

    input.addEventListener("keydown", async (e) => {
      if (e.key !== "Enter") return;
      e.preventDefault();
      if (EDIT_INDEX === null) return;
      const nombre = input.value.trim();
      if (!nombre) { alert("Ingresa el nombre del conductor."); return; }

      VEHICULOS_CURRENT[EDIT_INDEX].conductor = nombre;

      // Persistir (PUT)
      const idFlota = CURRENT_FLOTA_ID || getFlotaIdFromUrl();
      try {
        const resp = await fetch(`/api/flota/${idFlota}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ vehiculos: VEHICULOS_CURRENT })
        });
        const body = await resp.json();
        if (!resp.ok || (body && body.ok === false)) throw new Error(body.msg || "Error asignando conductor");
      } catch (err) {
        console.error("Error asignando conductor:", err);
        alert("Error asignando conductor. Revisa la consola.");
        return;
      }

      // Mensaje y actualizar UI (mantener modal abierto)
      alert(`Conductor: ${nombre} asignado`);
      if (typeof renderizarTarjetasEditar === "function") renderizarTarjetasEditar(VEHICULOS_CURRENT);
      // También actualizar index main (si existe) - si index lee remoto al cargar, se verá al recargar.
    });

    
  }

  // Initializer que engancha todo (idempotente)
  function init() {
    attachGridDelegation();
    attachCloseHandlers();
    attachSaveHandler();
    attachDeleteHandler();
    attachConductorInputHandler();
    console.log("Modulo Editar Vehiculo inicializado");
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();

  // Exponer helper por si quieres abrir programáticamente
  window._abrirModalEditarIndex = openModalIndex;

})();



// ========================================================
// 6) INIT — SOLO SE EJECUTA SI TÚ LO LLAMAS
// ========================================================
async function initEditarFlota() {
    console.log("Editor de flotas iniciado");

    // 1) Obtener ID desde el URL
    const idFlota = decodeURIComponent(new URLSearchParams(window.location.search).get("id"));


    if (!idFlota) {
        console.warn("No se encontró ID en la URL.");
        return;
    }

    // 2) Obtener vehículos de ESA flota
    const vehiculos = await obtenerVehiculosFlotaEditar(idFlota);

    // 3) Renderizar tarjetas
    renderizarTarjetasEditar(vehiculos);
}


// Detectar página EDITAR FLOTA (nombre con espacios)
const path = window.location.pathname.toLowerCase();

if (path.includes("editar flota.html") || path.includes("editar%20flota.html")) {
    console.log("🔵 Página detectada: EDITAR FLOTA");
    initEditarFlota();
} else {
    console.log("🟡 No es página de edición, initEditarFlota NO se ejecuta.");
}


/* ===============================
   SYNC INDEX CARDS - robust sync
   Pegar AL FINAL de script.js
   =============================== */
(function(){
  const logPrefix = '[SYNC-INDEX]';

  // Util: normalize id/str
  const _norm = s => (s===undefined||s===null)?'':String(s).trim();

  // 1) Encuentra tarjetas candidatas en el DOM
  function findAllCards(){
    const byDataId = Array.from(document.querySelectorAll('[data-vehiculo-id], [data-id]'));
    // También aceptar tarjetas con clase vehicle-card o vehicle-card-like
    const byClass = Array.from(document.querySelectorAll('.vehicle-card, .vehiculo-card, .vehiculo-card, .vehicle-card--item')).filter(el=>!byDataId.includes(el));
    return [...byDataId, ...byClass];
  }

  // 2) Obtiene identificadores/intentos de coincidencia desde una tarjeta DOM
  function cardKeys(card){
    if(!card) return {};
    return {
      dataVehiculoId: _norm(card.dataset.vehiculoId || card.dataset.id || ''),
      // intentar encontrar patente dentro de nodos conocidos
      patente: _norm((card.querySelector('.patente-text, .vehiculo-patente, .patente, .model') && card.querySelector('.patente-text, .vehiculo-patente, .patente, .model').textContent) || ''),
      modelo: _norm(card.querySelector('.vehicle-model, .vehiculo-model, .modelo-text')?.textContent || ''),
      marcaAlt: _norm(card.querySelector('img.vehicle-brand, img.logo-vehiculo')?.alt || card.querySelector('img.vehicle-brand, img.logo-vehiculo')?.getAttribute('src') || '')
    };
  }

  // 3) Aplica conductor + patente + año + logo + imagen a una tarjeta DOM
  function applyVehiculoToCard(card, veh){
    if(!card || !veh) return false;
    try{
      // logo
      const logoEl = card.querySelector('.vehicle-brand, img.logo-vehiculo, img[alt="Marca"]');
      if(logoEl && veh.marca){
        const nombre = _norm(veh.marca).toLowerCase().replace(/\s+/g,'-').replace(/[^a-z0-9\-]/g,'');
        logoEl.src = "../logosvehiculos/" + nombre + ".png";
      }
      // imagen vehículo
      const imgEl = card.querySelector('.vehicle-img, img.vehiculo-img');
      if(imgEl && typeof rutaModeloEditar === 'function'){
        imgEl.src = rutaModeloEditar(veh.tipo, veh.marca, veh.modelo) || imgEl.src;
      }

      // modelo
      const modEl = card.querySelector('.vehicle-model, .vehiculo-model, .modelo-text');
      if(modEl) modEl.textContent = veh.modelo || modEl.textContent || '';

      // año
      const yearSpan = card.querySelector('.vehicle-year span');
      if(yearSpan) yearSpan.textContent = veh.anio || '';

      // patente + conductor (asegura estructura)
      let patenteContainer = card.querySelector('.model, .patente, .patente-text, .vehiculo-patente');
      if(!patenteContainer){
        // crear uno al final de la card
        patenteContainer = document.createElement('p');
        patenteContainer.className = 'model';
        card.appendChild(patenteContainer);
      }
      const patente = veh.patente || '';
      const conductor = _norm(veh.conductor || '');
      if(conductor){
        // mantener texto patente y poner conductor entre paréntesis en span
        patenteContainer.innerHTML = `${patente} <span>(${conductor})</span>`;
      } else {
        // quitar conductor si existe
        patenteContainer.innerHTML = `${patente} <span></span>`;
      }

      // también almacena data-vehiculo-id si falta y existe id en data
      if(!card.dataset.vehiculoId && (veh.id || veh.vehiculoId)){
        card.dataset.vehiculoId = veh.id || veh.vehiculoId;
      }
      return true;
    }catch(err){
      console.error(logPrefix, 'apply error', err);
      return false;
    }
  }

  // 4) Método de emparejamiento: intenta emparejar veh con tarjeta
  function matchAndApply(veh, cards){
    // prioridad: data-vehiculo-id / id / patente exacta / modelo+marca
    const vid = _norm(veh.id || veh.vehiculoId || veh._id || veh.codigo || '');
    const patente = _norm(veh.patente || '');
    const modelo = _norm(veh.modelo || '');
    const marca = _norm(veh.marca || '');

    // 1) por id
    if(vid){
      const byId = cards.find(c => {
        const k = cardKeys(c);
        return k.dataVehiculoId && (k.dataVehiculoId === vid || k.dataVehiculoId === ('vehiculo_'+vid) || k.dataVehiculoId === ('id_'+vid));
      });
      if(byId) return applyVehiculoToCard(byId, veh);
    }

    // 2) por patente (match exacto dentro del texto)
    if(patente){
      const byPat = cards.find(c=>{
        const k = cardKeys(c);
        return k.patente && k.patente.replace(/\s+/g,'').toLowerCase().includes(patente.replace(/\s+/g,'').toLowerCase());
      });
      if(byPat) return applyVehiculoToCard(byPat, veh);
    }

    // 3) por marca+modelo
    if(modelo || marca){
      const byMm = cards.find(c=>{
        const k = cardKeys(c);
        const okModel = modelo ? k.modelo && k.modelo.toLowerCase().includes(modelo.toLowerCase()) : true;
        const okMarca = marca ? (k.marcaAlt && k.marcaAlt.toLowerCase().includes(marca.toLowerCase())) : true;
        return okModel && okMarca;
      });
      if(byMm) return applyVehiculoToCard(byMm, veh);
    }

    // 4) fallback: aplicar al primer card sin data-id
    const fallback = cards.find(c => !cardKeys(c).dataVehiculoId);
    if(fallback) return applyVehiculoToCard(fallback, veh);

    // no emparejado
    return false;
  }

  // 5) Sincroniza lista completa con DOM
  function sincronizarListaConDOM(lista){
    if(!Array.isArray(lista)) return console.warn(logPrefix, 'sync: lista invalida');
    const cards = findAllCards();
    if(cards.length === 0) {
      console.warn(logPrefix, 'no se encontraron tarjetas en DOM');
    }
    let applied = 0;
    lista.forEach(v => {
      const ok = matchAndApply(v, cards);
      if(ok) applied++;
    });
    console.info(logPrefix, 'sincronización completada — vehiculos:', lista.length, 'aplicados:', applied);
    return {total: lista.length, applied};
  }

  // 6) Intentos de obtención de lista: prioridad
  async function obtenerListaVehiculosFallback(){
    // 6.1) Si hay variable global VEHICULOS_CURRENT
    if(window.VEHICULOS_CURRENT && Array.isArray(window.VEHICULOS_CURRENT) && window.VEHICULOS_CURRENT.length>0){
      console.info(logPrefix, 'usando VEHICULOS_CURRENT global');
      return window.VEHICULOS_CURRENT;
    }
    // 6.2) intentar localStorage key comunes
    const keys = ['vehiculos','vehiculos_lista','flota_vehiculos','misVehiculos'];
    for(const k of keys){
      try{
        const raw = localStorage.getItem(k);
        if(raw){
          const parsed = JSON.parse(raw);
          if(Array.isArray(parsed) && parsed.length>0){
            console.info(logPrefix, 'usando localStorage key:', k);
            return parsed;
          }
        }
      }catch(e){}
    }
    // 6.3) intentar cargar desde /api/flota/:id si hay id en URL
    try{
      const id = (new URLSearchParams(window.location.search)).get('id') || document.querySelector('[data-flota-id]')?.dataset.flotaId;
      if(id){
        console.info(logPrefix, 'fetching /api/flota/' + id);
        const resp = await fetch('/api/flota/' + encodeURIComponent(id));
        if(resp.ok){
          const body = await resp.json();
          if(body && Array.isArray(body.vehiculos)) return body.vehiculos;
          if(body && Array.isArray(body.data)) return body.data;
        }
      }
    }catch(e){
      console.warn(logPrefix, 'fetch flota falló', e);
    }
    // 6.4) nada encontrado
    console.warn(logPrefix, 'no se encontró lista de vehículos en global/local/api');
    return [];
  }

  // 7) API pública: forzar sincronización (útil para debug)
  window.forzarSincronizacionIndex = async function(){
    const lista = await obtenerListaVehiculosFallback();
    if(!Array.isArray(lista) || lista.length===0) {
      console.warn(logPrefix, 'forzarSincronizacion: lista vacía');
    }
    return sincronizarListaConDOM(lista);
  };

  // 8) Escuchadores: evento custom, storage, y carga inicial
  document.addEventListener('vehiculosActualizados', function(e){
    const lista = e.detail && e.detail.vehiculos;
    console.info(logPrefix, 'evento vehiculosActualizados recibido');
    if(Array.isArray(lista)) sincronizarListaConDOM(lista);
    else window.forzarSincronizacionIndex();
  });

  window.addEventListener('storage', function(e){
    // cuando se cambia localStorage en otra pestaña
    if(!e.key) return;
    if(['vehiculos','flotas','misVehiculos','vehiculos_lista'].includes(e.key)){
      console.info(logPrefix, 'storage event detectado key=', e.key);
      window.forzarSincronizacionIndex();
    }
  });

  // Ejecutar al cargar el script (intento automático)
  if(document.readyState === 'complete' || document.readyState === 'interactive'){
    setTimeout(()=> window.forzarSincronizacionIndex(), 600);
  } else {
    window.addEventListener('DOMContentLoaded', ()=> setTimeout(()=> window.forzarSincronizacionIndex(), 600));
  }

  // 9) Exponer utilidades para debug
  window.__syncIndex_debug = {
    findAllCards, cardKeys, applyVehiculoToCard, sincronizarListaConDOM, obtenerListaVehiculosFallback
  };

  console.info(logPrefix, 'módulo sync-index inicializado');

})();


function renderizarCardsIndex(vehiculos) {
  const track = document.querySelector('.main-carousel .carousel-track');
  track.innerHTML = '';

  vehiculos.forEach(v => {
    const card = document.createElement('div');
    card.classList.add('vehicle-card');
    card.dataset.vehiculoId = v.id;   // 👈 FALTA ESTO

    card.innerHTML = `
      <div class="vehicle-header">
        <p class="vehicle-model">${v.modelo}</p>
        <img class="vehicle-logo" src="${rutaMarcaEditar(v.marca)}" />
      </div>

      <img class="vehicle-img" src="${rutaModeloEditar(v.tipo, v.marca, v.modelo)}">

   <p class="model">
    <span class="patente-text">${v.patente || ''}</span>
    <span class="conductor-text">${v.conductor ? `(${v.conductor})` : ""}</span>
</p>



      <button class="btn-secondary btn-editar" data-index="${i}">Editar</button>
    `;

    track.appendChild(card);
  });
}

/* APPENDED ENHANCEMENTS - assistant */

/* ======== EDIT MODAL ENHANCEMENTS (added by assistant) ======== */
(function(){
  // helper to normalize brand to logo path
  function rutaLogoFromMarca(marca){
    if(!marca) return '../logosvehiculos/default.png';
    const nombre = marca.toString().toLowerCase().replace(/\s+/g,'-').replace(/[^a-z0-9\-]/g,'');
    return '../logosvehiculos/' + nombre + '.png';
  }

  // enable/disable save button visuals
  function setGuardarActivo(activo){
    const btn = document.querySelector('.modal-guardar-unique');
    if(!btn) return;
    if(activo){
      btn.disabled = false;
      btn.style.background = ''; // allow default primary style
      btn.style.color = '';
      btn.classList.add('active-from-changes');
    } else {
      btn.disabled = true;
      btn.style.background = '#B2B1B2';
      btn.style.color = '#252425';
      btn.classList.remove('active-from-changes');
    }
  }

  // safe read/write vehiculos array in localStorage
  function readVehiculos(){
    try{
      const v = JSON.parse(localStorage.getItem('vehiculos')||'[]');
      return Array.isArray(v)?v:[];
    }catch(e){ return []; }
  }
  function writeVehiculos(arr){
    try{ localStorage.setItem('vehiculos', JSON.stringify(arr)); }catch(e){}
  }

  // update or insert vehicle by id
  function upsertVehiculoById(id, updates){
    if(!id) return;
    const arr = readVehiculos();
    let found = false;
    for(let i=0;i<arr.length;i++){
      if(String(arr[i].id) === String(id) || String(arr[i].vehiculoId) === String(id)){
        arr[i] = Object.assign({}, arr[i], updates);
        found = true;
        break;
      }
    }
    if(!found){
      // push as new
      const nv = Object.assign({id: id}, updates);
      arr.push(nv);
    }
    writeVehiculos(arr);
  }

  // remove vehiculo by id
  function removeVehiculoById(id){
    const arr = readVehiculos();
    const newArr = arr.filter(x => String(x.id)!==String(id) && String(x.vehiculoId)!==String(id));
    writeVehiculos(newArr);
    return newArr;
  }

  // called from abrirModalEditar if available
  const originalAbrir = window.abrirModalEditar;
  if(typeof originalAbrir === 'function'){
    window.abrirModalEditar = function(v){
      originalAbrir(v);
      try{
        const overlay = document.getElementById('overlay-editar-vehiculo');
        if(!overlay) return;
        const vehId = v && (v.id || v.vehiculoId || v._id || v.uuid || v.codigo) || null;
        overlay.dataset.vehiculoId = vehId || '';

        // set logo image if present in modal (img alt="Marca")
       // LOGO CORRECTO DENTRO DE LA MODAL
// LOGO REAL DE LA MARCA DENTRO DE LA MODAL
// LOGO CORRECTO EN LA MODAL
(function () {
  const originalAbrir = window.abrirModalEditar;

  if (typeof originalAbrir === "function") {
    window.abrirModalEditar = function (v) {
      originalAbrir(v);

      const overlay = document.getElementById("overlay-editar-vehiculo");
      if (!overlay || !v) return;

      // Seleccionar SIEMPRE este logo (tu HTML real)
      const logoImg = overlay.querySelector('img[alt="Marca"]');

      if (logoImg) {
        // Construir ruta según la marca REAL del vehículo
        const nuevaRuta = rutaMarcaEditar(v.marca);
        console.log("Cambiando logo modal a:", nuevaRuta);

        logoImg.src = nuevaRuta;
        logoImg.alt = v.marca;
      }
    };
  }
})();



        // set conductor input if exists
        const conductorInput = overlay.querySelector('.input-conductor-container input') || overlay.querySelector('.input-conductor-unique') || document.querySelector('.input-conductor-container input');
        if(conductorInput){
          conductorInput.value = v.conductor || '';
        }

        // disable guardar initially
        setGuardarActivo(false);

        // attach change listeners to form fields to enable save
        const fields = overlay.querySelectorAll('.tipo-vehiculo, .marca, .modelo, .anio, .motor, .patente, input, select, textarea');
        fields.forEach(f=>{
          f.addEventListener('input', ()=> setGuardarActivo(true));
          f.addEventListener('change', ()=> setGuardarActivo(true));
        });

        // handle asignar conductor on Enter
        if(conductorInput){
          conductorInput.addEventListener('keydown', function(e){
            if(e.key==='Enter'){
              e.preventDefault();
              const nombre = conductorInput.value.trim();
              if(!nombre) { console.log('Debe ingresar un nombre de conductor'); return; }
              // save to storage
              if(vehId) upsertVehiculoById(vehId, {conductor: nombre});
              // reflect conductor in modal and index if present
              console.log(`Se ha asignado el conductor "${nombre}" correctamente`);
              // visual: bold the conductor next to patente in index
              try{
                const el = document.querySelector('[data-vehiculo-id="'+vehId+'"]');
                if(el){
                  const patEl = el.querySelector('.patente-text') || el.querySelector('.vehiculo-patente') || el.querySelector('.patente');
                  const el = document.querySelector('[data-vehiculo-id="'+vehId+'"]');
if (el) {
    const conductorEl = el.querySelector('.conductor-text');
    if (conductorEl) {
        conductorEl.textContent = nombre ? `(${nombre})` : "";
    }
}

                }
              }catch(e){}
              setGuardarActivo(true);
            }
          });
        }

        // guardar button behavior
        const guardarBtn = overlay.querySelector('.modal-guardar-unique');
        if(guardarBtn){
          // remove existing to avoid duplicates
          guardarBtn.onclick = null;
          guardarBtn.addEventListener('click', function(e){
            if(guardarBtn.disabled) return;
            // gather data
            const tipo = (overlay.querySelector('.tipo-vehiculo')||{}).value || '';
            const marca = (overlay.querySelector('.marca')||{}).value || '';
            const modelo = (overlay.querySelector('.modelo')||{}).value || '';
            const anio = (overlay.querySelector('.anio')||{}).value || '';
            const motor = (overlay.querySelector('.motor')||{}).value || '';
            const patente = (overlay.querySelector('.patente')||{}).value || '';
            const conductor = (overlay.querySelector('.input-conductor-container input')||{}).value || '';
            const favStar = overlay.querySelector('.modal-vehiculo-fav-unique');
            const favorito = favStar && favStar.getAttribute && favStar.getAttribute('data-state')==='on';

            const updates = { tipo, marca, modelo, anio, motor, patente, conductor, favorito };
            if(vehId) upsertVehiculoById(vehId, updates);

            // attempt to update index DOM elements (if index is open in same tab)
            try{
              const target = document.querySelector('[data-vehiculo-id="'+vehId+'"]') || document.querySelector('[data-id="'+vehId+'"]');
              if(target){
                // update logo if exists
                const logo = target.querySelector('img.logo-vehiculo') || target.querySelector('img[alt="Marca"]');
                if(logo) logo.src = rutaLogoFromMarca(marca);
                // update modelo and patente text nodes
                const modEl = target.querySelector('.vehiculo-modelo') || target.querySelector('.modelo-text');
if (modEl) modEl.textContent = modelo;

const patEl = target.querySelector('.vehiculo-patente') || target.querySelector('.patente-text') || target.querySelector('.patente');
if (patEl) {
    patEl.textContent = patente;
}

// 👉 Actualizar conductor correctamente
const conductorEl = target.querySelector('.conductor-text');
if (conductorEl) {
    conductorEl.textContent = conductor ? `(${conductor})` : "";
}


              }
            }catch(e){}

            console.log('Cambios guardados');
            // close modal if close button exists
            const closeBtn = overlay.querySelector('#cerrar-editar-vehiculo');
            if(closeBtn) closeBtn.click();
          });
        }

        // delete button behavior
        const delBtn = overlay.querySelector('.btn-delete-vehiculo-unique');
        if(delBtn){
          delBtn.onclick = null;
          delBtn.addEventListener('click', function(){
            const fleetSelect = document.querySelector('#flota-select') || document.querySelector('.flota-select');
            const fleetName = (fleetSelect && fleetSelect.value) || (fleetSelect && fleetSelect.querySelector('option:checked') && fleetSelect.querySelector('option:checked').textContent) || 'su flota';
            const confirmDel = confirm(`¿Está seguro que desea eliminar el vehículo seleccionado de su flota "${fleetName}"?`);
            if(!confirmDel) return;
            if(vehId){
              const remaining = removeVehiculoById(vehId);
              // remove element from DOM
              try{
                const el = document.querySelector('[data-vehiculo-id="'+vehId+'"]') || document.querySelector('[data-id="'+vehId+'"]');
                if(el && el.parentNode) el.parentNode.removeChild(el);
              }catch(e){}
              if(remaining.length===0){
                // no vehicles left -> remove flota info if exists
                console.log('No quedan vehículos en la flota. La flota será eliminada.');
                // attempt to remove flotas array
                try{
                  const flotas = JSON.parse(localStorage.getItem('flotas')||'[]');
                  if(Array.isArray(flotas)){
                    // remove any flota entry that referenced this vehicleId (best effort)
                    const nf = flotas.filter(f=>!(Array.isArray(f.vehiculos) && f.vehiculos.includes(vehId)));
                    localStorage.setItem('flotas', JSON.stringify(nf));
                  }
                }catch(e){}
              }
              console.log('Vehículo eliminado');
              // close modal
              const closeBtn = overlay.querySelector('#cerrar-editar-vehiculo');
              if(closeBtn) closeBtn.click();
            }
          });
        }

      }catch(err){
        console.error('Error en mejoras modal:', err);
      }
    };
  }

})();


// Ensure assigning conductor via Enter updates the data model and UI
document.addEventListener('keydown', (e)=>{
  // if Enter inside modal conductor input
  const active = document.activeElement;
  if (!active) return;
  if (active.tagName.toLowerCase() === 'input' && active.placeholder && active.placeholder.toLowerCase().includes('asignar conductor')) {
    if (e.key === 'Enter') {
      e.preventDefault();
      const nombre = active.value && active.value.trim();
      if (!nombre) { showToast('Ingresa nombre del conductor'); return; }
      if (typeof EDIT_INDEX === 'number' && VEHICULOS_CURRENT && VEHICULOS_CURRENT[EDIT_INDEX]) {
        VEHICULOS_CURRENT[EDIT_INDEX].conductor = nombre;
        if (typeof renderizarTarjetasEditar === 'function') renderizarTarjetasEditar(VEHICULOS_CURRENT);
        if (typeof renderizarFavoritos === 'function') renderizarFavoritos();
        showToast('Conductor asignado: ' + nombre);
        // enable save button if exists
        setSaveEnabled(true);
      }
    }
  }
});



// ================================
// MÓDULO CARRUSEL OFERTAS EXCLUSIVAS
// ================================
function initCarruselOfertasExclusivas() {
  const carousels = document.querySelectorAll(".carousel");

  // ⛔ Si no hay carruseles en la página → detener módulo
  if (!carousels.length) return;

  // ✅ Si hay carruseles → ejecutar lógica
  carousels.forEach(carousel => {
    const track = carousel.querySelector(".carousel-track");
    const cards = [...carousel.querySelectorAll(".vehicle-card")];
    const rows = parseInt(carousel.getAttribute("data-rows")) || 1;
    const cols = parseInt(carousel.getAttribute("data-cols")) || 4;
    const perPage = rows * cols;

    // Agrupar tarjetas en "páginas"
    const totalPages = Math.ceil(cards.length / perPage);
    track.innerHTML = ""; 

    for (let i = 0; i < totalPages; i++) {
      const page = document.createElement("div");
      page.classList.add("carousel-page");
      page.style.setProperty("--rows", rows);
      page.style.setProperty("--cols", cols);
      cards.slice(i * perPage, i * perPage + perPage)
           .forEach(card => page.appendChild(card));
      track.appendChild(page);
    }

    // Flechas e indicadores
    const prev = carousel.querySelector(".carousel-btn.prev");
    const next = carousel.querySelector(".carousel-btn.next");
    const indicatorsContainer = carousel.querySelector(".carousel-indicators");

    let currentPage = 0;

    // Crear indicadores
    indicatorsContainer.innerHTML = "";
    for (let i = 0; i < totalPages; i++) {
      const dot = document.createElement("li");
      if (i === 0) dot.classList.add("active");
      dot.addEventListener("click", () => goToPage(i));
      indicatorsContainer.appendChild(dot);
    }
    const indicators = [...indicatorsContainer.children];

    // Funciones del carrusel
    function goToPage(page) {
      currentPage = page;
      track.style.transform = `translateX(-${page * 100}%)`;
      updateUI();
    }

    function updateUI() {
      indicators.forEach((d, i) => d.classList.toggle("active", i === currentPage));
      prev.disabled = currentPage === 0;
      next.disabled = currentPage === totalPages - 1;
    }

    next.addEventListener("click", () => {
      if (currentPage < totalPages - 1) goToPage(currentPage + 1);
    });

    prev.addEventListener("click", () => {
      if (currentPage > 0) goToPage(currentPage - 1);
    });

    updateUI();
  });
}



// ================================
// MÓDULO CARRUSELES GENÉRICOS
// ================================
function initCarruselesGenericos() {
  // Verificar si existe al menos uno de estos carruseles
  const existeCarrusel =
    document.querySelector(".banner-track-single") ||
    document.querySelector(".fleet-track");

  if (!existeCarrusel) return; // ⛔ No hay carruseles → no ejecutar nada

  // Función genérica para inicializar cualquier carrusel
  function initCarousel({
    trackSelector,
    slideSelector,
    prevBtnSelector,
    nextBtnSelector,
    indicatorsSelector,
    slidesPerViewDesktop = 1,
    slidesPerViewMobile = 1,
    autoplay = false,
  }) {
    const track = document.querySelector(trackSelector);
    const slides = track ? Array.from(track.querySelectorAll(slideSelector)) : [];
    const prevBtn = document.querySelector(prevBtnSelector);
    const nextBtn = document.querySelector(nextBtnSelector);
    const indicatorsContainer = document.querySelector(indicatorsSelector);

    if (!track || slides.length === 0) return; // Evita errores si falta algo

    const slidesPerView = window.innerWidth <= 700 ? slidesPerViewMobile : slidesPerViewDesktop;
    const totalSlides = slides.length;
    let currentIndex = 0;

    // Crear indicadores dinámicamente
    const numIndicators = Math.ceil(totalSlides / slidesPerView);
    if (indicatorsContainer) {
      indicatorsContainer.innerHTML = "";
      for (let i = 0; i < numIndicators; i++) {
        const li = document.createElement("li");
        if (i === 0) li.classList.add("active");
        li.addEventListener("click", () => goToSlide(i));
        indicatorsContainer.appendChild(li);
      }
    }
    const indicators = indicatorsContainer ? indicatorsContainer.querySelectorAll("li") : [];

    function updateSlidePosition() {
      const slideWidth = slides[0].getBoundingClientRect().width;
      const moveAmount = slideWidth * slidesPerView * currentIndex;
      track.style.transform = `translateX(-${moveAmount}px)`;

      indicators.forEach((dot, i) => {
        dot.classList.toggle("active", i === currentIndex);
      });
    }

    function goToSlide(index) {
      currentIndex = Math.max(0, Math.min(index, numIndicators - 1));
      updateSlidePosition();
    }

    function nextSlide() {
      if (currentIndex < numIndicators - 1) currentIndex++;
      else currentIndex = 0;
      updateSlidePosition();
    }

    function prevSlide() {
      if (currentIndex > 0) currentIndex--;
      else currentIndex = numIndicators - 1;
      updateSlidePosition();
    }

    nextBtn?.addEventListener("click", nextSlide);
    prevBtn?.addEventListener("click", prevSlide);

    window.addEventListener("resize", updateSlidePosition);

    if (autoplay) setInterval(nextSlide, 5000);
  }

  // Carrusel del banner grande
  initCarousel({
    trackSelector: ".banner-track-single",
    slideSelector: ".banner-slide-single",
    prevBtnSelector: ".banner-btn-single.prev",
    nextBtnSelector: ".banner-btn-single.next",
    indicatorsSelector: ".banner-indicators-single",
    slidesPerViewDesktop: 1,
    slidesPerViewMobile: 1,
    autoplay: true,
  });

  // Carrusel de ofertas por flota
  initCarousel({
    trackSelector: ".fleet-track",
    slideSelector: ".fleet-slide",
    prevBtnSelector: ".fleet-btn.prev",
    nextBtnSelector: ".fleet-btn.next",
    indicatorsSelector: ".fleet-indicators",
    slidesPerViewDesktop: 2,
    slidesPerViewMobile: 1,
    autoplay: false,
  });
}

// ================================
// MÓDULO LISTADO DE PRODUCTOS
// ================================
function initListadoProductos() {
  // Ver si existe la tabla antes de ejecutar todo
  const tabla = document.getElementById("tabla-productos");
  if (!tabla) return;

  const lineas = [
    "Embragues",
    "Frenos",
    "Suspensión",
    "Filtros",
    "Sistema de aire",
    "Dirección",
    "Otros"
  ];

  const productos = Array.from({ length: 1521 }, (_, i) => ({
    codCliente: String(1000 + i),
    repuesto: `Repuesto ${i + 1}`,
    marca: ["LUK", "Frasle", "Sachs", "Valeo"][i % 4],
    linea: lineas[i % lineas.length],
    codStarclutch: `STC-${90000 + i}`
  }));

  const productosPorPagina = 20;
  let paginaActual = 1;

  const pageIndicator = document.getElementById("pageIndicator");
  const paginacionTexto = document.getElementById("paginacion-texto");
  const prevBtn = document.getElementById("prevPage");
  const nextBtn = document.getElementById("nextPage");

  function renderProductos() {
    tabla.innerHTML = `
      <div class="listado-encabezado">
        <div><strong>Cod. Cliente</strong></div>
        <div><strong>Repuesto</strong></div>
        <div><strong>Marca</strong></div>
        <div><strong>Línea</strong></div>
        <div><strong>Cód. StarClutch</strong></div>
      </div>
    `;

    const inicio = (paginaActual - 1) * productosPorPagina;
    const fin = inicio + productosPorPagina;
    const pagina = productos.slice(inicio, fin);

    pagina.forEach(prod => {
      const fila = document.createElement("div");
      fila.classList.add("listado-fila");
      fila.innerHTML = `
        <div>${prod.codCliente}</div>
        <div><a href="#" class="repuesto-link">${prod.repuesto}</a></div>
        <div>${prod.marca}</div>
        <div>${prod.linea}</div>
        <div>${prod.codStarclutch}</div>
      `;
      tabla.appendChild(fila);
    });

    const totalPaginas = Math.ceil(productos.length / productosPorPagina);
    if (pageIndicator) {
      pageIndicator.textContent = `Página ${paginaActual} de ${totalPaginas}`;
    }
    if (paginacionTexto) {
      paginacionTexto.innerHTML = 
        `Página <span>${paginaActual}</span> de <span>${totalPaginas}</span> - <strong>${productos.length} componentes encontrados</strong>`;
    }

    if (prevBtn) prevBtn.disabled = paginaActual === 1;
    if (nextBtn) nextBtn.disabled = paginaActual === totalPaginas;
  }

  prevBtn?.addEventListener("click", () => {
    if (paginaActual > 1) {
      paginaActual--;
      renderProductos();
    }
  });

  nextBtn?.addEventListener("click", () => {
    const totalPaginas = Math.ceil(productos.length / productosPorPagina);
    if (paginaActual < totalPaginas) {
      paginaActual++;
      renderProductos();
    }
  });

  renderProductos();
}

// ================================
// MÓDULO FILTROS COMPONENTES
// ================================
function initFiltrosComponentes() {
  const btnFiltrar = document.getElementById("btn-filtrar-componentes");
  if (!btnFiltrar) return;

  if (document.getElementById('overlay-filtros-componentes')) return;

  const overlayHTML = `
  <div id="overlay-filtros-componentes" class="overlay" aria-hidden="true">
    <div class="filtros-panel" role="dialog" aria-modal="true" aria-label="Filtrar componentes">

      <div class="filtros-header-container">
        <div class="filtros-header">
          <h2>Filtrar componentes</h2>
          <button class="close-filtros" aria-label="Cerrar filtros">✕</button>
        </div>
      </div>

      <div class="filtros-main">
        <div class="filtros-tags"></div>

        <div class="filtros-content">

          <!-- Categoría -->
          <div class="filtros-section">
            <button class="section-toggle" aria-expanded="true">
              <span>Categoria del producto</span><span class="arrow">▾</span>
            </button>
            <div class="section-content">
              <label><input type="checkbox" value="Embragues" checked> Embragues</label>
              <label><input type="checkbox" value="Frenos"> Frenos</label>
              <label><input type="checkbox" value="Suspensión"> Suspensión</label>
              <label><input type="checkbox" value="Filtros"> Filtros</label>
              <label><input type="checkbox" value="Sistema de aire"> Sistema de aire</label>
              <label><input type="checkbox" value="Dirección"> Dirección</label>
              <label><input type="checkbox" value="Otros"> Otros</label>
            </div>
          </div>

          <!-- Subcategoría -->
          <div class="filtros-section">
            <button class="section-toggle" aria-expanded="true">
              <span>Subcategoría del producto</span><span class="arrow">▾</span>
            </button>
            <div class="section-content filtros-scroll" id="subcategorias-producto"></div>
          </div>

          <!-- Marca del producto -->
          <div class="filtros-section">
            <button class="section-toggle" aria-expanded="false">
              <span>Marca del producto</span><span class="arrow">▾</span>
            </button>
            <div class="section-content filtros-scroll">
              <label><input type="checkbox" value="LUK"> LUK</label>
              <label><input type="checkbox" value="Frasle"> Frasle</label>
              <label><input type="checkbox" value="H-TECH"> H-TECH</label>
              <label><input type="checkbox" value="Fleetguard"> Fleetguard</label>
              <label><input type="checkbox" value="Exedy"> Exedy</label>
            </div>
          </div>

          <!-- Categoría del vehículo -->
          <div class="filtros-section">
            <button class="section-toggle" aria-expanded="true">
              <span>Categoría del vehículo</span><span class="arrow">▾</span>
            </button>
            <div class="section-content">
              <label><input type="checkbox" value="Camión"> Camión</label>
              <label><input type="checkbox" value="Bus"> Bus</label>
              <label><input type="checkbox" value="3/4"> 3/4</label>
              <label><input type="checkbox" value="Camioneta"> Camioneta</label>
              <label><input type="checkbox" value="Ramplas"> Ramplas</label>
            </div>
          </div>

          <!-- Marca del vehículo -->
          <div class="filtros-section">
            <button class="section-toggle" aria-expanded="false">
              <span>Marca del vehículo</span><span class="arrow">▾</span>
            </button>
            <div class="section-content filtros-scroll">
              <label><input type="checkbox" value="Scania"> Scania</label>
              <label><input type="checkbox" value="Volvo"> Volvo</label>
              <label><input type="checkbox" value="Ford"> Ford</label>
              <label><input type="checkbox" value="Hyundai"> Hyundai</label>
            </div>
          </div>

          <!-- Año -->
          <div class="filtros-section">
            <button class="section-toggle" aria-expanded="false">
              <span>Año del vehículo</span><span class="arrow">▾</span>
            </button>
            <div class="section-content">
              <select>
                <option>Seleccionar año</option>
                <option>2025</option>
                <option>2024</option>
                <option>2023</option>
                <option>2022</option>
              </select>
            </div>
          </div>

        </div>

        <div class="filtros-footer-container">
          <button class="btn-primary aplicar-filtros">Aplicar filtros</button>
        </div>

      </div>

    </div>
  </div>
  `;

  document.body.insertAdjacentHTML('beforeend', overlayHTML);

  // ELEMENTOS
  const overlay = document.getElementById('overlay-filtros-componentes');
  const panel = overlay.querySelector('.filtros-panel');
  const btnClose = overlay.querySelector('.close-filtros');
  const btnApply = overlay.querySelector('.aplicar-filtros');
  const tagsContainer = overlay.querySelector('.filtros-tags');
  const subCategoriasContainer = overlay.querySelector('#subcategorias-producto');

  const subCategoriasMap = {
    "Embragues": ["Kit de embrague","Volantes","Disco de embrague","Rodamientos","Prensa","Servos","Componentes AMT.V"],
    "Frenos": ["Caliper y Kit","Pastillas de freno","Discos de freno","Tambor de freno","Patines","Balatas","Pulmón de freno","Mazas","Rodamientos","Chicharras"],
    "Suspensión": ["Pulmones de suspensión","Pulmones de levante","Fuelles"],
    "Filtros": ["Filtro de aceite","Filtro de aire","Filtro de cabina","Filtro de combustible","Filtro separador","Filtro hidráulico"],
    "Sistema de aire": ["Válvulas","Secadores","Compresores"],
    "Dirección": ["Barra de dirección","Barra estabilizadora","Barras tensoras","Barras en V","Terminales de dirección","Soportes"]
  };

  // FUNCIONES
  function openOverlay() {
    overlay.style.display = 'flex';
    requestAnimationFrame(() => {
      overlay.classList.add('overlay--visible');
      panel.classList.add('panel--open');
      updateSubCategorias();
    });
  }

  function closeOverlay() {
    overlay.classList.remove('overlay--visible');
    panel.classList.remove('panel--open');
    setTimeout(() => overlay.style.display = 'none', 300);
  }

  function updateSubCategorias() {
    const selectedCategorias = Array
      .from(overlay.querySelectorAll('.section-content input[type="checkbox"]:checked'))
      .map(i => i.value)
      .filter(v => subCategoriasMap[v]);

    subCategoriasContainer.innerHTML = '';

    selectedCategorias.forEach(cat => {
      subCategoriasMap[cat].forEach(sub => {
        const label = document.createElement('label');
        label.innerHTML = `<input type="checkbox" value="${sub}"> ${sub}`;
        subCategoriasContainer.appendChild(label);
      });
    });
  }

  // EVENTOS
  btnFiltrar.addEventListener('click', openOverlay);
  btnClose.addEventListener('click', closeOverlay);
  btnApply.addEventListener('click', closeOverlay);

  overlay.addEventListener('click', e => {
    if (e.target === overlay) closeOverlay();
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeOverlay();
  });

  overlay.addEventListener('click', e => {
    const toggle = e.target.closest('.section-toggle');
    if (!toggle) return;

    const expanded = toggle.getAttribute('aria-expanded') === 'true';
    toggle.setAttribute('aria-expanded', !expanded);
    toggle.nextElementSibling.classList.toggle('collapsed', expanded);
  });

  overlay.addEventListener('change', e => {
    const input = e.target;
    if (input.type !== 'checkbox') return;

    if (input.checked) {
      const tag = document.createElement('div');
      tag.className = 'tag';
      tag.textContent = input.value;

      const closeBtn = document.createElement('button');
      closeBtn.textContent = '✕';

      closeBtn.addEventListener('click', () => {
        input.checked = false;
        tag.remove();
        if (subCategoriasMap[input.value]) updateSubCategorias();
      });

      tag.appendChild(closeBtn);
      tagsContainer.appendChild(tag);

    } else {
      tagsContainer.querySelectorAll('.tag').forEach(tag => {
        if (tag.textContent.includes(input.value)) tag.remove();
      });
    }

    if (subCategoriasMap[input.value]) updateSubCategorias();
  });
}

// ================================
// MÓDULO ESTADO DE CUENTA
// ================================
function initEstadoCuenta() {
  // 🔍 Detectar si estamos en la página correcta
  if (!document.getElementById('tabla-facturas')) return;

  /* ------------------ GENERAR DATOS ------------------ */
  function generarDatosRandom(desde, hasta, cantidad, maxMonto = 100000) {
    const datos = [];
    const inicio = new Date(desde);
    const fin = new Date(hasta);

    for (let i = 0; i < cantidad; i++) {
      const randomTime = inicio.getTime() + Math.random() * (fin.getTime() - inicio.getTime());
      const fecha = new Date(randomTime);
      const fechaStr = fecha.toISOString().split('T')[0];
      const monto = Math.floor(Math.random() * maxMonto) + 10000;

      datos.push({ num: i + 1, fecha: fechaStr, monto: monto });
    }

    return datos.sort((a, b) => new Date(a.fecha) - new Date(b.fecha));
  }

  function llenarTabla(id, datos, extras = true) {
    const tabla = document.getElementById(id);
    if (!tabla) return;

    const tbody = tabla.querySelector('tbody');
    tbody.innerHTML = '';

    datos.forEach(f => {
      const tr = document.createElement('tr');

      let acciones = extras ? `
        <td><button class="action-btn"><img src="../img/ocultar contraseña.svg"></button></td>
        <td><button class="action-btn"><img src="../img/descargarrr.svg"></button></td>
        <td><button class="action-btn"><img src="../img/foto.svg"></button></td>
      ` : `
        <td><button class="action-btn"><img src="../img/ocultar contraseña.svg"></button></td>
      `;

      tr.innerHTML = `
        <td>${String(f.num).padStart(3, '0')}</td>
        <td>${f.fecha}</td>
        <td>$${f.monto.toLocaleString()}</td>
        ${acciones}
      `;

      tbody.appendChild(tr);
    });
  }

  /* ------------------ GRÁFICO ------------------ */
  const graficoCanvas = document.getElementById('grafico-inversion');
  let grafico = null;

  if (graficoCanvas) {
    const ctx = graficoCanvas.getContext('2d');

    grafico = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: ['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'],
        datasets: [{
          label: 'Inversión mensual',
          data: Array(12).fill(0),
          backgroundColor: '#BF1823'
        }]
      },
      options: {
        responsive: true,
        plugins: { legend: { display: false } },
        scales: { y: { beginAtZero: true } }
      }
    });
  }

  function actualizarGrafico(datos, desde, hasta) {
    if (!grafico) return;

    const inicio = new Date(desde);
    const fin = new Date(hasta);
    const meses = Array(12).fill(0);

    datos.forEach(f => {
      const fecha = new Date(f.fecha);
      if (fecha >= inicio && fecha <= fin) {
        meses[fecha.getMonth()] += f.monto;
      }
    });

    grafico.data.datasets[0].data = meses;
    grafico.update();

    const total = meses.reduce((a, b) => a + b, 0);
    const totalInvertido = document.getElementById('total-invertido');
    if (totalInvertido) {
      totalInvertido.innerText = `Total invertido: $${total.toLocaleString()}`;
    }
  }

  /* ------------------ SELECTOR ------------------ */
  const repuestos = [
    { nombre: 'Repuesto 1', imagen: '../img/repuesto1.jpg', logo: '../img/logo1.png' },
    { nombre: 'Repuesto 2', imagen: '../img/repuesto2.jpg', logo: '../img/logo2.png' },
    { nombre: 'Repuesto 3', imagen: '../img/repuesto3.jpg', logo: '../img/logo3.png' }
  ];

  const vehiculos = [
    { nombre: 'Vehículo A', imagen: '../img/vehiculoA.jpg', logo: '../img/logoV1.png', patente: 'AB-1234' },
    { nombre: 'Vehículo B', imagen: '../img/vehiculoB.jpg', logo: '../img/logoV2.png', patente: 'CD-5678' },
    { nombre: 'Vehículo C', imagen: '../img/vehiculoC.jpg', logo: '../img/logoV3.png', patente: 'EF-9012' }
  ];

  function renderCards(tipo) {
    const cont = document.getElementById('cards-container');
    if (!cont) return;

    cont.innerHTML = '';

    const lista = tipo === 'repuestos' ? repuestos : vehiculos;

    lista.forEach(item => {
      const div = document.createElement('div');
      div.className = 'product-card';
      div.innerHTML = `
        <img src="${item.imagen}" class="main">
        <img src="${item.logo}" class="logo">
        ${tipo === 'vehiculos' ? `<div class="patente">${item.patente}</div>` : ``}
      `;
      cont.appendChild(div);
    });
  }

  /* ------------------ EVENTOS ------------------ */
  const tabs = document.querySelectorAll('.selector-tab');
  if (tabs.length > 0) {
    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        tabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        renderCards(tab.dataset.tab);
      });
    });
  }

  /* ------------------ INICIALIZAR ------------------ */
  function generarFacturas() {
    const facturaDesde = document.getElementById('factura-desde');
    const facturaHasta = document.getElementById('factura-hasta');
    
    if (facturaDesde && facturaHasta) {
      llenarTabla(
        'tabla-facturas',
        generarDatosRandom(
          facturaDesde.value,
          facturaHasta.value,
          50
        )
      );
    }
  }

  function generarPendientes() {
    llenarTabla(
      'tabla-pendientes',
      generarDatosRandom('2025-01-01', '2025-12-24', 20),
      false
    );
  }

  function generarResumen() {
    const resumenDesde = document.getElementById('resumen-desde');
    const resumenHasta = document.getElementById('resumen-hasta');
    
    if (resumenDesde && resumenHasta) {
      actualizarGrafico(
        generarDatosRandom(
          resumenDesde.value,
          resumenHasta.value,
          50
        ),
        resumenDesde.value,
        resumenHasta.value
      );
    }
  }

  // Ejecutar solo si los elementos existen
  if (document.getElementById('cards-container')) renderCards('repuestos');
  if (document.getElementById('tabla-facturas')) generarFacturas();
  if (document.getElementById('tabla-pendientes')) generarPendientes();
  if (document.getElementById('grafico-inversion')) generarResumen();

  // Eventos seguros
  const facturaDesde = document.getElementById('factura-desde');
  const facturaHasta = document.getElementById('factura-hasta');
  const resumenDesde = document.getElementById('resumen-desde');
  const resumenHasta = document.getElementById('resumen-hasta');

  facturaDesde?.addEventListener('change', generarFacturas);
  facturaHasta?.addEventListener('change', generarFacturas);
  resumenDesde?.addEventListener('change', generarResumen);
  resumenHasta?.addEventListener('change', generarResumen);
}

// ================================
// MÓDULO MIS COMPRAS
// ================================
function initMisCompras() {
  // Verificar si estamos en "mis compras"
  if (!document.getElementById("purchase-list")) return;

  /* ============================================================
     FUNCIÓN PARA IGUALAR ANCHO ENTRE BOTONES
  ============================================================ */
  function igualarAnchoBotones() {
    document.querySelectorAll('.purchase-card').forEach(card => {
      const btnSec = card.querySelector('.purchase-actions .btn-secondary');
      const btnPrim = card.querySelector('.purchase-actions .btn-primary');
      if (!btnSec || !btnPrim) return;

      // Reset previo
      btnPrim.style.width = '';
      btnPrim.style.minWidth = '';

      const rect = btnSec.getBoundingClientRect();
      btnPrim.style.width = Math.ceil(rect.width) + 'px';
    });
  }

  const compras = [
    { fecha: "2025-10-07", items: [
      { factura: "12345678910", estado: "en preparación", estadoSecundario: "Por enviar", imagen: "../img/producto.png" },
      { factura: "12345678910", estado: "entregado", fechaEntrega: "2025-04-19", estadoSecundario: "Despacho finalizado", imagen: "../img/producto.png" }
    ]},
    { fecha: "2025-10-04", items: [
      { factura: "98765432100", estado: "en preparación", estadoSecundario: "Por enviar", imagen: "../img/producto.png" },
      { factura: "98765432101", estado: "en tránsito", estadoSecundario: "Ver seguimiento", imagen: "../img/producto.png" }
    ]},
    { fecha: "2025-09-29", items: [
      { factura: "54637281900", estado: "entregado", fechaEntrega: "2025-09-30", estadoSecundario: "Despacho finalizado", imagen: "../img/producto.png" }
    ]},
    { fecha: "2025-09-20", items: [
      { factura: "222333444", estado: "en tránsito", estadoSecundario: "Ver seguimiento", imagen: "../img/producto.png" }
    ]},
    { fecha: "2025-09-10", items: [
      { factura: "111222333", estado: "entregado", fechaEntrega: "2025-09-12", estadoSecundario: "Despacho finalizado", imagen: "../img/producto.png" }
    ]}
  ];

  let mostrarHasta = 4;

  function formatearFecha(fechaStr) {
    const meses = ["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];
    const f = new Date(fechaStr);
    return `${f.getDate()} de ${meses[f.getMonth()]} ${f.getFullYear()}`;
  }

  /* ============================================================
     RENDERIZAR TARJETAS
  ============================================================ */
  function renderCompras() {
    const cont = document.getElementById("purchase-list");
    if (!cont) return;

    cont.innerHTML = "";

    const comprasOrdenadas = compras.slice().sort((a, b) => new Date(b.fecha) - new Date(a.fecha));
    const visibles = comprasOrdenadas.slice(0, mostrarHasta);

    visibles.forEach(compra => {

      const fechaDiv = document.createElement("div");
      fechaDiv.className = "purchase-date";
      fechaDiv.textContent = formatearFecha(compra.fecha);
      cont.appendChild(fechaDiv);

      compra.items.forEach(item => {
        const card = document.createElement("div");
        card.className = "purchase-card";

        const info = document.createElement("div");
        info.className = "purchase-info";

        const img = document.createElement("img");
        img.className = "purchase-img";
        img.src = item.imagen || "https://via.placeholder.com/90";

        const texto = document.createElement("div");
        texto.className = "purchase-text";

        const h4 = document.createElement("h4");
        h4.textContent = "N° de factura: " + item.factura;

        const pStatus = document.createElement("p");
        pStatus.className = "purchase-status";

        const estadoSpan = document.createElement("span");
        estadoSpan.className = "status-badge";

        if (item.estado === "entregado" && item.fechaEntrega) {
          estadoSpan.textContent = `Entregado el ${formatearFecha(item.fechaEntrega)}`;
        } else {
          estadoSpan.textContent = item.estado.charAt(0).toUpperCase() + item.estado.slice(1);
        }

        const secund = document.createElement("span");
        secund.textContent = " — " + (item.estadoSecundario || "");

        pStatus.appendChild(estadoSpan);
        pStatus.appendChild(secund);

        texto.appendChild(h4);
        texto.appendChild(pStatus);

        info.appendChild(img);
        info.appendChild(texto);

        const actions = document.createElement("div");
        actions.className = "purchase-actions";

        const btnFactura = document.createElement("button");
        btnFactura.className = "btn-primary";
        btnFactura.textContent = "Revisar factura";
        btnFactura.addEventListener("click", () => {
          alert("Abrir detalle de factura: " + item.factura);
        });

        const btnSec = document.createElement("button");
        btnSec.className = "btn-secondary";
        btnSec.textContent = item.estado === "entregado" ? "Despachar de nuevo" : "Seguimiento del envío";
        btnSec.addEventListener("click", () => {
          alert("Acción: " + btnSec.textContent + " (factura " + item.factura + ")");
        });

        actions.appendChild(btnFactura);
        actions.appendChild(btnSec);

        card.appendChild(info);
        card.appendChild(actions);

        cont.appendChild(card);
      });
    });

    const btn = document.getElementById("btnVerMas");
    const msg = document.getElementById("noMoreMsg");

    if (btn) {
      if (mostrarHasta >= comprasOrdenadas.length) {
        btn.style.display = "none";
        if (msg) msg.style.display = "block";
      } else {
        btn.style.display = "inline-flex";
        if (msg) msg.style.display = "none";
      }
    }

    // 👌 MUY IMPORTANTE: volver a igualar después de renderizar
    igualarAnchoBotones();
  }

  /* ============================================================
     BOTÓN "VER MÁS"
  ============================================================ */
  const btnVerMas = document.getElementById("btnVerMas");
  if (btnVerMas) {
    btnVerMas.addEventListener("click", () => {
      mostrarHasta += 2;
      renderCompras();

      // esperar a que el DOM termine y volver a medir
      setTimeout(igualarAnchoBotones, 20);
    });
  }

  /* ============================================================
     INICIO
  ============================================================ */
  renderCompras();

  // Igualar al cargar la página
  window.addEventListener('load', igualarAnchoBotones);

  // Igualar al cambiar tamaño de ventana
  window.addEventListener('resize', () => {
    clearTimeout(window._matchBtnsTimeout);
    window._matchBtnsTimeout = setTimeout(igualarAnchoBotones, 120);
  });
}

// ================================
// MÓDULO FILTROS VEHÍCULOS
// ================================
function initFiltrosVehiculos() {
  // si este botón NO existe, este script NO corre
  if (!document.getElementById('btn-filtrar-vehiculos')) return;

  // si el overlay NO existe aún, lo creamos
  if (!document.getElementById('overlay-filtros-vehiculos')) {

    const overlayHTML = `
      <div id="overlay-filtros-vehiculos" class="overlay" aria-hidden="true">
        <div class="filtros-panel" role="dialog" aria-modal="true" aria-label="Filtrar vehículos">

          <div class="filtros-header">
            <h2>Filtrar vehículos</h2>
            <button class="close-filtros" aria-label="Cerrar filtros">✕</button>
          </div>

          <div class="filtros-content">
            <div class="filtros-tags"></div>

            <!-- CATEGORÍA -->
            <div class="filtros-section">
              <button class="section-toggle" aria-expanded="true">
                <span>Categoría del vehículo</span>
                <span class="arrow">▾</span>
              </button>
              <div class="section-content">
                <label><input type="checkbox" value="Camión"> Camión</label>
                <label><input type="checkbox" value="Bus"> Bus</label>
                <label><input type="checkbox" value="3/4"> 3/4</label>
                <label><input type="checkbox" value="Camioneta"> Camioneta</label>
                <label><input type="checkbox" value="Ramplas"> Ramplas</label>
              </div>
            </div>

            <!-- MARCA -->
            <div class="filtros-section">
              <button class="section-toggle" aria-expanded="true">
                <span>Marca del vehículo</span>
                <span class="arrow">▾</span>
              </button>
              <div class="section-content filtros-scroll">
                ${["Citroen","Fiat","Ford","Foton","Fuso","Hino","Hyundai","Isuzu","Scania","Volvo"]
                  .map(m => `<label><input type="checkbox" value="${m}"> ${m}</label>`).join("")}
              </div>
            </div>

            <!-- AÑO -->
            <div class="filtros-section">
              <button class="section-toggle" aria-expanded="true">
                <span>Año del vehículo</span>
                <span class="arrow">▾</span>
              </button>
              <div class="section-content">
                <select>
                  <option>Seleccionar año</option>
                  <option>2025</option>
                  <option>2024</option>
                  <option>2023</option>
                  <option>2022</option>
                </select>
              </div>
            </div>
          </div>

          <button class="btn-primary aplicar-filtros">Aplicar filtros</button>
        </div>
      </div>
    `;

    document.body.insertAdjacentHTML('beforeend', overlayHTML);
  }

  // referencias
  const overlay = document.getElementById('overlay-filtros-vehiculos');
  const panel = overlay.querySelector('.filtros-panel');
  const btnClose = overlay.querySelector('.close-filtros');
  const btnApply = overlay.querySelector('.aplicar-filtros');
  const tagsContainer = overlay.querySelector('.filtros-tags');

  // este botón es el único que abre este overlay
  const btnFiltrar = document.getElementById('btn-filtrar-vehiculos');

  function openOverlay() {
    overlay.style.display = 'flex';
    requestAnimationFrame(() => {
      overlay.classList.add('overlay--visible');
      panel.classList.add('panel--open');
    });
  }

  function closeOverlay() {
    overlay.classList.remove('overlay--visible');
    panel.classList.remove('panel--open');
    setTimeout(() => (overlay.style.display = 'none'), 300);
  }

  btnFiltrar.addEventListener('click', openOverlay);
  btnClose.addEventListener('click', closeOverlay);

  overlay.addEventListener('click', e => {
    if (e.target === overlay) closeOverlay();
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeOverlay();
  });

  // toggles
  overlay.addEventListener('click', e => {
    const toggle = e.target.closest('.section-toggle');
    if (!toggle) return;
    const isOpen = toggle.getAttribute('aria-expanded') === 'true';
    toggle.setAttribute('aria-expanded', !isOpen);
    toggle.nextElementSibling.classList.toggle('collapsed', isOpen);
  });

  // tags dinámicos
  overlay.addEventListener('change', e => {
    const input = e.target;
    if (input.type !== 'checkbox') return;

    if (input.checked) {
      const tag = document.createElement('div');
      tag.className = 'tag';
      tag.textContent = input.value;

      const closeBtn = document.createElement('button');
      closeBtn.textContent = '✕';
      closeBtn.addEventListener('click', () => {
        input.checked = false;
        tag.remove();
      });

      tag.appendChild(closeBtn);
      tagsContainer.appendChild(tag);

    } else {
      tagsContainer.querySelectorAll('.tag').forEach(tag => {
        if (tag.textContent.includes(input.value)) tag.remove();
      });
    }
  });

  btnApply.addEventListener('click', closeOverlay);
}

(function() {
// === ELEMENTOS ===
const overlayNuevaFlota = document.getElementById('overlay-nueva-flota');
const btnCerrarOverlay = overlayNuevaFlota?.querySelector('#btnCerrar');
const dropzone = overlayNuevaFlota?.querySelector('#dropzone');
const fileInput = overlayNuevaFlota?.querySelector('#fileInput');
const fileNameDisplay = overlayNuevaFlota?.querySelector('#fileName');
const btnDescargarPlantilla = overlayNuevaFlota?.querySelector('.modal-flota-body .btn-primary');

// Botones que pueden abrir el modal (index o editar flota)
const btnsAbrirModal = document.querySelectorAll('#btn-nueva-flota, #btn-agregar-vehiculo-flota');

// === FUNCIONES OVERLAY ===
const abrirOverlay = () => {
if (!overlayNuevaFlota) return;
overlayNuevaFlota.style.display = 'flex';
overlayNuevaFlota.setAttribute('aria-hidden', 'false');
};

const cerrarOverlay = () => {
if (!overlayNuevaFlota) return;
overlayNuevaFlota.style.display = 'none';
overlayNuevaFlota.setAttribute('aria-hidden', 'true');
if (fileInput) fileInput.value = '';
if (fileNameDisplay) fileNameDisplay.textContent = '';
dropzone?.classList.remove('active');
};

// === EVENTOS BOTONES ===
btnsAbrirModal.forEach(btn => {
btn?.addEventListener('click', abrirOverlay);
});
btnCerrarOverlay?.addEventListener('click', cerrarOverlay);

// Cerrar al click fuera del modal
overlayNuevaFlota?.addEventListener('click', (e) => {
if (e.target === overlayNuevaFlota) cerrarOverlay();
});

// Cerrar con Escape
document.addEventListener('keydown', (e) => {
if (e.key === 'Escape') cerrarOverlay();
});

// === FUNCIONES DROPZONE ===
if (dropzone && fileInput && fileNameDisplay) {
const validarArchivo = (file) => file.name.split('.').pop().toLowerCase() === 'xlsx';


const mostrarArchivo = (file) => {
  if (validarArchivo(file)) {
    const dt = new DataTransfer();
    dt.items.add(file);
    fileInput.files = dt.files;
    fileNameDisplay.textContent = file.name;
  } else {
    alert('Solo se permiten archivos .xlsx');
    fileInput.value = '';
    fileNameDisplay.textContent = '';
  }
};

dropzone.addEventListener('click', () => fileInput.click());
fileInput.addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (file) mostrarArchivo(file);
});

dropzone.addEventListener('dragover', (e) => {
  e.preventDefault();
  dropzone.classList.add('active');
});
dropzone.addEventListener('dragleave', () => {
  dropzone.classList.remove('active');
});
dropzone.addEventListener('drop', (e) => {
  e.preventDefault();
  dropzone.classList.remove('active');
  const file = e.dataTransfer.files[0];
  if (file) mostrarArchivo(file);
});


}

// === DESCARGAR PLANTILLA ===
btnDescargarPlantilla?.addEventListener('click', () => {
const link = document.createElement('a');
link.href = '../img/plantilla_flota.xlsx';
link.download = 'plantilla_flota.xlsx';
document.body.appendChild(link);
link.click();
document.body.removeChild(link);
});

})();



// ================================
//  LOGIN — SOLO SE EJECUTA SI EXISTE EL FORM
// ================================
document.addEventListener("DOMContentLoaded", () => {

  // ================================
  // MÓDULO GESTIÓN VEHÍCULOS + TOTALES DINÁMICOS
  // ================================

// ============================================================
// WRAPPER SEGURO — Solo ejecuta initGestionVehiculos()
// en las páginas correctas (Nueva flota)
// ============================================================

function initGestionVehiculosWrapper() {
    const path = window.location.pathname.toLowerCase();

    const esNuevaFlota =
        path.includes("nueva flota.html") ||
        path.includes("nueva%20flota.html") ||
        document.querySelector(".flotas-container");

    // Si NO estamos en nueva flota → NO se ejecuta
    if (!esNuevaFlota) {
        console.log("initGestionVehiculos: NO se ejecuta en esta página");
        return;
    }

    console.log("initGestionVehiculos: ejecutando módulo completo...");
    initGestionVehiculos(); // tu función gigante
}


  function initGestionVehiculos() {
    const VEHICULOS = {
      camion: { marcas: { Volvo: ["FH", "FM", "FMX", "FMX MAX" , "FE" , "FL" , "VM" ,"VMX" , "VMX Max" , "FHE (eléctrico)" , "FME (eléctrico)", "FMXE (eléctrico)" , "FMX Electric"], Scania: ["P", "G", "R", "S", "XT", "V8", "Super"], Mercedes: ["Accelo 1116", "Atego", "Axor", "Actros", "Zetros", "Unimog"], MAN: ["TGX", "TGS", "TGM", "TGL"], Iveco: ["S-Way 480", "S-Way 570", "S-Way GNL 460", "Tector 24-300", "Tector 26-300", "Tector 17-280", "Tector 17-300", "Trakker 6x4", "Trakker 8x4"], DAF: ["XF 480","XF 530","CF 430","CF 480 FAT 6x4","CF FAD 8x4","LF 260"], Freightliner: ["Cascadia","SD 114","Coronado","M2 106","CL 120","Argosy"], International: [ "ProStar", "WorkStar", "TranStar", "HV613", "HV607", "RH", "LT", "DuraStar"], Volkswagen: [ "Constellation 14.190", "Constellation 17.230", "Constellation 17.280", "Constellation 19.360", "Constellation 25.360", "Constellation 26.420", "Constellation 24.280", "Constellation 24.330", "Constellation 33.460", "Constellation 25.460", "Constellation 26.280", "Constellation 31.280", "Constellation 31.330", "Constellation 32.360", "Constellation 32.360 8x4", "Delivery 6.160", "Delivery 9.170", "Delivery 11.180", "Delivery 13.180"], Kenworth: [ "T680", "T880", "T800", "T660", "T460", "T600", "W900, C500 (Faena)"], Sitrak: [ "C9H 6x2", "G7 Tracto 4x2", "G7 Tracto 6x2", "G7 Tracto 6x4", "G7 Faena 6x4", "G7 Faena 8x4", "HOWO TX 4x2", "HOWO TX 6x4", "TXEV eléctrico"], Mack: ["Anthem", "Granite", "TerraPro", "Pinnacle"], Renault: ["Renault K", "Renault C", "Renault D", "Renault T", "Renault Master"]  } },
      bus: { marcas: { Mercedes: ["Sprinter","Vito","LO 916", "OF 1621", "OF 1721", "O 500 U", "O 500 UA", "O 500 R 1830", "O 500 RS", "O 500 RSD"], Volvo: ["B6F", "B6FA", "B6M", "B6", "B6BLE", "B6LE", "B7R", "B7RLE", "B7L", "B7LA", "B8R", "B8RLE", "B8L", "B5LH", "B5RH", "B9R", "B9RLE", "B9S", "B9TL", "B10M", "B10B", "B10BLE", "B10L", "B10TL", "B11R", "B12B", "B12M", "B12BLE", "B13R", "BXXR", "BZL", "BZR"], Scania: ["K 280 UB", "K 310 UB", "K 320 UB", "K 280 EB", "K 310 IB", "K 360 IB", "K 410 IB", "K 410 EB", "K 450 IB", "K 500 IB", "K CB", "N 230UB", "N 270UB", "N 280UB", "N 310UA", "N 230UD", "N 250UD", "N 260UD", "N 270UD", "N 280UD", "N 320UD", "F 310HB", "L IB", "K 280UB 6x2*4"], Yutong: ["E10", "E12", "E9", "E11 PRO", "E18", "T13E", "TCe12 / ICe12", "U11DD", "U12", "U13", "U15", "U18", "IC12E", "ZK6128","ZK6118", "V7", "City Master"], KingLong: ["XMQ6112 AY", "XMQ6127", "XMQ6130Y (KING 15)", "XMQ6130EYWE5 (KING 15 EV)", "XMQ6106G (KL 11)", "XMQ6127G (KL 12)", "XMQ6706DY (KING 7)", "XMQ6901Y", "XMQ6126", "XMQ6800", "XMQ6552", "XMQ6127JGWE", "K06 EV", "City Bus EV"], Foton: ["Auman", "BJ6129", "BJ6946", "H7", "U12 SC", "BJ6129EVCA"], Volkswagen: ["8.180", "9.160 OD", "9.180 S", "10.160 OD", "11.180 R", "11.180 S", "15.210 R", "15.210 S", "17.230 S", "17.260 S", "18.320 SH", "18.320 SL"], Hyundai: ["Universe", "Elec City", "Blue City", "Green City", "Aero", "Aero Town", "Super Aero City", "Space", "County", "County Electric", "Solati H350"], Peugeot: ["Traveler","Partner Expert", "Boxer","e-Boxer (Eléctrico)"], MAN: ["TGE"] } },
      camioneta: { marcas: { Toyota: ["Hilux", "Hilux Champ", "Fortuner", "4Runner", "Land Cruiser Prado"], Ford: ["Ranger", "Ranger Raptor", "Maverick", "F-150", "F-150 Raptor", "Lobo"], Chevrolet: ["Colorado", "S10", "Trailblazer", "Silverado", "Cheyenne"], Nissan: ["Frontier", "Navara", "NP300", "Titan", "X-Trail"], Mitsubishi: ["L200", "Triton", "Montero Sport", "Outlander", "Pajero"], Isuzu: ["D-Max", "D-Max V-Cross", "MU-X", "Elf Pickup", "D-Max Space Cab"], Ssangyong: ["Korando", "Rexton", "Tivoli", "Musso", "Actyon"], Kia: ["Sportage", "Sorento", "Carnival", "Seltos", "Telluride", "Mohave", "Stonic", "Sonet"], Peugeot: ["Landtrek"], Maxus: ["T90", "T70", "D90", "Euniq 5", "G10", "G50","E-uniq 6"], Foton: ["Tunland", "Tunland G7", "Tunland E+", "Terracota"], Fiat: ["Fiorino, Doblò, Ducato, Fullback, Toro"], Chevrolet: ["Colorado", "Silverado", "Montana"] } }, 
      "3/4": { marcas: { Chevrolet: ["NKR 512", "NKR 612", "NPR 715", "NPR 816", "NQR 919", "FTR 1524", "FRR 1119"], Isuzu: ["NLR", "NQR", "NPR", "NRR", "QLR", "QMR", "Traviz", "FRR", "FTR", "FVZ"], Fuso: ["Canter 611", "Canter 613", "Canter 615 4x4", "Canter 715 DC", "Canter 815", "Fuso 1017"], Hyundai: ["Porter", "XCIENT GT Tracto", "XCIENT GT Faena", "Mighty EX6", "Mighty EX8", "HD60", "h100"], Hino: ["XZU 5.9", "XZU 6.5", "XZU 616", "XZU 617", "XZU 716", "XZU 816", "XZU 817", "XZU 917", "FC 1118", "FD 1121", "FG 1728", "GH 1826", "GH 1835"], Ford: ["Cargo 916", "Cargo 1119", "Cargo 1729", "Cargo 1731", "Cargo 2429", "F-4000"], Agrale: ["A8700", "A10000", "A10000 4x4", "A15000", "A18000"]} },
      rampla: { marcas: { Schmitz: ["S.KO 24","S.CS 24","Mega Liner","S.KI"], Krone: ["Cool Liner","SD","Profi Liner"], Randon: ["SR PT CS 0330", "SPP-14-SD", "SR-FE CG 0226","SR CS"], Schwarzmüller: ["Road Trailer","Max Trailer"], Utility: ["3000R", "4000DX", "VS2RA"], GreatDane: ["Champion CS1", "Defender Dry Van", "Infinity Dry Van", "Everest Reefer", "Freedom XP Flatbed", "Freedom SE Flatbed", "Freedom LT Flatbed"], Facchini: ["Volcadora", "Granelero LS", "Carga Seca", "Basculante Europa", "Sider"], Machile: ["Tolva", "Plano", "Cama Baja", "Total Sider", "Sider", "Estanque", "Porta Neumáticos"], Goren: ["R2M 18", "2 Ejes", "3 Ejes", "Cuello Cisne 3 Ejes", "Cama Baja 18 T"], Tremac: ["SR Plano 2+1", "RTP-8,5-2-R", "RTP-9-2-R", "SRTP-E-137/224-3-R", "Cargo Fast 50T", "Cama Baja", "Half-Round 20 m³", "Terminator SR 20 m³", "SR Multipropósito", "Semirremolque Bimodal", "Remolque Forestal"], Freuhauf: ["T34CGN1NLA", "FST SAF", "TX34", "TF34", "ED32", "ONCR39 "] } }
    };

    const flotasContainer = document.querySelector(".flotas-container");
    if (!flotasContainer) return;

    const totalVehiculosEl = document.getElementById("total-vehiculos");
    const totalModelosEl = document.getElementById("total-modelos");
    let currentPageIndex = 0;
    let vehiculosRegistrados = [];
    const listadoEstado = new WeakMap();

    function actualizarTotales() {
      totalVehiculosEl.textContent = `Total de vehículos: ${vehiculosRegistrados.length}`;
      const modelosSet = new Set(vehiculosRegistrados.map(v => `${v.tipo}|${v.marca}|${v.modelo}`));
      totalModelosEl.textContent = `Total de modelos: ${modelosSet.size}`;
    }

    // MOTOR AHORA OPCIONAL
    function listadoCompleto(listado) {
      const tipo = listado.querySelector(".tipo-vehiculo").value;
      const marca = listado.querySelector(".marca").value;
      const modelo = listado.querySelector(".modelo").value;
      const anio = listado.querySelector(".anio").value; // nuevo
      const patente = listado.querySelector(".patente").value;
      return tipo && marca && modelo && patente;
    }

    function actualizarEstadoVisual(listado) {
      let estadoEl = listado.querySelector(".estado-listado");
      if (!estadoEl) {
        estadoEl = document.createElement("span");
        estadoEl.className = "estado-listado";
        estadoEl.style.marginLeft = "8px";
        estadoEl.style.float = "right";
        listado.appendChild(estadoEl);
      }
      if (listadoCompleto(listado)) {
        estadoEl.textContent = "Listo";
        estadoEl.style.color = "green";
      } else {
        estadoEl.textContent = "Incompleto";
        estadoEl.style.color = "orange";
      }
    }

    function obtenerDatosListado(listado) {
      return {
        tipo: listado.querySelector(".tipo-vehiculo").value,
        marca: listado.querySelector(".marca").value,
        modelo: listado.querySelector(".modelo").value,
        anio: listado.querySelector(".anio").value, 
        motor: listado.querySelector(".motor").value,
        patente: listado.querySelector(".patente").value
      };
    }

    function registrarVehiculo(listado) {
      const estado = listadoEstado.get(listado) || { registrado: false, datos: null };

      if (listadoCompleto(listado)) {
        const datos = obtenerDatosListado(listado);
        if (!estado.registrado) {
          vehiculosRegistrados.push(datos);
          listadoEstado.set(listado, { registrado: true, datos });
        } else {
          const index = vehiculosRegistrados.findIndex(v => v === estado.datos);
          if (index > -1) vehiculosRegistrados[index] = datos;
          listadoEstado.set(listado, { registrado: true, datos });
        }
      } else {
        if (estado.registrado) {
          vehiculosRegistrados = vehiculosRegistrados.filter(v => v !== estado.datos);
          listadoEstado.set(listado, { registrado: false, datos: null });
        }
      }

      actualizarEstadoVisual(listado);
      actualizarTotales();
    }

    function actualizarEstadoBoton() {
      const btnCrearFlota = document.getElementById("crear-flota");
      const listados = flotasContainer.querySelectorAll(".listado");
      const algunListadoCompleto = Array.from(listados).some(listadoCompleto);
      if(btnCrearFlota) {
        btnCrearFlota.disabled = !algunListadoCompleto;
        btnCrearFlota.style.opacity = algunListadoCompleto ? "1" : "0.5";
      }
    }

    function initListado(listado) {
      const tipo = listado.querySelector(".tipo-vehiculo");
      const marca = listado.querySelector(".marca");
      const modelo = listado.querySelector(".modelo");
      const anio = listado.querySelector(".anio");
      const motor = listado.querySelector(".motor");
      const patente = listado.querySelector(".patente");

      function resetMarca() { marca.innerHTML = '<option value="">Seleccionar marca</option>'; marca.disabled = true; resetModelo(); }
      function resetModelo() { modelo.innerHTML = '<option value="">Seleccionar modelo</option>'; modelo.disabled = true; }

      tipo.addEventListener("change", () => {
        const t = tipo.value;
        resetMarca();
        if (!t || !VEHICULOS[t]) return;
        marca.disabled = false;
        Object.keys(VEHICULOS[t].marcas).forEach(mk => {
          const option = document.createElement("option");
          option.value = mk;
          option.textContent = mk;
          marca.appendChild(option);
        });
        registrarVehiculo(listado);
        actualizarEstadoBoton();
      });

      marca.addEventListener("change", () => {
        const t = tipo.value;
        const m = marca.value;
        resetModelo();
        if (!m || !VEHICULOS[t].marcas[m]) return;
        modelo.disabled = false;
        VEHICULOS[t].marcas[m].forEach(md => {
          const option = document.createElement("option");
          option.value = md;
          option.textContent = md;
          modelo.appendChild(option);
        });
        registrarVehiculo(listado);
        actualizarEstadoBoton();
      });

      [tipo, marca, modelo, anio, motor, patente].forEach(el => {
  el.addEventListener("blur", () => { registrarVehiculo(listado); actualizarEstadoBoton(); });
  el.addEventListener("input", () => { registrarVehiculo(listado); actualizarEstadoBoton(); });
});


      actualizarEstadoVisual(listado);
    }

    function initAllListados(page) {
      page.querySelectorAll(".listado").forEach(initListado);
    }

    function showPage(index) {
      const pages = flotasContainer.querySelectorAll(".pagina-container");
      if (index < 0) index = 0;
      if (index >= pages.length) index = pages.length - 1;
      pages.forEach((p, i) => p.style.display = i === index ? "block" : "none");
      currentPageIndex = index;
      updatePageInfo();
    }

    function updatePageInfo() {
      const pages = flotasContainer.querySelectorAll(".pagina-container");
      pages.forEach(p => {
        const info = p.querySelector(".page-info");
        if (info) info.textContent = `Página ${currentPageIndex + 1} de ${pages.length}`;
      });
    }

    flotasContainer.addEventListener("click", e => {
      if (e.target.closest(".btn-text-page")) {
        const pages = flotasContainer.querySelectorAll(".pagina-container");
        const lastPage = pages[pages.length - 1];
        const newPage = lastPage.cloneNode(true);

        newPage.querySelectorAll("select").forEach(s => s.selectedIndex = 0);
        newPage.querySelectorAll(".marca, .modelo").forEach(s => s.disabled = true);
        newPage.querySelectorAll("input").forEach(i => i.value = "");

        flotasContainer.appendChild(newPage);
        initAllListados(newPage);
        showPage(pages.length);
        actualizarEstadoBoton();
      }
    });

    flotasContainer.addEventListener("click", e => {
      if (e.target.closest(".prev")) showPage(currentPageIndex - 1);
      if (e.target.closest(".next")) showPage(currentPageIndex + 1);
    });

    const firstPage = flotasContainer.querySelector(".pagina-container");
    if (firstPage) {
      initAllListados(firstPage);
      showPage(0);
      actualizarEstadoBoton();
    }

    const observer = new MutationObserver(mutations => {
      mutations.forEach(m => {
        m.addedNodes.forEach(n => {
          if (n.nodeType === 1 && n.classList.contains("pagina-container")) {
            initAllListados(n);
          }
        });
      });
    });
    observer.observe(flotasContainer, { childList: true });
  }

  initGestionVehiculos();

  // ================================
  // MODAL "Nombra tu flota"
  // ================================
  const flotaModal = document.getElementById("flota-modal");
  const flotaClose = document.getElementById("flota-close");
  const btnCrearFlota = document.getElementById("crear-flota");

  if (flotaModal && flotaClose && btnCrearFlota) {
    btnCrearFlota.addEventListener("click", (e) => {
      e.preventDefault();
      flotaModal.style.display = "flex";
    });

    flotaClose.addEventListener("click", () => {
      flotaModal.style.display = "none";
    });

    flotaModal.addEventListener("click", (e) => {
      if (e.target === flotaModal) flotaModal.style.display = "none";
    });
  }

});


document.addEventListener("DOMContentLoaded", () => {

  const btnAgregarVehiculo = document.getElementById("btn-agregar-vehiculo");
  const modalVehiculo = document.querySelector(".modal-right-col-unique");

  if (btnAgregarVehiculo && modalVehiculo) {

    // Ocultar al inicio
    modalVehiculo.style.display = "none";

    const abrirModalVehiculo = () => {
      modalVehiculo.style.display = "flex";
      requestAnimationFrame(() => {
        modalVehiculo.classList.add("overlay-editar-unique--visible");
      });
    };

    const cerrarModalVehiculo = () => {
      modalVehiculo.classList.remove("overlay-editar-unique--visible");
      setTimeout(() => modalVehiculo.style.display = "none", 300);
    };

    btnAgregarVehiculo.addEventListener("click", abrirModalVehiculo);

    // Cerrar con Escape
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") cerrarModalVehiculo();
    });

    // Si tienes un botón de cierre en este modal
    const btnCerrar = modalVehiculo.querySelector(".cerrar-vehiculo-btn");
    if (btnCerrar) btnCerrar.addEventListener("click", cerrarModalVehiculo);

    // Cerrar clic fuera del modal
    modalVehiculo.addEventListener("click", (e) => {
      if (e.target === modalVehiculo) cerrarModalVehiculo();
    });

  }

});



// cliente-nueva-flota.js  -> incluir en nueva flota.html (después de tu script principal)
document.addEventListener('DOMContentLoaded', () => {
  const flotaModal = document.getElementById('flota-modal');
  const btnCrearFlota = document.getElementById('crear-flota');
  const flotaClose = document.getElementById('flota-close');
  const btnGuardar = flotaModal?.querySelector('.btn-primary'); // botón "Guardar" dentro modal
  const inputNombre = flotaModal?.querySelector('.flota-input-text');

  if (!btnCrearFlota || !flotaModal || !flotaClose || !btnGuardar || !inputNombre) return;

  // apertura / cierre (si ya tienes otra lógica, deja esta única)
  flotaModal.style.display = 'none';
  btnCrearFlota.addEventListener('click', (e) => {
    e.preventDefault();
    flotaModal.style.display = 'flex';
  });
  flotaClose.addEventListener('click', () => flotaModal.style.display = 'none');
  flotaModal.addEventListener('click', e => { if (e.target === flotaModal) flotaModal.style.display = 'none'; });

  // Guardar flota -> enviar al servidor
  btnGuardar.addEventListener('click', async () => {
    const nombre = inputNombre.value.trim();
    if (!nombre) { alert('Ingresa un nombre para la flota'); return; }

    // Recolectar listos
    const listados = Array.from(document.querySelectorAll('.listado'));
    const vehiculos = [];
    listados.forEach(l => {
      const tipo = l.querySelector('.tipo-vehiculo')?.value || '';
      const marca = l.querySelector('.marca')?.value || '';
      const modelo = l.querySelector('.modelo')?.value || '';
      const motor = l.querySelector('.motor')?.value || '';
      const patente = l.querySelector('.patente')?.value || '';
      const anio = l.querySelector('.anio')?.value || '';
      // Aquí validas si está "listo": las reglas que usas
      const isListo = tipo && marca && modelo && patente;
      if (isListo) vehiculos.push({ tipo, marca, modelo, motor, patente, anio });
    });

    if (vehiculos.length === 0) {
      alert('Debes completar al menos un vehículo para guardar la flota.');
      return;
    }

    // Mostrar overlay de carga (simple)
    const loadingOverlay = document.createElement('div');
    loadingOverlay.className = 'upload-loading';
    loadingOverlay.innerHTML = `<div class="loader">Guardando flota...</div>`;
    document.body.appendChild(loadingOverlay);

    try {
      // enviar JSON al servidor; el servidor se encargará de crear y guardar el XLS
      const resp = await fetch('/api/upload-flota', {
        method: 'POST',
        body: (() => {
          // usamos FormData para enviar JSON + archivo opcional; servidor usa multer para archivo pero también puede leer JSON
          const fd = new FormData();
          fd.append('nombreFlota', nombre);
          // convertimos vehiculos en CSV para que el servidor lo convierta a XLS;
          // pero mejor: le enviamos como un "file" en formato JSON (mulitpart)
          const blob = new Blob([JSON.stringify({ vehiculos })], { type: 'application/json' });
          fd.append('file', blob, 'flota_payload.json'); // servidor: multer guardará este "file" en datos de flota, no es el xls
          return fd;
        })()
      });

      const body = await resp.json();
      if (!resp.ok) throw new Error(body.error || 'Error subiendo flota');

      // opcional: el servidor podría crear el XLS desde el JSON que recibió; si no, puedes implementarlo:
      // Ahora redirigimos a /mis flotas/index.html para que cargue los datos
      document.body.removeChild(loadingOverlay);
      // cerramos modal
      flotaModal.style.display = 'none';
      inputNombre.value = '';
      // redirigir
      window.location.href = '/mis flotas/index.html';
    } catch (err) {
      console.error(err);
      alert('Error al guardar la flota. Ver consola.');
      document.body.removeChild(loadingOverlay);
    }
  });
});

document.addEventListener("DOMContentLoaded", () => {
  // Selecciona todos los elementos con la clase "vehiculo-fav"
  document.querySelectorAll(".vehiculo-fav").forEach(star => {
    
    // Inicializa el dataset.state al cargar la página
    star.dataset.state = star.classList.contains("active") ? "on" : "off";

    star.addEventListener("click", () => {
      // Alterna la clase 'active' en la etiqueta <svg>
      star.classList.toggle("active");
      
      // Actualiza el dataset.state
      star.dataset.state = star.classList.contains("active") ? "on" : "off";
    });
  });


 document.addEventListener("DOMContentLoaded", () => {

    const vehiculosGrid = document.getElementById("vehiculosGrid");
    if (!vehiculosGrid) return;  // Asegurarse de que el grid existe

    // Delegación de eventos para botones de editar
    vehiculosGrid.addEventListener("click", (e) => {
        const btn = e.target.closest(".btn-editar-vehiculo");
        if (!btn) return;

        const tarjeta = btn.closest(".vehiculo-card");
        if (!tarjeta) return;

        // Obtener el nombre del vehículo (marca y modelo)
        const nombre = tarjeta.querySelector(".vehiculo-nombre")?.textContent || "";
        const [marca, ...restModelo] = nombre.split(" ");
        const modelo = restModelo.join(" ") || "";

        // Obtener tipo y motor desde las tarjetas
        const tipo = tarjeta.querySelector(".vehiculo-tipo")?.textContent || "";
        const motor = tarjeta.querySelector(".vehiculo-motor")?.textContent || "";

        // Construir el objeto con los datos de la tarjeta
        const v = {
            marca: marca || "",
            modelo: modelo || "",
            anio: tarjeta.querySelector(".vehiculo-ano")?.textContent || "",
            patente: tarjeta.querySelector(".vehiculo-patente")?.textContent || "",
            tipo: tipo,   // Usamos el tipo de la tarjeta
            motor: motor  // Usamos el motor de la tarjeta
        };

        // Abrir el modal y pasar los datos al formulario
        abrirModalEditar(v);
    });

    // Función que abre el modal y rellena los datos
    function abrirModalEditar(v) {
        const overlay = document.getElementById("overlay-editar-vehiculo");
        if (!overlay) return;

        overlay.setAttribute("aria-hidden", "false");

        // Rellenar los campos del modal
        document.querySelector(".anio").value           = v.anio  || "";
        document.querySelector(".motor").value          = v.motor || "";
        document.querySelector(".patente").value        = v.patente || "";
        document.querySelector(".tipo-vehiculo").value  = v.tipo || "";

        // Rellenar los selects de marca y modelo
        const marcaSel  = document.querySelector(".marca");
        const modeloSel = document.querySelector(".modelo");

        marcaSel.innerHTML  = `<option>${v.marca}</option>`;
        modeloSel.innerHTML = `<option>${v.modelo}</option>`;

        marcaSel.disabled  = false;
        modeloSel.disabled = false;

        // Rellenar la foto
        const fotoModal = document.querySelector(".modal-vehiculo-foto-unique");
        if (fotoModal) {
            fotoModal.src = rutaModeloEditar(v.tipo, v.marca, v.modelo);
        }
    }

    // Cerrar modal
    const btnCerrar = document.getElementById("cerrar-editar-vehiculo");
    if (btnCerrar) {
        btnCerrar.addEventListener("click", () => {
            const overlay = document.getElementById("overlay-editar-vehiculo");
            if (overlay) overlay.setAttribute("aria-hidden", "true");
        });
    }

});


});


// ================================
// INIT MODAL VEHÍCULO
// ================================
function initEditarVehiculoModal() {

  // FAVORITOS
  const estrellas = document.querySelectorAll('.vehiculo-fav, .modal-vehiculo-fav-unique');

  estrellas.forEach(star => {
    star.addEventListener('click', () => {
      const estado = star.getAttribute('data-state');

      if (estado === 'off') {
        // Rellenar estrella y quitar outline
        star.querySelector('path').setAttribute('fill', '#BF1823');
        star.querySelector('path').setAttribute('stroke', '#BF1823');
        star.setAttribute('data-state', 'on');

        // Cambiar texto si existe
        const contenedor = star.closest('.modal-fav-container');
        if (contenedor) {
          const texto = contenedor.querySelector('.modal-fav-text');
          if (texto) texto.textContent = 'Favoritos';
        }
      } else {
        // Volver a vacío
        star.querySelector('path').setAttribute('fill', 'none');
        star.querySelector('path').setAttribute('stroke', '#AAAAAA');
        star.setAttribute('data-state', 'off');

        // Volver texto
        const contenedor = star.closest('.modal-fav-container');
        if (contenedor) {
          const texto = contenedor.querySelector('.modal-fav-text');
          if (texto) texto.textContent = 'Agregar a favoritos';
        }
      }
    });
  });

  // ================================
  // INPUTS Y SELECTS
  // ================================
  const tipoVehiculo = document.querySelector('.tipo-vehiculo');
  const marca = document.querySelector('.marca');
  const modelo = document.querySelector('.modelo');

  if (!tipoVehiculo || !marca || !modelo) return;

  // Datos de ejemplo (modifica según tu necesidad)
const datosMarcas = {
  camion: [
    "Volvo", "Scania", "Mercedes", "MAN", "Iveco", "DAF", "Freightliner", "International",
    "Volkswagen", "Kenworth", "Sitrak", "Mack", "Renault"
  ],
  // ¡SECCIÓN DE BUSES CORREGIDA!
  bus: [
    "bus-Mercedes", "bus-Volvo", "bus-Scania", "Yutong", "KingLong", "Foton", "bus-Volkswagen", "Hyundai", "Peugeot"
  ],
  camioneta: [
    "Toyota", "Ford", "Chevrolet", "Nissan", "Mitsubishi", "Isuzu", "Ssangyong", "Kia", "Peugeot", "Maxus", "Foton", "Fiat"
  ],
  "3/4": [
    "3/4-Chevrolet", "3/4-Isuzu", "3/4-Fuso", "3/4-Hyundai", "3/4-Hino", "3/4-Ford", "3/4-Agrale", "3/4-Volkswagen"
  ],
  rampla: [
    "Schmitz", "Krone", "Randon", "Schwarzmüller", "Fruehauf", "Utility", "GreatDane", "Facchini", "Machile", "Goren", "Tremac"
  ]
};

const datosModelos = {
  // Camiones (La clave Mercedes aquí SOLO tiene camiones)
  Volvo: ["FH", "FM", "FMX", "FMX MAX", "FE", "FL", "VM", "VMX", "VMX Max", "FHE (eléctrico)", "FME (eléctrico)", "FMXE (eléctrico)", "FMX Electric"],
  Scania: ["P", "G", "R", "S", "XT", "V8", "Super"],
  Mercedes: ["Accelo 1116", "Atego", "Axor", "Actros", "Zetros", "Unimog"], // SOLO CAMIONES
  MAN: ["TGX", "TGS", "TGM", "TGL"],
  Iveco: ["S-Way 480", "S-Way 570", "S-Way GNL 460", "Tector 24-300", "Tector 26-300", "Tector 17-280", "Tector 17-300", "Trakker 6x4", "Trakker 8x4"],
  DAF: ["XF 480", "XF 530", "CF 430", "CF 480 FAT 6x4", "CF FAD 8x4", "LF 260"],
  Freightliner: ["Cascadia", "SD 114", "Coronado", "M2 106", "CL 120", "Argosy"],
  International: ["ProStar", "WorkStar", "TranStar", "HV613", "HV607", "RH", "LT", "DuraStar"],
  // SOLO MODELOS CONSTELLATION QUEDAN AQUÍ
  Volkswagen: ["Constellation 14.190", "Constellation 17.230", "Constellation 17.280", "Constellation 19.360", "Constellation 25.360", "Constellation 26.420", "Constellation 24.280", "Constellation 24.330", "Constellation 33.460", "Constellation 25.460", "Constellation 26.280", "Constellation 31.280", "Constellation 31.330", "Constellation 32.360", "Constellation 32.360 8x4"],
  Kenworth: ["T680", "T880", "T800", "T660", "T460", "T600", "W900, C500 (Faena)"],
  Sitrak: ["C9H 6x2", "G7 Tracto 4x2", "G7 Tracto 6x2", "G7 Tracto 6x4", "G7 Faena 6x4", "G7 Faena 8x4", "HOWO TX 4x2", "HOWO TX 6x4", "TXEV eléctrico"],
  Mack: ["Anthem", "Granite", "TerraPro", "Pinnacle"],
  Renault: ["Renault K", "Renault C", "Renault D", "Renault T", "Renault Master"],

  // --- SECCIÓN DE BUSES CORREGIDA Y COMPLETA ---
  "bus-Mercedes": ["Sprinter", "Vito", "LO 916", "OF 1621", "OF 1721", "O 500 U", "O 500 UA", "O 500 R 1830", "O 500 RS", "O 500 RSD"],
  "bus-Volvo": ["B6F", "B6FA", "B6M", "B6", "B6BLE", "B6LE", "B7R", "B7RLE", "B7L", "B7LA", "B8R", "B8RLE", "B8L", "B5LH", "B5RH", "B9R", "B9RLE", "B9S", "B9TL", "B10M", "B10B", "B10BLE", "B10L", "B10TL", "B11R", "B12B", "B12M", "B12BLE", "B13R", "BXXR", "BZL", "BZR"],
  "bus-Scania": ["K 280 UB", "K 310 UB", "K 320 UB", "K 280 EB", "K 310 IB", "K 360 IB", "K 410 IB", "K 410 EB", "K 450 IB", "K 500 IB", "K CB", "N 230UB", "N 270UB", "N 280UB", "N 310UA", "N 230UD", "N 250UD", "N 260UD", "N 270UD", "N 280UD", "N 320UD", "F 310HB", "L IB", "K 280UB 6x2*4"],
  Yutong: ["E10", "E12", "E9", "E11 PRO", "E18", "T13E", "TCe12 / ICe12", "U11DD", "U12", "U13", "U15", "U18", "IC12E", "ZK6128","ZK6118", "V7", "City Master"],
  KingLong: ["XMQ6112 AY", "XMQ6127", "XMQ6130Y (KING 15)", "XMQ6130EYWE5 (KING 15 EV)", "XMQ6106G (KL 11)", "XMQ6127G (KL 12)", "XMQ6706DY (KING 7)", "XMQ6901Y", "XMQ6126", "XMQ6800", "XMQ6552", "XMQ6127JGWE", "K06 EV", "City Bus EV"],
  Foton: ["Auman","BJ6129", "BJ6946", "H7", "U12 SC", "BJ6129EVCA"],
  "bus-Volkswagen": ["8.180", "9.160 OD", "9.180 S", "10.160 OD", "11.180 R", "11.180 S", "15.210 R", "15.210 S", "17.230 S", "17.260 S", "18.320 SH", "18.320 SL"],
  Hyundai: ["Universe", "Elec City", "Blue City", "Green City", "Aero", "Aero Town", "Super Aero City", "Space", "County", "County Electric", "Solati H350"],
  Peugeot: ["Traveler", "Partner Expert", "Boxer","e-Boxer (Eléctrico)"],
  
  // Camionetas (Solo modelos de Camioneta/SUV/Van)
  Toyota: ["Hilux", "Hilux Champ", "Fortuner", "4Runner", "Land Cruiser Prado"],
  Ford: ["Ranger", "Ranger Raptor", "Maverick", "F-150", "F-150 Raptor", "Lobo"], // Modelos Cargo y F-4000 movidos a 3/4
  Chevrolet: ["Colorado", "S10", "Trailblazer", "Silverado", "Cheyenne"], // Modelos NKR, NPR, etc. movidos a 3/4
  Nissan: ["Frontier", "Navara", "NP300", "Titan", "X-Trail"],
  Mitsubishi: ["L200", "Triton", "Montero Sport", "Outlander", "Pajero"],
  Isuzu: ["D-Max", "D-Max V-Cross", "MU-X", "Elf Pickup", "D-Max Space Cab"], // Modelos NLR, NQR, etc. movidos a 3/4
  Ssangyong: ["Korando", "Rexton", "Tivoli", "Musso", "Actyon"],
  Kia: ["Sportage", "Sorento", "Carnival", "Seltos", "Telluride", "Mohave", "Stonic", "Sonet"],
  Maxus: ["T90", "T70", "D90", "Euniq 5", "G10", "G50","E-uniq 6"],
  Foton: ["Tunland", "Tunland G7", "Tunland E+", "Terracota"],
  Fiat: ["Fiorino", "Doblò", "Ducato", "Fullback", "Toro"],
  
  // 3/4 (La sección nueva y limpia)
  "3/4-Chevrolet": ["NKR 512", "NPR 715", "NPR 816", "NQR 919", "FTR 1524", "FRR 1119"],
  "3/4-Isuzu": ["NLR", "NQR", "NPR", "NRR", "QLR", "QMR", "Traviz", "FRR", "FTR", "FVZ"],
  "3/4-Fuso": ["Canter 611", "Canter 613", "Canter 615 4x4", "Canter 715 DC", "Canter 815","Fuso 1017"],
  "3/4-Hyundai": ["Porter", "XCIENT GT Tracto", "XCIENT GT Faena", "Mighty EX6", "Mighty EX8", "HD60", "h100"],
  "3/4-Hino": ["XZU 5.9", "XZU 6.5", "XZU 616", "XZU 617", "XZU 716", "XZU 816", "XZU 817", "XZU 917", "FC 1118", "FD 1121", "FG 1728", "GH 1826", "GH 1835"],
  "3/4-Ford": ["Cargo 916", "Cargo 1119", "Cargo 1729", "Cargo 1731", "Cargo 2429", "F-4000"],
  "3/4-Agrale": ["A8700", "A10000", "A10000 4x4", "A15000", "A18000"],
  "3/4-Volkswagen": ["Delivery 6.160", "Delivery 9.170", "Delivery 11.180"],
  
  // Ramplas
  Schmitz: ["S.KO 24", "S.CS 24", "Mega Liner","S.KI"],
  Krone: ["Cool Liner", "SD", "Profi Liner"],
  Randon: ["SR PT CS 0330", "SPP-14-SD", "SR-FE CG 0226","SR CS"],
  Schwarzmüller: ["Road Trailer", "Max Trailer"],
  Fruehauf: ["T34CGN1NLA", "FST SAF", "TX34", "TF34", "ED32", "ONCR39 "],
  Utility: ["3000R", "4000DX", "VS2RA"],
  GreatDane: ["Champion CS1", "Defender Dry Van", "Infinity Dry Van", "Everest Reefer", "Freedom XP Flatbed", "Freedom SE Flatbed", "Freedom LT Flatbed"],
  Facchini: ["Volcadora", "Granelero LS", "Carga Seca", "Basculante Europa", "Sider"],
  Machile: ["Tolva", "Plano", "Cama Baja", "Total Sider", "Sider", "Estanque", "Porta Neumáticos"],
  Goren: ["R2M 18", "2 Ejes", "3 Ejes", "Cuello Cisne 3 Ejes", "Cama Baja 18 T"],
  Tremac: ["SR Plano 2+1", "RTP-8,5-2-R", "RTP-9-2-R", "SRTP-E-137/224-3-R", "Cargo Fast 50T", "Cama Baja", "Half-Round 20 m³", "Terminator SR 20 m³", "SR Multipropósito", "Semirremolque Bimodal", "Remolque Forestal"]
};

  tipoVehiculo.addEventListener('change', () => {
    const tipo = tipoVehiculo.value;
    marca.innerHTML = '<option value="">Seleccionar marca</option>';
    modelo.innerHTML = '<option value="">Seleccionar modelo</option>';
    modelo.disabled = true;

    if (tipo && datosMarcas[tipo]) {
      datosMarcas[tipo].forEach(m => {
        const option = document.createElement('option');
        option.value = m;
        option.textContent = m;
        marca.appendChild(option);
      });
      marca.disabled = false;
    } else {
      marca.disabled = true;
    }
  });

  marca.addEventListener('change', () => {
    const m = marca.value;
    modelo.innerHTML = '<option value="">Seleccionar modelo</option>';
    if (m && datosModelos[m]) {
      datosModelos[m].forEach(mod => {
        const option = document.createElement('option');
        option.value = mod;
        option.textContent = mod;
        modelo.appendChild(option);
      });
      modelo.disabled = false;
    } else {
      modelo.disabled = true;
    }
  });

  // Evitar que scroll en número cambie el valor
  const anioInput = document.querySelector('.anio');
  if (anioInput) {
    anioInput.addEventListener('wheel', (e) => e.target.blur());
  }
}

// Ejecutar INIT solo si existe modal
document.addEventListener('DOMContentLoaded', () => {
  if (document.querySelector('.modal-right-col-unique')) {
    initEditarVehiculoModal();
  }
});

// ================================
// EDICIÓN DE FLOTA — HEADER DINÁMICO
// ================================
document.addEventListener("DOMContentLoaded", () => {

  // Header específico de edición de flota
  const flotaHeader = document.querySelector(".pagina-header"); // único por contexto
  const searchInput = flotaHeader.querySelector(".search-header-input");
  const vehiculosCount = flotaHeader.querySelector(".vehiculos-count");
  const paginaInfo = flotaHeader.querySelector(".pagina-info");
  const prevBtn = flotaHeader.querySelector(".pagina-prev");
  const nextBtn = flotaHeader.querySelector(".pagina-next");
  const agregarBtn = flotaHeader.querySelector("#btn-agregar-vehiculo");

  const grid = document.getElementById("vehiculosGrid");
  const cards = Array.from(grid.getElementsByClassName("vehiculo-card"));

  // Configuración de paginación
  const itemsPerPage = 6; // tarjetas por página
  let currentPage = 1;
  let filteredCards = cards;

  // Función para mostrar tarjetas según página actual
  function showPage(page) {
    const start = (page - 1) * itemsPerPage;
    const end = start + itemsPerPage;

    cards.forEach((card, index) => {
      if (filteredCards.includes(card) && index >= start && index < end) {
        // Dejar que el CSS original decida el display
        card.style.display = "";
      } else {
        card.style.display = "none";
      }
    });

    // Actualizar contador y paginación
    vehiculosCount.textContent = `${filteredCards.length} vehículo${filteredCards.length !== 1 ? 's' : ''} encontrados`;
    const totalPages = Math.ceil(filteredCards.length / itemsPerPage) || 1;
    paginaInfo.textContent = `Página ${currentPage} de ${totalPages}`;

    // Deshabilitar botones si no hay más páginas
    prevBtn.disabled = currentPage === 1;
    nextBtn.disabled = currentPage === totalPages;
  }

  // Filtrar tarjetas según búsqueda
  function filterCards() {
    const term = searchInput.value.toLowerCase().trim();

    filteredCards = cards.filter(card => {
      const nombre = card.querySelector(".vehiculo-nombre").textContent.toLowerCase();
      const ano = card.querySelector(".vehiculo-ano").textContent.toLowerCase();
      const patente = card.querySelector(".vehiculo-patente").textContent.toLowerCase();
      return nombre.includes(term) || ano.includes(term) || patente.includes(term);
    });

    currentPage = 1; // reiniciar paginación al filtrar
    showPage(currentPage);
  }

  // Event listeners
  searchInput.addEventListener("input", filterCards);

  // Buscar con Enter
  searchInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      filterCards();
    }
  });

  prevBtn.addEventListener("click", () => {
    if (currentPage > 1) {
      currentPage--;
      showPage(currentPage);
    }
  });

  nextBtn.addEventListener("click", () => {
    const totalPages = Math.ceil(filteredCards.length / itemsPerPage) || 1;
    if (currentPage < totalPages) {
      currentPage++;
      showPage(currentPage);
    }
  });

  // Inicializar
  showPage(currentPage);

  // Hover de "Agregar vehículo" sin bold
  agregarBtn.addEventListener("mouseover", () => {
    agregarBtn.style.fontWeight = "500"; // fuerza fija
  });
  agregarBtn.addEventListener("mouseout", () => {
    agregarBtn.style.fontWeight = "500"; // fuerza fija
  });

});

// ===================================================
// ABRIR PRIMER MODAL (overlay-nueva-flota)
// ===================================================
function initModal1Editar() {
  const btn = document.getElementById("btn-agregar-vehiculo-flota");
  const modal = document.getElementById("overlay-nueva-flota");
  const cerrar = document.getElementById("btnCerrar");

  if (!btn || !modal) return;

  btn.addEventListener("click", () => {
    modal.setAttribute("aria-hidden", "false");
  });

  if (cerrar) {
    cerrar.addEventListener("click", () => {
      modal.setAttribute("aria-hidden", "true");
    });
  }
}
document.addEventListener("DOMContentLoaded", initModal1Editar);



// ==========================================
//  ABRIR SEGUNDA MODAL DESDE LA PRIMERA
// ==========================================
function initAbrirSegundaModal() {

    const btn = document.getElementById("btn-abrir-segunda-modal"); 
    const modal1 = document.getElementById("overlay-nueva-flota");
    const modal2 = document.getElementById("overlay-formulario-editar");
    const cerrar2 = document.getElementById("btnCerrarFormularioEditar");

    // Validación
    if (!btn) {
        console.warn("⚠ No se encontró #btn-abrir-segunda-modal");
        return;
    }
    if (!modal1 || !modal2) {
        console.warn("⚠ Falta una de las modales");
        return;
    }

    // CLICK: Abre segunda modal
    btn.addEventListener("click", () => {
        console.log("✔ Click en botón para abrir segunda modal");
        modal1.setAttribute("aria-hidden", "true");
        modal2.setAttribute("aria-hidden", "false");
    });

    // Cerrar segunda modal
    if (cerrar2) {
        cerrar2.addEventListener("click", () => {
            modal2.setAttribute("aria-hidden", "true");
        });
    }
}

// Inicializar




function actualizarTotalesEditar() {
    const tarjetas = document.querySelectorAll(".vehiculo-form-card");

    let totalVehiculos = 0;
    let totalModelos = 0;

    tarjetas.forEach(t => {
        const tipo = t.querySelector(".tipo-editar").value;
        const modelo = t.querySelector(".modelo-editar").value;

        if (tipo !== "") totalVehiculos++;
        if (modelo !== "") totalModelos++;
    });

    document.getElementById("total-vehiculos-editar").textContent = totalVehiculos;
    document.getElementById("total-modelos-editar").textContent = totalModelos;
}

function validarBotonFinal() {
    const tarjetas = document.querySelectorAll(".vehiculo-form-card");
    const btn = document.getElementById("btn-agregar-vehiculo-final");

    const todasCompletas = Array.from(tarjetas).every(t =>
        t.querySelector(".estado-completitud").textContent === "Completo"
    );

    btn.disabled = !todasCompletas;
}


// =========================================================
// SELECTS DE EDITAR FLOTA (MISMO SISTEMA QUE NUEVA FLOTA)
// =========================================================

function initEditarFlotaForm() {

  const tarjetas = document.querySelectorAll(".vehiculo-form-card");

  if (!tarjetas.length) return;

  tarjetas.forEach(card => {

    const selTipo = card.querySelector(".tipo-editar");
    const selMarca = card.querySelector(".marca-editar");
    const selModelo = card.querySelector(".modelo-editar");

    // 1) LLENAR TIPOS DE VEHÍCULO IGUAL QUE NUEVA FLOTA
    Object.keys(tiposVehiculo).forEach(t => {
      const opt = document.createElement("option");
      opt.value = t;
      opt.textContent = tiposVehiculo[t].label;
      selTipo.appendChild(opt);
    });

    // 2) SI CAMBIA TIPO → LLENAR MARCAS
    selTipo.addEventListener("change", () => {
      const tipo = selTipo.value;

      selMarca.innerHTML = `<option value="">Seleccionar marca</option>`;
      selModelo.innerHTML = `<option value="">Seleccionar modelo</option>`;
      selMarca.disabled = true;
      selModelo.disabled = true;

      if (!tipo) return;

      const marcas = marcasPorTipo[tipo];
      if (!marcas) return;

      marcas.forEach(m => {
        const o = document.createElement("option");
        o.value = m;
        o.textContent = m;
        selMarca.appendChild(o);
      });

      selMarca.disabled = false;
    });

    // 3) SI CAMBIA MARCA → LLENAR MODELOS
    selMarca.addEventListener("change", () => {
      const marca = selMarca.value;

      selModelo.innerHTML = `<option value="">Seleccionar modelo</option>`;
      selModelo.disabled = true;

      if (!marca) return;

      const modelos = modelosPorMarca[marca];
      if (!modelos) return;

      modelos.forEach(m => {
        const o = document.createElement("option");
        o.value = m;
        o.textContent = m;
        selModelo.appendChild(o);
      });

      selModelo.disabled = false;
    });

  });

  console.log("✔ Selects de editar flota listos");
}

/* ===========================================================
   LLENADO DE SELECTS EN MODAL DE EDITAR FLOTA (AGREGAR VEHÍCULOS)
   =========================================================== */

const DATA_TIPOS = {
  camion: ["Volvo","Scania","Mercedes Benz","MAN","Iveco","DAF","Renault","Volkswagen","Hino","Freightliner","International","Kenworth","Mack"],
  bus: ["Mercedes Benz","Volkswagen","Hino","Agrale","Iveco"],
  camioneta: ["Toyota","Ford","Chevrolet","Nissan","Mitsubishi","Ram","Volkswagen"],
  "3/4": ["Chevrolet","Isuzu","Foton","JAC","JMC","Hyundai"],
  rampla: ["Schmitz","Randon","Lider","Lozano","Kaessbohrer"]
};

// Modelos por marca
const DATA_MODELOS = {
  "Volvo": ["FH","FM","FMX","FMX Max","FE","FL","VM","VMX","VMX Max","FHE","FME","FMXE","FMX Electric"],
  "Scania": ["R410","R450","R500","P320","G360"],
  "Mercedes Benz": ["Actros","Atego","Accelo","OF 1721","OF 1621","LO 916","O500"],
  "MAN": ["TGS", "TGX"],
  "Iveco": ["Stralis", "Eurocargo"],
  "DAF": ["XF", "CF", "LF"],

  "Volkswagen": ["Delivery 9.180","Delivery 11.180","Constellation 24.280"],
  "Hino": ["XZU 5.9","FC9J","GH8J"],

  "Toyota": ["Hilux","Fortuner","Land Cruiser Prado"],
  "Nissan": ["Navara","NP300","Frontier"],
  "Chevrolet": ["S10","Colorado","Silverado"],
  "Ford": ["Ranger","F-150","Maverick"],
  "Mitsubishi": ["L200"],

  "Isuzu": ["NKR","NPR","NQR","FTR","FRR"],
  "Foton": ["Aumark","Auman"],
  "JAC": ["N56","N75","N90"],

  "Schmitz": ["S.KO","Mega Liner"],
  "Randon": ["R-Del","R-Titanio"],
  "Lider": ["Tolva","Plataforma"]
};


// -----------------------------
// initSelectsEditarFlota (robusta)
// -----------------------------
function initSelectsEditarFlota() {
  // soporta tanto selects con clase (.tipo-editar) como con id (#form-tipo-editar)
  const tipoNodes = Array.from(document.querySelectorAll(".tipo-editar, #form-tipo-editar, select[name='form-tipo'], select[name='tipo']"));
  const marcaNodes = Array.from(document.querySelectorAll(".marca-editar, #form-marca-editar, select[name='form-marca'], select[name='marca']"));
  const modeloNodes = Array.from(document.querySelectorAll(".modelo-editar, #form-modelo-editar, select[name='form-modelo'], select[name='modelo']"));

  // Si no hay selects, nada que hacer
  if (!tipoNodes.length) {
    // intenta buscar by container (cuando la modal se genera dinámicamente)
    const container = document.getElementById('overlay-formulario-editar') || document.getElementById('modal-formulario-vehiculo');
    if (container) {
      const t = container.querySelector("#form-tipo-editar, .tipo-editar");
      const m = container.querySelector("#form-marca-editar, .marca-editar");
      const mo = container.querySelector("#form-modelo-editar, .modelo-editar");
      if (t && m && mo) {
        // usar singles
        populateTipoSelect(t);
        attachTipoListener(t, m, mo);
        attachMarcaListener(m, mo);
      }
    }
    return;
  }

  // Helper: poblar tipo base (global)
  function populateTipoSelect(sel) {
    sel.innerHTML = `<option value="">Seleccionar tipo</option>
      <option value="camion">Camión</option>
      <option value="bus">Bus / Van</option>
      <option value="camioneta">Camioneta</option>
      <option value="3/4">Camión 3/4</option>
      <option value="rampla">Rampla</option>`;
  }

  // Helper: attach listeners (single)
  function attachTipoListener(tipoSel, marcaSel, modeloSel) {
    tipoSel.addEventListener("change", () => {
      // reset modelo/marca
      modeloSel.innerHTML = `<option value="">Seleccionar modelo</option>`;
      modeloSel.disabled = true;
      marcaSel.innerHTML = `<option value="">Seleccionar marca</option>`;

      const marcas = DATA_TIPOS[tipoSel.value] || [];
      marcas.forEach(m => marcaSel.innerHTML += `<option value="${m}">${m}</option>`);
      marcaSel.disabled = marcas.length === 0;

      // trigger validations if needed
      if (typeof validarTarjeta === "function") try { validarTarjeta(); } catch(e){}
      if (typeof validarFormularioAgregar === "function") try { validarFormularioAgregar(); } catch(e){}
    });
  }

  function attachMarcaListener(marcaSel, modeloSel) {
    marcaSel.addEventListener("change", () => {
      modeloSel.innerHTML = `<option value="">Seleccionar modelo</option>`;
      const marca = marcaSel.value;
      if (DATA_MODELOS[marca]) {
        DATA_MODELOS[marca].forEach(m => modeloSel.innerHTML += `<option value="${m}">${m}</option>`);
        modeloSel.disabled = false;
      } else {
        modeloSel.disabled = true;
      }
      if (typeof validarTarjeta === "function") try { validarTarjeta(); } catch(e){}
      if (typeof validarFormularioAgregar === "function") try { validarFormularioAgregar(); } catch(e){}
    });
  }

  // si hay múltiples sets (ej: 3 listados), los indexaremos por posición
  for (let i = 0; i < tipoNodes.length; i++) {
    const tipoSel = tipoNodes[i];
    const marcaSel = marcaNodes[i] || marcaNodes[0] || document.querySelector("#form-marca-editar, .marca-editar");
    const modeloSel = modeloNodes[i] || modeloNodes[0] || document.querySelector("#form-modelo-editar, .modelo-editar");

    if (!tipoSel || !marcaSel || !modeloSel) continue;

    populateTipoSelect(tipoSel);
    // inicializa marca/modelo al estado por defecto
    marcaSel.innerHTML = `<option value="">Seleccionar marca</option>`;
    marcaSel.disabled = true;
    modeloSel.innerHTML = `<option value="">Seleccionar modelo</option>`;
    modeloSel.disabled = true;

    // attach listeners
    attachTipoListener(tipoSel, marcaSel, modeloSel);
    attachMarcaListener(marcaSel, modeloSel);
  }

  // si en la modal hay selects con ids concretos, también activar validación de formulario
  const frmTipo = document.getElementById("form-tipo-editar");
  const frmMarca = document.getElementById("form-marca-editar");
  const frmModelo = document.getElementById("form-modelo-editar");
  if (frmTipo && frmMarca && frmModelo) {
    // disparar una validación inicial
    if (typeof validarFormularioAgregar === "function") validarFormularioAgregar();
    // además aseguramos que el cambio de marca/modelo dispare la validación
    frmMarca.addEventListener("change", validarFormularioAgregar);
    frmModelo.addEventListener("change", validarFormularioAgregar);
    frmTipo.addEventListener("change", validarFormularioAgregar);
  }

  console.log("initSelectsEditarFlota: selects inicializados");
}


// Evento para abrir la segunda modal
document.getElementById("btn-abrir-segunda-modal")?.addEventListener("click", () => {
  initSelectsEditarFlota();
});

function validarFormularioAgregar() {
  const tipoEl = document.getElementById("form-tipo-editar") || document.querySelector(".tipo-editar");
  const marcaEl = document.getElementById("form-marca-editar") || document.querySelector(".marca-editar");
  const modeloEl = document.getElementById("form-modelo-editar") || document.querySelector(".modelo-editar");
  const anioEl = document.getElementById("form-anio-editar") || document.querySelector(".anio-editar");
  const patenteEl = document.getElementById("form-patente-editar") || document.querySelector(".patente-editar");

  const btn = document.getElementById("btn-agregar-vehiculo-final");
  if (!btn) return;

  const completo = tipoEl && tipoEl.value.trim() !== "" &&
                   marcaEl && marcaEl.value.trim() !== "" &&
                   modeloEl && modeloEl.value.trim() !== "" &&
                   anioEl && anioEl.value.trim() !== "" &&
                   patenteEl && patenteEl.value.trim() !== "";

  btn.disabled = !completo;
  btn.classList.toggle("btn-primary-disabled", !completo);
}

["form-tipo-editar","form-marca-editar","form-modelo-editar","form-anio-editar","form-patente-editar"]
  .forEach(id => {
    const el = document.getElementById(id) || document.querySelector(`.${id}`);
    if (el) {
      el.addEventListener("change", validarFormularioAgregar);
      el.addEventListener("input", validarFormularioAgregar);
    }
});

// Activar escucha en inputs
["form-tipo-editar","form-marca-editar","form-modelo-editar","form-anio-editar","form-patente-editar"].forEach(id => {
  const el = document.getElementById(id);
  if (el) {
    el.addEventListener("change", validarFormularioAgregar);
    el.addEventListener("input", validarFormularioAgregar);
  }
});




function agregarVehiculoAListado(v) {
    // intentar contenedor principal primero; si no existe, usar el contenedor dentro de la modal
    let cont = document.getElementById("listado-vehiculos-editados");
    if (!cont) {
        cont = document.getElementById("contenedor-formularios-editar") || document.getElementById("cards-editar-flota");
    }

    if (!cont) {
        console.error("❌ No existe el contenedor para insertar tarjetas (listado-vehiculos-editados ni contenedor-formularios-editar).");
        return;
    }

    // ruta de imagen (fallback sencillo)
    function rutaModeloLocal(tipo, marca, modelo) {
        try {
            // si ya existe función rutaModeloEditar/rutaModelo en el scope, usarla
            if (typeof rutaModeloEditar === "function") return rutaModeloEditar(tipo, marca, modelo);
            if (typeof rutaModelo === "function") return rutaModelo(tipo, marca, modelo);
        } catch (e) {}
        return "../img/europeo.png";
    }

    function rutaLogoLocal(marca) {
        try {
            if (typeof rutaMarcaEditar === "function") return rutaMarcaEditar(marca);
            if (typeof rutaMarca === "function") return rutaMarca(marca);
        } catch (e) {}
        if (!marca) return "../logosvehiculos/default.png";
        return "../logosvehiculos/" + String(marca).toLowerCase().replace(/\s+/g,'').replace(/[^a-z0-9]/g,'') + ".png";
    }

    const foto = rutaModeloLocal(v.tipo, v.marca, v.modelo);
    const logo = rutaLogoLocal(v.marca);

    const card = document.createElement("div");
    card.className = "vehiculo-card";
    card.dataset.id = v.id || ("veh_" + Date.now());

    card.innerHTML = `
        <div class="vehiculo-img">
            <img src="${foto}" class="vehiculo-foto" alt="vehiculo">
        </div>

        <div class="vehiculo-info">
            <img src="${logo}" alt="${v.marca||''}" class="vehiculo-logo" style="width:36px;height:24px;margin-right:8px;">
            <span class="vehiculo-nombre">${(v.marca||'').trim()} ${(v.modelo||'').trim()}</span>
            <span class="vehiculo-ano">${v.anio || ''}</span>
            <span class="vehiculo-patente">${v.patente || ''}</span>

            <button class="btn-secondary btn-secondary-fixed btn-editar-vehiculo">
                <img src="../img/Editar flota.svg" alt="editar"> Editar
            </button>

            <span class="vehiculo-tipo" style="display:none;">${v.tipo || ''}</span>
            <span class="vehiculo-motor" style="display:none;">${v.motor || ''}</span>
        </div>
    `;

    cont.appendChild(card);
}


// --- REEMPLAZAR guardarVehiculosLocal() existente con este bloque ---
// guardarVehiculosLocal: recoge las tarjetas creadas en el DOM (listado-vehiculos-editados)
// y las fusiona con la flota en el servidor (evitando duplicados por patente)
async function guardarVehiculosLocal() {

  // 1) RECUPERAR LOS VEHÍCULOS EXISTENTES DEL SERVIDOR
  const idFlota = (new URLSearchParams(window.location.search)).get("id");
  if (!idFlota) {
      alert("No se reconoció la flota (no hay ?id= en la URL).");
      return;
  }

  const res = await fetch(`/api/flota/${idFlota}`);
  const data = await res.json();
  const existentes = Array.isArray(data.vehiculos) ? data.vehiculos : [];


  // 2) OBTENER LOS VEHÍCULOS QUE LLENASTE EN LA SEGUNDA MODAL
  const nuevos = recogerVehiculosDeModal();  // ← ESTA ES LA FUNCIÓN QUE AGREGAS ABAJO

  if (!nuevos.length) {
      alert("No hay listados completos para agregar.");
      return;
  }


  // 3) UNIR VEHÍCULOS (PARA NO SOBREESCRIBIR)
  const merged = [...existentes, ...nuevos];


  // 4) ENVIAR AL SERVIDOR
  const put = await fetch(`/api/flota/${idFlota}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ vehiculos: merged })
  });

  const result = await put.json();
  if (!result.ok) {
      alert("Error al guardar la flota");
      return;
  }

  alert("Vehículos agregados correctamente.");
setTimeout(() => {
    location.reload();
}, 300);

  // 5) Cerrar modal y limpiar
  document.getElementById("overlay-formulario-editar")
    ?.setAttribute("aria-hidden", "true");

  limpiarListadosModal();
}





// Activar módulo
document.addEventListener("DOMContentLoaded", () => {
    console.log("✔ Editar flota cargado");

      initInfoFlotaEditar();    

    initAbrirSegundaModal();
    initSelectsEditarFlota(); 
});




// ==== HANDLER SEGURO PARA BOTÓN DE LA SEGUNDA MODAL ====


// ============================================================
//   PAGINACIÓN 100% FUNCIONAL PARA LA SEGUNDA MODAL (FINAL)
// ============================================================



// ============================================================
// VALIDACIÓN DE LISTADOS Y ACTIVACIÓN DE BOTÓN "AGREGAR VEHÍCULOS"
// ============================================================

function obtenerPaginaVisible() {
  const paginas = Array.from(document.querySelectorAll(".pagina-container-modal"));
  if (!paginas.length) return null;
  // si solo hay una, devolverla
  if (paginas.length === 1) return paginas[0];
  // preferimos la que no tenga display:none
  for (const p of paginas) {
    const st = window.getComputedStyle(p);
    if (st.display !== "none") return p;
  }
  return paginas[0];
}





// ============================================
// SEGUNDA MODAL – LISTADOS INDEPENDIENTES
// ============================================





// ============================================================
//   MODAL 2 — AGREGAR VEHÍCULOS (VERSIÓN FINAL OFICIAL)
// ============================================================

document.addEventListener("DOMContentLoaded", () => {
    initSegundaModalAgregarVehiculos();
});

function initSegundaModalAgregarVehiculos() {
  const overlay = document.getElementById("overlay-formulario-editar");
  const btnFinal = document.getElementById("btn-agregar-vehiculo-final");
  if (!overlay || !btnFinal) return;

  // inicializaciones necesarias
  initPaginacionModal();
  initSelectsListados();
  validarListadosModal();
  initBotonAgregarVehiculos();
}

/* ------------------------------
   1) Paginación de páginas modal
------------------------------ */

function initPaginacionModal() {
  const btnAgregar = document.querySelector(".btn-add-page-modal");
  const wrapper = document.querySelector(".paginas-wrapper-modal");
  const paginaInfo = document.querySelector(".pagina-info-modal");
  if (!btnAgregar || !wrapper || !paginaInfo) return;

  // página actual dinámica (la primera visible si aplica)
  let paginas = Array.from(wrapper.querySelectorAll(".pagina-container-modal"));
  let paginaActual = paginas.length ? 1 : 0;
  paginaInfo.textContent = `Página ${paginaActual} de ${paginas.length || 0}`;

  // Agregar nueva página clonando la plantilla (página 1)
  btnAgregar.addEventListener("click", () => {
    paginas = Array.from(wrapper.querySelectorAll(".pagina-container-modal"));
    const plantilla = paginas[0];
    const nueva = plantilla.cloneNode(true);

    // limpiar inputs/selects de la nueva página
    nueva.querySelectorAll("input").forEach(i => i.value = "");
    nueva.querySelectorAll("select").forEach(sel => {
      sel.value = "";
      // marcar marca/modelo como deshabilitados por defecto
      if (sel.classList.contains("marca-modal") || sel.classList.contains("modelo-modal")) {
        sel.disabled = true;
        sel.innerHTML = `<option value="">Seleccionar ${sel.classList.contains("marca-modal") ? 'marca' : 'modelo'}</option>`;
      }
    });

    // ocultar todas y mostrar la nueva
    paginas.forEach(p => p.style.display = "none");
    nueva.style.display = "block";
    // asignar número de página
    nueva.dataset.pagina = (paginas.length + 1).toString();
    wrapper.appendChild(nueva);

    // reobtengo lista y actualizo info
    paginas = Array.from(wrapper.querySelectorAll(".pagina-container-modal"));
    paginaActual = paginas.length;
    paginaInfo.textContent = `Página ${paginaActual} de ${paginas.length}`;

    // enganchar selects/validaciones en la nueva página
    initSelectsListados();      // attach listeners para todos (incluye la nueva)
    validarListadosModal();     // validar estado del botón
  });

  // Prev / Next
  const prevBtn = document.querySelector(".pagina-prev-modal");
  const nextBtn = document.querySelector(".pagina-next-modal");
  if (prevBtn) {
    prevBtn.addEventListener("click", () => {
      paginas = Array.from(wrapper.querySelectorAll(".pagina-container-modal"));
      if (paginaActual > 1) paginaActual--;
      paginas.forEach((p, i) => p.style.display = (i === paginaActual - 1) ? "block" : "none");
      paginaInfo.textContent = `Página ${paginaActual} de ${paginas.length}`;
      validarListadosModal();
    });
  }
  if (nextBtn) {
    nextBtn.addEventListener("click", () => {
      paginas = Array.from(wrapper.querySelectorAll(".pagina-container-modal"));
      if (paginaActual < paginas.length) paginaActual++;
      paginas.forEach((p, i) => p.style.display = (i === paginaActual - 1) ? "block" : "none");
      paginaInfo.textContent = `Página ${paginaActual} de ${paginas.length}`;
      validarListadosModal();
    });
  }
}

/* ------------------------------
   2) Validación de los listados
------------------------------ */

function validarListadosModal() {
  const btnFinal = document.getElementById("btn-agregar-vehiculo-final");
  if (!btnFinal) return;

  const pagina = obtenerPaginaVisible();
  if (!pagina) {
    btnFinal.disabled = true;
    btnFinal.classList.add("btn-disabled");
    return;
  }

  const listados = Array.from(pagina.querySelectorAll(".listado-modal"));
  let algunoCompleto = false;

  listados.forEach(listado => {
    const t = (listado.querySelector(".tipo-vehiculo-modal")?.value || "").trim();
    const m = (listado.querySelector(".marca-modal")?.value || "").trim();
    const mo = (listado.querySelector(".modelo-modal")?.value || "").trim();
    const a = (listado.querySelector(".anio-modal")?.value || "").trim();
    const p = (listado.querySelector(".patente-modal")?.value || "").trim();

    if (t && m && mo && a && p) algunoCompleto = true;
  });

  btnFinal.disabled = !algunoCompleto;
  btnFinal.classList.toggle("btn-disabled", !algunoCompleto);
}




/* ------------------------------------------
   3) Selects dependientes por tipo → marca → modelo
------------------------------------------- */

function initSelectsListados() {
  // recorrer **todos** los listados en DOM (incluye nuevas páginas clonadas)
  document.querySelectorAll(".listado-modal").forEach(listado => {
    const tipoSel = listado.querySelector(".tipo-vehiculo-modal");
    const marcaSel = listado.querySelector(".marca-modal");
    const modeloSel = listado.querySelector(".modelo-modal");

    if (!tipoSel) return;

    // prevenir doble bind: remover listeners previos si existen (idempotencia)
    tipoSel.replaceWith(tipoSel.cloneNode(true));
    const newTipo = listado.querySelector(".tipo-vehiculo-modal");
    const newMarca = listado.querySelector(".marca-modal");
    const newModelo = listado.querySelector(".modelo-modal");

    // inicializar marca/modelo
    if (newMarca) {
      newMarca.innerHTML = `<option value="">Seleccionar marca</option>`;
      newMarca.disabled = true;
    }
    if (newModelo) {
      newModelo.innerHTML = `<option value="">Seleccionar modelo</option>`;
      newModelo.disabled = true;
    }

    // Cuando cambia tipo -> poblar marcas
    newTipo.addEventListener("change", () => {
      const tipo = newTipo.value;
      if (newMarca) {
        newMarca.innerHTML = `<option value="">Seleccionar marca</option>`;
        newMarca.disabled = true;
      }
      if (newModelo) {
        newModelo.innerHTML = `<option value="">Seleccionar modelo</option>`;
        newModelo.disabled = true;
      }

      const marcas = (typeof DATA_TIPOS !== 'undefined' && DATA_TIPOS[tipo]) ? DATA_TIPOS[tipo] : [];
      if (newMarca) {
        marcas.forEach(m => newMarca.innerHTML += `<option value="${m}">${m}</option>`);
        newMarca.disabled = marcas.length === 0;
      }

      validarListadosModal();
    });

    // Cuando cambia marca -> poblar modelos
    if (newMarca && newModelo) {
      newMarca.addEventListener("change", () => {
        const marca = newMarca.value;
        newModelo.innerHTML = `<option value="">Seleccionar modelo</option>`;
        const modelos = (typeof DATA_MODELOS !== 'undefined' && DATA_MODELOS[marca]) ? DATA_MODELOS[marca] : [];
        modelos.forEach(m => newModelo.innerHTML += `<option value="${m}">${m}</option>`);
        newModelo.disabled = modelos.length === 0;
        validarListadosModal();
      });
    }

    // inputs deben disparar validación
    listado.querySelectorAll("input, select").forEach(e => {
      e.addEventListener("input", validarListadosModal);
      e.addEventListener("change", validarListadosModal);
    });
  });
}

function recogerVehiculosDeModal() {
    const paginas = document.querySelectorAll(".pagina-container-modal");
    const vehiculos = [];

    paginas.forEach(pagina => {
        const listados = pagina.querySelectorAll(".listado-modal");

        listados.forEach(listado => {
            const tipo   = listado.querySelector(".tipo-vehiculo-modal")?.value.trim() || "";
            const marca  = listado.querySelector(".marca-modal")?.value.trim() || "";
            const modelo = listado.querySelector(".modelo-modal")?.value.trim() || "";
            const anio   = listado.querySelector(".anio-modal")?.value.trim() || "";
            const motor  = listado.querySelector(".motor-modal")?.value.trim() || "";
            const patente = listado.querySelector(".patente-modal")?.value.trim() || "";

            // VALIDACIÓN: motor es opcional, lo demás obligatorio
            if (tipo && marca && modelo && anio && patente) {
                vehiculos.push({
                    id: "veh_" + Date.now() + "_" + (vehiculos.length + 1),
                    tipo,
                    marca,
                    modelo,
                    anio,
                    motor,
                    patente,
                    conductor: ""
                });
            }
        });
    });

    return vehiculos;
}



/* ------------------------------------------
   4) Manejar botón "Agregar vehículos"
------------------------------------------- */

function initBotonAgregarVehiculos() {
  const btnFinal = document.getElementById("btn-agregar-vehiculo-final");
  if (!btnFinal) return;

  // evitar múltiples binds
  btnFinal.replaceWith(btnFinal.cloneNode(true));
  const btn = document.getElementById("btn-agregar-vehiculo-final");

  btn.addEventListener("click", async () => {
    const nuevos = recogerVehiculosDeModal();
    if (!nuevos.length) {
      alert("Completa al menos un listado con tipo, marca, modelo, año y patente.");
      return;
    }

    // Añadir visualmente las tarjetas en el contenedor
    nuevos.forEach(v => agregarVehiculoAListado(v));

    // Guardar en servidor / merged
    try {
      await guardarVehiculosLocal();
      // cerrar modal y limpiar listados
      document.getElementById("overlay-formulario-editar")?.setAttribute("aria-hidden","true");
      limpiarListadosModal();
    } catch (e) {
      console.error("Error guardando vehículos:", e);
      alert("Ocurrió un error guardando los vehículos. Revisa la consola.");
    }
  });
}

function limpiarListadosModal() {
  document.querySelectorAll(".listado-modal").forEach(listado => {
    listado.querySelectorAll("select, input").forEach(e => {
      if (e.tagName === "SELECT") {
        e.value = "";
        e.disabled = e.classList.contains("marca-modal") || e.classList.contains("modelo-modal");
        // reset options for marca/modelo
        if (e.classList.contains("marca-modal")) e.innerHTML = `<option value="">Seleccionar marca</option>`;
        if (e.classList.contains("modelo-modal")) e.innerHTML = `<option value="">Seleccionar modelo</option>`;
      } else {
        e.value = "";
      }
    });
  });
  // actualizar validación botón
  validarListadosModal();
}

document.addEventListener("vehiculosActualizados", e => {
    const vehiculos = e.detail.vehiculos;

    if (typeof renderizarTarjetasEditar === "function") {
        renderizarTarjetasEditar(vehiculos);
    }
});

// ================================
// MANTENER ÚLTIMA FLOTA SELECCIONADA
// ================================
function activarPersistenciaSelectFlota() {
    const select = document.getElementById("select-flota");
    if (!select) return;

    // Cargar selección anterior
    const ultima = localStorage.getItem("ultimaFlotaSeleccionada");
    if (ultima) {
        select.value = ultima;
    }

    // Guardar cuando cambie
    select.addEventListener("change", () => {
        localStorage.setItem("ultimaFlotaSeleccionada", select.value);
    });
}

document.addEventListener("DOMContentLoaded", () => {
    initInfoFlotaEditar();
});

function initInfoFlotaEditar() {

    const idFlota = new URLSearchParams(window.location.search).get("id");
    if (!idFlota) return;

    const nombreEl = document.getElementById("nombre-flota-actual");
    const btnEliminar = document.getElementById("btn-eliminar-flota");

    // Evitar que se duplique el listener
    btnEliminar.replaceWith(btnEliminar.cloneNode(true));
    const btn = document.getElementById("btn-eliminar-flota");

    // Obtener info de la flota
    fetch(`/api/flota/${idFlota}`)
        .then(res => res.json())
        .then(data => {
            if (data && data.nombre) {
                nombreEl.textContent = `Flota seleccionada: ${data.nombre}`;
            } else {
                nombreEl.textContent = "Flota seleccionada: (Nombre no disponible)";
            }
        })
        .catch(() => {
            nombreEl.textContent = "Flota seleccionada: Error al cargar nombre";
        });

    // === ELIMINAR FLOTA ===
    btn.addEventListener("click", async () => {

        if (!confirm("¿Seguro deseas eliminar esta flota? Esta acción no se puede deshacer.")) {
            return;
        }

        const req = await fetch(`/api/flota/${idFlota}`, { method: "DELETE" });
        const result = await req.json();

        if (result.ok) {
            alert("Flota eliminada correctamente.");
            window.location.href = "../mis flotas/index.html";  // ← redirección correcta
        } else {
            alert("Ocurrió un error al eliminar la flota.");
        }
    });
}

// =================================================
// BUSCADOR AVANZADO — EDITAR FLOTA
// =================================================
document.addEventListener("DOMContentLoaded", () => {

    const inputBuscar = document.querySelector(".search-header-input");
    if (!inputBuscar) return;

    inputBuscar.addEventListener("input", () => {
        const texto = inputBuscar.value.trim().toLowerCase();
        const cards = document.querySelectorAll(".vehiculo-card");
        let visibles = 0;

        cards.forEach(card => {

            // Marca + modelo
            const nombreCompleto = card.querySelector(".vehiculo-nombre")?.dataset.fulltext?.toLowerCase() || "";

            // Patente
            const patente = card.querySelector(".patente-text")?.textContent.toLowerCase() || "";

            // Año
            const anio = card.querySelector(".vehiculo-ano")?.textContent.toLowerCase() || "";

            // Conductor — QUITAMOS PARÉNTESIS
            const conductor = (card.querySelector(".conductor-text")?.textContent || "")
    .replace(/[()]/g, "")
    .trim()
    .toLowerCase();
            // Tipo oculto
            const tipo = card.querySelector(".vehiculo-tipo")?.textContent.toLowerCase() || "";

            // Motor oculto
            const motor = card.querySelector(".vehiculo-motor")?.textContent.toLowerCase() || "";

            // ================================
            // Comparación: si CUALQUIER campo coincide
            // ================================
            const coincide =
                nombreCompleto.includes(texto) ||
                patente.includes(texto) ||
                anio.includes(texto) ||
                conductor.includes(texto) ||
                tipo.includes(texto) ||
                motor.includes(texto);

            card.style.display = coincide ? "flex" : "none";
            if (coincide) visibles++;
        });

        // Actualizar contador
        const count = document.querySelector(".vehiculos-count");
        if (count) count.textContent = `${visibles} vehículos encontrados`;

        // Página (1/1 por ahora)
        const pagInfo = document.querySelector(".pagina-info");
        if (pagInfo) pagInfo.textContent = "Página 1 de 1";
    });

});
