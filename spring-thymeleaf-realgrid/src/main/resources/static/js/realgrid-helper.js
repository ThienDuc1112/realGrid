/**
 * Shared RealGrid 2.10.3 lifecycle helper for Spring Thymeleaf pages.
 * Handles license registration, ResizeObserver, safe error fallback, and Excel export.
 */
(function () {
  let licenseApplied = false;

  function ensureLicense() {
    if (licenseApplied) return true;
    const cfg = window.APP_CONFIG || {};
    const key = (cfg.license || "").trim();
    if (!key || typeof window.RealGrid === "undefined") {
      return false;
    }
    try {
      window.RealGrid.default.setLicenseKey(key);
      licenseApplied = true;
      return true;
    } catch (e) {
      console.error("RealGrid license error:", e);
      return false;
    }
  }

  function hasLicense() {
    return Boolean(
      window.APP_CONFIG &&
      window.APP_CONFIG.licenseConfigured &&
      typeof window.RealGrid !== "undefined",
    );
  }

  function createGrid(
    hostEl,
    { fields, columns, undoable = false, configure },
  ) {
    if (!hostEl) return null;
    if (!ensureLicense()) {
      return null;
    }

    const prefs = window.ERP.getPrefs();
    const provider = new RealGrid.LocalDataProvider(undoable);
    const grid = new RealGrid.GridView(hostEl);
    grid.setDataSource(provider);

    provider.setFields(fields);
    grid.setColumns(columns);
    grid.setEditOptions({ editable: false });
    grid.setDisplayOptions({
      rowHeight: Number(prefs.rowHeight) || 34,
      showTooltip: true,
      emptyMessage: "Không có dữ liệu phù hợp với điều kiện lọc.",
    });

    if (typeof configure === "function") {
      configure(grid, provider);
    }

    const observer = new ResizeObserver(() => {
      try {
        grid.resetSize();
      } catch {}
    });
    observer.observe(hostEl);

    const onTheme = () => {
      setTimeout(() => {
        try {
          grid.resetSize();
        } catch {}
      }, 80);
    };
    window.addEventListener("erp:theme-changed", onTheme);

    return {
      grid,
      provider,
      setRows(rows) {
        provider.setRows((rows || []).map((r) => Object.assign({}, r)));
      },
      destroy() {
        observer.disconnect();
        window.removeEventListener("erp:theme-changed", onTheme);
        grid.destroy();
        provider.destroy();
        hostEl.replaceChildren();
      },
    };
  }

  function exportExcel(grid, fileName = "export.xlsx", onlyChecked = false) {
    if (!grid) return;
    if (typeof window.JSZip === "undefined") {
      window.ERP.toast("Thiếu thư viện JSZip để xuất Excel.", "error");
      return;
    }
    try {
      grid.exportGrid({
        type: "excel",
        target: "local",
        fileName: fileName.endsWith(".xlsx") ? fileName : `${fileName}.xlsx`,
        showProgress: false,
        allItems: !onlyChecked,
        onlyCheckedItems: onlyChecked,
        done() {
          window.ERP.toast(`Đã xuất file ${fileName}`, "success");
        },
      });
    } catch (e) {
      window.ERP.toast("Không thể xuất Excel: " + (e.message || e), "error");
    }
  }

  function renderFallbackTable(hostEl, columns, rows, onEdit) {
    if (!hostEl) return;
    const notice =
      window.APP_CONFIG && window.APP_CONFIG.licenseConfigured
        ? "Không khởi tạo được RealGrid. Vui lòng kiểm tra license key."
        : "Chưa cấu hình REALGRID_LICENSE — đang hiển thị bảng HTML dự phòng để bạn vẫn xem và thao tác CRUD bình thường. Cấu hình key tại application-local.properties hoặc biến môi trường REALGRID_LICENSE để kích hoạt RealGrid2.";

    const headerCells =
      columns
        .map(
          (c) =>
            `<th class="${c.num ? "num" : ""}">${window.ERP.escapeHtml(c.label)}</th>`,
        )
        .join("") + (onEdit ? "<th>Thao tác</th>" : "");

    const bodyRows =
      (rows || []).length === 0
        ? `<tr><td colspan="${columns.length + (onEdit ? 1 : 0)}" style="text-align:center;color:var(--text-muted);padding:28px;">Chưa có dữ liệu</td></tr>`
        : rows
            .map(
              (r, i) => `
        <tr>
          ${columns
            .map((c) => {
              const val = c.render
                ? c.render(r)
                : window.ERP.escapeHtml(r[c.key] ?? "");
              return `<td class="${c.num ? "num" : ""}">${val}</td>`;
            })
            .join("")}
          ${onEdit ? `<td><button type="button" class="btn btn-sm" data-fb-edit="${i}">Sửa</button></td>` : ""}
        </tr>
      `,
            )
            .join("");

    hostEl.style.height = "auto";
    hostEl.style.minHeight = "0";
    hostEl.innerHTML = `
      <div style="padding:12px 16px;">
        <div class="alert alert-warning" style="margin-bottom:12px;">
          <span>${notice}</span>
          <a href="/settings" class="btn btn-sm" style="flex-shrink:0;">Cài đặt key</a>
        </div>
        <div class="fallback-table-wrap">
          <table class="fallback-table">
            <thead><tr>${headerCells}</tr></thead>
            <tbody>${bodyRows}</tbody>
          </table>
        </div>
      </div>
    `;
    if (onEdit) {
      hostEl.querySelectorAll("[data-fb-edit]").forEach((btn) => {
        btn.onclick = () =>
          onEdit(rows[Number(btn.getAttribute("data-fb-edit"))]);
      });
    }
  }

  window.RGHelper = {
    hasLicense,
    ensureLicense,
    createGrid,
    exportExcel,
    renderFallbackTable,
  };
})();
