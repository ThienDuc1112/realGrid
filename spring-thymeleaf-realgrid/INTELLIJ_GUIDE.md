# Hướng dẫn mở và chạy RealGrid ERP trên IntelliJ IDEA

Tài liệu này hướng dẫn từng bước cấu hình và chạy dự án **`spring-thymeleaf-realgrid`** (Spring Boot 3.5 + Thymeleaf + MyBatis 3.0.5 + RealGrid 2.10.3) trên IntelliJ IDEA.

---

## 1. Mở đúng thư mục dự án

1. Mở IntelliJ IDEA → chọn **File → Open...**
2. Trỏ tới **thư mục gốc của dự án mới** (không phải thư mục `React\RealGrid` bên ngoài):
   ```text
   d:\studying\self-learning\React\RealGrid\spring-thymeleaf-realgrid
   ```
   *(Hoặc chọn trực tiếp file `spring-thymeleaf-realgrid\pom.xml` → bấm **Open as Project**.)*
3. Nếu IntelliJ hiện thông báo **Load Maven Project** ở góc dưới phải → bấm **Load**.

---

## 2. Cấu hình JDK 21 (Quan trọng)

Trên máy hiện tại có cả JDK 8 và JDK 21, cần đảm bảo IntelliJ dùng đúng **JDK 21** ở cả 2 chỗ:

