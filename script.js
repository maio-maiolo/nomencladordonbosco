/* Lógica de la Aplicación */

const PDF_URL = "https://drive.google.com/file/d/18ffsLwq4Oason7XXTq3UjH6lC4nGMbcE/view?usp=sharing";
const MAPA_JURISDICCION_URL = "https://drive.google.com/file/d/10BfC3v9k4GvsMJqlczQTpRrdsCt-vTha/view?usp=sharing";
const ZONAS_MAPS_URL = "https://www.google.com/maps/d/embed?mid=1lUbmQUK_E65nipknpMA6i16KNHLNBVI&ehbc=2E312F"; 
const MY_MAPS_URL = "https://www.google.com/maps/d/embed?mid=1q9r_H9K5cqbAjxtSMDrWQD2DA_2oZns&ehbc=2E312F"; 
const MAPA_ORIGINAL_QUERY = encodeURIComponent("Aconcagua 14, Ramos Mejia, Buenos Aires");
const MAPA_ORIGINAL_URL = "https://www.google.com/maps?q=Aconcagua+14,+Ramos+Mejía,+Buenos+Aires&output=embed&z=17";

let mostrandoMyMaps = false;
let mostrandoZonas = false;

// Inicialización
document.addEventListener("DOMContentLoaded", () => {
    centrarMapaInicial();
    configurarEventos();
    sincronizarBotonesActivos();
});

function centrarMapaInicial() {
    const mapa = document.getElementById('mapaFrame');
    if (mapa) mapa.src = MAPA_ORIGINAL_URL;
}

function configurarEventos() {
    // Menú Hamburguesa
    const btnHamburger = document.getElementById('btn-hamburger');
    if (btnHamburger) btnHamburger.addEventListener('click', toggleMenu);

    // Navegación
    document.getElementById('btn-cam').addEventListener('click', alternarMyMaps);
    document.getElementById('btn-zonas').addEventListener('click', alternarZonas);
    document.getElementById('btn-pdf').addEventListener('click', descargarPDF);
    document.getElementById('btn-imprimir').addEventListener('click', imprimirMapa);

    // Vinculación del botón "Don Bosco" (Badge de cabecera de referencias)
    const btnDonBosco = document.getElementById('btn-don-bosco');
    if (btnDonBosco) {
        btnDonBosco.addEventListener('click', () => {
            alternarZonas(); 
        });
    }

    // Búsqueda y Validación Dinámica
    crearBotonesLimpiar();
    crearBotonEstoyAca();
    mostrarFechaActualizacion();
    document.getElementById('busqueda').addEventListener('input', function() {
        validarYFiltrarSugerencias(this, 'sugerencias');
    });

    document.getElementById('altura').addEventListener('input', function() {
        validarYFiltrarSugerencias(this, 'sugerencias-altura');
    });

    document.getElementById('form-busqueda').addEventListener('submit', function(e) {
        e.preventDefault();
        cerrarSugerencias();
        ejecutarBusqueda();
    });
    
    // Botones de Listado e Historial con sincronización de estado activo
    const btnLista = document.getElementById('btn-lista');
    const btnHistorial = document.getElementById('btn-historial');

    if (btnLista) {
        btnLista.addEventListener('click', () => {
            alternarLista();
            sincronizarBotonesActivos();
        });
    }

    if (btnHistorial) {
        btnHistorial.addEventListener('click', () => {
            alternarHistorial();
            sincronizarBotonesActivos();
        });
    }
}

function sincronizarBotonesActivos() {
    const btnLista = document.getElementById("btn-lista");
    const btnHistorial = document.getElementById("btn-historial");
    const tablaWrapper = document.getElementById('tablaContenedor');
    const historialDropdown = document.getElementById('historial-dropdown');

    // Estado del botón Lista según visibilidad del contenedor de tabla
    if (btnLista && tablaWrapper) {
        if (tablaWrapper.style.display === "block") {
            btnLista.classList.add("is-active");
        } else {
            btnLista.classList.remove("is-active");
        }
    }

    // Estado del botón Historial según visibilidad del dropdown
    if (btnHistorial && historialDropdown) {
        if (historialDropdown.style.display === "block") {
            btnHistorial.classList.add("is-active");
        } else {
            btnHistorial.classList.remove("is-active");
        }
    }
}

function cerrarSugerencias() {
    const sug1 = document.getElementById('sugerencias');
    const sug2 = document.getElementById('sugerencias-altura');
    const historialDropdown = document.getElementById('historial-dropdown');
    if (sug1) sug1.style.display = "none";
    if (sug2) sug2.style.display = "none";
    if (historialDropdown) historialDropdown.style.display = "none";
    sincronizarBotonesActivos();
}

function toggleMenu() {
    const nav = document.getElementById('navButtons');
    const btn = document.getElementById('btn-hamburger');
    if (!nav) return;
    const abierto = nav.classList.toggle('active');
    if (btn) btn.setAttribute('aria-expanded', abierto ? 'true' : 'false');
}

function descargarPDF() { 
    window.open(PDF_URL, '_blank'); 
    document.getElementById('navButtons').classList.remove('active');
}

function imprimirMapa() {
    const busqueda = document.getElementById('busqueda').value;
    const mensaje = document.getElementById('mensaje-resultado');
    document.getElementById('navButtons').classList.remove('active');

    if (busqueda === "" || mensaje.style.display === "none") {
        alert("Debe realizar una búsqueda válida antes de imprimir.");
        return;
    }

    const tituloOriginal = document.title;
    document.title = `REPORTE_${busqueda.toUpperCase()}`;
    window.print();
    document.title = tituloOriginal;
}

