const AuraRegistry = {

    _layers: {},

    register(id, factory) {

        this._layers[id] = factory;

    },

    create(entry, context) {

        const factory =
            this._layers[entry.id] ??
            this._layers[entry.motion] ??
            null;

        if (!factory) {

            console.warn("AuraRegistry: no layer for", entry.id);

            return null;

        }

        return factory.create({
            element: entry,
            power: entry.value,
            zIndex: entry.zIndex,
            ringScale: entry.ringScale,
            ...context
        });

    }

};

AuraRegistry.register("earth", EarthLayer);
AuraRegistry.register("lightning", LightningLayer);
AuraRegistry.register("water", WaterLayer);
AuraRegistry.register("fire", FireLayer);
AuraRegistry.register("air", AirLayer);

console.log("AuraRegistry Loaded");
