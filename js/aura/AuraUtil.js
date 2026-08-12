const AuraUtil = {

    SVG_NS: "http://www.w3.org/2000/svg",

    lerp(a, b, t) {

        return a + (b - a) * t;

    },

    clamp(value, min, max) {

        return Math.min(max, Math.max(min, value));

    },

    powerScale(power, reference = 8) {

        return this.clamp(power / reference, 0.35, 1);

    },

    elementOpacity(intensity, power) {

        if (intensity >= 1) {

            return 1;

        }

        const scale = this.powerScale(power);

        return this.clamp(intensity * 0.4 + scale * 0.6, 0.65, 1);

    },

    /** z1 = anneau intérieur, z6 = anneau extérieur. */
    ringScale(zIndex, min = 0.75, max = 1.45) {

        const t = (this.clamp(zIndex, 1, 6) - 1) / 5;

        return min + t * (max - min);

    },

    /** Point sur un anneau concentrique autour du centre aura. */
    ringPoint(cx, cy, angle, distance, zIndex) {

        const ring = this.ringScale(zIndex);
        const d = distance * ring;

        return {
            x: cx + Math.cos(angle) * d,
            y: cy + Math.sin(angle) * d * 0.92
        };

    },

    /** Convertit des pixels écran → unités viewBox (100×100). */
    pxToViewBox(svg, px) {

        const height = svg?.getBoundingClientRect?.().height;

        if (!height) {

            return px * 0.12;

        }

        return (px / height) * 100;

    },

    createSvg(tag, attrs = {}) {

        const node = document.createElementNS(this.SVG_NS, tag);

        for (const [key, value] of Object.entries(attrs)) {

            node.setAttribute(key, String(value));

        }

        return node;

    },

    irregularPolygon(cx, cy, radius, sides, wobble = 0.22) {

        const points = [];

        for (let index = 0; index < sides; index++) {

            const angle = (index / sides) * Math.PI * 2 - Math.PI / 2;
            const r = radius * (1 - wobble + Math.random() * wobble * 2);

            points.push([
                cx + Math.cos(angle) * r,
                cy + Math.sin(angle) * r
            ]);

        }

        return points;

    },

    pointsToAttr(points) {

        return points.map((point) => point.join(",")).join(" ");

    },

    /** Rocher pseudo-3D : face du dessus + faces latérales extrudées. */
    drawRock(group, cx, cy, radius, colors) {

        const sides = 5 + Math.floor(Math.random() * 2);
        const wobble = 0.28 + Math.random() * 0.16;
        const depth = radius * (0.36 + Math.random() * 0.14);
        const extrudeX = depth * 0.5;
        const extrudeY = depth * 0.82;
        const top = [];

        for (let index = 0; index < sides; index++) {

            const angle = (index / sides) * Math.PI * 2 - Math.PI / 2 + (Math.random() - 0.5) * 0.28;
            const r = radius * (1 - wobble + Math.random() * wobble * 2);

            top.push([
                cx + Math.cos(angle) * r,
                cy + Math.sin(angle) * r * 0.72
            ]);

        }

        const bottom = top.map(([x, y]) => [x + extrudeX, y + extrudeY]);

        const dark = colors[2] ?? "#4a3820";
        const mid = colors[0];
        const light = colors[1] ?? "#a3c586";
        const moss = colors[3] ?? light;
        const sideLeft = this.shadeColor(dark, -0.08);
        const sideRight = this.shadeColor(mid, -0.22);

        const rock = this.createSvg("g", { class: "aura-rock" });
        const faces = [];

        for (let index = 0; index < sides; index++) {

            const next = (index + 1) % sides;
            const quad = [top[index], top[next], bottom[next], bottom[index]];
            const avgX = quad.reduce((sum, point) => sum + point[0], 0) / 4;
            const avgY = quad.reduce((sum, point) => sum + point[1], 0) / 4;

            faces.push({
                quad,
                avgY,
                fill: avgX < cx ? sideLeft : sideRight
            });

        }

        faces.sort((left, right) => right.avgY - left.avgY);

        for (const face of faces) {

            rock.appendChild(this.createSvg("polygon", {
                points: this.pointsToAttr(face.quad),
                fill: face.fill,
                stroke: dark,
                "stroke-width": "0.35",
                "stroke-linejoin": "round"
            }));

        }

        rock.appendChild(this.createSvg("polygon", {
            points: this.pointsToAttr(top),
            fill: mid,
            stroke: dark,
            "stroke-width": "0.5",
            "stroke-linejoin": "round"
        }));

        const highlight = top.map(([px, py]) => [
            cx + (px - cx) * 0.5,
            cy + (py - cy) * 0.5
        ]);

        rock.appendChild(this.createSvg("polygon", {
            points: this.pointsToAttr(highlight),
            fill: light,
            opacity: (0.32 + Math.random() * 0.15).toFixed(2),
            stroke: "none"
        }));

        const edgeA = top[0];
        const edgeB = top[Math.floor(sides / 2)];

        rock.appendChild(this.createSvg("line", {
            x1: edgeA[0].toFixed(2),
            y1: edgeA[1].toFixed(2),
            x2: ((edgeA[0] + edgeB[0]) / 2).toFixed(2),
            y2: ((edgeA[1] + edgeB[1]) / 2).toFixed(2),
            stroke: this.shadeColor(dark, 0.1),
            "stroke-width": "0.3",
            opacity: "0.5"
        }));

        if (Math.random() > 0.5) {

            const mossPoint = top[Math.floor(Math.random() * sides)];

            rock.appendChild(this.createSvg("circle", {
                cx: mossPoint[0].toFixed(2),
                cy: mossPoint[1].toFixed(2),
                r: (0.45 + Math.random() * 0.7).toFixed(2),
                fill: moss,
                opacity: (0.4 + Math.random() * 0.2).toFixed(2)
            }));

        }

        group.appendChild(rock);

        return {
            group: rock,
            cx,
            cy,
            radius,
            depth,
            shadowY: cy + radius * 0.48
        };

    },

    /** Assombrit / éclaircit une couleur hex (#rrggbb). */
    shadeColor(hex, amount) {

        const raw = hex.replace("#", "");

        if (raw.length !== 6) {

            return hex;

        }

        const channels = [0, 2, 4].map((offset) => parseInt(raw.slice(offset, offset + 2), 16));
        const shaded = channels.map((channel) =>
            this.clamp(Math.round(channel + amount * 255), 0, 255)
        );

        return `#${shaded.map((value) => value.toString(16).padStart(2, "0")).join("")}`;

    },

    /** @deprecated alias */
    drawCrystal(group, cx, cy, radius, colors, sides = 5) {

        return this.drawRock(group, cx, cy, radius, colors);

    },

    teardropPath(cx, cy, size) {

        const top = cy - size * 1.4;

        return [
            `M ${cx.toFixed(2)} ${cy.toFixed(2)}`,
            `Q ${(cx + size * 0.55).toFixed(2)} ${(cy - size * 0.5).toFixed(2)} ${cx.toFixed(2)} ${top.toFixed(2)}`,
            `Q ${(cx - size * 0.55).toFixed(2)} ${(cy - size * 0.5).toFixed(2)} ${cx.toFixed(2)} ${cy.toFixed(2)}`
        ].join(" ");

    },

    flamePath(cx, cy, w, h) {

        const top = cy - h;

        return [
            `M ${cx.toFixed(2)} ${cy.toFixed(2)}`,
            `C ${(cx + w).toFixed(2)} ${(cy - h * 0.35).toFixed(2)} ${(cx + w * 0.4).toFixed(2)} ${top.toFixed(2)} ${cx.toFixed(2)} ${(top + 2).toFixed(2)}`,
            `C ${(cx - w * 0.4).toFixed(2)} ${top.toFixed(2)} ${(cx - w).toFixed(2)} ${(cy - h * 0.35).toFixed(2)} ${cx.toFixed(2)} ${cy.toFixed(2)}`
        ].join(" ");

    },

    lightningPath(cx, cy, height, segments = 5) {

        const points = [[cx, cy]];
        let x = cx;
        let y = cy;
        const step = height / segments;

        for (let index = 0; index < segments; index++) {

            x += (Math.random() - 0.5) * 14;
            y -= step * (0.75 + Math.random() * 0.5);
            points.push([x, y]);

        }

        return points.map((point) => point.join(",")).join(" ");

    }

};