1. **Project SDK:**
   - Vào **File → Project Structure...** (`Ctrl+Alt+Shift+S`)
   - Mục **Project → SDK**: chọn `ms-21.0.11` (hoặc `ms-21.0.12.1` trong `%USERPROFILE%\.jdks\`)
   - Mục **Language level**: chọn `21`
   - Mục **Modules → Dependencies → Module SDK**: chọn cùng JDK 21 → **OK**

2. **Maven Runner JRE & Compiler:**
   - Vào **File → Settings...** (`Ctrl+Alt+S`)
   - **Build, Execution, Deployment → Build Tools → Maven → Runner → JRE**: chọn JDK 21
   - **Build, Execution, Deployment → Compiler → Java Compiler → Project bytecode version**: chọn `21`

---

## 3. Bật Annotation Processing cho Lombok

Dự án dùng Lombok (`@Data`, `@RequiredArgsConstructor`, `@Getter`, `@Setter`) cho DTO và Service:

1. Vào **File → Settings...** (`Ctrl+Alt+S`)
2. Chọn **Build, Execution, Deployment → Compiler → Annotation Processors**
3. Tích chọn **Enable annotation processing** → **Apply → OK**
4. *(Tùy chọn)* Vào **Plugins**, kiểm tra plugin **Lombok** đã được bật (có sẵn trên IntelliJ bản mới).

---

## 4. Reload Maven Dependencies

1. Mở tab **Maven** (cạnh phải IntelliJ).
2. Bấm biểu tượng **🔄 Reload All Maven Projects**.
3. Chờ IntelliJ tải xong dependencies (`spring-boot-starter-thymeleaf`, `mybatis-spring-boot-starter:3.0.5`, `h2`, `lombok`...).

---

## 5. Cấu hình RealGrid2 License (tùy chọn)

Không commit license key lên Git. Chọn **1 trong 2 cách**:

### Cách A — Dùng file `application-local.properties` (khuyên dùng)
1. Sao chép file [application-local.properties.example](src/main/resources/application-local.properties.example) thành:
   ```text
   src/main/resources/application-local.properties
   ```
   *(File này đã có sẵn trong `.gitignore`.)*
2. Điền thông tin vào file:
   ```properties
   spring.h2.console.enabled=true
   app.realgrid.license=DAN_KEY_CUA_BAN_O_DAY
   app.seed.profile=MEDIUM
   ```

### Cách B — Dùng biến môi trường trong Run Configuration
Xem Bước 6 bên dưới (`REALGRID_LICENSE=...`).

> Nếu chưa cấu hình license, ứng dụng **vẫn chạy bình thường** ở chế độ bảng HTML dự phòng để bạn xem dữ liệu và thao tác CRUD.

---

## 6. Tạo Run Configuration & Chạy ứng dụng

1. Mở file [Application.java](src/main/java/com/enterprise/realgrid/Application.java) (`src/main/java/com/enterprise/realgrid/Application.java`).
2. Vào **Run → Edit Configurations...** → chọn cấu hình **`Application`** (hoặc bấm `+` → **Application** / **Spring Boot**):
   - **Java / JDK:** `ms-21.0.11` (JDK 21)
   - **Main class:** `com.enterprise.realgrid.Application`
   - **Working directory:**
     ```text
     d:\studying\self-learning\React\RealGrid\spring-thymeleaf-realgrid
     ```
     *(Quan trọng để file H2 lưu đúng tại `./data/realgrid-erp.mv.db`.)*
   - **VM options** *(bấm Modify options → Add VM options nếu chưa thấy)*:
     ```text
     -Dspring.profiles.active=local
     ```
     *(Nếu không dùng file `application-local.properties`, có thể thêm `-Dspring.h2.console.enabled=true`.)*
   - **Environment variables** *(nếu dùng Cách B ở Bước 5)*:
     ```text
     REALGRID_LICENSE=DAN_KEY_CUA_BAN_O_DAY
     ```
   - **Program arguments** *(tùy chọn, chỉ có tác dụng khi database trống)*:
     ```text
     --app.seed.profile=MEDIUM
     ```
     *(Chọn `SMALL` = 100 SP, `MEDIUM` = 1.000 SP, `LARGE` = 10.000 SP.)*
3. Bấm **Apply → OK**, sau đó bấm nút **▶ Run** (hoặc `Shift+F10`).
4. Khi thấy dòng log:
   ```text
   Tomcat started on port 8080 (http) with context path '/'
   Started Application in ~4 seconds
   ```
   Mở trình duyệt:
   - **Ứng dụng:** http://127.0.0.1:8080/dashboard
   - **H2 Console:** http://127.0.0.1:8080/h2-console (`jdbc:h2:file:./data/realgrid-erp`, user: `sa`, mật khẩu trống)

---

## 7. Chạy Integration Tests trên IntelliJ

1. Mở [AppIntegrationTest.java](src/test/java/com/enterprise/realgrid/AppIntegrationTest.java).
2. Bấm biểu tượng **▶** bên cạnh tên class để chạy toàn bộ 6 bài test (kiểm tra Thymeleaf SSR, offline RealGrid assets, MyBatis CRUD, validation và chặn SQL injection).

---

## 8. Mẹo dùng tiện hơn trên IntelliJ

- **Tự nhận thay đổi HTML/CSS/JS khi sửa:** `application.properties` đã đặt `spring.thymeleaf.cache=false`. Sau khi sửa file trong `src/main/resources/templates/` hoặc `static/`, chỉ cần bấm **Build → Build Project** (`Ctrl+F9`) rồi F5 trình duyệt (không cần restart server).
- **Plugin MyBatisX (tùy chọn):** Cài trong **Settings → Plugins → Marketplace** để bấm `Ctrl+Click` nhảy qua lại trực tiếp giữa `Mapper.java` và `Mapper.xml`.

---

## 9. Xử lý lỗi thường gặp

| Lỗi | Nguyên nhân | Cách khắc phục |
| --- | --- | --- |
| `Port 8080 was already in use` | Đang có 1 tiến trình khác chạy cổng `8080` | Dừng tiến trình cũ, hoặc thêm `--server.port=8081` vào **Program arguments** |
| `Database may be already in use: .../data/realgrid-erp.mv.db` | H2 file DB đang bị khóa bởi 1 server khác đang chạy | Stop instance cũ (Stop button đỏ hoặc tắt process Java cũ) rồi chạy lại |
| `cannot find symbol: method getXxx()` / `setXxx()` | Chưa bật Annotation Processing cho Lombok | Làm lại **Bước 3**, sau đó **Build → Rebuild Project** |
| `Unsupported class file major version` / lỗi syntax Java 21 | IntelliJ đang trỏ JDK 8 | Kiểm tra lại cả Project SDK, Language level và Maven Runner JRE ở **Bước 2** |
| Grid hiện bảng HTML dự phòng thay vì RealGrid2 | Chưa cấu hình `REALGRID_LICENSE` | Làm lại **Bước 5** rồi restart ứng dụng |
| Không thấy file XML Mapper (`Invalid bound statement`) | Chưa reload Maven / chưa copy resources | Bấm **Reload All Maven Projects** rồi **Build → Rebuild Project** |
