const GraphInteraction = {

    _svg: null,

    _viewport: null,

    _transform: { x: 0, y: 0, scale: 1 },

    MIN_SCALE: 0.2,

    MAX_SCALE: 12,

    _drag: null,

    attach({ svg, viewport, onDragEnd }) {

        this._svg = svg;
        this._viewport = viewport;
        this._onDragEnd = onDragEnd;
        this._transform = { x: 0, y: 0, scale: 1 };

        viewport.addEventListener("wheel", (event) => this._onWheel(event), { passive: false });

        let panStart = null;

        viewport.addEventListener("mousedown", (event) => {

            if (event.target.closest(".concept-node")) {

                return;

            }

            panStart = { x: event.clientX, y: event.clientY, tx: this._transform.x, ty: this._transform.y };

        });

        viewport.addEventListener("click", (event) => {

            if (!event.target.closest(".concept-node")) {

                Modal.close();

            }

        });

        window.addEventListener("mousemove", (event) => {

            if (this._drag) {

                this._moveDrag(event);

                return;

            }

            if (!panStart) {

                return;

            }

            this._transform.x = panStart.tx + (event.clientX - panStart.x);
            this._transform.y = panStart.ty + (event.clientY - panStart.y);
            this._applyTransform();

        });

        window.addEventListener("mouseup", () => {

            panStart = null;

            if (this._drag) {

                this._endDrag();

            }

        });

        svg.querySelectorAll(".concept-node").forEach((node) => {

            node.addEventListener("mousedown", (event) => {

                event.stopPropagation();
                this._startDrag(event, node);

            });

        });

    },

    _applyTransform() {

        if (!this._svg) {

            return;

        }

        const { x, y, scale } = this._transform;

        this._svg.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
        this._svg.style.transformOrigin = "0 0";

    },

    _onWheel(event) {

        event.preventDefault();

        if (!this._svg || !this._viewport) {

            return;

        }

        const anchor = this._getViewportCenterInSvgSpace();

        if (!anchor) {

            return;

        }

        const delta = event.deltaY > 0 ? 0.9 : 1.1;

        this._transform.scale = Math.min(
            this.MAX_SCALE,
            Math.max(this.MIN_SCALE, this._transform.scale * delta)
        );
        this._applyTransform();
        this._panSvgPointToViewportCenter(anchor.x, anchor.y);

    },

    /** Point du graphe actuellement sous le centre du viewport. */
    _getViewportCenterInSvgSpace() {

        const rect = this._viewport.getBoundingClientRect();
        const point = this._svg.createSVGPoint();

        point.x = rect.left + this._viewport.clientWidth / 2;
        point.y = rect.top + this._viewport.clientHeight / 2;

        const ctm = this._svg.getScreenCTM();

        if (!ctm) {

            return null;

        }

        return point.matrixTransform(ctm.inverse());

    },

    /** Décale le pan pour amener (svgX, svgY) au centre du viewport. */
    _panSvgPointToViewportCenter(svgX, svgY) {

        const point = this._svg.createSVGPoint();

        point.x = svgX;
        point.y = svgY;

        const ctm = this._svg.getScreenCTM();

        if (!ctm) {

            return;

        }

        const screen = point.matrixTransform(ctm);
        const rect = this._viewport.getBoundingClientRect();
        const relX = screen.x - rect.left;
        const relY = screen.y - rect.top;

        this._transform.x += this._viewport.clientWidth / 2 - relX;
        this._transform.y += this._viewport.clientHeight / 2 - relY;
        this._applyTransform();

    },

    _getSvgPointViewportRel(svgX, svgY) {

        const point = this._svg.createSVGPoint();

        point.x = svgX;
        point.y = svgY;

        const ctm = this._svg.getScreenCTM();

        if (!ctm) {

            return null;

        }

        const screen = point.matrixTransform(ctm);
        const rect = this._viewport.getBoundingClientRect();

        return {
            relX: screen.x - rect.left,
            relY: screen.y - rect.top
        };

    },

    /** Étend le viewBox pendant le drag ; compense le pan pour garder le nœud visuellement stable. */
    _refreshViewBoxKeepingPoint(svgX, svgY, mode = "expand") {

        const before = this._getSvgPointViewportRel(svgX, svgY);

        if (!before) {

            return;

        }

        Renderer.refreshGraphLayout(mode);

        const after = this._getSvgPointViewportRel(svgX, svgY);

        if (!after) {

            return;

        }

        this._transform.x += before.relX - after.relX;
        this._transform.y += before.relY - after.relY;
        this._applyTransform();

    },

    /** Après placement : viewBox sur tout le graphe + reset pan/zoom → tout visible dans le viewport. */
    fitAllInViewport() {

        Renderer.refreshGraphLayout("fit");
        this._transform = { x: 0, y: 0, scale: 1 };
        this._applyTransform();

    },

    _startDrag(event, node) {

        const conceptId = Number(node.dataset.conceptId);
        const concept = Engine.getConcept(conceptId);

        if (!concept) {

            return;

        }

        this._drag = {
            conceptId,
            node,
            startMouse: this._clientToSvg(event.clientX, event.clientY),
            startConcept: { x: concept.x, y: concept.y }
        };

        Modal.close();

    },

    _moveDrag(event) {

        const drag = this._drag;
        const current = this._clientToSvg(event.clientX, event.clientY);
        const dx = current.x - drag.startMouse.x;
        const dy = current.y - drag.startMouse.y;

        const x = drag.startConcept.x + dx;
        const y = drag.startConcept.y + dy;

        Engine.setConceptPosition(drag.conceptId, x, y);
        drag.node.setAttribute("transform", `translate(${x}, ${y})`);
        Renderer.redrawRelations();
        this._refreshViewBoxKeepingPoint(x, y, "expand");

    },

    _endDrag() {

        if (this._drag && typeof this._onDragEnd === "function") {

            this._onDragEnd(this._drag.conceptId);

        }

        this._drag = null;

    },

    _clientToSvg(clientX, clientY) {

        if (!this._svg) {

            return { x: 0, y: 0 };

        }

        const point = this._svg.createSVGPoint();

        point.x = clientX;
        point.y = clientY;

        const ctm = this._svg.getScreenCTM();

        if (!ctm) {

            return { x: clientX, y: clientY };

        }

        const svgPoint = point.matrixTransform(ctm.inverse());

        return { x: svgPoint.x, y: svgPoint.y };

    },

    focusConcept(conceptId) {

        const concept = Engine.getConcept(conceptId);

        if (!concept || !this._svg || !this._viewport) {

            return;

        }

        this._panSvgPointToViewportCenter(concept.x, concept.y);

    }

};

console.log("GraphInteraction Loaded");
