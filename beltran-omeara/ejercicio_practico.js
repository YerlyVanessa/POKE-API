//==================================================
// EJERCICIO PRÁCTICO: LÓGICA CON ID Y DATOS AMPLIADOS
//==================================================

// 1. SELECCIÓN DE ELEMENTOS (Helper function para acortar document.getElementById)
const $ = (id) => document.getElementById(id); 

// Elementos de la tarjeta (Parte I: Nombre e Imagen)
const tarjetaPokemonEl = $("pokemonCard");
const tituloTarjetaEl = $("cardTitle");
const nombreResultadoEl = $("result_name");
const imagenResultadoEl = $("result_img");

// Elementos ADICIONALES para el Ejercicio Práctico (Parte II: ID, Peso, Altura, Habilidades)
const idResultadoEl = $("result_id");
const alturaResultadoEl = $("result_height");
const pesoResultadoEl = $("result_weight");
const habilidadesResultadoEl = $("result_abilities");

// Elementos del buscador
const inputBuscar = $("inputPokemon");
const botonBuscar = $("btnBuscar");
const mensajeEstadoEl = $("statusMessage");

// 2. FUNCIÓN DE UTILIDAD: Obtener Datos de la API
// Esta función ahora acepta tanto nombre (string) como ID (number o string de number)
const obtenerDatosPokemon = async (terminoBusqueda) => {
    // La API de Pokémon acepta nombres o ID numéricos en minúsculas en el endpoint
    const url = `https://pokeapi.co/api/v2/pokemon/${terminoBusqueda.toLowerCase()}`;
    
    // Inicia la petición HTTP
    const respuesta = await fetch(url);

    // Manejo de error si el Pokémon no se encuentra (código de estado 404, por ejemplo)
    if (!respuesta.ok) { 
        throw new Error("¡Pokémon no encontrado! Verifique el nombre o el ID.");
    }

    // Devuelve los datos JSON
    return respuesta.json(); 
};

// 3. FUNCIÓN DE UTILIDAD: Mostrar Pokémon en la Tarjeta (IMPLEMENTACIÓN MEJORADA)
const mostrarPokemonEnTarjeta = (datos) => {
    // A. Mostrar datos básicos
    tituloTarjetaEl.textContent = `¡${datos.name} Encontrado!`; 
    nombreResultadoEl.textContent = datos.name;

    // Imagen: Prioriza la de alta calidad (dream_world) o usa una por defecto
    imagenResultadoEl.src = datos.sprites.other.dream_world.front_default || datos.sprites.front_default;
    imagenResultadoEl.alt = "Imagen de " + datos.name;

    // B. Mostrar datos adicionales REQUERIDOS
    idResultadoEl.textContent = datos.id;
    // La altura y el peso vienen en decímetros (dm) y hectogramos (hg). Se dividen por 10 para metros (m) y kilogramos (kg).
    alturaResultadoEl.textContent = (datos.height / 10).toFixed(1) + " m";
    pesoResultadoEl.textContent = (datos.weight / 10).toFixed(1) + " kg";

    // C. Mostrar Habilidades (Limpiar y reconstruir la lista <ul>)
    habilidadesResultadoEl.innerHTML = ''; // Limpia la lista anterior
    
    if (datos.abilities && datos.abilities.length > 0) {
        datos.abilities.forEach(item => {
            const li = document.createElement('li');
            // item.ability.name contiene el nombre de la habilidad
            li.textContent = item.ability.name; 
            habilidadesResultadoEl.appendChild(li);
        });
    } else {
        const li = document.createElement('li');
        li.textContent = 'No tiene habilidades listadas.';
        habilidadesResultadoEl.appendChild(li);
    }


    // Asegura que la tarjeta esté visible
    tarjetaPokemonEl.style.display = 'block'; 
};

// 4. FUNCIÓN DE UTILIDAD: Actualizar Estado de UI (Carga y Errores)
const actualizarEstadoUI = (cargando, mensaje = "") => {
    mensajeEstadoEl.textContent = mensaje;
    botonBuscar.disabled = cargando; // Deshabilita el botón

    if (cargando) {
        tituloTarjetaEl.textContent = "Buscando...";
        nombreResultadoEl.textContent = "Cargando...";
        // Limpia los campos mientras carga
        imagenResultadoEl.src = ""; 
        idResultadoEl.textContent = '---';
        alturaResultadoEl.textContent = '---';
        pesoResultadoEl.textContent = '---';
        habilidadesResultadoEl.innerHTML = '<li>---</li>'; 
        
        nombreResultadoEl.classList.add('loading'); // Opcional: animación de carga
        tarjetaPokemonEl.style.display = 'block';
    } else {
        nombreResultadoEl.classList.remove('loading'); 
    }
};

// 5. FUNCIÓN PRINCIPAL: Buscar Pokémon (Maneja el input del usuario)
const buscarPokemon = async () => {
    // La variable 'busqueda' puede ser un nombre o un ID.
    const busqueda = inputBuscar.value.trim();

    if (!busqueda) {
        actualizarEstadoUI(false, "Escribe un nombre o ID para buscar.");
        return;
    }
    
    // Aquí es donde se aprovechó la estructura de la API: 
    // Como la API acepta el ID o el nombre en el mismo endpoint, 
    // no necesitamos una lógica extra de validación del tipo.
    try {
        actualizarEstadoUI(true, `Buscando a ${busqueda}...`);
        
        // Llama a la función principal con el valor del input
        const datos = await obtenerDatosPokemon(busqueda);
        
        // Muestra todos los datos (básicos y ampliados)
        mostrarPokemonEnTarjeta(datos);
        
        actualizarEstadoUI(false, `¡${datos.name} (ID: ${datos.id}) encontrado!`);
        inputBuscar.value = ''; // Limpia el input
    } catch (error) {
        // Manejo de errores (404 o red)
        tituloTarjetaEl.textContent = "Error de Búsqueda";
        nombreResultadoEl.textContent = "No se pudo encontrar el Pokémon.";
        actualizarEstadoUI(false, error.message || "Error desconocido.");
    }
};

// 6. CARGA INICIAL (Pikachu por defecto)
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
        // Asegura que el botón se habilite al final
        botonBuscar.disabled = false;
        nombreResultadoEl.classList.remove('loading');
    }
};

// 7. EVENT LISTENERS
// Carga inicial al cargar el documento
document.addEventListener('DOMContentLoaded', cargarPokemonPorDefecto);

// Evento de clic en el botón
botonBuscar.addEventListener('click', buscarPokemon);

// Evento de tecla 'Enter' en el input
inputBuscar.addEventListener('keyup', (e) => {
    if (e.key === 'Enter') {
        buscarPokemon();
    }
});