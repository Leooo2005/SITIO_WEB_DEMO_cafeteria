// =========================================
// 1. ROTACION DE LA TAZA (Scroll)
// =========================================
document.addEventListener('scroll', function() {
    let scrollPos = window.scrollY; // Cuánto hemos bajado en la pagina 
    const taza = document.getElementById('taza-magica');
    if(taza) {
        // La taza gira a los pixeles que bajamos 
        taza.style.transform = `rotate(${scrollPos * 0.15}deg)`;
    }
});

// =========================================
// 2. DETECTOR DE APARICIÓN (Intersection Observer)
// =========================================
const observador = new IntersectionObserver((entradas) => {
    entradas.forEach(entrada => {
        if(entrada.isIntersecting) {
            entrada.target.classList.add('aparecer-premium');
        }
    });
}, {
    threshold: 0.1 // Se activa cuando el 10% del elemento ya es visible
});

document.querySelectorAll('.oculto-premium').forEach((elemento) => {
    observador.observe(elemento);
});

// =========================================
// 3. SMART HEADER (Ocultar al bajar, mostrar al subir)
// =========================================
let ubicacionPrincipal = window.scrollY; 
const header = document.querySelector('header'); 

window.addEventListener('scroll', function() {
    let desplazamientoActual = window.scrollY; 

    if (ubicacionPrincipal >= desplazamientoActual) {
        header.classList.remove('header-escondido'); 
    } else {
        header.classList.add('header-escondido'); 
    }
    
    ubicacionPrincipal = desplazamientoActual; 
});

// =========================================
// 4. LÓGICA DEL MENÚ: FILTRADO Y ORDENAMIENTO
// =========================================
document.addEventListener('DOMContentLoaded', () => {

    const enlacesSidebar = document.querySelectorAll('.sidebar-categorias a');
    const tituloCategoria = document.getElementById('titulo-categoria-actual');
    const selectorOrden = document.getElementById('sort-precio');
    const gridProductos = document.getElementById('grid-productos');

    // Verificar si estamos en la página del menú (donde existe el grid)
    if (!gridProductos) return;

    let tarjetas = Array.from(document.querySelectorAll('.tarjeta-producto'));
    const ordenOriginal =[...tarjetas];
    let categoriaSeleccionada = 'todos';

    // 1. ESCUCHAR LOS CLICS EN EL MENÚ LATERAL
    enlacesSidebar.forEach(enlace => {
        enlace.addEventListener('click', (evento) => {
            evento.preventDefault();

            // Usamos currentTarget para asegurar que el clic agarre el enlace completo
            const enlaceClickeado = evento.currentTarget;

            enlacesSidebar.forEach(link => link.classList.remove('categoria-activa'));
            enlaceClickeado.classList.add('categoria-activa');

            tituloCategoria.textContent = enlaceClickeado.textContent;
            categoriaSeleccionada = enlaceClickeado.getAttribute('data-target');

            ejecutarFiltroYOrden();

            // SCROLL SUAVE HACIA ARRIBA
            const seccionMenu = document.querySelector('.contenedor-menu-interactivo');
            if(seccionMenu) {
                const posicionY = seccionMenu.getBoundingClientRect().top + window.scrollY - 130;
                window.scrollTo({
                    top: posicionY,
                    behavior: 'smooth'
                });
            }
        });
    });

    // 2. ESCUCHAR LOS CAMBIOS EN EL SELECTOR DE PRECIO
    if(selectorOrden) {
        selectorOrden.addEventListener('change', () => {
            ejecutarFiltroYOrden();
        });
    }

    // 3. LA FUNCIÓN QUE FILTRA Y MUESTRA
    function ejecutarFiltroYOrden() {
        let tarjetasVisibles = tarjetas.filter(tarjeta => {
            if (categoriaSeleccionada === 'todos') {
                return true;
            } else {
                return tarjeta.getAttribute('data-categoria') === categoriaSeleccionada;
            }
        });

        const ordenElegido = selectorOrden ? selectorOrden.value : 'defecto';

        if (ordenElegido === 'menor-mayor') {
            tarjetasVisibles.sort((a, b) => parseFloat(a.getAttribute('data-precio')) - parseFloat(b.getAttribute('data-precio')));
        } else if (ordenElegido === 'mayor-menor') {
            tarjetasVisibles.sort((a, b) => parseFloat(b.getAttribute('data-precio')) - parseFloat(a.getAttribute('data-precio')));
        } else if (ordenElegido === 'defecto') {
            tarjetasVisibles.sort((a, b) => ordenOriginal.indexOf(a) - ordenOriginal.indexOf(b));
        }

        // Ocultar todas las tarjetas primero
        tarjetas.forEach(t => t.style.display = 'none');

        // Mostrar solo las seleccionadas
        tarjetasVisibles.forEach(t => {
            t.style.display = '';
            gridProductos.appendChild(t);
        });
    }
});

