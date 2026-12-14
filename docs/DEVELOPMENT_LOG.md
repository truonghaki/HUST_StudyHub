# Nhật ký HUST StudyHub · 14/12/2026

## P0 · PASS
- Đọc AGENTS, START_HERE, MASTER_PROMPT, sáu tài liệu docs và sample-data. Yêu cầu hiện tại cho phép chạy liên tục P0–P6, chỉ chuẩn bị P7. Gói ban đầu chỉ có tài liệu. Không có mã nhóm A, tài liệu đã duyệt, URL, thông tin hosting hay ngày buổi 14. TL cần xác nhận ngày, gửi URL và bảng tiến độ trước 13h ngày trước buổi 14.
- Get-ChildItem, git status (ban đầu chưa có repo), git init, git check-ignore xác nhận bỏ qua references, PDF đầu vào và .env. Bổ sung .gitignore cho SQLite và tệp tạm. node --version 22.23.2, npm 10.9.8, npm ping thành công, node:sqlite khả dụng kèm cảnh báo experimental.
- C1 → P1 dữ liệu tổng hợp, P2 F01/F02/F07. C2 → P3 F03/F04, P4 F05/F06, P5 rà soát UX và F08 sau kiểm tra cốt lõi. P6 build và kiểm chứng phát hành, P7 phiếu trống. 6/6 ưu tiên tìm/lọc, chỉ 4/6 mô tả trực tiếp khó khăn tìm tài liệu. Chưa có số đo hiệu quả.
- Quyết định kỹ thuật dùng React, Vite, Express cùng origin, TypeScript và SQLite bền vững một máy. Không cần dịch vụ ngoài. Giới hạn quyền ghi bằng API với cookie ẩn danh, không mở DB cho client. Năm chỉ là metadata. Mốc ba báo cáo lấy từ đề xuất nhóm A.
Tiếp theo là kiểm tra dữ liệu và máy chủ ở P1.

## P1 · PASS
- package*.json, tsconfig, biome, .env.example, client/domain.ts, server/catalog.*, server/index.ts, scripts/fixtures.py, output/pdf, tests/catalog.test.ts. Tạo 10 mã MAU và 27 PDF hoàn toàn tổng hợp, tách khỏi đầu vào riêng tư. Chỉ nhận trạng thái synthetic. ReportLab tạo tệp, PyMuPDF kết xuất và kiểm tra trực quan trang đầu mau-02.
- npm ping thành công. Cache mặc định và tạo tiến trình con có lúc bị chặn. Dùng cache trong tmp, cài công cụ Python vào tmp/pylibs, đổi kiểm thử Node sang cùng tiến trình, giới hạn lint trong mã nguồn. npm audit cảnh báo PDF.js 5 nên nâng lên 6, chạy lại 0 cảnh báo.
- npm run check đạt lint, typecheck, 2/2 test và Vite build. node server/index.ts --dev và Invoke-RestMethod /api/catalog trả 27 mục. Tiếp theo triển khai tìm kiếm.

## P2 · PASS
- client/search.ts, client/App.tsx, client/api.ts, tests/search.test.ts. Chuẩn hóa chữ, ưu tiên mã chính xác, ghép từ khóa và hai bộ lọc, lấy lựa chọn từ danh mục, sắp xếp ổn định, giữ trạng thái trên URL. Không có bộ lọc năm.
- npm run check cho lõi tìm kiếm đạt 7/7 test, lint, kiểu, build. Kiểm tra giao diện ghép thẻ và phục hồi bộ lọc tiếp tục ở P3.

## P3 · BLOCKED về nghiệm thu trình duyệt
- client/Documents.tsx, PdfPane.tsx, api.ts, tests/pdf.test.ts. Thẻ, canvas PDF.js nạp theo nhu cầu, tối đa ba trang, phóng to, thử lại, tải tệp, quay lại bằng lịch sử. Điều chỉnh phông ban đầu ReportLab để PDF tự đủ font.
- PDF.js đọc và đối chiếu 90 trang của 27 PDF 2/4 trang. Kiểm tra tệp hỏng, 403, 404 và mất mạng đạt. Đã sửa tùy chọn PDF.js không còn hỗ trợ, typecheck đạt. Trình duyệt tích hợp không có phiên, Playwright spawn EPERM, Chrome headless lỗi quyền tạo kênh. Chưa xác nhận giao diện PDF trong dev và production. Tiếp tục P4 theo yêu cầu.

