const Storage = {

    paths: {
        engineer: "data/engineer.json",
        concepts: "data/concept.json",
        titles: "data/titles.json",
        relations: "data/relations.json",
        elements: "data/elements.json"
    },

    async load(basePath = "data/") {

        if (window.location.protocol === "file:") {

            console.warn(
                "file:// — JSON via fetch bloqué (CORS). Données embarquées DataBundle. Pour data/ à jour : npx serve ."
            );

            this._initFromBundle();

            return { source: "bundle" };

        }

        try {

            await this._loadFromFetch(basePath);

            return { source: "fetch" };

        } catch (error) {

            console.warn("Storage.load fetch failed, fallback DataBundle:", error);

            this._initFromBundle();

            return { source: "bundle", error };

        }

    },

    _initFromBundle() {

        const bundle = DataBundle.get();

        Engine.initFromData(bundle);
        console.log("Storage.load OK (DataBundle)");

    },

    async _loadFromFetch(basePath) {

        const paths = basePath === "data/" ? this.paths : {
            engineer: `${basePath}engineer.json`,
            concepts: `${basePath}concept.json`,
            titles: `${basePath}titles.json`,
            relations: `${basePath}relations.json`,
            elements: `${basePath}elements.json`
        };

        const [
            engineerResponse,
            conceptResponse,
            titlesResponse,
            relationsResponse,
            elementsResponse
        ] = await Promise.all([
            fetch(paths.engineer),
            fetch(paths.concepts),
            fetch(paths.titles),
            fetch(paths.relations),
            fetch(paths.elements)
        ]);

        if (!engineerResponse.ok) {

            throw new Error(`Failed to load engineer.json (${engineerResponse.status})`);

        }

        if (!conceptResponse.ok) {

            throw new Error(`Failed to load concept.json (${conceptResponse.status})`);

        }

        if (!titlesResponse.ok) {

            throw new Error(`Failed to load titles.json (${titlesResponse.status})`);

        }

        if (!relationsResponse.ok) {

            throw new Error(`Failed to load relations.json (${relationsResponse.status})`);

        }

        if (!elementsResponse.ok) {

            throw new Error(`Failed to load elements.json (${elementsResponse.status})`);

        }

        const engineer = await engineerResponse.json();
        const conceptPayload = await conceptResponse.json();
        const titlesPayload = await titlesResponse.json();
        const relationsPayload = await relationsResponse.json();
        const elementsPayload = await elementsResponse.json();

        Engine.initFromData({
            engineer,
            concepts: conceptPayload.concepts ?? [],
            titles: titlesPayload.titles ?? [],
            relations: relationsPayload.relations ?? [],
            elements: elementsPayload.elements ?? []
        });

        console.log("Storage.load OK (fetch)");

    },

    /** Convert Engine state → five JSON payloads (plain objects / strings). */
    serialize() {

        return {
            "engineer.json": JSON.stringify(Engine.engineer, null, 2),
            "concept.json": JSON.stringify({ concepts: Engine.concepts }, null, 2),
            "titles.json": JSON.stringify({ titles: Engine.titles }, null, 2),
            "relations.json": JSON.stringify({ relations: Engine.relations }, null, 2),
            "elements.json": JSON.stringify({ elements: Engine.elements }, null, 2)
        };

    },

    /** Persist in browser: download the five files (same names as data/). */
    save() {

        const files = this.serialize();

        for (const [filename, content] of Object.entries(files)) {

            this._downloadBlob(filename, content, "application/json");

        }

        console.log("Storage.save: five files downloaded");

    },

    /**
     * Versioned export: version_0/engineer.json style filenames for local snapshots.
     * @param {string} [versionLabel] e.g. "version_2"
     */
    exportVersion(versionLabel) {

        const version =
            versionLabel ??
            `version_${typeof Engine.engineer.version === "number" ? Engine.engineer.version : 0}`;

        const files = this.serialize();

        for (const [filename, content] of Object.entries(files)) {

            this._downloadBlob(`${version}/${filename}`, content, "application/json");

        }

        console.log(`Storage.exportVersion: ${version}/`);

    },

    /** Import from File objects (SkillTree file picker). */
    async importFromFiles({ engineerFile, conceptFile, titlesFile, relationsFile, elementsFile }) {

        const readJson = async (file) => {

            if (!file) {

                return null;

            }

            const text = await file.text();

            return JSON.parse(text);

        };

        const engineer = await readJson(engineerFile);
        const conceptPayload = await readJson(conceptFile);
        const titlesPayload = await readJson(titlesFile);
        const relationsPayload = await readJson(relationsFile);
        const elementsPayload = await readJson(elementsFile);

        if (!engineer || !conceptPayload || !titlesPayload || !relationsPayload || !elementsPayload) {

            throw new Error("Import requires all five JSON files.");

        }

        Engine.initFromData({
            engineer,
            concepts: conceptPayload.concepts ?? [],
            titles: titlesPayload.titles ?? [],
            relations: relationsPayload.relations ?? [],
            elements: elementsPayload.elements ?? []
        });

        console.log("Storage.importFromFiles OK");

    },

    _downloadBlob(filename, content, mimeType) {

        const blob = new Blob([content], { type: mimeType });
        const url = URL.createObjectURL(blob);
        const anchor = document.createElement("a");

        anchor.href = url;
        anchor.download = filename;
        anchor.style.display = "none";
        document.body.appendChild(anchor);
        anchor.click();
        document.body.removeChild(anchor);
        URL.revokeObjectURL(url);

    }

};

console.log("Storage Loaded");
