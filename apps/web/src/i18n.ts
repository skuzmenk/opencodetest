export type Locale = 'uk' | 'en';

export interface Messages {
  brandTagline: string;
  navLabel: string;
  navHome: string;
  navCalculator: string;
  navCatalog: string;
  navMenuToggle: string;
  langLabel: string;
  callPhoneLabel: (phone: string) => string;
  consultationLinkLabel: string;
  homeEyebrow: string;
  homeTitle: string;
  homeSubtitle: (company: string) => string;
  homeCtaCatalog: string;
  homeCtaCalculator: string;
  homeAboutHeading: string;
  homeFeature1Title: string;
  homeFeature1Body: string;
  homeFeature2Title: string;
  homeFeature2Body: string;
  homeFeature3Title: string;
  homeFeature3Body: string;
  homeTopSalesHeading: string;
  homeTopSalesSubtitle: string;
  homeTopSalesAll: string;
  homeTopBadge: string;
  footerContactHeading: string;
  footerLinksHeading: string;
  footerCopyright: (company: string) => string;
  contactHeading: string;
  contactIntro: string;
  contactNameLabel: string;
  contactEmailLabel: string;
  contactPhoneLabel: string;
  phoneHint: string;
  contactMessageLabel: string;
  contactMessagePlaceholder: string;
  contactSubmit: string;
  contactSending: string;
  contactSentTitle: string;
  contactSentBody: string;
  contactSendAnother: string;
  contactSendError: string;
  contactSendErrorConfig: (email: string) => string;
  contactSendTimeout: (email: string) => string;
  contactDirectLabel: string;
  copyEmailLabel: (email: string) => string;
  emailCopied: string;
  emailCopyFailed: string;
  contactTopicHome: string;
  contactTopicCatalog: string;
  contactTopicCalculator: string;
  errContactName: string;
  errContactEmail: string;
  errContactPhone: string;
  errContactMessage: string;
  calcEyebrow: string;
  calcTitle: string;
  calcSubtitle: string;
  calcLoading: string;
  calcErrorTitle: string;
  calcRetry: string;
  calcEmptyTitle: string;
  calcEmptyBody: string;
  calcOpenCatalog: string;
  calcFormHeading: string;
  roofWidthLabel: string;
  roofHeightLabel: string;
  roofTypeLabel: string;
  roofTypeTiled: string;
  roofTypeMetal: string;
  roofTypeFlat: string;
  orientationLabel: string;
  orientationPortrait: string;
  orientationLandscape: string;
  panelSelectLabel: string;
  inverterSelectLabel: string;
  noPanelsAvailable: string;
  noInvertersAvailable: string;
  roofDimError: string;
  visualizerHeading: string;
  visualizerLegendRoof: string;
  visualizerLegendUsable: string;
  visualizerLegendPanel: string;
  visualizerNoFit: string;
  visualizerSummary: (count: number, cols: number, rows: number) => string;
  usableAreaLabel: string;
  setbackNote: string;
  totalPanelsLabel: string;
  totalDcKwLabel: string;
  dcAcRatioLabel: string;
  ratioOptimal: string;
  ratioOversized: string;
  ratioUndersized: string;
  ratioNoPanels: string;
  bomHeading: string;
  bomItemHeader: string;
  bomQtyHeader: string;
  bomCostHeader: string;
  mountingRailLabel: string;
  midClampLabel: string;
  endClampLabel: string;
  roofHookLabel: string;
  panelsCostLabel: string;
  inverterCostLabel: string;
  hardwareCostLabel: string;
  totalEstimateLabel: string;
  catalogEyebrow: string;
  catalogTitle: string;
  catalogSubtitle: string;
  catalogSearchLabel: string;
  catalogSearchPlaceholder: string;
  catalogFilterAll: string;
  catalogFilterPanels: string;
  catalogFilterInverters: string;
  catalogLoading: string;
  catalogErrorTitle: string;
  catalogEmptyTitle: string;
  catalogEmptyBody: string;
  catalogNoMatches: string;
  badgeBuyAndInstall: string;
  badgeInverterCompatible: string;
  specWattage: string;
  specDimensions: string;
  specMaxAcKw: string;
  specPhases: string;
  specPhaseUnit: string;
  specPrice: string;
  productDetailsShow: string;
  productDetailsHide: string;
  specArea: string;
  specDensity: string;
  specPricePerWatt: string;
  specOrientationSize: string;
  specAcOutput: string;
  specRecommendedDc: string;
  specPricePerKw: string;
  specAvailability: string;
  specAvailabilityActive: string;
  usePanelInCalc: string;
  useInverterInCalc: string;
  adminTitle: string;
  adminSubtitle: string;
  adminPasscodeLabel: string;
  adminUnlockBtn: string;
  adminLockBtn: string;
  adminAddBtn: string;
  adminRefreshBtn: string;
  adminLoading: string;
  adminLoadError: (msg: string) => string;
  adminEmpty: string;
  adminColType: string;
  adminColBrand: string;
  adminColModel: string;
  adminColSpecs: string;
  adminColPrice: string;
  adminColStatus: string;
  adminColActions: string;
  adminTypePanel: string;
  adminTypeInverter: string;
  adminStatusActive: string;
  adminStatusArchived: string;
  adminEditBtn: string;
  adminArchiveBtn: string;
  adminRestoreBtn: string;
  adminWrongPasscode: string;
  adminEnterPasscode: string;
  adminSessionRejected: string;
  adminSavedNotice: (brand: string, model: string) => string;
  adminStatusNotice: (brand: string, model: string, isActive: boolean) => string;
  formEditTitle: string;
  formAddTitle: string;
  formTypeLabel: string;
  formBrandLabel: string;
  formModelLabel: string;
  formPriceLabel: string;
  formWattageLabel: string;
  formWidthLabel: string;
  formHeightLabel: string;
  formMaxAcLabel: string;
  formPhasesLabel: string;
  formCancelBtn: string;
  formSaveBtn: string;
  formSavingBtn: string;
  errBrandRequired: string;
  errModelRequired: string;
  errPriceMin: string;
  errPriceDecimals: string;
  errWattageInt: string;
  errWidthInt: string;
  errHeightInt: string;
  errMaxAcMin: string;
  errMaxAcDecimals: string;
  errPhases: string;
}

