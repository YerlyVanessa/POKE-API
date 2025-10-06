// 1. Selecciona los elementos del HTML
const namePokemon = document.getElementById("nombre_pokemon");
const imgPokemon = document.getElementById("img");

// 2. Función asíncrona para pedir datos a la API
const peticionAPI = async () => {
    // Hace la petición a la API de Pikachu
    const peticionGET = await fetch("https://pokeapi.co/api/v2/pokemon/pikachu");

    // Convierte la respuesta en JSON
    const datosPokemon = await peticionGET.json();

    // 3. Muestra el nombre y la imagen en el HTML
    // Guarda la URL de la imagen de alta calidad (dream_world)
    const imagenPicachu = datosPokemon.sprites.other.dream_world.front_default;
    // Pone la imagen en el tag <img>
    imgPokemon.src = imagenPicachu;
    
    // Guarda el nombre del Pokémon
    const nombrePicachu = datosPokemon.name;
    // Pone el nombre en el tag <h2>
    namePokemon.textContent = nombrePicachu;
};

// 4. Ejecuta la función al cargar la página
peticionAPI();