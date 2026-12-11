(function () {
  'use strict';

  const L = window.VenceLogic;
  const LOCAL_STORAGE_KEY = 'vencealert_db_v1';

  const state = {
    mode: 'checking', // 'server' | 'local'
    products: [],
    settings: { ...L.DEFAULT_SETTINGS },
    filters: {
      search: '',
      statusFilter: 'all',
      categoryFilter: 'all',
      sortBy: 'expiration_asc'
    },
    alertDetailsExpanded: true,
    notifiedKeys: new Set()
  };

  // DOM References
  const els = {
    storageBadge: document.getElementById('storageBadge'),
    bellBtn: document.getElementById('bellBtn'),
    bellCount: document.getElementById('bellCount'),
    settingsBtn: document.getElementById('settingsBtn'),
    addProductBtn: document.getElementById('addProductBtn'),
    emptyAddBtn: document.getElementById('emptyAddBtn'),

    alertPanel: document.getElementById('alertPanel'),
    alertSummaryHeading: document.getElementById('alertSummaryHeading'),
    alertSummarySub: document.getElementById('alertSummarySub'),
    alertItemsList: document.getElementById('alertItemsList'),
    toggleAlertListBtn: document.getElementById('toggleAlertListBtn'),
    testAlertInlineBtn: document.getElementById('testAlertInlineBtn'),

    statTotal: document.getElementById('statTotal'),
    statExpired: document.getElementById('statExpired'),
    statCritical: document.getElementById('statCritical'),
    statWarning: document.getElementById('statWarning'),
    statOk: document.getElementById('statOk'),
    statCriticalHint: document.getElementById('statCriticalHint'),
    statWarningHint: document.getElementById('statWarningHint'),
    statCards: document.querySelectorAll('.stat-card'),

    searchInput: document.getElementById('searchInput'),
    categoryFilter: document.getElementById('categoryFilter'),
    sortSelect: document.getElementById('sortSelect'),
    statusPills: document.getElementById('statusPills'),

    exportCsvBtn: document.getElementById('exportCsvBtn'),
    exportJsonBtn: document.getElementById('exportJsonBtn'),
    importJsonInput: document.getElementById('importJsonInput'),
    seedDemoBtn: document.getElementById('seedDemoBtn'),

    resultsCount: document.getElementById('resultsCount'),
    todayLabel: document.getElementById('todayLabel'),
    productsTbody: document.getElementById('productsTbody'),
    emptyState: document.getElementById('emptyState'),
    emptyMessage: document.getElementById('emptyMessage'),

    productModal: document.getElementById('productModal'),
    productModalTitle: document.getElementById('productModalTitle'),
    productForm: document.getElementById('productForm'),
    productId: document.getElementById('productId'),
    productName: document.getElementById('productName'),
    productCategory: document.getElementById('productCategory'),
    productBatch: document.getElementById('productBatch'),
    productQuantity: document.getElementById('productQuantity'),
    productUnit: document.getElementById('productUnit'),
    productEntryDate: document.getElementById('productEntryDate'),
    productAlertDays: document.getElementById('productAlertDays'),
    calcFromEntry: document.getElementById('calcFromEntry'),
    productExpirationDate: document.getElementById('productExpirationDate'),
    customYears: document.getElementById('customYears'),
    customMonths: document.getElementById('customMonths'),
    customDays: document.getElementById('customDays'),
    applyCustomDurationBtn: document.getElementById('applyCustomDurationBtn'),
    expirationPreview: document.getElementById('expirationPreview'),
    productNotes: document.getElementById('productNotes'),
    formErrorBox: document.getElementById('formErrorBox'),

    settingsModal: document.getElementById('settingsModal'),
    settingsForm: document.getElementById('settingsForm'),
    settingDefaultAlertDays: document.getElementById('settingDefaultAlertDays'),
    settingCriticalDays: document.getElementById('settingCriticalDays'),
    settingSoundEnabled: document.getElementById('settingSoundEnabled'),
    settingBrowserNotifications: document.getElementById('settingBrowserNotifications'),
    notifPermissionText: document.getElementById('notifPermissionText'),
    requestNotifBtn: document.getElementById('requestNotifBtn'),
    testNotifBtn: document.getElementById('testNotifBtn'),

    toastContainer: document.getElementById('toastContainer')
  };

  function generateId() {
    if (window.crypto && typeof window.crypto.randomUUID === 'function') {
      return window.crypto.randomUUID();
    }
    return 'id-' + Date.now() + '-' + Math.random().toString(16).slice(2);
  }

  function createSampleProducts() {
    const today = L.getTodayISO();
    const nowIso = new Date().toISOString();
    return [
      {
        id: generateId(),
        name: 'Papas fritas clásicas (Bolsa 150g)',
        category: 'Snacks y Papas',
        quantity: 24,
        unit: 'bolsas',
        entryDate: today,
        expirationDate: L.addDurationToDate(today, { years: 1 }),
        alertDaysBefore: 30,
        batch: 'LOT-PF-2026A',
        notes: 'Vencimiento estándar de 1 año en estante seco.',
        acknowledgedAt: null,
        createdAt: nowIso,
        updatedAt: nowIso
      },
      {
        id: generateId(),
        name: 'Papas fritas sabor BBQ (Familiar)',
        category: 'Snacks y Papas',
        quantity: 15,
        unit: 'bolsas',
        entryDate: today,
        expirationDate: L.addDurationToDate(today, { years: 2 }),
        alertDaysBefore: 45,
        batch: 'LOT-BBQ-2026B',
        notes: 'Empaque sellado larga duración (2 años).',
        acknowledgedAt: null,
        createdAt: nowIso,
        updatedAt: nowIso
      },
      {
        id: generateId(),
        name: 'Papas fritas onduladas crema y cebolla',
        category: 'Snacks y Papas',
        quantity: 8,
        unit: 'bolsas',
        entryDate: L.addDurationToDate(today, { days: -350 }),
        expirationDate: L.addDurationToDate(today, { days: 12 }),
        alertDaysBefore: 30,
        batch: 'LOT-OND-2025C',
        notes: 'Priorizar venta o promoción esta semana.',
        acknowledgedAt: null,
        createdAt: nowIso,
        updatedAt: nowIso
      },
      {
        id: generateId(),
        name: 'Leche entera UHT (1 Litro)',
        category: 'Lácteos',
        quantity: 12,
        unit: 'cajas',
        entryDate: L.addDurationToDate(today, { days: -175 }),
        expirationDate: L.addDurationToDate(today, { days: 3 }),
        alertDaysBefore: 15,
        batch: 'LOT-LAC-091',
        notes: 'Alerta crítica: revisar refrigeración y rotación.',
        acknowledgedAt: null,
        createdAt: nowIso,
        updatedAt: nowIso
      },
      {
        id: generateId(),
        name: 'Atún en aceite vegetal (Lata 170g)',
        category: 'Enlatados',
        quantity: 30,
        unit: 'latas',
        entryDate: today,
        expirationDate: L.addDurationToDate(today, { years: 2 }),
        alertDaysBefore: 60,
        batch: 'LOT-ATN-882',
        notes: 'Conserva de 2 años.',
        acknowledgedAt: null,
        createdAt: nowIso,
        updatedAt: nowIso
      },
      {
        id: generateId(),
        name: 'Yogurt griego natural',
        category: 'Lácteos',
        quantity: 4,
        unit: 'vasos',
        entryDate: L.addDurationToDate(today, { days: -25 }),
        expirationDate: L.addDurationToDate(today, { days: -2 }),
        alertDaysBefore: 10,
        batch: 'LOT-YOG-014',
        notes: 'Retirar de exhibición inmediatamente.',
        acknowledgedAt: null,
        createdAt: nowIso,
        updatedAt: nowIso
      }
    ];
  }

  // Storage Adapter (Server API + LocalStorage Fallback)
  async function apiRequest(path, options = {}) {
    const res = await fetch(path, {
      headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
      ...options
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || `Error HTTP ${res.status}`);
    }
    return data;
  }

  function readLocalDB() {
    try {
      const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.products)) {
          return {
            products: parsed.products,
            settings: { ...L.DEFAULT_SETTINGS, ...(parsed.settings || {}) }
          };
        }
      }
    } catch (_) {
      // ignore corrupted storage and reseed
    }
    const seeded = {
      products: createSampleProducts(),
      settings: { ...L.DEFAULT_SETTINGS }
    };
    writeLocalDB(seeded);
    return seeded;
  }

  function writeLocalDB(db) {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(db));
    } catch (_) {
      // Almacenamiento bloqueado (modo privado o cuota llena): la app sigue funcionando en memoria
    }
  }

  const storage = {
    async init() {
      const canUseHttp = window.location.protocol === 'http:' || window.location.protocol === 'https:';
      if (canUseHttp) {
        try {
          await apiRequest('/api/health');
          const data = await apiRequest('/api/state');
          state.mode = 'server';
          state.products = data.products || [];
          state.settings = { ...L.DEFAULT_SETTINGS, ...(data.settings || {}) };
          updateStorageBadge();
          return;
        } catch (_) {
          // Fallback to localStorage if backend is unavailable
        }
      }
      state.mode = 'local';
      const local = readLocalDB();
      state.products = local.products;
      state.settings = local.settings;
      updateStorageBadge();
    },

    async createProduct(payload) {
      if (state.mode === 'server') {
        const data = await apiRequest('/api/products', {
          method: 'POST',
          body: JSON.stringify(payload)
        });
        state.products.unshift(data.product);
        return data.product;
      }
      const nowIso = new Date().toISOString();
      const product = {
        ...payload,
        id: generateId(),
        acknowledgedAt: null,
        createdAt: nowIso,
        updatedAt: nowIso
      };
      state.products.unshift(product);
      writeLocalDB({ products: state.products, settings: state.settings });
      return product;
    },

    async updateProduct(id, payload) {
      if (state.mode === 'server') {
        const data = await apiRequest(`/api/products/${encodeURIComponent(id)}`, {
          method: 'PUT',
          body: JSON.stringify(payload)
        });
        const idx = state.products.findIndex((p) => p.id === id);
        if (idx !== -1) state.products[idx] = data.product;
        return data.product;
      }
      const idx = state.products.findIndex((p) => p.id === id);
      if (idx === -1) throw new Error('Producto no encontrado');
      const existing = state.products[idx];
      const merged = {
        ...existing,
        ...payload,
        updatedAt: new Date().toISOString()
      };
      if (payload.expirationDate && payload.expirationDate !== existing.expirationDate && !('acknowledgedAt' in payload)) {
        merged.acknowledgedAt = null;
      }
      state.products[idx] = merged;
      writeLocalDB({ products: state.products, settings: state.settings });
      return merged;
    },

    async deleteProduct(id) {
      if (state.mode === 'server') {
        await apiRequest(`/api/products/${encodeURIComponent(id)}`, { method: 'DELETE' });
      }
      state.products = state.products.filter((p) => p.id !== id);
      if (state.mode === 'local') {
        writeLocalDB({ products: state.products, settings: state.settings });
      }
    },

    async updateSettings(payload) {
      if (state.mode === 'server') {
        const data = await apiRequest('/api/settings', {
          method: 'PUT',
          body: JSON.stringify(payload)
        });
        state.settings = data.settings;
        return data.settings;
      }
      state.settings = { ...state.settings, ...payload };
      if (state.settings.criticalDays > state.settings.defaultAlertDays) {
        state.settings.defaultAlertDays = state.settings.criticalDays;
      }
      writeLocalDB({ products: state.products, settings: state.settings });
      return state.settings;
    },

    async seedDemo() {
      if (state.mode === 'server') {
        const data = await apiRequest('/api/seed', { method: 'POST', body: '{}' });
        state.products = data.products || [];
        state.settings = { ...L.DEFAULT_SETTINGS, ...(data.settings || {}) };
        return;
      }
      state.products = createSampleProducts();
      state.settings = { ...L.DEFAULT_SETTINGS };
      writeLocalDB({ products: state.products, settings: state.settings });
    },

    async importState(payload) {
      if (state.mode === 'server') {
        const data = await apiRequest('/api/import', {
          method: 'POST',
          body: JSON.stringify(payload)
        });
        state.products = data.products || [];
        state.settings = { ...L.DEFAULT_SETTINGS, ...(data.settings || {}) };
        return;
      }
      if (!payload || !Array.isArray(payload.products)) {
        throw new Error('El archivo JSON no contiene una lista válida de productos.');
      }
      const validated = [];
      for (const item of payload.products) {
        const check = L.validateProductInput(item);
        if (!check.valid) throw new Error(`Producto "${item.name || 'sin nombre'}": ${check.errors[0]}`);
        validated.push({
          ...item,
          id: item.id || generateId(),
          createdAt: item.createdAt || new Date().toISOString(),
          updatedAt: new Date().toISOString()
        });
      }
      state.products = validated;
      if (payload.settings) {
        state.settings = { ...state.settings, ...payload.settings };
      }
      writeLocalDB({ products: state.products, settings: state.settings });
    }
  };

  function updateStorageBadge() {
    if (state.mode === 'server') {
      els.storageBadge.textContent = 'Guardado en servidor local';
      els.storageBadge.className = 'storage-badge is-server';
    } else {
      els.storageBadge.textContent = 'Modo navegador local';
      els.storageBadge.className = 'storage-badge is-local';
    }
  }

  // Notifications & Sound
  function playAlertChime() {
    if (!state.settings.soundEnabled) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const now = ctx.currentTime;
      const freqs = [587.33, 880]; // D5 -> A5 gentle chime
      freqs.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + i * 0.14);
        gain.gain.setValueAtTime(0.001, now + i * 0.14);
        gain.gain.exponentialRampToValueAtTime(0.08, now + i * 0.14 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.14 + 0.25);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.14);
        osc.stop(now + i * 0.14 + 0.27);
      });
    } catch (_) {
      // Ignore audio restrictions before user gesture
    }
  }

  function showToast(message, type = 'info', durationMs = 4500) {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;

    const textSpan = document.createElement('span');
    textSpan.textContent = message;

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.textContent = '×';
    closeBtn.style.cssText = 'background:none;border:none;color:#fff;font-size:1.1rem;cursor:pointer;line-height:1;';
    closeBtn.addEventListener('click', () => toast.remove());

    toast.appendChild(textSpan);
    toast.appendChild(closeBtn);
    els.toastContainer.appendChild(toast);

    setTimeout(() => {
      if (toast.parentNode) toast.remove();
    }, durationMs);
  }

  function sendBrowserNotification(title, body) {
    if (!('Notification' in window)) return false;
    if (!state.settings.browserNotifications) return false;
    if (Notification.permission !== 'granted') return false;

    try {
      new Notification(title, { body, tag: 'vencealert-notification' });
      return true;
    } catch (_) {
      return false;
    }
  }

  function updateNotificationStatusUI() {
    if (!('Notification' in window)) {
      els.notifPermissionText.textContent = 'Este navegador no soporta notificaciones de escritorio (las alertas en pantalla seguirán activas).';
      els.requestNotifBtn.disabled = true;
      return;
    }
    const perm = Notification.permission;
    const labels = {
      granted: 'Permitidas (activas en el navegador)',
      denied: 'Bloqueadas por el navegador (revisa el ícono del candado en la barra)',
      default: 'Pendiente de permiso — haz clic en "Activar permiso"'
    };
    els.notifPermissionText.textContent = `Estado de permiso del navegador: ${labels[perm] || perm}`;
    els.requestNotifBtn.disabled = perm === 'granted';
  }

  function triggerActiveAlertChecks(summary, { forceNotify = false } = {}) {
    const unacked = summary.alertItems.filter((item) => item.isUnacknowledgedAlert);
    if (unacked.length === 0 && !forceNotify) return;

    const today = L.getTodayISO();
    const pendingToNotify = unacked.filter((item) => !state.notifiedKeys.has(`${item.id}:${today}:${item.status}`));

    if (forceNotify || pendingToNotify.length > 0) {
      pendingToNotify.forEach((item) => state.notifiedKeys.add(`${item.id}:${today}:${item.status}`));
      const top = (pendingToNotify[0] || summary.alertItems[0]);
      if (top) {
        const count = summary.activeAlerts;
        const msg =
          count === 1
            ? `Alerta: "${top.name}" (${top.remainingText}).`
            : `Tienes ${count} productos en alerta. Más urgente: "${top.name}" (${top.remainingText}).`;
        showToast(msg, 'alert', 6500);
        playAlertChime();
        sendBrowserNotification('Tienda Juanita: Productos por vencer', msg);
      } else if (forceNotify) {
        showToast('Prueba de alerta exitosa: no hay productos próximos a vencer en este momento.', 'success');
        playAlertChime();
        sendBrowserNotification('Tienda Juanita: Prueba de alerta', 'Las notificaciones funcionan correctamente.');
      }
    }
  }

  // Rendering
  function populateCategorySelects() {
    const filterSelect = els.categoryFilter;
    const modalSelect = els.productCategory;
    const currentFilter = filterSelect.value || 'all';

    filterSelect.innerHTML = '';
    const allOpt = document.createElement('option');
    allOpt.value = 'all';
    allOpt.textContent = 'Todas las categorías';
    filterSelect.appendChild(allOpt);

    modalSelect.innerHTML = '';

    const mergedCategories = Array.from(
      new Set([...L.CATEGORIES, ...state.products.map((p) => p.category).filter(Boolean)])
    );

    mergedCategories.forEach((cat) => {
      const opt1 = document.createElement('option');
      opt1.value = cat;
      opt1.textContent = cat;
      filterSelect.appendChild(opt1);

      const opt2 = document.createElement('option');
      opt2.value = cat;
      opt2.textContent = cat;
      modalSelect.appendChild(opt2);
    });

    filterSelect.value = mergedCategories.includes(currentFilter) ? currentFilter : 'all';
  }

  function renderAll({ checkAlerts = false } = {}) {
    populateCategorySelects();

    const todayIso = L.getTodayISO();
    els.todayLabel.textContent = `Fecha actual: ${L.formatDisplayDate(todayIso)}`;

    const evaluated = L.evaluateAll(state.products, state.settings, todayIso);
    const summary = L.buildAlertSummary(evaluated);

    // KPI Cards
    els.statTotal.textContent = summary.total;
    els.statExpired.textContent = summary.expired;
    els.statCritical.textContent = summary.critical;
    els.statWarning.textContent = summary.warning;
    els.statOk.textContent = summary.ok;
    els.statCriticalHint.textContent = `Vencen en ≤ ${state.settings.criticalDays} días`;
    els.statWarningHint.textContent = `Dentro de ${state.settings.defaultAlertDays} días`;

    els.statCards.forEach((card) => {
      card.classList.toggle('active-filter', card.dataset.filter === state.filters.statusFilter);
    });

    // Bell badge
    if (summary.activeAlerts > 0) {
      els.bellCount.textContent = summary.activeAlerts;
      els.bellCount.classList.remove('hidden');
    } else {
      els.bellCount.classList.add('hidden');
    }

    // Alert Panel
    renderAlertPanel(summary);

    // Filtered Table
    const visible = L.filterAndSortProducts(evaluated, state.filters);
    els.resultsCount.textContent = `${visible.length} de ${evaluated.length} productos`;

    renderTable(visible, evaluated.length);

    if (checkAlerts) {
      triggerActiveAlertChecks(summary);
    }
  }

  function renderAlertPanel(summary) {
    if (summary.activeAlerts === 0) {
      els.alertPanel.classList.add('hidden');
      return;
    }

    els.alertPanel.classList.remove('hidden');
    const parts = [];
    if (summary.expired > 0) parts.push(`${summary.expired} vencido${summary.expired === 1 ? '' : 's'}`);
    if (summary.critical > 0) parts.push(`${summary.critical} crítico${summary.critical === 1 ? '' : 's'}`);
    if (summary.warning > 0) parts.push(`${summary.warning} próximo${summary.warning === 1 ? '' : 's'} a vencer`);

    els.alertSummaryHeading.textContent = `¡Atención! Tienes ${summary.activeAlerts} producto${summary.activeAlerts === 1 ? '' : 's'} en alerta`;
    els.alertSummarySub.textContent = `Detalle: ${parts.join(' • ')}. Revisa, repón o extiende la fecha del nuevo lote.`;

    els.alertItemsList.classList.toggle('hidden', !state.alertDetailsExpanded);
    els.toggleAlertListBtn.textContent = state.alertDetailsExpanded ? 'Ocultar detalle' : 'Ver detalle';

    els.alertItemsList.innerHTML = '';
    summary.alertItems.forEach((item) => {
      const row = document.createElement('div');
      row.className = `alert-item ${item.acknowledgedAt ? 'is-acknowledged' : ''}`;

      const main = document.createElement('div');
      main.className = 'alert-item-main';

      const badge = document.createElement('span');
      badge.className = `status-badge status-${item.status}`;
      badge.textContent = item.statusLabel;

      const title = document.createElement('strong');
      title.textContent = item.name;

      const info = document.createElement('span');
      info.className = 'product-meta';
      info.textContent = `${item.remainingText} (${item.displayExpiration}) • Stock: ${item.quantity} ${item.unit}`;

      main.appendChild(badge);
      main.appendChild(title);
      main.appendChild(info);

      if (item.acknowledgedAt) {
        const ack = document.createElement('span');
        ack.className = 'ack-tag';
        ack.textContent = 'Revisado';
        main.appendChild(ack);
      }

      const actions = document.createElement('div');
      actions.className = 'alert-item-actions';

      const ackBtn = document.createElement('button');
      ackBtn.type = 'button';
      ackBtn.className = 'btn btn-sm btn-secondary';
      ackBtn.textContent = item.acknowledgedAt ? 'Reactivar alerta' : 'Marcar revisado';
      ackBtn.addEventListener('click', () => toggleAcknowledge(item));

      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'btn btn-sm btn-secondary';
      editBtn.textContent = 'Editar / Renovar';
      editBtn.addEventListener('click', () => openProductModal(item));

      actions.appendChild(ackBtn);
      actions.appendChild(editBtn);

      row.appendChild(main);
      row.appendChild(actions);
      els.alertItemsList.appendChild(row);
    });
  }

  function renderTable(items, totalCount) {
    els.productsTbody.innerHTML = '';

    if (items.length === 0) {
      els.emptyState.classList.remove('hidden');
      els.emptyMessage.textContent =
        totalCount === 0
          ? 'Aún no tienes productos registrados. Agrega papas fritas, bebidas u otros productos para monitorear su vencimiento.'
          : 'No hay productos que coincidan con los filtros actuales.';
      return;
    }

    els.emptyState.classList.add('hidden');

    items.forEach((item) => {
      const tr = document.createElement('tr');
      if (item.status === 'expired' || item.status === 'critical') {
        tr.className = `row-${item.status}`;
      }

      // 1. Name & Meta
      const tdName = document.createElement('td');
      const titleDiv = document.createElement('div');
      titleDiv.className = 'product-title';
      titleDiv.textContent = item.name;
      tdName.appendChild(titleDiv);

      const metaParts = [];
      if (item.batch) metaParts.push(`Lote: ${item.batch}`);
      if (item.notes) metaParts.push(item.notes);
      if (metaParts.length > 0) {
        const metaDiv = document.createElement('div');
        metaDiv.className = 'product-meta';
        metaDiv.textContent = metaParts.join(' — ');
        tdName.appendChild(metaDiv);
      }
      tr.appendChild(tdName);

      // 2. Category
      const tdCat = document.createElement('td');
      const catSpan = document.createElement('span');
      catSpan.className = 'category-tag';
      catSpan.textContent = item.category;
      tdCat.appendChild(catSpan);
      tr.appendChild(tdCat);

      // 3. Quantity with +/- controls
      const tdQty = document.createElement('td');
      const qtyBox = document.createElement('div');
      qtyBox.className = 'qty-control';

      const minusBtn = document.createElement('button');
      minusBtn.type = 'button';
      minusBtn.className = 'qty-btn';
      minusBtn.title = 'Restar 1';
      minusBtn.textContent = '-';
      minusBtn.addEventListener('click', () => adjustQuantity(item, -1));

      const qtyText = document.createElement('span');
      qtyText.textContent = `${item.quantity} ${item.unit}`;

      const plusBtn = document.createElement('button');
      plusBtn.type = 'button';
      plusBtn.className = 'qty-btn';
      plusBtn.title = 'Sumar 1';
      plusBtn.textContent = '+';
      plusBtn.addEventListener('click', () => adjustQuantity(item, 1));

      qtyBox.appendChild(minusBtn);
      qtyBox.appendChild(qtyText);
      qtyBox.appendChild(plusBtn);
      tdQty.appendChild(qtyBox);
      tr.appendChild(tdQty);

      // 4. Expiration date & entry date
      const tdExp = document.createElement('td');
      const expStrong = document.createElement('div');
      expStrong.style.fontWeight = '600';
      expStrong.textContent = item.displayExpiration;
      const expSub = document.createElement('div');
      expSub.className = 'product-meta';
      expSub.textContent = `Ingreso: ${item.displayEntry}`;
      tdExp.appendChild(expStrong);
      tdExp.appendChild(expSub);
      tr.appendChild(tdExp);

      // 5. Remaining time
      const tdRem = document.createElement('td');
      tdRem.textContent = item.remainingText;
      tr.appendChild(tdRem);

      // 6. Status & Alert window
      const tdStatus = document.createElement('td');
      const badge = document.createElement('span');
      badge.className = `status-badge status-${item.status}`;
      badge.textContent = item.statusLabel;
      tdStatus.appendChild(badge);

      if (item.acknowledgedAt && item.needsAlert) {
        const ack = document.createElement('span');
        ack.className = 'ack-tag';
        ack.textContent = 'Revisado';
        tdStatus.appendChild(ack);
      }

      const alertHint = document.createElement('div');
      alertHint.className = 'product-meta';
      alertHint.textContent = `Alerta: ${item.alertWindow} días antes`;
      tdStatus.appendChild(alertHint);
      tr.appendChild(tdStatus);

      // 7. Actions
      const tdActions = document.createElement('td');
      const actionsDiv = document.createElement('div');
      actionsDiv.className = 'row-actions';

      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'btn btn-sm btn-secondary';
      editBtn.textContent = 'Editar';
      editBtn.addEventListener('click', () => openProductModal(item));

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'btn btn-sm btn-danger-ghost';
      delBtn.textContent = 'Eliminar';
      delBtn.addEventListener('click', () => handleDeleteProduct(item));

      actionsDiv.appendChild(editBtn);
      actionsDiv.appendChild(delBtn);
      tdActions.appendChild(actionsDiv);
      tr.appendChild(tdActions);

      els.productsTbody.appendChild(tr);
    });
  }

  // Actions
  async function adjustQuantity(item, delta) {
    const nextQty = Math.max(0, Number(item.quantity || 0) + delta);
    if (nextQty === item.quantity) return;
    try {
      await storage.updateProduct(item.id, { quantity: nextQty });
      renderAll();
    } catch (err) {
      showToast(err.message, 'alert');
    }
  }

  async function toggleAcknowledge(item) {
    try {
      const nextVal = item.acknowledgedAt ? null : new Date().toISOString();
      await storage.updateProduct(item.id, { acknowledgedAt: nextVal });
      showToast(
        nextVal ? `Alerta de "${item.name}" marcada como revisada.` : `Alerta de "${item.name}" reactivada.`,
        'success'
      );
      renderAll();
    } catch (err) {
      showToast(err.message, 'alert');
    }
  }

  async function handleDeleteProduct(item) {
    const confirmed = window.confirm(`¿Eliminar "${item.name}" del inventario?`);
    if (!confirmed) return;
    try {
      await storage.deleteProduct(item.id);
      showToast(`Producto "${item.name}" eliminado.`, 'info');
      renderAll();
    } catch (err) {
      showToast(err.message, 'alert');
    }
  }

  // Modals
  function openModal(modalEl) {
    modalEl.classList.remove('hidden');
  }

  function closeModal(modalEl) {
    modalEl.classList.add('hidden');
  }

  function openProductModal(product = null) {
    populateCategorySelects();
    els.formErrorBox.classList.add('hidden');
    els.formErrorBox.textContent = '';
    els.customYears.value = '0';
    els.customMonths.value = '0';
    els.customDays.value = '0';

    const today = L.getTodayISO();

    if (product) {
      els.productModalTitle.textContent = 'Editar Producto';
      els.productId.value = product.id;
      els.productName.value = product.name || '';
      els.productCategory.value = product.category || L.CATEGORIES[0];
      els.productBatch.value = product.batch || '';
      els.productQuantity.value = String(product.quantity ?? 1);
      els.productUnit.value = product.unit || 'unidades';
      els.productEntryDate.value = product.entryDate || today;
      els.productAlertDays.value =
        product.alertDaysBefore !== null && product.alertDaysBefore !== undefined
          ? String(product.alertDaysBefore)
          : '';
      els.productExpirationDate.value = product.expirationDate || '';
      els.productNotes.value = product.notes || '';
    } else {
      els.productModalTitle.textContent = 'Nuevo Producto';
      els.productId.value = '';
      els.productName.value = '';
      els.productCategory.value = L.CATEGORIES[0];
      els.productBatch.value = '';
      els.productQuantity.value = '1';
      els.productUnit.value = 'bolsas';
      els.productEntryDate.value = today;
      els.productAlertDays.value = '';
      // Default to +1 year as convenient starting point for packaged snacks/products
      els.productExpirationDate.value = L.addDurationToDate(today, { years: 1 });
      els.productNotes.value = '';
    }

    updateExpirationPreview();
    openModal(els.productModal);
    els.productName.focus();
  }

  function getBaseDateForQuickCalc() {
    const today = L.getTodayISO();
    if (els.calcFromEntry.checked && L.parseDateParts(els.productEntryDate.value)) {
      return els.productEntryDate.value;
    }
    return today;
  }

  function applyQuickDuration(duration) {
    const base = getBaseDateForQuickCalc();
    const nextDate = L.addDurationToDate(base, duration);
    if (nextDate) {
      els.productExpirationDate.value = nextDate;
      updateExpirationPreview();
    }
  }

  function updateExpirationPreview() {
    const expStr = els.productExpirationDate.value;
    if (!L.parseDateParts(expStr)) {
      els.expirationPreview.textContent = 'Selecciona una fecha de vencimiento para ver el cálculo.';
      return;
    }

    const customAlert = els.productAlertDays.value.trim();
    const mockProduct = {
      name: els.productName.value || 'Producto',
      expirationDate: expStr,
      entryDate: els.productEntryDate.value || L.getTodayISO(),
      alertDaysBefore: customAlert === '' ? null : Number(customAlert)
    };
    const evalItem = L.evaluateProduct(mockProduct, state.settings, L.getTodayISO());
    els.expirationPreview.innerHTML = '';

    const prefix = document.createElement('span');
    prefix.textContent = `Vencerá el ${evalItem.displayExpiration} • ${evalItem.remainingText} — Estado: `;

    const badge = document.createElement('span');
    badge.className = `status-badge status-${evalItem.status}`;
    badge.textContent = evalItem.statusLabel;

    els.expirationPreview.appendChild(prefix);
    els.expirationPreview.appendChild(badge);
  }

  async function handleProductSubmit(e) {
    e.preventDefault();
    els.formErrorBox.classList.add('hidden');

    const alertRaw = els.productAlertDays.value.trim();
    const payload = {
      name: els.productName.value.trim(),
      category: els.productCategory.value,
      batch: els.productBatch.value.trim(),
      quantity: Number(els.productQuantity.value),
      unit: els.productUnit.value.trim() || 'unidades',
      entryDate: els.productEntryDate.value || L.getTodayISO(),
      expirationDate: els.productExpirationDate.value,
      alertDaysBefore: alertRaw === '' ? null : Number(alertRaw),
      notes: els.productNotes.value.trim()
    };

    const validation = L.validateProductInput(payload);
    if (!validation.valid) {
      els.formErrorBox.textContent = validation.errors.join(' ');
      els.formErrorBox.classList.remove('hidden');
      return;
    }

    try {
      const id = els.productId.value;
      const saved = id
        ? await storage.updateProduct(id, payload)
        : await storage.createProduct(payload);

      closeModal(els.productModal);

      const evaluated = L.evaluateProduct(saved, state.settings, L.getTodayISO());
      if (evaluated.needsAlert) {
        showToast(
          `Guardado con alerta (${evaluated.statusLabel}): "${saved.name}" — ${evaluated.remainingText}.`,
          'alert',
          6000
        );
        playAlertChime();
        sendBrowserNotification('Tienda Juanita: Producto en alerta', `${saved.name}: ${evaluated.remainingText}`);
      } else {
        showToast(`Producto "${saved.name}" guardado correctamente.`, 'success');
      }

      renderAll();
    } catch (err) {
      els.formErrorBox.textContent = err.message;
      els.formErrorBox.classList.remove('hidden');
    }
  }

  function openSettingsModal() {
    els.settingDefaultAlertDays.value = String(state.settings.defaultAlertDays);
    els.settingCriticalDays.value = String(state.settings.criticalDays);
    els.settingSoundEnabled.checked = Boolean(state.settings.soundEnabled);
    els.settingBrowserNotifications.checked = Boolean(state.settings.browserNotifications);
    updateNotificationStatusUI();
    openModal(els.settingsModal);
  }

  async function handleSettingsSubmit(e) {
    e.preventDefault();
    const defaultDays = Number(els.settingDefaultAlertDays.value);
    const criticalDays = Number(els.settingCriticalDays.value);

    if (!Number.isInteger(defaultDays) || defaultDays < 1 || defaultDays > 730) {
      showToast('Los días de alerta deben estar entre 1 y 730.', 'alert');
      return;
    }
    if (!Number.isInteger(criticalDays) || criticalDays < 0 || criticalDays > 365) {
      showToast('Los días críticos deben estar entre 0 y 365.', 'alert');
      return;
    }

    try {
      await storage.updateSettings({
        defaultAlertDays: defaultDays,
        criticalDays: criticalDays,
        soundEnabled: els.settingSoundEnabled.checked,
        browserNotifications: els.settingBrowserNotifications.checked
      });
      closeModal(els.settingsModal);
      showToast('Configuración de alertas actualizada.', 'success');
      renderAll({ checkAlerts: true });
    } catch (err) {
      showToast(err.message, 'alert');
    }
  }

  // Export / Import / Seed
  function downloadFile(filename, content, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function handleExportCsv() {
    const evaluated = L.evaluateAll(state.products, state.settings, L.getTodayISO());
    const csv = L.toCSV(evaluated);
    downloadFile(`vencimientos_${L.getTodayISO()}.csv`, csv, 'text/csv;charset=utf-8');
    showToast('Archivo CSV exportado correctamente.', 'success');
  }

  function handleExportJson() {
    const payload = JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        products: state.products,
        settings: state.settings
      },
      null,
      2
    );
    downloadFile(`respaldo_vencimientos_${L.getTodayISO()}.json`, payload, 'application/json');
    showToast('Respaldo JSON descargado.', 'success');
  }

  async function handleImportJson(e) {
    const file = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!file) return;

    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      await storage.importState(parsed);
      showToast('Inventario importado correctamente.', 'success');
      renderAll({ checkAlerts: true });
    } catch (err) {
      showToast(`Error al importar JSON: ${err.message}`, 'alert');
    }
  }

  async function handleSeedDemo() {
    const confirmed = window.confirm(
      'Esto reemplazará la lista actual por los productos de ejemplo (incluyendo papas fritas a 1 y 2 años, y productos próximos a vencer). ¿Continuar?'
    );
    if (!confirmed) return;
    try {
      await storage.seedDemo();
      state.notifiedKeys.clear();
      showToast('Ejemplos cargados correctamente.', 'success');
      renderAll({ checkAlerts: true });
    } catch (err) {
      showToast(err.message, 'alert');
    }
  }

  function setStatusFilter(status) {
    state.filters.statusFilter = status;
    els.statusPills.querySelectorAll('.pill').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.status === status);
    });
    renderAll();
  }

  function bindEvents() {
    els.addProductBtn.addEventListener('click', () => openProductModal(null));
    els.emptyAddBtn.addEventListener('click', () => openProductModal(null));
    els.settingsBtn.addEventListener('click', openSettingsModal);

    els.bellBtn.addEventListener('click', () => {
      state.alertDetailsExpanded = true;
      setStatusFilter('alerts');
      els.alertPanel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });

    els.toggleAlertListBtn.addEventListener('click', () => {
      state.alertDetailsExpanded = !state.alertDetailsExpanded;
      renderAll();
    });

    els.testAlertInlineBtn.addEventListener('click', () => {
      const evaluated = L.evaluateAll(state.products, state.settings, L.getTodayISO());
      const summary = L.buildAlertSummary(evaluated);
      triggerActiveAlertChecks(summary, { forceNotify: true });
    });

    els.statCards.forEach((card) => {
      card.addEventListener('click', () => setStatusFilter(card.dataset.filter));
    });

    els.searchInput.addEventListener('input', () => {
      state.filters.search = els.searchInput.value;
      renderAll();
    });

    els.categoryFilter.addEventListener('change', () => {
      state.filters.categoryFilter = els.categoryFilter.value;
      renderAll();
    });

    els.sortSelect.addEventListener('change', () => {
      state.filters.sortBy = els.sortSelect.value;
      renderAll();
    });

    els.statusPills.addEventListener('click', (e) => {
      const btn = e.target.closest('.pill');
      if (!btn) return;
      setStatusFilter(btn.dataset.status);
    });

    els.exportCsvBtn.addEventListener('click', handleExportCsv);
    els.exportJsonBtn.addEventListener('click', handleExportJson);
    els.importJsonInput.addEventListener('change', handleImportJson);
    els.seedDemoBtn.addEventListener('click', handleSeedDemo);

    // Quick duration buttons inside modal
    document.querySelectorAll('[data-add-days], [data-add-months], [data-add-years]').forEach((btn) => {
      btn.addEventListener('click', () => {
        applyQuickDuration({
          days: Number(btn.dataset.addDays || 0),
          months: Number(btn.dataset.addMonths || 0),
          years: Number(btn.dataset.addYears || 0)
        });
      });
    });

    els.applyCustomDurationBtn.addEventListener('click', () => {
      applyQuickDuration({
        years: Number(els.customYears.value || 0),
        months: Number(els.customMonths.value || 0),
        days: Number(els.customDays.value || 0)
      });
    });

    [els.productExpirationDate, els.productEntryDate, els.productAlertDays, els.productName].forEach((input) => {
      input.addEventListener('input', updateExpirationPreview);
    });

    els.productForm.addEventListener('submit', handleProductSubmit);
    els.settingsForm.addEventListener('submit', handleSettingsSubmit);

    els.requestNotifBtn.addEventListener('click', async () => {
      if (!('Notification' in window)) return;
      const perm = await Notification.requestPermission();
      updateNotificationStatusUI();
      if (perm === 'granted') {
        showToast('Notificaciones del navegador activadas.', 'success');
      } else {
        showToast('No se concedió permiso de notificación del navegador.', 'info');
      }
    });

    els.testNotifBtn.addEventListener('click', () => {
      const evaluated = L.evaluateAll(state.products, state.settings, L.getTodayISO());
      const summary = L.buildAlertSummary(evaluated);
      triggerActiveAlertChecks(summary, { forceNotify: true });
    });

    // Modal close buttons & backdrop click
    document.querySelectorAll('[data-close-modal]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const modal = document.getElementById(btn.dataset.closeModal);
        if (modal) closeModal(modal);
      });
    });

    [els.productModal, els.settingsModal].forEach((modal) => {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal(modal);
      });
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeModal(els.productModal);
        closeModal(els.settingsModal);
      }
    });
  }

  async function init() {
    bindEvents();
    await storage.init();
    renderAll({ checkAlerts: true });

    // Re-evaluate every minute so midnight transitions trigger alerts automatically
    setInterval(() => {
      renderAll({ checkAlerts: true });
    }, 60000);
  }

  init();
})();
