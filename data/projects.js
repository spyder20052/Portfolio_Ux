/**
 * Donnees projets. Source unique de la section 05.
 * `face` separe les deux univers : design ou dev.
 */
export const projects = [
    {
        id: "arbitra",
        face: "dev",
        title: "Arbitra",
        category: "Produit numérique / Dashboard",
        year: "2025",
        description: "Plateforme de trading algorithmique et dashboard analytique pour le Web3. Focus sur la clarté des données et l'efficacité de l'interface.",
        challenge: "Concevoir un dashboard ultra-performant capable de gérer des flux de données massifs tout en conservant une clarté visuelle absolue pour les traders.",
        heroImage: "/assets/projects/arbitra/gallery-01.webp",
        role: "Design UI/UX et architecture",
        client: "ArbitraChain",
        results: [
            { label: "% Sur Mesure", value: "100" },
            { label: "Mois de Recherche", value: "12" },
            { label: "Supports Créés", value: "50" }
        ],
        gallery: [
            { type: "full", images: ["/assets/projects/arbitra/gallery-01.webp"] },
            { type: "overlap-left", images: ["/assets/projects/arbitra/gallery-02.webp", "/assets/projects/arbitra/gallery-03.webp"] }
        ]
    },
    {
        id: "snaki",
        face: "design",
        title: "Snaki",
        category: "Identité visuelle",
        year: "2025",
        description: "Identité visuelle complète pour une marque de snacking moderne. Une approche colorée et dynamique pour une cible jeune.",
        challenge: "Créer une identité visuelle qui se démarque dans un marché saturé, en utilisant des codes graphiques audacieux et mémorables.",
        heroImage: "/assets/projects/snaki/hero.webp",
        role: "Direction Artistique",
        client: "Snaki",
        results: [
            { label: "Couleurs Testées", value: "24" },
            { label: "Concepts Logo", value: "15" },
            { label: "Satisfaction", value: "100%" }
        ],
        gallery: [
            { type: "duo", images: ["/assets/projects/snaki/gallery-01.webp", "/assets/projects/snaki/gallery-02.webp"] },
            { type: "full", images: ["/assets/projects/snaki/gallery-03.webp"] }
        ]
    },
    {
        id: "astro",
        face: "dev",
        title: "Astro",
        category: "Web design",
        year: "2024",
        description: "Exploration visuelle et design d'interface pour une plateforme d'accompagnement des entreprises dans leur développement.",
        challenge: "Transcrire l'immensité de l'espace à travers un design épuré, sombre et technologique, tout en assurant une navigation intuitive.",
        heroImage: "/assets/projects/astro/hero.webp",
        role: "UI Design",
        client: "Astro",
        results: [
            { label: "Pages Créées", value: "12" },
            { label: "Temps de Chargement", value: "-40%" },
            { label: "Utilisateurs bêta", value: "500+" }
        ],
        gallery: [
            { type: "full", images: ["/assets/projects/astro/cover.webp"] },
            { type: "centered", images: ["/assets/projects/astro/hero.webp"] }
        ]
    },
    {
        id: "crispy",
        face: "design",
        title: "Crispy",
        category: "Identité visuelle / Restauration",
        year: "2024",
        description: "Système visuel pour Crispy, une enseigne de restauration rapide premium. Focus sur le minimalisme et la texture.",
        challenge: "Élever l'image de la restauration rapide vers une esthétique plus soignée et artisanale à travers un système visuel minimaliste.",
        heroImage: "/assets/projects/crispy/hero.webp",
        role: "Direction Artistique",
        client: "Crispy",
        results: [
            { label: "Hausse Perception", value: "60%" },
            { label: "Supports Print", value: "08" },
            { label: "Asset Digitaux", value: "120" }
        ],
        gallery: [
            { type: "overlap-right", images: ["/assets/projects/crispy/gallery-01.webp", "/assets/projects/crispy/gallery-02.webp"] },
            { type: "full", images: ["/assets/projects/crispy/hero.webp"] }
        ]
    },
    {
        id: "future-studio",
        face: "design",
        title: "Future Studio",
        category: "Identité visuelle",
        year: "2025",
        description: "Design d'identité pour Future Studio, un incubateur de start-ups.",
        challenge: "Refléter l'aspect avant-gardiste et la diversité des talents du studio dans un logo évolutif.",
        heroImage: "/assets/projects/future-studio/gallery-01.webp",
        role: "Branding",
        client: "Future Studio",
        results: [
            { label: "Variantes Logo", value: "06" },
            { label: "Cohésion Marque", value: "100%" },
            { label: "Mois de Travail", value: "03" }
        ],
        gallery: [
            { type: "staggered", images: ["/assets/projects/future-studio/gallery-01.webp", "/assets/projects/future-studio/gallery-02.webp", "/assets/projects/future-studio/gallery-03.webp"] }
        ]
    },
    {
        id: "scan360",
        face: "dev",
        title: "Scan 360",
        category: "UI/UX Design",
        year: "2026",
        description: "Interface pour Scan 360, une solution de veille technologique lancée par le Hub d'innovation d'Epitech.",
        challenge: "Rendre accessible la technologie 3D à un public non-expert via une interface épurée.",
        heroImage: "/assets/projects/scan360/hero.webp",
        role: "Product Design",
        client: "Hub d'innovation d'Epitech",
        results: [
            { label: "Adoption", value: "+45%" },
            { label: "User Flow", value: "Fluid" },
            { label: "Satisfac.", value: "98%" }
        ],
        gallery: [
            { type: "full", images: ["/assets/projects/scan360/gallery-01.webp"] },
            { type: "duo", images: ["/assets/projects/scan360/gallery-02.webp", "/assets/projects/scan360/gallery-01.webp"] }
        ]
    },
    {
        id: "zitawi",
        face: "design",
        title: "Zitawi",
        category: "Branding",
        year: "2024",
        description: "Identité de marque pour Zitawi, un restaurant libanais de restauration rapide.",
        challenge: "Exprimer l'équilibre entre gourmandise et modernité.",
        heroImage: "/assets/projects/zitawi/hero.webp",
        role: "Directeur Artistique",
        client: "Zitawi",
        results: [
            { label: "Mois de Design", value: "02" },
            { label: "Premium Feel", value: "Top" },
            { label: "Assets", value: "15" }
        ],
        gallery: [
            { type: "split-forward", images: ["/assets/projects/zitawi/gallery-01.webp"] },
            { type: "overlap-right", images: ["/assets/projects/zitawi/gallery-02.webp", "/assets/projects/zitawi/gallery-01.webp"] }
        ]
    },
    {
        id: "nextgen",
        face: "dev",
        title: "NextGen",
        category: "Web Design",
        year: "2025",
        description: "Refonte du site web de NextGen.",
        challenge: "Communiquer l'innovation et le dynamisme à travers une interface web haute performance.",
        heroImage: "/assets/projects/nextgen/hero.webp",
        role: "Web Design",
        client: "NextGen",
        results: [
            { label: "Pages", value: "10" },
            { label: "Speed", value: "<1s" },
            { label: "Note", value: "A+" }
        ],
        gallery: [
            { type: "duo", images: ["/assets/projects/nextgen/gallery-01.webp", "/assets/projects/nextgen/gallery-02.webp"] }
        ]
    },
    {
        id: "feller",
        face: "dev",
        title: "Feller",
        category: "Identité numérique",
        year: "2024",
        description: "Identité visuelle et direction d'interface pour le portfolio de Feller, spécialiste en cybersécurité.",
        challenge: "Création d'une identité visuelle sobre et moderne qui reflète la personnalité du client.",
        heroImage: "/assets/projects/feller/gallery-01.webp",
        role: "Direction artistique",
        client: "Feller AGLA",
        results: [
            { label: "Supports", value: "12" },
            { label: "Type", value: "Serif" },
            { label: "Style", value: "Minimal" }
        ],
        gallery: [
            { type: "overlap-left", images: ["/assets/projects/feller/gallery-01.webp", "/assets/projects/feller/gallery-01.webp"] }
        ]
    },
    {
        id: "shooting-ia",
        face: "design",
        title: "In Haircare",
        category: "Campagne / Direction Artistique",
        year: "2026",
        description: "Direction visuelle d'une campagne beauté centrée sur les textures, le produit et la diversité des cheveux.",
        challenge: "Construire une série cohérente où le soin reste immédiatement identifiable, sans effacer la personnalité de chaque portrait.",
        heroImage: "/assets/projects/shooting-1/hero.webp",
        role: "Direction Artistique",
        client: "In Haircare",
        results: [
            { label: "Retouches", value: "50" },
            { label: "Images", value: "500+" },
            { label: "Time Save", value: "85%" }
        ],
        gallery: [
            { type: "staggered", images: ["/assets/projects/shooting-1/gallery-01.webp", "/assets/projects/shooting-1/gallery-02.webp", "/assets/projects/shooting-1/gallery-03.webp"] }
        ]
    },
    {
        id: "logo-arbitrachain",
        face: "design",
        title: "ArbitraChain",
        category: "Design de logotype",
        year: "2025",
        description: "Création du logotype pour ArbitraChain, un protocole blockchain sécurisé.",
        challenge: "Symboliser la sécurité et la vitesse de transaction dans un symbole iconique et intemporel.",
        heroImage: "/assets/projects/branding-1/hero.webp",
        role: "Branding",
        client: "ArbitraChain",
        results: [
            { label: "Variantes", value: "05" },
            { label: "Type", value: "Vector" },
            { label: "Satisfaction", value: "100%" }
        ],
        gallery: [
            { type: "centered", images: ["/assets/projects/branding-1/gallery-01.webp"] },
            { type: "full", images: ["/assets/projects/branding-1/gallery-02.webp"] }
        ]
    },
    {
        id: "logo-ilot-foncier",
        face: "design",
        title: "Ilôt Foncier",
        category: "Branding",
        year: "2023",
        description: "Identité visuelle pour Ilôt Foncier, spécialiste de la déclaration de titres fonciers.",
        challenge: "Traduire la solidité et l'expertise du domaine foncier à travers un logo moderne et rassurant.",
        heroImage: "/assets/projects/branding-2/hero.webp",
        role: "Branding",
        client: "Ilôt Foncier",
        results: [
            { label: "Concept", value: "Unique" },
            { label: "Assets", value: "Digital" },
            { label: "Mois", value: "03" }
        ],
        gallery: [
            { type: "overlap-right", images: ["/assets/projects/branding-2/gallery-01.webp", "/assets/projects/branding-2/gallery-02.webp"] }
        ]
    },
    {
        id: "visual-concept-1",
        face: "dev",
        title: "Vintage",
        category: "Web Design / E-commerce",
        year: "2026",
        description: "Marketplace locale dédiée à l'achat et à la revente de pièces de seconde main à Cotonou. Une expérience familière, colorée et pensée pour rendre chaque étape simple.",
        challenge: "Organiser un parcours d'achat et de vente complet sans perdre l'énergie visuelle de la marque ni la lisibilité de l'interface.",
        heroImage: "/assets/projects/visual-1/gallery-01.webp",
        role: "Web design et direction artistique",
        client: "Vintage Bénin",
        results: [
            { label: "Expérience", value: "Achat / vente" },
            { label: "Marché", value: "Cotonou" },
            { label: "Positionnement", value: "Seconde main" }
        ],
        gallery: [
            { type: "staggered", images: ["/assets/projects/visual-1/gallery-01.webp", "/assets/projects/visual-1/gallery-02.webp", "/assets/projects/visual-1/gallery-03.webp"] }
        ]
    },
    {
        id: "visual-concept-2",
        face: "design",
        title: "Vintage Social",
        category: "Contenu de marque / Réseaux sociaux",
        year: "2026",
        description: "Système de contenus sociaux pour Vintage Bénin : expliquer le service, faire participer la communauté et conserver une voix visuelle reconnaissable.",
        challenge: "Faire varier les messages de campagne sans perdre les codes de la marketplace ni la lisibilité sur mobile.",
        heroImage: "/assets/projects/visual-2/hero.webp",
        role: "Direction artistique et content design",
        client: "Vintage Bénin",
        results: [
            { label: "Textures", value: "20" },
            { label: "Contrast", value: "Hi" },
            { label: "Quality", value: "Retina" }
        ],
        gallery: [
            { type: "full", images: ["/assets/projects/visual-2/gallery-01.webp"] },
            { type: "duo", images: ["/assets/projects/visual-2/gallery-02.webp", "/assets/projects/visual-2/gallery-03.webp"] }
        ]
    },
    {
        id: "visual-concept-3",
        face: "design",
        title: "Campagnes BDE",
        category: "Campagne / Design graphique",
        year: "2026",
        description: "Affiches de campagne et visuels événementiels conçus pour le BDE Epitech, du temps de carême à une soirée cinéma solidaire.",
        challenge: "Donner une personnalité propre à chaque prise de parole tout en restant immédiatement lisible dans les usages étudiants.",
        heroImage: "/assets/projects/visual-3/hero.webp",
        role: "Design graphique",
        client: "BDE Epitech",
        results: [
            { label: "Renders", value: "08" },
            { label: "Software", value: "Mixed" },
            { label: "Depth", value: "Field" }
        ],
        gallery: [
            { type: "overlap-left", images: ["/assets/projects/visual-3/gallery-01.webp", "/assets/projects/visual-3/gallery-02.webp"] }
        ]
    },
    {
        id: "divers-concept",
        face: "design",
        title: "Diversity Concept",
        category: "Graphic Design",
        year: "2026",
        description: "Collection de travaux variés illustrant la polyvalence de l'approche créative.",
        challenge: "Maintenir une signature visuelle forte tout en explorant des supports et des styles très différents.",
        heroImage: "/assets/projects/divers-1/gallery-01.webp",
        role: "Designer",
        client: "Varié",
        results: [
            { label: "Support", value: "Print+Deg" },
            { label: "Variety", value: "Max" },
            { label: "Impact", value: "High" }
        ],
        gallery: [
            { type: "split-reverse", images: ["/assets/projects/divers-1/gallery-01.webp", "/assets/projects/divers-1/gallery-02.webp"] }
        ]
    },
    {
        id: "exp-lab-1",
        face: "design",
        title: "Experimental Lab I",
        category: "Experiments",
        year: "2024",
        description: "Réalisation de visuels pour le BDE Epitech à l'occasion d'Halloween.",
        challenge: "Créer des visuels percutants et originaux pour promouvoir les événements du BDE Epitech.",
        heroImage: "/assets/projects/experiments-1/hero.webp",
        role: "Graphic Artist",
        client: "Bde Epitech",
        results: [
            { label: "Tests", value: "100" },
            { label: "Success", value: "20" },
            { label: "Learning", value: "Inf" }
        ],
        gallery: [
            { type: "staggered", images: ["/assets/projects/experiments-1/gallery-01.webp", "/assets/projects/experiments-1/gallery-02.webp", "/assets/projects/experiments-1/gallery-03.webp"] }
        ]
    },
    {
        id: "exp-lab-2",
        face: "design",
        title: "Clash of Code & Chill",
        category: "Événement / Design graphique",
        year: "2025",
        description: "Affiche événementielle mêlant culture du code et ambiance de soirée dans une direction illustrée volontairement décalée.",
        challenge: "Réunir deux univers opposés dans un seul visuel immédiatement compréhensible.",
        heroImage: "/assets/projects/experiments-2/gallery-01.webp",
        role: "Concept & Design graphique",
        client: "Projet étudiant",
        results: [
            { label: "Loops", value: "05" },
            { label: "Framerate", value: "60fps" },
            { label: "Weight", value: "Light" }
        ],
        gallery: [
            { type: "full", images: ["/assets/projects/experiments-2/gallery-01.webp"] }
        ]
    },
    {
        id: "design-lab",
        face: "design",
        title: "Design Lab",
        category: "Creative Study",
        year: "2025",
        description: "Conception de visuel a l'occasion du Student Innovation Lab.",
        challenge: "Créer des visuels percutants et originaux pour promouvoir les événements du Student Innovation Lab.",
        heroImage: "/assets/projects/lab/hero.webp",
        role: "Graphic Artist",
        client: "Hub d'Innovation Epitech",
        results: [
            { label: "Themes", value: "04" },
            { label: "Case Stud.", value: "01" },
            { label: "Pages", value: "16" }
        ],
        gallery: [
            { type: "overlap-right", images: ["/assets/projects/lab/gallery-01.webp", "/assets/projects/lab/gallery-02.webp"] }
        ]
    },
    {
        id: "cv-identity",
        face: "design",
        title: "Identity",
        category: "Branding",
        year: "2024",
        description: "Conception du logo de ArbitaChain.",
        challenge: "Créer un logo percutant et original pour ArbitaChain.",
        heroImage: "/assets/projects/branding-1/gallery-01.webp",
        role: "Designer",
        client: "ArbitaChain",
        results: [
            { label: "Layouts", value: "03" },
            { label: "Print", value: "PDF" },
            { label: "Update", value: "2024" }
        ],
        gallery: [
            { type: "centered", images: ["/assets/projects/branding-1/gallery-01.webp"] }
        ]
    }
];
