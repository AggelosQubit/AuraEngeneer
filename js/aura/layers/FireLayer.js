const FireLayer = {

    create({ element, power, zIndex, ringScale }) {

        const scale = AuraUtil.powerScale(power);
        const ring = ringScale ?? AuraUtil.ringScale(zIndex);
        const originX = 50;
        const originY = 50;
        const group = AuraUtil.createSvg("g", {
            class: "aura-layer aura-layer--fire",
            "data-z": zIndex
        });

        const flames = [];
        const flameCount = Math.min(6, 2 + Math.floor(power * 0.65));

        for (let index = 0; index < flameCount; index++) {

            const angle = (index / flameCount) * Math.PI * 2 + Math.random() * 0.3;
            const baseDist = 6 + Math.random() * 10 * scale;
            const point = AuraUtil.ringPoint(originX, originY, angle, baseDist, zIndex);
            const w = (2.5 + Math.random() * 3 * scale) * (0.85 + ring * 0.12);
            const h = (6 + Math.random() * 10 * scale) * (0.85 + ring * 0.12);

            const flame = AuraUtil.createSvg("path", {
                d: AuraUtil.flamePath(point.x, point.y, w, h),
                fill: element.colors[0],
                stroke: element.colors[2] ?? "#aa4400",
                "stroke-width": "0.45",
                opacity: (0.7 + Math.random() * 0.25).toFixed(2)
            });

            group.appendChild(flame);

            flames.push({
                node: flame,
                cx: point.x,
                cy: point.y,
                w,
                h,
                phase: Math.random() * Math.PI * 2,
                rise: 0.01 + Math.random() * 0.015
            });

        }

        return {
            zIndex,
            group,
            power,
            scale,
            ring,
            flames,
            update(dt) {

                for (const flame of this.flames) {

                    flame.phase += dt * flame.rise;

                    const sway = Math.sin(flame.phase * 4) * 1.5 * this.ring;
                    const stretch = 1 + Math.sin(flame.phase * 6) * 0.15;
                    let y = flame.cy - flame.phase * 14 * this.ring;

                    if (y < this.cy - 22 * this.ring) {

                        flame.phase = 0;
                        y = flame.cy;

                    }

                    flame.node.setAttribute(
                        "d",
                        AuraUtil.flamePath(flame.cx + sway, y, flame.w, flame.h * stretch)
                    );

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