function alternarZonas() {
    const mapa = document.getElementById('mapaFrame');
    const btnZonas = document.getElementById('btn-zonas');
    const btnCam = document.getElementById('btn-cam');

    if (!mostrandoZonas) {
        mapa.src = ZONAS_MAPS_URL;
        if(btnZonas) btnZonas.classList.add('active-cam'); 
        mostrandoMyMaps = false;
        if(btnCam) btnCam.classList.remove('active-cam');
        mostrandoZonas = true;
    } else {
        mapa.src = MAPA_ORIGINAL_URL;
        if(btnZonas) btnZonas.classList.remove('active-cam');
        mostrandoZonas = false;
    }
    document.getElementById('navButtons').classList.remove('active');
}

function alternarMyMaps() {
    const mapa = document.getElementById('mapaFrame');
    const btnCam = document.getElementById('btn-cam');
    const btnZonas = document.getElementById('btn-zonas');
    const CONTRASENA_ACCESO = "CAMDB"; 

    if (!mostrandoMyMaps) {
        const passwordIngresada = prompt("Ingrese la contraseña de seguridad para acceder a CAM:");
        if (passwordIngresada === null) return; 
        if (passwordIngresada !== CONTRASENA_ACCESO) {
            alert("❌ Contraseña incorrecta. Acceso denegado.");
            return; 
        }
    }

    if (!mostrandoMyMaps) {
        mapa.src = MY_MAPS_URL;
        if(btnCam) btnCam.classList.add('active-cam');
        mostrandoZonas = false;
        if(btnZonas) btnZonas.classList.remove('active-cam');
        mostrandoMyMaps = true;
    } else {
        mapa.src = MAPA_ORIGINAL_URL;
        if(btnCam) btnCam.classList.remove('active-cam');
        mostrandoMyMaps = false;
    }
    document.getElementById('navButtons').classList.remove('active');
}


// Listado completo: filtro por zona, orden alfabético y marca de límite
let zonaFiltroLista = 'todas';

function crearFiltroZonasLista() {
    const tablaWrapper = document.getElementById('tablaContenedor');
    if (!tablaWrapper || document.getElementById('filtro-zonas-lista')) return;
    const zonas = [...new Set(baseDeDatos.map(c => c.zona))]
        .sort((a, b) => Number(a) - Number(b));
    const cont = document.createElement('div');
    cont.id = 'filtro-zonas-lista';
    cont.style.cssText = 'display:flex;gap:6px;flex-wrap:wrap;margin:8px 0;align-items:center;';
    const opciones = [['todas', 'Todas'], ...zonas.map(z => [z, 'Zona ' + z])];
    opciones.forEach(([valor, texto]) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.textContent = texto;
        btn.dataset.zona = valor;
        btn.style.cssText = 'padding:7px 13px;border-radius:999px;border:1px solid var(--border-color);font-weight:700;cursor:pointer;font-size:13px;';
        btn.addEventListener('click', () => {
            zonaFiltroLista = valor;
            renderizarLista();
        });
        cont.appendChild(btn);
    });
    const contador = document.createElement('span');
    contador.id = 'contador-lista';
    contador.style.cssText = 'font-size:12px;color:var(--texto-secundario);margin-left:auto;';
    cont.appendChild(contador);
    tablaWrapper.prepend(cont);
}

function renderizarLista() {
    const cuerpoTabla = document.getElementById('cuerpoTabla');
    if (!cuerpoTabla) return;
    document.querySelectorAll('#filtro-zonas-lista button').forEach(btn => {
        const activo = btn.dataset.zona === zonaFiltroLista;
        btn.style.background = activo ? 'var(--azul-policial)' : 'var(--bg-container)';
        btn.style.color = activo ? '#fff' : 'var(--texto-principal)';
    });
    const filas = baseDeDatos
        .filter(c => zonaFiltroLista === 'todas' || c.zona === zonaFiltroLista)
        .slice()
        .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es') || a.desde - b.desde);
    cuerpoTabla.innerHTML = "";
    filas.forEach(c => {
        const tr = document.createElement('tr');
        const notaHtml = c.observacion ? `<span class="nota-calle">📌 ${c.observacion}</span>` : '';
        const limiteHtml = c.limite
            ? `<span class="nota-calle">⚖️ Límite: solo lado ${c.limite}</span>` : '';
        tr.innerHTML = `<td><strong>${c.nombre}</strong>${limiteHtml}${notaHtml}</td><td>${c.desde} al ${c.hasta}</td><td><span class="tag-zona">Zona ${c.zona}</span></td>`;
        tr.onclick = () => {
            document.getElementById('busqueda').value = c.nombre;
            document.getElementById('altura').value = '';
            actualizarBotonesLimpiar();
            ejecutarBusqueda();
        };
        cuerpoTabla.appendChild(tr);
    });
    const contador = document.getElementById('contador-lista');
    if (contador) contador.textContent = filas.length + ' tramos';
}

