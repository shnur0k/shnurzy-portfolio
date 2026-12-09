// Всё содержимое сайта. Чтобы добавить работу, допиши её в works нужного направления.
// cover — вертикальная обложка 3:4 для колеса, hero — широкая 16:9 для страницы работы.
// grid: true ставит артборды в две колонки, это удобно для мелких страниц вроде брендбука.

const book = (...pages) => pages.map((n) => ({ src: `img/behance/maru-book/${String(n).padStart(2, "0")}.webp` }));
const maru = (...pages) => pages.map((n) => ({ src: `img/behance/maru/${String(n).padStart(2, "0")}.webp` }));
const kr = (...pages) => pages.map((n) => ({ src: `img/behance/kreader/${String(n).padStart(2, "0")}.webp` }));
const pf = (...pages) => pages.map((n) => ({ src: `img/portfolio/${String(n).padStart(2, "0")}.jpg` }));

const KREADER = {
  id: "kreader", title: "kreader", client: "kreader", year: "2026", role: "фирменный стиль",
  cover: "img/behance/kreader.webp", hero: "img/behance/kreader/01.webp", tone: "ink",
  task: "Создать стиль приложения для чтения: спокойный и сосредоточенный, как тихий вечер с книгой, и при этом современный, как технологичный продукт.",
  idea: "В kreader встроен ИИ, который пересказывает книги и проверяет, как ты понял прочитанное. Стиль строится вокруг мысли о спокойном месте для всего, что ты читаешь.",
  result: "Логотип, цвета, шрифты, иконка и экраны приложения, блокноты, пакеты, закладки, стикеры и плакаты.",
  boards: kr(1, 2, 3, 4, 5),
};
const MARU_ID = {
  id: "maru", title: "Maru", client: "Maru", year: "2026", role: "логотип, фирменный стиль",
  cover: "img/behance/maru-identity.webp", hero: "img/behance/maru/01.webp", tone: "ink",
  task: "Maru перепродаёт удобную и качественную обувь проверенных брендов. Нужен был образ, в котором внимание всегда остаётся на обуви.",
  idea: "Сочетание современного минимализма и ощущения надёжного качества: чистые формы, спокойная палитра и выверенная типографика.",
  result: "Логотип и единая система носителей: плакаты, вывеска, транспорт, упаковка, визитки, бирки, одежда персонала и стенд.",
  boards: maru(1, 2, 3, 4, 5, 6, 7, 8),
};
const MARU_BOOK = {
  id: "maru-brandbook", title: "Брендбук Maru", client: "Maru", year: "2026", role: "брендбук",
  cover: "img/behance/maru-brandbook.webp", hero: "img/behance/maru-book/02.webp", tone: "paper", grid: true,
  task: "Собрать правила бренда в одном документе, чтобы логотип, упаковка и реклама Maru выглядели единой системой.",
  idea: "Брендбук идёт от смысла к носителям: платформа бренда, фирменный стиль, печатная продукция и цифровые носители.",
  result: "Брендбук с миссией и аудиторией, правилами логотипа, цветами и шрифтами, примерами упаковки, плакатов, сайта и анимации.",
  boards: book(1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26),
};
const MARU_LOGO = {
  id: "maru-logo", title: "Логотип Maru", client: "Maru", year: "2026", role: "логотип",
  cover: "img/covers/maru-logo.jpg", hero: "img/behance/maru/01.webp", tone: "ink", grid: true,
  task: "Сделать простой и узнаваемый знак для магазина обуви, который работает на упаковке, вывеске и в интернете.",
  idea: "Логотип опирается на чистые формы фирменного стиля и в рукописном росчерке напоминает шнурок.",
  result: "Основная версия логотипа, отдельный знак, варианты использования и правила, как его применять нельзя.",
  boards: book(9, 10, 11, 12),
};
const KREADER_LOGO = {
  id: "kreader-logo", title: "Логотип kreader", client: "kreader", year: "2026", role: "логотип",
  cover: "img/covers/kreader.jpg", hero: "img/behance/kreader/01.webp", tone: "ink",
  task: "Сделать знак приложения для чтения, который остаётся чётким даже в маленькой иконке.",
  idea: "Буква K с вырезом, похожим на книжную закладку. Закладка становится главным образом всего стиля.",
  result: "Логотип, иконка приложения и система, в которой знак держит на себе все носители.",
  boards: kr(1, 2),
};
const MARU_SITE = {
  id: "maru-site", title: "Сайт Maru", client: "Maru", year: "2026", role: "дизайн сайта",
  cover: "img/covers/maru-site.jpg", hero: "img/behance/maru-book/24.webp", tone: "ink",
  task: "Сделать интернет-магазин, где обувь остаётся главной, а покупка проста.",
  idea: "Те же спокойная палитра и чистые формы, что в фирменном стиле: сайт продолжает бренд, а не живёт отдельно от него.",
  result: "Главная, каталог, страница услуги по уходу за обувью, карточка товара, корзина и оформление заказа.",
  boards: maru(9),
};
const MARU_PACK = {
  id: "maru-pack", title: "Упаковка Maru", client: "Maru", year: "2026", role: "упаковка",
  cover: "img/covers/maru-pack.jpg", hero: "img/behance/maru/04.webp", tone: "ink",
  task: "Сделать упаковку, которая поддерживает идею качественной обуви и выглядит как единая система.",
  idea: "Сдержанная палитра, чистые поля, продуманная типографика и аккуратное размещение логотипа на каждом носителе.",
  result: "Фирменная коробка, упаковочная лента, средство по уходу, шнурки и пакет.",
  boards: [...maru(4, 5), ...book(15, 16, 17, 18, 22)],
};
const MARU_3D = {
  id: "maru-3d", title: "3D-сцены Maru", client: "Maru", year: "2026", role: "3D",
  cover: "img/covers/maru-3d.jpg", hero: "img/behance/maru/08.webp", tone: "ink",
  task: "Показать упаковку и фирменный стенд Maru в объёме, до того как они появятся в жизни.",
  idea: "Тёмные спокойные сцены, в которых весь свет и внимание отданы предмету.",
  result: "Визуализации стенда, коробок, шнурков и средства по уходу. Сделано в Blender.",
  boards: [...maru(8, 4, 5), ...pf(40)],
};

