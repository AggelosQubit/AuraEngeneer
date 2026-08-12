/**
 * Copie embarquée des fichiers data/*.json pour ouverture en file://
 * (Chrome bloque fetch sur les JSON locaux). En http(s), Storage charge data/ d'abord.
 * Après édition des JSON, resynchroniser ce fichier ou utiliser `npx serve .`
 */
const DataBundle = {

    get() {

        return {
            engineer: {
                id: "daintycadet",
                name: "Dainty Cadet",
                sprite: "auraEngeneer.gif",
                description: "Développeur FullStack",
                version: 1
            },
            concepts: [
                {
                    id: 1,
                    label: "HTML",
                    difficulty: 2,
                    affinities: [0, 0, 0, 1, 1],
                    icon: "html.png",
                    x: 180,
                    y: 320,
                    states: [
                        { value: "UNKNOWN", date: "2014-06-01" },
                        { value: "MASTERED", date: "2014-08-15" }
                    ]
                },
                {
                    id: 2,
                    label: "JavaScript",
                    difficulty: 9,
                    affinities: [0, 3, 1, 1, 2],
                    icon: "javascript.png",
                    x: 340,
                    y: 280,
                    states: [
                        { value: "UNKNOWN", date: "2014-06-01" },
                        { value: "UNDERSTOOD", date: "2015-06-01" },
                        { value: "MASTERED", date: "2018-03-01" }
                    ]
                },
                {
                    id: 3,
                    label: "Github",
                    difficulty: 6,
                    affinities: [2, 0, 0, 0, 2],
                    icon: "github.png",
                    x: 180,
                    y: 160,
                    states: [
                        { value: "UNKNOWN", date: "2014-09-01" },
                        { value: "MASTERED", date: "2018-06-01" }
                    ]
                },
                {
                    id: 4,
                    label: "POO",
                    difficulty: 6,
                    affinities: [0, 0, 0, 0, 4],
                    icon: "oop.png",
                    x: 500,
                    y: 480,
                    states: [
                        { value: "UNKNOWN", date: "2012-09-01" },
                        { value: "UNDERSTOOD", date: "2014-06-01" },
                        { value: "MASTERED", date: "2016-06-01" }
                    ]
                },
                {
                    id: 5,
                    label: "PHP",
                    difficulty: 5,
                    affinities: [1, 0, 2, 0, 1],
                    icon: "php.png",
                    x: 340,
                    y: 420,
                    states: [
                        { value: "UNKNOWN", date: "2014-06-01" },
                        { value: "UNDERSTOOD", date: "2015-08-01" }
                    ]
                },
                {
                    id: 6,
                    label: "Bootstrap",
                    difficulty: 4,
                    affinities: [0, 0, 0, 2, 1],
                    icon: "bootstrap.png",
                    x: 180,
                    y: 440,
                    states: [
                        { value: "UNKNOWN", date: "2014-06-01" },
                        { value: "MASTERED", date: "2018-01-01" }
                    ]
                },
                {
                    id: 7,
                    label: "TypeScript",
                    difficulty: 7,
                    affinities: [0, 2, 0, 0, 2],
                    icon: "typescript.png",
                    x: 500,
                    y: 180,
                    states: [
                        { value: "UNKNOWN", date: "2023-03-01" },
                        { value: "UNDERSTOOD", date: "2023-06-01" },
                        { value: "MASTERED", date: "2024-01-01" }
                    ]
                },
                {
                    id: 8,
                    label: "Angular",
                    difficulty: 9,
                    affinities: [0, 2, 0, 2, 3],
                    icon: "angular.png",
                    x: 660,
                    y: 200,
                    states: [
                        { value: "UNKNOWN", date: "2023-03-01" },
                        { value: "UNDERSTOOD", date: "2023-06-01" },
                        { value: "MASTERED", date: "2024-11-01" }
                    ]
                },
                {
                    id: 9,
                    label: "Node.js",
                    difficulty: 8,
                    affinities: [0, 2, 2, 0, 1],
                    icon: "node.png",
                    x: 500,
                    y: 320,
                    states: [
                        { value: "UNKNOWN", date: "2018-01-01" },
                        { value: "MASTERED", date: "2019-06-01" }
                    ]
                },
                {
                    id: 10,
                    label: "Express",
                    difficulty: 7,
                    affinities: [0, 1, 3, 0, 1],
                    icon: "express.png",
                    x: 660,
                    y: 340,
                    states: [
                        { value: "UNKNOWN", date: "2024-01-01" },
                        { value: "MASTERED", date: "2024-11-01" }
                    ]
                },
                {
                    id: 11,
                    label: "REST APIs",
                    difficulty: 7,
                    affinities: [0, 1, 2, 1, 2],
                    icon: "api.png",
                    x: 820,
                    y: 300,
                    states: [
                        { value: "UNKNOWN", date: "2018-06-01" },
                        { value: "MASTERED", date: "2020-03-01" }
                    ]
                },
                {
                    id: 12,
                    label: "PostgreSQL",
                    difficulty: 8,
                    affinities: [4, 0, 2, 0, 0],
                    icon: "postgres.png",
                    x: 820,
                    y: 460,
                    states: [
                        { value: "UNKNOWN", date: "2018-09-01" },
                        { value: "UNDERSTOOD", date: "2019-06-01" },
                        { value: "MASTERED", date: "2021-06-01" }
                    ]
                },
                {
                    id: 13,
                    label: "MySQL",
                    difficulty: 6,
                    affinities: [3, 0, 2, 0, 0],
                    icon: "mysql.png",
                    x: 660,
                    y: 480,
                    states: [
                        { value: "UNKNOWN", date: "2014-06-01" },
                        { value: "MASTERED", date: "2023-08-01" }
                    ]
                },
                {
                    id: 14,
                    label: "MongoDB",
                    difficulty: 6,
                    affinities: [1, 0, 3, 0, 1],
                    icon: "mongodb.png",
                    x: 820,
                    y: 160,
                    states: [
                        { value: "UNKNOWN", date: "2024-01-01" },
                        { value: "MASTERED", date: "2025-03-01" }
                    ]
                },
                {
                    id: 15,
                    label: "GOLD (Wynsure)",
                    difficulty: 8,
                    affinities: [3, 0, 0, 0, 1],
                    icon: "gold.png",
                    x: 340,
                    y: 560,
                    states: [
                        { value: "UNKNOWN", date: "2018-01-01" },
                        { value: "UNDERSTOOD", date: "2019-06-01" },
                        { value: "MASTERED", date: "2022-06-01" }
                    ]
                },
                {
                    id: 16,
                    label: "C# .NET",
                    difficulty: 7,
                    affinities: [1, 1, 0, 1, 2],
                    icon: "csharp.png",
                    x: 500,
                    y: 620,
                    states: [
                        { value: "UNKNOWN", date: "2023-03-01" },
                        { value: "UNDERSTOOD", date: "2023-08-01" }
                    ]
                },
                {
                    id: 17,
                    label: "MVC",
                    difficulty: 5,
                    affinities: [0, 0, 0, 0, 4],
                    icon: "mvc.png",
                    x: 340,
                    y: 80,
                    states: [
                        { value: "UNKNOWN", date: "2015-06-01" },
                        { value: "UNDERSTOOD", date: "2018-06-01" },
                        { value: "MASTERED", date: "2020-06-01" }
                    ]
                },
                {
                    id: 18,
                    label: "CI/CD",
                    difficulty: 4,
                    affinities: [2, 1, 0, 0, 1],
                    icon: "cicd.png",
                    x: 660,
                    y: 620,
                    states: [
                        { value: "UNKNOWN", date: "2018-09-01" },
                        { value: "UNDERSTOOD", date: "2020-09-01" },
                        { value: "TOREVIEW", date: "2026-01-01" }
                    ]
                },
                {
                    id: 19,
                    label: "Azure",
                    difficulty: 6,
                    affinities: [4, 0, 0, 0, 1],
                    icon: "azure.png",
                    x: 980,
                    y: 200,
                    states: [
                        { value: "UNKNOWN", date: "2023-03-01" },
                        { value: "UNDERSTOOD", date: "2023-08-01" },
                        { value: "TOREVIEW", date: "2026-01-01" }
                    ]
                },
                {
                    id: 20,
                    label: "TDD",
                    difficulty: 4,
                    affinities: [1, 1, 0, 2, 0],
                    icon: "tdd.png",
                    x: 500,
                    y: 80,
                    states: [
                        { value: "UNKNOWN", date: "2018-06-01" },
                        { value: "MASTERED", date: "2020-06-01" }
                    ]
                },
                {
                    id: 21,
                    label: "Agile & Scrum",
                    difficulty: 5,
                    affinities: [0, 0, 0, 1, 3],
                    icon: "agile.png",
                    x: 180,
                    y: 80,
                    states: [
                        { value: "UNKNOWN", date: "2018-01-01" },
                        { value: "MASTERED", date: "2019-01-01" }
                    ]
                },
                {
                    id: 22,
                    label: "LLM & IA Générative",
                    difficulty: 6,
                    affinities: [0, 3, 0, 2, 2],
                    icon: "ai.png",
                    x: 980,
                    y: 80,
                    states: [
                        { value: "UNKNOWN", date: "2024-01-01" },
                        { value: "UNDERSTOOD", date: "2024-06-01" },
                        { value: "MASTERED", date: "2025-06-01" }
                    ]
                },
                {
                    id: 23,
                    label: "Material UI",
                    difficulty: 4,
                    affinities: [0, 0, 0, 3, 1],
                    icon: "material.png",
                    x: 820,
                    y: 80,
                    states: [
                        { value: "UNKNOWN", date: "2023-03-01" },
                        { value: "MASTERED", date: "2023-08-01" }
                    ]
                },
                {
                    id: 24,
                    label: "IIS",
                    difficulty: 4,
                    affinities: [4, 0, 0, 0, 0],
                    icon: "iis.png",
                    x: 980,
                    y: 460,
                    states: [
                        { value: "UNKNOWN", date: "2018-09-01" },
                        { value: "UNDERSTOOD", date: "2020-03-01" },
                        { value: "TOREVIEW", date: "2026-01-01" }
                    ]
                },
                {
                    id: 25,
                    label: "Puppeteer",
                    difficulty: 5,
                    affinities: [0, 2, 1, 0, 1],
                    icon: "puppeteer.png",
                    x: 980,
                    y: 340,
                    states: [
                        { value: "UNKNOWN", date: "2024-06-01" },
                        { value: "UNDERSTOOD", date: "2025-01-01" }
                    ]
                },
                {
                    id: 26,
                    label: "React (notions)",
                    difficulty: 4,
                    affinities: [0, 1, 0, 2, 1],
                    icon: "react.png",
                    x: 660,
                    y: 80,
                    states: [
                        { value: "UNKNOWN", date: "2024-01-01" },
                        { value: "TOREVIEW", date: "2025-01-01" }
                    ]
                },
                {
                    id: 27,
                    label: "Jira",
                    difficulty: 5,
                    affinities: [2, 0, 1, 0, 1],
                    icon: "jira.png",
                    x: 340,
                    y: 700,
                    states: [
                        { value: "UNKNOWN", date: "2018-06-01" },
                        { value: "MASTERED", date: "2019-09-01" }
                    ]
                },
                {
                    id: 28,
                    label: "Java",
                    difficulty: 7,
                    affinities: [1, 1, 0, 0, 2],
                    icon: "java.png",
                    x: 420,
                    y: 540,
                    states: [
                        { value: "UNKNOWN", date: "2012-09-01" },
                        { value: "UNDERSTOOD", date: "2014-06-01" },
                        { value: "TOREVIEW", date: "2026-01-01" }
                    ]
                },
                {
                    id: 29,
                    label: "Load Balancing",
                    difficulty: 4,
                    affinities: [3, 0, 0, 0, 1],
                    icon: "loadbalancing.png",
                    x: 980,
                    y: 540,
                    states: [
                        { value: "UNKNOWN", date: "2018-09-01" },
                        { value: "UNDERSTOOD", date: "2020-03-01" },
                        { value: "TOREVIEW", date: "2026-01-01" }
                    ]
                },
                {
                    id: 30,
                    label: "Jenkins",
                    difficulty: 4,
                    affinities: [3, 0, 0, 0, 0],
                    icon: "jenkins.png",
                    x: 780,
                    y: 620,
                    states: [
                        { value: "UNKNOWN", date: "2018-09-01" },
                        { value: "UNDERSTOOD", date: "2020-09-01" },
                        { value: "TOREVIEW", date: "2026-01-01" }
                    ]
                },
                {
                    id: 31,
                    label: "Hexagonal Architecture",
                    difficulty: 5,
                    affinities: [0, 0, 0, 0, 4],
                    icon: "hexagonal.png",
                    x: 420,
                    y: 80,
                    states: [
                        { value: "UNKNOWN", date: "2020-01-01" },
                        { value: "UNDERSTOOD", date: "2024-01-01" },
                        { value: "TOREVIEW", date: "2026-01-01" }
                    ]
                },
                {
                    id: 32,
                    label: "E2E Testing",
                    difficulty: 4,
                    affinities: [1, 0, 0, 2, 1],
                    icon: "e2e.png",
                    x: 580,
                    y: 80,
                    states: [
                        { value: "UNKNOWN", date: "2018-06-01" },
                        { value: "UNDERSTOOD", date: "2019-06-01" },
                        { value: "MASTERED", date: "2020-06-01" }
                    ]
                },
                {
                    id: 33,
                    label: "CSS",
                    difficulty: 2,
                    affinities: [0, 0, 0, 2, 1],
                    icon: "css.png",
                    x: 180,
                    y: 400,
                    states: [
                        { value: "UNKNOWN", date: "2014-06-01" },
                        { value: "MASTERED", date: "2014-08-15" }
                    ]
                }
            ],
            elements: [
                {
                    id: "earth",
                    name: "Earth",
                    aspect: "Backend & infra — bases de données, serveurs, DevOps, stabilité système",
                    colors: ["#8b6914", "#a3c586", "#6b5344", "#c4a574"],
                    glowInner: "rgba(139, 105, 20, 0.22)",
                    glowOuter: "rgba(60, 45, 15, 0.06)",
                    motion: "fall"
                },
                {
                    id: "lightning",
                    name: "Lightning",
                    aspect: "Runtime & performance — JavaScript, TypeScript, logique, vitesse d'exécution",
                    colors: ["#F7D02C", "#FFCB05", "#FFF9C4", "#E8B400"],
                    glowInner: "rgba(255, 203, 5, 0.45)",
                    glowOuter: "rgba(232, 180, 0, 0.12)",
                    motion: "spark"
                },
                {
                    id: "water",
                    name: "Water",
                    aspect: "Data & flux — APIs REST, SQL/NoSQL, streaming, circulation des données",
                    colors: ["#4a9fd4", "#7ec8e8", "#a8dff5", "#2d7aaa"],
                    glowInner: "rgba(74, 159, 212, 0.24)",
                    glowOuter: "rgba(30, 80, 120, 0.06)",
                    motion: "flow"
                },
                {
                    id: "fire",
                    name: "Fire",
                    aspect: "Produit & UI — frontend, créativité, expérience utilisateur, intensité",
                    colors: ["#ff6b35", "#ffb347", "#ff9933", "#ffe566"],
                    glowInner: "rgba(255, 120, 40, 0.3)",
                    glowOuter: "rgba(200, 60, 0, 0.08)",
                    motion: "rise"
                },
                {
                    id: "air",
                    name: "Air",
                    aspect: "Architecture & abstraction — patterns, MVC, hexagonal, méthodo, design logiciel",
                    colors: ["#c8e6ff", "#e8f4ff", "#ffffff", "#a8d4f0"],
                    glowInner: "rgba(200, 230, 255, 0.18)",
                    glowOuter: "rgba(100, 150, 200, 0.04)",
                    motion: "drift"
                }
            ],
            titles: [
                {
                    id: 1,
                    name: "Maître des Deux Royaumes",
                    namePro: "Développeur full stack (front + back)",
                    description: "Quête accomplie : tu règnes sur le royaume du client et celui du serveur.",
                    concepts: [1, 33, 2, 7, 8, 9, 10, 11]
                },
                {
                    id: 2,
                    name: "Gardien de Wynsure",
                    namePro: "Ingénieur plateforme Wynsure (Wyde, 4 ans)",
                    description: "Titre de vétéran : quatre campagnes sur la forteresse Wynsure.",
                    concepts: [15, 12, 18, 30, 24, 29, 27]
                },
                {
                    id: 3,
                    name: "Invocateur Angular",
                    namePro: "Angular en production (v14 à v20)",
                    description: "Rang obtenu : les composants v14 à v20 répondent à ton appel.",
                    concepts: [7, 8, 23]
                },
                {
                    id: 4,
                    name: "Canalisateur de Flux",
                    namePro: "Back-end Node, APIs REST & MongoDB",
                    description: "Pouvoir débloqué : tu ouvres les portails REST et diriges les rivières de données.",
                    concepts: [9, 10, 11, 14]
                },
                {
                    id: 5,
                    name: "Oracle du Code",
                    namePro: "Développement assisté par IA (LLM)",
                    description: "Prestige rare : les esprits LLM éclairent ta forge de code.",
                    concepts: [22, 2, 17]
                },
                {
                    id: 6,
                    name: "Paladin de la Qualité",
                    namePro: "Qualité logicielle & méthode Agile",
                    description: "Serment scellé : Agile, TDD et E2E sont tes armes contre le chaos.",
                    concepts: [20, 32, 21, 3]
                }
            ],
            relations: [
                { id: 1, source: 1, target: 33 },
                { id: 2, source: 33, target: 2 },
                { id: 3, source: 33, target: 6 },
                { id: 4, source: 3, target: 2 },
                { id: 5, source: 2, target: 7 },
                { id: 6, source: 2, target: 9 },
                { id: 7, source: 2, target: 26 },
                { id: 8, source: 6, target: 8 },
                { id: 9, source: 7, target: 8 },
                { id: 10, source: 4, target: 17 },
                { id: 11, source: 17, target: 8 },
                { id: 12, source: 17, target: 10 },
                { id: 13, source: 17, target: 31 },
                { id: 14, source: 31, target: 10 },
                { id: 15, source: 8, target: 23 },
                { id: 16, source: 8, target: 22 },
                { id: 17, source: 9, target: 10 },
                { id: 18, source: 10, target: 11 },
                { id: 19, source: 11, target: 12 },
                { id: 20, source: 11, target: 13 },
                { id: 21, source: 11, target: 14 },
                { id: 22, source: 10, target: 25 },
                { id: 23, source: 4, target: 28 },
                { id: 24, source: 28, target: 15 },
                { id: 25, source: 4, target: 15 },
                { id: 26, source: 4, target: 16 },
                { id: 27, source: 13, target: 16 },
                { id: 28, source: 16, target: 8 },
                { id: 29, source: 15, target: 12 },
                { id: 30, source: 15, target: 24 },
                { id: 31, source: 24, target: 29 },
                { id: 32, source: 21, target: 20 },
                { id: 33, source: 20, target: 32 },
                { id: 34, source: 21, target: 27 },
                { id: 35, source: 3, target: 18 },
                { id: 36, source: 9, target: 18 },
                { id: 37, source: 18, target: 30 },
                { id: 38, source: 30, target: 19 },
                { id: 39, source: 5, target: 2 }
            ]
        };

    }

};

console.log("DataBundle Loaded");
