(function () {
  const LAYOUT_KEY = 'erp.employees.layout.v1';
  const state = { page: 0, size: 50, rows: [] };
  let rg = null;

  const money = { numberFormat: '#,##0', styleName: 'rg-number' };
  const fields = [
    { fieldName: 'employeeId', dataType: 'number' },
    { fieldName: 'employeeCode', dataType: 'text' },
    { fieldName: 'fullName', dataType: 'text' },
    { fieldName: 'departmentId', dataType: 'number' },
    { fieldName: 'department', dataType: 'text' },
    { fieldName: 'position', dataType: 'text' },
    { fieldName: 'performanceScore', dataType: 'number' },
    { fieldName: 'salary', dataType: 'number' },
    { fieldName: 'email', dataType: 'text' },
    { fieldName: 'phone', dataType: 'text' },
    { fieldName: 'hireDate', dataType: 'text' },
    { fieldName: 'employmentStatus', dataType: 'text' }
  ];
  const columns = [
    { name: 'employeeCode', fieldName: 'employeeCode', header: { text: 'Mã NV' }, width: 115, button: 'action' },
    { name: 'fullName', fieldName: 'fullName', header: { text: 'Họ tên' }, width: 200,
      footer: { text: 'Lương trung bình' },
      renderer: { type: 'icon', iconUrl: '/images/staff.svg' } },
    { name: 'department', fieldName: 'department', header: { text: 'Phòng ban' }, width: 145 },
    { name: 'position', fieldName: 'position', header: { text: 'Chức vụ' }, width: 140 },
    { name: 'performanceScore', fieldName: 'performanceScore', header: { text: 'Hiệu suất' }, width: 115,
      displayCallback: (_, __, v) => (v >= 80 ? '★ ' : '') + v,
      styleCallback: (_, cell) => cell.value >= 80 ? 'rg-positive' : (cell.value < 50 ? 'rg-negative' : undefined) },
    { name: 'salary', fieldName: 'salary', header: { text: 'Lương (₫)' }, width: 155, ...money,
      footer: { expression: 'avg', ...money }, groupFooter: { expression: 'avg', ...money } },
    { name: 'email', fieldName: 'email', header: { text: 'Email' }, width: 220,
      renderer: { type: 'link', urlCallback: (_, model) => 'mailto:' + model.value } },
    { name: 'phone', fieldName: 'phone', header: { text: 'Điện thoại' }, width: 135 },
    { name: 'hireDate', fieldName: 'hireDate', header: { text: 'Ngày vào làm' }, width: 125 },
    { name: 'employmentStatus', fieldName: 'employmentStatus', header: { text: 'Trạng thái' }, width: 115 }
  ];

  function restoreLayout(grid) {
    try {
      const saved = JSON.parse(localStorage.getItem(LAYOUT_KEY) || 'null');
      if (!Array.isArray(saved) || saved.length !== columns.length) return false;
      grid.setColumnLayout(saved.map(c => c.column));
      saved.forEach(c => {
        grid.setColumnProperty(c.column, 'width', c.width);
        grid.setColumnProperty(c.column, 'visible', c.visible);
      });
      document.getElementById('emp-layout-status').textContent = 'Bố cục: Đã khôi phục từ localStorage';
      return true;
    } catch {
      return false;
    }
  }

  function initGrid() {
    rg = RGHelper.createGrid(document.getElementById('employees-grid'), {
      fields,
      columns,
      configure(grid) {
        grid.setCheckBar({ visible: false });
        grid.setStateBar({ visible: false });
        grid.setFooter({ visible: true });
        restoreLayout(grid);
        grid.setFixedOptions({ colCount: 2 });
        grid.onCellButtonClicked = (_, index) => {
          if (index.dataRow >= 0 && state.rows[index.dataRow]) openEdit(state.rows[index.dataRow]);
        };
        grid.onCellDblClicked = (_, click) => {
          if (click.dataRow >= 0 && state.rows[click.dataRow]) openEdit(state.rows[click.dataRow]);
        };
      }
    });
  }

  async function load() {
    const dept = document.getElementById('emp-department').value;
    const qs = new URLSearchParams({
      page: state.page, size: state.size, sort: 'id,asc',
      keyword: document.getElementById('emp-keyword').value.trim()
    });
    if (dept) qs.set('departmentId', dept);

    try {
      const data = await ERP.api(`/api/employees?${qs}`);
      state.rows = data.content;
      document.getElementById('emp-meta').textContent = `Tổng ${data.totalElements.toLocaleString('vi-VN')} nhân viên`;
      if (rg) {
        rg.setRows(data.content);
      } else {
        RGHelper.renderFallbackTable(document.getElementById('employees-grid'), [
          { key: 'employeeCode', label: 'Mã NV' },
          { key: 'fullName', label: 'Họ tên' },
          { key: 'department', label: 'Phòng ban' },
          { key: 'position', label: 'Chức vụ' },
          { key: 'performanceScore', label: 'Hiệu suất', num: true },
          { key: 'salary', label: 'Lương (₫)', num: true, render: r => ERP.fmtMoney(r.salary) },
          { key: 'email', label: 'Email' }
        ], data.content, openEdit);
      }
      ERP.renderPagination(document.getElementById('emp-pagination'), data, (p, s) => {
        state.page = p; state.size = s; load();
      });
    } catch (e) {
      ERP.toast(e.message, 'error');
    }
  }

  function openEdit(row) {
    const f = document.getElementById('employee-form');
    ERP.clearFormErrors(f);
    f.id.value = row.employeeId;
    ['employeeCode', 'fullName', 'departmentId', 'position', 'salary', 'performanceScore', 'email', 'phone', 'hireDate', 'employmentStatus'].forEach(k => {
      f[k].value = row[k] ?? '';
    });
    document.getElementById('employee-modal-title').textContent = `Sửa nhân viên · ${row.employeeCode}`;
    document.getElementById('btn-delete-employee').style.display = 'inline-flex';
    ERP.openModal('employee-modal');
  }

  document.getElementById('btn-save-layout').onclick = () => {
    if (!rg) return;
    const layout = rg.grid.saveColumnLayout().map(item => {
      const name = typeof item === 'string' ? item : item.name;
      return {
        column: name,
        width: rg.grid.getColumnProperty(name, 'width') || 120,
        visible: rg.grid.getColumnProperty(name, 'visible') !== false
      };
    });
    localStorage.setItem(LAYOUT_KEY, JSON.stringify(layout));
    document.getElementById('emp-layout-status').textContent = 'Bố cục: Đã lưu';
    ERP.toast('Đã lưu bố cục cột nhân viên.', 'success');
  };

  document.getElementById('btn-reset-layout').onclick = () => {
    localStorage.removeItem(LAYOUT_KEY);
    if (rg) {
      rg.grid.setColumnLayout(columns.map(c => c.name));
      columns.forEach(c => {
        rg.grid.setColumnProperty(c.name, 'width', c.width);
        rg.grid.setColumnProperty(c.name, 'visible', true);
      });
      rg.grid.setFixedOptions({ colCount: 2 });
    }
    document.getElementById('emp-layout-status').textContent = 'Bố cục: Mặc định';
    ERP.toast('Đã khôi phục bố cục mặc định.', 'info');
  };

  document.getElementById('btn-add-employee').onclick = () => {
    const f = document.getElementById('employee-form');
    f.reset();
    ERP.clearFormErrors(f);
    f.id.value = '';
    f.hireDate.value = new Date().toISOString().slice(0, 10);
    document.getElementById('employee-modal-title').textContent = 'Thêm nhân viên';
    document.getElementById('btn-delete-employee').style.display = 'none';
    ERP.openModal('employee-modal');
  };

  document.getElementById('employee-form').addEventListener('submit', async e => {
    e.preventDefault();
    const f = e.target;
    const id = f.id.value;
    const body = {
      employeeCode: f.employeeCode.value.trim(),
      fullName: f.fullName.value.trim(),
      departmentId: Number(f.departmentId.value),
      position: f.position.value.trim(),
      salary: Number(f.salary.value),
      email: f.email.value.trim(),
      phone: f.phone.value.trim() || null,
      hireDate: f.hireDate.value,
      employmentStatus: f.employmentStatus.value,
      performanceScore: Number(f.performanceScore.value)
    };
    try {
      await ERP.api(id ? `/api/employees/${id}` : '/api/employees', { method: id ? 'PUT' : 'POST', body });
      ERP.toast(id ? 'Đã cập nhật nhân viên.' : 'Đã thêm nhân viên.', 'success');
      ERP.closeModal('employee-modal');
      load();
    } catch (err) {
      ERP.showFormErrors(f, err);
    }
  });

  document.getElementById('btn-delete-employee').onclick = async () => {
    const id = document.getElementById('employee-form').id.value;
    if (!id || !confirm('Xóa nhân viên này?')) return;
    try {
      await ERP.api(`/api/employees/${id}`, { method: 'DELETE' });
      ERP.toast('Đã xóa nhân viên.', 'success');
      ERP.closeModal('employee-modal');
      load();
    } catch (err) {
      ERP.toast(err.message, 'error');
    }
  };

  document.getElementById('btn-emp-search').onclick = () => { state.page = 0; load(); };
  document.getElementById('emp-department').onchange = () => { state.page = 0; load(); };
  document.getElementById('btn-export-employees').onclick = () => rg && RGHelper.exportExcel(rg.grid, 'nhan-vien.xlsx');

  initGrid();
  load();
})();