/* ---------- работы из печатного портфолио. Тексты взяты из него; поля без данных просто не показываются ---------- */
const SIGNS = {
  id: "signs", title: "Знаки и трайблы", year: "2024", role: "знаки, логоформы",
  cover: "img/covers/signs.jpg", hero: "img/portfolio/04.jpg", tone: "ink",
  task: "Исследовать, как меняется смысл знака: от строгой семиотики и функционального символизма до деконструкции в стиле техно-футуризма конца 90-х — начала 00-х.",
  idea: "Две части. Сет векторных знаков-индексов, где форма жёстко привязана к функции и смыслу. И деструктивные формы Y2K и неогранжа: трайблы, острые шипы, космические орбиты.",
  result: "Два сета: строгие пиктограммы и экспрессивные трайблы, из которых собираются визуальные образы.",
  boards: pf(6, 7, 4),
};
const IMPULSE = {
  id: "impulse", title: "Импульс", client: "Импульс", year: "2025", role: "фирменный стиль",
  cover: "img/covers/impulse.jpg", hero: "img/portfolio/16.jpg", tone: "paper",
  task: "Разработать динамичный визуальный язык для бренда спортивного питания.",
  idea: "Типографика с акцентной графикой в виде молнии, которая передаёт заряд и скорость.",
  result: "Дизайн алюминиевых банок для напитков, линейки батончиков, упаковки спортивных добавок и сопутствующего мерча.",
  boards: [...pf(16, 17, 18, 19), { src: "img/impulse/board-1.jpg" }, { src: "img/impulse/board-2.jpg" }],
};
const IMPULSE_PACK = {
  id: "impulse-pack", title: "Упаковка Импульс", client: "Импульс", year: "2025", role: "упаковка",
  cover: "img/covers/impulse-pack.jpg", hero: "img/portfolio/17.jpg", tone: "paper",
  task: "Упаковка для линейки спортивного питания: напитки, батончики и добавки.",
  idea: "Молния и крупная типографика из фирменного стиля держат всю линейку вместе, вкус и состав читаются по цвету и иллюстрации.",
  result: "Алюминиевые банки, упаковка батончиков и добавок, развёртки коробок.",
  boards: [...pf(16, 17, 19), { src: "img/impulse/board-1.jpg" }],
};
const POSTERS = {
  id: "posters", title: "Плакаты", year: "2025", role: "плакаты",
  cover: "img/covers/posters.jpg", hero: "img/portfolio/10.jpg", tone: "ink",
  task: "Концептуальные плакаты для выставок и рекламные постеры для коммерции.",
  idea: "Смелая типографика и визуальные метафоры: одна сильная мысль на плакат.",
  result: "Серия творческих плакатов для выставок и креативные рекламные постеры.",
  boards: pf(10, 11),
};
const COVERS = {
  id: "covers", title: "Обложки и постеры", year: "2026", role: "обложки, постеры, SMM",
  cover: "img/covers/covers-music.jpg", hero: "img/portfolio/12.jpg", tone: "ink",
  task: "Обложки для хип-хоп релизов, автомобильные постеры и графика для соцсетей.",
  idea: "Дизайн винила и обложек, а рядом агрессивные автомобильные постеры в стиле JDM-культуры и журнальной вёрстки нулевых.",
  result: "Обложки и винил, серия постеров JDM и адаптивная SMM-инфографика для соцсетей.",
  boards: pf(12, 13),
};
const FIGHT_BOOK = {
  id: "fight-club-book", title: "Бойцовский клуб", year: "2026", role: "вёрстка, иллюстрации, 3D",
  cover: "img/covers/fightclub-book.jpg", hero: "img/portfolio/28.jpg", tone: "ink",
  task: "Экспериментальная кастомная вёрстка романа Чака Паланика.",
  idea: "Коллажная графика и гранж-эстетика с акцентным красным. Ломаный ритм вёрстки и крупные выносы цитат.",
  result: "Книга как самостоятельный арт-объект: авторский цифровой арт и игровые рендеры в PSX-стиле.",
  boards: pf(28, 29),
};
const ATTRIBUTES = {
  id: "attributes", title: "Атрибуты анимационного антуража", year: "2025", role: "вёрстка, 3D",
  cover: "img/covers/attributes.jpg", hero: "img/portfolio/26.jpg", tone: "ink",
  task: "Учебное издание по геймдизайну.",
  idea: "Строгая адаптивная сетка, в которой текстовые блоки совмещены с авторскими 3D-моделями предметов и окружения.",
  result: "Методическое издание, где весь визуальный контент, от обложки до 3D-моделей, авторский.",
  boards: pf(26, 27),
};
const KGYM = {
  id: "kgym", title: "KGYM", client: "KGYM", year: "2026", role: "UI/UX",
  cover: "img/covers/kgym.jpg", hero: "img/portfolio/32.jpg", tone: "ink",
  task: "Мобильное приложение для тренировок.",
  idea: "Чистая модульная сетка и интуитивный UX.",
  result: "Комплексный UI/UX экранов: от дашборда активности и календаря тренировок до личного профиля пользователя.",
  boards: pf(32, 33),
};
const FIGHT_3D = {
  id: "fight-club-3d", title: "Бойцовский клуб: 3D", year: "2026", role: "3D",
  cover: "img/covers/fightclub-3d.jpg", hero: "img/portfolio/38.jpg", tone: "paper",
  task: "Визуализация сцен для книги «Бойцовский клуб».",
  idea: "Полный цикл: моделирование персонажей, проработка полигональной сетки и текстурирование, кинематографичные локации с нуля.",
  result: "Персонажи и локации, которые стали иллюстрациями книги.",
  boards: pf(38, 39),
};
const CARS = {
  id: "cars", title: "Автомобильные сцены", year: "2025", role: "3D, CGI",
  cover: "img/covers/cars.jpg", hero: "img/portfolio/41.jpg", tone: "ink",
  task: "Серия динамичных автомобильных сцен.",
  idea: "Фотореалистичная работа со светом и сложными материалами кузова.",
  result: "Модели в детально проработанном окружении: от подземных парковок до природных ландшафтов.",
  boards: pf(41),
};
const MARU_MOTION = {
  id: "maru-motion", title: "Анимация упаковки Maru", client: "Maru", role: "моушн, 3D",
  cover: "img/covers/maru-motion.jpg", hero: "img/maru-motion/frame-3.jpg", tone: "ink",
  task: "Показать фирменную упаковку и аксессуары Maru в движении.",
  idea: "Предметы по очереди появляются на тёмном подиуме: свет и всё внимание отданы продукту.",
  result: "Ролик на 21 секунду: логотип, коробки, средство по уходу и шнурки.",
  boards: [{ video: "img/maru-motion/pack.mp4", poster: "img/maru-motion/frame-3.jpg" }, { src: "img/maru-motion/frame-5.jpg" }, { src: "img/maru-motion/frame-2.jpg" }],
};

