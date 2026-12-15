class Etapa {
    constructor() {
        this.xml = null;

        document.querySelector("#archivoXML").addEventListener("change", () => {
            this.cargarArchivo();
        });
    }

    cargarArchivo() {
        const archivo = document.querySelector("#archivoXML").files[0];

        if (archivo) {
            const lector = new FileReader();

            lector.onload = () => {
                this.xml = lector.result;
                this.procesarXML();
            };

            lector.readAsText(archivo);
        }
    }

    procesarXML() {
        const parser = new DOMParser();
        this.documentoXML = parser.parseFromString(this.xml, "application/xml");

        var cargadorKML = new CargadorKML();

        this.actualizarTitulo();
        this.generarInformacionGeneral();
        this.generarClasificaciones();
        this.generarMultimedia();
        this.generarAltimetria();
        this.limpiarSelector();

        cargadorKML.leerArchivoKML();
    }

    actualizarTitulo() {
        const espacioNombres = "http://www.uniovi.es";

        const numero = this.documentoXML.getElementsByTagNameNS(espacioNombres, "numEtapa")[0].textContent.trim();
        const salida = this.documentoXML.getElementsByTagNameNS(espacioNombres, "ciudadOrigen")[0].textContent.trim();
        const meta = this.documentoXML.getElementsByTagNameNS(espacioNombres, "ciudadDestino")[0].textContent.trim();
        const fecha = this.documentoXML.getElementsByTagNameNS(espacioNombres, "fechaEtapa")[0].textContent.trim();

        document.querySelector("main h2").textContent =
            "Etapa " + numero + ": " + salida + " a " + meta + " (" + fecha + ")";
    }


    generarInformacionGeneral() {
        const espacioNombres = "http://www.uniovi.es";

        const obtener = (nombre) =>
            this.documentoXML.getElementsByTagNameNS(espacioNombres, nombre)[0];

        const etapa = obtener("longitudEtapa");
        const desnivel = obtener("desnivelEtapa");
        const salida = obtener("lugarSalida");
        const meta = obtener("lugarMeta");
        const tiempo = obtener("tiempoGanador");

        const seccion = document.createElement("section");

        const titulo = document.createElement("h3");
        titulo.textContent = "Datos";
        seccion.appendChild(titulo);

        const lista = document.createElement("ul");

        const duracion = tiempo.textContent.trim().replace("PT", "").replace("H", " h ").replace("M", " min ").replace("S", " s");

        const datos = [
            "Longitud: " + etapa.getAttribute("distance") + " " + etapa.getAttribute("measure"),
            "Desnivel: " + desnivel.getAttribute("height") + " " + desnivel.getAttribute("measure"),
            "Coordenadas de salida: longitud " + salida.getAttribute("longitud") +
                ", latitud " + salida.getAttribute("latitud"),
            "Coordenadas de meta: longitud " + meta.getAttribute("longitud") +
                ", latitud " + meta.getAttribute("latitud"),
            "Tiempo del ganador: " + duracion
        ];

        datos.forEach(dato => {
            const elemento = document.createElement("li");
            elemento.textContent = dato;
            lista.appendChild(elemento);
        });

        seccion.appendChild(lista);
        document.querySelector("main h2").after(seccion);


        const tituloReferencias = document.createElement("h4");
        tituloReferencias.textContent = "Referencias";
        seccion.appendChild(tituloReferencias);

        const listaReferencias = document.createElement("ul");

        const referencias = this.documentoXML.getElementsByTagNameNS(
            espacioNombres, "referencia"
        );

        for (const referencia of referencias) {
            const elemento = document.createElement("li");
            const enlace = document.createElement("a");

            enlace.href = referencia.textContent.trim();
            enlace.textContent = referencia.textContent.trim();
            enlace.target = "_blank";

            elemento.appendChild(enlace);
            listaReferencias.appendChild(elemento);
        }

        seccion.appendChild(listaReferencias);
    }


    generarClasificaciones() {
        const espacioNombres = "http://www.uniovi.es";

        const seccion = document.createElement("section");

        const titulo = document.createElement("h3");
        titulo.textContent = "Clasificaciones";
        seccion.appendChild(titulo);

        const clasificaciones = [
            { nombre: "Clasificación de la etapa", etiqueta: "clasificacionEtapa", elemento: "corredor" },
            { nombre: "Clasificación general", etiqueta: "clasificacionGeneral", elemento: "corredor" },
            { nombre: "Clasificación general por equipos", etiqueta: "clasificacionEquipos", elemento: "equipo" }
        ];

        clasificaciones.forEach(clasificacion => {
            const subtitulo = document.createElement("h4");
            subtitulo.textContent = clasificacion.nombre;
            seccion.appendChild(subtitulo);

            const lista = document.createElement("ol");

            const participantes = this.documentoXML.getElementsByTagNameNS(
                espacioNombres, clasificacion.etiqueta
            )[0].getElementsByTagNameNS(espacioNombres, clasificacion.elemento);

            for (const participante of participantes) {
                const elemento = document.createElement("li");
                elemento.textContent = participante.textContent.trim() +
                    " (diferencia: " + participante.getAttribute("diferencia") + ")";
                lista.appendChild(elemento);
            }

            seccion.appendChild(lista);
        });

        document.querySelector("main section:last-of-type").after(seccion);
    }


    generarMultimedia() {
        const espacioNombres = "http://www.uniovi.es";

        const seccion = document.createElement("section");

        const titulo = document.createElement("h3");
        titulo.textContent = "Multimedia";
        seccion.appendChild(titulo);

        const fotografias = this.documentoXML.getElementsByTagNameNS(
            espacioNombres, "fotografia"
        );

        for (const fotografia of fotografias) {
            const imagen = document.createElement("img");
            imagen.src = fotografia.textContent.trim();
            imagen.alt = "Fotografía de la etapa";
            imagen.style.maxWidth = "100%";
            seccion.appendChild(imagen);
        }

        const videos = this.documentoXML.getElementsByTagNameNS(
            espacioNombres, "video"
        );

        for (const video of videos) {
            const elementoVideo = document.createElement("video");
            elementoVideo.src = video.textContent.trim();
            elementoVideo.controls = true;
            elementoVideo.style.maxWidth = "100%";
            seccion.appendChild(elementoVideo);
        }

        const podcasts = this.documentoXML.getElementsByTagNameNS(
            espacioNombres, "podcast"
        );

        for (const podcast of podcasts) {
            const audio = document.createElement("audio");
            audio.src = podcast.textContent.trim();
            audio.controls = true;
            seccion.appendChild(audio);
        }

        document.querySelector("main section:last-of-type").after(seccion);
    }


    generarAltimetria() {
        const seccion = document.createElement("section");

        const titulo = document.createElement("h3");
        titulo.textContent = "Altimetría";
        seccion.appendChild(titulo);

        const imagen = document.createElement("img");
        imagen.src = "xml/altimetria.svg";
        imagen.alt = "Gráfico de altimetría de la etapa";

        seccion.appendChild(imagen);

        document.querySelector("main").appendChild(seccion);
    }


    limpiarSelector() {
        document.querySelector("label[for='archivoXML']").remove();
        document.querySelector("#archivoXML").remove();
    }
}

