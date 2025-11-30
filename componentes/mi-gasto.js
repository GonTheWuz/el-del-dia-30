const API_URL = "http://localhost:3000";

class MiGasto extends HTMLElement {
    constructor() {
        super();
        this.attachShadow({ mode: "open" });
    }

    set gasto(valor) {
        this._gasto = valor;
        this.render();
    }

    render() {
        this.shadowRoot.innerHTML = `
            <style>
                .gasto { border: 1px solid #ccc; padding: 5px; margin: 5px 0; }
                button { margin-left: 5px; }
                input, input[type="date"] { margin: 2px 0; width: 90%; }
            </style>
            <div class="gasto">
                <p>${this._gasto.descripcion} - ${this._gasto.valor} €</p>
                <p>Fecha: ${this._gasto.fechaFormateada || (this._gasto.fecha ? new Date(Number(this._gasto.fecha)).toLocaleDateString() : "Sin fecha")}</p>
                <button id="editar">Editar</button>
                <button id="borrar">Borrar</button>
            </div>
        `;

        // Botón Borrar
        this.shadowRoot.querySelector("#borrar").addEventListener("click", async() => {
            if (!confirm(`¿Borrar gasto "${this._gasto.descripcion}"?`)) return;

            try {
                const usuarioActual = window.usuarioActual;
                const res = await fetch(`${API_URL}/${usuarioActual}/${this._gasto.id}`, { method: "DELETE" });
                if (!res.ok) throw new Error("Error al borrar el gasto");

                this.dispatchEvent(new CustomEvent("actualizar-lista", { bubbles: true, composed: true }));
            } catch (err) {
                console.error(err);
                alert("No se pudo borrar el gasto.");
            }
        });

        // Botón Editar
        this.shadowRoot.querySelector("#editar").addEventListener("click", () => {
            const fechaISO = this._gasto.fecha ? new Date(Number(this._gasto.fecha)).toISOString().split("T")[0] : "";

            this.shadowRoot.innerHTML = `
                <style>
                    .gasto { border: 1px solid #ccc; padding: 5px; margin: 5px 0; }
                    button { margin-left: 5px; }
                    input, input[type="date"] { margin: 2px 0; width: 90%; }
                </style>
                <div class="gasto">
                    <input type="text" id="edit-descripcion" value="${this._gasto.descripcion}" />
                    <input type="number" id="edit-valor" value="${this._gasto.valor}" />
                    <input type="date" id="edit-fecha" value="${fechaISO}" />
                    <button id="guardar-cambios">Guardar</button>
                    <button id="cancelar">Cancelar</button>
                </div>
            `;

            // Guardar cambios
            this.shadowRoot.querySelector("#guardar-cambios").addEventListener("click", () => {
                const nuevaDesc = this.shadowRoot.querySelector("#edit-descripcion").value.trim();
                const nuevoValor = parseFloat(this.shadowRoot.querySelector("#edit-valor").value);
                const nuevaFecha = this.shadowRoot.querySelector("#edit-fecha").value;

                if (!nuevaDesc || isNaN(nuevoValor) || nuevoValor < 0 || !nuevaFecha) {
                    alert("Datos inválidos");
                    return;
                }

                this.dispatchEvent(new CustomEvent("editar-gasto", {
                    detail: {
                        id: this._gasto.id,
                        descripcion: nuevaDesc,
                        valor: nuevoValor,
                        fecha: new Date(nuevaFecha).getTime()
                    },
                    bubbles: true,
                    composed: true
                }));
            });

            // Cancelar edición
            this.shadowRoot.querySelector("#cancelar").addEventListener("click", () => this.render());
        });
    }
}

customElements.define("mi-gasto", MiGasto);