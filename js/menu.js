class Menu {
    constructor() {
        this.boton = document.querySelector("header > button");
        this.menu = document.querySelector("header > nav");

        if (this.boton && this.menu) {
            this.boton.addEventListener("click", this.desplegar.bind(this));
        }
    }

    desplegar() {
        this.menu.classList.toggle("abierto");

        const estaAbierto = this.menu.classList.contains("abierto");

        this.boton.textContent = estaAbierto ? "x" : "☰";

        this.boton.setAttribute("aria-expanded", estaAbierto ? "true" : "false");
    }
}

const menuApp = new Menu();