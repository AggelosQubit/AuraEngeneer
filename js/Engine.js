const Engine = {

    engineer: {},

    concepts: [],

    titles: [],

    relations: [],

    /** Global aura element definitions (order = affinity vector index). */
    elements: [],

    StateType: {
        UNKNOWN: "UNKNOWN",
        TOREVIEW: "TOREVIEW",
        UNDERSTOOD: "UNDERSTOOD",
        MASTERED: "MASTERED"
    },

    STATE_DISPLAY: {
        UNKNOWN: "Unknown",
        TOREVIEW: "To review",
        UNDERSTOOD: "Understood",
        MASTERED: "Mastered"
    },

    initFromData({ engineer, concepts, titles, relations, elements }) {

        this.engineer = engineer ?? {};
        this.titles = [];
        this.concepts = [];
        this.relations = [];
        this.elements = Array.isArray(elements) ? elements : [];

        for (const concept of concepts ?? []) {

            if (!this._isValidConceptStates(concept)) {

                console.warn(`Concept #${concept.id} ignoré (states invalides ou vides).`);

                continue;

            }

            this.concepts.push(concept);

        }

        for (const title of titles ?? []) {

            if (!this._isValidTitle(title)) {

                console.warn(`Title #${title?.id} ignoré (structure invalide).`);

                continue;

            }

            this.titles.push(title);

        }

        const conceptIds = new Set(this.concepts.map((concept) => concept.id));

        for (const relation of relations ?? []) {

            if (!conceptIds.has(relation.source) || !conceptIds.has(relation.target)) {

                console.warn("Relation ignorée (concept source ou cible manquant):", relation);

                continue;

            }

            this.relations.push(relation);

        }

        if (typeof Layout !== "undefined") {

            Layout.applyInitialLayout(this.concepts, this.relations);

        }

    },

    _isValidConceptStates(concept) {

        if (!Array.isArray(concept.states) || concept.states.length === 0) {

            return false;

        }

        const allowed = new Set(Object.values(this.StateType));

        return concept.states.every(
            (entry) => entry && allowed.has(entry.value) && typeof entry.date === "string"
        );

    },

    _isValidTitle(title) {

        return (
            title &&
            typeof title.id === "number" &&
            typeof title.name === "string" &&
            (title.namePro === undefined || typeof title.namePro === "string") &&
            typeof title.description === "string" &&
            Array.isArray(title.concepts) &&
            title.concepts.every((id) => typeof id === "number")
        );

    },

    titleDisplayName(title) {

        return title?.name ?? "";

    },

    titleProName(title) {

        return title?.namePro ?? title?.name ?? "";

    },

    titleRequiredConceptLabels(title) {

        return (title?.concepts ?? [])
            .map((id) => this.getConcept(id))
            .filter(Boolean)
            .map((concept) => this.conceptLabel(concept));

    },

    titleHoverText(title) {

        if (!title) {

            return "";

        }

        const headline = this.titleProName(title);
        const labels = this.titleRequiredConceptLabels(title);

        if (!labels.length) {

            return headline;

        }

        return `${headline} — Maîtrise : ${labels.join(", ")}`;

    },

    escapeAttr(value) {

        return String(value ?? "")
            .replace(/&/g, "&amp;")
            .replace(/"/g, "&quot;")
            .replace(/</g, "&lt;");

    },

    elementHoverText(element) {

        if (!element) {

            return "";

        }

        const aspect = element.aspect ?? "";

        if (!aspect) {

            return element.name ?? "";

        }

        return `${element.name} — ${aspect}`;

    },

    getConcept(id) {

        return this.concepts.find((concept) => concept.id === id);

    },

    getTitle(id) {

        return this.titles.find((title) => title.id === id);

    },

    getRelations(conceptId) {

        return this.relations.filter(
            (relation) => relation.source === conceptId || relation.target === conceptId
        );

    },

    currentStateEntry(concept) {

        return concept.states.at(-1);

    },

    getCurrentState(concept) {

        return this.currentStateEntry(concept)?.value ?? this.StateType.UNKNOWN;

    },

    currentState(concept) {

        return this.getCurrentState(concept);

    },

    isConceptMastered(conceptId) {

        const concept = this.getConcept(conceptId);

        if (!concept) {

            return false;

        }

        return this.getCurrentState(concept) === this.StateType.MASTERED;

    },

    isTitleUnlocked(title) {

        for (const conceptId of title.concepts) {

            if (!this.isConceptMastered(conceptId)) {

                return false;

            }

        }

        return title.concepts.length > 0;

    },

    getUnlockedTitles() {

        return this.titles.filter((title) => this.isTitleUnlocked(title));

    },

    unlockedTitles() {

        return this.getUnlockedTitles();

    },

    getMasteredConcepts() {

        return this.concepts.filter(
            (concept) => this.getCurrentState(concept) === this.StateType.MASTERED
        );

    },

    getToReviewConcepts() {

        return this.concepts.filter(
            (concept) => this.getCurrentState(concept) === this.StateType.TOREVIEW
        );

    },

    getUnknownConcepts() {

        return this.concepts.filter(
            (concept) => this.getCurrentState(concept) === this.StateType.UNKNOWN
        );

    },

    getStatistics() {

        const totalConcepts = this.concepts.length;
        const masteredCount = this.getMasteredConcepts().length;

        return {
            totalConcepts,
            masteredCount,
            completionPercent: totalConcepts ? Math.round((masteredCount / totalConcepts) * 100) : 0,
            unlockedTitles: this.getUnlockedTitles().length,
            totalTitles: this.titles.length,
            relationCount: this.relations.length
        };

    },

    getRecentlyMasteredConcepts(limit = 5) {

        return this.getMasteredConcepts()
            .map((concept) => ({
                concept,
                date: this.currentStateEntry(concept)?.date ?? ""
            }))
            .sort((a, b) => (a.date < b.date ? 1 : -1))
            .slice(0, limit)
            .map((entry) => entry.concept);

    },

    /** Difficulté persistée sur le concept (1–10). Défaut : 1. */
    getConceptDifficulty(concept) {

        const value = Number(concept?.difficulty);

        if (!Number.isFinite(value)) {

            return 1;

        }

        return Math.min(10, Math.max(1, Math.round(value)));

    },

    /** XP = Σ difficulty (mastered only). Independent from elemental aura totals. */
    getXP() {

        return this.getMasteredConcepts().reduce(
            (total, concept) => total + this.getConceptDifficulty(concept),
            0
        );

    },

    getAuraXP() {

        return this.getXP();

    },

    /** Max XP if every concept on the graph were mastered. */
    getMaxXP() {

        return this.concepts.reduce(
            (total, concept) => total + this.getConceptDifficulty(concept),
            0
        );

    },

    getMaxAuraXP() {

        return this.getMaxXP();

    },

    /** V1: XP drives visual intensity (opacity). Future: radius, particles, bloom. */
    getAuraIntensity() {

        const max = this.getMaxXP();

        if (!max) {

            return 0;

        }

        const ratio = this.getXP() / max;

        return 0.12 + ratio * 0.88;

    },

    /**
     * Sum affinity vectors from mastered concepts.
     * Index i corresponds to elements[i]; length follows global element count.
     */
    getElementalAuras() {

        const count = this.elements.length;
        const totals = new Array(count).fill(0);

        for (const concept of this.getMasteredConcepts()) {

            const affinities = concept.affinities ?? [];

            for (let index = 0; index < count; index++) {

                const value = Number(affinities[index]);

                totals[index] += Number.isFinite(value) ? value : 0;

            }

        }

        return this.elements.map((element, index) => ({
            ...element,
            index,
            value: totals[index]
        }));

    },

    /** Couleur UI pour pastilles / tableaux (contraste fond sombre). */
    getElementDisplayColor(element) {

        if (element?.id === "lightning") {

            return element.colors?.[1] ?? "#FFCB05";

        }

        return element?.colors?.[0] ?? "#666";

    },

    /** Vecteur d'affinité d'un concept (index → élément global). */
    getConceptAffinityVector(concept) {

        const affinities = concept?.affinities ?? [];

        return this.elements.map((element, index) => {

            const value = Number(affinities[index]);

            return {
                id: element.id,
                name: element.name,
                value: Number.isFinite(value) ? value : 0,
                color: this.getElementDisplayColor(element)
            };

        });

    },

    /** Profile for Renderer / AuraFX: identity from elements, intensity from XP. */
    getAuraProfile() {

        const xp = this.getXP();
        const maxXp = this.getMaxXP();
        const intensity = this.getAuraIntensity();
        const elementalAuras = this.getElementalAuras();
        const affinityTotal = elementalAuras.reduce((sum, entry) => sum + entry.value, 0);

        const layers = elementalAuras
            .filter((entry) => entry.value > 0)
            .map((entry) => ({
                ...entry,
                weight: affinityTotal > 0 ? entry.value / affinityTotal : 0,
                particleShare: Math.max(2, Math.round(entry.value * 2.5))
            }))
            .sort((left, right) => {

                if (right.value !== left.value) {

                    return right.value - left.value;

                }

                return left.index - right.index;

            })
            .map((entry, rank) => {

                const zIndex = Math.max(1, 6 - rank);

                return {
                    ...entry,
                    zIndex,
                    ringScale: 0.75 + ((zIndex - 1) / 5) * 0.7
                };

            });

        const particleCount = Math.min(
            100,
            layers.reduce((sum, layer) => sum + layer.particleShare, 0) || 6
        );

        return {
            xp,
            maxXp,
            xpPercent: maxXp ? Math.round((xp / maxXp) * 100) : 0,
            intensity,
            elementalAuras,
            layers,
            particleCount,
            glowLayers: layers.map((layer) => ({
                inner: layer.glowInner,
                outer: layer.glowOuter,
                weight: layer.weight,
                scale: 0.45 + layer.weight * 0.85
            }))
        };

    },

    /** Couleur associée à un StateType (nœuds, historique, hero). */
    getStateColor(stateValue) {

        const colors = {
            UNKNOWN: "#b83232",
            TOREVIEW: "#c87820",
            UNDERSTOOD: "#2da85c",
            MASTERED: "#1a7a42"
        };

        return colors[stateValue] ?? colors.UNKNOWN;

    },

    getConceptStateColor(concept) {

        return this.getStateColor(this.getCurrentState(concept));

    },

    conceptLabel(concept) {

        if (concept.label && typeof concept.label === "string") {

            return concept.label;

        }

        return `Concept #${concept.id}`;

    },

    conceptStateLabel(concept) {

        const value = typeof concept === "string" ? concept : this.getCurrentState(concept);

        return this.STATE_DISPLAY[value] ?? this.STATE_DISPLAY.UNKNOWN;

    },

    setConceptPosition(conceptId, x, y) {

        const concept = this.getConcept(conceptId);

        if (!concept) {

            return false;

        }

        concept.x = x;
        concept.y = y;

        return true;

    },

    nextConceptId() {

        const ids = this.concepts.map((concept) => concept.id);

        return ids.length ? Math.max(...ids) + 1 : 1;

    },

    addConcept(partial) {

        const concept = {
            id: partial.id ?? this.nextConceptId(),
            icon: partial.icon ?? "default.png",
            difficulty: partial.difficulty ?? 3,
            x: partial.x ?? 0,
            y: partial.y ?? 0,
            states: partial.states ?? [
                { value: this.StateType.UNKNOWN, date: new Date().toISOString().slice(0, 10) }
            ]
        };

        if (!this._isValidConceptStates(concept)) {

            return null;

        }

        this.concepts.push(concept);

        return concept;

    },

    removeConcept(conceptId) {

        const index = this.concepts.findIndex((concept) => concept.id === conceptId);

        if (index === -1) {

            return false;

        }

        this.concepts.splice(index, 1);
        this.relations = this.relations.filter(
            (relation) => relation.source !== conceptId && relation.target !== conceptId
        );

        return true;

    },

    addRelation(source, target) {

        if (!this.getConcept(source) || !this.getConcept(target)) {

            return null;

        }

        const id =
            this.relations.reduce((max, relation) => Math.max(max, relation.id ?? 0), 0) + 1;

        const relation = { id, source, target };

        this.relations.push(relation);

        return relation;

    }

};

console.log("Engine Loaded");
