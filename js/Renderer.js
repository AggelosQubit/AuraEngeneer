const Renderer = {

    _svg: null,

    _viewport: null,

    _conceptNodes: new Map(),

    _handlers: {},

    NODE_RADIUS: 36,

    setHandlers(handlers) {

        this._handlers = { ...this._handlers, ...handlers };

    },

    render(rootSelector = "#graph", options = {}) {

        const scope = options.scope ?? "graph";
        const root = document.querySelector(rootSelector);

        if (!root) {

            console.warn("Renderer: no element for", rootSelector);

            return;

        }

        if (scope === "catalog" || scope === "aura") {

            this._renderAuraPage(root);

            return;

        }

        if (options.mode === "svg" || scope === "graph") {

            this.drawGraph(root);

            return;

        }

        this.drawGraph(root);

    },

    drawGraph(container) {

        Layout.ensureConceptPositions(Engine.concepts);

        container.innerHTML = "";
        this._conceptNodes.clear();

        const viewport = document.createElement("div");

        viewport.className = "graph-viewport";

        const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");

        svg.setAttribute("class", "graph-svg");
        svg.setAttribute("xmlns", "http://www.w3.org/2000/svg");

        this._setSvgViewBox(svg);

        const relationsLayer = document.createElementNS("http://www.w3.org/2000/svg", "g");

        relationsLayer.setAttribute("class", "layer-relations");

        const conceptsLayer = document.createElementNS("http://www.w3.org/2000/svg", "g");

        conceptsLayer.setAttribute("class", "layer-concepts");

        svg.appendChild(relationsLayer);
        svg.appendChild(conceptsLayer);

        this._svg = svg;
        this._viewport = viewport;

        this.drawRelations(relationsLayer);
        this.drawConcepts(conceptsLayer);

        viewport.appendChild(svg);
        container.appendChild(viewport);

        if (typeof this._handlers.onGraphReady === "function") {

            this._handlers.onGraphReady({ svg, viewport });

        }

    },

    _setSvgViewBox(svg, mode = "fit") {

        const padding = 80;
        const concepts = Engine.concepts;

        if (!concepts.length) {

            svg.setAttribute("viewBox", "0 0 800 600");

            return;

        }

        const xs = concepts.map((concept) => concept.x);
        const ys = concepts.map((concept) => concept.y);
        let minX = Math.min(...xs) - padding;
        let minY = Math.min(...ys) - padding;
        let maxX = Math.max(...xs) + padding;
        let maxY = Math.max(...ys) + padding;

        if (mode === "expand" && svg.viewBox.baseVal.width > 0) {

            const viewBox = svg.viewBox.baseVal;

            minX = Math.min(viewBox.x, minX);
            minY = Math.min(viewBox.y, minY);
            maxX = Math.max(viewBox.x + viewBox.width, maxX);
            maxY = Math.max(viewBox.y + viewBox.height, maxY);

        }

        svg.setAttribute("viewBox", `${minX} ${minY} ${maxX - minX} ${maxY - minY}`);

    },

    refreshGraphLayout(mode = "fit") {

        if (this._svg) {

            this._setSvgViewBox(this._svg, mode);

        }

    },

    drawRelations(layer) {

        layer.replaceChildren();

        for (const relation of Engine.relations) {

            const source = Engine.getConcept(relation.source);
            const target = Engine.getConcept(relation.target);

            if (!source || !target) {

                continue;

            }

            const line = document.createElementNS("http://www.w3.org/2000/svg", "line");

            line.setAttribute("x1", source.x);
            line.setAttribute("y1", source.y);
            line.setAttribute("x2", target.x);
            line.setAttribute("y2", target.y);
            line.setAttribute("class", "graph-edge");
            line.dataset.relationId = String(relation.id);

            layer.appendChild(line);

        }

    },

    drawConcepts(layer) {

        layer.replaceChildren();

        for (const concept of Engine.concepts) {

            layer.appendChild(this.drawConcept(concept));

        }

    },

    drawConcept(concept) {

        const group = document.createElementNS("http://www.w3.org/2000/svg", "g");

        group.setAttribute("class", "concept-node");
        group.setAttribute("transform", `translate(${concept.x}, ${concept.y})`);
        group.dataset.conceptId = String(concept.id);
        group.style.cursor = "pointer";

        const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");

        circle.setAttribute("r", this.NODE_RADIUS);
        circle.setAttribute("class", "concept-node__circle");
        circle.setAttribute("fill", Engine.getConceptStateColor(concept));

        const icon = document.createElementNS("http://www.w3.org/2000/svg", "image");

        icon.setAttribute("href", `assets/icons/${concept.icon}`);
        icon.setAttribute("width", 40);
        icon.setAttribute("height", 40);
        icon.setAttribute("x", -20);
        icon.setAttribute("y", -20);
        icon.setAttribute("class", "concept-node__icon");

        const label = document.createElementNS("http://www.w3.org/2000/svg", "text");

        label.setAttribute("class", "concept-node__label");
        label.setAttribute("text-anchor", "middle");
        label.setAttribute("y", this.NODE_RADIUS + 16);
        label.textContent = Engine.conceptLabel(concept);

        group.appendChild(circle);
        group.appendChild(icon);
        group.appendChild(label);

        group.addEventListener("click", (event) => {

            event.stopPropagation();

            if (typeof this._handlers.onConceptClick === "function") {

                this._handlers.onConceptClick(concept);

            }

        });

        this._conceptNodes.set(concept.id, group);

        return group;

    },

    updateConcept(conceptId) {

        const concept = Engine.getConcept(conceptId);
        const group = this._conceptNodes.get(conceptId);

        if (!concept || !group) {

            return;

        }

        group.setAttribute("transform", `translate(${concept.x}, ${concept.y})`);

        const circle = group.querySelector(".concept-node__circle");

        if (circle) {

            circle.setAttribute("fill", Engine.getConceptStateColor(concept));

        }

        const label = group.querySelector(".concept-node__label");

        if (label) {

            label.textContent = Engine.conceptLabel(concept);

        }

        this._redrawRelations();

    },

    redrawRelations() {

        this._redrawRelations();

    },

    _redrawRelations() {

        if (!this._svg) {

            return;

        }

        const layer = this._svg.querySelector(".layer-relations");

        if (layer) {

            this.drawRelations(layer);

        }

    },

    _renderAuraPage(root) {

        const { engineer } = Engine;
        const stats = Engine.getStatistics();
        const aura = Engine.getAuraProfile();
        const recent = Engine.getRecentlyMasteredConcepts(3);
        const maxElementValue = Math.max(
            1,
            ...aura.elementalAuras.map((entry) => entry.value)
        );

        const activeElements = aura.elementalAuras
            .filter((entry) => entry.value > 0)
            .sort((left, right) => right.value - left.value);

        const summaryHint = activeElements
            .slice(0, 3)
            .map((entry) => `${entry.name} ${entry.value}`)
            .join(" · ") || "No active elements";

        const elementItems = aura.elementalAuras
            .map((entry) => {
                const width = entry.value > 0 ? Math.round((entry.value / maxElementValue) * 100) : 0;
                const color = Engine.getElementDisplayColor(entry);
                const hover = Engine.elementHoverText(entry);
                const hoverAttr = hover ? ` title="${Engine.escapeAttr(hover)}"` : "";
                return `
                    <li class="aura-element ${entry.value > 0 ? "aura-element--active" : "aura-element--idle"}"${hoverAttr}>
                        <span class="aura-element__name">${entry.name}</span>
                        <span class="aura-element__bar" style="--fill:${width}%;--color:${color}"></span>
                        <span class="aura-element__value">${entry.value}</span>
                    </li>`;
            })
            .join("");

        const maxXp = aura.maxXp;

        const renderTitleItem = (title, unlocked) => {

            const rpgName = Engine.titleDisplayName(title);
            const hoverText = Engine.titleHoverText(title);
            const hover = hoverText
                ? ` title="${Engine.escapeAttr(hoverText)}"`
                : "";

            return `<li class="aura-title-item ${unlocked ? "title-unlocked" : "title-locked"}"${hover}>[ ${rpgName} ]</li>`;

        };

        const unlockedTitleItems = Engine.titles
            .filter((title) => Engine.isTitleUnlocked(title))
            .map((title) => renderTitleItem(title, true))
            .join("") || "<li class=\"concept-meta aura-titles__empty\">Aucun titre débloqué</li>";

        const lockedTitleItems = Engine.titles
            .filter((title) => !Engine.isTitleUnlocked(title))
            .map((title) => renderTitleItem(title, false))
            .join("") || "<li class=\"concept-meta aura-titles__empty\">Tous les titres sont débloqués</li>";

        const recentItems = recent
            .map((concept) => `<li>${Engine.conceptLabel(concept)}</li>`)
            .join("") || "<li class=\"concept-meta\">Aucun pour l'instant</li>";

        root.innerHTML = `
            <section class="aura-hero">
                <div class="aura-sprite-wrap" data-aura-intensity="${Math.round(aura.intensity * 100)}">
                    <img class="aura-sprite" src="assets/sprites/${engineer.sprite ?? "auraEngeneer.gif"}" alt="">
                    <svg class="aura-procedural" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet" aria-hidden="true"></svg>
                </div>
                <div class="aura-hero__info">
                    <h1>${engineer.name ?? "Engineer"}</h1>
                    <p class="concept-meta">${engineer.description ?? ""}</p>
                    <p class="aura-xp-line">
                        <span class="aura-xp-ratio"><strong>${aura.xp}</strong><span class="aura-xp-sep">/</span><span class="aura-xp-max">${maxXp}</span></span>
                        <span class="aura-xp-label">XP</span>
                        <span class="concept-meta aura-xp-meta">· ${aura.xpPercent}% · intensity ${Math.round(aura.intensity * 100)}%</span>
                    </p>
                </div>
            </section>
            <hr class="aura-divider">
            <section class="aura-stats grid-stats">
                <article><span class="stat-value">${stats.completionPercent}%</span><span class="stat-label">Completion</span></article>
                <article><span class="stat-value">${stats.masteredCount}/${stats.totalConcepts}</span><span class="stat-label">Mastered</span></article>
                <article><span class="stat-value">${stats.unlockedTitles}/${stats.totalTitles}</span><span class="stat-label">Titles</span></article>
            </section>
            <div class="aura-panel-grid">
                <details class="aura-detail-summary" open>
                    <summary class="aura-detail-summary__head">
                        <span class="aura-detail-summary__title">Elémental Technical Répartition</span>
                        <span class="aura-detail-summary__hint concept-meta">${summaryHint}</span>
                    </summary>
                    <ul class="aura-elements__list">${elementItems}</ul>
                    <p class="concept-meta aura-detail-summary__note">Appearance from affinities · intensity from XP.</p>
                </details>
                <section class="aura-titles">
                    <h2>Titles</h2>
                    <div class="aura-titles__group aura-titles__group--unlocked">
                        <h3 class="aura-titles__subtitle">Débloqués</h3>
                        <ul class="aura-titles__list aura-titles__list--unlocked">${unlockedTitleItems}</ul>
                    </div>
                    <div class="aura-titles__group aura-titles__group--locked">
                        <h3 class="aura-titles__subtitle">Verrouillés</h3>
                        <ul class="aura-titles__list aura-titles__list--locked">${lockedTitleItems}</ul>
                    </div>
                </section>
            </div>
            <section class="aura-recent">
                <h2>Recently mastered</h2>
                <ul class="concept-list">${recentItems}</ul>
            </section>
            <div class="aura-cta">
                <button type="button" class="aura-btn-skilltree" id="goto-skilltree">
                    <span class="aura-btn-skilltree__icon" aria-hidden="true">◈</span>
                    <span class="aura-btn-skilltree__text">Skill Tree</span>
                    <span class="aura-btn-skilltree__sub">Consult graph</span>
                </button>
            </div>
        `;

        const link = root.querySelector("#goto-skilltree");

        if (link) {

            link.addEventListener("click", () => Navigation.gotoSkillTree());

        }

        if (typeof AuraFX !== "undefined") {

            AuraFX.attach(".aura-sprite-wrap", () => Engine.getAuraProfile());

        }

    }

};

console.log("Renderer Loaded");
