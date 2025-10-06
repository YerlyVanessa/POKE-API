// 1. SELECCIÓN DE ELEMENTOS (Helper function)
const $ = (id) => document.getElementById(id); 

// Variables de la única tarjeta
const tarjetaPokemonEl = $("pokemonCard");
const tituloTarjetaEl = $("cardTitle");
const nombreResultadoEl = $("result_name");
const imagenResultadoEl = $("result_img");

// Variables del buscador
const inputBuscar = $("inputPokemon");
const botonBuscar = $("btnBuscar");
const mensajeEstadoEl = $("statusMessage");

// 2. FUNCIÓN DE UTILIDAD: Obtener Datos de la API
const obtenerDatosPokemon = async (nombre) => {
    // Convierte a minúsculas para la búsqueda en la API
    const url = `https://pokeapi.co/api/v2/pokemon/${nombre.toLowerCase()}`;
    const respuesta = await fetch(url);

    // Manejo de error si el Pokémon no se encuentra (respuesta HTTP no exitosa)
    if (!respuesta.ok) { 
        throw new Error("¡Pokémon no encontrado! Verifique el nombre.");
    }

    return respuesta.json(); // Devuelve los datos JSON
};

// 3. FUNCIÓN DE UTILIDAD: Mostrar Pokémon en la Tarjeta
const mostrarPokemonEnTarjeta = (datos) => {
    // Título y Nombre
    tituloTarjetaEl.textContent = "¡Pokémon Encontrado!"; 
    nombreResultadoEl.textContent = datos.name;

    // Imagen: Prioriza la de alta calidad (dream_world) o usa una por defecto
    imagenResultadoEl.src = datos.sprites.other.dream_world.front_default || datos.sprites.front_default;
    imagenResultadoEl.alt = "Imagen de " + datos.name;

    // Muestra la tarjeta si estaba oculta
    tarjetaPokemonEl.style.display = 'block'; 
};

// 4. FUNCIÓN DE UTILIDAD: Actualizar Estado de UI (Carga y Errores)
const actualizarEstadoUI = (cargando, mensaje = "") => {
    mensajeEstadoEl.textContent = mensaje;
    botonBuscar.disabled = cargando; // Deshabilita el botón

    if (cargando) {
        tituloTarjetaEl.textContent = "Buscando...";
        nombreResultadoEl.textContent = "Cargando...";
        imagenResultadoEl.src = ""; // Limpia la imagen
        nombreResultadoEl.classList.add('loading'); // Aplica animación de carga
        tarjetaPokemonEl.style.display = 'block';
    } else {
        nombreResultadoEl.classList.remove('loading'); // Quita animación
    }
};

// 5. FUNCIÓN PRINCIPAL: Buscar Pokémon (Maneja el input del usuario)
const buscarPokemon = async () => {
    const nombre = inputBuscar.value.trim();

    if (!nombre) {
        actualizarEstadoUI(false, "Escribe un nombre o ID para buscar.");
        return;
    }
    
    // **VALIDACIÓN DE BÚSQUEDA POR ID (AQUÍ ES DONDE FALLA LA MEJORA)**
    // El código original sólo permite nombres (string)
    if (!isNaN(nombre) && isFinite(nombre)) {
         actualizarEstadoUI(false, "La búsqueda por ID numérico no está implementada en esta versión.");
         return; 
    }

    try {
        actualizarEstadoUI(true, "Buscando...");
        const datos = await obtenerDatosPokemon(nombre);
        mostrarPokemonEnTarjeta(datos);
        actualizarEstadoUI(false, `¡${datos.name} encontrado!`);
        inputBuscar.value = ''; // Limpia el input
    } catch (error) {
        // Manejo de errores de red o no encontrado
        tituloTarjetaEl.textContent = "Error de Búsqueda";
        nombreResultadoEl.textContent = "No se pudo encontrar el Pokémon.";
        actualizarEstadoUI(false, error.message || "Error desconocido.");
    }
};

// 6. CARGA INICIAL (Pikachu)
const cargarPokemonPorDefecto = async () => {
    actualizarEstadoUI(true);
    try {
        const datos = await obtenerDatosPokemon("pikachu");
        mostrarPokemonEnTarjeta(datos);
        tituloTarjetaEl.textContent = "Pokémon Inicial (Pikachu)"; 
    } catch (error) {
        tituloTarjetaEl.textContent = "Error de Carga";
        nombreResultadoEl.textContent = "No se pudo cargar el Pokémon inicial.";
        actualizarEstadoUI(false, error.message || "Error desconocido al cargar.");
    } finally {
        // Se asegura de quitar la animación y habilitar el botón al final
        nombreResultadoEl.classList.remove('loading');
        botonBuscar.disabled = false;
    }
};

// 7. EVENT LISTENERS
document.addEventListener('DOMContentLoaded', cargarPokemonPorDefecto);

botonBuscar.addEventListener('click', buscarPokemon);

inputBuscar.addEventListener('keyup', (e) => {
    if (e.key === 'Enter') {
        buscarPokemon();
    }
});