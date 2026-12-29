# Hướng dẫn sử dụng RealGrid2 & JSZip Online (CDN) cho Spring Boot + Thymeleaf

Hiện tại dự án đang đóng gói **Offline** (lưu toàn bộ `main.js`, 7 file skin CSS và `jszip.min.js` trong `src/main/resources/static/vendor/`). Tài liệu này hướng dẫn cách chuyển sang **Online (CDN)** — hoặc chạy song song **cả Online lẫn Offline theo profile**.

---

## 1. So sánh Offline vs Online (CDN)

| Tiêu chí | Offline (hiện tại) | Online (CDN) |
| --- | --- | --- |
| Dung lượng file JAR | Lớn hơn ~3,5 MB | Nhẹ hơn đáng kể |
| Hoạt động không cần Internet / mạng nội bộ | Có (ổn định 100%) | Không (phụ thuộc kết nối tới CDN) |
| Tốc độ tải cho người dùng xa server | Phụ thuộc băng thông server | Nhanh nhờ CDN edge cache |
| Nâng cấp phiên bản | Copy lại file mới vào `static/vendor/` | Đổi URL version trong config |
| Rủi ro bên thứ 3 / bảo mật | Rất thấp (tự kiểm soát toàn bộ) | Cần ghim version cứng + SRI (`integrity`) + CSP |
| Phù hợp với | App nội bộ (ERP/Intranet), CI/test offline | App public internet, tự host CDN riêng (CloudFront/Nginx/R2) |

> **Lưu ý về License:** License key của RealGrid2 kiểm tra **domain của ứng dụng web** (`localhost`, `127.0.0.1`, `erp.congty.vn`), **không** phụ thuộc việc file JS được nạp từ local hay từ CDN.

---

## 2. Các nguồn CDN phổ biến

### Cách A — npm CDN (khớp chính xác cấu trúc `realgrid@2.10.3` hiện tại)

Trong package npm `realgrid@2.10.3` đang dùng ở dự án, đường dẫn bundle là **`dist/main.js`** (không phải `realgrid.min.js`) và các skin CSS nằm ngay trong `dist/`:

**jsDelivr (khuyên dùng nếu chọn public CDN):**
- Core JS: `https://cdn.jsdelivr.net/npm/realgrid@2.10.3/dist/main.js`
- Locale JS: `https://cdn.jsdelivr.net/npm/realgrid@2.10.3/dist/libs/realgrid-locale.js`
- Skins CSS (thay `<skin>` bằng `realgrid-style`, `realgrid-white`, `realgrid-dark`, `realgrid-sky-blue`, `realgrid-galaxy-blue`, `realgrid-red-wine`, `realgrid-high-contrast`):
  `https://cdn.jsdelivr.net/npm/realgrid@2.10.3/dist/<skin>.css`
- JSZip (xuất Excel): `https://cdn.jsdelivr.net/npm/jszip@3.10.2/dist/jszip.min.js`

**UNPKG (thay thế):**
- Core JS: `https://unpkg.com/realgrid@2.10.3/dist/main.js`
- Skin CSS: `https://unpkg.com/realgrid@2.10.3/dist/realgrid-style.css`
- JSZip: `https://unpkg.com/jszip@3.10.2/dist/jszip.min.js`

> **Quan trọng:** Luôn ghim cứng phiên bản (`@2.10.3`, `@3.10.2`), tránh dùng `@latest` trên production để không bị breaking change ngoài ý muốn.

### Cách B — CDN chính thức của Wooritech

Tài liệu chính thức RealGrid2 hướng dẫn nạp từ `cdn.wooritech.com` (ví dụ cấu trúc `https://cdn.wooritech.com/realgrid/realgrid.<version>/realgrid-style.css` và `realgrid.min.js`). Trước khi đổi sang nguồn này, hãy mở thử URL tương ứng với phiên bản của bạn trên trình duyệt để xác nhận file tồn tại và tương thích với code hiện tại (`window.RealGrid`).

### Cách C — Tự host CDN riêng cho doanh nghiệp (Khuyên dùng cho Production)

1. Upload nội dung thư mục `src/main/resources/static/vendor/` lên S3 + CloudFront / Cloudflare R2 / Nginx static server (ví dụ `https://static.congty.vn/vendor/realgrid/2.10.3/`).
2. Bật nén Brotli/Gzip và header:
   ```nginx
   Cache-Control: public, max-age=31536000, immutable
   ```