function alternarLista() {
    const cuerpoTabla = document.getElementById('cuerpoTabla');
    const tablaWrapper = document.getElementById('tablaContenedor');
    const mensaje = document.getElementById('mensaje-resultado');
    const historialDropdown = document.getElementById('historial-dropdown');
    
    // Si el historial está abierto, ciérralo para que no se superpongan
    if (historialDropdown) historialDropdown.style.display = "none";

    if (tablaWrapper.style.display === "block") {
        tablaWrapper.style.display = "none";
    } else {
        mensaje.style.display = "none";
        ocultarAccionesResultado();
        crearFiltroZonasLista();
        renderizarLista();
        tablaWrapper.style.display = "block";
    }
    sincronizarBotonesActivos();
}

// Una altura límite (ej. 500 en 0-500 y 500-1200) pertenece al tramo que
// empieza en esa altura. Solo el último tramo incluye su "hasta".
function perteneceAlTramo(tramo, alturaNum) {
    if (alturaNum < tramo.desde) return false;
    if (alturaNum < tramo.hasta) return true;
    if (alturaNum > tramo.hasta) return false;
    return !baseDeDatos.some(c =>
        c.nombre.toLowerCase() === tramo.nombre.toLowerCase() && c.desde === tramo.hasta
    );
}



// Estilo solo para Copiar / Compartir / Estoy acá
(function(){
  if(document.getElementById('estilo-botones-accion')) return;
  const s=document.createElement('style'); s.id='estilo-botones-accion';
  s.textContent='#btn-copiar-resultado,#btn-compartir-resultado,#btn-estoy-aca{display:inline-flex;align-items:center;justify-content:center;gap:7px;min-height:42px!important;padding:7px 10px!important;border-radius:13px!important;font-weight:800!important;transition:transform .15s ease,box-shadow .15s ease,filter .15s ease;-webkit-tap-highlight-color:transparent}'
  +'#btn-copiar-resultado .icono-btn,#btn-compartir-resultado .icono-btn,#btn-estoy-aca .icono-btn{display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;border-radius:50%;font-size:11.5px;flex:0 0 24px}'
  +'#btn-estoy-aca .icono-btn{background:#e8eef6;color:#0F2A4A;box-shadow:inset 0 1px 0 #fff,0 2px 5px rgba(15,42,74,.15)}'
  +'#btn-copiar-resultado .icono-btn{background:#e8eef6;color:#0F2A4A;box-shadow:inset 0 1px 0 #fff,0 2px 5px rgba(15,42,74,.15)}'
  +'#btn-compartir-resultado .icono-btn{background:rgba(255,255,255,.18);color:#fff;box-shadow:inset 0 1px 0 rgba(255,255,255,.45)}'
  +'@media(hover:hover){#btn-copiar-resultado:hover,#btn-estoy-aca:hover,#btn-compartir-resultado:hover{transform:translateY(-2px);filter:brightness(1.04)}}'
  +'#btn-copiar-resultado:active,#btn-compartir-resultado:active,#btn-estoy-aca:active{transform:translateY(2px) scale(.99);box-shadow:inset 0 2px 6px rgba(0,0,0,.18)!important}'
  +'#btn-estoy-aca:disabled{opacity:.8;cursor:wait;transform:none}'
  +'#fila-estoy-acciones{display:flex!important;width:auto!important;margin:10px 24px!important;box-sizing:border-box}'
  +'#fila-estoy-acciones #btn-estoy-aca{flex:1 1 0!important;width:auto!important;min-width:0!important;margin:0!important}'
  +'#fila-estoy-acciones #acciones-resultado{flex:2 1 0!important;min-width:0!important;margin:0!important}'
  +'#fila-estoy-acciones #btn-copiar-resultado,#fila-estoy-acciones #btn-compartir-resultado{flex:1 1 0!important;width:auto!important;min-width:0!important}'
  +'@media(max-width:600px){#fila-estoy-acciones{gap:7px!important;margin:10px 12px!important}#fila-estoy-acciones #acciones-resultado{gap:7px!important}#btn-copiar-resultado,#btn-compartir-resultado,#btn-estoy-aca{font-size:13px!important;gap:5px;padding:7px 4px!important}#btn-copiar-resultado .icono-btn,#btn-compartir-resultado .icono-btn,#btn-estoy-aca .icono-btn{width:21px;height:21px;flex-basis:21px;font-size:10.5px}}';
  document.head.appendChild(s);
})();

// Botones Copiar / Compartir debajo del resultado (se crean una sola vez)
let textoParaCompartir = "";

function mostrarAccionesResultado(texto) {
    textoParaCompartir = texto;
    let cont = document.getElementById('acciones-resultado');
    if (!cont) {
        const mensaje = document.getElementById('mensaje-resultado');
        cont = document.createElement('div');
        cont.id = 'acciones-resultado';
        cont.style.cssText = 'display:flex;gap:10px;margin:0;flex:2 1 0;min-width:0;';
        const estiloBtn = 'flex:1;padding:7px 10px;cursor:pointer;font-size:14px;letter-spacing:.2px;font-family:inherit;';
        cont.innerHTML =
            '<button type="button" id="btn-copiar-resultado" style="' + estiloBtn + 'background:linear-gradient(180deg,#ffffff,#e8eef6);color:#0F2A4A;border:1px solid #c3d0e0;box-shadow:0 4px 0 #b9c8da,0 10px 20px rgba(15,42,74,.16),inset 0 1px 0 #fff;"><span class="icono-btn"><i class="fa-solid fa-copy"></i></span>Copiar</button>' +
            '<button type="button" id="btn-compartir-resultado" style="' + estiloBtn + 'background:linear-gradient(180deg,#24507f,#0F2A4A);color:#fff;border:1px solid #0a1e36;box-shadow:0 4px 0 #061527,0 12px 22px rgba(15,42,74,.38),inset 0 1px 0 rgba(255,255,255,.35);"><span class="icono-btn"><i class="fa-solid fa-share-nodes"></i></span>Compartir</button>';
        const fila = document.getElementById('fila-estoy-acciones');
        if (fila) fila.appendChild(cont); else mensaje.after(cont);
        cont.querySelector('#btn-copiar-resultado').addEventListener('click', copiarResultado);
        cont.querySelector('#btn-compartir-resultado').addEventListener('click', compartirResultado);
    }
    const filaAcc = document.getElementById('fila-estoy-acciones');
    if (filaAcc && cont.parentNode !== filaAcc) filaAcc.appendChild(cont);
    cont.style.display = 'flex';
}

