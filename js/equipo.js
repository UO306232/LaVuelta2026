class Ciclista {
    constructor(nombre, apellidos, dorsal, fechaNacimiento, nacionalidad) {
        this.nombre = nombre;
        this.apellidos = apellidos;
        this.dorsal = dorsal;
        this.fechaNacimiento = fechaNacimiento;
        this.nacionalidad = nacionalidad;
    }

    getNombreCompleto() {
        return this.nombre + " - " + this.apellidos;
    }

    getDorsal() {
        return this.dorsal;
    }

    getInformacionAdicional() {
        return this.fechaNacimiento + ", " + this.nacionalidad;
    }
}

class Equipo {
    constructor(nombre, codigoUCI, pais) {
        this.nombre = nombre;
        this.codigoUCI = codigoUCI;
        this.pais = pais;

        this.director = null;
        this.categoria = null;
        this.paginaWeb = null;

        this.alineacion = [];
    }

    rellenarAtributos(director, categoria, paginaWeb) {
        this.director = director;
        this.categoria = categoria;
        this.paginaWeb = paginaWeb;
    }

    datosBasicos() {
        return this.nombre + " (" + this.codigoUCI + ")";
    }

    getPais() {
        return this.pais;
    }

    getInformacionSecundaria() {
        let html = "<ul>";
        html += "<li>Director: " + this.director + "</li>";
        html += "<li>Categoría: " + this.categoria + "</li>";
        html += "</ul>";
        return html;
    }

    getPaginaWeb() {
        const primeraSeccion = document.querySelector("main section");

        if (primeraSeccion) {
            const parrafo = document.createElement("p");
            const enlace = document.createElement("a");

            enlace.href = this.paginaWeb;
            enlace.textContent = "Ficha oficial del equipo en La Vuelta";
            enlace.target = "_blank";

            parrafo.appendChild(enlace);
            primeraSeccion.appendChild(parrafo);
        } else {
            console.error("No se encontró ninguna etiqueta <section> en el documento HTML");
        }
    }

    async leerEquipo() {
        try {
            const respuesta = await fetch("js/lavuelta.json");
            const datos = await respuesta.json();
            
            const equipoEncontrado = datos.equipos.find(eq => eq.codigo_uci === this.codigoUCI);

            if (equipoEncontrado && equipoEncontrado.corredores) {
                this.alinearCiclistas(equipoEncontrado.corredores);
            } else {
                console.error("No se encontró la plantilla de corredores para el equipo " + this.codigoUCI);
            }
        } catch (error) {
            console.error("Error al leer el archivo JSON:", error);
        }
    }

    alinearCiclistas(datosCiclistas) {
        this.alineacion = [];
        datosCiclistas.forEach(c => {
            const ciclista = new Ciclista(
                c.nombre,
                c.apellidos,
                c.dorsal,
                c.fecha_nacimiento,
                c.nacionalidad
            );
            this.alineacion.push(ciclista);
        });

        // Ordenar ascendentemente
        this.alineacion.sort((a, b) => a.getDorsal() - b.getDorsal());
    }

    mostrarAlineacion() {
        const main = document.querySelector("main");
        if (!main) return;

        const seccionAlineacion = document.createElement("section");
        const tituloAlineacion = document.createElement("h3");
        tituloAlineacion.textContent = "Alineación de corredores";
        seccionAlineacion.appendChild(tituloAlineacion);

        this.alineacion.forEach(ciclista => {
            const articulo = document.createElement("article");

            const imagen = document.createElement("img");
            imagen.src = "multimedia/ciclista_icon.png";
            imagen.alt = "Imagen de un ciclista";
            imagen.classList.add("imagen-ciclista");

            const h4 = document.createElement("h4");
            h4.textContent = "Dorsal " + ciclista.getDorsal() + ": " + ciclista.getNombreCompleto();

            const pInfo = document.createElement("p");
            pInfo.textContent = "Nacimiento y país: " + ciclista.getInformacionAdicional();

            articulo.appendChild(imagen);
            articulo.appendChild(h4);
            articulo.appendChild(pInfo);
            seccionAlineacion.appendChild(articulo);
        });

        main.appendChild(seccionAlineacion);
    }
}

const miEquipo = new Equipo("Bahrain Victorious", "TBV", "Baréin");
miEquipo.rellenarAtributos("Milan Eržen", "UCI WorldTeam", "https://www.lavuelta.es/es/equipo/TBV/bahrain-victorious");

const nuevaSeccionEquipo = document.createElement("section");

const tituloH3Equipo = document.createElement("h3");
tituloH3Equipo.textContent = miEquipo.datosBasicos() + " - " + miEquipo.getPais();
nuevaSeccionEquipo.appendChild(tituloH3Equipo);

nuevaSeccionEquipo.insertAdjacentHTML("beforeend", miEquipo.getInformacionSecundaria());

const encabezadoH2Equipo = document.querySelector("main h2");
if (encabezadoH2Equipo) {
    encabezadoH2Equipo.insertAdjacentElement("afterend", nuevaSeccionEquipo);
}

miEquipo.getPaginaWeb();

miEquipo.leerEquipo().then(() => {
    miEquipo.mostrarAlineacion();
});