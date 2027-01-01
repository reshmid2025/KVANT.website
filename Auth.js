(function () {
  const sessionKey = 'kvant-auth-session';
  const usersKey = 'kvant-auth-users';
  const profileKey = 'kvant-profile';
  const cartKey = 'kvant-cart';
  const customProductsKey = 'kvant-custom-products';
  const serviceBookingsKey = 'kvant-service-bookings';
  const productRequestsKey = 'kvant-product-requests';
  const productReviewNotificationsKey = 'kvant-product-review-notifications';
  const lastOrderKey = 'kvant-last-order';
  const storageMetaKey = 'kvant-storage-meta';
  const consentKey = 'kvant-cookie-consent';
  const consentFallbackKey = 'kvant-cookie-consent-fallback';
  const returnToKey = 'kvant-auth-return-to';
  const reasonKey = 'kvant-auth-reason';
  const pendingActionKey = 'kvant-auth-pending-action';
  const backupFormat = 'kvant-local-backup';
  const storageSchemaVersion = 1;
  const backupSchemaVersion = 1;
  const backupKeys = [
    usersKey, profileKey, cartKey, customProductsKey, productRequestsKey,
    productReviewNotificationsKey, serviceBookingsKey, lastOrderKey
  ];
  const activeButtonLocks = new WeakMap();
  const homeProductIds = new Set(['keychron-k2', 'lume-bar', 'monitor-calibration', 'desk-montage']);
  const storeProductIds = new Set([
    'keychron-k2', 'lume-bar', 'monitor-calibration', 'thunderbolt-dock', 'desk-montage',
    'felt-tray', 'desk-diagnostics', 'ergonomic-tuning', 'wire-cleanup', 'office-mouse',
    '4k-monitor', 'ergonomic-chair', 'desk-mat', 'desk-headphones', 'usb-hub-pro'
  ]);
  const serviceBookingPrices = new Map([
    ['monitor-calibration', 1400],
    ['desk-montage', 2100],
    ['desk-diagnostics', 800],
    ['ergonomic-tuning', 1800],
    ['wire-cleanup', 950],
    ['visit-package', 3200]
  ]);
  const serviceBookingSlots = new Set(['09:30 - 11:00', '11:30 - 13:00', '14:00 - 15:30', '16:30 - 18:00']);
  const serviceBookingEngineers = new Set(['Максим Савченко', 'Андрій Мельник', 'Ірина Коваль']);
  const fixedReturnTargets = new Set([
    'Home.page.html', 'Home.page.html#catalog', 'Store.page.html', 'Store.page.html#catalog',
    'Store.page.html#add-product', 'Cart.page.html', 'Orders.page.html', 'Profile.page.html',
    'Booking.page.html'
  ]);
  const currentScript = document.currentScript;

  document.addEventListener('click', (event) => {
    const target = event.target;
    const button = target instanceof Element ? target.closest('button') : null;
    if (!button) return;

    if (activeButtonLocks.has(button)) {
      event.preventDefault();
      event.stopImmediatePropagation();
      return;
    }
    if (button.disabled) return;

    const previousAriaDisabled = button.getAttribute('aria-disabled');
    const lock = {};
    activeButtonLocks.set(button, lock);
    button.classList.add('kvant-click-locked');
    button.setAttribute('aria-disabled', 'true');
    window.setTimeout(() => {
      if (activeButtonLocks.get(button) !== lock) return;
      activeButtonLocks.delete(button);
      button.classList.remove('kvant-click-locked');
      if (previousAriaDisabled === null) button.removeAttribute('aria-disabled');
      else button.setAttribute('aria-disabled', previousAriaDisabled);
    }, 1000);
  }, true);

  function initializeStorageMetadata() {
    const stored = localStorage.getItem(storageMetaKey);
    if (!stored) {
      localStorage.setItem(storageMetaKey, JSON.stringify({
        schemaVersion:storageSchemaVersion,
        initializedAt:new Date().toISOString()
      }));
      return;
    }

    const metadata = JSON.parse(stored);
    if (!metadata || !Number.isInteger(metadata.schemaVersion) || metadata.schemaVersion > storageSchemaVersion) {
      throw new Error('Unsupported KVANT local storage schema.');
    }
    if (metadata.schemaVersion < storageSchemaVersion) {
      localStorage.setItem(storageMetaKey, JSON.stringify({
        schemaVersion:storageSchemaVersion,
        initializedAt:metadata.initializedAt || new Date().toISOString(),
        migratedAt:new Date().toISOString()
      }));
    }
  }

  function readStoredJson(key, fallback) {
    const stored = localStorage.getItem(key);
    if (stored === null) return fallback;
    try {
      return JSON.parse(stored);
    } catch (error) {
      throw new Error(`Saved data for "${key}" is not valid JSON: ${error.message}`);
    }
  }

  function isObject(value) {
    return value !== null && typeof value === 'object' && !Array.isArray(value);
  }

  function isValidCartItem(item) {
    return isObject(item)
      && typeof item.id === 'string' && typeof item.name === 'string' && typeof item.type === 'string'
      && Number.isFinite(item.price) && item.price >= 0
      && Number.isInteger(item.quantity) && item.quantity >= 1 && item.quantity <= 10;
  }

  function isValidCustomProduct(item) {
    return isObject(item)
      && typeof item.id === 'string' && /^own-[a-f0-9]{32}$/.test(item.id)
      && typeof item.name === 'string' && item.name.trim().length >= 2 && item.name.length <= 80
      && typeof item.description === 'string' && item.description.trim().length >= 5 && item.description.length <= 240
      && Number.isFinite(item.price) && item.price > 0 && item.price <= 1000000000
      && typeof item.ownerEmail === 'string' && item.ownerEmail.length <= 254 && item.ownerEmail.includes('@')
      && typeof item.image === 'string' && item.image.length <= 160000
      && (!item.image || /^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(item.image))
      && typeof item.createdAt === 'string' && !Number.isNaN(Date.parse(item.createdAt));
  }

  function getCustomProducts() {
    const products = readStoredJson(customProductsKey, []);
    if (!Array.isArray(products) || products.length > 20 || !products.every(isValidCustomProduct)
      || new Set(products.map((product) => product.id)).size !== products.length) {
      throw new Error('Список власних товарів пошкоджений або має некоректний формат.');
    }
    return products;
  }

  function saveCustomProducts(products) {
    if (!Array.isArray(products) || products.length > 20 || !products.every(isValidCustomProduct)
      || new Set(products.map((product) => product.id)).size !== products.length) {
      throw new Error('Список власних товарів не відповідає підтримуваному формату або ліміту.');
    }
    localStorage.setItem(customProductsKey, JSON.stringify(products));
  }

  function isValidProductRequest(request) {
    return isObject(request)
      && typeof request.id === 'string' && /^own-[a-f0-9]{32}$/.test(request.id)
      && isValidCustomProduct(request.product) && request.product.id === request.id
      && request.ownerEmail === request.product.ownerEmail
      && typeof request.submittedAt === 'string' && !Number.isNaN(Date.parse(request.submittedAt))
      && typeof request.reviewAt === 'string' && Date.parse(request.reviewAt) > Date.parse(request.submittedAt);
  }

  function getProductRequests() {
    const requests = readStoredJson(productRequestsKey, []);
    if (!Array.isArray(requests) || requests.length > 20 || !requests.every(isValidProductRequest)
      || new Set(requests.map((request) => request.id)).size !== requests.length) {
      throw new Error('Збережені заявки на товари мають некоректний формат.');
    }
    return requests;
  }

  function isValidProductReviewNotification(notification) {
    return isObject(notification)
      && typeof notification.id === 'string' && /^own-[a-f0-9]{32}$/.test(notification.id)
      && typeof notification.ownerEmail === 'string' && notification.ownerEmail.length <= 254
      && notification.ownerEmail.includes('@')
      && typeof notification.productName === 'string' && notification.productName.length <= 80
      && (notification.outcome === 'approved' || notification.outcome === 'rejected')
      && typeof notification.reason === 'string' && notification.reason.length <= 240
      && typeof notification.createdAt === 'string' && !Number.isNaN(Date.parse(notification.createdAt));
  }

  function getProductReviewNotifications() {
    const notifications = readStoredJson(productReviewNotificationsKey, []);
    if (!Array.isArray(notifications) || notifications.length > 50
      || !notifications.every(isValidProductReviewNotification)) {
      throw new Error('Збережені сповіщення про перевірку товарів мають некоректний формат.');
    }
    return notifications;
  }

  function isValidServiceBooking(booking) {
    return isObject(booking)
      && typeof booking.id === 'string' && /^visit-[a-f0-9]{32}$/.test(booking.id)
      && serviceBookingPrices.has(booking.serviceId)
      && booking.price === serviceBookingPrices.get(booking.serviceId)
      && typeof booking.serviceName === 'string' && booking.serviceName.trim().length >= 2 && booking.serviceName.length <= 100
      && typeof booking.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(booking.date)
      && !Number.isNaN(Date.parse(`${booking.date}T12:00:00`))
      && serviceBookingSlots.has(booking.time)
      && serviceBookingEngineers.has(booking.engineer)
      && typeof booking.customerName === 'string' && booking.customerName.trim().length >= 5 && booking.customerName.length <= 80
      && typeof booking.phone === 'string' && /^\+[1-9]\d{7,14}$/.test(booking.phone)
      && typeof booking.city === 'string' && booking.city.trim().length >= 2 && booking.city.length <= 80
      && typeof booking.address === 'string' && booking.address.trim().length >= 5 && booking.address.length <= 180
      && typeof booking.notes === 'string' && booking.notes.length <= 240
      && typeof booking.ownerEmail === 'string' && booking.ownerEmail.length <= 254 && booking.ownerEmail.includes('@')
      && (booking.status === 'scheduled' || booking.status === 'completed' || booking.status === 'cancelled')
      && typeof booking.createdAt === 'string' && !Number.isNaN(Date.parse(booking.createdAt));
  }

  function getServiceBookings() {
    const bookings = readStoredJson(serviceBookingsKey, []);
    if (!Array.isArray(bookings) || bookings.length > 1000 || !bookings.every(isValidServiceBooking)
      || new Set(bookings.map((booking) => booking.id)).size !== bookings.length) {
      throw new Error('Збережені записи на виїзд майстра мають некоректний формат.');
    }
    return bookings;
  }

  function createServiceBooking(booking) {
    const session = getSession();
    if (!session || !booking || session.email.toLowerCase() !== String(booking.ownerEmail).toLowerCase()) {
      throw new Error('Увійдіть у свій акаунт, щоб записатися на виїзд майстра.');
    }
    if (!isValidServiceBooking(booking)) throw new Error('Перевірте дані запису на виїзд майстра.');
    const bookings = getServiceBookings();
    if (bookings.length >= 1000) throw new Error('Досягнуто ліміту збережених записів.');
    if (bookings.some((item) => item.id === booking.id)) throw new Error('Цей запис уже існує.');
    if (bookings.some((item) => item.status === 'scheduled' && item.date === booking.date
      && item.time === booking.time && item.engineer === booking.engineer)) {
      throw new Error('Цей час у вибраного майстра щойно зайняли. Оберіть інший слот.');
    }
    localStorage.setItem(serviceBookingsKey, JSON.stringify([...bookings, booking]));
    window.dispatchEvent(new Event('kvant-service-bookings-updated'));
  }

  function submitCustomProduct(product) {
    if (!isValidCustomProduct(product)) throw new Error('Дані товару мають некоректний формат.');
    const session = getSession();
    if (!session || session.email.toLowerCase() !== product.ownerEmail.toLowerCase()) {
      throw new Error('Увійдіть у свій акаунт, щоб надіслати заявку на товар.');
    }
    const products = getCustomProducts();
    const requests = getProductRequests();
    if (products.length + requests.length >= 20) {
      throw new Error('Досягнуто ліміту: можна мати до 20 опублікованих товарів і заявок на перевірці.');
    }
    if (products.some((item) => item.id === product.id) || requests.some((item) => item.id === product.id)) {
      throw new Error('Товар із таким ідентифікатором уже існує.');
    }
    const submittedAt = new Date();
    const request = {
      id:product.id,
      product,
      ownerEmail:product.ownerEmail,
      submittedAt:submittedAt.toISOString(),
      reviewAt:new Date(submittedAt.getTime() + 90 * 1000).toISOString()
    };
    localStorage.setItem(productRequestsKey, JSON.stringify([...requests, request]));
    window.dispatchEvent(new Event('kvant-product-reviews-updated'));
  }

  function cancelProductRequest(id, ownerEmail) {
    const session = getSession();
    if (!session || session.email.toLowerCase() !== String(ownerEmail).toLowerCase()) return false;
    const requests = getProductRequests();
    const request = requests.find((item) => item.id === id);
    if (!request || request.ownerEmail.toLowerCase() !== String(ownerEmail).toLowerCase()) return false;
    localStorage.setItem(productRequestsKey, JSON.stringify(requests.filter((item) => item.id !== id)));
    window.dispatchEvent(new Event('kvant-product-reviews-updated'));
    return true;
  }

  function dismissProductReviewNotification(id, ownerEmail) {
    const session = getSession();
    if (!session || session.email.toLowerCase() !== String(ownerEmail).toLowerCase()) return false;
    const notifications = getProductReviewNotifications();
    const nextNotifications = notifications.filter((item) => item.id !== id
      || item.ownerEmail.toLowerCase() !== String(ownerEmail).toLowerCase());
    if (nextNotifications.length === notifications.length) return false;
    localStorage.setItem(productReviewNotificationsKey, JSON.stringify(nextNotifications));
    window.dispatchEvent(new Event('kvant-product-reviews-updated'));
    return true;
  }

  function evaluateCustomProduct(product) {
    const text = `${product.name} ${product.description}`
      .normalize('NFKC')
      .toLocaleLowerCase('uk-UA')
      .replace(/[’`]/g, "'")
      .replace(/ё/g, 'е');
    const latinWords = text.match(/[a-z0-9]+/g) || [];
    const containsTerm = (term) => {
      if (/[\u0400-\u04ff]/.test(term) || term.includes(' ') || term.includes('-')) return text.includes(term);
      return latinWords.some((word) => word === term || word === `${term}s` || word === `${term}es`
        || (term.length >= 5 && word.startsWith(term)));
    };
    const restrictedTerms = [
      'weapon', 'firearm', 'gun', 'pistol', 'rifle', 'ammunition', 'explosive', 'bomb',
      'наркот', 'кокаїн', 'героїн', 'метамфет', 'фентаніл', 'вибухів', 'вибухов'
    ];
    if (restrictedTerms.some(containsTerm)) {
      return { approved:false, reason:'Опис містить заборонені або небезпечні категорії товарів.' };
    }

    const relevantTerms = [
      'комп’ют', "комп'ют", 'компьютер', 'ноутбук', 'laptop', 'notebook', 'desktop', 'pc',
      'монітор', 'monitor', 'диспле', 'display', 'екран', 'screen', 'клавіатур', 'keyboard',
      'миша', 'миш', 'mouse', 'навуш', 'headphone', 'earbud', 'гарнітур', 'headset',
      'мікрофон', 'microphone', 'колонк', 'speaker', 'аудіо', 'audio', 'камер', 'camera',
      'вебкам', 'webcam', 'принтер', 'printer', 'сканер', 'scanner', 'роутер', 'router',
      'маршрутизатор', 'wi-fi', 'wifi', 'мереж', 'network', 'кабель', 'cable', 'usb', 'hdmi',
      'адаптер', 'adapter', 'перехідник', 'заряд', 'charger', 'блок живлен', 'power supply',
      'ssd', 'hdd', 'накопичувач', 'storage', 'пам’ят', "пам'ят", 'memory', 'оперативн', 'ram',
      'відеокарт', 'видеокарт', 'graphics card', 'gpu', 'cpu', 'процесор', 'processor',
      'материнськ', 'motherboard', 'смартфон', 'smartphone', 'телефон', 'phone', 'планшет',
      'tablet', 'годинник', 'smartwatch', 'гаджет', 'електрон', 'electronics', 'технік',
      'technology', 'технолог', 'акумулятор', 'battery', 'power bank', 'powerbank', 'ремонт',
      'repair', 'діагностик', 'diagnostic', 'налаштуван', 'setup', 'монтаж', 'installation',
      'підключ', 'connect', 'ергоном', 'ergonomic', 'офісн', 'office', 'крісл', 'chair',
      'стіл', 'desk', 'підставк', 'stand', 'органайзер', 'organizer', 'килимок', 'desk mat',
      'ламп', 'lamp', 'освітлен', 'lighting', 'бездротов', 'wireless', 'bluetooth', 'ethernet'
    ];
    if (!relevantTerms.some(containsTerm)) {
      return {
        approved:false,
        reason:'Товар не відповідає тематиці техніки, робочого простору або пов’язаних послуг.'
      };
    }
    return { approved:true, reason:'' };
  }

  function saveProductReviewState(products, requests, notifications) {
    if (!Array.isArray(products) || products.length > 20 || !products.every(isValidCustomProduct)
      || new Set(products.map((product) => product.id)).size !== products.length
      || !Array.isArray(requests) || requests.length > 20 || !requests.every(isValidProductRequest)
      || new Set(requests.map((request) => request.id)).size !== requests.length
      || !Array.isArray(notifications) || notifications.length > 50
      || !notifications.every(isValidProductReviewNotification)) {
      throw new Error('Не вдалося зберегти результат перевірки: дані мають некоректний формат.');
    }
    const values = [
      [customProductsKey, products],
      [productRequestsKey, requests],
      [productReviewNotificationsKey, notifications]
    ];
    const previousValues = values.map(([key]) => [key, localStorage.getItem(key)]);
    try {
      values.forEach(([key, value]) => localStorage.setItem(key, JSON.stringify(value)));
    } catch (error) {
      try {
        previousValues.forEach(([key, value]) => {
          if (value === null) localStorage.removeItem(key);
          else localStorage.setItem(key, value);
        });
      } catch (rollbackError) {
        throw new Error(`Не вдалося зберегти перевірку (${error.message}), а відновлення попередніх даних неповне (${rollbackError.message}).`);
      }
      throw new Error(`Не вдалося зберегти перевірку товару; попередні дані відновлено. ${error.message}`);
    }
  }

  function processDueProductReviews() {
    const requests = getProductRequests();
    const now = Date.now();
    const dueRequests = requests.filter((request) => Date.parse(request.reviewAt) <= now);
    if (dueRequests.length === 0) return false;

    const dueIds = new Set(dueRequests.map((request) => request.id));
    const products = getCustomProducts();
    const notifications = getProductReviewNotifications();
    const remainingRequests = requests.filter((request) => !dueIds.has(request.id));
    const newNotifications = [];
    let publishedAny = false;

    dueRequests.forEach((request) => {
      const result = evaluateCustomProduct(request.product);
      if (result.approved && !products.some((item) => item.id === request.id)) {
        products.push(request.product);
        publishedAny = true;
      } else if (result.approved) {
        result.approved = false;
        result.reason = 'Товар із таким ідентифікатором уже опубліковано.';
      }
      newNotifications.push({
        id:request.id,
        ownerEmail:request.ownerEmail,
        productName:request.product.name,
        outcome:result.approved ? 'approved' : 'rejected',
        reason:result.reason,
        createdAt:new Date(now).toISOString()
      });
    });

    saveProductReviewState(products, remainingRequests, [...notifications, ...newNotifications].slice(-50));
    window.dispatchEvent(new Event('kvant-product-reviews-updated'));
    if (publishedAny) window.dispatchEvent(new Event('kvant-custom-products-updated'));
    return true;
  }

  function isCustomProductId(id) {
    return typeof id === 'string' && /^own-[a-f0-9]{32}$/.test(id)
      && getCustomProducts().some((product) => product.id === id);
  }

  function isStoreProductId(id) {
    return storeProductIds.has(id) || isCustomProductId(id);
  }

  function isHomeProductId(id) {
    return homeProductIds.has(id) || isCustomProductId(id);
  }

  function isAllowedPendingProduct(action) {
    if (!action || action.type !== 'add-to-cart'
      || !Number.isFinite(Number(action.price)) || Number(action.price) <= 0) return false;
    if (homeProductIds.has(action.id) || storeProductIds.has(action.id)) return true;
    const customProduct = /^own-[a-f0-9]{32}$/.test(action.id)
      ? getCustomProducts().find((product) => product.id === action.id)
      : null;
    return Boolean(customProduct && customProduct.price === Number(action.price));
  }

  function isValidBackupData(data) {
    if (!isObject(data) || !Array.isArray(data.users) || !Array.isArray(data.cart)) return false;
    if (data.customProducts !== undefined
      && (!Array.isArray(data.customProducts) || data.customProducts.length > 20
        || !data.customProducts.every(isValidCustomProduct)
        || new Set(data.customProducts.map((product) => product.id)).size !== data.customProducts.length)) return false;
    if (data.productRequests !== undefined
      && (!Array.isArray(data.productRequests) || data.productRequests.length > 20
        || !data.productRequests.every(isValidProductRequest)
        || new Set(data.productRequests.map((request) => request.id)).size !== data.productRequests.length)) return false;
    if (data.productReviewNotifications !== undefined
      && (!Array.isArray(data.productReviewNotifications) || data.productReviewNotifications.length > 50
        || !data.productReviewNotifications.every(isValidProductReviewNotification))) return false;
    if (data.serviceBookings !== undefined
      && (!Array.isArray(data.serviceBookings) || data.serviceBookings.length > 1000
        || !data.serviceBookings.every(isValidServiceBooking)
        || new Set(data.serviceBookings.map((booking) => booking.id)).size !== data.serviceBookings.length)) return false;
    if (data.profile !== null && (!isObject(data.profile)
      || !['name', 'phone', 'address', 'apartment'].every((key) => typeof data.profile[key] === 'string'))) return false;
    if (!data.users.every((user) => isObject(user)
      && ['name', 'email', 'phone', 'salt', 'passwordHash'].every((key) => typeof user[key] === 'string' && user[key].length > 0))) return false;
    if (!data.cart.every(isValidCartItem)) return false;
    if (data.lastOrder !== null && (!isObject(data.lastOrder)
      || typeof data.lastOrder.number !== 'string'
      || !Array.isArray(data.lastOrder.items) || !data.lastOrder.items.every(isValidCartItem)
      || typeof data.lastOrder.name !== 'string' || typeof data.lastOrder.phone !== 'string'
      || typeof data.lastOrder.address !== 'string' || typeof data.lastOrder.delivery !== 'string'
      || typeof data.lastOrder.payment !== 'string' || typeof data.lastOrder.time !== 'string'
      || !Number.isFinite(data.lastOrder.subtotal) || !Number.isFinite(data.lastOrder.discount)
      || !Number.isFinite(data.lastOrder.total)
      || typeof data.lastOrder.createdAt !== 'string')) return false;
    return true;
  }

  function createBackup() {
    const data = {
      users:readStoredJson(usersKey, []),
      profile:readStoredJson(profileKey, null),
      cart:readStoredJson(cartKey, []),
      customProducts:getCustomProducts(),
      productRequests:getProductRequests(),
      productReviewNotifications:getProductReviewNotifications(),
      serviceBookings:getServiceBookings(),
      lastOrder:readStoredJson(lastOrderKey, null)
    };
    if (!isValidBackupData(data)) throw new Error('KVANT browser data has an unexpected structure and cannot be backed up safely.');
    return {
      format:backupFormat,
      schemaVersion:backupSchemaVersion,
      createdAt:new Date().toISOString(),
      data
    };
  }

  function restoreBackup(backup) {
    if (!isObject(backup) || backup.format !== backupFormat
      || backup.schemaVersion !== backupSchemaVersion || !isValidBackupData(backup.data)) {
      throw new Error('This is not a valid or supported KVANT backup file.');
    }

    const values = [
      [usersKey, backup.data.users],
      [profileKey, backup.data.profile],
      [cartKey, backup.data.cart],
      [lastOrderKey, backup.data.lastOrder]
    ];
    if (backup.data.customProducts !== undefined) values.push([customProductsKey, backup.data.customProducts]);
    if (backup.data.productRequests !== undefined) values.push([productRequestsKey, backup.data.productRequests]);
    if (backup.data.productReviewNotifications !== undefined) {
      values.push([productReviewNotificationsKey, backup.data.productReviewNotifications]);
    }
    if (backup.data.serviceBookings !== undefined) values.push([serviceBookingsKey, backup.data.serviceBookings]);
    const rollbackKeys = [...backupKeys, sessionKey, storageMetaKey];
    const previousValues = rollbackKeys.map((key) => [key, localStorage.getItem(key)]);
    try {
      values.forEach(([key, value]) => {
        if (value === null) localStorage.removeItem(key);
        else localStorage.setItem(key, JSON.stringify(value));
      });
      localStorage.removeItem(sessionKey);
      localStorage.setItem(storageMetaKey, JSON.stringify({
        schemaVersion:storageSchemaVersion,
        initializedAt:new Date().toISOString(),
        restoredAt:new Date().toISOString()
      }));
    } catch (error) {
      try {
        previousValues.forEach(([key, value]) => {
          if (value === null) localStorage.removeItem(key);
          else localStorage.setItem(key, value);
        });
      } catch (rollbackError) {
        throw new Error(`Backup restore failed (${error.message}) and rollback was incomplete (${rollbackError.message}).`);
      }
      throw new Error(`Backup restore failed; previous data was restored. ${error.message}`);
    }
  }

  function readCookie(name) {
    const prefix = `${name}=`;
    const entry = document.cookie.split(';').map((part) => part.trim()).find((part) => part.startsWith(prefix));
    if (!entry) return '';
    try {
      return decodeURIComponent(entry.slice(prefix.length));
    } catch (error) {
      console.warn('Unable to decode the KVANT cookie preference.', error);
      return '';
    }
  }

  function getCookieChoice() {
    const cookieChoice = readCookie(consentKey);
    if (cookieChoice === 'accepted' || cookieChoice === 'rejected') return cookieChoice;
    try {
      const stored = localStorage.getItem(consentFallbackKey);
      if (!stored) return '';
      const fallback = JSON.parse(stored);
      return fallback && (fallback.choice === 'accepted' || fallback.choice === 'rejected')
        && Number.isFinite(fallback.expiresAt) && fallback.expiresAt > Date.now()
        ? fallback.choice
        : '';
    } catch (error) {
      console.error('Unable to read the KVANT cookie preference.', error);
      return '';
    }
  }

  function saveCookieChoice(choice) {
    const secure = window.location.protocol === 'https:' ? '; Secure' : '';
    try {
      document.cookie = `${consentKey}=${encodeURIComponent(choice)}; Max-Age=31536000; Path=/; SameSite=Lax${secure}`;
      if (readCookie(consentKey) === choice) {
        try {
          localStorage.removeItem(consentFallbackKey);
        } catch (error) {
          console.warn('Unable to remove the fallback cookie preference.', error);
        }
        return true;
      }
    } catch (error) {
      console.warn('Cookie storage is unavailable; trying browser storage for this preference.', error);
    }

    try {
      localStorage.setItem(consentFallbackKey, JSON.stringify({
        choice,
        expiresAt:Date.now() + 31536000000
      }));
      return true;
    } catch (error) {
      console.error('Unable to save the KVANT cookie preference.', error);
      return false;
    }
  }

  function mountCookieConsent() {
    const style = document.createElement('style');
    style.textContent = `
      .kvant-cookie-banner { position:fixed; z-index:10000; right:16px; bottom:16px; width:min(440px, calc(100vw - 32px)); padding:16px; border:1px solid #e5e3de; border-radius:10px; background:#fff; color:#202124; box-shadow:0 10px 32px rgba(0,0,0,.18); font:14px/1.5 "Segoe UI",Arial,sans-serif; }
      button.kvant-click-locked { opacity:.62 !important; cursor:wait !important; }
      .kvant-cookie-banner[hidden] { display:none; }
      .kvant-cookie-banner h2 { margin:0 0 6px; font-size:16px; }
      .kvant-cookie-banner p { margin:0 0 12px; color:#555; }
      .kvant-cookie-actions { display:flex; flex-wrap:wrap; gap:8px; }
      .kvant-cookie-actions button { min-height:36px; border:1px solid #a20a27; border-radius:5px; padding:0 12px; background:#a20a27; color:#fff; font:600 13px "Segoe UI",Arial,sans-serif; cursor:pointer; }
      .kvant-cookie-actions button[data-choice="rejected"] { background:#fff; color:#a20a27; }
      .kvant-cookie-banner button:focus-visible { outline:2px solid #202124; outline-offset:2px; }
      @media (max-width:480px) { .kvant-cookie-banner { right:8px; bottom:8px; width:calc(100vw - 16px); padding:13px; } }
    `;
    document.head.appendChild(style);

    const banner = document.createElement('section');
    banner.className = 'kvant-cookie-banner';
    banner.setAttribute('role', 'dialog');
    banner.setAttribute('aria-labelledby', 'kvant-cookie-title');
    banner.setAttribute('aria-describedby', 'kvant-cookie-description');
    banner.innerHTML = `
      <h2 id="kvant-cookie-title">Cookie-файли та збереження даних</h2>
      <p id="kvant-cookie-description">Зараз KVANT не використовує аналітичні чи рекламні cookies. Вибір Accept/Reject зберігається на рік; акаунт, кошик, замовлення й власні товари зберігаються у цьому браузері. Для довготривалого збереження завантажуйте резервну копію з профілю.</p>
      <div class="kvant-cookie-actions">
        <button type="button" data-choice="accepted">Прийняти cookies (Accept)</button>
        <button type="button" data-choice="rejected">Відхилити необов’язкові (Reject)</button>
      </div>
    `;
    const savedChoice = getCookieChoice();
    banner.hidden = Boolean(savedChoice);
    banner.querySelectorAll('[data-choice]').forEach((button) => {
      button.addEventListener('click', () => {
        if (!saveCookieChoice(button.dataset.choice)) {
          let message = banner.querySelector('.kvant-cookie-error');
          if (!message) {
            message = document.createElement('p');
            message.className = 'kvant-cookie-error';
            message.setAttribute('role', 'alert');
            banner.appendChild(message);
          }
          message.textContent = 'Не вдалося зберегти вибір у браузері. Перевірте налаштування сховища.';
          return;
        }
        banner.hidden = true;
      });
    });
    document.body.appendChild(banner);
  }

  try {
    initializeStorageMetadata();
  } catch (error) {
    console.error('KVANT local data could not be initialized.', error);
  }
  document.addEventListener('DOMContentLoaded', mountCookieConsent, { once:true });

  function getSession() {
    const stored = localStorage.getItem(sessionKey);
    if (!stored) return null;
    try {
      const session = JSON.parse(stored);
      return session && typeof session.name === 'string' && session.name.trim()
        && typeof session.email === 'string' && session.email.trim()
        ? session
        : null;
    } catch {
      return null;
    }
  }

  function isAllowedReturnTarget(target) {
    if (fixedReturnTargets.has(target)) return true;
    const serviceBookingMatch = /^Booking\.page\.html#service=([a-z0-9-]+)$/.exec(target);
    if (serviceBookingMatch) return serviceBookingPrices.has(serviceBookingMatch[1]);
    const match = /^(Home|Store)\.page\.html#(add|details)=([a-z0-9-]+)$/.exec(target);
    if (!match) return false;
    const [, page, action, itemId] = match;
    if (action === 'details') return page === 'Store' && isStoreProductId(itemId);
    return page === 'Home' ? isHomeProductId(itemId) : isStoreProductId(itemId);
  }

  function setReturnTarget(target) {
    sessionStorage.setItem(returnToKey, isAllowedReturnTarget(target) ? target : 'Home.page.html');
  }

  function setPendingAction(action) {
    if (!isAllowedPendingProduct(action)) {
      sessionStorage.removeItem(pendingActionKey);
      return;
    }
    sessionStorage.setItem(pendingActionKey, JSON.stringify({ type:action.type, id:action.id, price:Number(action.price) }));
  }

  function consumePendingAction() {
    const stored = sessionStorage.getItem(pendingActionKey);
    sessionStorage.removeItem(pendingActionKey);
    if (!stored) return null;
    try {
      const action = JSON.parse(stored);
      return isAllowedPendingProduct(action)
        ? { type:action.type, id:action.id, price:Number(action.price) }
        : null;
    } catch {
      return null;
    }
  }

  function requireAuth(returnTo, reason, pendingAction) {
    if (getSession()) return true;
    setReturnTarget(returnTo);
    setPendingAction(pendingAction);
    if (reason) sessionStorage.setItem(reasonKey, reason);
    window.location.href = 'Auth.page.html';
    return false;
  }

  function consumeReturnTarget() {
    const target = sessionStorage.getItem(returnToKey);
    sessionStorage.removeItem(returnToKey);
    return isAllowedReturnTarget(target) ? target : 'Home.page.html';
  }

  function clearPendingAuth() {
    sessionStorage.removeItem(returnToKey);
    sessionStorage.removeItem(reasonKey);
    sessionStorage.removeItem(pendingActionKey);
  }

  function completeAuthentication() {
    const target = consumeReturnTarget();
    sessionStorage.removeItem(reasonKey);
    window.location.replace(target);
  }

  function deleteCurrentAccount() {
    const session = getSession();
    if (!session) throw new Error('No active account session.');
    const storedUsers = localStorage.getItem(usersKey) || '[]';
    const users = JSON.parse(storedUsers);
    if (!Array.isArray(users)) throw new Error('Invalid local account list.');
    localStorage.setItem(usersKey, JSON.stringify(users.filter((user) => user.email !== session.email)));
    localStorage.removeItem(sessionKey);
    localStorage.removeItem('kvant-profile');
  }

  const base32Alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  const totpStepMilliseconds = 30000;

  function encodeBase32(bytes) {
    let output = '';
    let buffer = 0;
    let bits = 0;
    bytes.forEach((byte) => {
      buffer = (buffer << 8) | byte;
      bits += 8;
      while (bits >= 5) {
        bits -= 5;
        output += base32Alphabet[(buffer >> bits) & 31];
        buffer &= (1 << bits) - 1;
      }
    });
    if (bits > 0) output += base32Alphabet[(buffer << (5 - bits)) & 31];
    return output;
  }

  function decodeBase32(secret) {
    const normalized = String(secret).replace(/\s/g, '').replace(/=+$/, '').toUpperCase();
    if (normalized.length < 16 || normalized.length > 64 || !/^[A-Z2-7]+$/.test(normalized)) {
      throw new Error('The authenticator key is invalid.');
    }
    const bytes = [];
    let buffer = 0;
    let bits = 0;
    for (const character of normalized) {
      buffer = (buffer << 5) | base32Alphabet.indexOf(character);
      bits += 5;
      if (bits >= 8) {
        bits -= 8;
        bytes.push((buffer >> bits) & 255);
        buffer &= (1 << bits) - 1;
      }
    }
    return Uint8Array.from(bytes);
  }

  function generateTwoFactorSecret() {
    if (!window.crypto || !window.crypto.getRandomValues) throw new Error('Secure random generation is unavailable.');
    return encodeBase32(window.crypto.getRandomValues(new Uint8Array(20)));
  }

  async function totpCodeForCounter(secret, counter) {
    if (!window.crypto || !window.crypto.subtle) throw new Error('Secure browser cryptography is unavailable.');
    const key = await window.crypto.subtle.importKey('raw', decodeBase32(secret), {
      name:'HMAC',
      hash:'SHA-1'
    }, false, ['sign']);
    const counterBytes = new Uint8Array(8);
    let remaining = counter;
    for (let index = counterBytes.length - 1; index >= 0; index -= 1) {
      counterBytes[index] = remaining % 256;
      remaining = Math.floor(remaining / 256);
    }
    const digest = new Uint8Array(await window.crypto.subtle.sign('HMAC', key, counterBytes));
    const offset = digest[digest.length - 1] & 15;
    const binary = (
      ((digest[offset] & 127) << 24)
      | (digest[offset + 1] << 16)
      | (digest[offset + 2] << 8)
      | digest[offset + 3]
    ) >>> 0;
    return String(binary % 1000000).padStart(6, '0');
  }

  function constantTimeTextEqual(left, right) {
    let difference = left.length ^ right.length;
    const length = Math.max(left.length, right.length);
    for (let index = 0; index < length; index += 1) {
      difference |= (left.charCodeAt(index) || 0) ^ (right.charCodeAt(index) || 0);
    }
    return difference === 0;
  }

  async function findMatchingTotpCounter(secret, code) {
    const normalizedCode = String(code).replace(/\s/g, '');
    if (!/^\d{6}$/.test(normalizedCode)) return null;
    const currentCounter = Math.floor(Date.now() / totpStepMilliseconds);
    let matchedCounter = null;
    for (const offset of [0, -1, 1]) {
      const counter = currentCounter + offset;
      if (counter < 0) continue;
      const expectedCode = await totpCodeForCounter(secret, counter);
      if (constantTimeTextEqual(normalizedCode, expectedCode)) matchedCounter = counter;
    }
    return matchedCounter;
  }

  function readAuthUsers() {
    const users = readStoredJson(usersKey, []);
    if (!Array.isArray(users)) throw new Error('The local account list is invalid.');
    return users;
  }

  function findAuthUserIndex(users, email) {
    const normalizedEmail = String(email).trim().toLowerCase();
    return users.findIndex((user) => isObject(user)
      && typeof user.email === 'string'
      && user.email.trim().toLowerCase() === normalizedEmail);
  }

  function getEnabledTwoFactorRecord(user) {
    if (!isObject(user.twoFactor) || user.twoFactor.enabled !== true) return null;
    decodeBase32(user.twoFactor.secret);
    return user.twoFactor;
  }

  function getTwoFactorStatus() {
    const session = getSession();
    if (!session) throw new Error('No active account session.');
    const users = readAuthUsers();
    const index = findAuthUserIndex(users, session.email);
    if (index < 0) throw new Error('The signed-in account was not found.');
    return { enabled:Boolean(getEnabledTwoFactorRecord(users[index])) };
  }

  function requiresTwoFactorForAccount(email) {
    const users = readAuthUsers();
    const index = findAuthUserIndex(users, email);
    if (index < 0) throw new Error('The account was not found.');
    return Boolean(getEnabledTwoFactorRecord(users[index]));
  }

  async function enableTwoFactor(secret, code) {
    const session = getSession();
    if (!session) throw new Error('No active account session.');
    const normalizedSecret = String(secret).replace(/\s/g, '').toUpperCase();
    decodeBase32(normalizedSecret);
    const users = readAuthUsers();
    const index = findAuthUserIndex(users, session.email);
    if (index < 0) throw new Error('The signed-in account was not found.');
    if (getEnabledTwoFactorRecord(users[index])) throw new Error('Two-step verification is already enabled.');
    const counter = await findMatchingTotpCounter(normalizedSecret, code);
    if (counter === null) return false;
    users[index] = {
      ...users[index],
      twoFactor:{ enabled:true, secret:normalizedSecret, enabledAt:new Date().toISOString(), lastAcceptedCounter:counter }
    };
    localStorage.setItem(usersKey, JSON.stringify(users));
    return true;
  }

  async function verifyTwoFactorForLogin(email, code) {
    const users = readAuthUsers();
    const index = findAuthUserIndex(users, email);
    if (index < 0) return false;
    const record = getEnabledTwoFactorRecord(users[index]);
    if (!record) return false;
    const counter = await findMatchingTotpCounter(record.secret, code);
    const lastAcceptedCounter = Number.isSafeInteger(record.lastAcceptedCounter) ? record.lastAcceptedCounter : -1;
    if (counter === null || counter <= lastAcceptedCounter) return false;
    users[index] = {
      ...users[index],
      twoFactor:{ ...record, lastAcceptedCounter:counter }
    };
    localStorage.setItem(usersKey, JSON.stringify(users));
    return true;
  }

  async function disableTwoFactor(code) {
    const session = getSession();
    if (!session) throw new Error('No active account session.');
    const users = readAuthUsers();
    const index = findAuthUserIndex(users, session.email);
    if (index < 0) throw new Error('The signed-in account was not found.');
    const record = getEnabledTwoFactorRecord(users[index]);
    if (!record) return false;
    const counter = await findMatchingTotpCounter(record.secret, code);
    const lastAcceptedCounter = Number.isSafeInteger(record.lastAcceptedCounter) ? record.lastAcceptedCounter : -1;
    if (counter === null || counter <= lastAcceptedCounter) return false;
    const updatedUser = { ...users[index] };
    delete updatedUser.twoFactor;
    users[index] = updatedUser;
    localStorage.setItem(usersKey, JSON.stringify(users));
    return true;
  }

  window.KvantAuth = {
    getSession,
    isAuthenticated: () => Boolean(getSession()),
    setReturnTarget,
    requireAuth,
    consumePendingAction,
    consumePendingReason: () => {
      const reason = sessionStorage.getItem(reasonKey);
      sessionStorage.removeItem(reasonKey);
      return reason || '';
    },
    clearPendingAuth,
    completeAuthentication,
    deleteCurrentAccount,
    generateTwoFactorSecret,
    getTwoFactorStatus,
    requiresTwoFactorForAccount,
    enableTwoFactor,
    verifyTwoFactorForLogin,
    disableTwoFactor
  };
  window.KvantCatalog = {
    getCustomProducts,
    saveCustomProducts,
    getProductRequests,
    getProductReviewNotifications,
    submitCustomProduct,
    cancelProductRequest,
    dismissProductReviewNotification,
    processDueProductReviews
  };
  window.KvantBookings = { getServiceBookings, createServiceBooking };
  window.KvantStorage = { createBackup, restoreBackup, backupFormat, backupSchemaVersion };

  function runDueProductReviews() {
    try {
      processDueProductReviews();
    } catch (error) {
      console.error('Unable to process pending KVANT product reviews.', error);
    }
  }
  runDueProductReviews();
  window.setInterval(runDueProductReviews, 5000);

  if (currentScript && currentScript.dataset.requireAuth !== undefined) {
    document.documentElement.style.visibility = 'hidden';
    if (getSession()) {
      document.documentElement.style.visibility = '';
    } else {
      setReturnTarget(currentScript.dataset.returnTo || 'Home.page.html');
      sessionStorage.setItem(reasonKey, currentScript.dataset.authReason || 'Ця сторінка доступна лише після входу.');
      window.location.replace('Auth.page.html');
    }
  }
})();
