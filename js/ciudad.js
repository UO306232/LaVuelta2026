class Ciudad {
    constructor(nombre, pais, gentilicio) {
        this.nombre = nombre;
        this.pais = pais;
        this.gentilicio = gentilicio;

        this.poblacion = null;
        this.coordenadas = {
            latitud: null,
            longitud: null,
            altitud: null
        };
    }

    rellenarAtributos(poblacion, latitud, longitud, altitud) {
        this.poblacion = poblacion;
        this.coordenadas.latitud = latitud;
        this.coordenadas.longitud = longitud;
        this.coordenadas.altitud = altitud;
    }

    getCiudad() {
        return this.nombre;
    }

    getPais() {
        return this.pais;
    }

    getInformacionSecundaria() {
        let html = "<ul>";
        html += "<li>Gentilicio: " + this.gentilicio + "</li>";
        html += "<li>Población: " + this.poblacion.toLocaleString() + " habitantes</li>";
        html += "</ul>";
        return html;
    }

    escribeCoordenadas() {
        const primeraSeccion = document.querySelector("main section");

        if (primeraSeccion) {
            const parrafo = document.createElement("p");
            parrafo.textContent = "Coordenadas del punto central: Latitud " + this.coordenadas.latitud +
            "º, Longitud " + this.coordenadas.longitud + 
            "º, Altitud " + this.coordenadas.altitud + " metros.";

            primeraSeccion.appendChild(parrafo);
        } else {
            console.error("No se encontró ninguna etiqueta <section> en el documento HTML");
        }
    }

    getMeteorologia(latitud, longitud) {
        return $.ajax({
            url: "https://api.openweathermap.org/data/2.5/weather",
            method: "GET",
            data: {
                lat: latitud,
                lon: longitud,
                appid: "0e54e0c5695bb0a687f8bddabe989a78",
                mode: "xml",
                units: "metric"
            },
            dataType: "xml"
        });
    }

    procesarXML(datosXML) {
        const temperatura = $(datosXML).find("temperature").attr("value");
        const sensacionTermica = $(datosXML).find("feels_like").attr("value");
        const humedad = $(datosXML).find("humidity").attr("value");
        const presion = $(datosXML).find("pressure").attr("value");

        const velocidadViento = $(datosXML).find("wind speed").attr("value");
        const direccionViento = $(datosXML).find("wind direction").attr("name");

        const salidaSol = $(datosXML).find("city sun").attr("rise");
        const puestaSol = $(datosXML).find("city sun").attr("set");

        const icono = $(datosXML).find("weather").attr("icon");

        return {
            temperatura,
            sensacionTermica,
            humedad,
            presion,
            velocidadViento,
            direccionViento,
            salidaSol,
            puestaSol,
            icono
        };
    }

    mostrarMeteorologia(datos) {
        const seccion = $("<section></section>");

        const fecha = new Date();
        const dia = String(fecha.getDate()).padStart(2, "0");
        const mes = String(fecha.getMonth() + 1).padStart(2, "0");
        const anio = fecha.getFullYear();

        const encabezado = $("<h3></h3>");
        encabezado.text("El tiempo meteorológico hoy (" + dia + "/" + mes + "/" + anio + ")");
        seccion.append(encabezado);

        const imagen = $("<img>");
        imagen.attr("src", "https://openweathermap.org/img/wn/" + datos.icono + "@2x.png");
        imagen.attr("alt", "Icono del estado meteorológico actual");
        seccion.append(imagen);

        const lista = $("<ul></ul>");

        lista.append($("<li></li>").text("Temperatura: " + datos.temperatura + " °C"));
        lista.append($("<li></li>").text("Sensación térmica: " + datos.sensacionTermica + " °C"));
        lista.append($("<li></li>").text("Humedad: " + datos.humedad + " %"));
        lista.append($("<li></li>").text("Presión atmosférica: " + datos.presion + " hPa"));
        lista.append($("<li></li>").text("Velocidad del viento: " + datos.velocidadViento + " m/s"));
        lista.append($("<li></li>").text("Dirección del viento: " + datos.direccionViento));
        lista.append($("<li></li>").text("Salida del sol: " + datos.salidaSol));
        lista.append($("<li></li>").text("Puesta del sol: " + datos.puestaSol));

        seccion.append(lista);

        $("#datosMeteorologicos").empty().append(seccion);
    }
}

const miCiudad = new Ciudad("Cartagena", "España", "Cartagenero/a");
miCiudad.rellenarAtributos(222559, 37.598, -0.986, 67);

const nuevaSeccion = document.createElement("section");

const tituloH3 = document.createElement("h3");
tituloH3.textContent = miCiudad.getCiudad() + " (" + miCiudad.getPais() + ")";
nuevaSeccion.appendChild(tituloH3);

nuevaSeccion.insertAdjacentHTML("beforeend", miCiudad.getInformacionSecundaria());

const encabezadoH2 = document.querySelector("main h2");
if (encabezadoH2) {
    encabezadoH2.insertAdjacentElement("afterend", nuevaSeccion);
}

miCiudad.escribeCoordenadas();

miCiudad.getMeteorologia(37.598, -0.986)
    .done(function (datosXML) {
    const meteorologia = miCiudad.procesarXML(datosXML);
    miCiudad.mostrarMeteorologia(meteorologia);
    })
    .fail(function (jqXHR, textStatus, errorThrown) {
        console.error("Error al obtener meteorologia:", textStatus, errorThrown);
    });