## P4 · BLOCKED về nghiệm thu hai trình duyệt
- server/app.ts, repository.ts, reset.ts, client/FeedbackForm.tsx, tests/feedback.test.ts. Cookie ký, khóa ghép, SQL CHECK, dữ liệu mẫu trong bảng tạm tách khỏi phản hồi lưu bền. Cập nhật sau khi ghi thành công. SQLite không có RLS của PostgreSQL, API duy nhất lấy danh tính từ cookie, từ chối ghi thay và sai origin.
- Biome, typecheck và npm test đạt 11/11. Ba phiên HTTP độc lập thấy dữ liệu chung, sửa phiếu, ngưỡng 2 lên 3, biên 1–5, từ chối cookie sai, mở lại SQLite. Còn thiếu thử bằng hai trình duyệt thật. Tiếp tục P5, hoãn gợi ý liên quan F08 theo điều kiện nghiệm thu F01–F06.

## P5 · BLOCKED về kiểm tra hiển thị
- client/style.css, public/*.svg, App.tsx, Documents.tsx, tests/ui.ts và tests/browser.ts. Giao diện tiếng Việt, minh họa SVG, phông cục bộ, bố cục 3/2/1 cột, dialog, focus, giảm chuyển động, dấu trang cục bộ để quay lại nhanh.
- node tests/ui.ts trên bundle production với jsdom đạt tải lỗi và thử lại, tìm không khớp, lọc, lưu, lỗi PDF, chấm sao lỗi và thử lại, báo cáo, quay lại và khôi phục trạng thái. jsdom cần mô phỏng mở/đóng dialog. Đã chỉnh bài thử chờ React cập nhật và so số lượng dialog để tránh in cây DOM lớn khi chờ.
- Kết xuất SVG kiểm tra riêng. PyMuPDF và pypdf đối chiếu 90 trang, kiểm tra giới hạn chữ và xem trực quan bản ghép 16 trang. Chrome và Edge headless lỗi quyền tạo kênh, npm run test:browser với Chrome báo spawn EPERM. Chưa có ảnh giao diện, kiểm chứng focus thật hoặc số đo thiết bị. Tiếp theo kiểm tra HTTP và cấu hình P6.

## P6 · BLOCKED về phát hành công khai
- README.md, Dockerfile, .dockerignore, .gitattributes, scripts/smoke.mjs, tests/browser.ts, tests/pdf.test.ts. Chỉ phục vụ bundle, API và PDF có trong danh mục. Không tích hợp nhóm A vì thiếu nguồn. Đặt lại thử nghiệm ở DATA_DIR riêng bằng npm run reset:demo -- --confirm-demo đưa một phiếu về 0, không sửa kho đang dùng.
- npm run check đạt Biome 19 tệp, tsc, 11/11 bài Node, Vite build và 4 nhóm kiểm tra DOM. PDF.js đọc 90 trang và vẽ thử 72 trang bằng canvas Node. Kiểm tra lại tiêu điểm và thêm nội dung trang cho trình đọc màn hình. Tính tỷ lệ tương phản bằng độ sáng sRGB, chữ chính 14,60:1, nút xanh 6,22:1. Chỉnh chữ gợi ý ô tìm kiếm từ 4,26:1 lên 6,01:1 trên nền trắng. Chưa xác minh bằng mắt trên màn hình thật.
- npm audit trả về 0 lỗ hổng tại thời điểm kiểm tra. Node 22 báo SQLite experimental. Vite cảnh báo directive use client của Lucide trong bundle phía trình duyệt. Bài jsdom nạp gói PDF.js cho web nên có cảnh báo môi trường Node, kiểm tra PDF độc lập dùng gói legacy.
- npm run dev và npm start chạy tại loopback. node scripts/smoke.mjs trên cổng 5173 và 4173 kiểm tra mã HTTP và đối chiếu byte bằng SHA-256 cho 27 PDF, tệp thiếu trả 404. Production trả đúng JS, worker, CSS, phông và trả 404 với đường dẫn riêng tư được kiểm tra. Không coi phép thử cục bộ là bằng chứng cải thiện thời gian tìm của sinh viên.
- Không có URL đích hay quyền hosting được cấu hình. Docker CLI không kết nối được Docker Engine. Kiểm duyệt tự động chặn lệnh mở Chrome với cổng gỡ lỗi do chính sách môi trường. Chạy trực tiếp Chrome/Edge headless lỗi quyền hệ thống. Còn chạy test:browser ở cả dev và production trên máy hỗ trợ, kiểm tra thủ công, triển khai một máy có lưu trữ bền, chạy smoke lại trên URL và xin nhóm duyệt. TL cần xác nhận lịch rồi báo tiến độ và URL, chưa gửi tin hoặc sửa workbook.

## P7 · Chỉ chuẩn bị
- docs/VALIDATION_KIT.md, docs/validation-template.json và scripts/measure.mjs. Chuẩn bị bài tìm MAU001, so sánh, báo cáo và Q5 cập nhật. npm run measure với phiếu trống báo chưa có dữ liệu, n = 0. Chưa có phỏng vấn hoặc chỉ số hiệu quả. Bước kế tiếp của nhóm là tổ chức phiên thật theo kế hoạch sau khi hoàn thành nghiệm thu phát hành.

## Xác nhận gói bàn giao
- Thử cài sạch bằng npm ci --ignore-scripts --no-fund --prefer-offline trong thư mục tách riêng. npm run check đạt cả bản sạch lẫn workspace sau khi sửa định dạng xuống dòng và tăng tương phản. Chạy lại smoke production sau build cuối, 27/27 PDF và tài sản khớp.
- output/HUST-StudyHub-Group-B.zip gồm mã nguồn, cấu hình, tài liệu bàn giao và PDF mẫu. Kiểm tra CRC và danh sách 70 tệp, có đủ 27 PDF. Loại trừ nghiên cứu thô, mẫu đầu vào, DB, cache và node_modules. Dừng máy chủ dev sau kiểm tra, để máy chủ production cục bộ ở 127.0.0.1:4173.

## Final Refinement & Release Review · 14/12/2026

Đợt rà soát tiếp theo giữ React, Vite, Express, TypeScript, SQLite và PDF.js. Kết quả dưới đây cập nhật các mục trước, gồm quyết định triển khai F08 theo yêu cầu mới. Xem [báo cáo và checklist](../FINAL_REVIEW.md).

### P0–P2 · PASS
- Đọc lại hướng dẫn, yêu cầu, nghiên cứu, kế hoạch, nhật ký và mã nguồn. C1 ưu tiên tìm đúng môn. C2 ưu tiên thông tin quyết định trước tải và độ tin cậy. Không khôi phục lọc năm.
- server/catalog.ts, import.ts, import-cli.ts, client/domain.ts và docs/IMPORT.md thêm kho có phiên bản, kiểm tra phê duyệt, đường dẫn, nội dung PDF và hash. tests/import.test.ts dùng dữ liệu giả lập trong thư mục tạm. Chưa có học liệu thật.
- client/search.ts, SearchBox.tsx, App.tsx, useSaved.ts và tests/search.test.ts bổ sung tự hoàn thành, gợi ý theo kết quả, bỏ từng điều kiện, lưu trạng thái riêng cho kho và dấu trang. Kiểm thử đã kiểm tra tên không dấu, bí danh, giao kỳ và loại, điểm hoặc kỳ thiếu, thứ tự, gợi ý và loại chính tài liệu đang xem.

### P3–P5 · BLOCKED ở kiểm thử trình duyệt
- client/Documents.tsx, Dialog.tsx, PdfPane.tsx, reader.ts, api.ts, style.css và tests/pdf.test.ts điều chỉnh banner, thẻ, thanh công cụ cố định trong hộp thoại, vùng cuộn, hai cách thu vừa, zoom 50–300%, chế độ mở rộng trong cửa sổ và bố cục nhỏ. Hủy lần vẽ cũ khi lật trang nhanh. Sửa lỗi Promise.try với bản legacy PDF.js cùng phiên bản cho cả bộ đọc và worker. Kiểm tra 27 PDF mẫu, đối chiếu metadata trên 90 trang, vẽ 72 trang xem trước.
- client/useCatalog.ts, FeedbackForm.tsx, server/app.ts, repository.ts và tests/feedback.test.ts tách phiếu mẫu, ngăn phản hồi đọc cũ ghi đè lần cập nhật, làm mới theo trạng thái cửa sổ và mạng. Ba phiên HTTP, tám lượt ghi dồn, cập nhật phiếu, ngưỡng báo cáo, cookie, origin và đầu vào lỗi đạt. Thêm F08 theo yêu cầu đợt này sau khi kiểm thử tự động lõi đạt. Chưa xác nhận F01–F06 trên trình duyệt.
- tests/ui.ts kiểm tra bundle production bằng jsdom và canvas, gồm thử lại PDF sau lỗi 403, chuyển nhanh tới trang 3, lỗi ghi phản hồi và quay lại danh sách. tests/browser.ts có bài chạy ở 375, 768, 1440 px và hai hồ sơ. Trình duyệt tích hợp không có phiên, npm run test:browser với Chrome báo spawn EPERM. Dừng ở giới hạn quyền. Cần kiểm tra trực tiếp bố cục, cuộn, độ tương phản, bàn phím, tải và hai phiên trên dev và production.

### P6 · Kiểm tra cục bộ đạt, phát hành công khai BLOCKED
- server/index.ts, backup.ts, reset.ts, tests/storage.test.ts, scripts/smoke.mjs, package.json, .env.example và render.yaml chuẩn bị một máy Node gắn ổ /var/data, kiểm tra sức khỏe, cookie Secure, sao lưu và dừng dịch vụ. Đọc được YAML cục bộ. Chưa tạo tài nguyên, chưa xác minh trên hosting hay chạy Docker trong đợt này.
- DB thử riêng giữ một đánh giá 4 sao và một báo cáo khi chuyển từ dev sang tiến trình production cùng DATA_DIR. Người khác không nhận sao cá nhân. npm run backup trên DB thử, PRAGMA integrity_check trả ok. Kiểm tra từ chối thư mục đĩa bắt buộc bị thiếu. Cần kiểm chứng đúng mount và dữ liệu sau redeploy thật.
- npm run check đạt Biome 29 tệp, tsc, 17/17 bài Node so với 11 bài trước, build và 5 nhóm DOM. npm audit trả 0 lỗ hổng tại thời điểm kiểm tra. Còn cảnh báo SQLite experimental, chỉ thị use client của Lucide và dung lượng gói PDF.js nạp khi đọc.
- npm run smoke với dev 5173 và production 4173 đạt SHA-256 của 27 PDF, kiểm tra 404, tài sản production và chặn đường dẫn riêng. Để production cục bộ ở 127.0.0.1:4173. Bước tiếp theo là checklist trình duyệt, kiểm thử trên URL được cấp và xin nhóm duyệt.
- README.md và FINAL_REVIEW.md hướng dẫn cài, chạy, kiểm thử, phát hành và khôi phục. Gói output/HUST-StudyHub-Group-B.zip theo danh sách cho phép, 83 tệp gồm 27 PDF. Kiểm tra CRC và từng byte. Giải nén bản thử vào thư mục mới, npm ci --prefer-offline --ignore-scripts --no-fund --no-audit rồi npm run check đạt mã thoát 0. Cập nhật nhật ký trước khi đóng gói lại.

### P7 · Đã chuẩn bị, chưa có kết quả
- Giữ kịch bản docs/VALIDATION_KIT.md, phiếu docs/validation-template.json và scripts/measure.mjs. npm run measure báo n = 0. Nhóm cần diễn tập, xác nhận lịch và tiến hành phỏng vấn với sự đồng ý của người tham gia. Chưa có số đo cải thiện.

## P6 · Chuẩn bị GitHub và Vercel · 14/12/2026
- vercel.ts, scripts/vercel-demo.mjs, package.json, tsconfig.json và README.md hỗ trợ bản Vite chỉ đọc với 27 PDF mẫu hoặc chuyển tiếp API và PDF tới backend HTTPS có ổ SQLite. App.tsx, Documents.tsx và domain.ts hiển thị đúng giới hạn khi không có backend. server/app.ts, .env.example và tests/feedback.test.ts bổ sung kiểm tra origin của frontend.
- npm run build:vercel đạt, kiểm tra 27 PDF khớp byte, toàn bộ điểm và báo cáo trong bản tĩnh đều là mẫu. Kiểm tra quy tắc chuyển tiếp và từ chối origin có đường dẫn. Sau khi chỉnh định dạng App.tsx, npm run check đạt lint, kiểm tra kiểu, 18/18 bài Node, build và 5 nhóm DOM.
- Chỉ phát hành mã và tài liệu đã chọn lọc. Không đăng dữ liệu nghiên cứu cá nhân. P6 vẫn cần xác minh trên Vercel và kiểm tra việc lưu qua backend thật. Chưa chạy phỏng vấn.