const uk: Messages = {
  brandTagline: 'Сонячні панелі, інвертори та точний розрахунок монтажу на дах',
  navLabel: 'Головна навігація',
  navHome: 'Головна',
  navCalculator: 'Калькулятор даху',
  navCatalog: 'Каталог панелей',
  navMenuToggle: 'Меню навігації',
  langLabel: 'Мова інтерфейсу',
  callPhoneLabel: (phone) => `Зателефонувати ${phone}`,
  consultationLinkLabel: 'Перейти до блоку консультації',
  homeEyebrow: 'Сонячна енергетика під ключ',
  homeTitle: 'Підбираємо сонячні панелі та розраховуємо монтаж під ваш дах',
  homeSubtitle: (company) =>
    `${company} допомагає обрати надійні панелі та інвертори для купівлі, перевірити скільки модулів фізично стане на дах і одразу оцінити комплект кріплень.`,
  homeCtaCatalog: 'Переглянути каталог',
  homeCtaCalculator: 'Відкрити калькулятор',
  homeAboutHeading: 'Чим ми займаємось',
  homeFeature1Title: 'Продаж перевіреного обладнання',
  homeFeature1Body:
    'Актуальні сонячні панелі та мережеві/гібридні інвертори з прозорими цінами й точними технічними параметрами.',
  homeFeature2Title: 'Точний підбір під ваш дах',
  homeFeature2Body:
    'Враховуємо реальні розміри даху, обов’язкові відступи безпеки 0.3 м, зазори під притиски та орієнтацію панелей.',
  homeFeature3Title: 'Готовий кошторис кріплень (BOM)',
  homeFeature3Body:
    'Автоматично рахуємо профіль, притиски, дахові гаки та сумісність потужності панелей з обраним інвертором.',
  homeTopSalesHeading: 'Топ продажів',
  homeTopSalesSubtitle: 'Найпопулярніші позиції, доступні до замовлення та встановлення вже зараз.',
  homeTopSalesAll: 'Весь каталог →',
  homeTopBadge: 'Топ вибір',
  footerContactHeading: 'Контакти',
  footerLinksHeading: 'Навігація',
  footerCopyright: (company) => `© 2026 ${company}. Обладнання та розрахунок сонячних систем.`,
  contactHeading: 'Потрібна консультація?',
  contactIntro:
    'Залиште email і телефон та коротко опишіть запит — ми одразу отримаємо його на пошту й відповімо щодо обладнання, монтажу чи розрахунку.',
  contactNameLabel: 'Ваше ім’я',
  contactEmailLabel: 'Email',
  contactPhoneLabel: 'Телефон',
  phoneHint: '10 цифр після +38',
  contactMessageLabel: 'Повідомлення',
  contactMessagePlaceholder: 'Наприклад: цікавить комплект на 10 кВт для даху з черепиці…',
  contactSubmit: 'Надіслати повідомлення',
  contactSending: 'Надсилаємо…',
  contactSentTitle: 'Повідомлення надіслано',
  contactSentBody:
    'Дякуємо! Ми отримали ваш запит і зв’яжемося з вами за вказаними контактами.',
  contactSendAnother: 'Надіслати ще одне',
  contactSendError:
    'Не вдалося надіслати повідомлення. Перевірте з’єднання і спробуйте ще раз.',
  contactSendErrorConfig: (email) =>
    `Надсилання повідомлень ще не налаштоване на сервері. Напишіть, будь ласка, на ${email} напряму.`,
  contactSendTimeout: (email) =>
    `Надсилання перевищило 30 секунд. Перевірте з’єднання і спробуйте ще раз або напишіть на ${email}.`,
  contactDirectLabel: 'Або зв’яжіться напряму:',
  copyEmailLabel: (email) => `Скопіювати адресу ${email}`,
  emailCopied: 'Адресу скопійовано',
  emailCopyFailed: 'Не вдалося скопіювати. Виділіть адресу вручну.',
  contactTopicHome: 'Консультація щодо сонячної системи',
  contactTopicCatalog: 'Консультація щодо обладнання з каталогу',
  contactTopicCalculator: 'Консультація щодо розрахунку даху',
  errContactName: 'Вкажіть ім’я',
  errContactEmail: 'Вкажіть коректний email',
  errContactPhone: 'Вкажіть 10 цифр після +38',
  errContactMessage: 'Напишіть повідомлення',
  calcEyebrow: 'Підбір та розрахунок системи',
  calcTitle: 'Перевірте, які панелі підійдуть на ваш дах',
  calcSubtitle:
    'Оберіть активні панелі та інвертор з каталогу, вкажіть розміри даху й отримайте схему розміщення та кошторис кріплень.',
  calcLoading: 'Завантаження доступного обладнання…',
  calcErrorTitle: 'Не вдалося завантажити обладнання',
  calcRetry: 'Спробувати ще раз',
  calcEmptyTitle: 'Каталог обладнання порожній',
  calcEmptyBody:
    'Наразі немає активних панелей або інверторів. Додайте їх у панелі адміністратора.',
  calcOpenCatalog: 'Переглянути каталог',
  calcFormHeading: 'Параметри даху та обладнання',
  roofWidthLabel: 'Ширина даху (м)',
  roofHeightLabel: 'Висота даху (м)',
  roofTypeLabel: 'Тип даху',
  roofTypeTiled: 'Черепиця',
  roofTypeMetal: 'Металопрофіль / фальц',
  roofTypeFlat: 'Плоский дах',
  orientationLabel: 'Орієнтація панелей',
  orientationPortrait: 'Вертикальна (Portrait)',
  orientationLandscape: 'Горизонтальна (Landscape)',
  panelSelectLabel: 'Сонячна панель',
  inverterSelectLabel: 'Інвертор',
  noPanelsAvailable: 'Немає активних панелей',
  noInvertersAvailable: 'Немає активних інверторів',
  roofDimError: 'Вкажіть коректну ширину та висоту даху (більше 0 м).',
  visualizerHeading: '2D-схема розміщення на даху',
  visualizerLegendRoof: 'Межа даху',
  visualizerLegendUsable: 'Корисна зона (відступ 0.3 м)',
  visualizerLegendPanel: 'Сонячна панель',
  visualizerNoFit: 'За такими розмірами даху не вміщується жодна панель із відступами 0.3 м.',
  visualizerSummary: (count, cols, rows) => `${count} панелей (${cols} × ${rows})`,
  usableAreaLabel: 'Корисна площа',
  setbackNote: 'Відступ безпеки по краях: 0.3 м, зазор між панелями: 20 мм.',
  totalPanelsLabel: 'Кількість панелей',
  totalDcKwLabel: 'Сумарна DC потужність',
  dcAcRatioLabel: 'Співвідношення DC / AC',
  ratioOptimal: 'Оптимально (сумісно з інвертором)',
  ratioOversized: 'Перевищення DC (розгляньте потужніший інвертор)',
  ratioUndersized: 'Низьке завантаження інвертора',
  ratioNoPanels: 'Додайте площу даху або оберіть панель',
  bomHeading: 'Матеріали для монтажу (BOM) та вартість',
  bomItemHeader: 'Позиція',
  bomQtyHeader: 'Кількість',
  bomCostHeader: 'Сума',
  mountingRailLabel: 'Монтажний профіль (Mounting Rail)',
  midClampLabel: 'Міжпанельний притиск (Mid Clamp)',
  endClampLabel: 'Кінцевий притиск (End Clamp)',
  roofHookLabel: 'Даховий гак / кронштейн (Roof Hook)',
  panelsCostLabel: 'Сонячні панелі',
  inverterCostLabel: 'Інвертор',
  hardwareCostLabel: 'Комплект кріплень (оцінка)',
  totalEstimateLabel: 'Орієнтовна загальна вартість',
  catalogEyebrow: 'Асортимент для купівлі та монтажу',
  catalogTitle: 'Каталог сонячних панелей та інверторів',
  catalogSubtitle:
    'Актуальні позиції, доступні до замовлення та встановлення. Натисніть на будь-яку модель, щоб одразу перевірити розміщення на даху.',
  catalogSearchLabel: 'Пошук за брендом або моделлю',
  catalogSearchPlaceholder: 'Наприклад, Jinko, Longi або Huawei…',
  catalogFilterAll: 'Усе обладнання',
  catalogFilterPanels: 'Сонячні панелі',
  catalogFilterInverters: 'Інвертори',
  catalogLoading: 'Завантаження каталогу…',
  catalogErrorTitle: 'Не вдалося завантажити каталог',
  catalogEmptyTitle: 'Немає доступного обладнання',
  catalogEmptyBody: 'Активні панелі та інвертори ще не додані в систему.',
  catalogNoMatches: 'За вашим запитом нічого не знайдено.',
  badgeBuyAndInstall: 'Доступно для купівлі та монтажу',
  badgeInverterCompatible: 'Доступний інвертор',
  specWattage: 'Потужність',
  specDimensions: 'Габарити',
  specMaxAcKw: 'Макс. AC потужність',
  specPhases: 'Кількість фаз',
  specPhaseUnit: 'фазн.',
  specPrice: 'Ціна',
  productDetailsShow: 'Характеристики',
  productDetailsHide: 'Згорнути',
  specArea: 'Площа модуля',
  specDensity: 'Питома потужність',
  specPricePerWatt: 'Ціна за Вт',
  specOrientationSize: 'Розміри (м)',
  specAcOutput: 'Вихідна потужність',
  specRecommendedDc: 'Реком. DC масив',
  specPricePerKw: 'Ціна за кВт',
  specAvailability: 'Статус',
  specAvailabilityActive: 'В наявності · готово до монтажу',
  usePanelInCalc: 'Підібрати на дах',
  useInverterInCalc: 'Обрати в калькуляторі',
  adminTitle: 'Панель адміністратора',
  adminSubtitle: 'Керуйте активними та архівними сонячними панелями й інверторами.',
  adminPasscodeLabel: 'Пароль адміністратора',
  adminUnlockBtn: 'Відкрити панель',
  adminLockBtn: 'Заблокувати',
  adminAddBtn: 'Додати обладнання',
  adminRefreshBtn: 'Оновити',
  adminLoading: 'Завантаження списку…',
  adminLoadError: (msg) => `Не вдалося завантажити каталог: ${msg}`,
  adminEmpty: 'Обладнання ще немає. Натисніть «Додати обладнання», щоб створити першу позицію.',
  adminColType: 'Тип',
  adminColBrand: 'Бренд',
  adminColModel: 'Модель',
  adminColSpecs: 'Характеристики',
  adminColPrice: 'Ціна',
  adminColStatus: 'Статус',
  adminColActions: 'Дії',
  adminTypePanel: 'Панель',
  adminTypeInverter: 'Інвертор',
  adminStatusActive: 'Активне',
  adminStatusArchived: 'В архіві',
  adminEditBtn: 'Редагувати',
  adminArchiveBtn: 'Архівувати',
  adminRestoreBtn: 'Відновити',
  adminWrongPasscode: 'Невірний пароль. Спробуйте ще раз.',
  adminEnterPasscode: 'Введіть пароль адміністратора',
  adminSessionRejected: 'Пароль відхилено. Введіть його знову.',
  adminSavedNotice: (brand, model) => `${brand} ${model} збережено.`,
  adminStatusNotice: (brand, model, isActive) =>
    `${brand} ${model}: статус змінено на «${isActive ? 'Активне' : 'В архіві'}».`,
  formEditTitle: 'Редагувати обладнання',
  formAddTitle: 'Додати обладнання',
  formTypeLabel: 'Тип',
  formBrandLabel: 'Бренд',
  formModelLabel: 'Модель',
  formPriceLabel: 'Ціна',
  formWattageLabel: 'Потужність (Вт)',
  formWidthLabel: 'Ширина (мм)',
  formHeightLabel: 'Висота (мм)',
  formMaxAcLabel: 'Макс. AC потужність (кВт)',
  formPhasesLabel: 'Фази',
  formCancelBtn: 'Скасувати',
  formSaveBtn: 'Зберегти',
  formSavingBtn: 'Збереження…',
  errBrandRequired: 'Вкажіть бренд',
  errModelRequired: 'Вкажіть модель',
  errPriceMin: 'Ціна має бути 0 або більше',
  errPriceDecimals: 'Ціна може мати щонайбільше 2 знаки після коми',
  errWattageInt: 'Потужність має бути додатним цілим числом',
  errWidthInt: 'Ширина має бути додатним цілим числом',
  errHeightInt: 'Висота має бути додатним цілим числом',
  errMaxAcMin: 'Макс. AC кВт має бути більше нуля',
  errMaxAcDecimals: 'Макс. AC кВт може мати щонайбільше 2 знаки після коми',
  errPhases: 'Кількість фаз має бути 1 або 3',
};