function ocultarAccionesResultado() {
    const cont = document.getElementById('acciones-resultado');
    if (cont) cont.style.display = 'none';
}

function copiarResultado() {
    const btn = document.getElementById('btn-copiar-resultado');
    const listo = () => {
        const original = btn.innerHTML;
        btn.innerHTML = '<span class="icono-btn"><i class="fa-solid fa-check"></i></span>Copiado'; btn.style.color='#065f46'; btn.style.borderColor='#6ee7b7';
        setTimeout(() => { btn.innerHTML = original; btn.style.color='#0F2A4A'; btn.style.borderColor='#c3d0e0'; }, 1500);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(textoParaCompartir).then(listo).catch(() => copiarConFallback(listo));
    } else {
        copiarConFallback(listo);
    }
}

function copiarConFallback(listo) {
    const ta = document.createElement('textarea');
    ta.value = textoParaCompartir;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); listo(); } catch (e) {}
    ta.remove();
}

function compartirResultado() {
    if (navigator.share) {
        navigator.share({ text: textoParaCompartir }).catch(() => {});
    } else {
        copiarResultado();
    }
}


// Buscador tolerante: sin acentos, sin puntos y con abreviaturas equivalentes
const ABREVIATURAS = {
    avenida: 'av', general: 'gral', coronel: 'cnel', doctor: 'dr',
    presidente: 'pte', ingeniero: 'ing', sargento: 'sgto', teniente: 'tte',
    capitan: 'cap', boulevard: 'bv', diagonal: 'diag', santa: 'sta',
    santo: 'sto', nuestra: 'ntra', senora: 'sra', profesor: 'prof'
};

