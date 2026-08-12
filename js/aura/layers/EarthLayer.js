const EarthLayer = {

    create({ element, power, zIndex, ringScale }) {

        const scale = AuraUtil.powerScale(power);
        const ring = ringScale ?? AuraUtil.ringScale(zIndex);
        const count = Math.min(7, 2 + Math.floor(power * 0.75));
        const originX = 50;
        const originY = 50;
        const orbitBase = 18 + scale * 5;
        const group = AuraUtil.createSvg("g", {
            class: "aura-layer aura-layer--earth",
            "data-z": zIndex
        });

        const dark = element.colors[2] ?? "#4a3820";
        const shards = [];

        for (let index = 0; index < count; index++) {

            const angle = (index / count) * Math.PI * 2 + Math.random() * 0.35;
            const point = AuraUtil.ringPoint(originX, originY, angle, orbitBase, zIndex);
            const radius = (4 + Math.random() * 7 * scale) * (0.85 + ring * 0.15);

            const wrap = AuraUtil.createSvg("g", { class: "aura-rock-wrap" });

            wrap.setAttribute(
                "transform",
                `translate(${point.x.toFixed(2)}, ${point.y.toFixed(2)})`
            );

            const shadow = AuraUtil.createSvg("ellipse", {
                cx: "0",
                cy: (radius * 0.48).toFixed(2),
                rx: (radius * 0.62).toFixed(2),
                ry: (radius * 0.16).toFixed(2),
                fill: dark,
                opacity: "0.2"
            });

            wrap.appendChild(shadow);

            const rock = AuraUtil.drawRock(wrap, 0, 0, radius, element.colors);

            group.appendChild(wrap);

            shards.push({
                wrap,
                rockMesh: rock.group,
                shadow,
                radius,
                orbitAngle: angle,
                orbitBase,
                orbitSpeed: (0.00007 + Math.random() * 0.00005) * (Math.random() < 0.5 ? 1 : -1),
                baseShadowRx: radius * 0.62,
                bob: Math.random() * Math.PI * 2,
                bobSpeed: 0.00055 + Math.random() * 0.00025
            });

        }

        const dustCount = Math.min(6, 2 + Math.floor(power * 0.4));
        const dustOrbitBase = orbitBase * 0.82;

        for (let index = 0; index < dustCount; index++) {

            const angle = (index / dustCount) * Math.PI * 2 + Math.random() * 0.5;
            const point = AuraUtil.ringPoint(originX, originY, angle, dustOrbitBase, zIndex);

            group.appendChild(AuraUtil.createSvg("circle", {
                cx: point.x.toFixed(1),
                cy: point.y.toFixed(1),
                r: (0.5 + Math.random() * 0.9).toFixed(2),
                fill: element.colors[3] ?? element.colors[1],
                opacity: (0.4 + Math.random() * 0.35).toFixed(2)
            }));

        }

        return {
            zIndex,
            group,
            power,
            scale,
            originX,
            originY,
            shards,
            update(dt) {

                const svg = this.group.ownerSVGElement;
                const floatAmp = AuraUtil.pxToViewBox(svg, 10);

                for (const shard of this.shards) {

                    shard.orbitAngle += dt * shard.orbitSpeed;

                    const point = AuraUtil.ringPoint(
                        this.originX,
                        this.originY,
                        shard.orbitAngle,
                        shard.orbitBase,
                        this.zIndex
                    );

                    shard.wrap.setAttribute(
                        "transform",
                        `translate(${point.x.toFixed(2)}, ${point.y.toFixed(2)})`
                    );

                    shard.bob += dt * shard.bobSpeed;

                    const lift = Math.sin(shard.bob) * floatAmp;
                    const liftRatio = Math.sin(shard.bob);

                    shard.rockMesh.setAttribute(
                        "transform",
                        `translate(0 ${(-lift).toFixed(3)})`
                    );

                    shard.shadow.setAttribute("rx", (shard.baseShadowRx * (1 - liftRatio * 0.12)).toFixed(2));
                    shard.shadow.setAttribute("opacity", (0.12 + (1 - liftRatio) * 0.12).toFixed(3));

                }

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
