(function () {
  const warehouses = (window.INVENTORY_REFS && window.INVENTORY_REFS.warehouses) || [];
  const intCols = ['quantity', 'reservedQuantity', 'reorderLevel'];
  const state = { page: 0, size: 50, dirty: false };
  let rg = null;

  const fields = [
    ...['inventoryId', 'warehouseId', 'productId', ...intCols, 'availableQuantity'].map(fieldName => ({ fieldName, dataType: 'number' })),
    ...['sku', 'productName', 'warehouseName', 'location', 'lastUpdated'].map(fieldName => ({ fieldName, dataType: 'text' }))
  ];

  function calcAvailable(grid, index) {
    return (Number(grid.getValue(index.itemIndex, 'quantity')) || 0) -
           (Number(grid.getValue(index.itemIndex, 'reservedQuantity')) || 0);
  }

  const columns = [
    { name: 'sku', fieldName: 'sku', header: { text: 'SKU' }, width: 120, editable: false },
    { name: 'productName', fieldName: 'productName', header: { text: 'Sản phẩm' }, width: 200, editable: false },
    { name: 'warehouseId', fieldName: 'warehouseId', header: { text: 'Kho hàng' }, width: 165, editable: true,
      lookupDisplay: true,
      values: warehouses.map(w => String(w.id)),
      labels: warehouses.map(w => w.name),
      editor: { type: 'dropdown', dropDownCount: 10 } },
    { name: 'quantity', fieldName: 'quantity', header: { text: 'Tồn' }, width: 95, editable: true,
      editor: { type: 'number', integerOnly: true }, numberFormat: '#,##0', styleName: 'rg-number' },
    { name: 'reservedQuantity', fieldName: 'reservedQuantity', header: { text: 'Giữ chỗ' }, width: 95, editable: true,
      editor: { type: 'number', integerOnly: true }, numberFormat: '#,##0', styleName: 'rg-number' },
    { name: 'reorderLevel', fieldName: 'reorderLevel', header: { text: 'Ngưỡng' }, width: 95, editable: true,
      editor: { type: 'number', integerOnly: true }, numberFormat: '#,##0', styleName: 'rg-number' },
    { name: 'availableQuantity', fieldName: 'availableQuantity', header: { text: 'Khả dụng' }, width: 110, editable: false,
      styleName: 'rg-number',
      displayCallback: (grid, index) => ERP.fmtMoney(calcAvailable(grid, index)),
      styleCallback: (grid, cell) => {
        const n = calcAvailable(grid, cell.index);
        if (n < 0) return 'rg-stock-invalid';
        if (n <= (Number(grid.getValue(cell.index.itemIndex, 'reorderLevel')) || 0)) return 'rg-stock-low';
      } },
    { name: 'location', fieldName: 'location', header: { text: 'Vị trí kệ' }, width: 120, editable: true, editor: { type: 'text' } },
    { name: 'productId', fieldName: 'productId', header: { text: 'Mã SP' }, width: 85, editable: true, editor: { type: 'number', integerOnly: true }, styleName: 'rg-number' },
    { name: 'lastUpdated', fieldName: 'lastUpdated', header: { text: 'Cập nhật' }, width: 160, editable: false, displayCallback: (_, __, v) => ERP.fmtDateTime(v) },
    { name: 'inventoryId', fieldName: 'inventoryId', header: { text: 'ID' }, width: 80, editable: false, styleName: 'rg-number' }
  ];

  function syncDirty() {
    if (!rg) return;
    const p = rg.provider;
    const created = p.getStateRows('created').length;
    const updated = p.getStateRows('updated').length;
    const deleted = p.getStateRows('deleted').length;
    const total = created + updated + deleted;
    state.dirty = total > 0;

    document.getElementById('btn-inv-save').disabled = !state.dirty;
    document.getElementById('btn-inv-discard').disabled = !state.dirty;
    document.getElementById('btn-inv-undo').disabled = !p.canUndo();
    document.getElementById('btn-inv-redo').disabled = !p.canRedo();

    const bar = document.getElementById('dirty-bar');
    bar.classList.toggle('visible', state.dirty);
    if (state.dirty) {
      document.getElementById('dirty-summary').textContent =
        `Có ${total} dòng thay đổi chưa lưu (+${created} mới, ~${updated} sửa, -${deleted} xóa)`;
    }
    document.getElementById('inv-state-info').textContent =
      `C:${created} · U:${updated} · D:${deleted} | Undo: ${p.canUndo() ? 'Có' : 'Không'}`;
  }

  window.addEventListener('beforeunload', e => {
    if (state.dirty) {
      e.preventDefault();
      e.returnValue = '';
    }
  });

  function initGrid() {
    const host = document.getElementById('inventory-grid');
    rg = RGHelper.createGrid(host, {
      fields,
      columns,
      undoable: true,
      configure(grid, provider) {
        provider.setOptions({ softDeleting: true, deleteCreated: true, restoreMode: 'auto', checkStates: true });
        grid.setEditOptions({ editable: true, commitByCell: true, commitWhenLeave: true });
        grid.setStateBar({ visible: true });
        grid.setCheckBar({ visible: false });
        grid.setFooter({ visible: false });
        grid.onValidateColumn = (_, column, __, value) => {
          if (intCols.includes(column.name) && (value == null || !Number.isInteger(Number(value)) || Number(value) < 0)) {
            return { level: 'error', message: 'Nhập số nguyên không âm' };
          }
        };
        provider.onRowStateChanged =
        provider.onRowStatesChanged =
        provider.onDataChanged =
        provider.onRowInserted =
        provider.onRowDeleted =
        provider.onRowUpdated = syncDirty;
      }
    });
  }

  async function load() {
    if (state.dirty && !confirm('Bạn có thay đổi chưa lưu. Tiếp tục tải lại sẽ mất thay đổi?')) return;
    const wh = document.getElementById('inv-warehouse').value;
    const kw = document.getElementById('inv-keyword').value.trim();
    const qs = new URLSearchParams({ page: state.page, size: state.size, sort: 'id,asc', keyword: kw });
    if (wh) qs.set('warehouseId', wh);

    try {
      const data = await ERP.api(`/api/inventory?${qs}`);
      document.getElementById('inv-meta').textContent =
        `Tổng ${data.totalElements.toLocaleString('vi-VN')} dòng tồn kho · Trang ${data.number + 1}/${Math.max(1, data.totalPages)}`;
      if (rg) {
        rg.provider.clearRowStates(true);
        rg.setRows(data.content.map(r => Object.assign({}, r, { warehouseId: String(r.warehouseId) })));
        rg.provider.clearSavePoints();
        rg.provider.clearRowStates(false);
        syncDirty();
      } else {
        RGHelper.renderFallbackTable(document.getElementById('inventory-grid'), [
          { key: 'sku', label: 'SKU' },
          { key: 'productName', label: 'Sản phẩm' },
          { key: 'warehouseName', label: 'Kho' },
          { key: 'quantity', label: 'Tồn', num: true },
          { key: 'reservedQuantity', label: 'Giữ chỗ', num: true },
          { key: 'availableQuantity', label: 'Khả dụng', num: true },
          { key: 'reorderLevel', label: 'Ngưỡng', num: true },
          { key: 'location', label: 'Vị trí' }
        ], data.content);
      }
      ERP.renderPagination(document.getElementById('inv-pagination'), data, (p, s) => {
        state.page = p; state.size = s; load();
      });
    } catch (e) {
      ERP.toast(e.message, 'error');
    }
  }

  document.getElementById('btn-inv-undo').onclick = () => { if (rg) { rg.provider.undo(); syncDirty(); } };
  document.getElementById('btn-inv-redo').onclick = () => { if (rg) { rg.provider.redo(); syncDirty(); } };
  document.getElementById('btn-inv-add').onclick = () => {
    if (!rg) return ERP.toast('Cần license RealGrid để thêm dòng trực tiếp.', 'warning');
    const firstWh = warehouses[0] ? String(warehouses[0].id) : '1';
    rg.provider.insertRow(0, {
      inventoryId: null, warehouseId: firstWh, productId: 1,
      sku: '(Mới)', productName: 'Chỉnh Mã SP & Kho',
      quantity: 10, reservedQuantity: 0, reorderLevel: 5, availableQuantity: 10, location: 'A-01'
    });
    rg.grid.setCurrent({ itemIndex: 0, column: 'productId' });
    syncDirty();
  };
  document.getElementById('btn-inv-delete').onclick = () => {
    if (!rg) return;
    const cur = rg.grid.getCurrent();
    if (cur.dataRow < 0) return ERP.toast('Hãy chọn 1 dòng cần xóa/khôi phục.', 'info');
    const st = rg.provider.getRowState(cur.dataRow);
    if (st === 'deleted' || st === 'createAndDeleted') {
      rg.provider.setRowState(cur.dataRow, 'none');
    } else {
      rg.provider.removeRow(cur.dataRow);
    }
    syncDirty();
  };
  document.getElementById('btn-inv-discard').onclick = () => {
    if (!rg || !confirm('Hủy toàn bộ thay đổi chưa lưu trên trang này?')) return;
    state.dirty = false;
    load();
  };
  document.getElementById('btn-inv-save').onclick = async () => {
    if (!rg) return;
    rg.grid.commit(true);
    const p = rg.provider;
    const changes = [];
    for (const rowIdx of [...p.getStateRows('created'), ...p.getStateRows('updated')]) {
      const r = p.getJsonRow(rowIdx);
      const q = Number(r.quantity), res = Number(r.reservedQuantity), ro = Number(r.reorderLevel);
      if (q < res) {
        ERP.toast(`SKU ${r.sku}: Giữ chỗ (${res}) vượt quá tồn kho (${q}).`, 'error');
        return;
      }
      changes.push({
        inventoryId: r.inventoryId || null,
        warehouseId: Number(r.warehouseId),
        productId: Number(r.productId),
        quantity: q, reservedQuantity: res, reorderLevel: ro,
        location: r.location || null
      });
    }
    const deleted = p.getStateRows('deleted')
      .map(idx => p.getJsonRow(idx).inventoryId)
      .filter(Boolean);

    if (!changes.length && !deleted.length) return;
    try {
      await ERP.api('/api/inventory/batch', { method: 'POST', body: { changes, deleted } });
      ERP.toast(`Đã lưu lô thành công (${changes.length} cập nhật, ${deleted.length} xóa).`, 'success');
      state.dirty = false;
      load();
    } catch (err) {
      ERP.toast(err.message, 'error');
    }
  };

  document.getElementById('inv-search').onclick = () => { state.page = 0; load(); };
  document.getElementById('inv-warehouse').onchange = () => { state.page = 0; load(); };
  document.getElementById('inv-keyword').addEventListener('keydown', e => {
    if (e.key === 'Enter') { state.page = 0; load(); }
  });

  initGrid();
  load();
})();