// =========================================
// 5. VENTANA FLOTANTE (MODAL DE PRODUCTOS PREMIUM)
// =========================================
document.addEventListener('DOMContentLoaded', () => {
    
    // --- BASE DE DATOS DE BEBIDAS (AHORA CON "TIPO") ---
    // tipo: 'con_leche', 'sin_leche', 'frio', 'te'
    const dbBebidas = {
        "Cappuccino": { tipo: 'con_leche', tamaños: { "Corto": { cal: 70, precio: 3.50 }, "Alto": { cal: 100, precio: 4.50 }, "Grande": { cal: 140, precio: 5.25 }, "Venti": { cal: 200, precio: 6.00 } } },
        "Caffè Latte": { tipo: 'con_leche', tamaños: { "Corto": { cal: 100, precio: 3.80 }, "Alto": { cal: 150, precio: 4.80 }, "Grande": { cal: 190, precio: 5.60 }, "Venti": { cal: 250, precio: 6.20 } } },
        "Caffè Mixto": { tipo: 'con_leche', tamaños: { "Corto": { cal: 50, precio: 3.00 }, "Alto": { cal: 80, precio: 4.00 }, "Grande": { cal: 110, precio: 4.80 }, "Venti": { cal: 130, precio: 5.50 } } },
        
        "Espresso": { tipo: 'sin_leche', tamaños: { "Corto": { cal: 5, precio: 2.00 }, "Alto": { cal: 10, precio: 2.50 }, "Grande": { cal: 15, precio: 3.00 }, "Venti": { cal: 20, precio: 3.50 } } },
        "Caffè Americano": { tipo: 'sin_leche', tamaños: { "Corto": { cal: 5, precio: 2.50 }, "Alto": { cal: 10, precio: 3.00 }, "Grande": { cal: 15, precio: 3.50 }, "Venti": { cal: 20, precio: 4.00 } } },
        "Ristretto": { tipo: 'sin_leche', tamaños: { "Corto": { cal: 5, precio: 2.00 }, "Alto": { cal: 10, precio: 2.50 }, "Grande": { cal: 15, precio: 3.00 }, "Venti": { cal: 20, precio: 3.50 } } },
        
        "Cold Brew": { tipo: 'frio', tamaños: { "Corto": { cal: 5, precio: 4.00 }, "Alto": { cal: 5, precio: 5.00 }, "Grande": { cal: 5, precio: 5.80 }, "Venti": { cal: 5, precio: 6.50 } } },
        "Caffè Helado": { tipo: 'frio', tamaños: { "Corto": { cal: 10, precio: 3.50 }, "Alto": { cal: 15, precio: 4.50 }, "Grande": { cal: 15, precio: 5.00 }, "Venti": { cal: 20, precio: 5.50 } } },
        "Latte Frio": { tipo: 'frio', tamaños: { "Corto": { cal: 50, precio: 4.00 }, "Alto": { cal: 110, precio: 5.00 }, "Grande": { cal: 170, precio: 5.80 }, "Venti": { cal: 220, precio: 6.50 } } },
        "Frappuchino": { tipo: 'frio', tamaños: { "Corto": { cal: 170, precio: 5.00 }, "Alto": { cal: 230, precio: 6.00 }, "Grande": { cal: 380, precio: 7.00 }, "Venti": { cal: 560, precio: 8.00 } } },
        
        "Té Matcha": { tipo: 'te', incluye: "Té verde matcha puro de grado ceremonial...", tamaños: { "Corto": { cal: 5, precio: 3.90 }, "Alto": { cal: 7, precio: 4.90 }, "Grande": { cal: 9, precio: 5.90 }, "Venti": { cal: 12, precio: 6.90 } } },
        "Té de Canela": { tipo: 'te', incluye: "Infusión reconfortante de canela natural...", tamaños: { "Corto": { cal: 3, precio: 2.50 }, "Alto": { cal: 4, precio: 3.20 }, "Grande": { cal: 5, precio: 3.80 }, "Venti": { cal: 6, precio: 4.50 } } }
        // Agrega el resto de tés aquí...
    };

    // --- HTML PARA LAS BARRAS DESPLEGABLES ---
    const htmlConLeche = `
        <div class="opciones-personalizacion">
            <div class="grupo-select"><label>Grano de Café</label><select class="selector-premium select-extra" data-nombre="Grano"><option value="House Blend" data-costo="0">House Blend (Incluido)</option><option value="Origen Colombia" data-costo="1.25">Origen Colombia (+$1.25)</option><option value="Descafeinado" data-costo="0.75">Descafeinado (+$0.75)</option></select></div>
            <div class="grupo-select"><label>Tipo de Leche</label><select class="selector-premium select-extra" data-nombre="Leche"><option value="Entera" data-costo="0">Entera (Incluido)</option><option value="Semidescremada" data-costo="0">Semidescremada (+$0.00)</option><option value="Descremada" data-costo="0">Descremada (+$0.00)</option><option value="Almendras" data-costo="0.90">Almendras (+$0.90)</option><option value="Avena" data-costo="0.90">Avena (+$0.90)</option><option value="Soya" data-costo="0.80">Soya (+$0.80)</option><option value="Sin Lactosa" data-costo="0.50">Sin Lactosa (+$0.50)</option></select></div>
            <div class="grupo-select"><label>Temperatura</label><select class="selector-premium select-extra" data-nombre="Temperatura"><option value="Caliente" data-costo="0">Caliente (Incluido)</option><option value="Tibio" data-costo="0">Tibio (+$0.00)</option><option value="Extra Caliente" data-costo="0.30">Extra Caliente (+$0.30)</option></select></div>
            <div class="grupo-select"><label>Nivel de Espuma</label><select class="selector-premium select-extra" data-nombre="Espuma"><option value="Normal" data-costo="0">Normal (Incluido)</option><option value="Extra Espumoso" data-costo="0.40">Extra Espumoso (+$0.40)</option><option value="Poca Espuma" data-costo="0">Poca Espuma</option><option value="Sin Espuma" data-costo="0">Sin Espuma</option></select></div>
            <div class="grupo-select"><label>Estilo Espresso</label><select class="selector-premium select-extra" data-nombre="Espresso"><option value="Normal" data-costo="0">Normal (Incluido)</option><option value="Ristretto" data-costo="0">Ristretto Corto</option><option value="Shot Extra" data-costo="1.00">Shot Extra Fuerte (+$1.00)</option></select></div>
            <div class="grupo-select"><label>Sirope / Sabor</label><select class="selector-premium select-extra" data-nombre="Sirope"><option value="Sin Sirope" data-costo="0">Sin Sirope</option><option value="Vainilla" data-costo="0.75">Vainilla (+$0.75)</option><option value="Caramelo" data-costo="0.75">Caramelo (+$0.75)</option><option value="Avellana" data-costo="0.75">Avellana (+$0.75)</option></select></div>
        </div>`;

    const htmlSinLeche = `
        <div class="opciones-personalizacion">
            <div class="grupo-select"><label>Grano de Café</label><select class="selector-premium select-extra" data-nombre="Grano"><option value="House Blend" data-costo="0">House Blend (Incluido)</option><option value="Origen Colombia" data-costo="1.25">Origen Colombia (+$1.25)</option><option value="Descafeinado" data-costo="0.75">Descafeinado (+$0.75)</option></select></div>
            <div class="grupo-select"><label>Estilo Espresso</label><select class="selector-premium select-extra" data-nombre="Espresso"><option value="Normal" data-costo="0">Normal (Incluido)</option><option value="Ristretto" data-costo="0">Ristretto</option><option value="Shot Extra" data-costo="1.00">Shot Extra Fuerte (+$1.00)</option></select></div>
            <div class="grupo-select"><label>Sirope / Sabor</label><select class="selector-premium select-extra" data-nombre="Sirope"><option value="Sin Sirope" data-costo="0">Sin Sirope</option><option value="Vainilla" data-costo="0.75">Vainilla (+$0.75)</option><option value="Caramelo" data-costo="0.75">Caramelo (+$0.75)</option></select></div>
        </div>`;

    const htmlFrio = `
        <div class="opciones-personalizacion">
            <div class="grupo-select"><label>Grano de Café</label><select class="selector-premium select-extra" data-nombre="Grano"><option value="House Blend" data-costo="0">House Blend (Incluido)</option><option value="Origen Colombia" data-costo="1.25">Origen Colombia (+$1.25)</option></select></div>
            <div class="grupo-select"><label>Tipo de Leche</label><select class="selector-premium select-extra" data-nombre="Leche"><option value="Entera" data-costo="0">Entera (Incluido)</option><option value="Almendras" data-costo="0.90">Almendras (+$0.90)</option><option value="Avena" data-costo="0.90">Avena (+$0.90)</option></select></div>
            <div class="grupo-select"><label>Nivel de Hielo</label><select class="selector-premium select-extra" data-nombre="Hielo"><option value="Normal" data-costo="0">Normal (Incluido)</option><option value="Poco Hielo" data-costo="0">Poco Hielo</option><option value="Extra Hielo" data-costo="0">Extra Hielo</option></select></div>
            <div class="grupo-select"><label>Crema Batida</label><select class="selector-premium select-extra" data-nombre="Crema"><option value="Sin Crema" data-costo="0">Sin Crema</option><option value="Con Crema Batida" data-costo="0.80">Con Crema Batida (+$0.80)</option></select></div>
        </div>`;

    // --- VARIABLES GLOBALES DEL MODAL ---
    const modal = document.getElementById('modal-producto');
    const btnCerrar = document.querySelector('.cerrar-modal');
    const modalImg = document.getElementById('modal-img');
    const modalTitulo = document.getElementById('modal-titulo');
    const modalCalorias = document.getElementById('modal-calorias');
    const modalHeader = document.querySelector('.modal-header-pro');
    const seccionTamanos = document.getElementById('seccion-tamanos');
    const seccionIncluye = document.getElementById('seccion-incluye');
    const contenidoIncluye = document.getElementById('contenido-incluye');
    const btnsTamano = document.querySelectorAll('.btn-tamano');
    const btnAnadir = document.querySelector('.btn-anadir'); 

    const numeroWhatsApp = "593999999999"; // <-- CAMBIA ESTO POR TU NÚMERO
    let productoActual = "";
    let tamanoActual = "";
    let caloriasActuales = "";

    // 1. ABRIR MODAL
    document.querySelectorAll('.tarjeta-producto').forEach(tarjeta => {
        tarjeta.addEventListener('click', () => {
            const nombre = tarjeta.getAttribute('data-nombre') || tarjeta.querySelector('h3').innerText;
            const categoria = tarjeta.getAttribute('data-categoria');
            const imagenSrc = tarjeta.querySelector('img').src;
            const caloriasEstaticas = tarjeta.getAttribute('data-calorias') || "N/A";
            const precioEstatico = tarjeta.getAttribute('data-precio') || "0.00";
            const descripcionPan = tarjeta.getAttribute('data-descripcion') || "Deliciosa receta artesanal elaborada con los mejores ingredientes.";
            
            // --- NUEVO: Lee si es por unidad o bajo pedido desde el HTML ---
            const medidaAttr = tarjeta.getAttribute('data-medida');
            const textoMedida = medidaAttr ? ` <span style="font-size: 0.9rem; color: #999; font-style: italic; font-weight: normal;">(${medidaAttr})</span>` : "";
            // ---------------------------------------------------------------

            productoActual = nombre;
            modalImg.src = imagenSrc;
            modalTitulo.textContent = nombre;

            modalHeader.className = 'modal-header-pro';
            modalHeader.classList.add(`bg-${categoria}`, 'textura-premium');

            if (categoria === 'cafes' || categoria === 'tes') {
                seccionTamanos.style.display = 'block';
                seccionIncluye.style.display = 'block';

                const infoBebida = dbBebidas[nombre];
                
                if (infoBebida) {
                    // VERIFICAR QUÉ MOSTRAR SEGÚN EL TIPO DE BEBIDA
                    if(infoBebida.tipo === 'con_leche') {
                        seccionIncluye.querySelector('h3').innerText = "Personaliza tu Bebida";
                        contenidoIncluye.innerHTML = htmlConLeche;
                    } else if (infoBebida.tipo === 'sin_leche') {
                        seccionIncluye.querySelector('h3').innerText = "Personaliza tu Café";
                        contenidoIncluye.innerHTML = htmlSinLeche;
                    } else if (infoBebida.tipo === 'frio') {
                        seccionIncluye.querySelector('h3').innerText = "Personaliza tu Bebida Fría";
                        contenidoIncluye.innerHTML = htmlFrio;
                    } else if (infoBebida.tipo === 'te') {
                        seccionIncluye.querySelector('h3').innerText = "Ingredientes";
                        contenidoIncluye.innerHTML = `<p class="texto-premium-comida">${infoBebida.incluye}</p>`;
                    }
                    
                    // Asignar CALORÍAS Y PRECIO BASE a los botones de tamaño
                    btnsTamano.forEach((btn, index) => {
                        const nombresTamanos = ["Corto", "Alto", "Grande", "Venti"];
                        btn.setAttribute('data-cal', infoBebida.tamaños[nombresTamanos[index]].cal);
                        btn.setAttribute('data-precio-base', infoBebida.tamaños[nombresTamanos[index]].precio.toFixed(2));
                    });

                    // Activar eventos para que sume al cambiar los desplegables
                    document.querySelectorAll('.select-extra').forEach(select => {
                        select.addEventListener('change', actualizarPrecioTotal);
                    });

                    activarTamano(btnsTamano[1]); // Clic automático en tamaño "Alto"
                } 

            } else {
                // PANES Y POSTRES
                seccionTamanos.style.display = 'none';
                seccionIncluye.style.display = 'block'; 
                seccionIncluye.querySelector('h3').innerText = "Ingredientes y Preparación";
                contenidoIncluye.innerHTML = `<p class="texto-premium-comida">${descripcionPan}</p>`;
                
                // --- NUEVO: Aquí agregamos la variable ${textoMedida} para que se vea el "(por unidad)" ---
                modalCalorias.innerHTML = `<span class="precio-dinamico-dorado">$${precioEstatico}</span>${textoMedida} <span style="margin: 0 10px; color: #666;">|</span> ${caloriasEstaticas} calorías <span style="font-size: 0.8rem;">ⓘ</span>`;
                configurarBotonWhatsApp(nombre, null, precioEstatico);
            }

            modal.classList.add('modal-visible');
            document.body.style.overflow = 'hidden'; 
        });
    });

    // 2. LÓGICA DE SELECCIÓN DE TAMAÑO
    btnsTamano.forEach(btn => {
        btn.addEventListener('click', () => { activarTamano(btn); });
    });

    function activarTamano(btnActivo) {
        btnsTamano.forEach(b => b.classList.remove('activo'));
        btnActivo.classList.add('activo');
        
        tamanoActual = btnActivo.innerText.replace('\n', ' '); 
        caloriasActuales = btnActivo.getAttribute('data-cal');
        
        actualizarPrecioTotal(); // Calcula el precio base + extras
    }

    // 3. LA CALCULADORA MÁGICA (Suma Precio Base + Extras)
    function actualizarPrecioTotal() {
        const btnActivo = document.querySelector('.btn-tamano.activo');
        if(!btnActivo) return;

        let precioBase = parseFloat(btnActivo.getAttribute('data-precio-base'));
        let costoExtras = 0;
        let resumenExtrasWA = ""; // Para mandar a WhatsApp

        // Sumar todos los selects
        const selects = document.querySelectorAll('.select-extra');
        selects.forEach(select => {
            const opcionSeleccionada = select.options[select.selectedIndex];
            const costo = parseFloat(opcionSeleccionada.getAttribute('data-costo')) || 0;
            const nombreOpcion = opcionSeleccionada.value;
            const categoriaExtra = select.getAttribute('data-nombre');
            
            costoExtras += costo;

            // Si el cliente eligió algo diferente a lo normal, lo agregamos al resumen para WhatsApp
            if(costo > 0 || nombreOpcion !== "Normal" && nombreOpcion !== "House Blend" && nombreOpcion !== "Entera" && nombreOpcion !== "Caliente" && nombreOpcion !== "Sin Sirope" && nombreOpcion !== "Sin Crema") {
                resumenExtrasWA += `\n- ${categoriaExtra}: ${nombreOpcion}`;
            }
        });

        const precioTotal = (precioBase + costoExtras).toFixed(2);

        // Actualizar HTML
        modalCalorias.innerHTML = `
            <span class="precio-dinamico-dorado">$${precioTotal}</span> 
            <span style="margin: 0 10px; color: #666;">|</span>
            ${caloriasActuales} calorías <span style="font-size: 0.8rem;">ⓘ</span>
        `;

        configurarBotonWhatsApp(productoActual, tamanoActual, precioTotal, resumenExtrasWA);
    }

    // 4. FUNCIÓN DEL ENLACE DE WHATSAPP
    function configurarBotonWhatsApp(producto, tamano, precioTotal, extrasTexto = "") {
        let mensaje = `*¡Hola Black Summit!* Quiero reservar el siguiente pedido:\n\n`;
        mensaje += `☕ *Producto:* ${producto}\n`;
        if (tamano) mensaje += `📏 *Tamaño:* ${tamano}\n`;
        
        if (extrasTexto !== "") {
            mensaje += `✨ *Personalización:* ${extrasTexto}\n`;
        }
        
        mensaje += `\n💰 *Total Estimado:* $${precioTotal}`;
        
        const enlaceWA = `https://wa.me/${numeroWhatsApp}?text=${encodeURIComponent(mensaje)}`;
        
        btnAnadir.innerHTML = 'Reservar por WhatsApp';
        btnAnadir.style.backgroundColor = '#25D366'; 
        btnAnadir.style.color = 'white';
        btnAnadir.onclick = () => window.open(enlaceWA, '_blank');
    }

    // 5. CERRAR EL MODAL
    function cerrarModal() {
        modal.classList.remove('modal-visible');
        document.body.style.overflow = 'auto'; 
    }

    btnCerrar.addEventListener('click', cerrarModal);
    modal.addEventListener('click', (e) => {
        if (e.target === modal) { cerrarModal(); }
    });
});

