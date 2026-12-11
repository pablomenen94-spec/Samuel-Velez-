(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  root.VenceLogic = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const DEFAULT_SETTINGS = {
    defaultAlertDays: 30,
    criticalDays: 7,
    soundEnabled: true,
    browserNotifications: true
  };

  const CATEGORIES = [
    'Snacks y Papas',
    'Lácteos',
    'Bebidas',
    'Enlatados',
    'Panadería',
    'Carnes y Embutidos',
    'Frutas y Verduras',
    'Congelados',
    'Condimentos',
    'Otros'
  ];

  function pad2(n) {
    return String(n).padStart(2, '0');
  }

  function formatISODate(date) {
    return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
  }

  function getTodayISO(now = new Date()) {
    return formatISODate(now);
  }

  function parseDateParts(isoStr) {
    if (typeof isoStr !== 'string') return null;
    const trimmed = isoStr.trim();
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
    if (!match) return null;

    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    if (month < 1 || month > 12 || day < 1 || day > 31) return null;

    const probe = new Date(Date.UTC(year, month - 1, day));
    if (
      probe.getUTCFullYear() !== year ||
      probe.getUTCMonth() !== month - 1 ||
      probe.getUTCDate() !== day
    ) {
      return null;
    }

    return { year, month, day };
  }

  function parseLocalDate(isoStr) {
    const parts = parseDateParts(isoStr);
    if (!parts) return null;
    return new Date(parts.year, parts.month - 1, parts.day);
  }

  function daysInMonth(year, month1To12) {
    return new Date(Date.UTC(year, month1To12, 0)).getUTCDate();
  }

  function addDurationToDate(baseIso, duration = {}) {
    const parts = parseDateParts(baseIso);
    if (!parts) return null;

    const years = Number(duration.years || 0);
    const months = Number(duration.months || 0);
    const days = Number(duration.days || 0);

    const totalMonths = (parts.year * 12 + (parts.month - 1)) + (years * 12) + months;
    const targetYear = Math.floor(totalMonths / 12);
    const targetMonthIndex = ((totalMonths % 12) + 12) % 12; // 0..11
    const maxDay = daysInMonth(targetYear, targetMonthIndex + 1);
    const clampedDay = Math.min(parts.day, maxDay);

    const resultUtc = new Date(Date.UTC(targetYear, targetMonthIndex, clampedDay + days));
    return `${resultUtc.getUTCFullYear()}-${pad2(resultUtc.getUTCMonth() + 1)}-${pad2(resultUtc.getUTCDate())}`;
  }

  function diffDays(fromIso, toIso) {
    const a = parseDateParts(fromIso);
    const b = parseDateParts(toIso);
    if (!a || !b) return null;

    const utcA = Date.UTC(a.year, a.month - 1, a.day);
    const utcB = Date.UTC(b.year, b.month - 1, b.day);
    return Math.round((utcB - utcA) / 86400000);
  }

  function formatReadableDuration(daysRemaining) {
    if (daysRemaining < -1) return `Venció hace ${Math.abs(daysRemaining)} días`;
    if (daysRemaining === -1) return 'Venció ayer';
    if (daysRemaining === 0) return 'Vence hoy';
    if (daysRemaining === 1) return 'Vence mañana';
    if (daysRemaining < 60) return `Vence en ${daysRemaining} días`;

    const years = Math.floor(daysRemaining / 365);
    const remAfterYears = daysRemaining % 365;
    const months = Math.floor(remAfterYears / 30);

    if (years >= 1) {
      const yText = years === 1 ? '1 año' : `${years} años`;
      if (months >= 1) {
        const mText = months === 1 ? '1 mes' : `${months} meses`;
        return `En ${yText} y ${mText} (${daysRemaining} días)`;
      }
      return `En aprox. ${yText} (${daysRemaining} días)`;
    }

    const mText = months === 1 ? '1 mes' : `${months} meses`;
    return `En aprox. ${mText} (${daysRemaining} días)`;
  }

  function formatDisplayDate(isoStr) {
    const parts = parseDateParts(isoStr);
    if (!parts) return isoStr || '-';
    const months = [
      'ene', 'feb', 'mar', 'abr', 'may', 'jun',
      'jul', 'ago', 'sep', 'oct', 'nov', 'dic'
    ];
    return `${pad2(parts.day)} ${months[parts.month - 1]} ${parts.year}`;
  }

  function evaluateProduct(product, settings = DEFAULT_SETTINGS, todayIso = getTodayISO()) {
    const mergedSettings = { ...DEFAULT_SETTINGS, ...(settings || {}) };
    const daysRemaining = diffDays(todayIso, product.expirationDate);
    const alertWindow =
      product.alertDaysBefore !== null &&
      product.alertDaysBefore !== undefined &&
      product.alertDaysBefore !== ''
        ? Number(product.alertDaysBefore)
        : Number(mergedSettings.defaultAlertDays);

    const criticalWindow = Math.min(Number(mergedSettings.criticalDays), alertWindow);

    let status = 'ok';
    let statusLabel = 'Vigente';
    let priority = 3;

    if (daysRemaining === null) {
      status = 'expired';
      statusLabel = 'Fecha inválida';
      priority = 0;
    } else if (daysRemaining < 0) {
      status = 'expired';
      statusLabel = 'Vencido';
      priority = 0;
    } else if (daysRemaining <= criticalWindow) {
      status = 'critical';
      statusLabel = 'Crítico';
      priority = 1;
    } else if (daysRemaining <= alertWindow) {
      status = 'warning';
      statusLabel = 'Próximo a vencer';
      priority = 2;
    }

    const needsAlert = status === 'expired' || status === 'critical' || status === 'warning';
    const isUnacknowledgedAlert = needsAlert && !product.acknowledgedAt;

    return {
      ...product,
      daysRemaining,
      alertWindow,
      criticalWindow,
      status,
      statusLabel,
      priority,
      needsAlert,
      isUnacknowledgedAlert,
      remainingText: daysRemaining === null ? 'Fecha inválida' : formatReadableDuration(daysRemaining),
      displayExpiration: formatDisplayDate(product.expirationDate),
      displayEntry: formatDisplayDate(product.entryDate)
    };
  }

  function evaluateAll(products, settings = DEFAULT_SETTINGS, todayIso = getTodayISO()) {
    return (products || []).map((p) => evaluateProduct(p, settings, todayIso));
  }

  function buildAlertSummary(evaluatedProducts) {
    const summary = {
      total: evaluatedProducts.length,
      expired: 0,
      critical: 0,
      warning: 0,
      ok: 0,
      activeAlerts: 0,
      unacknowledgedAlerts: 0,
      alertItems: []
    };

    for (const item of evaluatedProducts) {
      if (item.status === 'expired') summary.expired += 1;
      else if (item.status === 'critical') summary.critical += 1;
      else if (item.status === 'warning') summary.warning += 1;
      else summary.ok += 1;

      if (item.needsAlert) {
        summary.activeAlerts += 1;
        if (item.isUnacknowledgedAlert) summary.unacknowledgedAlerts += 1;
        summary.alertItems.push(item);
      }
    }

    summary.alertItems.sort((a, b) => {
      if (a.daysRemaining !== b.daysRemaining) {
        return (a.daysRemaining ?? -99999) - (b.daysRemaining ?? -99999);
      }
      return a.name.localeCompare(b.name, 'es');
    });

    return summary;
  }

  function filterAndSortProducts(evaluatedProducts, options = {}) {
    const search = (options.search || '').trim().toLowerCase();
    const statusFilter = options.statusFilter || 'all';
    const categoryFilter = options.categoryFilter || 'all';
    const sortBy = options.sortBy || 'expiration_asc';

    const filtered = evaluatedProducts.filter((item) => {
      if (categoryFilter !== 'all' && item.category !== categoryFilter) {
        return false;
      }
      if (statusFilter === 'alerts') {
        if (!item.needsAlert) return false;
      } else if (statusFilter !== 'all' && item.status !== statusFilter) {
        return false;
      }
      if (search) {
        const haystack = [item.name, item.category, item.batch, item.notes]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(search)) return false;
      }
      return true;
    });

    const sorted = filtered.slice();
    sorted.sort((a, b) => {
      switch (sortBy) {
        case 'expiration_desc':
          return (b.daysRemaining ?? -99999) - (a.daysRemaining ?? -99999);
        case 'name_asc':
          return a.name.localeCompare(b.name, 'es');
        case 'quantity_asc':
          return (a.quantity ?? 0) - (b.quantity ?? 0);
        case 'created_desc':
          return String(b.createdAt || '').localeCompare(String(a.createdAt || ''));
        case 'expiration_asc':
        default: {
          const diff = (a.daysRemaining ?? -99999) - (b.daysRemaining ?? -99999);
          return diff !== 0 ? diff : a.name.localeCompare(b.name, 'es');
        }
      }
    });

    return sorted;
  }

  function validateProductInput(data) {
    const errors = [];
    const name = String(data.name || '').trim();
    if (!name) errors.push('El nombre del producto es obligatorio.');
    else if (name.length > 120) errors.push('El nombre no debe superar 120 caracteres.');

    const qtyNum = Number(data.quantity);
    if (!Number.isInteger(qtyNum) || qtyNum < 0) {
      errors.push('La cantidad debe ser un número entero mayor o igual a 0.');
    }

    const expDate = String(data.expirationDate || '').trim();
    if (!parseDateParts(expDate)) {
      errors.push('Ingresa una fecha de vencimiento válida.');
    }

    const entryDate = String(data.entryDate || '').trim();
    if (entryDate && !parseDateParts(entryDate)) {
      errors.push('La fecha de ingreso no es válida.');
    }

    if (
      data.alertDaysBefore !== null &&
      data.alertDaysBefore !== undefined &&
      String(data.alertDaysBefore).trim() !== ''
    ) {
      const alertNum = Number(data.alertDaysBefore);
      if (!Number.isInteger(alertNum) || alertNum < 0 || alertNum > 730) {
        errors.push('Los días de alerta personalizada deben estar entre 0 y 730.');
      }
    }

    return { valid: errors.length === 0, errors };
  }

  function csvEscape(value) {
    const str = String(value ?? '');
    if (/[",\r\n]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  }

  function toCSV(evaluatedProducts) {
    const headers = [
      'Nombre',
      'Categoría',
      'Cantidad',
      'Unidad',
      'Fecha de ingreso',
      'Fecha de vencimiento',
      'Días restantes',
      'Estado',
      'Alerta (días antes)',
      'Lote',
      'Notas'
    ];
    const rows = evaluatedProducts.map((p) => [
      p.name,
      p.category,
      p.quantity,
      p.unit,
      p.entryDate,
      p.expirationDate,
      p.daysRemaining,
      p.statusLabel,
      p.alertWindow,
      p.batch || '',
      p.notes || ''
    ]);
    const lines = [headers, ...rows].map((row) => row.map(csvEscape).join(','));
    return '\uFEFF' + lines.join('\r\n');
  }

  return {
    DEFAULT_SETTINGS,
    CATEGORIES,
    formatISODate,
    getTodayISO,
    parseDateParts,
    parseLocalDate,
    addDurationToDate,
    diffDays,
    formatReadableDuration,
    formatDisplayDate,
    evaluateProduct,
    evaluateAll,
    buildAlertSummary,
    filterAndSortProducts,
    validateProductInput,
    toCSV
  };
});