// Материалы, подготовленные автором для нового портфолио.
Object.assign(KREADER, {"cover": "img/current/kreader/00.webp", "hero": "img/current/kreader/00.webp", "boards": [{"src": "img/current/kreader/01.webp"}, {"src": "img/current/kreader/02.webp"}, {"src": "img/current/kreader/03.webp"}, {"src": "img/current/kreader/04.webp"}, {"src": "img/current/kreader/05.webp"}]});
Object.assign(MARU_ID, {"cover": "img/current/maru/00.webp", "hero": "img/current/maru/00.webp", "boards": [{"src": "img/current/maru/01.webp"}, {"src": "img/current/maru/02.webp"}, {"src": "img/current/maru/03.webp"}, {"src": "img/current/maru/04.webp"}, {"src": "img/current/maru/05.webp"}, {"src": "img/current/maru/06.webp"}, {"src": "img/current/maru/07.webp"}, {"src": "img/current/maru/08.webp"}]});
Object.assign(IMPULSE, {"cover": "img/current/impulse/02.webp", "hero": "img/current/impulse/02.webp", "boards": [{"src": "img/current/impulse/00.webp"}, {"src": "img/current/impulse/01.webp"}]});
Object.assign(IMPULSE_PACK, {"cover": "img/current/impulse/02.webp", "hero": "img/current/impulse/02.webp", "boards": [{"src": "img/current/impulse/00.webp"}, {"src": "img/current/impulse/01.webp"}]});
Object.assign(SIGNS, {"cover": "img/current/signs/00.webp", "hero": "img/current/signs/00.webp", "boards": [{"src": "img/current/signs/01.webp"}]});
Object.assign(POSTERS, {"cover": "img/current/posters/00.webp", "hero": "img/current/posters/00.webp", "boards": [{"src": "img/current/posters/01.webp"}]});
Object.assign(COVERS, {"cover": "img/current/covers/00.webp", "hero": "img/current/covers/00.webp", "boards": [{"src": "img/current/covers/01.webp"}]});
Object.assign(MARU_SITE, {"cover": "img/current/maru-site/00.webp", "hero": "img/current/maru-site/00.webp", "boards": [{"src": "img/current/maru-site/01.webp"}]});
Object.assign(FIGHT_BOOK, {"cover": "img/current/fight-book/01.webp", "hero": "img/current/fight-book/01.webp", "boards": [], "book": {"original": "бойцовский  клуб верстка (копия)1.pdf", "pages": ["img/current/fight-book/page-001.webp", "img/current/fight-book/page-002.webp", "img/current/fight-book/page-003.webp", "img/current/fight-book/page-004.webp", "img/current/fight-book/page-005.webp", "img/current/fight-book/page-006.webp", "img/current/fight-book/page-007.webp", "img/current/fight-book/page-008.webp", "img/current/fight-book/page-009.webp", "img/current/fight-book/page-010.webp", "img/current/fight-book/page-011.webp", "img/current/fight-book/page-012.webp", "img/current/fight-book/page-013.webp", "img/current/fight-book/page-014.webp", "img/current/fight-book/page-015.webp", "img/current/fight-book/page-016.webp", "img/current/fight-book/page-017.webp", "img/current/fight-book/page-018.webp", "img/current/fight-book/page-019.webp", "img/current/fight-book/page-020.webp", "img/current/fight-book/page-021.webp", "img/current/fight-book/page-022.webp", "img/current/fight-book/page-023.webp", "img/current/fight-book/page-024.webp", "img/current/fight-book/page-025.webp", "img/current/fight-book/page-026.webp", "img/current/fight-book/page-027.webp", "img/current/fight-book/page-028.webp", "img/current/fight-book/page-029.webp", "img/current/fight-book/page-030.webp", "img/current/fight-book/page-031.webp", "img/current/fight-book/page-032.webp", "img/current/fight-book/page-033.webp", "img/current/fight-book/page-034.webp", "img/current/fight-book/page-035.webp", "img/current/fight-book/page-036.webp", "img/current/fight-book/page-037.webp", "img/current/fight-book/page-038.webp", "img/current/fight-book/page-039.webp", "img/current/fight-book/page-040.webp", "img/current/fight-book/page-041.webp", "img/current/fight-book/page-042.webp", "img/current/fight-book/page-043.webp", "img/current/fight-book/page-044.webp", "img/current/fight-book/page-045.webp", "img/current/fight-book/page-046.webp", "img/current/fight-book/page-047.webp", "img/current/fight-book/page-048.webp", "img/current/fight-book/page-049.webp", "img/current/fight-book/page-050.webp", "img/current/fight-book/page-051.webp", "img/current/fight-book/page-052.webp", "img/current/fight-book/page-053.webp", "img/current/fight-book/page-054.webp", "img/current/fight-book/page-055.webp", "img/current/fight-book/page-056.webp", "img/current/fight-book/page-057.webp", "img/current/fight-book/page-058.webp", "img/current/fight-book/page-059.webp", "img/current/fight-book/page-060.webp", "img/current/fight-book/page-061.webp", "img/current/fight-book/page-062.webp", "img/current/fight-book/page-063.webp", "img/current/fight-book/page-064.webp"], "pdf": "img/current/fight-book/book.pdf"}});
Object.assign(ATTRIBUTES, {"cover": "img/current/attributes/00.webp", "hero": "img/current/attributes/00.webp", "boards": [], "book": {"original": "метадычны дапаможнік.pdf", "pages": ["img/current/attributes/page-001.webp", "img/current/attributes/page-002.webp", "img/current/attributes/page-003.webp", "img/current/attributes/page-004.webp", "img/current/attributes/page-005.webp", "img/current/attributes/page-006.webp", "img/current/attributes/page-007.webp", "img/current/attributes/page-008.webp", "img/current/attributes/page-009.webp", "img/current/attributes/page-010.webp", "img/current/attributes/page-011.webp", "img/current/attributes/page-012.webp", "img/current/attributes/page-013.webp", "img/current/attributes/page-014.webp", "img/current/attributes/page-015.webp", "img/current/attributes/page-016.webp", "img/current/attributes/page-017.webp", "img/current/attributes/page-018.webp", "img/current/attributes/page-019.webp", "img/current/attributes/page-020.webp", "img/current/attributes/page-021.webp", "img/current/attributes/page-022.webp", "img/current/attributes/page-023.webp", "img/current/attributes/page-024.webp"], "pdf": "img/current/attributes/book.pdf"}});
Object.assign(FIGHT_3D, {"cover": "img/current/renders/01.webp", "hero": "img/current/renders/01.webp", "boards": [{"src": "img/current/renders/00.webp"}]});
Object.assign(MARU_3D, {"cover": "img/current/renders/02.webp", "hero": "img/current/renders/02.webp", "boards": [{"src": "img/current/renders/05.webp"}]});
Object.assign(CARS, {"cover": "img/current/cars/02.webp", "hero": "img/current/cars/02.webp", "boards": [{"src": "img/current/cars/04.webp"}]});
Object.assign(MARU_MOTION, {cover: MARU_3D.cover, hero: MARU_3D.hero, boards: [{"video": "img/current/renders/03.mp4"}, {"video": "img/current/renders/04.mp4"}]});
MARU_3D.boards.push(...MARU_MOTION.boards);
CARS.boards.push(...[{"video": "img/current/cars/01.mp4"}]);
const BMW_MOTION = {...CARS, id:"bmw-motion", title:"BMW · анимация", role:"3D, анимация", boards:CARS.boards.filter(b=>b.video)};

