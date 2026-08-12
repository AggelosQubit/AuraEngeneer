const Navigation = {

    _dirty: false,

    markDirty() {

        this._dirty = true;

    },

    clearDirty() {

        this._dirty = false;

    },

    goto(page) {

        if (this._dirty && !confirm("Unsaved changes — leave anyway?")) {

            return;

        }

        window.location.href = page;

    },

    gotoSkillTree() {

        this.goto("SkillTree.html");

    },

    gotoAura() {

        this.goto("AuraEngineer.html");

    }

};

console.log("Navigation Loaded");
