const SkillTreeApp = {

    async boot() {

        const loadResult = await Storage.load();
        Modal.mount("#modal");

        if (loadResult.source === "bundle") {

            this._showFileHint();

        }

        Renderer.setHandlers({
            onConceptClick: (concept) => Modal.openConceptView(concept),
            onGraphReady: ({ svg, viewport }) => {

                GraphInteraction.attach({
                    svg,
                    viewport,
                    onDragEnd: () => {

                        Navigation.markDirty();
                        GraphInteraction.fitAllInViewport();

                    }
                });

            }
        });

        Renderer.render("#graph", { scope: "graph", mode: "svg" });

        this.refreshSearchSelect();
        this._bindToolbar();
        this._styleAuraButton();

        console.log("SkillTree ready.");

    },

    _showFileHint() {

        const hint = document.getElementById("st-hint");

        if (hint) {

            hint.classList.remove("hidden");

        }

    },

    _styleAuraButton() {

        const wrap = document.getElementById("st-goto-aura-wrap");

        if (!wrap) {

            return;

        }

        const profile = Engine.getAuraProfile();
        const layers = profile.layers ?? [];
        const pick = (index, fallback) => layers[index]?.colors?.[0] ?? fallback;

        wrap.style.setProperty("--aura-i", profile.intensity ?? 0.5);
        wrap.style.setProperty("--aura-a", pick(0, "#ffcb05"));
        wrap.style.setProperty("--aura-b", pick(1, "#8b6914"));
        wrap.style.setProperty("--aura-c", pick(2, "#4a9fd4"));
        wrap.style.setProperty("--aura-d", pick(3, "#ff6b35"));

    },

    _rerenderGraph() {

        Renderer.render("#graph", { scope: "graph", mode: "svg" });
        this.refreshSearchSelect();

    },

    refreshSearchSelect() {

        const filterEl = document.getElementById("st-search-filter");
        const selectEl = document.getElementById("st-search");

        if (!selectEl) {

            return;

        }

        const query = (filterEl?.value ?? "").trim().toLowerCase();
        const previous = selectEl.value;

        selectEl.innerHTML = `<option value="">— Choisir —</option>`;

        const concepts = [...Engine.concepts].sort((a, b) =>
            Engine.conceptLabel(a).localeCompare(Engine.conceptLabel(b), "fr")
        );

        for (const concept of concepts) {

            const label = Engine.conceptLabel(concept);
            const haystack = `${label} ${concept.id}`.toLowerCase();

            if (query && !haystack.includes(query)) {

                continue;

            }

            const option = document.createElement("option");

            option.value = String(concept.id);
            option.textContent = `${label} (#${concept.id})`;
            selectEl.appendChild(option);

        }

        if ([...selectEl.options].some((option) => option.value === previous)) {

            selectEl.value = previous;

        }

    },

    _bindToolbar() {

        document.getElementById("st-save")?.addEventListener("click", () => {

            Storage.save();
            Navigation.clearDirty();

        });

        document.getElementById("st-export")?.addEventListener("click", () => {

            const next =
                typeof Engine.engineer.version === "number"
                    ? Engine.engineer.version + 1
                    : 1;

            Storage.exportVersion(`version_${next}`);

        });

        document.getElementById("st-import")?.addEventListener("click", () => {

            document.getElementById("st-import-input")?.click();

        });

        document.getElementById("st-import-input")?.addEventListener("change", async (event) => {

            const files = [...event.target.files];
            const byName = Object.fromEntries(files.map((file) => [file.name, file]));

            try {

                await Storage.importFromFiles({
                    engineerFile: byName["engineer.json"],
                    conceptFile: byName["concept.json"],
                    titlesFile: byName["titles.json"],
                    relationsFile: byName["relations.json"],
                    elementsFile: byName["elements.json"]
                });

                this._rerenderGraph();
                this._styleAuraButton();
                Navigation.markDirty();

            } catch (error) {

                console.error(error);
                alert(error.message);

            }

            event.target.value = "";

        });

        document.getElementById("st-goto-aura")?.addEventListener("click", () => {

            Navigation.gotoAura();

        });

        document.getElementById("st-add-concept")?.addEventListener("click", () => {

            const index = Engine.concepts.length;
            const position = Layout.initialPosition(index, index + 1);

            Engine.addConcept({ x: position.x, y: position.y });
            Navigation.markDirty();
            this._rerenderGraph();

        });

        document.getElementById("st-delete-concept")?.addEventListener("click", () => {

            const id = Number(prompt("Concept id to delete?"));

            if (!id) {

                return;

            }

            Engine.removeConcept(id);
            Navigation.markDirty();
            this._rerenderGraph();

        });

        document.getElementById("st-add-relation")?.addEventListener("click", () => {

            const source = Number(prompt("Source concept id?"));

            const target = Number(prompt("Target concept id?"));

            if (!source || !target) {

                return;

            }

            Engine.addRelation(source, target);
            Navigation.markDirty();
            this._rerenderGraph();

        });

        document.getElementById("st-search-filter")?.addEventListener("input", () => {

            this.refreshSearchSelect();

        });

        document.getElementById("st-search")?.addEventListener("change", (event) => {

            const id = Number(event.target.value);

            if (!id) {

                return;

            }

            GraphInteraction.focusConcept(id);

            const concept = Engine.getConcept(id);

            if (concept) {

                Modal.openConceptView(concept);

            }

        });

    }

};

SkillTreeApp.boot();

console.log("SkillTree Loaded");
