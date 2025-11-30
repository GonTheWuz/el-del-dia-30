import { CrearGasto } from "../js/gestionPresupuesto.js";

class FormularioGasto extends HTMLElement {
    constructor() {
        super();
        this.attachShadow({ mode: "open" });
        this.render();
    }

    render() {
        this.shadowRoot.innerHTML = `
            <style>
                form { display: flex; gap: 10px; margin: 10px 0; }
                input { flex: 1; }
            </style>

            <form>
                <input type="text" id="descripcion" placeholder="Descripción" required>
                <input type="number" id="valor" placeholder="Valor (€)" required>
                <button type="submit">Añadir</button>
            </form>
        `;

        this.shadowRoot.querySelector("form").addEventListener("submit", e => {
            e.preventDefault();

            const desc = this.shadowRoot.querySelector("#descripcion").value.trim();
            const val = parseFloat(this.shadowRoot.querySelector("#valor").value);

            if (!desc || isNaN(val) || val <= 0) {
                alert("Introduce una descripción y un valor válido.");
                return;
            }

            const nuevo = new CrearGasto(desc, val);

            // Emitimos un evento para que web2.js haga POST a la API
            this.dispatchEvent(new CustomEvent("nuevo-gasto", {
                detail: {
                    descripcion: nuevo.descripcion,
                    valor: nuevo.valor,
                    fecha: nuevo.fecha || Date.now(), // fallback en caso de que falte
                    etiquetas: nuevo.etiquetas
                },
                bubbles: true,
                composed: true
            }));


            e.target.reset();
        });
    }
}

customElements.define("formulario-gasto", FormularioGasto);