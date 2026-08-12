const Layout = {

    NODE_RADIUS: 36,

    MIN_GAP: 24,

    LABEL_LINE_HEIGHT: 30,

    LAYER_X_SPACING: 220,

    LAYER_Y_SPACING: 140,

    /** Estime la boîte autour d'un nœud (cercle + label sous le nœud). */
    getNodeBounds(concept) {

        const label =
            typeof Engine !== "undefined" && typeof Engine.conceptLabel === "function"
                ? Engine.conceptLabel(concept)
                : (concept.label ?? "");

        const halfW = Math.max(this.NODE_RADIUS, label.length * 3.6);
        const halfH = this.NODE_RADIUS + this.LABEL_LINE_HEIGHT;

        return { halfW, halfH };

    },

    /** Placement initial si x/y manquants (grille simple). */
    initialPosition(index, total, spacing = 160) {

        const cols = Math.max(1, Math.ceil(Math.sqrt(total)));

        const row = Math.floor(index / cols);
        const col = index % cols;

        return {
            x: 120 + col * spacing,
            y: 120 + row * spacing
        };

    },

    ensureConceptPositions(concepts) {

        const total = concepts.length;

        concepts.forEach((concept, index) => {

            if (typeof concept.x !== "number" || typeof concept.y !== "number") {

                const position = this.initialPosition(index, total);

                concept.x = position.x;
                concept.y = position.y;

            }

        });

    },

    countOverlaps(concepts) {

        let count = 0;

        for (let i = 0; i < concepts.length; i += 1) {

            for (let j = i + 1; j < concepts.length; j += 1) {

                if (this._boxesOverlap(concepts[i], concepts[j])) {

                    count += 1;

                }

            }

        }

        return count;

    },

    _boxesOverlap(a, b, minGap = this.MIN_GAP) {

        const boxA = this.getNodeBounds(a);
        const boxB = this.getNodeBounds(b);
        const dx = Math.abs(b.x - a.x);
        const dy = Math.abs(b.y - a.y);

        return (
            dx < boxA.halfW + boxB.halfW + minGap &&
            dy < boxA.halfH + boxB.halfH + minGap
        );

    },

    countEdgeCrossings(concepts, relations) {

        const byId = new Map(concepts.map((concept) => [concept.id, concept]));
        const edges = [];

        for (const relation of relations ?? []) {

            const source = byId.get(relation.source);
            const target = byId.get(relation.target);

            if (source && target) {

                edges.push({ source, target });

            }

        }

        let crossings = 0;

        for (let i = 0; i < edges.length; i += 1) {

            for (let j = i + 1; j < edges.length; j += 1) {

                if (this._segmentsCross(edges[i], edges[j])) {

                    crossings += 1;

                }

            }

        }

        return crossings;

    },

    _segmentsCross(edgeA, edgeB) {

        const shared =
            edgeA.source === edgeB.source ||
            edgeA.source === edgeB.target ||
            edgeA.target === edgeB.source ||
            edgeA.target === edgeB.target;

        if (shared) {

            return false;

        }

        const a = edgeA.source;
        const b = edgeA.target;
        const c = edgeB.source;
        const d = edgeB.target;

        return (
            this._ccw(a, c, d) !== this._ccw(b, c, d) &&
            this._ccw(a, b, c) !== this._ccw(a, b, d)
        );

    },

    _ccw(p, q, r) {

        return (r.y - p.y) * (q.x - p.x) > (q.y - p.y) * (r.x - p.x);

    },

    _buildGraph(concepts, relations) {

        const ids = concepts.map((concept) => concept.id);
        const idSet = new Set(ids);
        const inDegree = new Map(ids.map((id) => [id, 0]));
        const outAdj = new Map(ids.map((id) => [id, []]));
        const inAdj = new Map(ids.map((id) => [id, []]));

        for (const relation of relations ?? []) {

            if (!idSet.has(relation.source) || !idSet.has(relation.target)) {

                continue;

            }

            outAdj.get(relation.source).push(relation.target);
            inAdj.get(relation.target).push(relation.source);
            inDegree.set(relation.target, inDegree.get(relation.target) + 1);

        }

        return { ids, inDegree, outAdj, inAdj };

    },

    _assignLayers(ids, relations) {

        const layer = new Map(ids.map((id) => [id, 0]));

        for (let pass = 0; pass < ids.length; pass += 1) {

            let changed = false;

            for (const relation of relations ?? []) {

                if (!layer.has(relation.source) || !layer.has(relation.target)) {

                    continue;

                }

                const nextLayer = layer.get(relation.source) + 1;

                if (nextLayer > layer.get(relation.target)) {

                    layer.set(relation.target, nextLayer);
                    changed = true;

                }

            }

            if (!changed) {

                break;

            }

        }

        return layer;

    },

    _groupByLayer(ids, layerMap) {

        const layers = new Map();

        for (const id of ids) {

            const layer = layerMap.get(id) ?? 0;

            if (!layers.has(layer)) {

                layers.set(layer, []);

            }

            layers.get(layer).push(id);

        }

        return layers;

    },

    _orderLayers(ids, layers, inAdj, outAdj) {

        const orderIndex = new Map();

        ids.forEach((id, index) => orderIndex.set(id, index));

        const maxLayer = Math.max(...layers.keys(), 0);

        for (let pass = 0; pass < 8; pass += 1) {

            for (let layer = 1; layer <= maxLayer; layer += 1) {

                const nodes = layers.get(layer);

                if (!nodes) {

                    continue;

                }

                nodes.sort((left, right) => {

                    const leftScore = this._barycenter(left, inAdj, orderIndex);
                    const rightScore = this._barycenter(right, inAdj, orderIndex);

                    return leftScore - rightScore || left - right;

                });

                nodes.forEach((id, index) => orderIndex.set(id, index));

            }

            for (let layer = maxLayer - 1; layer >= 0; layer -= 1) {

                const nodes = layers.get(layer);

                if (!nodes) {

                    continue;

                }

                nodes.sort((left, right) => {

                    const leftScore = this._barycenter(left, outAdj, orderIndex);
                    const rightScore = this._barycenter(right, outAdj, orderIndex);

                    return leftScore - rightScore || left - right;

                });

                nodes.forEach((id, index) => orderIndex.set(id, index));

            }

        }

        return layers;

    },

    _barycenter(nodeId, adjacency, orderIndex) {

        const neighbors = adjacency.get(nodeId) ?? [];

        if (!neighbors.length) {

            return orderIndex.get(nodeId) ?? 0;

        }

        const total = neighbors.reduce(
            (sum, neighborId) => sum + (orderIndex.get(neighborId) ?? 0),
            0
        );

        return total / neighbors.length;

    },

    /** Layout dirigé par le graphe : couches horizontales + ordre anti-croisement. */
    layoutByLayers(concepts, relations) {

        if (!concepts.length) {

            return;

        }

        const byId = new Map(concepts.map((concept) => [concept.id, concept]));
        const ids = concepts.map((concept) => concept.id);
        const { inAdj, outAdj } = this._buildGraph(concepts, relations);
        const layerMap = this._assignLayers(ids, relations);
        const layers = this._groupByLayer(ids, layerMap);

        this._orderLayers(ids, layers, inAdj, outAdj);

        const maxLayer = Math.max(...layers.keys(), 0);
        const tallestLayer = Math.max(
            ...Array.from(layers.values(), (nodes) => nodes.length),
            1
        );
        const totalHeight = tallestLayer * this.LAYER_Y_SPACING;

        for (let layer = 0; layer <= maxLayer; layer += 1) {

            const nodes = layers.get(layer) ?? [];
            const layerHeight = nodes.length * this.LAYER_Y_SPACING;
            const yOffset = (totalHeight - layerHeight) / 2;

            nodes.forEach((id, index) => {

                const concept = byId.get(id);

                if (!concept) {

                    return;

                }

                concept.x = 100 + layer * this.LAYER_X_SPACING;
                concept.y = 80 + yOffset + index * this.LAYER_Y_SPACING;

            });

        }

    },

    shouldAutoGraphLayout(concepts, relations) {

        if (!relations?.length || concepts.length < 2) {

            return false;

        }

        if (this.countOverlaps(concepts) > 0) {

            return true;

        }

        return this.countEdgeCrossings(concepts, relations) > 6;

    },

    /** Écarte les nœuds qui se chevauchent (cercle + label). */
    resolveOverlaps(concepts, options = {}) {

        if (concepts.length < 2) {

            return;

        }

        const iterations = options.iterations ?? 120;
        const minGap = options.minGap ?? this.MIN_GAP;

        for (let iter = 0; iter < iterations; iter += 1) {

            let moved = false;

            for (let i = 0; i < concepts.length; i += 1) {

                for (let j = i + 1; j < concepts.length; j += 1) {

                    const a = concepts[i];
                    const b = concepts[j];
                    const boxA = this.getNodeBounds(a);
                    const boxB = this.getNodeBounds(b);

                    const dx = b.x - a.x;
                    const dy = b.y - a.y;

                    const overlapX = boxA.halfW + boxB.halfW + minGap - Math.abs(dx);
                    const overlapY = boxA.halfH + boxB.halfH + minGap - Math.abs(dy);

                    if (overlapX <= 0 || overlapY <= 0) {

                        continue;

                    }

                    moved = true;

                    if (overlapX <= overlapY) {

                        const push = overlapX / 2 + 1;
                        const sign = dx === 0 ? (j % 2 ? 1 : -1) : Math.sign(dx);

                        a.x -= push * sign;
                        b.x += push * sign;

                    } else {

                        const push = overlapY / 2 + 1;
                        const sign = dy === 0 ? (j % 2 ? 1 : -1) : Math.sign(dy);

                        a.y -= push * sign;
                        b.y += push * sign;

                    }

                }

            }

            if (!moved) {

                break;

            }

        }

    },

    /** Positions initiales + layout graphe au premier chargement. */
    applyInitialLayout(concepts, relations = []) {

        this.ensureConceptPositions(concepts);

        if (this.shouldAutoGraphLayout(concepts, relations)) {

            this.layoutByLayers(concepts, relations);

        }

        this.resolveOverlaps(concepts);

    },

    moveConcept(conceptId, x, y) {

        return Engine.setConceptPosition(conceptId, x, y);

    }

};

console.log("Layout Loaded");
