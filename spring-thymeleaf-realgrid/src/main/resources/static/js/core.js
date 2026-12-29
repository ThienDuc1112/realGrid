/**
 * Shared Core UI & API utilities for RealGrid ERP (Thymeleaf)
 */
(function () {
  const PREFS_KEY = 'erp.realgrid.prefs.v1';

  const QUICK_PAGES = [
    { label: 'Tổng quan điều hành', hint: '/dashboard', url: '/dashboard' },
    { label: 'Sản phẩm', hint: '/products', url: '/products' },
    { label: 'Kho hàng (Batch Edit)', hint: '/inventory', url: '/inventory' },
    { label: 'Đơn hàng (Master-Detail)', hint: '/orders', url: '/orders' },
    { label: 'Khách hàng', hint: '/customers', url: '/customers' },
    { label: 'Nhân viên (Pinned & Layout)', hint: '/employees', url: '/employees' },
    { label: 'Tài chính (Multi-level Group)', hint: '/finance', url: '/finance' },
    { label: 'Cài đặt hệ thống', hint: '/settings', url: '/settings' }
  ];

  function getPrefs() {
    const defaults = {
      theme: 'light',
      skin: (window.APP_CONFIG && window.APP_CONFIG.defaultSkin) || 'realgrid-style',
      rowHeight: (window.APP_CONFIG && window.APP_CONFIG.defaultRowHeight) || 34,
      pageSize: 50
    };
    try {
      const saved = JSON.parse(localStorage.getItem(PREFS_KEY) || '{}');
      return Object.assign({}, defaults, saved);
    } catch {
      return defaults;
    }
  }

  function savePrefs(patch) {
    const next = Object.assign({}, getPrefs(), patch);
    localStorage.setItem(PREFS_KEY, JSON.stringify(next));
    applyTheme(next.theme, next.skin);
    return next;
  }

  function applyTheme(theme, skin) {
    const effectiveTheme = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', effectiveTheme);
    const link = document.getElementById('realgrid-skin-css');
    if (link) {
      const targetSkin = skin || (effectiveTheme === 'dark' ? 'realgrid-dark' : 'realgrid-style');
      const finalSkin = effectiveTheme === 'dark' && targetSkin === 'realgrid-style'
        ? 'realgrid-dark'
        : targetSkin;
      const href = `/vendor/realgrid/${finalSkin}.css`;
      if (link.getAttribute('href') !== href) {
        link.setAttribute('href', href);
      }
    }
    const sun = document.getElementById('theme-icon-sun');
    const moon = document.getElementById('theme-icon-moon');
    if (sun && moon) {
      sun.style.display = effectiveTheme === 'dark' ? 'block' : 'none';
      moon.style.display = effectiveTheme === 'dark' ? 'none' : 'block';
    }
  }

  async function api(url, options = {}) {
    const init = Object.assign({
      headers: { 'Accept': 'application/json' }
    }, options);
    if (init.body && typeof init.body !== 'string') {
      init.headers['Content-Type'] = 'application/json';
      init.body = JSON.stringify(init.body);
    }
    const res = await fetch(url, init);
    if (res.status === 204) return null;
    const text = await res.text();
    let payload = null;
    try { payload = text ? JSON.parse(text) : null; } catch { payload = null; }
    if (!res.ok) {
      const err = new Error((payload && payload.message) || `Yêu cầu thất bại (${res.status})`);
      err.status = res.status;
      err.fields = (payload && payload.fields) || {};
      throw err;
    }
    return payload;
  }

  function toast(message, type = 'info', duration = 3800) {
    let container = document.getElementById('toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      container.className = 'toast-container';
      document.body.appendChild(container);
    }
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.setAttribute('role', 'status');
    const text = document.createElement('span');
    text.textContent = message;
    const close = document.createElement('button');
    close.type = 'button';
    close.className = 'btn btn-ghost btn-sm';
    close.textContent = '×';
    close.style.padding = '0 4px';
    close.style.height = '20px';
    close.onclick = () => el.remove();
    el.append(text, close);
    container.appendChild(el);
    if (duration > 0) {
      setTimeout(() => { el.remove(); }, duration);
    }
  }

  function openModal(id) {
    const el = typeof id === 'string' ? document.getElementById(id) : id;
    if (!el) return;
    el.classList.add('open');
    const firstInput = el.querySelector('input:not([type=hidden]), select, textarea');
    if (firstInput) setTimeout(() => firstInput.focus(), 40);
  }

  function closeModal(id) {
    const el = typeof id === 'string' ? document.getElementById(id) : id;
    if (el) el.classList.remove('open');
  }

  function clearFormErrors(form) {
    form.querySelectorAll('.field-error').forEach(el => { el.textContent = ''; });
    const summary = form.querySelector('.form-error-summary');
    if (summary) {
      summary.style.display = 'none';
      summary.textContent = '';
    }
  }

  function showFormErrors(form, err) {
    clearFormErrors(form);
    const fields = err.fields || {};
    Object.entries(fields).forEach(([key, msg]) => {
      const target = form.querySelector(`[data-error-for="${key}"]`);
      if (target) target.textContent = msg;
    });
    const summary = form.querySelector('.form-error-summary');
    if (summary) {
      summary.textContent = err.message || 'Vui lòng kiểm tra lại dữ liệu.';
      summary.style.display = 'flex';
    }
  }

  function fmtMoney(val) {
    return Number(val || 0).toLocaleString('vi-VN');
  }

  function fmtDate(val) {
    if (!val) return '';
    return String(val).slice(0, 10);
  }

  function fmtDateTime(val) {
    if (!val) return '';
    return String(val).replace('T', ' ').slice(0, 19);
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#39;');
  }

  function statusBadge(status) {
    const map = {
      ACTIVE: ['badge-success', 'Đang bán'],
      DISCONTINUED: ['badge-danger', 'Ngừng bán'],
      PENDING: ['badge-warning', 'Chờ xử lý'],
      SHIPPED: ['badge-info', 'Đang giao'],
      COMPLETED: ['badge-success', 'Hoàn tất'],
      CANCELLED: ['badge-danger', 'Đã hủy'],
      PAID: ['badge-success', 'Đã thanh toán'],
      UNPAID: ['badge-warning', 'Chưa thanh toán'],
      Gold: ['badge-warning', 'Gold'],
      Silver: ['badge-neutral', 'Silver']
    };
    const [cls, label] = map[status] || ['badge-neutral', status || '—'];
    return `<span class="badge ${cls}">${escapeHtml(label)}</span>`;
  }

  function renderPagination(container, pageData, onChange) {
    if (!container) return;
    const total = pageData.totalElements || 0;
    const size = pageData.size || 50;
    const number = pageData.number || 0;
    const totalPages = Math.max(1, pageData.totalPages || 1);
    const start = total === 0 ? 0 : number * size + 1;
    const end = Math.min(total, (number + 1) * size);

    container.innerHTML = `
      <span class="page-info">Hiển thị <strong>${start.toLocaleString('vi-VN')}–${end.toLocaleString('vi-VN')}</strong> / <strong>${total.toLocaleString('vi-VN')}</strong> bản ghi</span>
      <select class="select" data-role="page-size" aria-label="Số dòng mỗi trang" style="height:30px;padding:0 8px;">
        ${[25, 50, 100, 200].map(n => `<option value="${n}" ${n === size ? 'selected' : ''}>${n} / trang</option>`).join('')}
      </select>
      <button type="button" class="btn btn-sm" data-role="first" ${number <= 0 ? 'disabled' : ''}>«</button>
      <button type="button" class="btn btn-sm" data-role="prev" ${number <= 0 ? 'disabled' : ''}>Trước</button>
      <span style="padding:0 6px;font-weight:600;font-variant-numeric:tabular-nums;">${number + 1} / ${totalPages}</span>
      <button type="button" class="btn btn-sm" data-role="next" ${number >= totalPages - 1 ? 'disabled' : ''}>Sau</button>
      <button type="button" class="btn btn-sm" data-role="last" ${number >= totalPages - 1 ? 'disabled' : ''}>»</button>
    `;

    container.querySelector('[data-role="page-size"]').onchange = e => onChange(0, Number(e.target.value));
    container.querySelector('[data-role="first"]').onclick = () => onChange(0, size);
    container.querySelector('[data-role="prev"]').onclick = () => onChange(Math.max(0, number - 1), size);
    container.querySelector('[data-role="next"]').onclick = () => onChange(Math.min(totalPages - 1, number + 1), size);
    container.querySelector('[data-role="last"]').onclick = () => onChange(totalPages - 1, size);
  }

  function initShell() {
    const prefs = getPrefs();
    applyTheme(prefs.theme, prefs.skin);

    const shell = document.getElementById('app-shell');
    const menuBtn = document.getElementById('mobile-menu-btn');
    const backdrop = document.getElementById('sidebar-backdrop');
    if (menuBtn && shell) {
      menuBtn.onclick = () => shell.classList.toggle('nav-open');
    }
    if (backdrop && shell) {
      backdrop.onclick = () => shell.classList.remove('nav-open');
    }

    const themeBtn = document.getElementById('theme-toggle-btn');
    if (themeBtn) {
      themeBtn.onclick = () => {
        const current = getPrefs();
        const nextTheme = current.theme === 'dark' ? 'light' : 'dark';
        const nextSkin = nextTheme === 'dark' ? 'realgrid-dark' : 'realgrid-style';
        savePrefs({ theme: nextTheme, skin: nextSkin });
        window.dispatchEvent(new CustomEvent('erp:theme-changed', { detail: { theme: nextTheme, skin: nextSkin } }));
      };
    }

    // Modal close handlers
    document.querySelectorAll('[data-modal-close]').forEach(btn => {
      btn.addEventListener('click', () => {
        const target = btn.getAttribute('data-modal-close');
        if (target) closeModal(target);
        else closeModal(btn.closest('.modal-backdrop'));
      });
    });
    document.querySelectorAll('.modal-backdrop').forEach(bd => {
      bd.addEventListener('click', e => {
        if (e.target === bd) closeModal(bd);
      });
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        document.querySelectorAll('.modal-backdrop.open').forEach(closeModal);
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        const input = document.getElementById('quick-search-input');
        if (input) {
          e.preventDefault();
          input.focus();
        }
      }
    });

    // Quick page search
    const input = document.getElementById('quick-search-input');
    const results = document.getElementById('quick-search-results');
    if (input && results) {
      const render = (q) => {
        const term = (q || '').trim().toLowerCase();
        const matches = QUICK_PAGES.filter(p =>
          !term || p.label.toLowerCase().includes(term) || p.hint.toLowerCase().includes(term)
        );
        if (!matches.length) {
          results.innerHTML = `<div style="padding:10px;color:var(--text-muted);font-size:12.5px;">Không tìm thấy trang phù hợp</div>`;
        } else {
          results.innerHTML = matches.map(m =>
            `<a href="${m.url}">${escapeHtml(m.label)}<span>${m.hint}</span></a>`
          ).join('');
        }
      };
      input.addEventListener('focus', () => {
        render(input.value);
        results.classList.add('open');
      });
      input.addEventListener('input', () => {
        render(input.value);
        results.classList.add('open');
      });
      document.addEventListener('click', e => {
        if (!input.contains(e.target) && !results.contains(e.target)) {
          results.classList.remove('open');
        }
      });
    }
  }

  window.ERP = {
    getPrefs,
    savePrefs,
    applyTheme,
    api,
    toast,
    openModal,
    closeModal,
    clearFormErrors,
    showFormErrors,
    fmtMoney,
    fmtDate,
    fmtDateTime,
    escapeHtml,
    statusBadge,
    renderPagination
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initShell);
  } else {
    initShell();
  }
})();
