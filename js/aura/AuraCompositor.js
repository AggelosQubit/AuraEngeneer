const AuraCompositor = {

    _wrap: null,

    _svg: null,

    _defs: null,

    _layerRoot: null,

    _layers: [],

    _running: false,

    _getProfile: null,

    _lastTime: 0,

    _profileKey: "",

    attach(wrapperSelector, getProfile) {

        this.detach();

        this._wrap = document.querySelector(wrapperSelector);
        this._getProfile = getProfile;

        if (!this._wrap) {

            console.warn("AuraCompositor: wrapper not found", wrapperSelector);

            return;

        }

        this._svg = this._wrap.querySelector(".aura-procedural");

        if (!this._svg) {

            console.warn("AuraCompositor: svg not found");

            return;

        }

        this._ensureDefs();
        this._layerRoot = this._svg.querySelector(".aura-layers");

        if (this._layerRoot) {

            this._layerRoot.replaceChildren();

        } else {

            this._layerRoot = this._createLayerRoot();

        }

        this._profileKey = "";
        this._layers = [];
        this._running = true;
        this._lastTime = performance.now();

        this._syncFromProfile();

        requestAnimationFrame((time) => this._tick(time));

    },

    detach() {

        this._running = false;
        this._layers = [];
        this._profileKey = "";

        if (this._layerRoot) {

            this._layerRoot.replaceChildren();

        }

    },

    _createLayerRoot() {

        const root = AuraUtil.createSvg("g", { class: "aura-layers" });

        this._svg.appendChild(root);

        return root;

    },

    _ensureDefs() {

        this._defs = this._svg.querySelector("defs");

        if (this._defs) {

            return;

        }

        this._defs = AuraUtil.createSvg("defs");

        const blurSoft = AuraUtil.createSvg("filter", {
            id: "aura-blur-soft",
            x: "-40%",
            y: "-40%",
            width: "180%",
            height: "180%"
        });

        blurSoft.appendChild(AuraUtil.createSvg("feGaussianBlur", { stdDeviation: "0.9" }));

        const glowSoft = AuraUtil.createSvg("filter", {
            id: "aura-glow-soft",
            x: "-50%",
            y: "-50%",
            width: "200%",
            height: "200%"
        });

        glowSoft.appendChild(AuraUtil.createSvg("feGaussianBlur", { stdDeviation: "1.2", result: "blur" }));

        const glowMerge = AuraUtil.createSvg("feMerge", {});

        glowMerge.appendChild(AuraUtil.createSvg("feMergeNode", { in: "blur" }));
        glowMerge.appendChild(AuraUtil.createSvg("feMergeNode", { in: "SourceGraphic" }));
        glowSoft.appendChild(glowMerge);

        const glowStrong = AuraUtil.createSvg("filter", {
            id: "aura-glow-strong",
            x: "-60%",
            y: "-60%",
            width: "220%",
            height: "220%"
        });

        glowStrong.appendChild(AuraUtil.createSvg("feGaussianBlur", { stdDeviation: "2.4", result: "blur" }));
        glowStrong.appendChild(AuraUtil.createSvg("feMerge", {}));

        const merge = glowStrong.lastChild;

        merge.appendChild(AuraUtil.createSvg("feMergeNode", { in: "blur" }));
        merge.appendChild(AuraUtil.createSvg("feMergeNode", { in: "SourceGraphic" }));

        this._defs.appendChild(blurSoft);
        this._defs.appendChild(glowSoft);
        this._defs.appendChild(glowStrong);
        this._svg.prepend(this._defs);

    },

    _profileSignature(profile) {

        const layers = profile?.layers ?? [];

        return layers
            .map((entry) => `${entry.id}:${entry.value}:${entry.zIndex}`)
            .join("|");

    },

    _syncFromProfile() {

        const profile = typeof this._getProfile === "function" ? this._getProfile() : null;

        if (!profile) {

            return;

        }

        const key = this._profileSignature(profile);

        if (key === this._profileKey) {

            for (const layer of this._layers) {

                layer.setIntensity(profile.intensity ?? 0);

            }

            return;

        }

        this._profileKey = key;
        this._layers = [];
        this._layerRoot.replaceChildren();

        const sorted = [...(profile.layers ?? [])].sort((left, right) => left.zIndex - right.zIndex);

        for (const entry of sorted) {

            const layer = AuraRegistry.create(entry, { defs: this._defs });

            if (!layer) {

                continue;

            }

            layer.setIntensity(profile.intensity ?? 0);
            this._layers.push(layer);
            this._layerRoot.appendChild(layer.group);

        }

    },

    _tick(time) {

        if (!this._running) {

            return;

        }

        const dt = Math.min(48, time - this._lastTime);

        this._lastTime = time;

        this._syncFromProfile();

        const profile = typeof this._getProfile === "function" ? this._getProfile() : null;
        const intensity = profile?.intensity ?? 0;

        for (const layer of this._layers) {

            layer.update(dt);
            layer.setIntensity(intensity);

        }

        requestAnimationFrame((next) => this._tick(next));

    }

};

console.log("AuraCompositor Loaded");