function normalizarTexto(texto) {
    return (texto || '').toLowerCase()
        .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
        .replace(/\./g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
        .split(' ')
        .map(palabra => ABREVIATURAS[palabra] || palabra)
        .join(' ');
}

// Cada palabra escrita tiene que estar en el nombre, en cualquier orden:
// "san martin", "martin san" y "av mayo" encuentran la calle igual.
function coincideCalle(nombre, textoNormalizado) {
    if (!textoNormalizado) return false;
    const nombreNorm = normalizarTexto(nombre);
    return textoNormalizado.split(' ').every(palabra => nombreNorm.includes(palabra));
}

function puntajeSugerencia(nombre, textoNormalizado) {
    const nombreNorm = normalizarTexto(nombre);
    if (nombreNorm === textoNormalizado) return 0;
    if (nombreNorm.startsWith(textoNormalizado)) return 1;
    const primera = textoNormalizado.split(' ')[0];
    if (nombreNorm.split(' ').some(p => p.startsWith(primera))) return 2;
    return 3;
}

// Botón ✕ para limpiar cada campo (se crea una sola vez)
function crearBotonesLimpiar() {
    [['busqueda', 'sugerencias'], ['altura', 'sugerencias-altura']].forEach(([idInput, idSug]) => {
        const input = document.getElementById(idInput);
        if (!input || input.parentElement.querySelector('.btn-limpiar-campo')) return;
        input.style.paddingRight = '34px';
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn-limpiar-campo';
        btn.innerHTML = '&times;';
        btn.title = 'Limpiar';
        btn.setAttribute('aria-label', 'Limpiar campo');
        btn.style.cssText = 'position:absolute;right:6px;top:50%;transform:translateY(-50%);width:26px;height:26px;border:none;border-radius:50%;background:var(--gris-fondo-ref);color:var(--texto-secundario);font-size:17px;line-height:1;cursor:pointer;display:none;align-items:center;justify-content:center;padding:0;z-index:5;';
        btn.addEventListener('click', () => {
            input.value = '';
            const sug = document.getElementById(idSug);
            if (sug) sug.style.display = 'none';
            actualizarBotonesLimpiar();
            input.focus();
        });
        input.parentElement.appendChild(btn);
    });
    actualizarBotonesLimpiar();
}

function actualizarBotonesLimpiar() {
    document.querySelectorAll('.btn-limpiar-campo').forEach(btn => {
        const input = btn.parentElement.querySelector('input');
        btn.style.display = (input && input.value) ? 'flex' : 'none';
    });
}


// Fecha de los datos cargados en data.js: actualizala cuando cambie un límite
const DATOS_ACTUALIZADOS = '22/12/2026';

function mostrarFechaActualizacion() {
    const copy = document.querySelector('.footer-copy');
    if (!copy || document.getElementById('datos-actualizados')) return;
    const p = document.createElement('p');
    p.id = 'datos-actualizados';
    p.textContent = 'Datos actualizados: ' + DATOS_ACTUALIZADOS;
    p.style.cssText = 'font-size:11px;opacity:.75;margin-top:2px;';
    copy.after(p);
}

// Botón "Estoy acá": centra el mapa en tu ubicación (pide permiso al tocarlo)
function crearBotonEstoyAca() {
    const mensaje = document.getElementById('mensaje-resultado');
    if (!mensaje || document.getElementById('btn-estoy-aca')) return;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'btn-estoy-aca';
    btn.innerHTML = '<span class="icono-btn"><i class="fa-solid fa-location-crosshairs"></i></span>Mi ubicación';
    btn.style.cssText = 'flex:1 1 0;min-width:0;padding:7px 10px;margin:0;background:linear-gradient(180deg,#ffffff,#e8eef6);color:#0F2A4A;border:1px solid #c3d0e0;cursor:pointer;font-size:14px;letter-spacing:.2px;font-family:inherit;box-shadow:0 4px 0 #b9c8da,0 10px 20px rgba(15,42,74,.16),inset 0 1px 0 #fff;';
    btn.addEventListener('click', () => {
        if (!navigator.geolocation) {
            mostrarMensajeUbicacion('⚠️ Este dispositivo no permite geolocalización.');
            return;
        }
        const original = btn.innerHTML;
        btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Buscando ubicación...';
        btn.disabled = true;
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                btn.innerHTML = original;
                btn.disabled = false;
                const lat = pos.coords.latitude;
                const lng = pos.coords.longitude;
                const precision = Math.round(pos.coords.accuracy);
                document.getElementById('mapaFrame').src =
                    'https://maps.google.com/maps?q=' + lat + ',' + lng + '&z=18&output=embed';
                const btnIr = document.getElementById('btn-ir-flotante');
                if (btnIr) {
                    btnIr.style.display = 'flex';
                    btnIr.href = 'https://www.google.com/maps/search/?api=1&query=' + lat + ',' + lng;
                }
                mostrarMensajeUbicacion('<span style="display:inline-flex;align-items:center;gap:7px;vertical-align:middle"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 21.5S5 15.9 5 10.2C5 6.3 8.1 3.5 12 3.5s7 2.8 7 6.7c0 5.7-7 11.3-7 11.3Z" fill="#10b981"/><circle cx="12" cy="10.2" r="2.7" fill="#fff"/></svg>Tu ubicación (precisión aprox. ' + precision + ' m)</span>');
                mostrarAccionesResultado('📍 Ubicación: ' + lat.toFixed(6) + ', ' + lng.toFixed(6) +
                    '\nMapa: https://www.google.com/maps/search/?api=1&query=' + lat + ',' + lng);
            },
            (err) => {
                btn.innerHTML = original;
                btn.disabled = false;
                mostrarMensajeUbicacion(err.code === 1
                    ? '⚠️ Permiso de ubicación denegado. Activalo en el navegador para usar "Estoy acá".'
                    : '⚠️ No se pudo obtener la ubicación. Verificá que el GPS esté activado.');
            },
            { enableHighAccuracy: true, timeout: 10000, maximumAge: 30000 }
        );
    });
    const fila = document.createElement('div');
    fila.id = 'fila-estoy-acciones';
    fila.style.cssText = 'display:flex;gap:10px;margin:10px 24px;box-sizing:border-box;align-items:stretch;';
    fila.appendChild(btn);
    const acciones = document.getElementById('acciones-resultado');
    if (acciones) fila.appendChild(acciones);
    mensaje.before(fila);
}

function mostrarMensajeUbicacion(texto) {
    const mensaje = document.getElementById('mensaje-resultado');
    mensaje.innerHTML = texto;
    mensaje.className = 'status-ok';
    mensaje.style.display = 'block';
}