KREADER.boards = [{"src": "img/current/kreader/00.webp"}, {"src": "img/current/kreader/01.webp"}, {"src": "img/current/kreader/02.webp"}, {"src": "img/current/kreader/03.webp"}, {"src": "img/current/kreader/04.webp"}, {"src": "img/current/kreader/05.webp"}];
MARU_ID.boards = [{"src": "img/current/maru/00.webp"}, {"src": "img/current/maru/01.webp"}, {"src": "img/current/maru/02.webp"}, {"src": "img/current/maru/03.webp"}, {"src": "img/current/maru/04.webp"}, {"src": "img/current/maru/05.webp"}, {"src": "img/current/maru/06.webp"}, {"src": "img/current/maru/07.webp"}, {"src": "img/current/maru/08.webp"}];
SIGNS.boards = [{"src": "img/current/signs/00.webp"}, {"src": "img/current/signs/01.webp"}];
Object.assign(MARU_PACK, {"cover": "img/current/maru/03.webp", "hero": "img/current/maru/03.webp", "boards": [{"src": "img/current/maru/03.webp"}, {"src": "img/current/maru/04.webp"}]});
Object.assign(MARU_LOGO, {"cover": "img/current/maru/00.webp", "hero": "img/current/maru/00.webp", "boards": [{"src": "img/current/maru/00.webp"}]});
Object.assign(KREADER_LOGO, {"cover": "img/current/kreader/00.webp", "hero": "img/current/kreader/00.webp", "boards": [{"src": "img/current/kreader/00.webp"}, {"src": "img/current/kreader/01.webp"}]});

