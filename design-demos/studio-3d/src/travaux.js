    const T = (f, titre, nature, l, h, plus = {}) => ({ f, titre, nature, l, h, ...plus });
    export const TRAVAUX = {
      affiches: [
        { etiquette: ['BDE', '2026'] },
        T('movie-night', 'La Movie Night', 'Campagnes BDE · 2026', 1200, 1697, { dos: 'affiches' }),
        T('ma-campagne', 'Ma campagne', 'Campagnes BDE · 2026', 1200, 2133, { dos: 'affiches' }),
        T('hack-snack', 'Hack & Snack', 'Campagnes BDE · 2026', 1200, 1200, { dos: 'affiches' }),
        T('competition', 'La compétition', 'Campagnes BDE · 2026', 1200, 1697, { dos: 'affiches' }),
        T('voeux', 'Les vœux', 'Campagnes BDE · 2026', 1200, 1401, { dos: 'affiches' }),
        { etiquette: ['Halloween', '2024'] },
        T('halloween', 'L’affiche', 'Halloween BDE · 2024', 1200, 1800, { dos: 'affiches' }),
        T('dj-charity', 'DJ Charity', 'Halloween BDE · 2024', 1200, 1800, { dos: 'affiches' }),
        T('dj-alex-panda', 'DJ Alex Panda', 'Halloween BDE · 2024', 1200, 1800, { dos: 'affiches' }),
      ],
      identites: [
        { etiquette: ['Identités', '1er étage'] },
        T('snaki', 'Snaki', 'Identité visuelle · 2025', 1200, 1200),
        T('zitawi', 'Zitawi', 'Branding · 2024', 1200, 1697),
        T('arbitrachain', 'ArbitraChain', 'Logotype · 2025', 1200, 1200),
        T('ilot-foncier', 'Ilôt Foncier', 'Branding · 2023', 1200, 1200),
      ],
      sites: [
        { etiquette: ['Sites', '2e étage'] },
        T('curious', 'Curious.', 'Landing page · 2026', 1200, 657, { lien: 'https://curious-kspynel.vercel.app' }),
        T('koya', 'Kôya', 'Site vitrine · 2026', 1200, 586, { lien: 'https://koya-drab.vercel.app' }),
        T('vintage', 'Vintage', 'Web design · 2026', 1200, 581, { lien: 'https://www.vintage-benin.shop' }),
        T('scan360', 'Scan 360', 'UI/UX Design · 2026', 1200, 675),
      ],
      films: [
        { etiquette: ['Films', '3e étage'] },
        T('film-vintage', 'Vintage', 'Film de présentation', 1200, 675, { film: 'vintage' }),
        T('film-crispy', 'Mr Crispy', 'Film de présentation', 1200, 675, { film: 'crispy' }),
        T('film-curious', 'Curious.', 'Film de présentation', 1200, 657, { film: 'curious' }),
      ],
    };