function ejecutarBusqueda() {
    const busquedaInput = document.getElementById('busqueda').value.trim().toLowerCase();
    const alturaInput = document.getElementById('altura').value.trim();
    const mensaje = document.getElementById('mensaje-resultado');
    const tablaWrapper = document.getElementById('tablaContenedor');
    const cuerpoTabla = document.getElementById('cuerpoTabla');
    
    cuerpoTabla.innerHTML = "";
    actualizarBotonesLimpiar();
    ocultarAccionesResultado();
    
    if (busquedaInput === "") {
        mensaje.innerHTML = "⚠️ INGRESE EL NOMBRE DE UNA CALLE.";
        mensaje.className = "status-error";
        mensaje.style.display = "block";
        tablaWrapper.style.display = "none";
        sincronizarBotonesActivos();
        return;
    }

    const resultadosCalle1 = baseDeDatos.filter(c =>
        coincideCalle(c.nombre, normalizarTexto(busquedaInput))
    );

    const esNumero = /^\d+$/.test(alturaInput);

    if (resultadosCalle1.length === 0) {
        if (alturaInput !== "" && esNumero) {
            tablaWrapper.style.display = "none";
            mensaje.innerHTML = `⚠️ CALLE FUERA DE LA BASE DE DATOS.<br>Mostrando ubicación aproximada en el mapa.`;
            mensaje.className = "status-fuera";
            mensaje.style.display = "block";
            actualizarMapa(document.getElementById('busqueda').value, alturaInput);
            sincronizarBotonesActivos();
            return;
        } else {
            mensaje.innerHTML = `❌ CALLE INEXISTENTE O FUERA DE JURISDICCIÓN.<br>No se encontró "${document.getElementById('busqueda').value}" en la base de datos.`;
            mensaje.className = "status-error";
            mensaje.style.display = "block";
            tablaWrapper.style.display = "none";
            sincronizarBotonesActivos();
            return;
        }
    }

    if (alturaInput !== "" && !esNumero) {
        const resultadosCalle2 = baseDeDatos.filter(c =>
            coincideCalle(c.nombre, normalizarTexto(alturaInput))
        );

        if (resultadosCalle2.length === 0) {
            mensaje.innerHTML = `❌ CRUCE INEXISTENTE.<br>La calle secundaria "${alturaInput}" no figura en la base de datos.`;
            mensaje.className = "status-error";
            mensaje.style.display = "block";
            tablaWrapper.style.display = "none";
            sincronizarBotonesActivos();
            return;
        }

        resultadosCalle1.forEach(calle => {
            const tr = document.createElement('tr');
            const notaHtml = calle.observacion ? `<span class="nota-calle">📌 ${calle.observacion}</span>` : '';
            tr.innerHTML = `<td><strong>${calle.nombre}</strong>${notaHtml}</td><td>${calle.desde} al ${calle.hasta}</td><td><span class="tag-zona">Zona ${calle.zona}</span></td>`;
            cuerpoTabla.appendChild(tr);
        });
        tablaWrapper.style.display = "block";

        const tramoPrincipal = resultadosCalle1[0]; 
        
        mensaje.innerHTML = `📍 INTERSECCIÓN: ${tramoPrincipal.nombre} e/ ${alturaInput}.<br>Verifique la cartografía abajo. Zona general aproximada: ZONA ${tramoPrincipal.zona}`;
        mensaje.className = "status-ok";
        mensaje.style.display = "block";
        
        guardarEnHistorial(tramoPrincipal.nombre, alturaInput);
        mostrarAccionesResultado(`📍 ${tramoPrincipal.nombre} e/ ${alturaInput}\nZona general aproximada: ZONA ${tramoPrincipal.zona} - COMISARÍA NORTE 8VA DON BOSCO\nMapa: https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(tramoPrincipal.nombre + ' y ' + alturaInput + ', Ramos Mejía, Buenos Aires')}`);
        actualizarMapaCruce(tramoPrincipal.nombre, alturaInput);

    } else {
        resultadosCalle1.forEach(calle => {
            const tr = document.createElement('tr');
            const notaHtml = calle.observacion ? `<span class="nota-calle">📌 ${calle.observacion}</span>` : '';
            tr.innerHTML = `<td><strong>${calle.nombre}</strong>${notaHtml}</td><td>${calle.desde} al ${calle.hasta}</td><td><span class="tag-zona">Zona ${calle.zona}</span></td>`;
            tr.onclick = () => { 
                document.getElementById('busqueda').value = calle.nombre; 
                validarAlturaEspecifica(calle); 
            };
            cuerpoTabla.appendChild(tr);
        });

        tablaWrapper.style.display = "block";
        
        if (alturaInput !== "") {
            const alturaNum = parseInt(alturaInput);
            const tramoManual = resultadosCalle1.find(c => perteneceAlTramo(c, alturaNum));
            if (tramoManual) {
                validarAlturaEspecifica(tramoManual);
            } else {
                mensaje.innerHTML = "🔍 CALLE ENCONTRADA, ALTURA FUERA DE RANGO. TOQUE LA LISTA PARA VERIFICAR.";
                mensaje.className = "status-fuera";
                mensaje.style.display = "block";
                guardarEnHistorial(resultadosCalle1[0].nombre, alturaNum);
                mostrarAccionesResultado(`🔍 ${resultadosCalle1[0].nombre} ${alturaNum}\nALTURA FUERA DE RANGO en la base de datos. Verificar tramos.\nMapa: https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(resultadosCalle1[0].nombre + ' ' + alturaNum + ', Ramos Mejía, Buenos Aires')}`);
                actualizarMapa(resultadosCalle1[0].nombre, alturaNum);
            }
        } else {
            guardarEnHistorial(resultadosCalle1[0].nombre, "");
            mensaje.innerHTML = "💡 SE ENCONTRARON " + resultadosCalle1.length + " TRAMOS. TOQUE UNO PARA VERIFICAR.";
            mensaje.className = "status-ok";
            mensaje.style.display = "block";
        }
    }
    sincronizarBotonesActivos();
}