// =========================================
// 6. LÓGICA DE RESERVAS (ENVIAR A WHATSAPP)
// =========================================
document.addEventListener('DOMContentLoaded', () => {
    const formReserva = document.getElementById('formulario-reserva');
    
    if(formReserva) {
        formReserva.addEventListener('submit', function(evento) {
            evento.preventDefault(); // Evita que la página se recargue

            // Recolectar datos
            const nombre = document.getElementById('res-nombre').value;
            const sede = document.getElementById('res-sede').value;
            const fecha = document.getElementById('res-fecha').value;
            const hora = document.getElementById('res-hora').value;
            const personas = document.getElementById('res-personas').value;
            const notas = document.getElementById('res-notas').value;

            // TU NÚMERO DE WHATSAPP (Pendiente)
            const numWhatsAppReserva = "593999999999"; 

            // Construir el mensaje de la reserva
            let mensajeReserva = `*¡Hola Black Summit!* ☕ Quiero hacer una reserva de mesa:\n\n`;
            mensajeReserva += `👤 *Nombre:* ${nombre}\n`;
            mensajeReserva += `📍 *Ubicación:* ${sede}\n`;
            mensajeReserva += `📅 *Fecha:* ${fecha}\n`;
            mensajeReserva += `⏰ *Hora:* ${hora}\n`;
            mensajeReserva += `👥 *Personas:* ${personas}\n`;
            
            if(notas.trim() !== "") {
                mensajeReserva += `📝 *Petición especial:* ${notas}\n`;
            }

            mensajeReserva += `\nQuedo atento a su confirmación. ¡Gracias!`;

            // Crear el link y abrirlo
            const enlaceReservaWA = `https://wa.me/${numWhatsAppReserva}?text=${encodeURIComponent(mensajeReserva)}`;
            window.open(enlaceReservaWA, '_blank');
        });
    }
});

// ===================================
// 7. MENÚ HAMBURGUESA PARA CELULARES
// ===================================

document.addEventListener('DOMContentLoaded', () => {
    const menuToggle = document.getElementById('menu-toggle');
    const menuPrincipal = document.querySelector('.menu-principal');

    if (menuToggle && menuPrincipal) {
        menuToggle.addEventListener('click', () => {
            menuPrincipal.classList.toggle('activo'); // Muestra/Oculta el menú
            
            // Cambia el icono de ☰ a ✖
            if (menuPrincipal.classList.contains('activo')) {
                menuToggle.innerHTML = '✖';
            } else {
                menuToggle.innerHTML = '☰';
            }
        });
    }
});