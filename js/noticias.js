class Noticias {
    constructor() {
        this.busqueda = "Vuelta ciclista a España 2026 Bahrain Victorious";
        this.url = "https://api.thenewsapi.com/v1/news/all";
    }

    buscar() {
        const parametros = new URLSearchParams({
            api_token: "i0ozeVKR0vzPAdmH7svFt2b2OTx9K0cuUWBf7ZcB",
            search: this.busqueda,
            language: "es",
            limit: 5
        });

    return fetch(`${this.url}?${parametros}`)
        .then(respuesta => {
            if (!respuesta.ok) {
                throw new Error("Error al obtener las noticias");
            }
            return respuesta.json();
        });
    }

    procesarInformacion(datosJSON) {
        const noticias = [];

        datosJSON.data.forEach(noticia => {
            noticias.push({
                titular: noticia.title,
                entradilla: noticia.description,
                enlace: noticia.url
            });
        });

        return noticias;
        }

    
    mostrarNoticias(noticias) {
        const contenedor = document.querySelector("main > section");

        noticias.forEach(noticia => {
            const titular = document.createElement("h3");
            titular.textContent = noticia.titular;

            const entradilla = document.createElement("p");
            entradilla.textContent = noticia.entradilla || "Sin descripción disponible.";

            const enlace = document.createElement("a");
            enlace.href = noticia.enlace;
            enlace.textContent = "Leer noticia";
            enlace.target = "_blank";
            enlace.rel = "noopener noreferrer";

            contenedor.append(titular, entradilla, enlace);
        });
    }

}

const noticiasApp = new Noticias();

noticiasApp.buscar()
    .then(datosJSON => {
        const noticias = noticiasApp.procesarInformacion(datosJSON);
        noticiasApp.mostrarNoticias(noticias);
    })
    .catch(error => {
        console.error("Error al cargar las noticias:", error);
    });