function validarAlturaEspecifica(calleSeleccionada) {
    const alturaInput = document.getElementById('altura').value;
    const alturaNum = parseInt(alturaInput);
    const mensaje = document.getElementById('mensaje-resultado');
    
    if (isNaN(alturaNum)) {
        ocultarAccionesResultado();
        mensaje.innerHTML = `📍 SELECCIONADO: ${calleSeleccionada.nombre}. <br> INGRESE ALTURA PARA VERIFICAR ZONA EXACTA.`;
        mensaje.className = "status-ok";
        mensaje.style.display = "block";
        actualizarMapa(calleSeleccionada.nombre, calleSeleccionada.desde);
        return;
    }

    const tramoCorrecto = baseDeDatos.find(c =>
        c.nombre.toLowerCase() === calleSeleccionada.nombre.toLowerCase() &&
        perteneceAlTramo(c, alturaNum)
    );

    let textoResultado = "";
    if (tramoCorrecto) {
        const esPar = (alturaNum % 2 === 0);
        if (tramoCorrecto.limite) {
            if ((tramoCorrecto.limite === "par" && !esPar) || (tramoCorrecto.limite === "impar" && esPar)) {
                mensaje.innerHTML = `⚠️ ALTURA EN RANGO PERO VEREDA OPUESTA. <br> ${tramoCorrecto.observacion || 'JURISDICCION VECINA'}`;
                textoResultado = `⚠️ ${calleSeleccionada.nombre} ${alturaNum}\nALTURA EN RANGO PERO VEREDA OPUESTA.\n${tramoCorrecto.observacion || 'JURISDICCION VECINA'}`;
                mensaje.className = "status-fuera";
            } else {
                mensaje.innerHTML = `✅ JURISDICCIÓN CORRECTA. <br> COMISARÍA NORTE 8VA DON BOSCO - ZONA ${tramoCorrecto.zona}`;
                textoResultado = `✅ ${calleSeleccionada.nombre} ${alturaNum}\nJURISDICCIÓN CORRECTA - COMISARÍA NORTE 8VA DON BOSCO - ZONA ${tramoCorrecto.zona}` + (tramoCorrecto.observacion ? `\n📌 ${tramoCorrecto.observacion}` : '');
                mensaje.className = "status-ok";
            }
        } else {
            mensaje.innerHTML = `✅ ALTURA DENTRO DE LA JURISDICCIÓN. <br> ZONA ${tramoCorrecto.zona} - COMISARÍA NORTE 8VA DON BOSCO`;
            textoResultado = `✅ ${calleSeleccionada.nombre} ${alturaNum}\nALTURA DENTRO DE LA JURISDICCIÓN - ZONA ${tramoCorrecto.zona} - COMISARÍA NORTE 8VA DON BOSCO` + (tramoCorrecto.observacion ? `\n📌 ${tramoCorrecto.observacion}` : '');
            mensaje.className = "status-ok";
        }
    } else {
        if (alturaNum < calleSeleccionada.desde) {
            mensaje.innerHTML = `❌ FUERA DE JURISDICCIÓN. <br> CORRESPONDE A: ${calleSeleccionada.bajo}`;
            textoResultado = `❌ ${calleSeleccionada.nombre} ${alturaNum}\nFUERA DE JURISDICCIÓN. CORRESPONDE A: ${calleSeleccionada.bajo}`;
        } else {
            mensaje.innerHTML = `❌ FUERA DE JURISDICCIÓN. <br> CORRESPONDE A: ${calleSeleccionada.alto}`;
            textoResultado = `❌ ${calleSeleccionada.nombre} ${alturaNum}\nFUERA DE JURISDICCIÓN. CORRESPONDE A: ${calleSeleccionada.alto}`;
        }
        mensaje.className = "status-fuera";
    }
    
    guardarEnHistorial(calleSeleccionada.nombre, alturaNum);
    mostrarAccionesResultado(textoResultado + `\nMapa: https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(calleSeleccionada.nombre + ' ' + alturaNum + ', Ramos Mejía, Buenos Aires')}`);
    actualizarMapa(calleSeleccionada.nombre, alturaNum);
    mensaje.style.display = "block";
}

function actualizarMapa(calle, altura) {
    const query = encodeURIComponent(`${calle} ${altura}, Ramos Mejía, Buenos Aires`);
    document.getElementById('mapaFrame').src = `https://maps.google.com/maps?q=${query}&output=embed`;
    
    // Lógica para mostrar el botón flotante
    const btnIr = document.getElementById('btn-ir-flotante');
    if (btnIr) {
        btnIr.style.display = "flex";
        btnIr.href = `https://www.google.com/maps/dir/?api=1&destination=${query}`;
    }
}

function actualizarMapaCruce(calle1, calle2) {
    const query = encodeURIComponent(`${calle1} y ${calle2}, Ramos Mejía, Buenos Aires`);
    document.getElementById('mapaFrame').src = `https://maps.google.com/maps?q=${query}&output=embed`;
    
    // Lógica para mostrar el botón flotante
    const btnIr = document.getElementById('btn-ir-flotante');
    if (btnIr) {
        btnIr.style.display = "flex";
        btnIr.href = `https://www.google.com/maps/dir/?api=1&destination=${query}`;
    }
}

