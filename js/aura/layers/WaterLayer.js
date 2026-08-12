const WaterLayer = {

    create({ element, power, zIndex, ringScale }) {

        const scale = AuraUtil.powerScale(power);
        const ring = ringScale ?? AuraUtil.ringScale(zIndex);
        const originX = 50;
        const originY = 50;
        const orbitBase = 16 + scale * 4;
        const group = AuraUtil.createSvg("g", {
            class: "aura-layer aura-layer--water",
            "data-z": zIndex
        });

        const stroke = element.colors[2] ?? element.colors[0];
        const fill = element.colors[1] ?? element.colors[0];

        const drops = [];
        const dropCount = Math.min(8, 2 + Math.floor(power * 0.7));

        for (let index = 0; index < dropCount; index++) {

            const angle = (index / dropCount) * Math.PI * 2 + Math.random() * 0.4;
            const point = AuraUtil.ringPoint(originX, originY, angle, orbitBase, zIndex);
            const size = (2.5 + Math.random() * 3.5 * scale) * (0.9 + ring * 0.1);

            const wrap = AuraUtil.createSvg("g", { class: "aura-drop-wrap" });

            wrap.setAttribute(
                "transform",
                `translate(${point.x.toFixed(2)}, ${point.y.toFixed(2)})`
            );

            const drop = AuraUtil.createSvg("path", {
                d: AuraUtil.teardropPath(0, 0, size),
                fill,
                stroke,
                "stroke-width": "0.45",
                opacity: (0.65 + Math.random() * 0.3).toFixed(2)
            });

            wrap.appendChild(drop);
            group.appendChild(wrap);

            drops.push({
                wrap,
                node: drop,
                size,
                orbitAngle: angle,
                orbitBase,
                orbitSpeed: (0.00008 + Math.random() * 0.00005) * (Math.random() < 0.5 ? 1 : -1),
                phase: Math.random() * Math.PI * 2,
                bobSpeed: 0.001 + Math.random() * 0.001
            });

        }

        const ripples = [];
        const rippleCount = Math.min(4, 1 + Math.floor(power * 0.5));
        const rippleOrbitBase = orbitBase * 0.78;

        for (let index = 0; index < rippleCount; index++) {

            const angle = (index / rippleCount) * Math.PI * 2 + Math.random() * 0.25;
            const point = AuraUtil.ringPoint(originX, originY, angle, rippleOrbitBase, zIndex);

            const wrap = AuraUtil.createSvg("g", { class: "aura-ripple-wrap" });

            wrap.setAttribute(
                "transform",
                `translate(${point.x.toFixed(2)}, ${point.y.toFixed(2)})`
            );

            const ripple = AuraUtil.createSvg("ellipse", {
                cx: "0",
                cy: "0",
                rx: ((4 + index * 2) * ring).toFixed(1),
                ry: ((1.5 + index * 0.5) * ring).toFixed(1),
                fill: "none",
                stroke,
                "stroke-width": "0.6",
                opacity: "0.55"
            });

            wrap.appendChild(ripple);
            group.appendChild(wrap);

            ripples.push({
                wrap,
                node: ripple,
                orbitAngle: angle,
                orbitBase: rippleOrbitBase,
                orbitSpeed: (0.00005 + Math.random() * 0.00004) * (index % 2 === 0 ? 1 : -1),
                phase: Math.random() * Math.PI * 2,
                baseRx: (4 + index * 2) * ring
            });

        }

        const wave = AuraUtil.createSvg("path", {
            fill: "none",
            stroke,
            "stroke-width": (1.4 + scale * 0.8).toFixed(2),
            "stroke-linecap": "round",
            opacity: "0.75"
        });

        group.appendChild(wave);

        return {
            zIndex,
            group,
            power,
            scale,
            ring,
            originX,
            originY,
            drops,
            ripples,
            wave,
            phase: 0,
            update(dt) {

                this.phase += dt * 0.001;

                for (const drop of this.drops) {

                    drop.orbitAngle += dt * drop.orbitSpeed;
                    drop.phase += drop.bobSpeed * dt;

                    const wobble = Math.sin(drop.phase) * 0.06;
                    const point = AuraUtil.ringPoint(
                        this.originX,
                        this.originY,
                        drop.orbitAngle + wobble,
                        drop.orbitBase,
                        this.zIndex
                    );

                    drop.wrap.setAttribute(
                        "transform",
                        `translate(${point.x.toFixed(2)}, ${point.y.toFixed(2)})`
                    );

                }

                for (const ripple of this.ripples) {

                    ripple.orbitAngle += dt * ripple.orbitSpeed;
                    ripple.phase += dt * 0.0012;

                    const point = AuraUtil.ringPoint(
                        this.originX,
                        this.originY,
                        ripple.orbitAngle,
                        ripple.orbitBase,
                        this.zIndex
                    );

                    ripple.wrap.setAttribute(
                        "transform",
                        `translate(${point.x.toFixed(2)}, ${point.y.toFixed(2)})`
                    );

                    const pulse = 1 + Math.sin(ripple.phase) * 0.25;

                    ripple.node.setAttribute("rx", (ripple.baseRx * pulse).toFixed(2));
                    ripple.node.setAttribute("opacity", (0.35 + Math.sin(ripple.phase) * 0.25).toFixed(2));

                }

                const span = 34 * this.ring;
                const yBase = this.originY + 8 * this.ring + Math.sin(this.phase) * 1.5;

                this.wave.setAttribute(
                    "d",
                    `M ${(this.originX - span).toFixed(1)} ${yBase.toFixed(1)} Q ${this.originX} ${(yBase - 5 - this.scale * 3).toFixed(1)} ${(this.originX + span).toFixed(1)} ${(yBase + 1).toFixed(1)}`
                );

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
