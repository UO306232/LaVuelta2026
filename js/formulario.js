class Formulario {
    constructor() {
        this.puntuacion = 0;
        this.usuario = "";
        this.dureza = "";
        this.descripcion = "";

        const miFormulario = document.querySelector("main form");
        if (miFormulario) {
            const botonSubmit = miFormulario.querySelector('button[type="submit"]');
            if (botonSubmit) {
                botonSubmit.addEventListener("click", (event) => {
                    event.preventDefault();
                    this.analizar(event);
                });
            }
        }
    }

    analizar(event) {
        this.puntuacion = 0;

        const form = event.target.closest("form");
        if (!form) return;

        const inputUsuario = form.querySelector('input[name="usuario"]');
        this.usuario = inputUsuario && inputUsuario.value.trim() !== "" ? inputUsuario.value : "Participante";

        const inputDureza = form.querySelector('input[name="dureza"]');
        this.dureza = inputDureza ? inputDureza.value : "No valorada";

        const inputDescripcion = form.querySelector('textarea[name="descripcion"]');
        this.descripcion = inputDescripcion && inputDescripcion.value.trim() !== "" ? inputDescripcion.value : "Sin descripción";
        
        const numEtapa = form.querySelector('input[name="numero-etapa"]');
        if (numEtapa && parseInt(numEtapa.value) === 11) {
            this.puntuacion++;
        }

        const fecha = form.querySelector('input[name="fecha"]');
        if (fecha && fecha.value === "2026-09-02") {
            this.puntuacion++;
        }

        const salida = form.querySelector('select[name="salida"]');
        if (salida && salida.value === "Cartagena") {
            this.puntuacion++;
        }

        const destino = form.querySelector('select[name="destino"]');
        if (destino && destino.value === "Lorca") {
            this.puntuacion++;
        }

        const tipoEtapa = form.querySelector('input[name="tipo_etapa"]:checked');
        if (tipoEtapa && (tipoEtapa.value === "llana")) {
            this.puntuacion++;
        }

        const hitos = form.querySelector('input[name="hitos"]:checked');
        if (hitos && hitos.value === "sprint") {
            this.puntuacion++;
        }

        const longitud = form.querySelector('input[name="longitud"]');
        if (longitud && parseFloat(longitud.value) === 153.8) {
            this.puntuacion++;
        }

        const desnivel = form.querySelector('input[name="desnivel"]');
        if (desnivel && parseInt(desnivel.value) === 1351) {
            this.puntuacion++;
        }

        this.calificar(form);
    }

    calificar(form) {
        const resultadoPrevio = document.querySelector(".mensaje-calificacion");
        if (resultadoPrevio) {
            resultadoPrevio.remove();
        }

        const parrafoResultado = document.createElement("p");
        parrafoResultado.className = "mensaje-calificacion";
        
        parrafoResultado.textContent = `${this.usuario} has obtenido ${this.puntuacion} puntos, la dureza que has asignado a la etapa es ${this.dureza} y tu descripción ${this.descripcion}`;

        form.insertAdjacentElement("afterend", parrafoResultado);
    }
}

const formularioApp = new Formulario();