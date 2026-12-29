(function () {
  const themeSel = document.getElementById('set-theme');
  const skinSel = document.getElementById('set-skin');
  const heightSel = document.getElementById('set-row-height');

  function syncUI() {
    const p = ERP.getPrefs();
    themeSel.value = p.theme;
    skinSel.value = p.skin;
    heightSel.value = String(p.rowHeight);
  }

  document.getElementById('btn-settings-save').onclick = () => {
    ERP.savePrefs({
      theme: themeSel.value,
      skin: skinSel.value,
      rowHeight: Number(heightSel.value)
    });
    ERP.toast('Đã lưu cấu hình giao diện và RealGrid2 skin.', 'success');
  };

  document.getElementById('btn-settings-reset').onclick = () => {
    ERP.savePrefs({
      theme: 'light',
      skin: 'realgrid-style',
      rowHeight: 34
    });
    syncUI();
    ERP.toast('Đã khôi phục cấu hình mặc định.', 'info');
  };

  syncUI();
})();
