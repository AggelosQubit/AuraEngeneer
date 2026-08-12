const Modal = {

    _root: null,

    mount(selector = "#modal") {

        this._root = document.querySelector(selector);

        if (!this._root) {

            console.warn("Modal: element not found", selector);

        }

    },

    open({ title, bodyHtml, heroColor, iconSrc, actionsHtml = "" }) {

        if (!this._root) {

            return;

        }

        this._root.innerHTML = `
            <aside class="modal-panel" role="dialog" aria-modal="true">
                <div class="modal-hero" style="background-color: ${heroColor}">
                    <img class="modal-hero__img" src="${iconSrc}" alt="">
                </div>
                <div class="modal-content">
                    <header class="modal-header">
                        <h2>${title}</h2>
                        <button type="button" class="modal-close" data-modal-close aria-label="Close">×</button>
                    </header>
                    <div class="modal-body">${bodyHtml}</div>
                    <footer class="modal-footer">${actionsHtml}</footer>
                </div>
            </aside>
        `;

        this._root.classList.remove("hidden");

        this._root.querySelectorAll("[data-modal-close]").forEach((el) => {

            el.addEventListener("click", () => this.close());

        });

    },

    close() {

        if (!this._root) {

            return;

        }

        this._root.classList.add("hidden");
        this._root.innerHTML = "";

    },

    openConceptView(concept) {

        const lastIndex = concept.states.length - 1;

        const history = concept.states
            .map((entry, index) => {

                const isCurrent = index === lastIndex;
                const className = isCurrent ? "history-item history-item--current" : "history-item history-item--past";
                const label = Engine.conceptStateLabel(entry.value);
                const style = isCurrent ? ` style="color: ${Engine.getStateColor(entry.value)}"` : "";

                return `<li class="${className}"${style}>${label} · ${entry.date}</li>`;

            })
            .join("");

        const relationCount = Engine.getRelations(concept.id).length;

        const related = Engine.getRelations(concept.id)
            .map((relation) => {

                const otherId = relation.source === concept.id ? relation.target : relation.source;

                return `<li>${Engine.conceptLabel(Engine.getConcept(otherId))}</li>`;

            })
            .join("") || "<li class=\"concept-meta\">Aucune relation</li>";

        const affinityRows = Engine.getConceptAffinityVector(concept)
            .map((entry) => {
                const rowClass = [
                    entry.value > 0 ? "modal-affinities__row--active" : "modal-affinities__row--idle",
                    entry.id === "lightning" ? "modal-affinities__row--lightning" : ""
                ].filter(Boolean).join(" ");

                return `
                <tr class="${rowClass}">
                    <th scope="row">
                        <span class="modal-affinities__swatch" style="background:${entry.color}"></span>
                        ${entry.name}
                    </th>
                    <td>${entry.value}</td>
                </tr>`;
            })
            .join("");

        this.open({
            title: Engine.conceptLabel(concept),
            heroColor: Engine.getConceptStateColor(concept),
            iconSrc: `assets/icons/${concept.icon}`,
            bodyHtml: `
                <h3>Historique</h3>
                <ul class="modal-history">${history}</ul>
                <h3>Vecteur d'aura</h3>
                <table class="modal-affinities">
                    <thead>
                        <tr>
                            <th scope="col">Élément</th>
                            <th scope="col">Valeur</th>
                        </tr>
                    </thead>
                    <tbody>${affinityRows}</tbody>
                </table>
                <details class="modal-details">
                    <summary>Concepts connectés (${relationCount})</summary>
                    <ul class="concept-list modal-details__list">${related}</ul>
                </details>
            `
        });

    }

};

console.log("Modal Loaded");
