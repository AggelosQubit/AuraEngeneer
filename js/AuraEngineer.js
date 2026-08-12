(async () => {

    await Storage.load();

    Renderer.render("#app", { scope: "aura" });

    console.log("AuraEngineer ready.");

})();

console.log("Aura Loaded");