3. Trỏ cấu hình `base-url` của Spring Boot tới URL đó. Cách này giữ được tốc độ CDN nhưng vẫn **tự kiểm soát 100%** bảo mật, uptime và phiên bản.

---

## 3. Các vị trí cần sửa trong dự án hiện tại

Hiện toàn bộ đường dẫn `/vendor/` chỉ nằm ở **2 file chạy chính** (và 1 dòng mô tả):

1. [layout.html](src/main/resources/templates/fragments/layout.html) — dòng 11, 20 (`realgrid-*.css`), dòng 156 (`jszip.min.js`), dòng 157 (`main.js`).
2. [core.js](src/main/resources/static/js/core.js) — dòng 49 (`const href = \`/vendor/realgrid/${finalSkin}.css\`;`).
3. [settings.html](src/main/resources/templates/pages/settings.html) — dòng 79 (chỉ là dòng chữ hiển thị thông tin).

---

## 4. Cách 1: Chuyển nhanh sang Online (sửa trực tiếp)

Trong [layout.html](src/main/resources/templates/fragments/layout.html):

```html
<!-- 1. Thẻ <link> skin mặc định trong <head> -->
<link id="realgrid-skin-css" rel="stylesheet"
      href="https://cdn.jsdelivr.net/npm/realgrid@2.10.3/dist/realgrid-style.css">

<!-- 2. Script chống nháy theme trong <head> -->
<script>
    (function () {
        try {
            const prefs = JSON.parse(localStorage.getItem('erp.realgrid.prefs.v1') || '{}');
            const theme = prefs.theme === 'dark' ? 'dark' : 'light';
            document.documentElement.setAttribute('data-theme', theme);
            const skin = prefs.skin || (theme === 'dark' ? 'realgrid-dark' : 'realgrid-style');
            const finalSkin = theme === 'dark' && skin === 'realgrid-style' ? 'realgrid-dark' : skin;
            document.getElementById('realgrid-skin-css')
                .setAttribute('href', 'https://cdn.jsdelivr.net/npm/realgrid@2.10.3/dist/' + finalSkin + '.css');
        } catch (e) {}
    })();
</script>

<!-- 3. Scripts cuối <body> -->
<script src="https://cdn.jsdelivr.net/npm/jszip@3.10.2/dist/jszip.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/realgrid@2.10.3/dist/main.js"></script>
```

Trong [core.js](src/main/resources/static/js/core.js), đổi dòng tạo `href` trong hàm `applyTheme`:

```javascript
const href = `https://cdn.jsdelivr.net/npm/realgrid@2.10.3/dist/${finalSkin}.css`;
```

---

## 5. Cách 2: Chuyên nghiệp — Bật/Tắt Offline ↔ Online bằng `application.properties`

Cách này giúp dùng **Offline khi dev/test**, và chuyển sang **Online (CDN)** khi deploy production chỉ bằng cấu hình môi trường mà không sửa HTML/JS.

### Bước 1: Thêm cấu hình vào `application.properties`

```properties
# Mặc định (Offline)
app.realgrid.base-url=/vendor/realgrid
app.realgrid.jszip-url=/vendor/jszip/jszip.min.js
```

Và trong `application-prod.properties` (khi chạy với `--spring.profiles.active=prod`):

```properties
# Online (CDN)
app.realgrid.base-url=https://cdn.jsdelivr.net/npm/realgrid@2.10.3/dist
app.realgrid.jszip-url=https://cdn.jsdelivr.net/npm/jszip@3.10.2/dist/jszip.min.js
```

### Bước 2: Bổ sung 2 field vào [RealGridProperties.java](src/main/java/com/enterprise/realgrid/config/RealGridProperties.java)

```java
private String baseUrl = "/vendor/realgrid";
private String jszipUrl = "/vendor/jszip/jszip.min.js";
```

### Bước 3: Truyền vào `appConfig` trong [GlobalModelAdvice.java](src/main/java/com/enterprise/realgrid/config/GlobalModelAdvice.java)

```java
"realgridBaseUrl", realGrid.getBaseUrl(),
"jszipUrl", realGrid.getJszipUrl(),
```

### Bước 4: Đọc động trong [layout.html](src/main/resources/templates/fragments/layout.html)

```html
<link id="realgrid-skin-css" rel="stylesheet"
      th:href="${appConfig.realgridBaseUrl + '/realgrid-style.css'}">

