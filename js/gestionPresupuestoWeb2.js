import "../componentes/mi-gasto.js";
import "../componentes/formulario-gasto.js";

const contenedor = document.querySelector("#contenedor-gastos");
const totalGastosSpan = document.querySelector("#totalGastos");
const formUsuario = document.querySelector("#form-usuario");
const inputUsuario = document.querySelector("#usuario");

let usuarioActual = null;
window.usuarioActual = null;

// Cargar los gastos desde la API
async function cargarGastosServidor() {
    if (!usuarioActual) return;

    try {
        const res = await fetch(`http://localhost:3000/${usuarioActual}`);
        if (!res.ok) throw new Error("Error al obtener los gastos");

        const datos = await res.json();
        mostrarGastos(datos);
    } catch (err) {
        console.error(err);
        contenedor.innerHTML = "<p>Error al cargar los gastos.</p>";
        totalGastosSpan.textContent = "0.00";
    }
}

// Mostrar los gastos en pantalla
export function mostrarGastos(lista) {
    contenedor.innerHTML = "";

    lista.forEach(gasto => {
        const elemento = document.createElement("mi-gasto");
        elemento.gasto = {
            ...gasto,
            fechaFormateada: gasto.fecha ? new Date(Number(gasto.fecha)).toLocaleDateString() : "Sin fecha"
        };


        // Cada vez que se borre o actualice un gasto, recargamos la lista
        elemento.addEventListener("actualizar-lista", () => cargarGastosServidor());

        // Escuchar evento de edición de gasto
        elemento.addEventListener("editar-gasto", async(event) => {
            const { id, descripcion, valor, fecha } = event.detail;
            try {
                const res = await fetch(`http://localhost:3000/${usuarioActual}/${id}`, {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ descripcion, valor, fecha })
                });

                if (!res.ok) throw new Error("Error al actualizar el gasto");

                cargarGastosServidor();
            } catch (err) {
                console.error(err);
                alert("No se pudo actualizar el gasto.");
            }
        });


        contenedor.appendChild(elemento);
    });

    const total = lista.reduce((acc, g) => acc + g.valor, 0);
    totalGastosSpan.textContent = total.toFixed(2);
}

// Manejar selección de usuario
formUsuario.addEventListener("submit", e => {
    e.preventDefault();
    usuarioActual = inputUsuario.value.trim();
    window.usuarioActual = usuarioActual; // sincronizamos con el componente
    if (usuarioActual) cargarGastosServidor();
});

// Manejar evento de nuevo gasto desde el formulario
document.addEventListener("nuevo-gasto", async event => {
    if (!usuarioActual) return;

    const gasto = event.detail;

    try {
        const res = await fetch(`http://localhost:3000/${usuarioActual}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(gasto)
        });

        if (!res.ok) throw new Error("Error al crear el gasto");

        // Recargamos la lista después de añadir
        cargarGastosServidor();
    } catch (err) {
        console.error(err);
        alert("No se pudo añadir el gasto.");
    }
});