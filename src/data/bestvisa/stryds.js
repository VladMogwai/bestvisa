// Service pages already moved to the new look (stryds.com manner, see docs/superpowers/specs/2026-11-24-france-page-stryds-design.md).
// photo: the country picture of the first screen (Unsplash, free licence; deploy/bestvisa/media/countries);
// photos: more pictures on the theme of the page, scattered around the H1;
// final: the big line of the closing solid-colour screen (to be approved by the owner).
export const STRYDS_PAGES = {
  '/uslugi/viza-vo-francziyu/': {
    photo: '/media/countries/france.jpg', photoAlt: 'Эйфелева башня, Париж', final: 'Париж ближе, чем кажется.',
    // the other views of France scattered on the first screen, some in stacks (Unsplash, free licence;
    // deploy/bestvisa/media/countries/france)
    photos: [
      { src: '/media/countries/france/louvre.jpg', alt: 'Лувр, Париж' },
      { src: '/media/countries/france/provence.jpg', alt: 'Лавандовые поля Прованса' },
      { src: '/media/countries/france/mont-saint-michel.jpg', alt: 'Мон-Сен-Мишель' },
      { src: '/media/countries/france/paris-bridge.jpg', alt: 'Мост Александра III, Париж' },
      { src: '/media/countries/france/nice.jpg', alt: 'Набережная Ниццы' },
      { src: '/media/countries/france/paris-bakery.jpg', alt: 'Парижская булочная' },
    ],
  },
};