<script th:inline="javascript">
    window.APP_CONFIG = /*[[${appConfig}]]*/ {};
</script>

<!-- Script nạp JSZip & RealGrid từ baseUrl cấu hình -->
<script th:src="${appConfig.jszipUrl}"></script>
<script th:src="${appConfig.realgridBaseUrl + '/main.js'}"></script>
```

> Lưu ý: Đặt đoạn script đọc `localStorage` để đổi skin sử dụng `/*[[${appConfig.realgridBaseUrl}]]*/ '/vendor/realgrid'` (hoặc đặt sau `window.APP_CONFIG`).

### Bước 5: Đọc động trong [core.js](src/main/resources/static/js/core.js)

```javascript
const baseUrl = (window.APP_CONFIG && window.APP_CONFIG.realgridBaseUrl) || '/vendor/realgrid';
const href = `${baseUrl}/${finalSkin}.css`;
```

---

## 6. Fallback tự động: Online lỗi → chuyển về Offline

Nếu bạn vừa muốn tận dụng CDN nhanh, vừa muốn an toàn khi mạng bị chặn hoặc CDN gián đoạn (khi vẫn giữ file trong `static/vendor/`):

```html
<script src="https://cdn.jsdelivr.net/npm/jszip@3.10.2/dist/jszip.min.js"></script>
<script>
    if (typeof window.JSZip === 'undefined') {
        document.write('<script src="/vendor/jszip/jszip.min.js"><\/script>');
    }
</script>

<script src="https://cdn.jsdelivr.net/npm/realgrid@2.10.3/dist/main.js"></script>
<script>
    if (typeof window.RealGrid === 'undefined') {
        document.write('<script src="/vendor/realgrid/main.js"><\/script>');
    }
</script>
```

*(Lưu ý: nếu chọn xóa hoàn toàn thư mục `static/vendor/` để giảm dung lượng JAR thì bỏ đoạn fallback này.)*

---

## 7. Bảo mật & Tối ưu khi đóng gói Online

### 7.1. Subresource Integrity (SRI)
Thêm `integrity` và `crossorigin="anonymous"` để trình duyệt đảm bảo file tải từ CDN không bị chỉnh sửa. Cách tạo mã SHA-384 ngay trên PowerShell từ file local hiện có:

```powershell
$file = "src\main\resources\static\vendor\realgrid\main.js"
$bytes = [System.IO.File]::ReadAllBytes($file)
$sha = [System.Security.Cryptography.SHA384]::Create().ComputeHash($bytes)
"sha384-" + [Convert]::ToBase64String($sha)
```

Sau đó gắn vào thẻ script:

```html
<script src="https://cdn.jsdelivr.net/npm/realgrid@2.10.3/dist/main.js"
        integrity="sha384-<MÃ_VỪA_TẠO>"
        crossorigin="anonymous"></script>
```

### 7.2. Content Security Policy (CSP)
Nếu server bật CSP header, cần cho phép domain CDN trong `script-src` và `style-src`:

```text
Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net; style-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net; img-src 'self' data: https://cdn.jsdelivr.net;
```

### 7.3. Giảm dung lượng file JAR (khi dùng thuần Online)
Sau khi xác minh ứng dụng chạy tốt 100% qua CDN:
1. Xóa thư mục `src/main/resources/static/vendor/`.
2. Cập nhật lại test `servesOfflineRealGridAssets()` trong [AppIntegrationTest.java](src/test/java/com/enterprise/realgrid/AppIntegrationTest.java) (hoặc bỏ test này nếu không còn đóng gói file local).
3. Build lại bằng `mvn clean package` — kích thước JAR sẽ giảm khoảng **~3,5 MB**.

---

## 8. Checklist kiểm tra trước khi deploy Online

- [ ] Mở DevTools → tab **Network**, xác nhận `main.js`, `jszip.min.js` và `realgrid-*.css` trả về `200 OK` từ domain CDN.
- [ ] Thử đổi Light/Dark mode và các skin khác trong `/settings`.
- [ ] Thử xuất Excel trên `/products`, `/customers`, `/finance` (kiểm tra `JSZip` hoạt động đúng).
- [ ] Xác nhận `REALGRID_LICENSE` hợp lệ cho domain production.
- [ ] Kiểm tra log Console không có lỗi CORS, CSP hoặc `LicenseError`.
