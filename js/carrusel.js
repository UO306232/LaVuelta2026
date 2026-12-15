class Carrusel {
    constructor(busqueda) {
        this.busqueda = busqueda;
        this.actual = 0;
        this.maximo = 4;
    }

    getFotografias() {
        return $.ajax({
            url: "https://www.flickr.com/services/feeds/photos_public.gne",
            data: {
                format: "json",
                tags: this.busqueda
            },
            dataType: "jsonp",
            jsonp: "jsoncallback"
        });
    }

    procesarJSONFotografias(datosJSON) {
        this.fotografias = [];

        for (let i = 0; i <= this.maximo; i++) {
            const fotografia = {
                titulo: datosJSON.items[i].title,
                imagen: datosJSON.items[i].media.m
            };

            fotografia.imagen = fotografia.imagen.replace("_m.", "_z.");

            this.fotografias.push(fotografia);
        }
    }

    mostrarFotografias() {
        const articulo = $("<article></article>");
        const titulo = $("<h2></h2>").text("Instantaneas de LaVuelta");
        const imagen = $("<img>").attr({
            src: this.fotografias[this.actual].imagen,
            alt: this.fotografias[this.actual].titulo
        });

        articulo.append(titulo);
        articulo.append(imagen);

        $("main > section").before(articulo);

        setInterval(this.cambiarFotografia.bind(this), 3000);
    }

    cambiarFotografia() {
       this.actual++;

        if (this.actual > this.maximo) {
            this.actual = 0;
        }

        $("article img").attr({
            src: this.fotografias[this.actual].imagen,
            alt: this.fotografias[this.actual].titulo
        });
    }
}

$(document).ready(function () {
        const carrusel = new Carrusel("LaVuelta2026");
        
        carrusel.getFotografias().done(function (datosJSON) {
            carrusel.procesarJSONFotografias(datosJSON);
            carrusel.mostrarFotografias();
        });
});
