(function () {
  const cfg = window.ORDERS_CONFIG || {};
  const state = { page: 0, size: 50, rows: [], selectedOrder: null };
  let masterRg = null;
  let detailRg = null;

  const cash = { numberFormat: '#,##0.##', styleName: 'rg-number' };
  const sum = { expression: 'sum', ...cash };
  const agg = { ...cash, footer: sum, groupFooter: sum };

  const masterFields = [
    { fieldName: 'orderId', dataType: 'number' },
    { fieldName: 'orderNumber', dataType: 'text' },
    { fieldName: 'customerId', dataType: 'number' },
    { fieldName: 'customerName', dataType: 'text' },
    { fieldName: 'orderDate', dataType: 'text' },
    { fieldName: 'orderStatus', dataType: 'text' },
    { fieldName: 'paymentStatus', dataType: 'text' },
    { fieldName: 'totalAmount', dataType: 'number' },
    { fieldName: 'discount', dataType: 'number' },
    { fieldName: 'tax', dataType: 'number' },
    { fieldName: 'finalAmount', dataType: 'number' }
  ];
  const masterColumns = [
    { name: 'orderNumber', fieldName: 'orderNumber', header: { text: 'Đơn hàng' }, width: 120, footer: { text: 'Tổng trang' } },
    { name: 'customerName', fieldName: 'customerName', header: { text: 'Khách hàng' }, width: 185, mergeRule: { criteria: 'value' } },
    { name: 'orderDate', fieldName: 'orderDate', header: { text: 'Ngày đặt' }, width: 115 },
    { name: 'orderStatus', fieldName: 'orderStatus', header: { text: 'Xử lý' }, width: 115,
      styleCallback: (_, cell) => cell.value === 'PENDING' ? 'rg-pending' : (cell.value === 'COMPLETED' ? 'rg-positive' : (cell.value === 'CANCELLED' ? 'rg-negative' : undefined)) },
    { name: 'paymentStatus', fieldName: 'paymentStatus', header: { text: 'Thanh toán' }, width: 110 },
    { name: 'totalAmount', fieldName: 'totalAmount', header: { text: 'Tiền hàng' }, width: 130, ...agg },
    { name: 'discount', fieldName: 'discount', header: { text: 'Giảm' }, width: 105, ...agg },
    { name: 'tax', fieldName: 'tax', header: { text: 'Thuế' }, width: 105, ...agg },
    { name: 'finalAmount', fieldName: 'finalAmount', header: { text: 'Thành tiền' }, width: 140, ...agg },
    { name: 'orderId', fieldName: 'orderId', header: { text: 'ID' }, width: 70, styleName: 'rg-number' }
  ];

  const detailFields = [
    { fieldName: 'itemId', dataType: 'number' },
    { fieldName: 'productId', dataType: 'number' },
    { fieldName: 'sku', dataType: 'text' },
    { fieldName: 'productName', dataType: 'text' },
    { fieldName: 'quantity', dataType: 'number' },
    { fieldName: 'unitPrice', dataType: 'number' },
    { fieldName: 'amount', dataType: 'number' }
  ];
  const detailColumns = [
    { name: 'sku', fieldName: 'sku', header: { text: 'SKU' }, width: 130, footer: { text: 'Tổng cộng' } },
    { name: 'productName', fieldName: 'productName', header: { text: 'Tên sản phẩm' }, width: 260 },
    { name: 'quantity', fieldName: 'quantity', header: { text: 'Số lượng' }, width: 105, numberFormat: '#,##0', styleName: 'rg-number', footer: { expression: 'sum', numberFormat: '#,##0', styleName: 'rg-number' } },
    { name: 'unitPrice', fieldName: 'unitPrice', header: { text: 'Đơn giá (₫)' }, width: 140, ...cash },
    { name: 'amount', fieldName: 'amount', header: { text: 'Thành tiền (₫)' }, width: 155, ...cash, footer: sum },
    { name: 'itemId', fieldName: 'itemId', header: { text: 'Line ID' }, width: 80, styleName: 'rg-number' }
  ];

  function initGrids() {
    masterRg = RGHelper.createGrid(document.getElementById('orders-master-grid'), {
      fields: masterFields,
      columns: masterColumns,
      configure(grid) {
        grid.setCheckBar({ visible: false });
        grid.setStateBar({ visible: false });
        grid.setFooter({ visible: true });
        grid.setDisplayOptions({ rowHeight: 33, selectionStyle: 'singleRow' });
        grid.setColumnLayout([
          'orderNumber', 'customerName', 'orderDate',
          { name: 'statusGroup', header: { text: 'Trạng thái' }, direction: 'horizontal', items: ['orderStatus', 'paymentStatus'] },
          { name: 'amountGroup', header: { text: 'Giá trị đơn (₫)' }, direction: 'horizontal', items: ['totalAmount', 'discount', 'tax', 'finalAmount'] },
          'orderId'
        ]);
        grid.setRowGroup({ expandedAdornments: 'both', collapsedAdornments: 'summary' });
        grid.onCellClicked = (_, click) => {
          if (click.dataRow >= 0 && state.rows[click.dataRow]) {
            loadDetail(state.rows[click.dataRow].orderId);
          }
        };
      }
    });

    detailRg = RGHelper.createGrid(document.getElementById('orders-detail-grid'), {
      fields: detailFields,
      columns: detailColumns,
      configure(grid) {
        grid.setCheckBar({ visible: false });
        grid.setStateBar({ visible: false });
        grid.setFooter({ visible: true });
        grid.setDisplayOptions({ rowHeight: 32, fitStyle: 'evenFill' });
      }
    });
  }

  async function load() {
    const status = document.getElementById('order-status-filter').value;
    const kw = document.getElementById('order-keyword').value.trim();
    const qs = new URLSearchParams({ page: state.page, size: state.size, sort: 'id,desc', status, keyword: kw });

    try {
      const data = await ERP.api(`/api/orders?${qs}`);
      state.rows = data.content;
      document.getElementById('orders-meta').textContent =
        `Tổng ${data.totalElements.toLocaleString('vi-VN')} đơn hàng · Trang ${data.number + 1}/${Math.max(1, data.totalPages)}`;
      if (masterRg) {
        masterRg.setRows(data.content);
      } else {
        RGHelper.renderFallbackTable(document.getElementById('orders-master-grid'), [
          { key: 'orderNumber', label: 'Đơn hàng' },
          { key: 'customerName', label: 'Khách hàng' },
          { key: 'orderDate', label: 'Ngày đặt' },
          { key: 'orderStatus', label: 'Xử lý', render: r => ERP.statusBadge(r.orderStatus) },
          { key: 'paymentStatus', label: 'Thanh toán', render: r => ERP.statusBadge(r.paymentStatus) },
          { key: 'finalAmount', label: 'Thành tiền (₫)', num: true, render: r => ERP.fmtMoney(r.finalAmount) }
        ], data.content, row => loadDetail(row.orderId));
      }
      ERP.renderPagination(document.getElementById('orders-pagination'), data, (p, s) => {
        state.page = p; state.size = s; load();
      });
    } catch (e) {
      ERP.toast(e.message, 'error');
    }
  }

  async function loadDetail(orderId) {
    try {
      const detail = await ERP.api(`/api/orders/${orderId}`);
      state.selectedOrder = detail;
      const o = detail.order;
      document.getElementById('order-detail-panel').style.display = 'block';
      document.getElementById('orders-selected-label').textContent = `Đang xem: ${o.orderNumber} (${o.customerName})`;
      document.getElementById('detail-title').textContent = `Chi tiết đơn ${o.orderNumber}`;
      document.getElementById('detail-status-badge').innerHTML = ERP.statusBadge(o.orderStatus);
      document.getElementById('detail-payment-badge').innerHTML = ERP.statusBadge(o.paymentStatus);
      document.getElementById('detail-summary-strip').innerHTML = `
        <div class="mini-stat"><span>Khách hàng</span><strong>${ERP.escapeHtml(o.customerName)}</strong></div>
        <div class="mini-stat"><span>Ngày đặt</span><strong>${o.orderDate}</strong></div>
        <div class="mini-stat"><span>Tiền hàng</span><strong>${ERP.fmtMoney(o.totalAmount)} ₫</strong></div>
        <div class="mini-stat"><span>Giảm giá</span><strong>${ERP.fmtMoney(o.discount)} ₫</strong></div>
        <div class="mini-stat"><span>Thuế (10%)</span><strong>${ERP.fmtMoney(o.tax)} ₫</strong></div>
        <div class="mini-stat"><span>Thành tiền</span><strong style="color:var(--brand-600);">${ERP.fmtMoney(o.finalAmount)} ₫</strong></div>
      `;

      const actions = document.getElementById('detail-workflow-actions');
      const btns = [];
      if (o.orderStatus === 'PENDING') {
        btns.push(`<button type="button" class="btn btn-sm btn-primary" data-next="SHIPPED">Chuyển SHIPPED</button>`);
        btns.push(`<button type="button" class="btn btn-sm btn-danger" data-next="CANCELLED">Hủy đơn</button>`);
        btns.push(`<button type="button" class="btn btn-sm btn-danger" id="btn-delete-order">Xóa đơn</button>`);
      } else if (o.orderStatus === 'SHIPPED') {
        btns.push(`<button type="button" class="btn btn-sm btn-primary" data-next="COMPLETED">Hoàn tất (COMPLETED)</button>`);
      }
      actions.innerHTML = btns.join('');
      actions.querySelectorAll('[data-next]').forEach(btn => {
        btn.onclick = () => transitionOrder(detail, btn.getAttribute('data-next'));
      });
      const delBtn = document.getElementById('btn-delete-order');
      if (delBtn) delBtn.onclick = () => deleteOrder(o.orderId);

      if (detailRg) {
        detailRg.setRows(detail.items);
      } else {
        RGHelper.renderFallbackTable(document.getElementById('orders-detail-grid'), [
          { key: 'sku', label: 'SKU' },
          { key: 'productName', label: 'Sản phẩm' },
          { key: 'quantity', label: 'SL', num: true },
          { key: 'unitPrice', label: 'Đơn giá (₫)', num: true, render: r => ERP.fmtMoney(r.unitPrice) },
          { key: 'amount', label: 'Thành tiền (₫)', num: true, render: r => ERP.fmtMoney(r.amount) }
        ], detail.items);
      }
    } catch (e) {
      ERP.toast(e.message, 'error');
    }
  }

  async function transitionOrder(detail, nextStatus) {
    const o = detail.order;
    try {
      await ERP.api(`/api/orders/${o.orderId}`, {
        method: 'PUT',
        body: {
          orderNumber: o.orderNumber,
          customerId: o.customerId,
          orderDate: o.orderDate,
          discount: o.discount,
          paymentStatus: nextStatus === 'COMPLETED' ? 'PAID' : o.paymentStatus,
          orderStatus: nextStatus,
          items: detail.items.map(i => ({
            itemId: i.itemId, productId: i.productId, quantity: i.quantity, unitPrice: i.unitPrice
          }))
        }
      });
      ERP.toast(`Đã chuyển đơn ${o.orderNumber} → ${nextStatus}.`, 'success');
      load();
      loadDetail(o.orderId);
    } catch (err) {
      ERP.toast(err.message, 'error');
    }
  }

  async function deleteOrder(orderId) {
    if (!confirm('Xóa đơn hàng PENDING này?')) return;
    try {
      await ERP.api(`/api/orders/${orderId}`, { method: 'DELETE' });
      ERP.toast('Đã xóa đơn hàng.', 'success');
      document.getElementById('order-detail-panel').style.display = 'none';
      load();
    } catch (err) {
      ERP.toast(err.message, 'error');
    }
  }

  document.getElementById('btn-group-none').onclick = () => masterRg && masterRg.grid.groupBy([]);
  document.getElementById('btn-group-status').onclick = () => masterRg && masterRg.grid.groupBy(['orderStatus']);
  document.getElementById('btn-group-customer').onclick = () => masterRg && masterRg.grid.groupBy(['customerName']);
  document.getElementById('btn-order-search').onclick = () => { state.page = 0; load(); };
  document.getElementById('order-status-filter').onchange = () => { state.page = 0; load(); };
  document.getElementById('order-keyword').addEventListener('keydown', e => {
    if (e.key === 'Enter') { state.page = 0; load(); }
  });
  document.getElementById('btn-export-orders').onclick = () => {
    if (!masterRg) return ERP.toast('Cần license RealGrid để xuất Excel.', 'warning');
    RGHelper.exportExcel(masterRg.grid, 'don-hang.xlsx');
  };

  document.getElementById('btn-create-order').onclick = () => {
    const f = document.getElementById('order-form');
    f.reset();
    ERP.clearFormErrors(f);
    f.orderDate.value = new Date().toISOString().slice(0, 10);
    f.orderNumber.value = 'SO-NEW-' + Math.floor(1000 + Math.random() * 9000);
    ERP.openModal('order-modal');
  };
  document.getElementById('order-form').addEventListener('submit', async e => {
    e.preventDefault();
    const f = e.target;
    try {
      const created = await ERP.api('/api/orders', {
        method: 'POST',
        body: {
          orderNumber: f.orderNumber.value.trim(),
          customerId: Number(f.customerId.value),
          orderDate: f.orderDate.value,
          discount: Number(f.discount.value || 0),
          paymentStatus: f.paymentStatus.value,
          orderStatus: 'PENDING',
          items: [{
            productId: Number(f.productId.value),
            quantity: Number(f.quantity.value),
            unitPrice: Number(f.unitPrice.value)
          }]
        }
      });
      ERP.toast(`Đã tạo đơn ${created.order.orderNumber}.`, 'success');
      ERP.closeModal('order-modal');
      load();
      loadDetail(created.order.orderId);
    } catch (err) {
      ERP.showFormErrors(f, err);
    }
  });

  initGrids();
  load().then(() => {
    if (cfg.selectedOrderId) loadDetail(cfg.selectedOrderId);
  });
})();
