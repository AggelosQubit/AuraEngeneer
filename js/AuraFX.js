/** Back-compat entry — procedural aura compositor over the sprite. */
const AuraFX = {

    attach(wrapperSelector, getProfile) {

        AuraCompositor.attach(wrapperSelector, getProfile);

    },

    detach() {

        AuraCompositor.detach();

    }

};

console.log("AuraFX Loaded");
