class Buscador {
    constructor() {
        this.lupa = document.querySelector("search label img");
        this.input = document.querySelector("search input");

        if (this.lupa) {
            this.lupa.addEventListener("click", this.buscar.bind(this));
        }

        if (this.input) {
            this.input.addEventListener("keypress", (event) => {
                if (event.key === "Enter") {
                    event.preventDefault();
                    this.buscar();
                }
            });
        }
    }

    limpiar_busqueda() {
        const marcas = document.querySelectorAll("mark");
        marcas.forEach(marca => {
            const nodoTexto = document.createTextNode(marca.textContent);
            marca.replaceWith(nodoTexto);
        });
        document.body.normalize();
    }

    buscar() {
        this.limpiar_busqueda();

        if (!this.input) return;
        const texto = this.input.value.trim();

        if (texto !== "") {
            const resultados = [];
            const regexp = new RegExp(texto, "gi");
            
            const treeWalker = document.createTreeWalker(
                document.querySelector("body"),
                NodeFilter.SHOW_TEXT
            );

            let nodoActual = treeWalker.nextNode();
            while (nodoActual) {
                if (
                    nodoActual.parentElement &&
                    nodoActual.parentElement.tagName !== "SCRIPT" &&
                    nodoActual.parentElement.tagName !== "STYLE" &&
                    (regexp.lastIndex = 0, regexp.test(nodoActual.textContent))
                ) {
                    resultados.push(nodoActual);
                }
                nodoActual = treeWalker.nextNode();
            }

            resultados.forEach(node => {
                const partes = node.textContent.split(new RegExp(`(${texto})`, 'gi'));

                node.replaceWith(...partes.map((parte, indice) => {
                    if (indice % 2 === 0) return document.createTextNode(parte);

                    const marca = document.createElement('mark');
                    marca.textContent = parte;
                    return marca;
                }));
            });

            const primeraCoincidencia = document.querySelector("mark");

            if (primeraCoincidencia) {
                primeraCoincidencia.scrollIntoView({
                    behavior: "smooth",
                    block: "center"
                });
            }
        }
    }
}

const buscadorApp = new Buscador();