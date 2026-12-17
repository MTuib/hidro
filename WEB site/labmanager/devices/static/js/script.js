let chart = null;
let ultimaTaula = 0;
let ultimaGrafica = 0;

function mostrarError(container, message) {
    const paragraph = document.createElement("p");
    paragraph.setAttribute("role", "alert");
    paragraph.textContent = message;
    container.replaceChildren(paragraph);
}

function urlDades(kind, projectId, deviceId, magnitud, dataInici, dataFinal, page) {
    const params = new URLSearchParams();
    if (magnitud) params.set("magnitud", magnitud);
    if (dataInici) params.set("data_inici", dataInici);
    if (dataFinal) params.set("data_final", dataFinal);
    if (page) params.set("page", page);
    return `/project/${projectId}/${deviceId}/${kind}/?${params}`;
}

async function consultar(url, format) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 30000);
    try {
        const response = await fetch(url, {
            signal: controller.signal,
            headers: {
                "X-Requested-With": "XMLHttpRequest",
                "Accept": format === "json" ? "application/json" : "text/html",
            },
        });
        const type = response.headers.get("content-type") || "";
        if (!response.ok) {
            let message = "No s'ha pogut completar la consulta. Torna-ho a provar.";
            let data = null;
            if (type.includes("application/json")) {
                data = await response.json().catch(() => null);
                if (typeof data?.error === "string") message = data.error;
            } else if (type.includes("text/plain")) {
                message = (await response.text()) || message;
            }
            if (response.status === 401 && data?.login_url) {
                window.location.assign(data.login_url);
            }
            throw new Error(message);
        }
        if (format === "json") {
            if (!type.includes("application/json")) {
                throw new Error("El web ha retornat un format inesperat.");
            }
            return await response.json();
        }
        if (!type.includes("text/html")) {
            throw new Error("El web ha retornat un format inesperat.");
        }
        return await response.text();
    } catch (error) {
        if (error.name === "AbortError") {
            throw new Error("La consulta tarda massa. Torna-ho a provar.");
        }
        if (error instanceof TypeError) {
            throw new Error("No es pot connectar amb el web. Comprova la connexió.");
        }
        if (error instanceof SyntaxError) {
            throw new Error("El web ha retornat un JSON no vàlid.");
        }
        throw error;
    } finally {
        clearTimeout(timer);
    }
}

async function carregarPagina(pagina, magnitud, projectId, deviceId, dataInici, dataFinal) {
    const container = document.getElementById("taula");
    const peticio = ++ultimaTaula;
    container.innerHTML = '<div class="skeleton skeleton-table"></div>';
    try {
        const html = await consultar(
            urlDades("dades", projectId, deviceId, magnitud, dataInici, dataFinal, pagina), "html",
        );
        if (peticio === ultimaTaula) container.innerHTML = html;
    } catch (error) {
        if (peticio === ultimaTaula) mostrarError(container, error.message);
    }
}

async function carregarGrafica(magnitud, projectId, deviceId, dataInici, dataFinal, actualitzarSelector) {
    const container = document.getElementById("grafica_container");
    const peticio = ++ultimaGrafica;
    if (chart) { chart.destroy(); chart = null; }
    container.innerHTML = '<div class="skeleton skeleton-chart"></div>';
    try {
        const data = await consultar(
            urlDades("grafica", projectId, deviceId, magnitud, dataInici, dataFinal), "json",
        );
        if (peticio !== ultimaGrafica) return;
        if (!data || !Array.isArray(data.labels) || !Array.isArray(data.values)
            || data.labels.length !== data.values.length
            || !data.labels.every(value => typeof value === "string")
            || !data.values.every(value => typeof value === "number" && Number.isFinite(value))) {
            throw new Error("Les dades de la gràfica tenen un format inesperat.");
        }
        if (!Array.isArray(data.magnituds) ||
            !data.magnituds.every(nom => typeof nom === "string" && nom.trim())) {
            throw new Error("No s'han pogut identificar les magnituds.");
        }
        if (!actualitzarSelector(data.magnituds)) {
            container.replaceChildren();
            return;
        }
        if (typeof Chart === "undefined") {
            throw new Error("No s'ha pogut carregar la llibreria de la gràfica.");
        }
        container.innerHTML = '<canvas id="grafica" height="100"></canvas>';
        chart = new Chart(document.getElementById("grafica"), {
            type: "line",
            data: {
                labels: data.labels,
                datasets: [{ label: nomVisible(magnitud), data: data.values, tension: 0.2 }],
            },
        });
    } catch (error) {
        if (peticio === ultimaGrafica) {
            actualitzarSelector(null);
            mostrarError(container, error.message);
        }
    }
}

document.addEventListener("click", function (event) {
    const btn = event.target.closest(".btn-pagina");
    if (!btn) return;
    carregarPagina(btn.dataset.pagina, btn.dataset.magnitud, btn.dataset.project,
        btn.dataset.device, btn.dataset.dataInici, btn.dataset.dataFinal);
});

function nomVisible(nom) {
    const noms = new Map([
        ["Salinity", "Salinitat"], ["Signal", "Senyal"],
        ["Pressio", "Pressió"], ["Precipitacio", "Precipitació"]
    ]);
    return noms.get(nom) || nom;
}

document.addEventListener("DOMContentLoaded", function () {
    const select = document.getElementById("magnitude");
    if (!select) return;
    const inici = document.getElementById("data_inici");
    const final = document.getElementById("data_final");
    const estat = document.getElementById("estat_magnituds");
    const reintentar = document.getElementById("reintentar_magnituds");
    let preferida = "";

    function actualitzar() {
        const args = [preferida, select.dataset.projectId, select.dataset.deviceId,
            inici.value, final.value];
        ++ultimaTaula;
        document.getElementById("taula").replaceChildren();
        select.disabled = true;
        reintentar.hidden = true;
        reintentar.textContent = "Torna-ho a provar";
        estat.textContent = "";
        select.replaceChildren(new Option("Carregant les magnituds…", ""));

        carregarGrafica(...args, function (noms) {
            if (noms === null) {
                reintentar.hidden = false;
                if (select.disabled) select.replaceChildren(new Option("Consulta fallida", ""));
                return false;
            }
            const titol = noms.length ? "Selecciona una magnitud" : "Sense lectures";
            select.replaceChildren(new Option(titol, ""));
            select.options[0].disabled = true;
            for (const nom of noms) select.add(new Option(nomVisible(nom), nom));
            select.disabled = !noms.length;
            if (!noms.length) {
                estat.textContent = "No hi ha lectures vàlides per a aquest interval.";
                reintentar.hidden = false;
            } else if (preferida && !noms.includes(preferida)) {
                estat.textContent = "La magnitud anterior no té lectures en aquest interval.";
            }
            if (!noms.includes(preferida)) return false;
            select.value = preferida;
            carregarPagina(1, ...args);
            return true;
        });
    }
    select.addEventListener("change", function () {
        preferida = select.value;
        actualitzar();
    });
    inici.addEventListener("change", actualitzar);
    final.addEventListener("change", actualitzar);
    reintentar.addEventListener("click", actualitzar);
    // Evitam descarregar tot l'històric en obrir la pàgina.
    if (inici.value || final.value) actualitzar();
    else {
        select.replaceChildren(new Option("Selecciona un interval", ""));
        reintentar.textContent = "Consulta tot l’històric";
        reintentar.hidden = false;
    }
    document.getElementById("btnDescarregarCSV").addEventListener("click", function () {
        window.location.href = urlDades("csv-raw", this.dataset.projectId,
            this.dataset.deviceId, null, inici.value, final.value);
    });
});
