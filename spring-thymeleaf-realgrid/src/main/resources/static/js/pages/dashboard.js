(function () {
  function renderBars(elId, points, barClass = '') {
    const host = document.getElementById(elId);
    if (!host) return;
    if (!points || !points.length) {
      host.innerHTML = '<div style="color:var(--text-muted);font-size:13px;">Chưa có dữ liệu</div>';
      return;
    }
    const max = Math.max(1, ...points.map(p => Number(p.amount) || 0));
    host.innerHTML = points.map(p => {
      const pct = Math.max(2, (Number(p.amount) / max) * 100);
      return `
        <div class="bar-row">
          <span class="bar-label" title="${ERP.escapeHtml(p.label)}">${ERP.escapeHtml(p.label)}</span>
          <div class="bar-track"><div class="bar-fill ${barClass}" style="width:${pct.toFixed(1)}%"></div></div>
          <span class="bar-val">${ERP.fmtMoney(p.amount)}</span>
        </div>
      `;
    }).join('');
  }

  const data = window.DASHBOARD_DATA;
  if (data) {
    renderBars('chart-monthly', data.monthly, '');
    renderBars('chart-sales', data.sales, 'blue');
    renderBars('chart-statuses', data.statuses, 'amber');
    renderBars('chart-inventory', data.inventory, '');
  }

  const moneyCol = { numberFormat: '#,##0.##', styleName: 'rg-number' };
  const negStyle = (_, cell) => (cell.value < 0 ? 'rg-negative' : undefined);

  const fields = [
    { fieldName: 'transactionId', dataType: 'number' },
    { fieldName: 'transactionDate', dataType: 'text' },
    { fieldName: 'department', dataType: 'text' },
    { fieldName: 'category', dataType: 'text' },
    { fieldName: 'revenue', dataType: 'number' },
    { fieldName: 'expense', dataType: 'number' },
    { fieldName: 'profit', dataType: 'number' },
    { fieldName: 'tax', dataType: 'number' },
    { fieldName: 'netAmount', dataType: 'number' }
  ];
  const columns = [
    { name: 'transactionDate', fieldName: 'transactionDate', header: { text: 'Ngày' }, width: 120, footer: { text: 'Tổng trang' } },
    { name: 'department', fieldName: 'department', header: { text: 'Phòng ban' }, width: 150 },
    { name: 'category', fieldName: 'category', header: { text: 'Nhóm' }, width: 130 },
    { name: 'revenue', fieldName: 'revenue', header: { text: 'Doanh thu (₫)' }, width: 150, ...moneyCol, footer: { expression: 'sum', ...moneyCol } },
    { name: 'expense', fieldName: 'expense', header: { text: 'Chi phí (₫)' }, width: 150, ...moneyCol, footer: { expression: 'sum', ...moneyCol } },
    { name: 'profit', fieldName: 'profit', header: { text: 'Lợi nhuận (₫)' }, width: 150, ...moneyCol, styleCallback: negStyle, footer: { expression: 'sum', ...moneyCol } },
    { name: 'tax', fieldName: 'tax', header: { text: 'Thuế (₫)' }, width: 130, ...moneyCol, footer: { expression: 'sum', ...moneyCol } },
    { name: 'netAmount', fieldName: 'netAmount', header: { text: 'Ròng (₫)' }, width: 150, ...moneyCol, styleCallback: negStyle, footer: { expression: 'sum', ...moneyCol } }
  ];

  async function loadRecent() {
    const host = document.getElementById('dashboard-grid');
    try {
      const page = await ERP.api('/api/transactions?size=8&sort=transactionDate,desc');
      const rg = RGHelper.createGrid(host, {
        fields,
        columns,
        configure(grid) {
          grid.setCheckBar({ visible: false });
          grid.setStateBar({ visible: false });
          grid.setFooter({ visible: true });
          grid.setDisplayOptions({ fitStyle: 'evenFill', rowHeight: 34 });
        }
      });
      if (rg) {
        rg.setRows(page.content);
      } else {
        RGHelper.renderFallbackTable(host, [
          { key: 'transactionDate', label: 'Ngày' },
          { key: 'department', label: 'Phòng ban' },
          { key: 'category', label: 'Nhóm' },
          { key: 'revenue', label: 'Doanh thu (₫)', num: true, render: r => ERP.fmtMoney(r.revenue) },
          { key: 'expense', label: 'Chi phí (₫)', num: true, render: r => ERP.fmtMoney(r.expense) },
          { key: 'netAmount', label: 'Ròng (₫)', num: true, render: r => ERP.fmtMoney(r.netAmount) }
        ], page.content);
      }
    } catch (e) {
      host.innerHTML = `<div style="padding:16px;color:var(--danger);">${ERP.escapeHtml(e.message)}</div>`;
    }
  }

  loadRecent();
})();