// Maru: один проект, материалы сгруппированы без повторяющихся изображений.
const MARU_CASE = {
  ...MARU_ID,
  cover: "img/behance/maru/01.webp",
  hero: "img/behance/maru/01.webp",
  role: "айдентика, упаковка, сайт, 3D и анимация",
  result: "Единая система бренда: логотип, фирменные носители и упаковка, дизайн сайта, брендбук, 3D-визуализации и анимация.",
  boards: [],
  sections: [
    {title: "Айдентика и логотип", text: MARU_ID.idea, boards: [{src: "img/behance/maru/01.webp"}, ...MARU_ID.boards.filter(b => b.src !== "img/current/maru/01.webp" && !MARU_PACK.boards.some(p => p.src === b.src))]},
    {title: "Упаковка", text: MARU_PACK.result, boards: MARU_PACK.boards},
    {title: "Сайт", text: MARU_SITE.idea, boards: MARU_SITE.boards},
    {title: "3D и анимация", text: MARU_3D.idea, boards: MARU_3D.boards},
    {title: "Брендбук", text: MARU_BOOK.task, boards: MARU_BOOK.boards, grid: true},
  ],
};

// Сохраняем все уникальные материалы объединяемых проектов.
const uniqueBoards = (...groups) => {
  const seen = new Set();
  return groups.flat().filter(b => {
    const key = b.video || b.src;
    if (seen.has(key)) return false;
    seen.add(key); return true;
  });
};
const KREADER_CASE = {
  ...KREADER, hero: "img/current/kreader/01.webp", cover: "img/current/kreader/01.webp", role: "логотип и айдентика", boards: [],
  sections: [
    {title: "Логотип", text: KREADER_LOGO.idea, boards: uniqueBoards(KREADER_LOGO.boards)},
    {title: "Визуальная система", text: KREADER.result, boards: KREADER.boards.filter(b => !KREADER_LOGO.boards.some(l => l.src === b.src))},
  ],
};
const IMPULSE_CASE = {
  ...IMPULSE, role: "айдентика и упаковка", boards: [],
  task: "Разработать визуальный язык бренда спортивного питания и применить его к линейке упаковки.",
  idea: IMPULSE_PACK.idea,
  sections: [{title: "Бренд и упаковка", text: IMPULSE.result, boards: uniqueBoards(IMPULSE.boards, IMPULSE_PACK.boards)}],
};
const FIGHT_CASE = {
  ...FIGHT_BOOK, role: "книжный дизайн, иллюстрации и 3D",
  result: "Авторское оформление книги: типографика и развороты, цифровые иллюстрации, 3D-персонажи и локации.",
  sections: [{title: "3D-сцены и иллюстрации", text: FIGHT_3D.idea, boards: uniqueBoards([{src: FIGHT_3D.hero}], FIGHT_3D.boards)}],
};
const CARS_CASE = {
  ...CARS, title: "Автомобильные сцены и анимация", role: "3D, CGI и анимация", boards: [],
  result: "Автомобильные визуализации и анимация BMW: работа со светом, материалами и окружением.",
  sections: [
    {title: "Визуализации", text: CARS.idea, boards: uniqueBoards([{src: CARS.hero}], CARS.boards.filter(b => !b.video))},
    {title: "BMW в движении", text: "Анимационная часть автомобильной серии.", boards: uniqueBoards(CARS.boards.filter(b => b.video), BMW_MOTION.boards)},
  ],
};

