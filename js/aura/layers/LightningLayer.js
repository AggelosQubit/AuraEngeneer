const LightningLayer = {

    create({ element, power, zIndex, ringScale }) {

        const scale = AuraUtil.powerScale(power);
        const ring = ringScale ?? AuraUtil.ringScale(zIndex);
        const originX = 50;
        const originY = 50;
        const group = AuraUtil.createSvg("g", {
            class: "aura-layer aura-layer--lightning",
            "data-z": zIndex
        });

        const bolt = AuraUtil.createSvg("polyline", {
            fill: "none",
            stroke: element.colors[3] ?? "#E8B400",
            "stroke-width": (1.2 + scale * 1.4).toFixed(2),
            "stroke-linecap": "round",
            "stroke-linejoin": "round",
            opacity: "0"
        });

        const glow = AuraUtil.createSvg("polyline", {
            fill: "none",
            stroke: element.colors[0],
            "stroke-width": (3.5 + scale * 4).toFixed(2),
            "stroke-linecap": "round",
            "stroke-linejoin": "round",
            opacity: "0",
            filter: "url(#aura-glow-soft)"
        });

        const core = AuraUtil.createSvg("polyline", {
            fill: "none",
            stroke: element.colors[2] ?? "#FFF9C4",
            "stroke-width": (0.6 + scale * 0.6).toFixed(2),
            "stroke-linecap": "round",
            "stroke-linejoin": "round",
            opacity: "0"
        });

        const branch = AuraUtil.createSvg("polyline", {
            fill: "none",
            stroke: element.colors[0],
            "stroke-width": "0.7",
            "stroke-linecap": "round",
            opacity: "0"
        });

        group.appendChild(glow);
        group.appendChild(bolt);
        group.appendChild(core);
        group.appendChild(branch);

        let elapsed = 0;
        let visible = 0;

        return {
            zIndex,
            group,
            power,
            scale,
            ring,
            originX,
            originY,
            update(dt) {

                elapsed += dt;
                visible = Math.max(0, visible - dt);

                if (elapsed >= 260 + Math.random() * 140) {

                    elapsed = 0;
                    visible = 100 + Math.random() * 60;

                    const angle = (Math.random() - 0.5) * Math.PI * 0.5;
                    const startDist = 4 + Math.random() * 6;
                    const start = AuraUtil.ringPoint(this.originX, this.originY, angle, startDist, this.zIndex);
                    const startY = this.originY + (14 + Math.random() * 8) * this.ring;
                    const path = AuraUtil.lightningPath(
                        start.x,
                        startY,
                        (20 + this.scale * 16) * this.ring,
                        4 + Math.floor(this.power * 0.35)
                    );

                    bolt.setAttribute("points", path);
                    glow.setAttribute("points", path);
                    core.setAttribute("points", path);

                    const points = path.split(" ").map((pair) => pair.split(",").map(Number));
                    const mid = points[Math.floor(points.length / 2)] ?? [start.x, startY];

                    branch.setAttribute(
                        "points",
                        `${mid[0]},${mid[1]} ${mid[0] + (Math.random() - 0.5) * 16 * this.ring},${mid[1] + 4 + Math.random() * 8}`
                    );

                }

                const flash = visible > 0 ? AuraUtil.clamp(visible / 90, 0, 1) : 0;

                bolt.setAttribute("opacity", (flash * 1).toFixed(3));
                glow.setAttribute("opacity", (flash * 0.7).toFixed(3));
                core.setAttribute("opacity", (flash * 1).toFixed(3));
                branch.setAttribute("opacity", (flash * 0.9).toFixed(3));

            },
            setIntensity(intensity) {

                this.group.setAttribute(
                    "opacity",
                    AuraUtil.elementOpacity(intensity, this.power).toFixed(3)
                );

            }
        };

    }

};