function validarYFiltrarSugerencias(input, idContenedor) {
    if (idContenedor === 'sugerencias') {
        input.value = input.value.replace(/[^a-zA-ZáéíóúÁÉÍÓÚñÑ ]/g, "");
    } else {
        input.value = input.value.replace(/[^a-zA-Z0-9áéíóúÁÉÍÓÚñÑ ]/g, "");
    }
    
    actualizarBotonesLimpiar();
    const texto = normalizarTexto(input.value);
    const contenedorSugerencias = document.getElementById(idContenedor);
    
    if (!contenedorSugerencias) return;
    
    if (texto === "" || /^\d+$/.test(texto)) {
        contenedorSugerencias.style.display = "none";
        return;
    }

    const callesFiltradas = [];
    if (typeof baseDeDatos !== 'undefined') {
        baseDeDatos.forEach(c => {
            if (coincideCalle(c.nombre, texto) && !callesFiltradas.includes(c.nombre)) {
                callesFiltradas.push(c.nombre);
            }
        });
        callesFiltradas.sort((a, b) =>
            puntajeSugerencia(a, texto) - puntajeSugerencia(b, texto) ||
            a.localeCompare(b, 'es')
        );
    }

    if (callesFiltradas.length === 0) {
        contenedorSugerencias.style.display = "none";
        return;
    }

    contenedorSugerencias.innerHTML = "";
    callesFiltradas.forEach(nombreCalle => {
        const div = document.createElement('div');
        div.className = 'sugerencia-item';
        div.innerText = nombreCalle;
        
        div.onclick = function() {
            input.value = nombreCalle;
            actualizarBotonesLimpiar();
            contenedorSugerencias.style.display = "none";
            ejecutarBusqueda();
        };
        contenedorSugerencias.appendChild(div);
    });

    contenedorSugerencias.style.display = "block";
}

function guardarEnHistorial(calle, altura) {
    if (!calle) return;
    let historial = JSON.parse(localStorage.getItem('historialBusquedas')) || [];
    
    let textoBusqueda = calle;
    if (altura) {
        textoBusqueda += ` (${altura})`;
    }

    // Obtenemos la fecha y hora actual formateada
    const ahora = new Date();
    const fechaFormateada = ahora.toLocaleDateString() + ' ' + ahora.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    // Filtramos para evitar duplicados exactos del texto de búsqueda
    historial = historial.filter(item => item.texto !== textoBusqueda);
    
    // Guardamos el objeto con texto y fecha al principio del arreglo
    historial.unshift({ texto: textoBusqueda, fecha: fechaFormateada });
    
    if (historial.length > 10) {
        historial.pop();
    }

    localStorage.setItem('historialBusquedas', JSON.stringify(historial));
}

function alternarHistorial() {
    const dropdown = document.getElementById('historial-dropdown');
    const tablaWrapper = document.getElementById('tablaContenedor');
    
    if (!dropdown) return;

    // Si la tabla está abierta, ciérrala para que no se superpongan
    if (tablaWrapper) tablaWrapper.style.display = "none";

    if (dropdown.style.display === "block") {
        dropdown.style.display = "none";
        sincronizarBotonesActivos();
        return;
    }

    const historial = JSON.parse(localStorage.getItem('historialBusquedas')) || [];
    dropdown.innerHTML = "";

    if (historial.length === 0) {
        dropdown.innerHTML = `<div class="sugerencia-item" style="color: gray; cursor: default;">No hay búsquedas recientes</div>`;
    } else {
        const headerDiv = document.createElement('div');
        headerDiv.className = 'sugerencia-item';
        headerDiv.style.fontWeight = 'bold';
        headerDiv.style.borderBottom = '1px solid #ddd';
        headerDiv.innerHTML = `<span>Búsquedas recientes</span> <i class="fa-solid fa-trash" id="limpiar-historial" title="Borrar historial" style="float: right; cursor: pointer; color: #dc3545;"></i>`;
        
        headerDiv.querySelector('#limpiar-historial').onclick = (e) => {
            e.stopPropagation();
            localStorage.removeItem('historialBusquedas');
            alternarHistorial();
        };
        dropdown.appendChild(headerDiv);

        historial.forEach(item => {
            const div = document.createElement('div');
            div.className = 'sugerencia-item';
            
            // Renderizamos la búsqueda y agregamos la fecha a la derecha de forma más pequeña
            div.innerHTML = `<span>${item.texto}</span> <small style="float: right; color: #888; font-size: 0.8em;">${item.fecha}</small>`;
            
            div.onclick = function() {
                const match = item.texto.match(/^(.*?)(?:\s*\((.*?)\))?$/);
                if (match) {
                    document.getElementById('busqueda').value = match[1].trim();
                    document.getElementById('altura').value = match[2] ? match[2].trim() : '';
                } else {
                    document.getElementById('busqueda').value = item.texto;
                }
                dropdown.style.display = "none";
                sincronizarBotonesActivos();
                ejecutarBusqueda();
            };
            dropdown.appendChild(div);
        });
    }

    dropdown.style.display = "block";
    sincronizarBotonesActivos();
}

document.querySelectorAll('.zona-chips span').forEach(chip => {
    chip.addEventListener('click', () => {
        const calleNombre = chip.getAttribute('data-calle');
        const inputBusqueda = document.getElementById('busqueda');
        
        if (inputBusqueda) {
            inputBusqueda.value = calleNombre;
            inputBusqueda.dispatchEvent(new Event('input'));
            inputBusqueda.scrollIntoView({ behavior: 'smooth', block: 'center' });
            inputBusqueda.focus();
        }
    });
});

document.addEventListener('click', function(e) {
    const sug1 = document.getElementById('sugerencias');
    const sug2 = document.getElementById('sugerencias-altura');
    const historialDropdown = document.getElementById('historial-dropdown');
    const btnHistorial = document.getElementById('btn-historial');

    if (sug1 && e.target.id !== 'busqueda') sug1.style.display = "none";
    if (sug2 && e.target.id !== 'altura') sug2.style.display = "none";
    
    if (historialDropdown && !historialDropdown.contains(e.target) && e.target !== btnHistorial && !btnHistorial.contains(e.target)) {
        historialDropdown.style.display = "none";
        sincronizarBotonesActivos();
    }
});