export const DIRECTIONS = [
  { id: "identity", name: "Брендинг", code: "brand", tone: "ink", works: [MARU_CASE, KREADER_CASE, IMPULSE_CASE] },
  { id: "web", name: "Сайты и приложения", code: "web", tone: "red", works: [KGYM] },
  { id: "3d", name: "3D и анимация", code: "3d", tone: "ink", works: [CARS_CASE] },
  { id: "layout", name: "Книги и издания", code: "books", tone: "paper", works: [FIGHT_CASE, ATTRIBUTES] },
  { id: "posters", name: "Графика и постеры", code: "print", tone: "red", works: [COVERS, POSTERS] },
];

// В кейсе показываем одну непрерывную галерею без повторных презентаций.
const redundantMaruBoards = new Set([
  "img/current/maru/08.webp", // экраны сайта уже представлены полным листом
  ...Array.from({length: 12}, (_, i) => `img/behance/maru-book/${String(i + 15).padStart(2, "0")}.webp`),
]);
for (const direction of DIRECTIONS) {
  for (const work of direction.works) {
    work.boards = uniqueBoards(work.boards, ...(work.sections || []).map(section => section.boards))
      .filter(board => work.id !== "maru" || !redundantMaruBoards.has(board.src));
    delete work.sections;
  }
}

