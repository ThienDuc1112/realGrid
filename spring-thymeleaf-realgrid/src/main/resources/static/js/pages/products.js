(function () {
  const state = { page: 0, size: ERP.getPrefs().pageSize || 50, rows: [] };
  let rg = null;

  const fields = [
    { fieldName: 'id', dataType: 'number' },
    { fieldName: 'sku', dataType: 'text' },
    { fieldName: 'productName', dataType: 'text' },
    { fieldName: 'category', dataType: 'text' },
    { fieldName: 'brand', dataType: 'text' },
    { fieldName: 'price', dataType: 'number' },
    { fieldName: 'cost', dataType: 'number' },
    { fieldName: 'stockQuantity', dataType: 'number' },
    { fieldName: 'active', dataType: 'boolean' },
    { fieldName: 'status', dataType: 'text' },
    { fieldName: 'createdAt', dataType: 'text' },
    { fieldName: 'updatedAt', dataType: 'text' }
  ];

  const money = { numberFormat: '#,##0', styleName: 'rg-number' };
  const columns = [
    { name: 'sku', fieldName: 'sku', header: { text: 'SKU' }, width: 120, footer: { text: 'Tổng trang' } },
    { name: 'productName', fieldName: 'productName', header: { text: 'Tên sản phẩm' }, width: 240,
      styleCallback: (grid, cell) => grid.getValue(cell.index.itemIndex, 'active') ? undefined : 'rg-discontinued' },
    { name: 'category', fieldName: 'category', header: { text: 'Danh mục' }, width: 140 },
    { name: 'brand', fieldName: 'brand', header: { text: 'Thương hiệu' }, width: 130 },
    { name: 'price', fieldName: 'price', header: { text: 'Giá bán (₫)' }, width: 135, ...money, footer: { expression: 'avg', ...money } },
    { name: 'cost', fieldName: 'cost', header: { text: 'Giá vốn (₫)' }, width: 135, ...money },
    { name: 'stockQuantity', fieldName: 'stockQuantity', header: { text: 'Tồn kho' }, width: 105, numberFormat: '#,##0', styleName: 'rg-number',
      footer: { expression: 'sum', numberFormat: '#,##0', styleName: 'rg-number' },
      styleCallback: (_, cell) => cell.value <= 10 ? 'rg-stock-low' : undefined },
    { name: 'active', fieldName: 'active', header: { text: 'Đang bán' }, width: 95, booleanFormat: 'Không:Có' },
    { name: 'status', fieldName: 'status', header: { text: 'Trạng thái' }, width: 130 },
    { name: 'createdAt', fieldName: 'createdAt', header: { text: 'Ngày tạo' }, width: 155, displayCallback: (_, __, v) => ERP.fmtDateTime(v) },
    { name: 'updatedAt', fieldName: 'updatedAt', header: { text: 'Cập nhật' }, width: 155, displayCallback: (_, __, v) => ERP.fmtDateTime(v) },
    { name: 'id', fieldName: 'id', header: { text: 'ID' }, width: 75, styleName: 'rg-number' }
  ];

  function updateSelection() {
    if (!rg) return;
    const rows = rg.grid.getCheckedRows();
    const bulkBtn = document.getElementById('btn-bulk-delete');
    const info = document.getElementById('products-selection-info');
    bulkBtn.disabled = rows.length === 0;
    bulkBtn.textContent = `Xóa đã chọn (${rows.length})`;
    info.textContent = rows.length ? `Đã chọn ${rows.length} sản phẩm` : 'Chưa chọn dòng nào';
  }

  function initGrid() {
    const host = document.getElementById('products-grid');
    rg = RGHelper.createGrid(host, {
      fields,
      columns,
      configure(grid) {
        grid.setCheckBar({ visible: true, exclusive: false, showAll: true });
        grid.setStateBar({ visible: false });
        grid.setFooter({ visible: true });
        grid.onItemChecked = updateSelection;
        grid.onItemAllChecked = updateSelection;
        grid.onCellDblClicked = (_, click) => {
          if (click.dataRow >= 0 && state.rows[click.dataRow]) {
            openEdit(state.rows[click.dataRow]);
          }
        };
        grid.setContextMenu([
          { label: 'Chỉnh sửa sản phẩm' },
          { label: 'Sao chép ô' }
        ]);
        grid.onContextMenuItemClicked = (_, item, click) => {
          if (item.label === 'Chỉnh sửa sản phẩm' && click.dataRow >= 0) {
            openEdit(state.rows[click.dataRow]);
          } else {
            grid.copyToClipboard(grid.getSelection(), true);
          }
        };
      }
    });
  }

  async function load() {
    const kw = document.getElementById('filter-keyword').value.trim();
    const cat = document.getElementById('filter-category').value;
    const low = document.getElementById('filter-low-stock').checked;
    const sort = document.getElementById('filter-sort').value;
    const qs = new URLSearchParams({
      page: state.page, size: state.size, sort,
      keyword: kw, category: cat, lowStock: String(low)
    });
    const meta = document.getElementById('products-meta');
    meta.textContent = 'Đang tải…';

    try {
      const data = await ERP.api(`/api/products?${qs}`);
      state.rows = data.content;
      meta.textContent = `Tổng ${data.totalElements.toLocaleString('vi-VN')} sản phẩm · Trang ${data.number + 1}/${Math.max(1, data.totalPages)}`;
      if (rg) {
        rg.setRows(data.content);
        rg.grid.checkAll(false);
        updateSelection();
      } else {
        RGHelper.renderFallbackTable(document.getElementById('products-grid'), [
          { key: 'sku', label: 'SKU' },
          { key: 'productName', label: 'Tên sản phẩm' },
          { key: 'category', label: 'Danh mục' },
          { key: 'brand', label: 'Thương hiệu' },
          { key: 'price', label: 'Giá bán (₫)', num: true, render: r => ERP.fmtMoney(r.price) },
          { key: 'stockQuantity', label: 'Tồn kho', num: true, render: r => ERP.fmtMoney(r.stockQuantity) },
          { key: 'status', label: 'Trạng thái', render: r => ERP.statusBadge(r.status) }
        ], data.content, openEdit);
      }
      ERP.renderPagination(document.getElementById('products-pagination'), data, (p, s) => {
        state.page = p; state.size = s; load();
      });
    } catch (e) {
      meta.textContent = 'Lỗi tải dữ liệu';
      ERP.toast(e.message, 'error');
    }
  }

  function openCreate() {
    const form = document.getElementById('product-form');
    form.reset();
    ERP.clearFormErrors(form);
    form.id.value = '';
    form.active.value = 'true';
    document.getElementById('product-modal-title').textContent = 'Thêm sản phẩm mới';
    document.getElementById('btn-delete-product').style.display = 'none';
    ERP.openModal('product-modal');
  }

  function openEdit(row) {
    const form = document.getElementById('product-form');
    ERP.clearFormErrors(form);
    form.id.value = row.id;
    form.sku.value = row.sku;
    form.productName.value = row.productName;
    form.categoryId.value = row.categoryId;
    form.brandId.value = row.brandId;
    form.price.value = row.price;
    form.cost.value = row.cost;
    form.active.value = String(Boolean(row.active));
    document.getElementById('product-modal-title').textContent = `Sửa sản phẩm · ${row.sku}`;
    document.getElementById('btn-delete-product').style.display = 'inline-flex';
    ERP.openModal('product-modal');
  }

  document.getElementById('product-form').addEventListener('submit', async e => {
    e.preventDefault();
    const form = e.target;
    ERP.clearFormErrors(form);
    const id = form.id.value;
    const body = {
      sku: form.sku.value.trim(),
      productName: form.productName.value.trim(),
      categoryId: Number(form.categoryId.value),
      brandId: Number(form.brandId.value),
      price: Number(form.price.value),
      cost: Number(form.cost.value),
      active: form.active.value === 'true'
    };
    try {
      if (id) {
        await ERP.api(`/api/products/${id}`, { method: 'PUT', body });
        ERP.toast('Đã cập nhật sản phẩm.', 'success');
      } else {
        await ERP.api('/api/products', { method: 'POST', body });
        ERP.toast('Đã thêm sản phẩm mới.', 'success');
      }
      ERP.closeModal('product-modal');
      load();
    } catch (err) {
      ERP.showFormErrors(form, err);
    }
  });

  document.getElementById('btn-delete-product').onclick = async () => {
    const id = document.getElementById('product-form').id.value;
    if (!id || !confirm('Bạn chắc chắn muốn xóa sản phẩm này?')) return;
    try {
      await ERP.api(`/api/products/${id}`, { method: 'DELETE' });
      ERP.toast('Đã xóa sản phẩm.', 'success');
      ERP.closeModal('product-modal');
      load();
    } catch (err) {
      ERP.toast(err.message, 'error');
    }
  };

  document.getElementById('btn-bulk-delete').onclick = async () => {
    if (!rg) return;
    const ids = rg.grid.getCheckedRows().map(idx => state.rows[idx]?.id).filter(Boolean);
    if (!ids.length || !confirm(`Xóa ${ids.length} sản phẩm đã chọn?`)) return;
    try {
      await ERP.api('/api/products/bulk-delete', { method: 'POST', body: { ids } });
      ERP.toast(`Đã xóa ${ids.length} sản phẩm.`, 'success');
      load();
    } catch (err) {
      ERP.toast(err.message, 'error');
    }
  };

  document.getElementById('btn-add-product').onclick = openCreate;
  document.getElementById('btn-search').onclick = () => { state.page = 0; load(); };
  document.getElementById('filter-keyword').addEventListener('keydown', e => {
    if (e.key === 'Enter') { state.page = 0; load(); }
  });
  document.getElementById('filter-category').onchange = () => { state.page = 0; load(); };
  document.getElementById('filter-low-stock').onchange = () => { state.page = 0; load(); };
  document.getElementById('filter-sort').onchange = () => { state.page = 0; load(); };
  document.getElementById('btn-reset').onclick = () => {
    document.getElementById('filter-keyword').value = '';
    document.getElementById('filter-category').value = '';
    document.getElementById('filter-low-stock').checked = false;
    document.getElementById('filter-sort').value = 'id,asc';
    state.page = 0;
    load();
  };

  document.getElementById('btn-export-products').onclick = () => {
    if (!rg) return ERP.toast('Cần kích hoạt RealGrid license để xuất Excel.', 'warning');
    RGHelper.exportExcel(rg.grid, 'san-pham.xlsx');
  };

  document.getElementById('btn-import-products').onclick = () => {
    document.getElementById('import-error').style.display = 'none';
    ERP.openModal('import-modal');
  };
  document.getElementById('btn-fill-sample').onclick = () => {
    const suffix = Math.floor(Math.random() * 9000) + 1000;
    document.getElementById('import-csv').value =
      `SKU-IMP-${suffix}A,Bàn phím cơ Wireless Pro,3,1,2100000,1450000,true\n` +
      `SKU-IMP-${suffix}B,Màn hình Ultrawide 34",2,2,11500000,8200000,true`;
  };
  document.getElementById('btn-submit-import').onclick = async () => {
    const raw = document.getElementById('import-csv').value.trim();
    const errBox = document.getElementById('import-error');
    errBox.style.display = 'none';
    if (!raw) {
      errBox.textContent = 'Vui lòng dán ít nhất 1 dòng CSV.';
      errBox.style.display = 'flex';
      return;
    }
    const rows = raw.split(/\r?\n/).filter(Boolean).map(line => {
      const [sku, productName, categoryId, brandId, price, cost, active] = line.split(',').map(s => s.trim());
      return {
        sku, productName,
        categoryId: Number(categoryId), brandId: Number(brandId),
        price: Number(price), cost: Number(cost),
        active: active !== 'false'
      };
    });
    try {
      const created = await ERP.api('/api/products/import', { method: 'POST', body: { rows } });
      ERP.toast(`Đã nhập thành công ${created.length} sản phẩm.`, 'success');
      ERP.closeModal('import-modal');
      load();
    } catch (err) {
      errBox.textContent = err.message;
      errBox.style.display = 'flex';
    }
  };

  initGrid();
  load();
})();
