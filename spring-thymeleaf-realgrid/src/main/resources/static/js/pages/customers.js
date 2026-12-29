(function () {
  const state = { page: 0, size: 50, rows: [] };
  let rg = null;
  const money = { numberFormat: '#,##0.##', styleName: 'rg-number' };

  const fields = [
    { fieldName: 'customerId', dataType: 'number' },
    { fieldName: 'customerCode', dataType: 'text' },
    { fieldName: 'customerName', dataType: 'text' },
    { fieldName: 'email', dataType: 'text' },
    { fieldName: 'phone', dataType: 'text' },
    { fieldName: 'country', dataType: 'text' },
    { fieldName: 'city', dataType: 'text' },
    { fieldName: 'customerType', dataType: 'text' },
    { fieldName: 'loyaltyLevel', dataType: 'text' },
    { fieldName: 'totalOrders', dataType: 'number' },
    { fieldName: 'totalSpent', dataType: 'number' },
    { fieldName: 'registeredAt', dataType: 'text' }
  ];
  const columns = [
    { name: 'customerCode', fieldName: 'customerCode', header: { text: 'Mã KH' }, width: 115, footer: { text: 'Tổng trang' } },
    { name: 'customerName', fieldName: 'customerName', header: { text: 'Khách hàng' }, width: 195 },
    { name: 'email', fieldName: 'email', header: { text: 'Email' }, width: 220,
      renderer: { type: 'link', urlCallback: (_, model) => 'mailto:' + model.value } },
    { name: 'phone', fieldName: 'phone', header: { text: 'Điện thoại' }, width: 135 },
    { name: 'country', fieldName: 'country', header: { text: 'Quốc gia' }, width: 115 },
    { name: 'city', fieldName: 'city', header: { text: 'Thành phố' }, width: 120 },
    { name: 'customerType', fieldName: 'customerType', header: { text: 'Loại khách' }, width: 120 },
    { name: 'loyaltyLevel', fieldName: 'loyaltyLevel', header: { text: 'Hạng' }, width: 100,
      styleCallback: (_, cell) => cell.value === 'Gold' ? 'rg-stock-low' : undefined },
    { name: 'totalOrders', fieldName: 'totalOrders', header: { text: 'Đơn hoàn tất' }, width: 120, numberFormat: '#,##0', styleName: 'rg-number',
      footer: { expression: 'sum', numberFormat: '#,##0', styleName: 'rg-number' } },
    { name: 'totalSpent', fieldName: 'totalSpent', header: { text: 'Đã chi (₫)' }, width: 165, ...money,
      footer: { expression: 'sum', ...money } },
    { name: 'registeredAt', fieldName: 'registeredAt', header: { text: 'Đăng ký' }, width: 120, displayCallback: (_, __, v) => ERP.fmtDate(v) }
  ];

  function updateChecked() {
    if (!rg) return;
    const count = rg.grid.getCheckedRows().length;
    document.getElementById('cust-check-info').textContent = `Đã chọn ${count} dòng`;
  }

  function initGrid() {
    rg = RGHelper.createGrid(document.getElementById('customers-grid'), {
      fields,
      columns,
      configure(grid) {
        grid.setCheckBar({ visible: true, exclusive: false, showAll: true });
        grid.setStateBar({ visible: false });
        grid.setFooter({ visible: true });
        grid.setColumnFilters('loyaltyLevel', [
          { name: 'Gold', criteria: "value = 'Gold'" },
          { name: 'Silver', criteria: "value = 'Silver'" }
        ]);
        grid.setContextMenu([
          { label: 'Sao chép ô' },
          { label: 'Sửa khách hàng' }
        ]);
        grid.onContextMenuItemClicked = (_, item, click) => {
          if (item.label === 'Sao chép ô') {
            grid.copyToClipboard(grid.getSelection(), true);
            ERP.toast('Đã sao chép vào clipboard.', 'info');
          } else if (click.dataRow >= 0 && state.rows[click.dataRow]) {
            openEdit(state.rows[click.dataRow]);
          }
        };
        grid.onItemChecked = updateChecked;
        grid.onItemAllChecked = updateChecked;
        grid.onCellDblClicked = (_, click) => {
          if (click.dataRow >= 0 && state.rows[click.dataRow]) openEdit(state.rows[click.dataRow]);
        };
      }
    });
  }

  async function load() {
    const qs = new URLSearchParams({
      page: state.page, size: state.size, sort: 'id,asc',
      keyword: document.getElementById('cust-keyword').value.trim(),
      country: document.getElementById('cust-country').value.trim(),
      loyalty: document.getElementById('cust-loyalty').value
    });
    try {
      const data = await ERP.api(`/api/customers?${qs}`);
      state.rows = data.content;
      document.getElementById('cust-meta').textContent = `Tổng ${data.totalElements.toLocaleString('vi-VN')} khách hàng`;
      if (rg) {
        rg.setRows(data.content);
        rg.grid.checkAll(false);
        updateChecked();
      } else {
        RGHelper.renderFallbackTable(document.getElementById('customers-grid'), [
          { key: 'customerCode', label: 'Mã KH' },
          { key: 'customerName', label: 'Khách hàng' },
          { key: 'email', label: 'Email' },
          { key: 'country', label: 'Quốc gia' },
          { key: 'loyaltyLevel', label: 'Hạng', render: r => ERP.statusBadge(r.loyaltyLevel) },
          { key: 'totalOrders', label: 'Đơn hoàn tất', num: true },
          { key: 'totalSpent', label: 'Đã chi (₫)', num: true, render: r => ERP.fmtMoney(r.totalSpent) }
        ], data.content, openEdit);
      }
      ERP.renderPagination(document.getElementById('cust-pagination'), data, (p, s) => {
        state.page = p; state.size = s; load();
      });
    } catch (e) {
      ERP.toast(e.message, 'error');
    }
  }

  function openEdit(row) {
    const f = document.getElementById('customer-form');
    ERP.clearFormErrors(f);
    f.id.value = row.customerId;
    ['customerCode', 'customerName', 'email', 'phone', 'country', 'city', 'customerType', 'loyaltyLevel'].forEach(k => {
      f[k].value = row[k] ?? '';
    });
    document.getElementById('customer-modal-title').textContent = `Sửa khách hàng · ${row.customerCode}`;
    document.getElementById('btn-delete-customer').style.display = 'inline-flex';
    ERP.openModal('customer-modal');
  }

  document.getElementById('btn-add-customer').onclick = () => {
    const f = document.getElementById('customer-form');
    f.reset();
    ERP.clearFormErrors(f);
    f.id.value = '';
    document.getElementById('customer-modal-title').textContent = 'Thêm khách hàng';
    document.getElementById('btn-delete-customer').style.display = 'none';
    ERP.openModal('customer-modal');
  };

  document.getElementById('customer-form').addEventListener('submit', async e => {
    e.preventDefault();
    const f = e.target;
    const id = f.id.value;
    const body = {
      customerCode: f.customerCode.value.trim(),
      customerName: f.customerName.value.trim(),
      email: f.email.value.trim(),
      phone: f.phone.value.trim() || null,
      country: f.country.value.trim(),
      city: f.city.value.trim(),
      customerType: f.customerType.value,
      loyaltyLevel: f.loyaltyLevel.value
    };
    try {
      await ERP.api(id ? `/api/customers/${id}` : '/api/customers', { method: id ? 'PUT' : 'POST', body });
      ERP.toast(id ? 'Đã cập nhật khách hàng.' : 'Đã thêm khách hàng.', 'success');
      ERP.closeModal('customer-modal');
      load();
    } catch (err) {
      ERP.showFormErrors(f, err);
    }
  });

  document.getElementById('btn-delete-customer').onclick = async () => {
    const id = document.getElementById('customer-form').id.value;
    if (!id || !confirm('Xóa khách hàng này?')) return;
    try {
      await ERP.api(`/api/customers/${id}`, { method: 'DELETE' });
      ERP.toast('Đã xóa khách hàng.', 'success');
      ERP.closeModal('customer-modal');
      load();
    } catch (err) {
      ERP.toast(err.message, 'error');
    }
  };

  document.getElementById('btn-cust-search').onclick = () => { state.page = 0; load(); };
  document.getElementById('cust-loyalty').onchange = () => { state.page = 0; load(); };
  document.getElementById('btn-cust-reset').onclick = () => {
    document.getElementById('cust-keyword').value = '';
    document.getElementById('cust-country').value = '';
    document.getElementById('cust-loyalty').value = '';
    state.page = 0;
    load();
  };
  document.getElementById('btn-export-customers').onclick = () => rg && RGHelper.exportExcel(rg.grid, 'khach-hang.xlsx', false);
  document.getElementById('btn-export-checked').onclick = () => {
    if (!rg) return;
    if (!rg.grid.getCheckedRows().length) return ERP.toast('Hãy tick chọn ít nhất 1 khách hàng.', 'info');
    RGHelper.exportExcel(rg.grid, 'khach-hang-da-chon.xlsx', true);
  };

  initGrid();
  load();
})();