export const LOGO_LABEL = "open for projects";

export const LINKS = {
  telegram: "https://t.me/shnurzy",
  instagram: "https://instagram.com/shnurzy",
  tiktok: "https://tiktok.com/@shnurzy",
  behance: "https://www.behance.net/protatype",
};

// страница «обо мне»: главное из печатного портфолио
export const SERVICES = ["Фирменный стиль и брендинг", "Логотипы и знаки", "Сайты и приложения", "3D-моделирование и анимация", "Моушн и монтаж", "Вёрстка книжных изданий", "Плакаты, постеры, обложки", "Инфографика"];

export const ABOUT = {
  // выделенная красным часть вступления, дальше идёт lead
  leadAccent: "Multidisciplinary designer",
  lead: " из Минска. Помогу решить вашу задачу быстро и качественно.",
  experience: [
    "Логотипы и комплексная айдентика: уникальный фирменный стиль под ключ.",
    "Рекламные креативы и графика для соцсетей.",
    "Интерфейсы сайтов и приложений: UI/UX и вёрстка экранов.",
    "3D-сцены с настройкой света и материалов, 3D-анимация, моделирование персонажей и объектов.",
    "Вёрстка многостраничных изданий и предпечатная подготовка: постеры, мерч, нестандартная упаковка.",
    "Наградная продукция полным циклом: от 3D-модели статуэтки до её 3D-печати.",
  ],
  tools: ["Illustrator", "Photoshop", "InDesign", "Figma", "Blender", "After Effects", "Premiere Pro"],
  ai: ["Gemini", "Magnific", "Adobe Firefly", "Midjourney", "ChatGPT", "Claude", "Hunyuan 3D"],
  education: ["Графический дизайн, МГХК имени А. К. Глебова", "Курс по UX/UI-дизайну"],
};

for (const d of DIRECTIONS) { if (d.works.length) d.cover = d.works[0].cover; }
