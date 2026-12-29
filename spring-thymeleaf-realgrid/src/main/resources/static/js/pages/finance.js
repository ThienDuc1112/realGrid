(function () {
  const state = { page: 0, size: 100, rows: [], groupBy: ['department', 'category'] };
  let rg = null;

  const money = { numberFormat: '#,##0.##', styleName: 'rg-number' };
  const agg = { ...money, groupFooter: { expression: 'sum', ...money }, footer: { expression: 'sum', ...money } };
  const neg = (_, cell) => (cell.value < 0 ? 'rg-negative' : undefined);

  const fields = [
    { fieldName: 'transactionId', dataType: 'number' },
    { fieldName: 'transactionDate', dataType: 'text' },
    { fieldName: 'departmentId', dataType: 'number' },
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
    { name: 'department', fieldName: 'department', header: { text: 'Phòng ban' }, width: 155 },
    { name: 'category', fieldName: 'category', header: { text: 'Nhóm' }, width: 130 },
    { name: 'revenue', fieldName: 'revenue', header: { text: 'Doanh thu (₫)' }, width: 155, ...agg, styleCallback: neg },
    { name: 'expense', fieldName: 'expense', header: { text: 'Chi phí (₫)' }, width: 155, ...agg, styleCallback: neg },
    { name: 'profit', fieldName: 'profit', header: { text: 'Lợi nhuận (₫)' }, width: 155, ...agg, styleCallback: neg },
    { name: 'tax', fieldName: 'tax', header: { text: 'Thuế (₫)' }, width: 140, ...agg, styleCallback: neg },
    { name: 'netAmount', fieldName: 'netAmount', header: { text: 'Ròng (₫)' }, width: 155, ...agg, styleCallback: neg }
  ];

  function initGrid() {
    rg = RGHelper.createGrid(document.getElementById('finance-grid'), {
      fields,
      columns,
      configure(grid) {
        grid.setCheckBar({ visible: false });
        grid.setStateBar({ visible: false });
        grid.setFooter({ visible: true });
        grid.setRowGroup({ expandedAdornments: 'both', collapsedAdornments: 'summary' });
        grid.onCellDblClicked = (_, click) => {
          if (click.dataRow >= 0 && state.rows[click.dataRow]) openEdit(state.rows[click.dataRow]);
        };
      }
    });
  }

  async function load() {
    const qs = new URLSearchParams({
      page: state.page, size: state.size, sort: 'transactionDate,desc',
      keyword: document.getElementById('fin-keyword').value.trim()
    });
    const dept = document.getElementById('fin-department').value;
    const from = document.getElementById('fin-from').value;
    const to = document.getElementById('fin-to').value;
    if (dept) qs.set('departmentId', dept);
    if (from) qs.set('from', from);
    if (to) qs.set('to', to);

    try {
      const data = await ERP.api(`/api/transactions?${qs}`);
      state.rows = data.content;
      document.getElementById('fin-meta').textContent = `Tổng ${data.totalElements.toLocaleString('vi-VN')} giao dịch`;
      if (rg) {
        rg.setRows(data.content);
        rg.grid.groupBy(state.groupBy);
      } else {
        RGHelper.renderFallbackTable(document.getElementById('finance-grid'), [
          { key: 'transactionDate', label: 'Ngày' },
          { key: 'department', label: 'Phòng ban' },
          { key: 'category', label: 'Nhóm' },
          { key: 'revenue', label: 'Doanh thu (₫)', num: true, render: r => ERP.fmtMoney(r.revenue) },
          { key: 'expense', label: 'Chi phí (₫)', num: true, render: r => ERP.fmtMoney(r.expense) },
          { key: 'profit', label: 'Lợi nhuận (₫)', num: true, render: r => ERP.fmtMoney(r.profit) },
          { key: 'tax', label: 'Thuế (₫)', num: true, render: r => ERP.fmtMoney(r.tax) },
          { key: 'netAmount', label: 'Ròng (₫)', num: true, render: r => ERP.fmtMoney(r.netAmount) }
        ], data.content, openEdit);
      }
      ERP.renderPagination(document.getElementById('fin-pagination'), data, (p, s) => {
        state.page = p; state.size = s; load();
      });
    } catch (e) {
      ERP.toast(e.message, 'error');
    }
  }

  function openEdit(row) {
    const f = document.getElementById('finance-form');
    ERP.clearFormErrors(f);
    f.id.value = row.transactionId;
    ['transactionDate', 'departmentId', 'category', 'revenue', 'expense', 'tax'].forEach(k => {
      f[k].value = row[k] ?? '';
    });
    document.getElementById('finance-modal-title').textContent = `Sửa giao dịch #${row.transactionId}`;
    document.getElementById('btn-delete-tx').style.display = 'inline-flex';
    ERP.openModal('finance-modal');
  }

  document.querySelectorAll('[data-fin-group]').forEach(btn => {
    btn.onclick = () => {
      document.querySelectorAll('[data-fin-group]').forEach(b => b.classList.remove('active-chip'));
      btn.classList.add('active-chip');
      const raw = btn.getAttribute('data-fin-group');
      state.groupBy = raw ? raw.split(',') : [];
      if (rg) rg.grid.groupBy(state.groupBy);
    };
  });

  document.getElementById('btn-add-tx').onclick = () => {
    const f = document.getElementById('finance-form');
    f.reset();
    ERP.clearFormErrors(f);
    f.id.value = '';
    f.transactionDate.value = new Date().toISOString().slice(0, 10);
    document.getElementById('finance-modal-title').textContent = 'Ghi nhận giao dịch';
    document.getElementById('btn-delete-tx').style.display = 'none';
    ERP.openModal('finance-modal');
  };

  document.getElementById('finance-form').addEventListener('submit', async e => {
    e.preventDefault();
    const f = e.target;
    const id = f.id.value;
    const body = {
      transactionDate: f.transactionDate.value,
      departmentId: Number(f.departmentId.value),
      category: f.category.value.trim(),
      revenue: Number(f.revenue.value),
      expense: Number(f.expense.value),
      tax: Number(f.tax.value)
    };
    try {
      await ERP.api(id ? `/api/transactions/${id}` : '/api/transactions', { method: id ? 'PUT' : 'POST', body });
      ERP.toast(id ? 'Đã cập nhật giao dịch.' : 'Đã ghi nhận giao dịch.', 'success');
      ERP.closeModal('finance-modal');
      load();
    } catch (err) {
      ERP.showFormErrors(f, err);
    }
  });

  document.getElementById('btn-delete-tx').onclick = async () => {
    const id = document.getElementById('finance-form').id.value;
    if (!id || !confirm('Xóa giao dịch này?')) return;
    try {
      await ERP.api(`/api/transactions/${id}`, { method: 'DELETE' });
      ERP.toast('Đã xóa giao dịch.', 'success');
      ERP.closeModal('finance-modal');
      load();
    } catch (err) {
      ERP.toast(err.message, 'error');
    }
  };

  document.getElementById('btn-fin-search').onclick = () => { state.page = 0; load(); };
  document.getElementById('btn-export-finance').onclick = () => rg && RGHelper.exportExcel(rg.grid, 'tai-chinh.xlsx');

  initGrid();
  load();
})();
