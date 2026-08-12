const AirLayer = {

    create({ element, power, zIndex, ringScale }) {

        const scale = AuraUtil.powerScale(power);
        const ring = ringScale ?? AuraUtil.ringScale(zIndex);
        const group = AuraUtil.createSvg("g", {
            class: "aura-layer aura-layer--air",
            "data-z": zIndex
        });

        const cx = 50;
        const cy = 50;
        const innerRadius = (16 + ring * 4);
        const bottomRadius = (30 + ring * 14);
        const topRadius = (20 + ring * 8);
        const height = (36 + scale * 6) * ring;
        const bandCount = Math.min(4, 2 + Math.floor(power * 0.2));

        const strokeLight = element.colors[2] ?? "#ffffff";
        const strokeMid = element.colors[0];

        const bands = [];

        for (let index = 0; index < bandCount; index++) {

            const path = AuraUtil.createSvg("path", {
                fill: "none",
                stroke: index % 2 === 0 ? strokeMid : strokeLight,
                "stroke-width": (0.55 + scale * 0.35).toFixed(2),
                "stroke-linecap": "round",
                opacity: (0.22 + index * 0.06).toFixed(2)
            });

            group.appendChild(path);

            bands.push({
                node: path,
                phaseOffset: (index / bandCount) * Math.PI * 2,
                turns: 1.8 + index * 0.12,
                spread: 0.92 + index * 0.03
            });

        }

        const debris = [];
        const debrisCount = Math.min(8, 3 + Math.floor(power * 0.25));

        for (let index = 0; index < debrisCount; index++) {

            const bit = AuraUtil.createSvg("circle", {
                r: (0.4 + Math.random() * 0.7).toFixed(2),
                fill: strokeLight,
                opacity: (0.2 + Math.random() * 0.25).toFixed(2)
            });

            group.appendChild(bit);

            debris.push({
                node: bit,
                angle: Math.random() * Math.PI * 2,
                height: Math.random(),
                speed: 0.0014 + Math.random() * 0.0018,
                orbit: 0.82 + Math.random() * 0.18
            });

        }

        const buildRibbon = (phase, turns, spread) => {

            const steps = 40;
            let d = "";

            for (let step = 0; step <= steps; step++) {

                const t = step / steps;
                const y = cy + height * 0.38 - t * height;
                const radius = Math.max(
                    innerRadius,
                    AuraUtil.lerp(bottomRadius * spread, topRadius, t * t)
                );
                const angle = phase + t * turns * Math.PI * 2;
                const x = cx + Math.cos(angle) * radius;
                const lineY = y + Math.sin(angle * 0.4) * 0.5;

                d += `${step === 0 ? "M" : "L"} ${x.toFixed(2)} ${lineY.toFixed(2)} `;

            }

            return d.trim();

        };

        let rotation = 0;

        return {
            zIndex,
            group,
            power,
            scale,
            ring,
            bands,
            debris,
            buildRibbon,
            cx,
            cy,
            innerRadius,
            bottomRadius,
            topRadius,
            height,
            update(dt) {

                rotation += dt * 0.0014;

                for (const band of this.bands) {

                    const phase = rotation + band.phaseOffset;

                    band.node.setAttribute(
                        "d",
                        this.buildRibbon(phase, band.turns, band.spread)
                    );

                }

                for (const bit of this.debris) {

                    bit.angle += bit.speed * dt;
                    bit.height += dt * 0.00012;

                    if (bit.height > 1) {

                        bit.height = 0;
                        bit.angle = Math.random() * Math.PI * 2;

                    }

                    const t = bit.height;
                    const y = this.cy + this.height * 0.35 - t * this.height;
                    const radius = Math.max(
                        this.innerRadius,
                        AuraUtil.lerp(this.bottomRadius * bit.orbit, this.topRadius, t * t)
                    );
                    const x = this.cx + Math.cos(bit.angle + rotation * 1.2) * radius;
                    const drawY = y + Math.sin(bit.angle * 2) * 0.8;

                    bit.node.setAttribute("cx", x.toFixed(2));
                    bit.node.setAttribute("cy", drawY.toFixed(2));

                }

            },
            setIntensity(intensity) {

                this.group.setAttribute(
                    "opacity",
                    AuraUtil.clamp(AuraUtil.elementOpacity(intensity, this.power) * 0.75, 0.3, 0.85).toFixed(3)
                );

            }
        };

    }

};
