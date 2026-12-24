(() => {
  const storageKey = 'kvant-language';
  const supported = new Set(['uk', 'en', 'pl', 'de', 'es', 'fr', 'it', 'pt', 'ru', 'zh', 'ja', 'ko', 'ar', 'tr', 'nl', 'ro', 'hi', 'id']);
  const skippedTags = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEXTAREA', 'CODE', 'PRE']);
  const skippedSelectors = '.profile-summary, .session-grid, .cart-count, .order-list, [data-no-translate], [contenteditable="true"]';
  const originalText = new WeakMap();
  const originalAttributes = new WeakMap();
  const completePhrases = {
    'Керуйте адресами доставки, сповіщеннями про візит майстра та способами оплати.': {
      en:'Manage delivery addresses, technician visit notifications, and payment methods.',
      pl:'Zarządzaj adresami dostawy, powiadomieniami o wizytach serwisanta i metodami płatności.',
      de:'Verwalten Sie Lieferadressen, Benachrichtigungen zu Technikerbesuchen und Zahlungsmethoden.',
      es:'Gestiona las direcciones de entrega, las notificaciones de visitas técnicas y los métodos de pago.',
      fr:'Gérez les adresses de livraison, les notifications de visite du technicien et les moyens de paiement.',
      it:'Gestisci gli indirizzi di consegna, le notifiche delle visite tecniche e i metodi di pagamento.',
      pt:'Gira as moradas de entrega, as notificações de visitas técnicas e os métodos de pagamento.',
      ru:'Управляйте адресами доставки, уведомлениями о визитах мастера и способами оплаты.',
      zh:'管理配送地址、技术人员上门通知和付款方式。',
      ja:'配送先住所、技術スタッフの訪問通知、お支払い方法を管理します。',
      ko:'배송지 주소, 기술자 방문 알림 및 결제 방법을 관리하세요.',
      ar:'أدِر عناوين التوصيل وإشعارات زيارة الفني وطرق الدفع.',
      tr:'Teslimat adreslerini, teknisyen ziyareti bildirimlerini ve ödeme yöntemlerini yönetin.',
      nl:'Beheer bezorgadressen, meldingen over technicusbezoeken en betaalmethoden.',
      ro:'Gestionează adresele de livrare, notificările pentru vizitele tehnicianului și metodele de plată.',
      hi:'डिलीवरी पते, तकनीशियन की विज़िट सूचनाएँ और भुगतान के तरीके प्रबंधित करें।',
      id:'Kelola alamat pengiriman, notifikasi kunjungan teknisi, dan metode pembayaran.'
    },
    'Гарантія 24 місяці · Вхід має бути захищеним': {
      en:'24-month warranty · Sign-in must be secure', pl:'Gwarancja 24 miesiące · Logowanie musi być bezpieczne',
      de:'24 Monate Garantie · Die Anmeldung muss sicher sein', es:'Garantía de 24 meses · El inicio de sesión debe ser seguro',
      fr:'Garantie de 24 mois · La connexion doit être sécurisée', it:'Garanzia di 24 mesi · L’accesso deve essere sicuro',
      pt:'Garantia de 24 meses · O início de sessão deve ser seguro', ru:'Гарантия 24 месяца · Вход должен быть защищён',
      zh:'24个月保修 · 登录必须安全', ja:'24か月保証 · 安全にログインしてください', ko:'24개월 보증 · 안전하게 로그인해야 합니다',
      ar:'ضمان لمدة 24 شهرًا · يجب أن يكون تسجيل الدخول آمنًا', tr:'24 ay garanti · Oturum açma güvenli olmalıdır',
      nl:'24 maanden garantie · Aanmelden moet veilig zijn', ro:'Garanție de 24 de luni · Autentificarea trebuie să fie sigură',
      hi:'24 महीने की वारंटी · साइन-इन सुरक्षित होना चाहिए', id:'Garansi 24 bulan · Masuk harus aman'
    }
  };
  Object.assign(completePhrases, {
    'Київ та доставка по Україні': { en:'Kyiv and delivery across Ukraine', pl:'Kijów i dostawa na terenie Ukrainy' },
    'Пн-Сб · 09:00-20:00': { en:'Mon–Sat · 09:00–20:00', pl:'Pon.–sob. · 09:00–20:00' },
    'Техніка та сервіс для вашого столу': { en:'Equipment and services for your desk', pl:'Sprzęt i usługi do Twojego biurka' },
    'Обирайте девайси для роботи або замовляйте виїзд майстра для монтажу, кабель-менеджменту та калібрування дисплеїв.': {
      en:'Choose equipment for work or book an on-site technician for installation, cable management, and display calibration.',
      pl:'Wybierz sprzęt do pracy lub zamów wizytę serwisanta w celu montażu, organizacji kabli i kalibracji monitorów.'
    },
    'Обирайте девайси для роботи або замовляйте виїзд майстра для монтажу,': {
      en:'Choose equipment for work or book an on-site technician for installation,',
      pl:'Wybierz sprzęt do pracy lub zamów wizytę serwisanta w celu montażu,'
    },
    'кабель-менеджменту та калібрування дисплеїв.': {
      en:'cable management, and display calibration.', pl:'organizacji kabli i kalibracji monitorów.'
    },
    'Пошук клавіатури, лампи, комфорту': { en:'Search keyboards, lamps, and workspace gear', pl:'Szukaj klawiatur, lamp i akcesoriów do biurka' },
    'Пошук клавіатури, лампи, комфорсника': { en:'Search keyboards, lamps, and workspace gear', pl:'Szukaj klawiatur, lamp i akcesoriów do biurka' },
    'Пошук клавіатури, ламп та аксесуарів': { en:'Search keyboards, lamps, and accessories', pl:'Szukaj klawiatur, lamp i akcesoriów' },
    'Пошук товарів і послуг': { en:'Search products and services', pl:'Szukaj produktów i usług' },
    'Товари для офісу та інтер’єру': { en:'Products for office and interior', pl:'Produkty do biura i wnętrz' },
    'Додати товар': { en:'Add product', pl:'Dodaj produkt' },
    'Популярно': { en:'Popular', pl:'Popularne' },
    'Топ': { en:'Top', pl:'Top' },
    'Додати': { en:'Add', pl:'Dodaj' },
    'Хіт товарів': { en:'Popular products', pl:'Popularne produkty' },
    'Найчастіше обирають для робочого простору.': { en:'Popular choices for your workspace.', pl:'Popularny wybór do miejsca pracy.' },
    'За замовчуванням': { en:'Default', pl:'Domyślnie' },
    'Усі товари →': { en:'All products →', pl:'Wszystkie produkty →' },
    'Крісло ErgoFlow з підтримкою спини': { en:'ErgoFlow chair with back support', pl:'Fotel ErgoFlow z podparciem pleców' },
    'Механічна клавіатура Keychron K2 Pro': { en:'Keychron K2 Pro mechanical keyboard', pl:'Klawiatura mechaniczna Keychron K2 Pro' },
    'Бездротова миша Logitech MX Master': { en:'Logitech MX Master wireless mouse', pl:'Bezprzewodowa mysz Logitech MX Master' },
    'Монітор 27 калібрів IPS 4K': { en:'27-inch calibrated IPS 4K monitor', pl:'27-calowy skalibrowany monitor IPS 4K' },
    'Монітор 27 калибрів IPS 4K': { en:'27-inch calibrated IPS 4K monitor', pl:'27-calowy skalibrowany monitor IPS 4K' },
    'Монітор 27″ IPS 4K з калібруванням': { en:'27-inch calibrated IPS 4K monitor', pl:'27-calowy skalibrowany monitor IPS 4K' },
    'Гарантія 24 міс': { en:'24-month warranty', pl:'Gwarancja 24 miesiące' },
    'Гарантія 36 міс': { en:'36-month warranty', pl:'Gwarancja 36 miesięcy' },
    'Ергономічна форма, 7 кнопок і швидке перемикання пристроїв': {
      en:'Ergonomic shape, 7 buttons, and quick device switching', pl:'Ergonomiczny kształt, 7 przycisków i szybkie przełączanie urządzeń'
    },
    '27 дюймів, 4K UHD, IPS-панель і фабрична калібровка': {
      en:'27 inches, 4K UHD, IPS panel, and factory calibration', pl:'27 cali, 4K UHD, matryca IPS i kalibracja fabryczna'
    },
    'Сітчаста спинка, регульовані підлокітники і підтримка поясниці': {
      en:'Mesh back, adjustable armrests, and lumbar support', pl:'Siatkowe oparcie, regulowane podłokietniki i podparcie lędźwi'
    }
  });
  Object.assign(completePhrases, {
    'Київ та доставка по Україні': { en:'Kyiv and delivery across Ukraine', pl:'Kijów i dostawa na terenie Ukrainy', de:'Kyjiw und Lieferung in der ganzen Ukraine', es:'Kyiv y entrega en toda Ucrania', fr:'Kyiv et livraison dans toute l’Ukraine', it:'Kyiv e consegna in tutta l’Ucraina', pt:'Kyiv e entrega em toda a Ucrânia', ru:'Киев и доставка по Украине', zh:'基辅及乌克兰境内配送', ja:'キーウおよびウクライナ全土への配送', ko:'키이우 및 우크라이나 전역 배송', ar:'كييف والتوصيل في أنحاء أوكرانيا', tr:'Kyiv ve Ukrayna genelinde teslimat', nl:'Kyiv en bezorging in heel Oekraïne', ro:'Kyiv și livrare în toată Ucraina', hi:'कीव और पूरे यूक्रेन में डिलीवरी', id:'Kyiv dan pengiriman ke seluruh Ukraina' },
    'Пн-Сб · 09:00-20:00': { en:'Mon–Sat · 09:00–20:00', pl:'Pon.–sob. · 09:00–20:00', de:'Mo.–Sa. · 09:00–20:00', es:'Lun.–sáb. · 09:00–20:00', fr:'Lun.–sam. · 09:00–20:00', it:'Lun.–sab. · 09:00–20:00', pt:'Seg.–sáb. · 09:00–20:00', ru:'Пн–сб · 09:00–20:00', zh:'周一至周六 · 09:00–20:00', ja:'月〜土 · 09:00〜20:00', ko:'월–토 · 09:00–20:00', ar:'الاثنين–السبت · 09:00–20:00', tr:'Pzt–Cmt · 09:00–20:00', nl:'Ma–za · 09:00–20:00', ro:'Lun.–sâm. · 09:00–20:00', hi:'सोम–शनि · 09:00–20:00', id:'Sen–Sab · 09.00–20.00' },
    'Техніка та сервіс для вашого столу': { en:'Equipment and services for your desk', pl:'Sprzęt i usługi do Twojego biurka', de:'Technik und Service für Ihren Schreibtisch', es:'Equipos y servicios para tu escritorio', fr:'Équipement et services pour votre bureau', it:'Dispositivi e servizi per la tua scrivania', pt:'Equipamentos e serviços para a sua secretária', ru:'Техника и услуги для вашего рабочего стола', zh:'为您的办公桌提供设备与服务', ja:'デスク向けの機器とサービス', ko:'책상을 위한 장비와 서비스', ar:'أجهزة وخدمات لمكتبك', tr:'Masanız için ekipman ve hizmetler', nl:'Apparatuur en diensten voor je bureau', ro:'Echipamente și servicii pentru biroul tău', hi:'आपकी मेज़ के लिए उपकरण और सेवाएँ', id:'Perangkat dan layanan untuk meja kerja Anda' },
    'Хіт товарів': { en:'Popular products', pl:'Popularne produkty', de:'Beliebte Produkte', es:'Productos populares', fr:'Produits populaires', it:'Prodotti popolari', pt:'Produtos populares', ru:'Популярные товары', zh:'热门商品', ja:'人気商品', ko:'인기 상품', ar:'منتجات رائجة', tr:'Popüler ürünler', nl:'Populaire producten', ro:'Produse populare', hi:'लोकप्रिय उत्पाद', id:'Produk populer' },
    'Найчастіше обирають для робочого простору.': { en:'Popular choices for your workspace.', pl:'Popularny wybór do miejsca pracy.', de:'Beliebte Auswahl für den Arbeitsplatz.', es:'Opciones populares para tu espacio de trabajo.', fr:'Des choix populaires pour votre espace de travail.', it:'Scelte popolari per il tuo spazio di lavoro.', pt:'Escolhas populares para o seu espaço de trabalho.', ru:'Популярный выбор для рабочего места.', zh:'适合工作空间的热门选择。', ja:'ワークスペースで人気の商品です。', ko:'작업 공간에서 인기 있는 제품입니다.', ar:'خيارات رائجة لمساحة العمل.', tr:'Çalışma alanları için popüler seçenekler.', nl:'Populaire keuzes voor je werkplek.', ro:'Alegeri populare pentru spațiul de lucru.', hi:'आपके कार्यक्षेत्र के लिए लोकप्रिय विकल्प।', id:'Pilihan populer untuk ruang kerja.' },
    'За замовчуванням': { en:'Default', pl:'Domyślnie', de:'Standard', es:'Predeterminado', fr:'Par défaut', it:'Predefinito', pt:'Padrão', ru:'По умолчанию', zh:'默认', ja:'標準', ko:'기본순', ar:'افتراضي', tr:'Varsayılan', nl:'Standaard', ro:'Implicit', hi:'डिफ़ॉल्ट', id:'Default' },
    'Усі товари →': { en:'All products →', pl:'Wszystkie produkty →', de:'Alle Produkte →', es:'Todos los productos →', fr:'Tous les produits →', it:'Tutti i prodotti →', pt:'Todos os produtos →', ru:'Все товары →', zh:'所有商品 →', ja:'すべての商品 →', ko:'모든 상품 →', ar:'كل المنتجات →', tr:'Tüm ürünler →', nl:'Alle producten →', ro:'Toate produsele →', hi:'सभी उत्पाद →', id:'Semua produk →' },
    'Товари для офісу та інтер\'єру': { en:'Products for office and interior', pl:'Produkty do biura i wnętrz', de:'Produkte für Büro und Einrichtung', es:'Productos para oficina e interior', fr:'Produits pour le bureau et l’intérieur', it:'Prodotti per ufficio e interni', pt:'Produtos para escritório e interiores', ru:'Товары для офиса и интерьера', zh:'办公与室内用品', ja:'オフィスとインテリア向け商品', ko:'사무실 및 인테리어 제품', ar:'منتجات للمكتب والديكور الداخلي', tr:'Ofis ve iç mekân ürünleri', nl:'Producten voor kantoor en interieur', ro:'Produse pentru birou și interior', hi:'कार्यालय और इंटीरियर के उत्पाद', id:'Produk untuk kantor dan interior' }
  });
  Object.assign(completePhrases, {
    'Спеціальні знижки': { en:'Special offers', pl:'Oferty specjalne', de:'Sonderangebote', es:'Ofertas especiales', fr:'Offres spéciales', it:'Offerte speciali', pt:'Ofertas especiais', ru:'Специальные предложения', zh:'特惠活动', ja:'特別セール', ko:'특별 할인', ar:'عروض خاصة', tr:'Özel teklifler', nl:'Speciale aanbiedingen', ro:'Oferte speciale', hi:'विशेष ऑफ़र', id:'Penawaran khusus' },
    'Вигідні ціни на обрані позиції та послуги.': { en:'Great prices on selected products and services.', pl:'Atrakcyjne ceny wybranych produktów i usług.', de:'Günstige Preise für ausgewählte Produkte und Dienstleistungen.', es:'Buenos precios en productos y servicios seleccionados.', fr:'Des prix avantageux sur une sélection de produits et services.', it:'Prezzi vantaggiosi su prodotti e servizi selezionati.', pt:'Preços especiais numa seleção de produtos e serviços.', ru:'Выгодные цены на избранные товары и услуги.', zh:'精选商品与服务优惠价。', ja:'対象商品とサービスをお得な価格で。', ko:'엄선한 제품과 서비스를 합리적인 가격으로 만나보세요.', ar:'أسعار مميزة على منتجات وخدمات مختارة.', tr:'Seçili ürün ve hizmetlerde avantajlı fiyatlar.', nl:'Scherpe prijzen voor geselecteerde producten en diensten.', ro:'Prețuri avantajoase la produse și servicii selectate.', hi:'चुने हुए उत्पादों और सेवाओं पर शानदार कीमतें।', id:'Harga menarik untuk produk dan layanan pilihan.' },
    'Переглянути акції →': { en:'Browse offers →', pl:'Zobacz promocje →', de:'Angebote ansehen →', es:'Ver ofertas →', fr:'Voir les offres →', it:'Scopri le offerte →', pt:'Ver ofertas →', ru:'Смотреть акции →', zh:'查看优惠 →', ja:'セールを見る →', ko:'할인 보기 →', ar:'تصفح العروض →', tr:'Kampanyalara göz at →', nl:'Bekijk aanbiedingen →', ro:'Vezi ofertele →', hi:'ऑफ़र देखें →', id:'Lihat penawaran →' },
    'Комплекти для роботи': { en:'Workspace bundles', pl:'Zestawy do pracy', de:'Arbeitsplatz-Sets', es:'Paquetes para tu espacio de trabajo', fr:'Ensembles pour le bureau', it:'Set per la postazione di lavoro', pt:'Conjuntos para o espaço de trabalho', ru:'Наборы для работы', zh:'办公组合套装', ja:'ワークスペースセット', ko:'업무용 세트', ar:'مجموعات لمساحة العمل', tr:'Çalışma alanı setleri', nl:'Werkpleksets', ro:'Seturi pentru spațiul de lucru', hi:'कार्यस्थल के सेट', id:'Paket perlengkapan kerja' },
    'Практичні набори для дому, офісу та творчості.': { en:'Useful bundles for home, office, and creative work.', pl:'Praktyczne zestawy do domu, biura i pracy twórczej.', de:'Praktische Sets für Zuhause, Büro und kreatives Arbeiten.', es:'Paquetes prácticos para casa, oficina y proyectos creativos.', fr:'Des ensembles pratiques pour la maison, le bureau et la création.', it:'Set pratici per casa, ufficio e attività creative.', pt:'Conjuntos práticos para casa, escritório e criatividade.', ru:'Практичные наборы для дома, офиса и творчества.', zh:'适用于家庭、办公室和创作的实用套装。', ja:'自宅、オフィス、クリエイティブ作業に便利なセット。', ko:'집, 사무실, 창작 활동에 유용한 구성입니다.', ar:'مجموعات عملية للمنزل والمكتب والعمل الإبداعي.', tr:'Ev, ofis ve yaratıcı çalışmalar için kullanışlı setler.', nl:'Praktische sets voor thuis, kantoor en creatief werk.', ro:'Seturi practice pentru acasă, birou și activități creative.', hi:'घर, कार्यालय और रचनात्मक काम के लिए उपयोगी सेट।', id:'Paket praktis untuk rumah, kantor, dan kegiatan kreatif.' },
    'Весь каталог →': { en:'Full catalog →', pl:'Pełny katalog →', de:'Gesamter Katalog →', es:'Catálogo completo →', fr:'Catalogue complet →', it:'Catalogo completo →', pt:'Catálogo completo →', ru:'Весь каталог →', zh:'查看全部商品 →', ja:'全商品を見る →', ko:'전체 카탈로그 →', ar:'الكتالوج الكامل →', tr:'Tüm katalog →', nl:'Volledige catalogus →', ro:'Catalogul complet →', hi:'पूरा कैटलॉग →', id:'Katalog lengkap →' },
    'Архітектурна лампа Lume Bar': { en:'Lume Bar architectural lamp', pl:'Lampa architektoniczna Lume Bar', de:'Architektonische Lume Bar Lampe', es:'Lámpara arquitectónica Lume Bar', fr:'Lampe architecturale Lume Bar', it:'Lampada architettonica Lume Bar', pt:'Candeeiro arquitetónico Lume Bar', ru:'Архитектурная лампа Lume Bar', zh:'Lume Bar 建筑灯', ja:'Lume Bar アーキテクチャランプ', ko:'Lume Bar 아키텍처 램프', ar:'مصباح Lume Bar بتصميم معماري', tr:'Lume Bar mimari lamba', nl:'Architecturale Lume Bar-lamp', ro:'Lampă arhitecturală Lume Bar', hi:'Lume Bar आर्किटेक्चरल लैंप', id:'Lampu arsitektural Lume Bar' },
    'Килимок на стіл Wool Desk Mat': { en:'Wool Desk Mat', pl:'Wełniana mata na biurko', de:'Wool Desk Mat Schreibtischunterlage', es:'Alfombrilla de escritorio Wool Desk Mat', fr:'Sous-main Wool Desk Mat', it:'Tappetino da scrivania Wool Desk Mat', pt:'Tapete de secretária Wool Desk Mat', ru:'Шерстяной коврик Wool Desk Mat', zh:'Wool Desk Mat 羊毛桌垫', ja:'Wool Desk Mat デスクマット', ko:'Wool Desk Mat 데스크 매트', ar:'بساط مكتب صوفي Wool Desk Mat', tr:'Wool Desk Mat masa matı', nl:'Wool Desk Mat-bureauonderlegger', ro:'Covoraș de birou Wool Desk Mat', hi:'Wool Desk Mat डेस्क मैट', id:'Alas meja Wool Desk Mat' },
    'USB-C хаб Compact Pro 10-в-1': { en:'Compact Pro 10-in-1 USB-C hub', pl:'Hub USB-C Compact Pro 10 w 1', de:'Compact Pro 10-in-1 USB-C-Hub', es:'Hub USB-C Compact Pro 10 en 1', fr:'Hub USB-C Compact Pro 10-en-1', it:'Hub USB-C Compact Pro 10 in 1', pt:'Hub USB-C Compact Pro 10 em 1', ru:'USB-C хаб Compact Pro 10-в-1', zh:'Compact Pro 十合一 USB-C 集线器', ja:'Compact Pro 10-in-1 USB-Cハブ', ko:'Compact Pro 10-in-1 USB-C 허브', ar:'موزع USB-C Compact Pro بعشرة منافذ', tr:'Compact Pro 10’u 1 arada USB-C hub', nl:'Compact Pro 10-in-1 USB-C-hub', ro:'Hub USB-C Compact Pro 10-în-1', hi:'Compact Pro 10-in-1 USB-C हब', id:'Hub USB-C Compact Pro 10-in-1' },
    'Чистка кабельної системи': { en:'Cable system cleanup', pl:'Porządkowanie okablowania', de:'Kabelsystem aufräumen', es:'Organización del cableado', fr:'Rangement du câblage', it:'Riordino dei cavi', pt:'Organização dos cabos', ru:'Укладка кабельной системы', zh:'线缆整理', ja:'ケーブル整理', ko:'케이블 정리', ar:'تنظيم الكابلات', tr:'Kablo düzenleme', nl:'Kabelsysteem opruimen', ro:'Organizarea cablurilor', hi:'केबल व्यवस्था', id:'Penataan kabel' },
    'Акція': { en:'Offer', pl:'Promocja', de:'Angebot', es:'Oferta', fr:'Offre', it:'Offerta', pt:'Oferta', ru:'Акция', zh:'优惠', ja:'セール', ko:'특가', ar:'عرض', tr:'Kampanya', nl:'Aanbieding', ro:'Ofertă', hi:'ऑफ़र', id:'Promo' },
    'Комплект': { en:'Bundle', pl:'Zestaw', de:'Set', es:'Paquete', fr:'Ensemble', it:'Set', pt:'Conjunto', ru:'Набор', zh:'套装', ja:'セット', ko:'세트', ar:'مجموعة', tr:'Set', nl:'Set', ro:'Set', hi:'सेट', id:'Paket' },
    'Для офісу': { en:'Office', pl:'Do biura', de:'Büro', es:'Oficina', fr:'Bureau', it:'Ufficio', pt:'Escritório', ru:'Для офиса', zh:'办公', ja:'オフィス', ko:'사무실', ar:'للمكتب', tr:'Ofis', nl:'Kantoor', ro:'Birou', hi:'कार्यालय', id:'Kantor' },
    'Студія': { en:'Studio', pl:'Studio', de:'Studio', es:'Estudio', fr:'Studio', it:'Studio', pt:'Estúdio', ru:'Студия', zh:'工作室', ja:'スタジオ', ko:'스튜디오', ar:'استوديو', tr:'Stüdyo', nl:'Studio', ro:'Studio', hi:'स्टूडियो', id:'Studio' },
    'Ерго': { en:'Ergo', pl:'Ergo', de:'Ergo', es:'Ergo', fr:'Ergo', it:'Ergo', pt:'Ergo', ru:'Эрго', zh:'人体工学', ja:'エルゴ', ko:'인체공학', ar:'مريح', tr:'Ergo', nl:'Ergo', ro:'Ergo', hi:'एर्गो', id:'Ergo' }
  });
  Object.assign(completePhrases, {
    '＋ Додати товар': { en:'＋ Add product', pl:'＋ Dodaj produkt' },
    'Спочатку дешевші': { en:'Price: low to high', pl:'Cena: od najniższej' },
    'Спочатку дорожчі': { en:'Price: high to low', pl:'Cena: od najwyższej' },
    'За назвою А–Я': { en:'Name: A–Z', pl:'Nazwa: A–Z' },
    'Додати власний товар': { en:'Add your own product', pl:'Dodaj własny produkt' },
    'Заявка проходить автоматичну перевірку до 90 секунд. Відповідні тематиці техніки й робочого простору товари публікуються автоматично; невідповідні заявки видаляються. Перевіряються лише назва й опис, не фото; це локальна фільтрація, а не повноцінна серверна модерація. Якщо закрити сайт, результат буде застосовано під час наступного відкриття.': {
      en:'Submissions are automatically reviewed within 90 seconds. Products related to technology and workspaces are published automatically; unsuitable submissions are removed. Only the name and description are checked, not the photo. This is local filtering, not full server moderation. If you close the site, the result will be applied the next time you open it.',
      pl:'Zgłoszenia są automatycznie sprawdzane w ciągu 90 sekund. Produkty związane z technologią i miejscem pracy są publikowane automatycznie, a nieodpowiednie zgłoszenia usuwane. Sprawdzane są tylko nazwa i opis, nie zdjęcie. To lokalne filtrowanie, a nie pełna moderacja serwerowa. Po zamknięciu strony wynik zostanie zastosowany przy następnym otwarciu.'
    },
    'Назва товару': { en:'Product name', pl:'Nazwa produktu' },
    'Ціна, ₴': { en:'Price, ₴', pl:'Cena, ₴' },
    'Опис': { en:'Description', pl:'Opis' },
    'Фото товару (необов’язково, до 5 МБ)': { en:'Product photo (optional, up to 5 MB)', pl:'Zdjęcie produktu (opcjonalne, do 5 MB)' },
    'Зберегти товар': { en:'Save product', pl:'Zapisz produkt' },
    'Нічого не знайдено. Спробуйте інший запит.': { en:'No results found. Try another search.', pl:'Nic nie znaleziono. Spróbuj wyszukać inaczej.' },
    'Акційні пропозиції': { en:'Special offers', pl:'Oferty specjalne' },
    'Знижки діють на обрані товари та послуги.': { en:'Discounts apply to selected products and services.', pl:'Zniżki obejmują wybrane produkty i usługi.' },
    'Акція до кінця дня': { en:'Offer ends today', pl:'Promocja kończy się dziś' },
    'В кошик': { en:'Add to cart', pl:'Dodaj do koszyka' },
    'Калібрування монитора колориметром': { en:'Monitor calibration with a colorimeter', pl:'Kalibracja monitora kolorymetrem' },
    'Точний профіль sRGB або Display P3.': { en:'Accurate sRGB or Display P3 profile.', pl:'Dokładny profil sRGB lub Display P3.' },
    'Бездротова 75%, алюмієвий корпус, гарячі заміна': { en:'Wireless 75% layout, aluminum body, hot-swappable switches', pl:'Układ bezprzewodowy 75%, aluminiowa obudowa i wymienne przełączniki' },
    'світча': { en:'switches', pl:'przełączniki' },
    'Асиметріяна світло для вуздука, 2700–4000К': { en:'Asymmetric task lighting, 2700–4000 K', pl:'Asymetryczne światło do pracy, 2700–4000 K' },
    'сенсорний димер': { en:'Touch dimmer', pl:'Dotykowy ściemniacz' },
    'Точне налаштування профіля sRGB таDisplay P3': { en:'Precise sRGB and Display P3 profile calibration', pl:'Precyzyjna kalibracja profilu sRGB i Display P3' },
    'Тривалість ~60 хв': { en:'About 60 min', pl:'Około 60 min' },
    'Тривалість ~2 год': { en:'About 2 hours', pl:'Około 2 godz.' },
    'Тривалість ~45 хв': { en:'About 45 min', pl:'Około 45 min' },
    'Київ': { en:'Kyiv', pl:'Kijów' },
    '8 портів, зарядка 98 Bt, підтримка дояx 4K-дисплеїв': { en:'8 ports, 98 W charging, supports up to two 4K displays', pl:'8 portów, ładowanie 98 W, obsługa do dwóch ekranów 4K' },
    'Монтаж та кабель-менеджмент столу': { en:'Desk installation and cable management', pl:'Montaż i organizacja kabli na biurku' },
    'Кріплення монитора, прихована прокладка кабелів та': { en:'Monitor mounting and concealed cable routing with', pl:'Montaż monitora i ukryte prowadzenie kabli oraz' },
    'тестування.': { en:'testing.', pl:'testowaniem.' },
    'Модульний органайзер Felt Tray': { en:'Felt Tray modular organizer', pl:'Modułowy organizer Felt Tray' },
    'Діагностика робочого місця': { en:'Workspace diagnostics', pl:'Diagnostyka miejsca pracy' },
    'Перевірка кабелів, моніторів, освітлення та ергономіки': { en:'Check of cables, monitors, lighting, and ergonomics', pl:'Kontrola kabli, monitorów, oświetlenia i ergonomii' },
    'Ергономічне налаштування стоячого столу': { en:'Standing desk ergonomic setup', pl:'Ergonomiczna konfiguracja biurka z regulacją wysokości' },
    'Підібрані висоти для монітора, ключів та робочих зон': { en:'Suitable heights for the monitor, keyboard, and workspace', pl:'Dopasowana wysokość monitora, klawiatury i stanowiska' },
    'Підйомник і кріплення': { en:'Lift and mounts', pl:'Podnośnik i mocowania' },
    'Розплутування кабелів, підписування та сервісна перевірка': { en:'Cable untangling, labeling, and service check', pl:'Porządkowanie i oznaczanie kabli oraz kontrola serwisowa' },
    'Без демонтажу техніки': { en:'No equipment disassembly', pl:'Bez demontażu sprzętu' },
    'Вовняна поверхня, захист столу й акуратна обробка країв': { en:'Wool surface, desk protection, and neatly finished edges', pl:'Wełniana powierzchnia, ochrona biurka i starannie wykończone krawędzie' },
    'Відкритий звук, комфортна амбушури і низька затримка': { en:'Open sound, comfortable ear cushions, and low latency', pl:'Otwarty dźwięk, wygodne nauszniki i niskie opóźnienie' },
    'HDMI, Ethernet, SD-картки, USB-A і живлення 100 Вт': { en:'HDMI, Ethernet, SD cards, USB-A, and 100 W power', pl:'HDMI, Ethernet, karty SD, USB-A i zasilanie 100 W' },
    'Повна інформація': { en:'Full details', pl:'Pełne informacje' },
    'Продавець: Офіційний магазин KVANT': { en:'Seller: KVANT official store', pl:'Sprzedawca: oficjalny sklep KVANT' },
    'Київ · Перевірений продавець · Відповідає протягом 1 год': { en:'Kyiv · Verified seller · Replies within 1 hour', pl:'Kijów · Zweryfikowany sprzedawca · Odpowiada w ciągu godziny' },
    'Назва позиції': { en:'Item name', pl:'Nazwa produktu' },
    'Доставка': { en:'Delivery', pl:'Dostawa' },
    'Київ за 24 год · Україна поштою': { en:'Kyiv within 24 hours · Postal delivery across Ukraine', pl:'Kijów w ciągu 24 godzin · Dostawa pocztą na terenie Ukrainy' },
    'Гарантія': { en:'Warranty', pl:'Gwarancja' },
    'Офіційна гарантія 24 місяці': { en:'Official 24-month warranty', pl:'Oficjalna gwarancja 24 miesiące' },
    'Оплата': { en:'Payment', pl:'Płatność' },
    'Карткою або при отриманні': { en:'By card or on delivery', pl:'Kartą lub przy odbiorze' },
    'Додати в кошик': { en:'Add to cart', pl:'Dodaj do koszyka' },
    'Ліміт досягнуто': { en:'Limit reached', pl:'Osiągnięto limit' },
    'Замовити послугу': { en:'Book service', pl:'Zamów usługę' },
    'Максимум:': { en:'Maximum:', pl:'Maksymalnie:' },
    'Власний товар': { en:'Custom product', pl:'Własny produkt' },
    'Власний каталог': { en:'Your catalog', pl:'Twój katalog' },
    'Ціна за одиницю': { en:'Unit price', pl:'Cena za sztukę' },
    'Видалити': { en:'Delete', pl:'Usuń' }
  });
  Object.assign(completePhrases, {
    'Бездротова 75%, алюмієвий корпус, гарячі заміна': { en:'Wireless 75% layout, aluminum body, hot-swappable switches', pl:'Układ bezprzewodowy 75%, aluminiowa obudowa i wymienne przełączniki' },
    'світча': { en:'switches', pl:'przełączniki' },
    'Асиметріяна світло для вуздука, 2700–4000К': { en:'Asymmetric task lighting, 2700–4000 K', pl:'Asymetryczne światło do pracy, 2700–4000 K' },
    'сенсорний димер': { en:'Touch dimmer', pl:'Dotykowy ściemniacz' },
    'Точне налаштування профіля sRGB таDisplay P3': { en:'Precise sRGB and Display P3 profile calibration', pl:'Precyzyjna kalibracja profilu sRGB i Display P3' },
    'Точний профіль sRGB або Display P3.': { en:'Accurate sRGB or Display P3 profile.', pl:'Dokładny profil sRGB lub Display P3.' },
    'Асиметричне світло для робочого простору.': { en:'Asymmetric lighting for your workspace.', pl:'Asymetryczne oświetlenie miejsca pracy.' },
    'Продавець: Офіційний магазин KVANT': { en:'Seller: KVANT official store', pl:'Sprzedawca: oficjalny sklep KVANT' },
    'Київ · Перевірений продавець · Відповідає протягом 1 год': { en:'Kyiv · Verified seller · Replies within 1 hour', pl:'Kijów · Zweryfikowany sprzedawca · Odpowiada w ciągu godziny' },
    'Київ · Перевірений продавець · Відповідає протягом 1 години': { en:'Kyiv · Verified seller · Replies within 1 hour', pl:'Kijów · Zweryfikowany sprzedawca · Odpowiada w ciągu godziny' },
    'Доступний у каталозі': { en:'Available in the catalog', pl:'Dostępny w katalogu' },
    'Уточнюється з продавцем': { en:'Confirm with the seller', pl:'Do ustalenia ze sprzedawcą' },
    'Умови уточнюються': { en:'Terms to be confirmed', pl:'Warunki do ustalenia' },
    'Власник каталогу': { en:'Catalog owner', pl:'Właściciel katalogu' },
    'Офіційний KVANT': { en:'KVANT official store', pl:'Oficjalny sklep KVANT' },
    'Калібрування монитора колориметром': { en:'Monitor calibration with a colorimeter', pl:'Kalibracja monitora kolorymetrem' },
    'Компактна механічна клавіатура 75% з бездротовим підключенням, гарячою заміною перемикачів і алюмінієвим корпусом.': { en:'Compact 75% mechanical keyboard with wireless connectivity, hot-swappable switches, and an aluminum body.', pl:'Kompaktowa klawiatura mechaniczna 75% z łącznością bezprzewodową, wymiennymi przełącznikami i aluminiową obudową.' },
    'Архітектурна настільна лампа з асиметричним розсіюванням світла, сенсорним димером і температурою 2700–4000К.': { en:'Architectural desk lamp with asymmetric light, touch dimmer, and a 2700–4000 K color temperature.', pl:'Architektoniczna lampa biurkowa z asymetrycznym światłem, dotykowym ściemniaczem i temperaturą barwową 2700–4000 K.' },
    'Професійне налаштування кольору монітора колориметром із перевіркою яскравості, глибини кольору та сірого балансу.': { en:'Professional monitor color calibration with checks for brightness, color depth, and gray balance.', pl:'Profesjonalna kalibracja kolorów monitora kolorymetrem z kontrolą jasności, głębi kolorów i balansu szarości.' },
    'Універсальний Thunderbolt 4 док із вісьмома портами, живленням до 98 Вт і підтримкою кількох 4K-дисплеїв.': { en:'Versatile Thunderbolt 4 dock with eight ports, up to 98 W power, and support for multiple 4K displays.', pl:'Uniwersalna stacja dokująca Thunderbolt 4 z ośmioma portami, zasilaniem do 98 W i obsługą kilku ekranów 4K.' },
    'Професійне кріплення монітора, приховане прокладання кабелів і перевірка стійкого з’єднання всіх пристроїв.': { en:'Professional monitor mounting, concealed cable routing, and a check of all device connections.', pl:'Profesjonalny montaż monitora, ukryte prowadzenie kabli i kontrola połączeń wszystkich urządzeń.' },
    'Модульний органайзер із міцного фетрі для дрібної техніки, кабелів, ручок і робочих аксесуарів.': { en:'Modular organizer made from durable felt for small devices, cables, pens, and desk accessories.', pl:'Modułowy organizer z wytrzymałego filcu na drobne urządzenia, kable, długopisy i akcesoria biurkowe.' },
    'Комплексна перевірка кабелів, моніторів, освітлення, положення дисплея та ергономіки робочого місця.': { en:'A complete check of cables, monitors, lighting, display position, and workspace ergonomics.', pl:'Kompleksowa kontrola kabli, monitorów, oświetlenia, ustawienia ekranu i ergonomii stanowiska.' },
    'Індивідуальне налаштування висоти монітора, клавіатури та робочих зон стоячого або комбінованого столу.': { en:'Personalized monitor, keyboard, and workspace height setup for standing or convertible desks.', pl:'Indywidualne dopasowanie wysokości monitora, klawiatury i stanowiska do biurka stojącego lub regulowanego.' },
    'Аккуратне розплутування кабельної системи, підписування ліній і перевірка доступу до роз’ємів.': { en:'Careful cable untangling, line labeling, and a check of access to connectors.', pl:'Starannie uporządkowane i oznaczone kable oraz kontrola dostępu do złączy.' },
    'Ергономічна бездротова миша з точним датчиком, бічними кнопками та швидким перемиканням між пристроями.': { en:'Ergonomic wireless mouse with a precise sensor, side buttons, and quick device switching.', pl:'Ergonomiczna mysz bezprzewodowa z precyzyjnym sensorem, bocznymi przyciskami i szybkim przełączaniem urządzeń.' },
    '27-дюймовий професійний IPS-монітор із UHD зображенням, широкими кутами огляду та фабричною калібровкою.': { en:'Professional 27-inch IPS monitor with UHD resolution, wide viewing angles, and factory calibration.', pl:'Profesjonalny 27-calowy monitor IPS z obrazem UHD, szerokimi kątami widzenia i fabryczną kalibracją.' },
    'Офісне ергономічне крісло з сітчастою спинкою, регульованими підлокітниками і поясничною підтримкою.': { en:'Ergonomic office chair with a mesh back, adjustable armrests, and lumbar support.', pl:'Ergonomiczny fotel biurowy z siatkowym oparciem, regulowanymi podłokietnikami i podparciem lędźwi.' },
    'Вовняний настільний килимок із захистом стола, контрастною текстурою й акуратними підшитими краями.': { en:'Wool desk mat that protects the surface, with a textured finish and neatly stitched edges.', pl:'Wełniana mata na biurko, która chroni blat, z wyrazistą fakturą i starannie obszytymi brzegami.' },
    'Студійні навушники з відкритою конструкцією, природним звучанням і комфортним кріпленням для тривалих сесій.': { en:'Open-back studio headphones with natural sound and a comfortable fit for long sessions.', pl:'Otwarte słuchawki studyjne o naturalnym brzmieniu i wygodnej konstrukcji do długich sesji.' },
    'Компактний USB-C хаб із HDMI, Ethernet, картками пам’яті, USB-портами та живленням ноутбука до 100 Вт.': { en:'Compact USB-C hub with HDMI, Ethernet, memory card slots, USB ports, and up to 100 W laptop charging.', pl:'Kompaktowy hub USB-C z HDMI, Ethernetem, czytnikami kart pamięci, portami USB i ładowaniem laptopa do 100 W.' }
  });
  Object.assign(completePhrases, {
    'Перевірте назву, опис і ціну товару.': { en:'Check the product name, description, and price.', pl:'Sprawdź nazwę, opis i cenę produktu.' },
    'Зберігаю товар…': { en:'Saving product…', pl:'Zapisywanie produktu…' },
    'Заявку надіслано. Товар буде опубліковано після успішної перевірки.': { en:'Submission received. The product will be published after it passes review.', pl:'Zgłoszenie wysłano. Produkt zostanie opublikowany po pomyślnej weryfikacji.' },
    'Товар додано до каталогу.': { en:'Product added to the catalog.', pl:'Produkt dodano do katalogu.' },
    'Товар видалено з каталогу й кошика.': { en:'Product removed from the catalog and cart.', pl:'Produkt usunięto z katalogu i koszyka.' },
    'Власний товар': { en:'Custom product', pl:'Własny produkt' },
    'Власний каталог': { en:'Your catalog', pl:'Twój katalog' },
    'Ціна за одиницю': { en:'Unit price', pl:'Cena za sztukę' },
    'Не вдалося завантажити аватар профілю.': { en:'Could not load profile avatar.', pl:'Nie udało się wczytać awatara profilu.' },
    'Доставка': { en:'Delivery', pl:'Dostawa' },
    'Київ за 24 год · Україна поштою': { en:'Kyiv within 24 hours · Postal delivery across Ukraine', pl:'Kijów w ciągu 24 godzin · Dostawa pocztą na terenie Ukrainy' },
    'Офіційна гарантія 24 місяці': { en:'Official 24-month warranty', pl:'Oficjalna gwarancja 24 miesiące' },
    'Карткою або при отриманні': { en:'By card or on delivery', pl:'Kartą lub przy odbiorze' },
    'Власник каталогу': { en:'Catalog owner', pl:'Właściciel katalogu' },
    'Київ · Перевірений продавець · Відповідає протягом 1 години': { en:'Kyiv · Verified seller · Replies within 1 hour', pl:'Kijów · Zweryfikowany sprzedawca · Odpowiada w ciągu godziny' },
    'наявності': { en:'In stock', pl:'Dostępny' },
    'Гарантія 1 Рік': { en:'1-year warranty', pl:'Gwarancja 1 rok' },
    'Гарантія 12 міс': { en:'12-month warranty', pl:'Gwarancja 12 miesięcy' },
    'Стаблістьи': { en:'Stable performance', pl:'Stabilne działanie' },
    'Графіч': { en:'Graphite', pl:'Grafit' },
    'Ліміт': { en:'Limit', pl:'Limit' },
    'Розкладка': { en:'Layout', pl:'Układ' },
    'Підключення': { en:'Connectivity', pl:'Łączność' },
    'Матеріал': { en:'Material', pl:'Materiał' },
    'Підсвітка': { en:'Backlight', pl:'Podświetlenie' },
    'Акумулятор': { en:'Battery', pl:'Akumulator' },
    'Вага': { en:'Weight', pl:'Waga' },
    'Світло': { en:'Lighting', pl:'Światło' },
    'Керування': { en:'Controls', pl:'Sterowanie' },
    'Живлення': { en:'Power', pl:'Zasilanie' },
    'Монтаж': { en:'Mounting', pl:'Montaż' },
    'Порти': { en:'Ports', pl:'Porty' },
    'Кількість портів': { en:'Number of ports', pl:'Liczba portów' },
    'Дисплеї': { en:'Displays', pl:'Ekrany' },
    'Кабель': { en:'Cable', pl:'Kabel' },
    'Сумісність': { en:'Compatibility', pl:'Kompatybilność' },
    'Розмір': { en:'Size', pl:'Rozmiar' },
    'Колір': { en:'Color', pl:'Kolor' },
    'Догляд': { en:'Care', pl:'Pielęgnacja' },
    'Тривалість': { en:'Duration', pl:'Czas trwania' },
    'Перевірка': { en:'Check', pl:'Kontrola' },
    'Освітлення': { en:'Lighting', pl:'Oświetlenie' },
    'Ергономіка': { en:'Ergonomics', pl:'Ergonomia' },
    'Місце': { en:'Location', pl:'Miejsce' },
    'Результат': { en:'Result', pl:'Wynik' },
    'Клавіатура': { en:'Keyboard', pl:'Klawiatura' },
    'Кріплення': { en:'Mounts', pl:'Mocowania' },
    'Гарантія': { en:'Warranty', pl:'Gwarancja' }
  });
  Object.assign(completePhrases, {
    '▧  наявності': { en:'▧ In stock', pl:'▧ Dostępny' },
    '▧ наявності': { en:'▧ In stock', pl:'▧ Dostępny' }
  });
  Object.assign(completePhrases, {
    'Концентратор на сервіс · Київ і вся Україна': { en:'Equipment and service · Kyiv and all of Ukraine', pl:'Sprzęt i serwis · Kijów i cała Ukraina' },
    'Концентратор на сервіc · Київ і вся Україна': { en:'Equipment and service · Kyiv and all of Ukraine', pl:'Sprzęt i serwis · Kijów i cała Ukraina' },
    'Техніка та сервіс · Київ і вся Україна': { en:'Equipment and service · Kyiv and all of Ukraine', pl:'Sprzęt i serwis · Kijów i cała Ukraina' },
    'Середня оцінка': { en:'Average rating', pl:'Średnia ocena' },
    'Поєднайте фізичні товари та послуги майстра в одному кошику.': { en:'Combine products and technician services in one cart.', pl:'Połącz produkty i usługi serwisanta w jednym koszyku.' },
    'Клавіатура Keychron K2 Pro': { en:'Keychron K2 Pro keyboard', pl:'Klawiatura Keychron K2 Pro' },
    'Бездротова 75%, алюмінієвий корпус': { en:'Wireless 75% layout, aluminum body', pl:'Układ bezprzewodowy 75%, aluminiowa obudowa' },
    'Моніторна світлопланка': { en:'Monitor light bar', pl:'Lampka na monitor' },
    'Асиметрична світло без відблисків': { en:'Asymmetric glare-free lighting', pl:'Asymetryczne światło bez odblasków' },
    'Асиметричне світло без відблисків': { en:'Asymmetric glare-free lighting', pl:'Asymetryczne światło bez odblasków' },
    'Точний sRGB та профіль P3 з віздом майстра': { en:'Accurate sRGB and P3 profiles with an on-site technician', pl:'Dokładne profile sRGB i P3 z wizytą serwisanta' },
    'Точні профілі sRGB і P3 з виїздом майстра': { en:'Accurate sRGB and P3 profiles with an on-site technician', pl:'Dokładne profile sRGB i P3 z wizytą serwisanta' },
    'Кабель-менеджмент столу': { en:'Desk cable management', pl:'Organizacja kabli na biurku' },
    'Прихована прокладка кабелів та монтаж': { en:'Concealed cable routing and installation', pl:'Ukryte prowadzenie kabli i montaż' },
    'Лампа на монітор': { en:'Monitor light bar', pl:'Lampka na monitor' },
    '«Замовив Keychron K2 разом з організацією кабелів. Майстер усе акуратно налаштував, і вже наступного дня робоче місце було готове»': { en:'“I ordered a Keychron K2 with cable management. The technician set everything up neatly, and my workspace was ready the next day.”', pl:'„Zamówiłem Keychron K2 z organizacją kabli. Serwisant starannie wszystko skonfigurował, a następnego dnia miejsce pracy było gotowe.”' },
    '«Калібрування монітора колориметром допомогло точно передавати кольори під час друку. Дуже зручно, що все можна замовити в одному кошику»': { en:'“Colorimeter monitor calibration made print colors accurate. It is so convenient to order everything in one cart.”', pl:'„Kalibracja monitora kolorymetrem zapewniła wierne kolory w druku. Bardzo wygodnie zamówić wszystko w jednym koszyku.”' },
    'Фільтр каталогу': { en:'Catalog filter', pl:'Filtr katalogu' },
    'Офіційна гарантія': { en:'Official warranty', pl:'Oficjalna gwarancja' },
    'Виїзд майстра в Києві': { en:'Technician visit in Kyiv', pl:'Wizyta serwisanta w Kijowie' },
    'Точний час узгодимо під час оформлення замовлення.': { en:'We will confirm the exact time when you place your order.', pl:'Dokładny termin ustalimy podczas składania zamówienia.' },
    'Так, калібрування монітора та кабель-менеджмент можна замовити окремо — майстер приїде за узгодженою адресою.': { en:'Yes. Monitor calibration and cable management can be ordered separately. The technician will visit the agreed address.', pl:'Tak. Kalibrację monitora i organizację kabli można zamówić osobno. Serwisant przyjedzie pod uzgodniony adres.' },
    'Калібрування монітора колориметром зрятувало передачу кольорів для друку. Дуже зручно, що все можна замовити в одному кошику': { en:'“Colorimeter monitor calibration made print colors accurate. It is so convenient to order everything in one cart.”', pl:'„Kalibracja monitora kolorymetrem zapewniła wierne kolory w druku. Bardzo wygodnie zamówić wszystko w jednym koszyku.”' },
    'Знайдіть усе для робочого простору та замовте зручний сервіс.': { en:'Find everything for your workspace and book a convenient service.', pl:'Znajdź wszystko do swojego miejsca pracy i zamów wygodną usługę.' },
    'Техніка та сервіс для робочого простору': { en:'Equipment and service for your workspace', pl:'Sprzęt i serwis do miejsca pracy' },
    'Довідка та конфіденційність': { en:'Help and privacy', pl:'Pomoc i prywatność' },
    'Послуги майстра': { en:'Technician services', pl:'Usługi serwisanta' },
    'Доставка й гарантія': { en:'Delivery and warranty', pl:'Dostawa i gwarancja' },
    'Товар додано до каталогу.': { en:'Product added to the catalog.', pl:'Produkt dodano do katalogu.' },
    'Товар видалено з каталогу й кошика.': { en:'Product removed from the catalog and cart.', pl:'Produkt usunięto z katalogu i koszyka.' },
    'Додано': { en:'Added', pl:'Dodano' },
    'Кабінет': { en:'Account', pl:'Konto' },
    'Увійдіть, щоб додати товар або послугу до кошика': { en:'Sign in to add a product or service to your cart', pl:'Zaloguj się, aby dodać produkt lub usługę do koszyka' },
    'Увійдіть, щоб додавати товари та послуги до кошика.': { en:'Sign in to add products and services to your cart.', pl:'Zaloguj się, aby dodawać produkty i usługi do koszyka.' },
    'Увійдіть, щоб записатися на виїзд майстра.': { en:'Sign in to book a technician visit.', pl:'Zaloguj się, aby umówić wizytę serwisanta.' },
    'Увійдіть, щоб переглянути кошик і оформити замовлення.': { en:'Sign in to view your cart and place an order.', pl:'Zaloguj się, aby zobaczyć koszyk i złożyć zamówienie.' }
  });
  Object.assign(completePhrases, {
    'Закрити повідомлення': { en:'Dismiss message', pl:'Zamknij komunikat', de:'Nachricht schließen', es:'Cerrar mensaje', fr:'Fermer le message', it:'Chiudi il messaggio', pt:'Fechar mensagem', ru:'Закрыть сообщение', zh:'关闭消息', ja:'メッセージを閉じる', ko:'메시지 닫기', ar:'إغلاق الرسالة', tr:'Mesajı kapat', nl:'Bericht sluiten', ro:'Închide mesajul', hi:'संदेश बंद करें', id:'Tutup pesan' },
    'Як ми облаштовуємо ваш простір': { en:'How we set up your workspace', pl:'Jak urządzamy Twoje miejsce pracy', de:'So richten wir Ihren Arbeitsplatz ein', es:'Cómo preparamos tu espacio de trabajo', fr:'Comment nous aménageons votre espace de travail', it:'Come allestiamo il tuo spazio di lavoro', pt:'Como organizamos o seu espaço de trabalho', ru:'Как мы обустраиваем ваше рабочее место', zh:'我们如何布置您的工作空间', ja:'ワークスペースの整え方', ko:'작업 공간을 구성하는 방법', ar:'كيف نجهز مساحة عملك', tr:'Çalışma alanınızı nasıl düzenliyoruz', nl:'Zo richten we je werkplek in', ro:'Cum amenajăm spațiul tău de lucru', hi:'हम आपका कार्यक्षेत्र कैसे तैयार करते हैं', id:'Cara kami menata ruang kerja Anda' },
    'Відгуки клієнтів': { en:'Customer reviews', pl:'Opinie klientów', de:'Kundenbewertungen', es:'Opiniones de clientes', fr:'Avis des clients', it:'Recensioni dei clienti', pt:'Avaliações de clientes', ru:'Отзывы клиентов', zh:'客户评价', ja:'お客様のレビュー', ko:'고객 후기', ar:'آراء العملاء', tr:'Müşteri yorumları', nl:'Klantbeoordelingen', ro:'Recenzii ale clienților', hi:'ग्राहक समीक्षाएँ', id:'Ulasan pelanggan' },
    'Готові комплекти з економією': { en:'Ready-made bundles and savings', pl:'Gotowe zestawy w niższej cenie', de:'Fertige Sets zum Vorteilspreis', es:'Paquetes listos con ahorro', fr:'Ensembles prêts à prix réduit', it:'Set pronti con risparmio', pt:'Conjuntos prontos com desconto', ru:'Готовые комплекты со скидкой', zh:'优惠组合套装', ja:'お得なセット', ko:'할인 세트', ar:'مجموعات جاهزة بأسعار أفضل', tr:'Tasarruflu hazır setler', nl:'Kant-en-klare sets met voordeel', ro:'Pachete gata pregătite la preț redus', hi:'बचत वाले तैयार सेट', id:'Paket siap dengan harga hemat' },
    'Оберіть техніку чи послугу': { en:'Choose equipment or a service', pl:'Wybierz sprzęt lub usługę', de:'Wählen Sie Technik oder Service', es:'Elige equipos o un servicio', fr:'Choisissez un équipement ou un service', it:'Scegli un dispositivo o un servizio', pt:'Escolha um equipamento ou serviço', ru:'Выберите технику или услугу', zh:'选择设备或服务', ja:'機器またはサービスを選択', ko:'장비 또는 서비스 선택', ar:'اختر جهازًا أو خدمة', tr:'Ekipman veya hizmet seçin', nl:'Kies apparatuur of een dienst', ro:'Alege echipamente sau un serviciu', hi:'उपकरण या सेवा चुनें', id:'Pilih perangkat atau layanan' },
    'Доставка та виїзд майстра': { en:'Delivery and technician visit', pl:'Dostawa i wizyta serwisanta', de:'Lieferung und Technikerbesuch', es:'Entrega y visita técnica', fr:'Livraison et visite du technicien', it:'Consegna e visita del tecnico', pt:'Entrega e visita técnica', ru:'Доставка и визит мастера', zh:'配送与技术人员上门服务', ja:'配送と技術スタッフの訪問', ko:'배송 및 기술자 방문', ar:'التوصيل وزيارة الفني', tr:'Teslimat ve teknisyen ziyareti', nl:'Bezorging en technicusbezoek', ro:'Livrare și vizita tehnicianului', hi:'डिलीवरी और तकनीशियन की विज़िट', id:'Pengiriman dan kunjungan teknisi' }
  });
  Object.assign(completePhrases, {
    'KVANT · Оформлення замовлення': { en:'KVANT · Checkout', pl:'KVANT · Zamówienie' },
    'Історія': { en:'Orders', pl:'Historia' },
    'Профіль / Підтримка': { en:'Profile / Help', pl:'Profil / Pomoc' },
    'Кошик та оформлення замовлення': { en:'Cart and checkout', pl:'Koszyk i zamówienie' },
    'Керуйте кількістю товарів і послуг, оберіть зручний час візиту та майстра доставки': { en:'Adjust item quantities and choose a convenient delivery or technician visit time.', pl:'Zmień liczbę produktów i usług oraz wybierz dogodny termin dostawy lub wizyty serwisanta.' },
    'Обрані позиції': { en:'Selected items', pl:'Wybrane pozycje' },
    'Очистити кошик': { en:'Clear cart', pl:'Wyczyść koszyk' },
    "Ім'я та прізвище": { en:'First and last name', pl:'Imię i nazwisko' },
    'Вебсайт компанії': { en:'Company website', pl:'Strona internetowa firmy' },
    'Доставка та час візиту майстра': { en:'Delivery and technician visit time', pl:'Dostawa i termin wizyty serwisanta' },
    'Відправимо або поштомат · Безкоштовно від 3 000 ₴': { en:'Delivery to a branch or parcel locker · Free from ₴3,000', pl:'Dostawa do punktu lub paczkomatu · Bezpłatnie od 3000 ₴' },
    "Кур'єр по Києву + майстер": { en:'Kyiv courier + technician', pl:'Kurier w Kijowie + serwisant' },
    'Доставка товарів та виконання послуг за один візит': { en:'Product delivery and services in one visit', pl:'Dostawa produktów i usługi podczas jednej wizyty' },
    'Місто, відділення або адреса': { en:'City, branch, or address', pl:'Miasto, punkt lub adres' },
    'Завтра, 11:00-14:00': { en:'Tomorrow, 11:00–14:00', pl:'Jutro, 11:00–14:00' },
    'Завтра, 15:00-17:00': { en:'Tomorrow, 15:00–17:00', pl:'Jutro, 15:00–17:00' },
    'Післязавтра, 10:00-18:00': { en:'The day after tomorrow, 10:00–18:00', pl:'Pojutrze, 10:00–18:00' },
    'Спосіб оплати': { en:'Payment method', pl:'Metoda płatności' },
    'Карткою онлайн (Visa / Apple Pay)': { en:'Pay online by card (Visa / Apple Pay)', pl:'Płatność online kartą (Visa / Apple Pay)' },
    'Оплата при отриманні': { en:'Cash on delivery', pl:'Płatność przy odbiorze' },
    'Разом': { en:'Total', pl:'Razem' },
    'Промокод (KVANT10)': { en:'Promo code (KVANT10)', pl:'Kod promocyjny (KVANT10)' },
    'Товари та послуги': { en:'Products and services', pl:'Produkty i usługi' },
    'Безкоштовно': { en:'Free', pl:'Bezpłatnie' },
    'До сплати': { en:'Amount due', pl:'Do zapłaty' },
    'Гарантія 24 міс. · Захищена оплата': { en:'24-month warranty · Secure payment', pl:'Gwarancja 24 miesiące · Bezpieczna płatność' },
    'Кошик порожній.': { en:'Your cart is empty.', pl:'Twój koszyk jest pusty.' },
    'Поверніться до магазину та додайте товари.': { en:'Return to the store and add some items.', pl:'Wróć do sklepu i dodaj produkty.' },
    'Зменшити кількість': { en:'Decrease quantity', pl:'Zmniejsz ilość' },
    'Збільшити кількість': { en:'Increase quantity', pl:'Zwiększ ilość' },
    'Демо-картка:': { en:'Demo card:', pl:'Karta demonstracyjna:' },
    'списання коштів недоступне': { en:'payments are disabled', pl:'płatności są niedostępne' },
    'Знижку 10% застосовано.': { en:'10% discount applied.', pl:'Zastosowano zniżkę 10%.' },
    'Промокод недійсний.': { en:'Invalid promo code.', pl:'Nieprawidłowy kod promocyjny.' },
    'Додайте хоча б одну позицію до кошика.': { en:'Add at least one item to your cart.', pl:'Dodaj co najmniej jedną pozycję do koszyka.' },
    'Не вдалося перевірити дані форми.': { en:'Could not validate the form.', pl:'Nie udało się zweryfikować formularza.' },
    'Будь ласка, перевірте дані перед оформленням.': { en:'Please check your details before checkout.', pl:'Sprawdź dane przed złożeniem zamówienia.' },
    'Повторне оформлення обробляється. Зачекайте кілька секунд.': { en:'A duplicate checkout is being processed. Please wait a few seconds.', pl:'Trwa obsługa ponownego złożenia zamówienia. Poczekaj kilka sekund.' },
    'Заповніть усі обов’язкові поля правильно.': { en:'Please complete all required fields correctly.', pl:'Poprawnie wypełnij wszystkie wymagane pola.' },
    'Оформлюємо замовлення': { en:'Placing your order', pl:'Składanie zamówienia' },
    'Перевіряємо дані та створюємо замовлення...': { en:'Checking your details and creating the order…', pl:'Sprawdzamy dane i tworzymy zamówienie…' },
    'Замовлення прийнято': { en:'Order accepted', pl:'Zamówienie przyjęte' },
    'Замовлення оформлено. Ми зв’яжемося з вами.': { en:'Your order has been placed. We will contact you.', pl:'Zamówienie zostało złożone. Skontaktujemy się z Tobą.' },
    'Не вдалося завантажити збережені дані профілю:': { en:'Could not load saved profile data:', pl:'Nie udało się wczytać zapisanych danych profilu:' }
  });
  Object.assign(completePhrases, {
    '1. Контактні дані': { en:'1. Contact details', pl:'1. Dane kontaktowe' },
    '2. Доставка та час візиту майстра': { en:'2. Delivery and technician visit time', pl:'2. Dostawa i termin wizyty serwisanta' },
    '3. Спосіб оплати': { en:'3. Payment method', pl:'3. Metoda płatności' },
    'Олена Коваленко': { en:'Olena Kovalenko', pl:'Olena Kowalenko' },
    'Київ, відділення НПМ або вул. Рейтарська, 19': { en:'Kyiv, Nova Poshta branch or 19 Reitarska Street', pl:'Kijów, punkt Nova Poshta lub ul. Rejtarska 19' },
    'На головну сторінку KVANT': { en:'KVANT home page', pl:'Strona główna KVANT' },
    'Профіль / Підтримка': { en:'Profile / Help', pl:'Profil / Pomoc' },
    'До магазину': { en:'Back to store', pl:'Wróć do sklepu' },
    'Історія': { en:'Orders', pl:'Historia' },
    'Демо-картка:': { en:'Demo card:', pl:'Karta demonstracyjna:' }
  });
  Object.assign(completePhrases, {
    'Кошик та оформлення замовлення': { en:'Cart and checkout', pl:'Koszyk i zamówienie', de:'Warenkorb und Kasse', es:'Carrito y pago', fr:'Panier et paiement', it:'Carrello e pagamento', pt:'Carrinho e pagamento', ru:'Корзина и оформление заказа', zh:'购物车与结账', ja:'カートと購入手続き', ko:'장바구니 및 결제', ar:'السلة وإتمام الشراء', tr:'Sepet ve ödeme', nl:'Winkelwagen en afrekenen', ro:'Coș și finalizarea comenzii', hi:'कार्ट और चेकआउट', id:'Keranjang dan checkout' },
    'Обрані позиції': { en:'Selected items', pl:'Wybrane pozycje', de:'Ausgewählte Artikel', es:'Artículos seleccionados', fr:'Articles sélectionnés', it:'Articoli selezionati', pt:'Artigos selecionados', ru:'Выбранные товары', zh:'已选商品', ja:'選択した商品', ko:'선택한 항목', ar:'العناصر المحددة', tr:'Seçilen ürünler', nl:'Geselecteerde artikelen', ro:'Articole selectate', hi:'चुने हुए आइटम', id:'Item pilihan' },
    'Очистити кошик': { en:'Clear cart', pl:'Wyczyść koszyk', de:'Warenkorb leeren', es:'Vaciar carrito', fr:'Vider le panier', it:'Svuota il carrello', pt:'Esvaziar carrinho', ru:'Очистить корзину', zh:'清空购物车', ja:'カートを空にする', ko:'장바구니 비우기', ar:'إفراغ السلة', tr:'Sepeti boşalt', nl:'Winkelwagen legen', ro:'Golește coșul', hi:'कार्ट खाली करें', id:'Kosongkan keranjang' },
    'Контактні дані': { en:'Contact details', pl:'Dane kontaktowe', de:'Kontaktdaten', es:'Datos de contacto', fr:'Coordonnées', it:'Dati di contatto', pt:'Dados de contacto', ru:'Контактные данные', zh:'联系信息', ja:'連絡先情報', ko:'연락처 정보', ar:'بيانات الاتصال', tr:'İletişim bilgileri', nl:'Contactgegevens', ro:'Date de contact', hi:'संपर्क विवरण', id:'Detail kontak' },
    'Доставка та час візиту майстра': { en:'Delivery and technician visit time', pl:'Dostawa i termin wizyty serwisanta', de:'Lieferung und Technikertermin', es:'Entrega y visita técnica', fr:'Livraison et visite du technicien', it:'Consegna e visita del tecnico', pt:'Entrega e visita técnica', ru:'Доставка и время визита мастера', zh:'配送与技术人员上门时间', ja:'配送と技術スタッフの訪問時間', ko:'배송 및 기술자 방문 시간', ar:'التوصيل وموعد زيارة الفني', tr:'Teslimat ve teknisyen ziyaret saati', nl:'Bezorging en technicusbezoek', ro:'Livrare și vizita tehnicianului', hi:'डिलीवरी और तकनीशियन विज़िट का समय', id:'Pengiriman dan waktu kunjungan teknisi' },
    'Спосіб оплати': { en:'Payment method', pl:'Metoda płatności', de:'Zahlungsmethode', es:'Método de pago', fr:'Mode de paiement', it:'Metodo di pagamento', pt:'Método de pagamento', ru:'Способ оплаты', zh:'付款方式', ja:'お支払い方法', ko:'결제 방법', ar:'طريقة الدفع', tr:'Ödeme yöntemi', nl:'Betaalmethode', ro:'Metodă de plată', hi:'भुगतान का तरीका', id:'Metode pembayaran' },
    'До сплати': { en:'Amount due', pl:'Do zapłaty', de:'Zu zahlen', es:'Total a pagar', fr:'Montant à payer', it:'Totale da pagare', pt:'Total a pagar', ru:'К оплате', zh:'应付金额', ja:'お支払い金額', ko:'결제 금액', ar:'المبلغ المستحق', tr:'Ödenecek tutar', nl:'Te betalen', ro:'De plată', hi:'देय राशि', id:'Jumlah yang harus dibayar' },
    'Кошик порожній.': { en:'Your cart is empty.', pl:'Twój koszyk jest pusty.', de:'Ihr Warenkorb ist leer.', es:'Tu carrito está vacío.', fr:'Votre panier est vide.', it:'Il carrello è vuoto.', pt:'O carrinho está vazio.', ru:'Корзина пуста.', zh:'购物车为空。', ja:'カートは空です。', ko:'장바구니가 비어 있습니다.', ar:'سلتك فارغة.', tr:'Sepetiniz boş.', nl:'Je winkelwagen is leeg.', ro:'Coșul este gol.', hi:'आपका कार्ट खाली है।', id:'Keranjang Anda kosong.' },
    'Поверніться до магазину та додайте товари.': { en:'Return to the store and add some items.', pl:'Wróć do sklepu i dodaj produkty.', de:'Gehen Sie zurück zum Shop und fügen Sie Artikel hinzu.', es:'Vuelve a la tienda y añade productos.', fr:'Retournez à la boutique et ajoutez des articles.', it:'Torna al negozio e aggiungi dei prodotti.', pt:'Volte à loja e adicione produtos.', ru:'Вернитесь в магазин и добавьте товары.', zh:'返回商店并添加商品。', ja:'ストアに戻って商品を追加してください。', ko:'스토어로 돌아가 상품을 추가하세요.', ar:'عُد إلى المتجر وأضف منتجات.', tr:'Mağazaya dönüp ürün ekleyin.', nl:'Ga terug naar de winkel en voeg artikelen toe.', ro:'Revino la magazin și adaugă produse.', hi:'स्टोर पर लौटें और आइटम जोड़ें।', id:'Kembali ke toko dan tambahkan produk.' },
    'Гарантія 24 міс. · Захищена оплата': { en:'24-month warranty · Secure payment', pl:'Gwarancja 24 miesiące · Bezpieczna płatność', de:'24 Monate Garantie · Sichere Zahlung', es:'Garantía de 24 meses · Pago seguro', fr:'Garantie de 24 mois · Paiement sécurisé', it:'Garanzia di 24 mesi · Pagamento sicuro', pt:'Garantia de 24 meses · Pagamento seguro', ru:'Гарантия 24 месяца · Безопасная оплата', zh:'24个月保修 · 安全支付', ja:'24か月保証 · 安全なお支払い', ko:'24개월 보증 · 안전한 결제', ar:'ضمان لمدة 24 شهرًا · دفع آمن', tr:'24 ay garanti · Güvenli ödeme', nl:'24 maanden garantie · Veilig betalen', ro:'Garanție de 24 de luni · Plată securizată', hi:'24 महीने की वारंटी · सुरक्षित भुगतान', id:'Garansi 24 bulan · Pembayaran aman' }
  });
  Object.assign(completePhrases, {
    'Товар': { en:'Product', pl:'Produkt', de:'Produkt', es:'Producto', fr:'Produit', it:'Prodotto', pt:'Produto', ru:'Товар', zh:'商品', ja:'商品', ko:'상품', ar:'منتج', tr:'Ürün', nl:'Product', ro:'Produs', hi:'उत्पाद', id:'Produk' },
    'Послуга': { en:'Service', pl:'Usługa', de:'Dienstleistung', es:'Servicio', fr:'Service', it:'Servizio', pt:'Serviço', ru:'Услуга', zh:'服务', ja:'サービス', ko:'서비스', ar:'خدمة', tr:'Hizmet', nl:'Dienst', ro:'Serviciu', hi:'सेवा', id:'Layanan' }
  });
  Object.assign(completePhrases, {
    "Р†Рј'СЏ С‚Р° РїСЂС–Р·РІРёС‰Рµ": { en:'Full name', pl:'Imię i nazwisko', de:'Vor- und Nachname', es:'Nombre y apellidos', fr:'Nom et prénom', it:'Nome e cognome', pt:'Nome completo', ru:'Имя и фамилия', zh:'姓名', ja:'氏名', ko:'성명', ar:'الاسم الكامل', tr:'Ad soyad', nl:'Voor- en achternaam', ro:'Nume și prenume', hi:'पूरा नाम', id:'Nama lengkap' },
    'РўРµР»РµС„РѕРЅ': { en:'Phone', pl:'Telefon', de:'Telefon', es:'Teléfono', fr:'Téléphone', it:'Telefono', pt:'Telefone', ru:'Телефон', zh:'电话', ja:'電話番号', ko:'전화번호', ar:'الهاتف', tr:'Telefon', nl:'Telefoon', ro:'Telefon', hi:'फ़ोन', id:'Telepon' },
    'РњС–СЃС‚Рѕ, РІС–РґРґС–Р»РµРЅРЅСЏ Р°Р±Рѕ Р°РґСЂРµСЃР°': { en:'City, branch, or address', pl:'Miasto, punkt lub adres', de:'Ort, Filiale oder Adresse', es:'Ciudad, sucursal o dirección', fr:'Ville, agence ou adresse', it:'Città, filiale o indirizzo', pt:'Cidade, filial ou endereço', ru:'Город, отделение или адрес', zh:'城市、网点或地址', ja:'市区町村、支店、住所', ko:'도시, 지점 또는 주소', ar:'المدينة أو الفرع أو العنوان', tr:'Şehir, şube veya adres', nl:'Plaats, filiaal of adres', ro:'Oraș, punct sau adresă', hi:'शहर, शाखा या पता', id:'Kota, cabang, atau alamat' },
    'Р—РЅРёР¶РєСѓ 10% Р·Р°СЃС‚РѕСЃРѕРІР°РЅРѕ.': { en:'10% discount applied.', pl:'Zastosowano rabat 10%.', de:'10 % Rabatt angewendet.', es:'Descuento del 10 % aplicado.', fr:'Remise de 10 % appliquée.', it:'Sconto del 10% applicato.', pt:'Desconto de 10% aplicado.', ru:'Скидка 10% применена.', zh:'已应用 10% 折扣。', ja:'10%割引を適用しました。', ko:'10% 할인이 적용되었습니다.', ar:'تم تطبيق خصم 10٪.', tr:'%10 indirim uygulandı.', nl:'10% korting toegepast.', ro:'Reducere de 10% aplicată.', hi:'10% की छूट लागू हुई।', id:'Diskon 10% diterapkan.' },
    'РџСЂРѕРјРѕРєРѕРґ РЅРµРґС–Р№СЃРЅРёР№.': { en:'Invalid promo code.', pl:'Nieprawidłowy kod promocyjny.', de:'Ungültiger Gutscheincode.', es:'Código promocional no válido.', fr:'Code promo invalide.', it:'Codice promozionale non valido.', pt:'Código promocional inválido.', ru:'Недействительный промокод.', zh:'优惠码无效。', ja:'プロモーションコードが無効です。', ko:'프로모션 코드가 유효하지 않습니다.', ar:'رمز ترويجي غير صالح.', tr:'Promosyon kodu geçersiz.', nl:'Ongeldige actiecode.', ro:'Cod promoțional invalid.', hi:'प्रोमो कोड अमान्य है।', id:'Kode promo tidak valid.' },
    'Р—Р°РїРѕРІРЅС–С‚СЊ СѓСЃС– РѕР±РѕРІвЂ™СЏР·РєРѕРІС– РїРѕР»СЏ РїСЂР°РІРёР»СЊРЅРѕ.': { en:'Please complete all required fields correctly.', pl:'Poprawnie wypełnij wszystkie wymagane pola.', de:'Bitte füllen Sie alle Pflichtfelder korrekt aus.', es:'Completa correctamente todos los campos obligatorios.', fr:'Veuillez remplir correctement tous les champs obligatoires.', it:'Compila correttamente tutti i campi obbligatori.', pt:'Preencha corretamente todos os campos obrigatórios.', ru:'Правильно заполните все обязательные поля.', zh:'请正确填写所有必填项。', ja:'必須項目をすべて正しく入力してください。', ko:'필수 항목을 모두 올바르게 입력해 주세요.', ar:'يرجى تعبئة جميع الحقول المطلوبة بشكل صحيح.', tr:'Lütfen tüm zorunlu alanları doğru doldurun.', nl:'Vul alle verplichte velden correct in.', ro:'Completați corect toate câmpurile obligatorii.', hi:'कृपया सभी आवश्यक फ़ील्ड सही ढंग से भरें।', id:'Isi semua kolom wajib dengan benar.' },
    'РћС„РѕСЂРјР»СЋС”РјРѕ Р·Р°РјРѕРІР»РµРЅРЅСЏ': { en:'Placing your order', pl:'Składamy zamówienie', de:'Bestellung wird aufgegeben', es:'Procesando el pedido', fr:'Commande en cours', it:'Ordine in elaborazione', pt:'A processar encomenda', ru:'Оформляем заказ', zh:'正在提交订单', ja:'注文を処理中', ko:'주문 처리 중', ar:'جارٍ تقديم الطلب', tr:'Sipariş oluşturuluyor', nl:'Bestelling plaatsen', ro:'Se plasează comanda', hi:'ऑर्डर दिया जा रहा है', id:'Memproses pesanan' },
    'РџРµСЂРµРІС–СЂСЏС”РјРѕ РґР°РЅС– С‚Р° СЃС‚РІРѕСЂСЋС”РјРѕ Р·Р°РјРѕРІР»РµРЅРЅСЏ...': { en:'Checking details and creating your order…', pl:'Sprawdzamy dane i składamy zamówienie…', de:'Daten werden geprüft und die Bestellung erstellt…', es:'Verificando los datos y creando el pedido…', fr:'Vérification des données et création de la commande…', it:'Verifica dei dati e creazione dell’ordine…', pt:'A verificar os dados e a criar a encomenda…', ru:'Проверяем данные и создаём заказ…', zh:'正在检查信息并创建订单…', ja:'情報を確認して注文を作成しています…', ko:'정보를 확인하고 주문을 생성하는 중…', ar:'جارٍ التحقق من البيانات وإنشاء الطلب…', tr:'Bilgiler kontrol ediliyor ve sipariş oluşturuluyor…', nl:'Gegevens controleren en bestelling aanmaken…', ro:'Se verifică datele și se creează comanda…', hi:'जानकारी जाँची जा रही है और ऑर्डर बनाया जा रहा है…', id:'Memeriksa data dan membuat pesanan…' }
  });

  Object.assign(completePhrases, {
    'Конструктор робочого місця': { en:'Workspace builder', pl:'Kreator stanowiska pracy', de:'Arbeitsplatz konfigurieren', es:'Configura tu espacio de trabajo', fr:'Configurer votre espace de travail', it:'Configura la postazione di lavoro', pt:'Configurar espaço de trabalho', ru:'Конструктор рабочего места', zh:'工作空间配置器', ja:'ワークスペースを作成', ko:'작업 공간 구성', ar:'منشئ مساحة العمل', tr:'Çalışma alanı oluşturucu', nl:'Werkplek samenstellen', ro:'Configurează spațiul de lucru', hi:'वर्कस्पेस बनाएँ', id:'Pembuat ruang kerja' },
    'Скомпонуйте техніку та сервіси, перевірте сумісність і додайте готовий сетап у кошик. На комплект із трьох товарів діє знижка 5%.': { en:'Put together devices and services, review your setup, and add it to the cart. Get 5% off when you choose three products.', pl:'Dobierz urządzenia i usługi, sprawdź zestaw i dodaj go do koszyka. Przy wyborze trzech produktów otrzymasz 5% rabatu.', de:'Stellen Sie Geräte und Services zusammen und legen Sie das Setup in den Warenkorb. Bei drei Produkten erhalten Sie 5 % Rabatt.', es:'Combina dispositivos y servicios y añade el conjunto al carrito. Obtén un 5 % de descuento al elegir tres productos.', fr:'Choisissez des appareils et services, puis ajoutez la configuration au panier. Bénéficiez de 5 % de remise pour trois produits.', it:'Combina dispositivi e servizi e aggiungi la configurazione al carrello. Scegli tre prodotti e ottieni il 5% di sconto.', pt:'Combine equipamentos e serviços e adicione o conjunto ao carrinho. Receba 5% de desconto ao escolher três produtos.', ru:'Подберите устройства и услуги и добавьте готовый комплект в корзину. При выборе трёх товаров действует скидка 5%.', zh:'组合设备和服务并将配置加入购物车。选择三件商品可享 5% 折扣。', ja:'機器とサービスを選んでカートに追加できます。商品を3点選ぶと5%割引になります。', ko:'기기와 서비스를 구성해 장바구니에 담으세요. 제품 3개를 선택하면 5% 할인됩니다.', ar:'اختر الأجهزة والخدمات وأضف التشكيلة إلى السلة. احصل على خصم 5٪ عند اختيار ثلاثة منتجات.', tr:'Cihaz ve hizmetleri bir araya getirip sepete ekleyin. Üç ürün seçtiğinizde %5 indirim kazanın.', nl:'Stel apparaten en services samen en voeg de set toe aan je winkelwagen. Kies drie producten voor 5% korting.', ro:'Combină dispozitive și servicii și adaugă configurația în coș. Primești o reducere de 5% la trei produse.', hi:'डिवाइस और सेवाएँ चुनकर सेटअप कार्ट में जोड़ें। तीन उत्पाद चुनने पर 5% छूट पाएँ।', id:'Gabungkan perangkat dan layanan lalu tambahkan ke keranjang. Dapatkan diskon 5% jika memilih tiga produk.' },
    'Розмір столу': { en:'Desk size', pl:'Rozmiar biurka', de:'Schreibtischgröße', es:'Tamaño del escritorio', fr:'Taille du bureau', it:'Dimensioni della scrivania', pt:'Tamanho da mesa', ru:'Размер стола', zh:'桌面尺寸', ja:'デスクのサイズ', ko:'책상 크기', ar:'حجم المكتب', tr:'Masa boyutu', nl:'Bureaugrootte', ro:'Dimensiunea biroului', hi:'डेस्क का आकार', id:'Ukuran meja' },
    'Оберіть обладнання': { en:'Choose equipment', pl:'Wybierz sprzęt', de:'Geräte auswählen', es:'Elige el equipo', fr:'Choisir les équipements', it:'Scegli le attrezzature', pt:'Escolha os equipamentos', ru:'Выберите оборудование', zh:'选择设备', ja:'機器を選択', ko:'장비 선택', ar:'اختر المعدات', tr:'Ekipman seçin', nl:'Kies apparatuur', ro:'Alege echipamentele', hi:'उपकरण चुनें', id:'Pilih perangkat' },
    'Специфікація сетапу': { en:'Setup details', pl:'Szczegóły zestawu', de:'Setup-Übersicht', es:'Detalles del conjunto', fr:'Détails de la configuration', it:'Dettagli della configurazione', pt:'Detalhes da configuração', ru:'Состав комплекта', zh:'配置清单', ja:'セットアップ内容', ko:'구성 세부 정보', ar:'تفاصيل التشكيلة', tr:'Kurulum ayrıntıları', nl:'Setdetails', ro:'Detalii configurație', hi:'सेटअप का विवरण', id:'Rincian setup' },
    'Знижка на комплект 5%': { en:'5% bundle discount', pl:'Rabat 5% na zestaw', de:'5 % Setrabatt', es:'5 % de descuento en el conjunto', fr:'Remise de 5 % sur le lot', it:'Sconto del 5% sul set', pt:'5% de desconto no conjunto', ru:'Скидка 5% на комплект', zh:'套装优惠 5%', ja:'セット割引 5%', ko:'세트 할인 5%', ar:'خصم 5٪ على المجموعة', tr:'Sette %5 indirim', nl:'5% bundelkorting', ro:'Reducere de 5% la set', hi:'सेट पर 5% छूट', id:'Diskon paket 5%' },
    'Оберіть хоча б один товар або сервіс.': { en:'Choose at least one product or service.', pl:'Wybierz co najmniej jeden produkt lub usługę.', de:'Wählen Sie mindestens ein Produkt oder einen Service.', es:'Elige al menos un producto o servicio.', fr:'Choisissez au moins un produit ou service.', it:'Scegli almeno un prodotto o servizio.', pt:'Escolha pelo menos um produto ou serviço.', ru:'Выберите хотя бы один товар или услугу.', zh:'请至少选择一件商品或一项服务。', ja:'商品またはサービスを1つ以上選択してください。', ko:'제품 또는 서비스를 하나 이상 선택하세요.', ar:'اختر منتجًا أو خدمة واحدة على الأقل.', tr:'En az bir ürün veya hizmet seçin.', nl:'Kies minstens één product of service.', ro:'Alege cel puțin un produs sau serviciu.', hi:'कम से कम एक उत्पाद या सेवा चुनें।', id:'Pilih setidaknya satu produk atau layanan.' },
    'Додати сетап у кошик': { en:'Add setup to cart', pl:'Dodaj zestaw do koszyka', de:'Setup in den Warenkorb', es:'Añadir conjunto al carrito', fr:'Ajouter au panier', it:'Aggiungi al carrello', pt:'Adicionar ao carrinho', ru:'Добавить комплект в корзину', zh:'将配置加入购物车', ja:'セットアップをカートに追加', ko:'구성을 장바구니에 추가', ar:'أضف التشكيلة إلى السلة', tr:'Kurulumu sepete ekle', nl:'Set toevoegen aan winkelwagen', ro:'Adaugă configurația în coș', hi:'सेटअप कार्ट में जोड़ें', id:'Tambahkan setup ke keranjang' },
    'Готовий сетап додано до кошика.': { en:'Setup added to your cart.', pl:'Zestaw dodano do koszyka.', de:'Setup wurde in den Warenkorb gelegt.', es:'El conjunto se añadió al carrito.', fr:'Configuration ajoutée au panier.', it:'Configurazione aggiunta al carrello.', pt:'Configuração adicionada ao carrinho.', ru:'Комплект добавлен в корзину.', zh:'配置已加入购物车。', ja:'セットアップをカートに追加しました。', ko:'구성을 장바구니에 추가했습니다.', ar:'تمت إضافة التشكيلة إلى السلة.', tr:'Kurulum sepete eklendi.', nl:'Set toegevoegd aan je winkelwagen.', ro:'Configurația a fost adăugată în coș.', hi:'सेटअप कार्ट में जोड़ दिया गया।', id:'Setup ditambahkan ke keranjang.' }
  });

  Object.assign(completePhrases, {
    'Зберіть свій робочий простір у конструкторі KVANT': { en:'Build your workspace with the KVANT configurator', pl:'Zbuduj swoje stanowisko w konfiguratorze KVANT', de:'Stellen Sie Ihren Arbeitsplatz im KVANT-Konfigurator zusammen', es:'Diseña tu espacio de trabajo con el configurador KVANT', fr:'Composez votre espace de travail avec le configurateur KVANT', it:'Crea la tua postazione con il configuratore KVANT', pt:'Monte o seu espaço de trabalho com o configurador KVANT', ru:'Соберите рабочее место в конструкторе KVANT', zh:'使用 KVANT 配置器打造您的工作空间', ja:'KVANT のコンフィギュレーターでワークスペースを作成', ko:'KVANT 구성 도구로 작업 공간을 만들어 보세요', ar:'صمّم مساحة عملك باستخدام أداة KVANT', tr:'KVANT yapılandırıcısıyla çalışma alanınızı oluşturun', nl:'Stel je werkplek samen met de KVANT-configurator', ro:'Configurează-ți spațiul de lucru cu KVANT', hi:'KVANT कॉन्फ़िगरेटर से अपना कार्यस्थल बनाएँ', id:'Rancang ruang kerja Anda dengan konfigurator KVANT' },
    'Оберіть розмір стільниці, перевірте сумісність портів і отримайте знижку 5% на весь комплект із монтажем.': { en:'Choose a desk size, check port compatibility, and get 5% off the full setup including installation.', pl:'Wybierz rozmiar blatu, sprawdź zgodność portów i uzyskaj 5% rabatu na cały zestaw z montażem.', de:'Wählen Sie eine Tischgröße, prüfen Sie die Anschlusskompatibilität und erhalten Sie 5 % Rabatt auf das komplette Setup inklusive Montage.', es:'Elige el tamaño del escritorio, comprueba la compatibilidad de puertos y obtén un 5 % de descuento en el conjunto con instalación.', fr:'Choisissez la taille du bureau, vérifiez la compatibilité des ports et profitez de 5 % de remise sur l’ensemble avec installation.', it:'Scegli le dimensioni della scrivania, verifica la compatibilità delle porte e ottieni il 5% di sconto sul set con installazione.', pt:'Escolha o tamanho da mesa, verifique a compatibilidade das portas e receba 5% de desconto no conjunto com instalação.', ru:'Выберите размер стола, проверьте совместимость портов и получите скидку 5% на весь комплект с установкой.', zh:'选择桌面尺寸，检查接口兼容性，整套设备含安装可享 5% 折扣。', ja:'デスクのサイズとポートの互換性を確認し、設置込みのセット全体が5%割引になります。', ko:'책상 크기와 포트 호환성을 확인하고 설치가 포함된 전체 구성에서 5% 할인받으세요.', ar:'اختر حجم المكتب وتحقق من توافق المنافذ واحصل على خصم 5٪ على المجموعة كاملة مع التركيب.', tr:'Masa boyutunu seçin, bağlantı noktası uyumluluğunu kontrol edin ve kurulum dâhil tüm sette %5 indirim kazanın.', nl:'Kies een bureaugrootte, controleer de poortcompatibiliteit en krijg 5% korting op de complete set inclusief montage.', ro:'Alege dimensiunea biroului, verifică porturile și primește 5% reducere la întregul set cu instalare.', hi:'डेस्क का आकार चुनें, पोर्ट संगतता जाँचें और इंस्टॉलेशन सहित पूरे सेट पर 5% छूट पाएँ।', id:'Pilih ukuran meja, periksa kompatibilitas port, dan dapatkan diskon 5% untuk seluruh set termasuk pemasangan.' },
    'Відкрити конструктор': { en:'Open configurator', pl:'Otwórz konfigurator', de:'Konfigurator öffnen', es:'Abrir configurador', fr:'Ouvrir le configurateur', it:'Apri configuratore', pt:'Abrir configurador', ru:'Открыть конструктор', zh:'打开配置器', ja:'コンフィギュレーターを開く', ko:'구성 도구 열기', ar:'افتح أداة التكوين', tr:'Yapılandırıcıyı aç', nl:'Configurator openen', ro:'Deschide configuratorul', hi:'कॉन्फ़िगरेटर खोलें', id:'Buka konfigurator' }
  });

  Object.assign(completePhrases, {
    'Паспорт калібрування': { en:'Calibration report', pl:'Raport kalibracji', de:'Kalibrierungsbericht', es:'Informe de calibración', fr:'Rapport d’étalonnage', it:'Rapporto di calibrazione', pt:'Relatório de calibração', ru:'Паспорт калибровки', zh:'校准报告', ja:'キャリブレーションレポート', ko:'보정 보고서', ar:'تقرير المعايرة', tr:'Kalibrasyon raporu', nl:'Kalibratierapport', ro:'Raport de calibrare', hi:'कैलिब्रेशन रिपोर्ट', id:'Laporan kalibrasi' },
    'Паспорт калібрування моніторів': { en:'Monitor calibration reports', pl:'Raporty kalibracji monitorów', de:'Monitor-Kalibrierungsberichte', es:'Informes de calibración de monitores', fr:'Rapports d’étalonnage des moniteurs', it:'Rapporti di calibrazione dei monitor', pt:'Relatórios de calibração de monitores', ru:'Паспорта калибровки мониторов', zh:'显示器校准报告', ja:'モニターキャリブレーションレポート', ko:'모니터 보정 보고서', ar:'تقارير معايرة الشاشات', tr:'Monitör kalibrasyon raporları', nl:'Monitor kalibratierapporten', ro:'Rapoarte de calibrare a monitoarelor', hi:'मॉनिटर कैलिब्रेशन रिपोर्ट', id:'Laporan kalibrasi monitor' }
  });

  const copy = {
    'До каталогу':['Back to catalog','Do katalogu'],
    'До магазину':['Back to store','Do sklepu'],
    'На головну сторінку KVANT':['KVANT home page','Strona główna KVANT'],
    'Налаштування':['Settings','Ustawienia'],
    'Налаштування профілю':['Profile settings','Ustawienia profilu'],
    'Історія замовлень':['Order history','Historia zamówień'],
    'Довідка та політика':['Help and policies','Pomoc i zasady'],
    'Довідка та конфіденційність':['Help and privacy','Pomoc i prywatność'],
    'Довідка та політика конфіденційності':['Help and privacy policy','Pomoc i polityka prywatności'],
    'KVANT - Головна':['KVANT - Home','KVANT - Strona główna'],
    'KVANT - Історія замовлень':['KVANT - Order history','KVANT - Historia zamówień'],
    'KVANT - Налаштування профілю':['KVANT - Profile settings','KVANT - Ustawienia profilu'],
    'KVANT - Оформлення замовлення':['KVANT - Checkout','KVANT - Realizacja zamówienia'],
    'KVANT · Запис на виїзд майстра':['KVANT · Technician booking','KVANT · Rezerwacja serwisanta'],
    'Довідка та сервіс (FAQ)':['Help and service (FAQ)','Pomoc i serwis (FAQ)'],
    'Політика конфіденційності':['Privacy policy','Polityka prywatności'],
    'Політика конфіденційності KVANT':['KVANT privacy policy','Polityka prywatności KVANT'],
    'Доставка, гарантія та повернення':['Delivery, warranty and returns','Dostawa, gwarancja i zwroty'],
    'Доставка й гарантія':['Delivery and warranty','Dostawa i gwarancja'],
    'Доставка 1–2 дні':['Delivery in 1–2 days','Dostawa w 1–2 dni'],
    'Повернення 14 днів':['14-day returns','Zwrot w ciągu 14 dni'],
    'Гарантія 24 міс':['24-month warranty','Gwarancja 24 miesiące'],
    'Гарантія 24 місяці':['24-month warranty','Gwarancja 24 miesiące'],
    'Офіційне обслуговування та заміна.':['Official service and replacement.','Oficjalny serwis i wymiana.'],
    'Швидке повернення коштів на картку.':['Fast refunds to your card.','Szybki zwrot środków na kartę.'],
    'Новою Поштою або кур’єром по Києву.':['By Nova Poshta or courier in Kyiv.','Nova Post lub kurierem w Kijowie.'],
    'Часті питання':['Frequently asked questions','Często zadawane pytania'],
    'Як підготувати робоче місце до візиту майстра?':['How should I prepare my workspace for a technician?','Jak przygotować miejsce pracy na wizytę serwisanta?'],
    'Для калібрування достатньо увімкнути монітор за 20 хвилин до приїзду інженера. Для монтажу та кабель-менеджменту забезпечте вільний доступ до робочої зони та розеток.':['For calibration, turn on the monitor 20 minutes before the technician arrives. For installation and cable management, make sure the workspace and outlets are accessible.','Do kalibracji włącz monitor 20 minut przed przyjazdem serwisanta. Przy montażu i organizacji kabli zapewnij dostęp do miejsca pracy i gniazdek.'],
    'Чи можна замовити послугу окремо від купівлі товарів?':['Can I order a service without buying a product?','Czy mogę zamówić usługę bez zakupu produktu?'],
    'Так. Виїзд майстра, монтаж і калібрування можна замовити окремо через сторінку запису.':['Yes. You can book a technician, installation or calibration separately on the booking page.','Tak. Wizytę serwisanta, montaż i kalibrację można zamówić osobno na stronie rezerwacji.'],
    'Як повернути або обміняти товар?':['How do I return or exchange a product?','Jak zwrócić lub wymienić produkt?'],
    'Зверніться до підтримки протягом 14 днів після отримання. Збережіть комплектність товару та документ про покупку.':['Contact support within 14 days of delivery. Keep the full product set and proof of purchase.','Skontaktuj się z pomocą w ciągu 14 dni od odbioru. Zachowaj komplet produktu i dowód zakupu.'],
    'Служба підтримки':['Customer support','Obsługa klienta'],
    'Допоможемо з вибором техніки, статусом посилки або перенесенням візиту майстра.':['We can help you choose equipment, check a parcel or reschedule a technician visit.','Pomożemy wybrać sprzęt, sprawdzić przesyłkę lub przełożyć wizytę serwisanta.'],
    'Підтримка зараз на зв’язку':['Support is online now','Obsługa jest teraz dostępna'],
    'Підтримка зараз не працює':['Support is currently offline','Obsługa jest teraz niedostępna'],
    'Уся інформація':['All information','Wszystkie informacje'],
    'Запис на виїзд майстра':['Book a technician visit','Umów wizytę serwisanta'],
    'Запис на виїзд майстра ↗':['Book a technician visit ↗','Umów wizytę serwisanta ↗'],
    'Оберіть сервісну послугу, дату, зручний часовий слот та адресу в Києві.':['Choose a service, date, time slot and address in Kyiv.','Wybierz usługę, datę, dogodną godzinę i adres w Kijowie.'],
    'Оберіть сервісну послугу':['Choose a service','Wybierz usługę'],
    'Дата, час та інженер':['Date, time and technician','Data, godzina i serwisant'],
    'Адреса та деталі простору':['Address and workspace details','Adres i szczegóły miejsca pracy'],
    'Дата візиту':['Visit date','Data wizyty'],
    'Часовий слот':['Time slot','Przedział godzinowy'],
    'Оберіть майстра':['Choose a technician','Wybierz serwisanta'],
    'Підтвердити візит':['Confirm visit','Potwierdź wizytę'],
    'Підтвердження входу':['Sign-in confirmation','Potwierdzenie logowania'],
    'Вхід':['Sign in','Logowanie'],
    'Вхід у KVANT':['Sign in to KVANT','Zaloguj się do KVANT'],
    'Реєстрація':['Create account','Rejestracja'],
    'Створити акаунт':['Create account','Utwórz konto'],
    'Увійти в акаунт':['Sign in','Zaloguj się'],
    'Підтвердити та увійти':['Confirm and sign in','Potwierdź i zaloguj się'],
    'Забули пароль?':['Forgot password?','Nie pamiętasz hasła?'],
    'Електронна пошта':['Email address','Adres e-mail'],
    'Електронна пошта або телефон':['Email or phone','E-mail lub telefon'],
    'Пароль':['Password','Hasło'],
    'Придумайте пароль':['Create a password','Utwórz hasło'],
    'Телефон':['Phone','Telefon'],
    'Ім’я та прізвище':['First and last name','Imię i nazwisko'],
    "Ім'я та прізвище":['First and last name','Imię i nazwisko'],
    'Реєструючись, ви погоджуєтеся з умовами сервісу KVANT.':['By creating an account, you agree to the KVANT service terms.','Rejestrując się, akceptujesz warunki usługi KVANT.'],
    'Каталог':['Catalog','Katalog'],
    'Увесь каталог':['Full catalog','Cały katalog'],
    'Усі товари →':['All products →','Wszystkie produkty →'],
    'Весь каталог →':['Full catalog →','Pełny katalog →'],
    'Хіти каталогу':['Popular picks','Popularne produkty'],
    'Товари':['Products','Produkty'],
    'Послуги':['Services','Usługi'],
    'Товари та послуги':['Products and services','Produkty i usługi'],
    'Техніка та сервіс в одному місці':['Equipment and service in one place','Sprzęt i serwis w jednym miejscu'],
    'Техніка та сервіс для робочого простору':['Equipment and service for your workspace','Sprzęt i serwis do miejsca pracy'],
    'Робочий стіл, де техніка та сервіс працюють як одне ціле':['A workspace where equipment and service work as one','Miejsce pracy, w którym sprzęt i serwis działają razem'],
    'Добірні девайси для щоденної роботи - клавіатури, лампи, док-станції - разом із виїздом майстра для монтажу, прихованого кабель-менеджменту та калібрування дисплеїв.':['Carefully selected keyboards, lamps and docking stations, with on-site installation, cable management and display calibration.','Wybrane klawiatury, lampy i stacje dokujące wraz z montażem, organizacją kabli i kalibracją monitorów.'],
    'Поєднуємо процес від вибору девайсу до фінальної перевірки на вашому столі.':['We handle everything from choosing a device to the final check at your desk.','Zajmujemy się wszystkim: od wyboru urządzenia po końcową kontrolę na biurku.'],
    'Привеземо замовлення або майстер змонтує й налаштує техніку на місці.':['We deliver your order, or a technician can install and configure it on site.','Dostarczymy zamówienie lub serwisant zamontuje i skonfiguruje sprzęt na miejscu.'],
    'Підберіть потрібні пристрої та послуги майстра в одному замовленні.':['Choose the equipment and technician services you need in one order.','Wybierz potrzebny sprzęt i usługi serwisanta w jednym zamówieniu.'],
    'Поєднайте техніку з виїздом майстра — дешевше, ніж замовляти окремо.':['Bundle equipment with a technician visit and save compared with ordering separately.','Połącz sprzęt z wizytą serwisanta i zapłać mniej niż przy osobnych zamówieniach.'],
    'Переходьте до оформлення замовлення або перегляньте повний каталог товарів і послуг.':['Proceed to checkout or browse the full catalog of products and services.','Przejdź do realizacji zamówienia lub zobacz pełny katalog produktów i usług.'],
    'Готові оновити робочий простір?':['Ready to upgrade your workspace?','Chcesz ulepszyć swoje miejsce pracy?'],
    'Короткі відповіді про замовлення, послуги та гарантію.':['Quick answers about orders, services and warranty.','Krótkie odpowiedzi o zamówieniach, usługach i gwarancji.'],
    'На що поширюється гарантія 24 місяці?':['What does the 24-month warranty cover?','Co obejmuje 24-miesięczna gwarancja?'],
    'Як швидко приїжджає майстер по Києву?':['How soon can a technician visit in Kyiv?','Jak szybko serwisant może przyjechać w Kijowie?'],
    'Зазвичай майстер приїжджає протягом 24 годин. Точний час узгодимо під час оформлення замовлення.':['A technician usually arrives within 24 hours. We will confirm the exact time when you place your order.','Serwisant zwykle przyjeżdża w ciągu 24 godzin. Dokładny termin ustalimy przy składaniu zamówienia.'],
    'Так, калібрування монітора та кабель-менеджмент можна замовити окремо — майстер приїде за узгодженою адресою.':['Yes. Monitor calibration and cable management can be ordered separately. The technician will visit the agreed address.','Tak. Kalibrację monitora i organizację kabli można zamówić osobno. Serwisant przyjedzie pod ustalony adres.'],
    'Офіційна гарантія на пристрої та виконані сервісні роботи.':['Official warranty for devices and completed service work.','Oficjalna gwarancja na urządzenia i wykonane usługi.'],
    'Клавіатура Keychron K2 Pro':['Keychron K2 Pro keyboard','Klawiatura Keychron K2 Pro'],
    'Калібрування монітора':['Monitor calibration','Kalibracja monitora'],
    'Кабель-менеджмент столу':['Desk cable management','Organizacja kabli na biurku'],
    'Лампа Lume Bar':['Lume Bar lamp','Lampa Lume Bar'],
    'Комплект «Точний колір»':['“Accurate color” bundle','Zestaw „Dokładny kolor”'],
    'Комплект «Фокус і світло»':['“Focus and light” bundle','Zestaw „Skupienie i światło”'],
    'Готове рішення «Чистий стіл»':['Ready-made “Clean desk” setup','Gotowy zestaw „Czyste biurko”'],
    'Механічна клавіатура + профільний кабель-менеджмент':['Mechanical keyboard + custom cable management','Klawiatura mechaniczna + dopasowana organizacja kabli'],
    'Хаб Thunderbolt 4 Studio Dock і налаштування монітора колориметром.':['Thunderbolt 4 Studio Dock hub and monitor calibration with a colorimeter.','Hub Thunderbolt 4 Studio Dock i kalibracja monitora kolorymetrem.'],
    'Точний sRGB та профіль P3 з віздом майстра':['Accurate sRGB and P3 profile with an on-site technician','Dokładny profil sRGB i P3 z wizytą serwisanta'],
    'Київ · Перевірена покупка':['Kyiv · Verified purchase','Kijów · Zweryfikowany zakup'],
    'Дмитро, продуктовий дизайнер':['Dmytro, product designer','Dmytro, projektant produktu'],
    'Ірина, артдиректорка':['Iryna, art director','Iryna, dyrektorka artystyczna'],
    'Економія 500 ₴':['Save ₴500','Oszczędzasz 500 ₴'],
    'Економія 550 ₴':['Save ₴550','Oszczędzasz 550 ₴'],
    'Акційні пропозиції':['Special offers','Oferty specjalne'],
    'Обрати товари та послуги':['Choose products and services','Wybierz produkty i usługi'],
    'Нічого не знайдено. Спробуйте інший запит.':['Nothing found. Try another search.','Nic nie znaleziono. Spróbuj innego wyszukiwania.'],
    'Найчастіше обирають для робочого простору.':['A popular choice for workspaces.','Częsty wybór do miejsca pracy.'],
    'Хіт':['Popular','Hit'],
    'Відгуки':['Reviews','Opinie'],
    'Відгуки клієнтів':['Customer reviews','Opinie klientów'],
    'Як це працює':['How it works','Jak to działa'],
    'Як ми облаштовуємо ваш простір':['How we set up your workspace','Jak urządzamy Twoje miejsce pracy'],
    'Профіль та адреса':['Profile and address','Profil i adres'],
    'Профіль та адреса замовлення':['Profile and delivery address','Profil i adres dostawy'],
    'Аватар і вигляд':['Avatar and appearance','Awatar i wygląd'],
    'Керування акаунтом':['Account management','Zarządzanie kontem'],
    'Оплата та доставка':['Payment and delivery','Płatność i dostawa'],
    'Сповіщення':['Notifications','Powiadomienia'],
    'Мова':['Language','Język'],
    'Мова інтерфейсу':['Interface language','Język interfejsu'],
    'Оберіть мову, якою ви хочете користуватися на сайті KVANT.':['Choose the language you want to use on the KVANT website.','Wybierz język, którego chcesz używać na stronie KVANT.'],
    'Українська':['Ukrainian','Ukraiński'],
    'English':['English','Angielski'],
    'Polski':['Polish','Polski'],
    'Зберегти профіль':['Save profile','Zapisz profil'],
    'Зберегти товар':['Save product','Zapisz produkt'],
    'Фото':['Photo','Zdjęcie'],
    'Фото зберігається лише в цьому браузері. Зміни застосовуються автоматично.':['The photo is stored only in this browser. Changes apply automatically.','Zdjęcie jest przechowywane tylko w tej przeglądarce. Zmiany są stosowane automatycznie.'],
    'Налаштування аватара':['Avatar settings','Ustawienia awatara'],
    'Тип відображення':['Display type','Typ wyświetlania'],
    'Монограма':['Monogram','Monogram'],
    'Символ':['Symbol','Symbol'],
    'Колір фону':['Background color','Kolor tła'],
    'Літери (до 2 символів)':['Letters (up to 2 characters)','Litery (do 2 znaków)'],
    'Статус доставки товарів':['Product delivery updates','Status dostawy produktów'],
    'Нагадування про візит майстра':['Technician visit reminders','Przypomnienia o wizycie serwisanta'],
    'Новини та акції':['News and offers','Nowości i promocje'],
    'Дозволити маркетингові повідомлення.':['Allow marketing messages.','Zezwól na wiadomości marketingowe.'],
    'Налаштування зберігаються у профілі. Надсилання повідомлень буде доступне після підключення сервісу сповіщень.':['Preferences are saved to your profile. Sending messages will be available after a notification service is connected.','Ustawienia są zapisywane w profilu. Wysyłanie wiadomości będzie dostępne po podłączeniu usługi powiadomień.'],
    'Доставка за замовчуванням':['Default delivery','Domyślna dostawa'],
    'Оплата за замовчуванням':['Default payment','Domyślna płatność'],
    'Основна картка':['Primary card','Karta główna'],
    'Робоча картка':['Work card','Karta firmowa'],
    'Оплата та безпека':['Payment and security','Płatność i bezpieczeństwo'],
    'Офіційна гарантія':['Official warranty','Oficjalna gwarancja'],
    'Гарантія поширюється на техніку та виконані сервісні роботи. Умови й винятки зазначаються в замовленні.':['The warranty covers equipment and completed service work. Terms and exceptions are listed with the order.','Gwarancja obejmuje sprzęt i wykonane usługi. Warunki i wyjątki są podane w zamówieniu.'],
    'Кошик':['Cart','Koszyk'],
    'Кошик порожній.':['Your cart is empty.','Koszyk jest pusty.'],
    'Очистити кошик':['Clear cart','Wyczyść koszyk'],
    'Перейти до оформлення':['Proceed to checkout','Przejdź do kasy'],
    'Поверніться до магазину та додайте товари.':['Return to the store and add products.','Wróć do sklepu i dodaj produkty.'],
    'До сплати':['Total due','Do zapłaty'],
    'Разом':['Total','Razem'],
    'Оплата при отриманні':['Pay on delivery','Płatność przy odbiorze'],
    'Карткою онлайн':['Pay by card online','Kartą online'],
    'Карткою або при отриманні':['By card or on delivery','Kartą lub przy odbiorze'],
    'Промокод (KVANT10)':['Promo code (KVANT10)','Kod promocyjny (KVANT10)'],
    'Оформити — 0 ₴':['Checkout — ₴0','Zamów — 0 ₴'],
    'Історія замовлень і сервісних візитів':['Order and service visit history','Historia zamówień i wizyt serwisowych'],
    'Керуйте замовленнями товарів та візитами майстра.':['Manage product orders and technician visits.','Zarządzaj zamówieniami i wizytami serwisanta.'],
    'Немає запланованих візитів':['No scheduled visits','Brak zaplanowanych wizyt'],
    'За вибраним фільтром замовлень не знайдено.':['No orders match this filter.','Brak zamówień dla tego filtra.'],
    'Усі':['All','Wszystkie'],
    'За назвою А–Я':['Name A–Z','Nazwa A–Z'],
    'Спочатку дешевші':['Price: low to high','Cena: rosnąco'],
    'Спочатку дорожчі':['Price: high to low','Cena: malejąco'],
    'Місто':['City','Miasto'],
    'Місто, відділення або адреса':['City, branch or address','Miasto, punkt lub adres'],
    'Адреса виїзду в Києві':['Service address in Kyiv','Adres wizyty w Kijowie'],
    'Примітка для майстра':['Note for the technician','Uwagi dla serwisanta'],
    'Заплануйте виїзд майстра':['Schedule a technician visit','Umów wizytę serwisanta'],
    'Тривалість':['Duration','Czas trwania'],
    '1. Контактні дані':['1. Contact details','1. Dane kontaktowe'],
    '1. Оберіть сервісну послугу':['1. Choose a service','1. Wybierz usługę'],
    '2. Дата, час та інженер':['2. Date, time and technician','2. Data, godzina i serwisant'],
    '2. Доставка та час візиту майстра':['2. Delivery and technician visit time','2. Dostawa i termin wizyty serwisanta'],
    '3. Адреса та деталі простору':['3. Address and workspace details','3. Adres i szczegóły miejsca pracy'],
    '3. Спосіб оплати':['3. Payment method','3. Metoda płatności'],
    'Адреса виїзду в Києві':['Service address in Kyiv','Adres wizyty w Kijowie'],
    'Введіть 6-значний код із застосунку-аутентифікатора, підключеного до KVANT.':['Enter the 6-digit code from the authenticator app connected to KVANT.','Wpisz 6-cyfrowy kod z aplikacji uwierzytelniającej połączonej z KVANT.'],
    'Відстежуйте доставку товарів, керуйте зв’язаними візитами майстра та повторюйте попередні замовлення.':['Track deliveries, manage technician visits and reorder past purchases.','Śledź dostawy, zarządzaj wizytami serwisanta i ponawiaj wcześniejsze zamówienia.'],
    'Всього витрачено':['Total spent','Łącznie wydano'],
    'Активних замовлень':['Active orders','Aktywne zamówienia'],
    'Доставка товарів та виконання послуг за один візит':['Product delivery and services in one visit','Dostawa produktów i usługi podczas jednej wizyty'],
    'Запис зберігається лише в цьому браузері — сайт не надсилає заявку майстру й не списує оплату.':['The booking is saved only in this browser. The site does not send a request to a technician or charge you.','Rezerwacja jest zapisana tylko w tej przeglądarce. Strona nie wysyła zgłoszenia do serwisanta ani nie pobiera opłaty.'],
    'Керуйте кількістю товарів і послуг, оберіть зручний час візиту та майстра доставки':['Manage product and service quantities, choose a visit time and delivery option','Zarządzaj liczbą produktów i usług, wybierz dogodny termin wizyty i sposób dostawy'],
    'Кошик та оформлення замовлення':['Cart and checkout','Koszyk i realizacja zamówienia'],
    'Код підтвердження':['Confirmation code','Kod potwierdzający'],
    'Обрані позиції':['Selected items','Wybrane pozycje'],
    'Оформити — 0 ₴':['Checkout — ₴0','Zamów — 0 ₴'],
    'Післязавтра, 10:00-18:00':['Day after tomorrow, 10:00–18:00','Pojutrze, 10:00–18:00'],
    'Завтра, 11:00-14:00':['Tomorrow, 11:00–14:00','Jutro, 11:00–14:00'],
    'Завтра, 15:00-17:00':['Tomorrow, 15:00–17:00','Jutro, 15:00–17:00'],
    'Вебсайт компанії':['Company website','Strona internetowa firmy'],
    'Кур’єр по Києву + майстер':['Kyiv courier + technician','Kurier w Kijowie + serwisant'],
    'Послуги та візити':['Services and visits','Usługi i wizyty'],
    'Історія візитів':['Visit history','Historia wizyt'],
    'Усього виконано':['Completed in total','Łącznie wykonano'],
    'Перевірка…':['Checking…','Sprawdzanie…'],
    'Повернутися до пароля':['Back to password','Wróć do hasła'],
    '◎ &nbsp; Продовжити через Google':['◎ &nbsp; Continue with Google','◎ &nbsp; Kontynuuj przez Google'],
    'Безкоштовно':['Free','Bezpłatnie'],
    'Київ':['Kyiv','Kijów'],
    'Україна':['Ukraine','Ukraina'],
    'Дякуємо за замовлення!':['Thank you for your order!','Dziękujemy za zamówienie!'],
    'Вітаємо у KVANT':['Welcome to KVANT','Witamy w KVANT'],
    'Знайдіть усе для робочого простору та замовте зручний сервіс.':['Find everything for your workspace and book a convenient service.','Znajdź wszystko do miejsca pracy i zamów wygodną usługę.'],
    'Відповіді на часті питання про доставку, виїзд майстра та прозорі правила обробки даних.':['Answers to common questions about delivery, technician visits and how your data is handled.','Odpowiedzi na częste pytania o dostawę, wizyty serwisanta i zasady przetwarzania danych.'],
    'Персональні дані, які ми обробляємо':['Personal data we process','Dane osobowe, które przetwarzamy'],
    'Ми збираємо лише дані, необхідні для виконання замовлень та сервісних візитів: ім’я та прізвище, номер телефону, email, відділення Нової Пошти, адресу виїзду в Києві та зазначену вами конфігурацію робочого простору.':['We collect only the data needed to fulfil orders and service visits: your name, phone number, email, Nova Poshta branch, Kyiv service address and workspace configuration.','Zbieramy tylko dane potrzebne do realizacji zamówień i wizyt serwisowych: imię i nazwisko, numer telefonu, e-mail, punkt Nova Poshta, adres wizyty w Kijowie i konfigurację miejsca pracy.'],
    'Використання та зберігання даних':['How we use and store data','Wykorzystanie i przechowywanie danych'],
    'Інформація використовується для логістики, узгодження часу візиту майстра, гарантійного обслуговування та повідомлень про статус замовлення. Ми не передаємо контакти стороннім рекламним мережам.':['We use this information for delivery, scheduling technician visits, warranty service and order updates. We do not share contact details with third-party advertising networks.','Używamy tych informacji do dostawy, umawiania wizyt serwisanta, obsługi gwarancyjnej i aktualizacji zamówień. Nie udostępniamy danych kontaktowych zewnętrznym sieciom reklamowym.'],
    'Платіжна безпека':['Payment security','Bezpieczeństwo płatności'],
    'Оплата картками Visa та Mastercard захищена протоколом TLS та токенізацією платіжного провайдера. KVANT не зберігає повний номер картки; останні 4 цифри потрібні лише для зручності повторних покупок.':['Visa and Mastercard payments are protected by TLS and payment-provider tokenization. KVANT does not store your full card number; the last four digits are kept for convenient repeat purchases.','Płatności Visa i Mastercard są chronione przez TLS i tokenizację operatora płatności. KVANT nie przechowuje pełnego numeru karty; ostatnie cztery cyfry służą wygodzie kolejnych zakupów.'],
    'Керування та видалення даних':['Managing and deleting data','Zarządzanie i usuwanie danych'],
    'Ви можете змінити профіль, вимкнути маркетингові розсилки або повністю видалити акаунт у налаштуваннях профілю чи звернувшись на privacy@kvant.ua.':['You can update your profile, turn off marketing messages or delete your account in profile settings or by contacting privacy@kvant.ua.','Możesz zmienić profil, wyłączyć wiadomości marketingowe lub usunąć konto w ustawieniach profilu albo pisząc na privacy@kvant.ua.'],
    'Мову інтерфейсу збережено.':['Interface language saved.','Zapisano język interfejsu.'],
    'Мову інтерфейсу збережено':['Interface language saved','Zapisano język interfejsu'],
    'Оновлено: 20.12.2026':['Updated: 20 Dec 2026','Aktualizacja: 20.12.2026'],
    'Оберіть техніку чи послугу':['Choose equipment or a service','Wybierz sprzęt lub usługę'],
    'Відправимо або поштомат · Безкоштовно від 3 000 ₴':['Delivery or parcel locker · Free from ₴3,000','Dostawa lub paczkomat · Bezpłatnie od 3000 ₴'],
    'Товари для офісу та інтер’єру':['Office and interior products','Produkty do biura i wnętrz'],
    'Акційні пропозиції':['Special offers','Oferty specjalne'],
    'Готове рішення «Чистий стіл»':['Ready-made “Clean desk” setup','Gotowy zestaw „Czyste biurko”'],
    'Готові комплекти з економією':['Ready-made bundles and savings','Gotowe zestawy w niższej cenie'],
    'Переглянути каталог':['Browse catalog','Zobacz katalog'],
    'Обрати комплект':['Choose a bundle','Wybierz zestaw'],
    'Додати в кошик':['Add to cart','Dodaj do koszyka'],
    'Замовити':['Order','Zamów'],
    'Налаштувати':['Configure','Konfiguruj'],
    'Закрити':['Close','Zamknij'],
    'Скасувати':['Cancel','Anuluj'],
    'Скинути':['Reset','Resetuj'],
    'Завантажити копію':['Download a copy','Pobierz kopię'],
    'Підтримка зараз на зв’язку':['Support is online now','Obsługa jest teraz dostępna']
  };
  const localeCopy = {
    de:{'До каталогу':'Zum Katalog','Налаштування':'Einstellungen','Історія замовлень':'Bestellverlauf','Довідка та конфіденційність':'Hilfe und Datenschutz','Каталог':'Katalog','Увесь каталог':'Gesamter Katalog','Служба підтримки':'Kundendienst','Часті питання':'Häufige Fragen','Доставка 1–2 дні':'Lieferung in 1–2 Tagen','Гарантія 24 міс':'24 Monate Garantie','Повернення 14 днів':'14 Tage Rückgabe','Політика конфіденційності':'Datenschutzrichtlinie','Запис на виїзд майстра':'Technikertermin buchen','Вхід':'Anmelden','Реєстрація':'Registrieren','Кошик':'Warenkorb','Кошик порожній.':'Der Warenkorb ist leer.','Перейти до оформлення':'Zur Kasse','Разом':'Gesamt','Телефон':'Telefon','Пароль':'Passwort','Електронна пошта':'E-Mail','Профіль та адреса':'Profil und Adresse','Сповіщення':'Benachrichtigungen','Мова':'Sprache','Мова інтерфейсу':'Oberflächensprache','Зберегти профіль':'Profil speichern','Скасувати':'Abbrechen','Закрити':'Schließen','Товари':'Produkte','Послуги':'Dienstleistungen','Уся інформація':'Alle Informationen'},
    es:{'До каталогу':'Volver al catálogo','Налаштування':'Ajustes','Історія замовлень':'Historial de pedidos','Довідка та конфіденційність':'Ayuda y privacidad','Каталог':'Catálogo','Увесь каталог':'Catálogo completo','Служба підтримки':'Atención al cliente','Часті питання':'Preguntas frecuentes','Доставка 1–2 дні':'Entrega en 1–2 días','Гарантія 24 міс':'Garantía de 24 meses','Повернення 14 днів':'Devoluciones en 14 días','Політика конфіденційності':'Política de privacidad','Запис на виїзд майстра':'Reservar visita técnica','Вхід':'Iniciar sesión','Реєстрація':'Crear cuenta','Кошик':'Carrito','Кошик порожній.':'El carrito está vacío.','Перейти до оформлення':'Ir al pago','Разом':'Total','Телефон':'Teléfono','Пароль':'Contraseña','Електронна пошта':'Correo electrónico','Профіль та адреса':'Perfil y dirección','Сповіщення':'Notificaciones','Мова':'Idioma','Мова інтерфейсу':'Idioma de la interfaz','Зберегти профіль':'Guardar perfil','Скасувати':'Cancelar','Закрити':'Cerrar','Товари':'Productos','Послуги':'Servicios','Уся інформація':'Toda la información'},
    fr:{'До каталогу':'Retour au catalogue','Налаштування':'Paramètres','Історія замовлень':'Historique des commandes','Довідка та конфіденційність':'Aide et confidentialité','Каталог':'Catalogue','Увесь каталог':'Catalogue complet','Служба підтримки':'Service client','Часті питання':'Questions fréquentes','Доставка 1–2 дні':'Livraison sous 1 à 2 jours','Гарантія 24 міс':'Garantie de 24 mois','Повернення 14 днів':'Retours sous 14 jours','Політика конфіденційності':'Politique de confidentialité','Запис на виїзд майстра':'Réserver une visite technique','Вхід':'Connexion','Реєстрація':'Créer un compte','Кошик':'Panier','Кошик порожній.':'Votre panier est vide.','Перейти до оформлення':'Passer à la commande','Разом':'Total','Телефон':'Téléphone','Пароль':'Mot de passe','Електронна пошта':'Adresse e-mail','Профіль та адреса':'Profil et adresse','Сповіщення':'Notifications','Мова':'Langue','Мова інтерфейсу':'Langue de l’interface','Зберегти профіль':'Enregistrer le profil','Скасувати':'Annuler','Закрити':'Fermer','Товари':'Produits','Послуги':'Services','Уся інформація':'Toutes les informations'},
    it:{'До каталогу':'Torna al catalogo','Налаштування':'Impostazioni','Історія замовлень':'Cronologia ordini','Довідка та конфіденційність':'Assistenza e privacy','Каталог':'Catalogo','Увесь каталог':'Catalogo completo','Служба підтримки':'Assistenza clienti','Часті питання':'Domande frequenti','Доставка 1–2 дні':'Consegna in 1–2 giorni','Гарантія 24 міс':'Garanzia di 24 mesi','Повернення 14 днів':'Reso entro 14 giorni','Політика конфіденційності':'Informativa sulla privacy','Запис на виїзд майстра':'Prenota un tecnico','Вхід':'Accedi','Реєстрація':'Registrati','Кошик':'Carrello','Кошик порожній.':'Il carrello è vuoto.','Перейти до оформлення':'Vai al pagamento','Разом':'Totale','Телефон':'Telefono','Пароль':'Password','Електронна пошта':'E-mail','Профіль та адреса':'Profilo e indirizzo','Сповіщення':'Notifiche','Мова':'Lingua','Мова інтерфейсу':'Lingua dell’interfaccia','Зберегти профіль':'Salva profilo','Скасувати':'Annulla','Закрити':'Chiudi','Товари':'Prodotti','Послуги':'Servizi','Уся інформація':'Tutte le informazioni'},
    pt:{'До каталогу':'Voltar ao catálogo','Налаштування':'Configurações','Історія замовлень':'Histórico de pedidos','Довідка та конфіденційність':'Ajuda e privacidade','Каталог':'Catálogo','Увесь каталог':'Catálogo completo','Служба підтримки':'Atendimento ao cliente','Часті питання':'Perguntas frequentes','Доставка 1–2 дні':'Entrega em 1–2 dias','Гарантія 24 міс':'Garantia de 24 meses','Повернення 14 днів':'Devolução em 14 dias','Політика конфіденційності':'Política de privacidade','Запис на виїзд майстра':'Agendar visita técnica','Вхід':'Entrar','Реєстрація':'Criar conta','Кошик':'Carrinho','Кошик порожній.':'O carrinho está vazio.','Перейти до оформлення':'Finalizar compra','Разом':'Total','Телефон':'Telefone','Пароль':'Senha','Електронна пошта':'E-mail','Профіль та адреса':'Perfil e endereço','Сповіщення':'Notificações','Мова':'Idioma','Мова інтерфейсу':'Idioma da interface','Зберегти профіль':'Salvar perfil','Скасувати':'Cancelar','Закрити':'Fechar','Товари':'Produtos','Послуги':'Serviços','Уся інформація':'Todas as informações'},
    ru:{'До каталогу':'В каталог','Налаштування':'Настройки','Історія замовлень':'История заказов','Довідка та конфіденційність':'Помощь и конфиденциальность','Каталог':'Каталог','Увесь каталог':'Весь каталог','Служба підтримки':'Служба поддержки','Часті питання':'Частые вопросы','Доставка 1–2 дні':'Доставка за 1–2 дня','Гарантія 24 міс':'Гарантия 24 месяца','Повернення 14 днів':'Возврат в течение 14 дней','Політика конфіденційності':'Политика конфиденциальности','Запис на виїзд майстра':'Запись на выезд мастера','Вхід':'Вход','Реєстрація':'Регистрация','Кошик':'Корзина','Кошик порожній.':'Корзина пуста.','Перейти до оформлення':'Перейти к оформлению','Разом':'Итого','Телефон':'Телефон','Пароль':'Пароль','Електронна пошта':'Электронная почта','Профіль та адреса':'Профиль и адрес','Сповіщення':'Уведомления','Мова':'Язык','Мова інтерфейсу':'Язык интерфейса','Зберегти профіль':'Сохранить профиль','Скасувати':'Отмена','Закрити':'Закрыть','Товари':'Товары','Послуги':'Услуги','Уся інформація':'Вся информация'},
    zh:{'До каталогу':'返回目录','Налаштування':'设置','Історія замовлень':'订单历史','Довідка та конфіденційність':'帮助与隐私','Каталог':'目录','Увесь каталог':'全部目录','Служба підтримки':'客户支持','Часті питання':'常见问题','Доставка 1–2 дні':'1–2天送达','Гарантія 24 міс':'24个月保修','Повернення 14 днів':'14天退货','Політика конфіденційності':'隐私政策','Запис на виїзд майстра':'预约技术人员上门','Вхід':'登录','Реєстрація':'注册','Кошик':'购物车','Кошик порожній.':'购物车为空。','Перейти до оформлення':'前往结账','Разом':'合计','Телефон':'电话','Пароль':'密码','Електронна пошта':'电子邮箱','Профіль та адреса':'个人资料和地址','Сповіщення':'通知','Мова':'语言','Мова інтерфейсу':'界面语言','Зберегти профіль':'保存个人资料','Скасувати':'取消','Закрити':'关闭','Товари':'商品','Послуги':'服务','Уся інформація':'全部信息'},
    ja:{'До каталогу':'カタログに戻る','Налаштування':'設定','Історія замовлень':'注文履歴','Довідка та конфіденційність':'ヘルプとプライバシー','Каталог':'カタログ','Увесь каталог':'すべての商品','Служба підтримки':'カスタマーサポート','Часті питання':'よくある質問','Доставка 1–2 дні':'1～2日で配送','Гарантія 24 міс':'24か月保証','Повернення 14 днів':'14日間返品可能','Політика конфіденційності':'プライバシーポリシー','Запис на виїзд майстра':'技術者の訪問を予約','Вхід':'ログイン','Реєстрація':'アカウント登録','Кошик':'カート','Кошик порожній.':'カートは空です。','Перейти до оформлення':'購入手続きへ','Разом':'合計','Телефон':'電話番号','Пароль':'パスワード','Електронна пошта':'メールアドレス','Профіль та адреса':'プロフィールと住所','Сповіщення':'通知','Мова':'言語','Мова інтерфейсу':'表示言語','Зберегти профіль':'プロフィールを保存','Скасувати':'キャンセル','Закрити':'閉じる','Товари':'商品','Послуги':'サービス','Уся інформація':'すべての情報'},
    ko:{'До каталогу':'카탈로그로 돌아가기','Налаштування':'설정','Історія замовлень':'주문 내역','Довідка та конфіденційність':'도움말 및 개인정보','Каталог':'카탈로그','Увесь каталог':'전체 카탈로그','Служба підтримки':'고객 지원','Часті питання':'자주 묻는 질문','Доставка 1–2 дні':'1~2일 배송','Гарантія 24 міс':'24개월 보증','Повернення 14 днів':'14일 반품','Політика конфіденційності':'개인정보 처리방침','Запис на виїзд майстра':'기술자 방문 예약','Вхід':'로그인','Реєстрація':'회원가입','Кошик':'장바구니','Кошик порожній.':'장바구니가 비어 있습니다.','Перейти до оформлення':'결제하기','Разом':'합계','Телефон':'전화번호','Пароль':'비밀번호','Електронна пошта':'이메일','Профіль та адреса':'프로필 및 주소','Сповіщення':'알림','Мова':'언어','Мова інтерфейсу':'인터페이스 언어','Зберегти профіль':'프로필 저장','Скасувати':'취소','Закрити':'닫기','Товари':'상품','Послуги':'서비스','Уся інформація':'전체 정보'},
    ar:{'До каталогу':'العودة إلى الكتالوج','Налаштування':'الإعدادات','Історія замовлень':'سجل الطلبات','Довідка та конфіденційність':'المساعدة والخصوصية','Каталог':'الكتالوج','Увесь каталог':'الكتالوج الكامل','Служба підтримки':'دعم العملاء','Часті питання':'الأسئلة الشائعة','Доставка 1–2 дні':'التوصيل خلال يوم إلى يومين','Гарантія 24 міс':'ضمان لمدة 24 شهرًا','Повернення 14 днів':'إرجاع خلال 14 يومًا','Політика конфіденційності':'سياسة الخصوصية','Запис на виїзд майстра':'حجز زيارة فني','Вхід':'تسجيل الدخول','Реєстрація':'إنشاء حساب','Кошик':'سلة التسوق','Кошик порожній.':'سلة التسوق فارغة.','Перейти до оформлення':'إتمام الشراء','Разом':'الإجمالي','Телефон':'الهاتف','Пароль':'كلمة المرور','Електронна пошта':'البريد الإلكتروني','Профіль та адреса':'الملف الشخصي والعنوان','Сповіщення':'الإشعارات','Мова':'اللغة','Мова інтерфейсу':'لغة الواجهة','Зберегти профіль':'حفظ الملف الشخصي','Скасувати':'إلغاء','Закрити':'إغلاق','Товари':'المنتجات','Послуги':'الخدمات','Уся інформація':'كل المعلومات'},
    tr:{'До каталогу':'Kataloğa dön','Налаштування':'Ayarlar','Історія замовлень':'Sipariş geçmişi','Довідка та конфіденційність':'Yardım ve gizlilik','Каталог':'Katalog','Увесь каталог':'Tüm katalog','Служба підтримки':'Müşteri desteği','Часті питання':'Sık sorulan sorular','Доставка 1–2 дні':'1–2 günde teslimat','Гарантія 24 міс':'24 ay garanti','Повернення 14 днів':'14 gün içinde iade','Політика конфіденційності':'Gizlilik politikası','Запис на виїзд майстра':'Teknisyen ziyareti ayarla','Вхід':'Giriş yap','Реєстрація':'Kayıt ol','Кошик':'Sepet','Кошик порожній.':'Sepetiniz boş.','Перейти до оформлення':'Ödemeye geç','Разом':'Toplam','Телефон':'Telefon','Пароль':'Şifre','Електронна пошта':'E-posta','Профіль та адреса':'Profil ve adres','Сповіщення':'Bildirimler','Мова':'Dil','Мова інтерфейсу':'Arayüz dili','Зберегти профіль':'Profili kaydet','Скасувати':'İptal','Закрити':'Kapat','Товари':'Ürünler','Послуги':'Hizmetler','Уся інформація':'Tüm bilgiler'},
    nl:{'До каталогу':'Terug naar catalogus','Налаштування':'Instellingen','Історія замовлень':'Bestelgeschiedenis','Довідка та конфіденційність':'Hulp en privacy','Каталог':'Catalogus','Увесь каталог':'Volledige catalogus','Служба підтримки':'Klantenservice','Часті питання':'Veelgestelde vragen','Доставка 1–2 дні':'Levering binnen 1–2 dagen','Гарантія 24 міс':'24 maanden garantie','Повернення 14 днів':'14 dagen retour','Політика конфіденційності':'Privacybeleid','Запис на виїзд майстра':'Technicusbezoek boeken','Вхід':'Inloggen','Реєстрація':'Account aanmaken','Кошик':'Winkelwagen','Кошик порожній.':'Je winkelwagen is leeg.','Перейти до оформлення':'Naar afrekenen','Разом':'Totaal','Телефон':'Telefoon','Пароль':'Wachtwoord','Електронна пошта':'E-mailadres','Профіль та адреса':'Profiel en adres','Сповіщення':'Meldingen','Мова':'Taal','Мова інтерфейсу':'Interfacetaal','Зберегти профіль':'Profiel opslaan','Скасувати':'Annuleren','Закрити':'Sluiten','Товари':'Producten','Послуги':'Diensten','Уся інформація':'Alle informatie'},
    ro:{'До каталогу':'Înapoi la catalog','Налаштування':'Setări','Історія замовлень':'Istoricul comenzilor','Довідка та конфіденційність':'Ajutor și confidențialitate','Каталог':'Catalog','Увесь каталог':'Catalog complet','Служба підтримки':'Asistență clienți','Часті питання':'Întrebări frecvente','Доставка 1–2 дні':'Livrare în 1–2 zile','Гарантія 24 міс':'Garanție de 24 de luni','Повернення 14 днів':'Retur în 14 zile','Політика конфіденційності':'Politica de confidențialitate','Запис на виїзд майстра':'Programează o vizită tehnică','Вхід':'Autentificare','Реєстрація':'Creează cont','Кошик':'Coș','Кошик порожній.':'Coșul este gol.','Перейти до оформлення':'Continuă spre plată','Разом':'Total','Телефон':'Telefon','Пароль':'Parolă','Електронна пошта':'E-mail','Профіль та адреса':'Profil și adresă','Сповіщення':'Notificări','Мова':'Limbă','Мова інтерфейсу':'Limba interfeței','Зберегти профіль':'Salvează profilul','Скасувати':'Anulează','Закрити':'Închide','Товари':'Produse','Послуги':'Servicii','Уся інформація':'Toate informațiile'},
    hi:{'До каталогу':'कैटलॉग पर वापस जाएँ','Налаштування':'सेटिंग्स','Історія замовлень':'ऑर्डर इतिहास','Довідка та конфіденційність':'सहायता और गोपनीयता','Каталог':'कैटलॉग','Увесь каталог':'पूरा कैटलॉग','Служба підтримки':'ग्राहक सहायता','Часті питання':'अक्सर पूछे जाने वाले प्रश्न','Доставка 1–2 дні':'1–2 दिनों में डिलीवरी','Гарантія 24 міс':'24 महीने की वारंटी','Повернення 14 днів':'14 दिनों में वापसी','Політика конфіденційності':'गोपनीयता नीति','Запис на виїзд майстра':'तकनीशियन की विज़िट बुक करें','Вхід':'साइन इन','Реєстрація':'खाता बनाएँ','Кошик':'कार्ट','Кошик порожній.':'आपकी कार्ट खाली है।','Перейти до оформлення':'चेकआउट पर जाएँ','Разом':'कुल','Телефон':'फ़ोन','Пароль':'पासवर्ड','Електронна пошта':'ईमेल','Профіль та адреса':'प्रोफ़ाइल और पता','Сповіщення':'सूचनाएँ','Мова':'भाषा','Мова інтерфейсу':'इंटरफ़ेस भाषा','Зберегти профіль':'प्रोफ़ाइल सहेजें','Скасувати':'रद्द करें','Закрити':'बंद करें','Товари':'उत्पाद','Послуги':'सेवाएँ','Уся інформація':'सारी जानकारी'},
    id:{'До каталогу':'Kembali ke katalog','Налаштування':'Pengaturan','Історія замовлень':'Riwayat pesanan','Довідка та конфіденційність':'Bantuan dan privasi','Каталог':'Katalog','Увесь каталог':'Semua katalog','Служба підтримки':'Dukungan pelanggan','Часті питання':'Pertanyaan umum','Доставка 1–2 дні':'Pengiriman 1–2 hari','Гарантія 24 міс':'Garansi 24 bulan','Повернення 14 днів':'Pengembalian 14 hari','Політика конфіденційності':'Kebijakan privasi','Запис на виїзд майстра':'Jadwalkan kunjungan teknisi','Вхід':'Masuk','Реєстрація':'Buat akun','Кошик':'Keranjang','Кошик порожній.':'Keranjang Anda kosong.','Перейти до оформлення':'Lanjut ke pembayaran','Разом':'Total','Телефон':'Telepon','Пароль':'Kata sandi','Електронна пошта':'Email','Профіль та адреса':'Profil dan alamat','Сповіщення':'Notifikasi','Мова':'Bahasa','Мова інтерфейсу':'Bahasa antarmuka','Зберегти профіль':'Simpan profil','Скасувати':'Batal','Закрити':'Tutup','Товари':'Produk','Послуги':'Layanan','Уся інформація':'Semua informasi'}
  };
  const localeFragments = {
    de:{'робочого простору':'des Arbeitsplatzes','робочий простір':'Arbeitsplatz','виїзд майстра':'Technikertermin','майстра':'Technikers','замовлення':'Bestellung','замовлень':'Bestellungen','доставки':'Lieferung','доставка':'Lieferung','гарантії':'Garantie','гарантія':'Garantie','послуги':'Dienstleistungen','послуг':'Dienstleistungen','товарів':'Produkte','товари':'Produkte','каталог':'Katalog','профілю':'Profil','сповіщення':'Benachrichtigungen'},
    es:{'робочого простору':'del espacio de trabajo','робочий простір':'espacio de trabajo','виїзд майстра':'visita técnica','майстра':'técnico','замовлення':'pedido','замовлень':'pedidos','доставки':'entrega','доставка':'entrega','гарантії':'garantía','гарантія':'garantía','послуги':'servicios','послуг':'servicios','товарів':'productos','товари':'productos','каталог':'catálogo','профілю':'perfil','сповіщення':'notificaciones'},
    fr:{'робочого простору':'de l’espace de travail','робочий простір':'espace de travail','виїзд майстра':'visite technique','майстра':'technicien','замовлення':'commande','замовлень':'commandes','доставки':'livraison','доставка':'livraison','гарантії':'garantie','гарантія':'garantie','послуги':'services','послуг':'services','товарів':'produits','товари':'produits','каталог':'catalogue','профілю':'profil','сповіщення':'notifications'},
    it:{'робочого простору':'dello spazio di lavoro','робочий простір':'spazio di lavoro','виїзд майстра':'visita tecnica','майстра':'tecnico','замовлення':'ordine','замовлень':'ordini','доставки':'consegna','доставка':'consegna','гарантії':'garanzia','гарантія':'garanzia','послуги':'servizi','послуг':'servizi','товарів':'prodotti','товари':'prodotti','каталог':'catalogo','профілю':'profilo','сповіщення':'notifiche'},
    pt:{'робочого простору':'do espaço de trabalho','робочий простір':'espaço de trabalho','виїзд майстра':'visita técnica','майстра':'técnico','замовлення':'pedido','замовлень':'pedidos','доставки':'entrega','доставка':'entrega','гарантії':'garantia','гарантія':'garantia','послуги':'serviços','послуг':'serviços','товарів':'produtos','товари':'produtos','каталог':'catálogo','профілю':'perfil','сповіщення':'notificações'},
    ru:{'робочого простору':'рабочего пространства','робочий простір':'рабочее пространство','виїзд майстра':'выезд мастера','майстра':'мастера','замовлення':'заказ','замовлень':'заказов','доставки':'доставки','доставка':'доставка','гарантії':'гарантии','гарантія':'гарантия','послуги':'услуги','послуг':'услуг','товарів':'товаров','товари':'товары','каталог':'каталог','профілю':'профиля','сповіщення':'уведомления'},
    zh:{'робочого простору':'工作空间','робочий простір':'工作空间','виїзд майстра':'技术人员上门','майстра':'技术人员','замовлення':'订单','замовлень':'订单','доставки':'配送','доставка':'配送','гарантії':'保修','гарантія':'保修','послуги':'服务','послуг':'服务','товарів':'商品','товари':'商品','каталог':'目录','профілю':'个人资料','сповіщення':'通知'},
    ja:{'робочого простору':'ワークスペース','робочий простір':'ワークスペース','виїзд майстра':'技術者の訪問','майстра':'技術者','замовлення':'注文','замовлень':'注文','доставки':'配送','доставка':'配送','гарантії':'保証','гарантія':'保証','послуги':'サービス','послуг':'サービス','товарів':'商品','товари':'商品','каталог':'カタログ','профілю':'プロフィール','сповіщення':'通知'},
    ko:{'робочого простору':'작업 공간','робочий простір':'작업 공간','виїзд майстра':'기술자 방문','майстра':'기술자','замовлення':'주문','замовлень':'주문','доставки':'배송','доставка':'배송','гарантії':'보증','гарантія':'보증','послуги':'서비스','послуг':'서비스','товарів':'상품','товари':'상품','каталог':'카탈로그','профілю':'프로필','сповіщення':'알림'},
    ar:{'робочого простору':'مساحة العمل','робочий простір':'مساحة العمل','виїзд майстра':'زيارة فني','майстра':'فني','замовлення':'طلب','замовлень':'طلبات','доставки':'التوصيل','доставка':'التوصيل','гарантії':'الضمان','гарантія':'الضمان','послуги':'الخدمات','послуг':'الخدمات','товарів':'المنتجات','товари':'المنتجات','каталог':'الكتالوج','профілю':'الملف الشخصي','сповіщення':'الإشعارات'},
    tr:{'робочого простору':'çalışma alanının','робочий простір':'çalışma alanı','виїзд майстра':'teknisyen ziyareti','майстра':'teknisyen','замовлення':'sipariş','замовлень':'siparişler','доставки':'teslimat','доставка':'teslimat','гарантії':'garanti','гарантія':'garanti','послуги':'hizmetler','послуг':'hizmetler','товарів':'ürünlerin','товари':'ürünler','каталог':'katalog','профілю':'profil','сповіщення':'bildirimler'},
    nl:{'робочого простору':'van de werkruimte','робочий простір':'werkruimte','виїзд майстра':'technicusbezoek','майстра':'technicus','замовлення':'bestelling','замовлень':'bestellingen','доставки':'levering','доставка':'levering','гарантії':'garantie','гарантія':'garantie','послуги':'diensten','послуг':'diensten','товарів':'producten','товари':'producten','каталог':'catalogus','профілю':'profiel','сповіщення':'meldingen'},
    ro:{'робочого простору':'spațiului de lucru','робочий простір':'spațiu de lucru','виїзд майстра':'vizită tehnică','майстра':'tehnician','замовлення':'comandă','замовлень':'comenzi','доставки':'livrare','доставка':'livrare','гарантії':'garanție','гарантія':'garanție','послуги':'servicii','послуг':'servicii','товарів':'produse','товари':'produse','каталог':'catalog','профілю':'profil','сповіщення':'notificări'},
    hi:{'робочого простору':'कार्यस्थल','робочий простір':'कार्यस्थल','виїзд майстра':'तकनीशियन की विज़िट','майстра':'तकनीशियन','замовлення':'ऑर्डर','замовлень':'ऑर्डर','доставки':'डिलीवरी','доставка':'डिलीवरी','гарантії':'वारंटी','гарантія':'वारंटी','послуги':'सेवाएँ','послуг':'सेवाएँ','товарів':'उत्पाद','товари':'उत्पाद','каталог':'कैटलॉग','профілю':'प्रोफ़ाइल','сповіщення':'सूचनाएँ'},
    id:{'робочого простору':'ruang kerja','робочий простір':'ruang kerja','виїзд майстра':'kunjungan teknisi','майстра':'teknisi','замовлення':'pesanan','замовлень':'pesanan','доставки':'pengiriman','доставка':'pengiriman','гарантії':'garansi','гарантія':'garansi','послуги':'layanan','послуг':'layanan','товарів':'produk','товари':'produk','каталог':'katalog','профілю':'profil','сповіщення':'notifikasi'}
  };
  const orderedLocaleFragments = Object.fromEntries(Object.entries(localeFragments).map(([language, entries]) => [
    language,
    Object.entries(entries).sort((a, b) => b[0].length - a[0].length)
  ]));

  const fragments = {
    'Робочий простір':['Workspace','Miejsce pracy'],
    'робочого простору':['workspace','miejsca pracy'],
    'робочий простір':['workspace','miejsce pracy'],
    'виїзд майстра':['technician visit','wizyta serwisanta'],
    'Виїзд майстра':['Technician visit','Wizyta serwisanta'],
    'майстра':['technician','serwisanta'],
    'майстер':['technician','serwisant'],
    'Доставка':['Delivery','Dostawa'],
    'доставки':['delivery','dostawy'],
    'доставка':['delivery','dostawa'],
    'Гарантія':['Warranty','Gwarancja'],
    'гарантія':['warranty','gwarancja'],
    'Повернення':['Returns','Zwroty'],
    'повернення':['returns','zwroty'],
    'Послуги':['Services','Usługi'],
    'послуги':['services','usługi'],
    'послугу':['service','usługę'],
    'Товари':['Products','Produkty'],
    'товарів':['products','produktów'],
    'товари':['products','produkty'],
    'товар':['product','produkt'],
    'Каталог':['Catalog','Katalog'],
    'каталог':['catalog','katalog'],
    'Кошик':['Cart','Koszyk'],
    'кошик':['cart','koszyk'],
    'замовлення':['order','zamówienie'],
    'замовлень':['orders','zamówień'],
    'Замовити':['Order','Zamów'],
    'обрати':['choose','wybrać'],
    'Оберіть':['Choose','Wybierz'],
    'Обрати':['Choose','Wybierz'],
    'Переглянути':['Browse','Zobacz'],
    'Перейти':['Go to','Przejdź do'],
    'профілю':['profile','profilu'],
    'Профіль':['Profile','Profil'],
    'Сповіщення':['Notifications','Powiadomienia'],
    'сповіщення':['notifications','powiadomienia'],
    'Підтримка':['Support','Pomoc'],
    'підтримки':['support','pomocy'],
    'майстра':['technician','serwisanta'],
    'Відгуки':['Reviews','Opinie'],
    'відгуки':['reviews','opinie'],
    'Оплата':['Payment','Płatność'],
    'оплата':['payment','płatność'],
    'Оплатити':['Pay','Zapłać'],
    'Київ':['Kyiv','Kijów'],
    'Києві':['Kyiv','Kijowie'],
    'Україна':['Ukraine','Ukraina'],
    'Україні':['Ukraine','Ukrainie'],
    'увійти':['sign in','zalogować się'],
    'Увійти':['Sign in','Zaloguj się'],
    'Зберегти':['Save','Zapisz'],
    'зберегти':['save','zapisać'],
    'Показати':['Show','Pokaż'],
    'Скасувати':['Cancel','Anuluj'],
    'Закрити':['Close','Zamknij'],
    'Кількість':['Quantity','Ilość'],
    'кількість':['quantity','ilość'],
    'Кількість товару':['Product quantity','Ilość produktu'],
    'Ціна':['Price','Cena'],
    'ціна':['price','cena'],
    'Разом':['Total','Razem'],
    'Безкоштовно':['Free','Bezpłatnie'],
    'безкоштовно':['free','bezpłatnie'],
    'Запис':['Booking','Rezerwacja'],
    'запис':['booking','rezerwacja'],
    'Дата':['Date','Data'],
    'дата':['date','data'],
    'Час':['Time','Godzina'],
    'час':['time','godzina'],
    'Повернутися':['Return','Wróć'],
    'повернутися':['return','wrócić'],
    'Акаунт':['Account','Konto'],
    'акаунт':['account','konto'],
    'Налаштування':['Settings','Ustawienia'],
    'налаштування':['settings','ustawienia'],
    'інтерфейсу':['interface','interfejsu'],
    'Мова':['Language','Język'],
    'мова':['language','język']
  };
  const orderedFragments = Object.entries(fragments).sort((a, b) => b[0].length - a[0].length);

  // Older translation entries were saved after UTF-8 text had been read as Windows-1251.
  // Restore those entries at runtime so they match the correctly encoded page copy.
  const cp1251Decoder = new TextDecoder('windows-1251');
  const utf8Decoder = new TextDecoder('utf-8', { fatal:true });
  const cp1251Bytes = new Map();
  for (let byte = 0; byte < 256; byte += 1) {
    const character = cp1251Decoder.decode(Uint8Array.of(byte));
    if (!cp1251Bytes.has(character)) cp1251Bytes.set(character, byte);
  }
  function restoreText(value) {
    if (typeof value !== 'string' || !/[РСГЕв][\u0080-\uFFFF]|вЂ/.test(value)) return value;
    const bytes = [];
    for (const character of value) {
      const byte = cp1251Bytes.get(character);
      if (byte === undefined) return value;
      bytes.push(byte);
    }
    try {
      const restored = utf8Decoder.decode(Uint8Array.from(bytes));
      return restored === value ? value : restored;
    } catch (_) {
      return value;
    }
  }
  function restoreDictionary(dictionary, valuesAreArrays = false) {
    Object.keys(dictionary).forEach((key) => {
      const value = dictionary[key];
      delete dictionary[key];
      const restoredKey = restoreText(key);
      dictionary[restoredKey] = valuesAreArrays
        ? value.map(restoreText)
        : typeof value === 'string' ? restoreText(value) : value;
    });
  }
  restoreDictionary(copy, true);
  restoreDictionary(localeCopy);
  restoreDictionary(fragments, true);
  Object.values(localeFragments).forEach((dictionary) => restoreDictionary(dictionary));
  orderedFragments.splice(0, orderedFragments.length, ...Object.entries(fragments).sort((a, b) => b[0].length - a[0].length));
  Object.entries(localeFragments).forEach(([language, dictionary]) => {
    orderedLocaleFragments[language] = Object.entries(dictionary).sort((a, b) => b[0].length - a[0].length);
  });

  function getLanguage() {
    try {
      const saved = localStorage.getItem(storageKey) || JSON.parse(localStorage.getItem('kvant-profile') || '{}').language;
      return supported.has(saved) ? saved : 'uk';
    } catch (_) { return 'uk'; }
  }

  function getTextNodes(includeHidden = false) {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) {
      const node = walker.currentNode;
      const parent = node.parentElement;
      if (!parent || skippedTags.has(parent.tagName) || parent.closest(skippedSelectors) || !node.nodeValue.trim()) continue;
      if (!includeHidden && (parent.closest('[hidden], [aria-hidden="true"]') || getComputedStyle(parent).display === 'none')) continue;
      nodes.push(node);
    }
    return nodes;
  }

  function translateValue(source, language) {
    if (language === 'uk') return source;
    const leading = source.match(/^\s*/)?.[0] || '';
    const trailing = source.match(/\s*$/)?.[0] || '';
    const key = source.slice(leading.length, source.length - trailing.length);
    const countMatch = /^(Усі|Товари|Послуги) \((\d+)\)$/.exec(key);
    if (countMatch) {
      const labels = {
        en:{'Усі':'All','Товари':'Products','Послуги':'Services'}, pl:{'Усі':'Wszystkie','Товари':'Produkty','Послуги':'Usługi'},
        de:{'Усі':'Alle','Товари':'Produkte','Послуги':'Dienstleistungen'}, es:{'Усі':'Todos','Товари':'Productos','Послуги':'Servicios'},
        fr:{'Усі':'Tous','Товари':'Produits','Послуги':'Services'}, it:{'Усі':'Tutti','Товари':'Prodotti','Послуги':'Servizi'},
        pt:{'Усі':'Todos','Товари':'Produtos','Послуги':'Serviços'}, ru:{'Усі':'Все','Товари':'Товары','Послуги':'Услуги'},
        zh:{'Усі':'全部','Товари':'商品','Послуги':'服务'}, ja:{'Усі':'すべて','Товари':'商品','Послуги':'サービス'},
        ko:{'Усі':'전체','Товари':'상품','Послуги':'서비스'}, ar:{'Усі':'الكل','Товари':'المنتجات','Послуги':'الخدمات'},
        tr:{'Усі':'Tümü','Товари':'Ürünler','Послуги':'Hizmetler'}, nl:{'Усі':'Alle','Товари':'Producten','Послуги':'Diensten'},
        ro:{'Усі':'Toate','Товари':'Produse','Послуги':'Servicii'}, hi:{'Усі':'सभी','Товари':'उत्पाद','Послуги':'सेवाएँ'},
        id:{'Усі':'Semua','Товари':'Produk','Послуги':'Layanan'}
      };
      const label = labels[language]?.[countMatch[1]];
      if (label) return leading + `${label} (${countMatch[2]})` + trailing;
    }
    const resultCount = /^Показано (\d+) позиці(?:й|ї)$/.exec(key);
    if (resultCount) {
      const count = resultCount[1];
      const labels = { en:`Showing ${count} items`, pl:`Wyświetlono ${count} pozycji`, de:`${count} Artikel angezeigt`,
        es:`Se muestran ${count} artículos`, fr:`${count} articles affichés`, it:`Visualizzati ${count} articoli`, pt:`A mostrar ${count} itens`,
        ru:`Показано: ${count}`, zh:`显示 ${count} 件商品`, ja:`${count}件を表示`, ko:`${count}개 표시`, ar:`عرض ${count} من العناصر`,
        tr:`${count} ürün gösteriliyor`, nl:`${count} items weergegeven`, ro:`Se afișează ${count} articole`, hi:`${count} आइटम दिखाए जा रहे हैं`, id:`Menampilkan ${count} item` };
      if (labels[language]) return leading + labels[language] + trailing;
    }
    const reviewCountdown = /^Заявка «(.+)» на перевірці\. Орієнтовно залишилося (\d+) с\.$/.exec(key);
    if (reviewCountdown && language === 'en') return leading + `Submission “${reviewCountdown[1]}” is under review. About ${reviewCountdown[2]} sec remaining.` + trailing;
    if (reviewCountdown && language === 'pl') return leading + `Zgłoszenie „${reviewCountdown[1]}” jest w trakcie weryfikacji. Pozostało około ${reviewCountdown[2]} s.` + trailing;
    const reviewedProduct = /^Товар «(.+)» пройшов перевірку та опублікований\.$/.exec(key);
    if (reviewedProduct && language === 'en') return leading + `Product “${reviewedProduct[1]}” passed review and was published.` + trailing;
    if (reviewedProduct && language === 'pl') return leading + `Produkt „${reviewedProduct[1]}” przeszedł weryfikację i został opublikowany.` + trailing;
    const rejectedProduct = /^Товар «(.+)» відхилено й заявку видалено: (.*)$/.exec(key);
    if (rejectedProduct && language === 'en') return leading + `Product “${rejectedProduct[1]}” was rejected and the submission was removed: ${rejectedProduct[2]}` + trailing;
    if (rejectedProduct && language === 'pl') return leading + `Produkt „${rejectedProduct[1]}” odrzucono, a zgłoszenie usunięto: ${rejectedProduct[2]}` + trailing;
    const homeReviewCountdown = /^Заявка «(.+)» на перевірці\. Залишилося приблизно (\d+) с\.$/.exec(key);
    if (homeReviewCountdown && language === 'en') return leading + `Submission “${homeReviewCountdown[1]}” is under review. About ${homeReviewCountdown[2]} sec remaining.` + trailing;
    if (homeReviewCountdown && language === 'pl') return leading + `Zgłoszenie „${homeReviewCountdown[1]}” jest w trakcie weryfikacji. Pozostało około ${homeReviewCountdown[2]} s.` + trailing;
    const homeReviewApproved = /^Товар «(.+)» пройшов перевірку та опублікований\.$/.exec(key);
    if (homeReviewApproved && language === 'en') return leading + `Product “${homeReviewApproved[1]}” passed review and was published.` + trailing;
    if (homeReviewApproved && language === 'pl') return leading + `Produkt „${homeReviewApproved[1]}” przeszedł weryfikację i został opublikowany.` + trailing;
    const homeReviewRejected = /^Товар «(.+)» відхилено й заявку видалено: (.*)$/.exec(key);
    if (homeReviewRejected && language === 'en') return leading + `Product “${homeReviewRejected[1]}” was rejected and the submission was removed: ${homeReviewRejected[2]}` + trailing;
    if (homeReviewRejected && language === 'pl') return leading + `Produkt „${homeReviewRejected[1]}” odrzucono, a zgłoszenie usunięto: ${homeReviewRejected[2]}` + trailing;
    const homeLimit = /^Ліміт (\d+)$/.exec(key);
    if (homeLimit && language === 'en') return leading + `Limit ${homeLimit[1]}` + trailing;
    if (homeLimit && language === 'pl') return leading + `Limit ${homeLimit[1]}` + trailing;
    const maximumCount = /^Максимум: (\d+)$/.exec(key);
    if (maximumCount && language === 'en') return leading + `Maximum: ${maximumCount[1]}` + trailing;
    if (maximumCount && language === 'pl') return leading + `Maksymalnie: ${maximumCount[1]}` + trailing;
    const homeError = /^Не вдалося завантажити (власні товари|стан перевірки товарів): (.*)$/.exec(key);
    if (homeError && language === 'en') return leading + `Could not load ${homeError[1] === 'власні товари' ? 'custom products' : 'product review status'}: ${homeError[2]}` + trailing;
    if (homeError && language === 'pl') return leading + `Nie udało się wczytać ${homeError[1] === 'власні товари' ? 'własnych produktów' : 'statusu weryfikacji produktów'}: ${homeError[2]}` + trailing;
    const limitCount = /^(Ліміт досягнуто|Ліміт) · (\d+\/\d+)$/.exec(key);
    if (limitCount && language === 'en') return leading + `${limitCount[1] === 'Ліміт' ? 'Limit' : 'Limit reached'} · ${limitCount[2]}` + trailing;
    if (limitCount && language === 'pl') return leading + `${limitCount[1] === 'Ліміт' ? 'Limit' : 'Osiągnięto limit'} · ${limitCount[2]}` + trailing;
    const itemCount = /^(\d+) поз\.$/.exec(key);
    if (itemCount && language === 'en') return leading + `${itemCount[1]} items` + trailing;
    if (itemCount && language === 'pl') return leading + `${itemCount[1]} poz.` + trailing;
    const checkoutAmount = /^Оформити — (.+)$/.exec(key);
    if (checkoutAmount && language === 'en') return leading + `Checkout — ${checkoutAmount[1]}` + trailing;
    if (checkoutAmount && language === 'pl') return leading + `Zamów — ${checkoutAmount[1]}` + trailing;
    const acceptedOrder = /^Замовлення (.+) прийнято$/.exec(key);
    if (acceptedOrder && language === 'en') return leading + `Order ${acceptedOrder[1]} accepted` + trailing;
    if (acceptedOrder && language === 'pl') return leading + `Zamówienie ${acceptedOrder[1]} przyjęte` + trailing;
    const demoCard = /^Демо-картка: (.+) · списання коштів недоступне$/.exec(key);
    if (demoCard && language === 'en') return leading + `Demo card: ${demoCard[1]} · payments are disabled` + trailing;
    if (demoCard && language === 'pl') return leading + `Karta demonstracyjna: ${demoCard[1]} · płatności są niedostępne` + trailing;
    const profileLoadError = /^Не вдалося завантажити збережені дані профілю: (.*)$/.exec(key);
    if (profileLoadError && language === 'en') return leading + `Could not load saved profile data: ${profileLoadError[1]}` + trailing;
    if (profileLoadError && language === 'pl') return leading + `Nie udało się wczytać zapisanych danych profilu: ${profileLoadError[1]}` + trailing;
    let translated = completePhrases[key]?.[language] || (language === 'en' || language === 'pl'
      ? copy[key]?.[language === 'en' ? 0 : 1]
      : localeCopy[language]?.[key]);
    if (!translated && localeFragments[language]) {
      translated = key;
      orderedLocaleFragments[language].forEach(([phrase, value]) => {
        translated = translated.replaceAll(phrase, value);
      });
    }
    if (!translated && (language === 'en' || language === 'pl')) {
      translated = key;
      orderedFragments.forEach(([phrase, values]) => {
        translated = translated.replaceAll(phrase, values[language === 'en' ? 0 : 1]);
      });
    }
    return leading + (translated || key) + trailing;
  }

  function translateAttributes(language) {
    document.querySelectorAll('img[alt], [aria-label], [title], input[placeholder], textarea[placeholder]').forEach((element) => {
      if (element.closest(skippedSelectors)) return;
      let saved = originalAttributes.get(element);
      if (!saved) {
        saved = new Map();
        originalAttributes.set(element, saved);
      }
      ['alt', 'aria-label', 'title', 'placeholder'].forEach((attribute) => {
        if (!element.hasAttribute(attribute)) return;
        if (!saved.has(attribute)) saved.set(attribute, element.getAttribute(attribute));
        element.setAttribute(attribute, translateValue(saved.get(attribute), language));
      });
    });
  }

  function applyLanguage() {
    const language = getLanguage();
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
    const nodes = getTextNodes(language === 'uk');
    nodes.forEach((node) => {
      if (!originalText.has(node)) originalText.set(node, node.nodeValue);
      const source = originalText.get(node);
      if (language === 'uk') {
        node.nodeValue = source;
        return;
      }
      node.nodeValue = translateValue(source, language);
    });
    translateAttributes(language);
    const title = document.querySelector('title');
    if (title) {
      if (!originalText.has(title)) originalText.set(title, title.textContent);
      const sourceTitle = originalText.get(title);
      title.textContent = translateValue(sourceTitle, language);
    }
  }

  document.addEventListener('kvant-language-changed', applyLanguage);
  window.addEventListener('storage', (event) => {
    if (event.key === storageKey || event.key === 'kvant-profile') applyLanguage();
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', applyLanguage, { once:true });
  else applyLanguage();
  if (document.body && 'MutationObserver' in window) {
    new MutationObserver(() => applyLanguage())
      .observe(document.body, { childList:true, subtree:true, attributes:true, attributeFilter:['class', 'hidden', 'aria-hidden'] });
  }
})();