new Etapa();

class CargadorKML {
    constructor() {
        this.ruta_kml = "xml/etapa.kml";
        this.xml = null;
        this.puntos_kml = [];
        this.salida = null;
    }

    leerArchivoKML() {
        fetch(this.ruta_kml)
            .then(respuesta => respuesta.text())
            .then(datos => {
                this.xml = datos;
                this.procesarArchivoKML();
                this.insertarCapaKML();
            });
    }

    
    procesarArchivoKML() {
        var parser = new DOMParser();
        var documento = parser.parseFromString(this.xml, "application/xml");

        var linea = documento.getElementsByTagName("LineString")[0];
        var coordenadas = linea.getElementsByTagName("coordinates")[0]
            .textContent.trim().split(/\s+/);

        for (var i = 0; i < coordenadas.length; i++) {
            var valores = coordenadas[i].split(",");

            var punto = [
                parseFloat(valores[1]),
                parseFloat(valores[0])
            ];

            this.puntos_kml.push(punto);
        }

        this.salida = this.puntos_kml[0];
    }


    insertarCapaKML() {
        $("main > section").last().append("<h3>Mapa dinámico</h3>");
        $("main > section").last().append("<div id='mapa'></div>");

        var mapa = L.map("mapa");

        L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
            attribution: "&copy; OpenStreetMap contributors"
        }).addTo(mapa);

        L.marker(this.salida).addTo(mapa);

        var recorrido = L.polyline(this.puntos_kml, {
            color: "red"
        }).addTo(mapa);

        mapa.fitBounds(recorrido.getBounds());
    }
}