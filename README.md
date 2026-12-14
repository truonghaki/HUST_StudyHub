# HUST StudyHub · Nhóm B

Kho học liệu tiếng Việt cho sinh viên tìm tài liệu theo học phần, so sánh nguồn và học kỳ, xem trước PDF rồi quyết định tải hay lưu. Bản mặc định gồm **10 mã MAU và 27 PDF tổng hợp** do nhóm dùng để thử nghiệm. Đây là dự án sinh viên, không có xác nhận chính thức từ HUST.

[Xem báo cáo nghiệm thu và checklist](FINAL_REVIEW.md) · [Nhập học liệu đã duyệt](docs/IMPORT.md) · [Kịch bản phỏng vấn](docs/VALIDATION_KIT.md)

## Đưa bản thử lên Vercel

Vào [Vercel New Project](https://vercel.com/new), chọn Import cho `truonghaki/HUST_StudyHub`, nhánh `main`. Giữ thư mục gốc `./`, chọn Node.js 24.x và để [vercel.ts](vercel.ts) cấu hình build. Không đặt Output Directory thủ công. Chọn Deploy.

- **Dùng ngay với kho mẫu.** Không cần biến môi trường. Lệnh `npm run build:vercel` tạo `dist-vercel` gồm giao diện, danh mục chỉ đọc và 27 PDF tổng hợp. Có tìm kiếm, lọc, xem, tải và lưu trên trình duyệt. Đánh giá và báo cáo bị tắt để tránh mất phiếu. `/api/health` trả về `Demo read-only`.
- **Mở đánh giá và báo cáo.** Chạy backend Node có ổ bền vững theo phần [triển khai production](#triển-khai-production). Tại backend đặt `SECURE_COOKIE=true` và `PUBLIC_ORIGIN` bằng origin HTTPS chính xác của trang Vercel. Trên Vercel đặt `STUDYHUB_ORIGIN` bằng origin HTTPS của backend, rồi redeploy. Cả hai giá trị chỉ gồm giao thức và tên miền, không có dấu / cuối, đường dẫn hoặc khóa. Dùng hai tên miền khác nhau. [Cấu hình Vercel](https://vercel.com/docs/project-configuration/vercel-ts) chuyển tiếp /api và /pdf. Không đặt SQLite trong thư mục build của Vercel.
- **Kiểm tra sau deploy.** Mở /api/health và /api/catalog, thử tìm MAU001 và mở PDF. Khi có backend, health trả OK. Dùng hai hồ sơ để xác nhận cookie, sửa điểm, báo cáo và lưu sau khi khởi động lại. Không dùng bản chỉ đọc cho bài đo gửi phản hồi.

## Chạy trên máy

Đã kiểm tra bằng Node.js 22.23.2 và npm 10.9.8. Đứng tại thư mục chứa package.json. Trên PowerShell có thể thay npm bằng npm.cmd.

```sh
npm ci --ignore-scripts
npm run build
npm start
```

Mở [kho học liệu](http://127.0.0.1:4173/) hoặc [đề mẫu Giải tích 1](http://127.0.0.1:4173/?q=giai+tich&term=20251&kind=past_exam#mau-01). Khi phát triển chạy `npm run dev` ở [cổng 5173](http://127.0.0.1:5173/). Khởi động lại khi sửa server hoặc catalog. Không cần khóa dịch vụ hay Python để chạy.

### Dùng thử

1. Gõ `giai tich`, `MAU001`, `đạo hàm` hoặc `CTDL`. Phím lên/xuống chọn gợi ý, Enter xác nhận. Nếu chưa chọn gợi ý, Enter chuyển tới kết quả. Esc ẩn gợi ý.
2. Kết hợp học kỳ và loại. Xóa từng điều kiện bằng dấu ×. Năm chỉ hiển thị trên thẻ. Đổi thứ tự theo độ phù hợp, học kỳ mới nhất hoặc điểm.
3. Lưu dấu trang ngay trên thẻ hoặc khi xem trước. Hai mục Kho học liệu và Đã lưu giữ bộ lọc riêng trong lần mở hiện tại. Từ khóa, lọc, thứ tự và chế độ đang xem được ghi trong URL. Tránh nhập dữ liệu cá nhân vào truy vấn.
4. Mở tối đa ba trang đầu. Chọn vừa trang hoặc vừa chiều rộng, điều chỉnh 50–300% theo chế độ đang dùng. Nhấn tỷ lệ để trở về 100%. Toàn màn hình mở rộng vùng đọc trong cửa sổ. Esc thoát chế độ này trước khi đóng tài liệu. Trên màn hình nhỏ, chuyển giữa Đọc PDF và Thông tin & đánh giá. Tải PDF lấy tệp đầy đủ.
5. Xem tài liệu khác cùng môn. Chọn 1–5 sao hoặc báo sai, lỗi thời, trùng lặp. Có thể sửa phiếu. Cảnh báo xuất hiện từ 3 báo cáo khác danh tính. Điểm và cảnh báo chỉ mang tính tham khảo.

## Kiến trúc

| Thành phần | Trách nhiệm |
|---|---|
| client/domain.ts, search.ts, SearchBox.tsx | Schema Zod, so khớp từng từ có hoặc không dấu, ưu tiên mã chính xác khi xếp theo độ phù hợp, gợi ý từ catalog. Kỳ thiếu và tài liệu chưa đánh giá ở cuối thứ tự tương ứng. |
| client/App.tsx, Documents.tsx, Dialog.tsx, PdfPane.tsx, FeedbackForm.tsx | React 19, Vite, TypeScript, Lucide, SVG riêng, Be Vietnam Pro lưu cục bộ. PDF.js và worker nạp khi xem trước. |
| client/api.ts, useCatalog.ts, useSaved.ts | Kiểm tra phản hồi máy chủ. Làm mới khi quay lại cửa sổ, khi có mạng và mỗi 30 giây lúc trang đang hiển thị. Dấu trang trên trình duyệt đồng bộ giữa các tab cùng origin. |
| server/app.ts, catalog.ts, import.ts | Express cùng origin. GET /api/catalog trả thẻ và cookie ẩn danh, GET /api/health kiểm tra DB, GET /pdf/:file theo danh mục, PUT /api/documents/:id/feedback nhận trường stars hoặc reason. |
| server/repository.ts | SQLite một tiến trình, WAL, synchronous FULL, khóa ngoại, khóa ghép tài liệu và người dùng. Cookie HttpOnly có chữ ký, khóa nằm trong DB. Người dùng không gửi actorId. |
| server/catalog.json, output/pdf/ | Kho mẫu. Có thể tạo lại bằng scripts/fixtures.py với Python, ReportLab và FONT_DIR chứa arial.ttf và arialbd.ttf. |

**Phân biệt dữ liệu**. Điểm và tổng báo cáo của kho thử có thể gồm cả phiếu mô phỏng trong bảng tạm và phản hồi mới lưu thật. Giao diện hiển thị số phiếu mẫu. Kho đã duyệt dùng DB, cookie và dấu trang riêng, không có phiếu mẫu. Dùng `npm run import:catalog -- <thư-mục> <phiên-bản>` theo [hướng dẫn](docs/IMPORT.md). Không sửa mã giao diện.

Định danh theo cookie không ngăn một người tạo nhiều hồ sơ. Không dùng số phiếu thay cho kết quả phỏng vấn hoặc thẩm định nội dung. Tìm trên metadata, không tìm toàn văn. Chưa có kiểm duyệt tự động hoặc chống lạm dụng quy mô lớn.

## Kiểm thử

```sh
npm run check
npm audit
npm run smoke -- http://127.0.0.1:4173
```

Smoke cần máy chủ đang chạy. Dùng đúng bản build khi đối chiếu tài sản trên máy chủ. Kịch bản trình duyệt tự tạo API với DB trong bộ nhớ. Lệnh sau cần máy cho phép chạy Chromium.

```sh
npx playwright install chromium
npm run test:browser -- --dev
npm run test:browser
```

Có Chrome cài sẵn thì đặt `$env:BROWSER_CHANNEL="chrome"` trong PowerShell thay bước cài Chromium. Ảnh kiểm thử nằm trong test-results/. [Checklist ngắn](FINAL_REVIEW.md#kiểm-tra-thủ-công) dành cho trường hợp không chạy được tự động.

Ngày 14/12/2026, npm run check đạt lint 29 tệp, kiểm tra kiểu, 17/17 bài Node, build và 5 nhóm kiểm tra DOM. PDF.js đọc 90 trang, vẽ 72 trang xem trước. Dev và production cục bộ khớp SHA-256 của 27 PDF. npm audit báo 0 lỗ hổng tại thời điểm chạy. P0–P2 PASS. P3–P5 BLOCKED do chưa mở được trình duyệt thật. P6 BLOCKED do chưa triển khai công khai và chưa duyệt nhóm. P7 mới có công cụ và phiếu trống. [Nhật ký](docs/DEVELOPMENT_LOG.md) ghi bằng chứng và các cảnh báo.

## Triển khai production

Biến môi trường lấy từ tiến trình. .env.example chỉ liệt kê tên biến. Mặc định HOST là 127.0.0.1, PORT là 4173, DATA_DIR là var. Chỉ triển khai một máy chủ với ổ ghi bền vững. Không dùng hosting thuần tĩnh. Đặt SECURE_COOKIE=true cho HTTPS, giữ Host và Origin gốc qua proxy, cho phép PUT. Chỉ phục vụ ở gốc tên miền.

**Render**. [render.yaml](render.yaml) là cấu hình đề xuất cho một dịch vụ Node và ổ 1 GB tại /var/data. [Persistent Disk](https://render.com/docs/disks) cần dịch vụ trả phí. Kiểm tra chi phí trước khi tạo. Chưa tạo tài nguyên, chưa mua gói.

1. Chỉ đưa bản đã chọn lọc lên Git. Không đưa references/, sample-data/, var/, tmp/, tệp .env hay quan sát cá nhân vào repo hoặc hosting. Kiểm tra lại thông tin trước khi cấp quyền truy cập repo.
2. Tạo Blueprint theo [định dạng Render](https://render.com/docs/blueprint-spec) nếu nhóm đã chấp thuận hosting. Kiểm tra DATA_DIR trùng mountPath, REQUIRE_DISK=true, một instance và đúng phiên bản Node. Build cài cả devDependencies để chạy Vite, sau đó `npm start`. Không ghi DB ở bước build. Mặc định dùng kho mẫu.
3. Kiểm tra /api/health và chạy `npm run smoke -- <URL-thật>` trên máy có cùng build. Kiểm tra cookie, tải PDF và gửi thử phản hồi. Khởi động lại rồi redeploy trên cùng ổ, xác nhận vẫn còn phiếu và sửa không tăng lượt. Có thể gián đoạn ngắn khi chuyển bản. Chưa có bằng chứng kiểm tra trên hosting.
4. Để dùng tài liệu thật, nhập phiên bản vào ổ bền vững khi dịch vụ đã chạy, sau đó đặt CATALOG_VERSION. Tuyệt đối không lấy dữ liệu khảo sát làm dữ liệu web.

**Docker tùy chọn**. Dockerfile có hai giai đoạn. Chưa xác minh Docker Engine trong đợt này.

```sh
docker build -t studyhub .
docker run --rm -p 127.0.0.1:4173:4173 -v studyhub-data:/data studyhub
```

**Bảo toàn dữ liệu**. Ổ cần giữ cả thư mục chứa tệp SQLite, WAL, SHM và libraries. Trước khi đổi phiên bản chạy `npm run backup` trong môi trường có cùng DATA_DIR và CATALOG_VERSION. Sao chép tệp backup vừa tạo và các phiên bản libraries ra nơi bảo mật ngoài máy chủ. Bản backup chứa khóa ký. Khi khôi phục, dừng dịch vụ, giữ nguyên bản cũ, dùng thư mục khôi phục riêng sạch và đúng tên studyhub-demo.sqlite hoặc studyhub.sqlite. Kiểm tra DB và tệp trước khi chuyển đường dẫn. Không ghép WAL cũ với DB đã khôi phục.

**Đặt lại thử nghiệm**. Chỉ trên máy thử riêng đã dừng, không đặt CATALOG_VERSION. Dùng cùng DATA_DIR rồi chạy `npm run reset:demo -- --confirm-demo` để xóa phiếu phát sinh và khóa ký của kho mẫu. Khởi động lại và dùng hồ sơ trình duyệt mới. Lệnh không xóa dấu trang hay phiếu quan sát.