const en: Messages = {
  brandTagline: 'Solar Panels, Inverters & Precision Roof Layout Calculator',
  navLabel: 'Main',
  navHome: 'Home',
  navCalculator: 'Calculator',
  navCatalog: 'Catalog',
  navMenuToggle: 'Toggle navigation',
  langLabel: 'Language',
  callPhoneLabel: (phone) => `Call ${phone}`,
  consultationLinkLabel: 'Go to the consultation form',
  homeEyebrow: 'Residential & Commercial Solar',
  homeTitle: 'Solar panels you can buy and fit accurately on your roof',
  homeSubtitle: (company) =>
    `${company} helps you browse Active Equipment ready for purchase and installation, check exact roof placement, and estimate your mounting Hardware / BOM.`,
  homeCtaCatalog: 'Browse Catalog',
  homeCtaCalculator: 'Open Calculator',
  homeAboutHeading: 'What we do',
  homeFeature1Title: 'Curated Equipment Supply',
  homeFeature1Body:
    'Active Solar Panels and Inverters with clear pricing, wattage ratings, and exact millimeter dimensions.',
  homeFeature2Title: 'Real Roof-Fit Sizing',
  homeFeature2Body:
    'Calculates fitted panels inside your Usable Area with 0.3 m Setbacks, 20 mm Clamp Gaps, and Portrait/Landscape orientation.',
  homeFeature3Title: 'Hardware BOM & Inverter Check',
  homeFeature3Body:
    'Generates Mounting Rails, Mid/End Clamps, Roof Hooks, and checks DC-to-AC Ratio before you order.',
  homeTopSalesHeading: 'Top Sellers',
  homeTopSalesSubtitle: 'Popular Active Equipment available for purchase and installation.',
  homeTopSalesAll: 'View full catalog →',
  homeTopBadge: 'Top choice',
  footerContactHeading: 'Contact',
  footerLinksHeading: 'Navigation',
  footerCopyright: (company) =>
    `© 2026 ${company}. Solar equipment catalog and roof-fit sizing.`,
  contactHeading: 'Need a consultation?',
  contactIntro:
    'Leave your email and phone number plus a short request — it goes straight to our inbox and we reply about equipment, installation or the roof layout.',
  contactNameLabel: 'Your name',
  contactEmailLabel: 'Email',
  contactPhoneLabel: 'Phone',
  phoneHint: '10 digits after +38',
  contactMessageLabel: 'Message',
  contactMessagePlaceholder: 'For example: I am interested in a 10 kW kit for a tiled roof…',
  contactSubmit: 'Send message',
  contactSending: 'Sending…',
  contactSentTitle: 'Message sent',
  contactSentBody: 'Thank you! We received your request and will contact you using the details provided.',
  contactSendAnother: 'Send another message',
  contactSendError: 'Could not send the message. Check your connection and try again.',
  contactSendErrorConfig: (email) =>
    `Message delivery is not configured on the server yet. Please email ${email} directly.`,
  contactSendTimeout: (email) =>
    `Sending took longer than 30 seconds. Check your connection and try again, or email ${email}.`,
  contactDirectLabel: 'Or contact us directly:',
  copyEmailLabel: (email) => `Copy email address ${email}`,
  emailCopied: 'Address copied',
  emailCopyFailed: 'Could not copy the address. Select it manually.',
  contactTopicHome: 'Consultation about a solar system',
  contactTopicCatalog: 'Consultation about catalog equipment',
  contactTopicCalculator: 'Consultation about a roof layout',
  errContactName: 'Enter your name',
  errContactEmail: 'Enter a valid email address',
  errContactPhone: 'Enter 10 digits after +38',
  errContactMessage: 'Write a message',
  calcEyebrow: 'Roof & Installation Calculator',
  calcTitle: 'See which solar panels fit your roof',
  calcSubtitle:
    'Pick Active Equipment from our catalog, enter your Roof Dimensions, and inspect the 2D layout and mounting Hardware / BOM estimate.',
  calcLoading: 'Loading Active Equipment…',
  calcErrorTitle: 'Could not load equipment',
  calcRetry: 'Try again',
  calcEmptyTitle: 'No Active Equipment yet',
  calcEmptyBody: 'No active solar panels or inverters are available. Add equipment in Admin Mode.',
  calcOpenCatalog: 'Browse Catalog',
  calcFormHeading: 'Roof & Equipment Settings',
  roofWidthLabel: 'Roof width (m)',
  roofHeightLabel: 'Roof height (m)',
  roofTypeLabel: 'Roof type',
  roofTypeTiled: 'Tiled',
  roofTypeMetal: 'Metal',
  roofTypeFlat: 'Flat',
  orientationLabel: 'Panel orientation',
  orientationPortrait: 'Portrait',
  orientationLandscape: 'Landscape',
  panelSelectLabel: 'Solar Panel',
  inverterSelectLabel: 'Inverter',
  noPanelsAvailable: 'No active panels available',
  noInvertersAvailable: 'No active inverters available',
  roofDimError: 'Enter positive roof width and height (greater than 0 m).',
  visualizerHeading: '2D Roof Layout Visualizer',
  visualizerLegendRoof: 'Roof boundary',
  visualizerLegendUsable: 'Usable Area (0.3 m Setback)',
  visualizerLegendPanel: 'Solar Panel',
  visualizerNoFit: 'No panels fit inside the Usable Area with 0.3 m Setbacks.',
  visualizerSummary: (count, cols, rows) => `${count} panels (${cols} × ${rows})`,
  usableAreaLabel: 'Usable Area',
  setbackNote: 'Safety Setback: 0.3 m per edge, Clamp Gap: 20 mm between panels.',
  totalPanelsLabel: 'Fitted Panels',
  totalDcKwLabel: 'Total DC kW',
  dcAcRatioLabel: 'DC-to-AC Ratio',
  ratioOptimal: 'Optimal (compatible with inverter)',
  ratioOversized: 'High DC-to-AC Ratio (consider larger inverter)',
  ratioUndersized: 'Underloaded inverter',
  ratioNoPanels: 'Increase roof size or choose a panel',
  bomHeading: 'Hardware / BOM & Cost Summary',
  bomItemHeader: 'Item',
  bomQtyHeader: 'Quantity',
  bomCostHeader: 'Estimate',
  mountingRailLabel: 'Mounting Rail',
  midClampLabel: 'Mid Clamp',
  endClampLabel: 'End Clamp',
  roofHookLabel: 'Roof Hook',
  panelsCostLabel: 'Solar Panels',
  inverterCostLabel: 'Inverter',
  hardwareCostLabel: 'Mounting Hardware (BOM)',
  totalEstimateLabel: 'Total Equipment + BOM',
  catalogEyebrow: 'Available to buy and install',
  catalogTitle: 'Solar Panels & Inverters Catalog',
  catalogSubtitle:
    'Browse Active Equipment ready for purchase and installation. Select any model to check how it fits on your roof.',
  catalogSearchLabel: 'Search by brand or model',
  catalogSearchPlaceholder: 'e.g. Jinko, Longi, or Huawei…',
  catalogFilterAll: 'All Equipment',
  catalogFilterPanels: 'Solar Panels',
  catalogFilterInverters: 'Inverters',
  catalogLoading: 'Loading catalog…',
  catalogErrorTitle: 'Could not load catalog',
  catalogEmptyTitle: 'No Active Equipment available',
  catalogEmptyBody: 'Active panels and inverters have not been added yet.',
  catalogNoMatches: 'No equipment matches your filter.',
  badgeBuyAndInstall: 'Available to buy & install',
  badgeInverterCompatible: 'Available Inverter',
  specWattage: 'Wattage',
  specDimensions: 'Dimensions',
  specMaxAcKw: 'Max AC kW',
  specPhases: 'Phases',
  specPhaseUnit: 'phase',
  specPrice: 'Price',
  productDetailsShow: 'Details',
  productDetailsHide: 'Hide',
  specArea: 'Module area',
  specDensity: 'Power density',
  specPricePerWatt: 'Price per Watt',
  specOrientationSize: 'Size (m)',
  specAcOutput: 'AC output',
  specRecommendedDc: 'Recommended DC',
  specPricePerKw: 'Price per kW',
  specAvailability: 'Availability',
  specAvailabilityActive: 'In stock · ready to install',
  usePanelInCalc: 'Check roof fit',
  useInverterInCalc: 'Use in calculator',
  adminTitle: 'Equipment catalog',
  adminSubtitle: 'Manage active and archived panels and inverters.',
  adminPasscodeLabel: 'Admin passcode',
  adminUnlockBtn: 'Unlock catalog',
  adminLockBtn: 'Lock catalog',
  adminAddBtn: 'Add equipment',
  adminRefreshBtn: 'Refresh',
  adminLoading: 'Loading catalog…',
  adminLoadError: (msg) => `Could not load the catalog: ${msg}`,
  adminEmpty: 'No equipment yet. Click Add equipment to create the first item.',
  adminColType: 'Type',
  adminColBrand: 'Brand',
  adminColModel: 'Model',
  adminColSpecs: 'Specs',
  adminColPrice: 'Price',
  adminColStatus: 'Status',
  adminColActions: 'Actions',
  adminTypePanel: 'Panel',
  adminTypeInverter: 'Inverter',
  adminStatusActive: 'Active',
  adminStatusArchived: 'Archived',
  adminEditBtn: 'Edit',
  adminArchiveBtn: 'Archive',
  adminRestoreBtn: 'Restore',
  adminWrongPasscode: 'Wrong passcode. Try again.',
  adminEnterPasscode: 'Enter the admin passcode',
  adminSessionRejected: 'Your admin passcode was rejected. Enter it again.',
  adminSavedNotice: (brand, model) => `${brand} ${model} saved.`,
  adminStatusNotice: (brand, model, isActive) =>
    `${brand} ${model} is now ${isActive ? 'active' : 'archived'}.`,
  formEditTitle: 'Edit equipment',
  formAddTitle: 'Add equipment',
  formTypeLabel: 'Type',
  formBrandLabel: 'Brand',
  formModelLabel: 'Model',
  formPriceLabel: 'Price',
  formWattageLabel: 'Wattage (W)',
  formWidthLabel: 'Width (mm)',
  formHeightLabel: 'Height (mm)',
  formMaxAcLabel: 'Maximum AC kW',
  formPhasesLabel: 'Phases',
  formCancelBtn: 'Cancel',
  formSaveBtn: 'Save',
  formSavingBtn: 'Saving…',
  errBrandRequired: 'Brand is required',
  errModelRequired: 'Model is required',
  errPriceMin: 'Price must be zero or more',
  errPriceDecimals: 'Price may have at most 2 decimal places',
  errWattageInt: 'Wattage must be a positive whole number',
  errWidthInt: 'Width must be a positive whole number',
  errHeightInt: 'Height must be a positive whole number',
  errMaxAcMin: 'Maximum AC kW must be greater than zero',
  errMaxAcDecimals: 'Maximum AC kW may have at most 2 decimal places',
  errPhases: 'Phases must be 1 or 3',
};

const dictionaries: Record<Locale, Messages> = { uk, en };

export function getMessages(locale: Locale): Messages {
  return dictionaries[locale];
}
