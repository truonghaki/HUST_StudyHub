# HUST StudyHub · Final Refinement & Release Review

**Nhóm B · 14/12/2026 · Bản ứng viên chạy cục bộ**

Ứng dụng chạy tại [127.0.0.1:4173](http://127.0.0.1:4173/). Đây là địa chỉ trên máy đang chạy server. Chưa có URL cho người tham gia ở máy khác. Có thể diễn tập với kho mẫu. Chưa xác nhận phát hành công khai.

## Đối chiếu nhu cầu

Sáu người trong nhóm B đều ưu tiên tìm và lọc ở vòng giải pháp. Bốn người nêu trực tiếp khó khăn tìm học liệu trong tình huống được hỏi. Hai đề xuất về phân loại, hai về phản hồi chất lượng, một về tốc độ và độ chính xác, một về gợi ý là căn cứ ưu tiên. Đây là dữ liệu định tính từ RESEARCH_EVIDENCE.md. Chưa đo thời gian tiết kiệm, mức tự tin hay độ chính xác học thuật.

| Mục tiêu | Hành vi có thể diễn tập | Cần quan sát vòng 2 |
|---|---|---|
| C1 · Tìm đúng học phần nhanh | Gõ mã, tên không dấu, bí danh hoặc chủ đề, chọn gợi ý, lọc kỳ và loại, xóa từng điều kiện | Thời gian đến trang đầu đúng môn, số lần thử, nhu cầu hỗ trợ |
| C2 · Chọn tài liệu trước khi tải | Xem năm, kỳ, nguồn, điểm và số lượt, đọc ba trang đầu, xem thêm tài liệu cùng môn, lưu, đánh giá hoặc báo cáo | Lý do chọn, cách hiểu điểm mẫu và cảnh báo, độ tự tin trước và sau |

## Thay đổi và lỗi đã sửa

| Phạm vi | Kết quả |
|---|---|
| F01, F02, F07 | Tìm kiếm có gợi ý mã và tên môn điều khiển bằng bàn phím. Từ khóa dựa trên kết quả hiện có. Chọn gợi ý giữ kỳ, loại và thứ tự. Có nút bỏ từng điều kiện. Năm chỉ là metadata. |
| F03 và lưu | Thu gọn banner, thanh điều hướng và thẻ. Các hàng trên màn hình rộng chia chiều cao đều. Dấu trang dùng ngay trong preview, cập nhật giữa các tab cùng origin và bỏ ID không còn trong danh mục khỏi số đếm. Sửa lỗi dùng chung bộ lọc gây mất trạng thái khi chuyển Kho học liệu và Đã lưu. |
| F04 | Trước đây hộp thoại, trang PDF và thông tin đều có thể cuộn lồng nhau. Hộp thoại mới khóa cuộn bên ngoài, giữ thanh công cụ và tải PDF. Màn hình rộng có hai vùng độc lập. Màn hình tới 860 px chuyển giữa đọc và thông tin. Có vừa trang, vừa chiều rộng, thu phóng 50–300% và toàn màn hình trong cửa sổ. Khi chuyển trang nhanh, hủy lần vẽ trước và thay canvas. |
| F04 và tương thích | Bản PDF.js tiêu chuẩn phát sinh lỗi Promise.try khi chạy gói production trong Node 22. Đổi cả bộ đọc và worker sang bản legacy của cùng phiên bản. Thử lại từ 403 đã mở được PDF và chuyển tới trang 3 trên canvas. |
| F05, F06 | Điểm và cảnh báo nêu số phiếu mẫu. Chi tiết tách số phản hồi thực. Có trạng thái đã chấm và lý do đã báo. Phiếu mới chỉ cập nhật giao diện sau khi máy chủ xác nhận. Làm mới khi trở lại cửa sổ, có mạng và định kỳ, loại kết quả đọc cũ tới muộn. Dữ liệu lỗi không thay thế danh sách hợp lệ. |
| F08 | Gợi ý tối đa ba tài liệu cùng học phần, loại chính tài liệu đang đọc, ưu tiên kỳ mới. Có thể chuyển tài liệu rồi quay lại danh sách ban đầu mà không mất bộ lọc. |
| Kho thật | Công cụ nhập cục bộ kiểm tra manifest, nguồn, quyền, PDF và hash. Tách DB, cookie và khóa dấu trang. Không nhập tài liệu thật trong đợt này. |

Nhóm yêu cầu triển khai F08 trong đợt rà soát sau khi chức năng cốt lõi ổn định. Đã thực hiện dựa trên kiểm thử tự động của F01–F06, giữ nguyên các cổng nghiệm thu cần trình duyệt thật.

## Bằng chứng kiểm thử

| Lệnh hoặc phép thử | Kết quả ngày 14/12/2026 |
|---|---|
| npm run check | Mã thoát 0. Biome 29 tệp, tsc không lỗi, 17/17 bài Node, Vite production và 5 nhóm kiểm thử DOM đạt. |
| tests/pdf.test.ts | Đọc 27 tệp, 90 trang. Đối chiếu mã, tên, tiêu đề, chủ đề, kỳ, nguồn, nhãn mẫu, loại và quan hệ kỳ–năm. Vẽ 72 trang trong phạm vi xem trước. Có tệp hai trang và bốn trang. Thử 403, 404, dữ liệu hỏng và ngoại tuyến. |
| tests/ui.ts | Chạy bundle thật trong jsdom với canvas native, worker chạy trong tiến trình và giả lập mở/đóng dialog. Kiểm tra gợi ý, bỏ lọc, trạng thái tải/rỗng/lỗi, thử lại PDF, đổi trang nhanh, nút zoom, chế độ đọc, lỗi ghi, báo cáo, tài liệu liên quan, chuyển mục và làm mới phiên khác. Chưa xác nhận hình học CSS, worker riêng trên trình duyệt hoặc phím tắt hệ thống. |
| tests/feedback.test.ts, storage.test.ts, import.test.ts | Ba phiên HTTP độc lập, tám lần ghi dồn, biên 1–5 sao, sửa phiếu, ngưỡng 2 lên 3, cookie và origin, giới hạn đầu vào, mở lại DB, sao lưu, từ chối nhập sai và tách dữ liệu. Thử nhánh approved bằng fixture cô lập, không công bố. |
| npm run smoke với cổng 5173 và 4173 | Cả hai khớp SHA-256 cho 27 PDF. Tệp thiếu trả 404. Production đối chiếu JS, CSS, worker, woff2 và kiểm tra đường dẫn riêng tư trả 404. |
| Thử khởi động lại | Ghi một phiếu 4 sao và một báo cáo trên DB tạm của dev. Dừng tiến trình rồi chạy production với cùng DATA_DIR. Phiên khác thấy trung bình 4, một lượt, một báo cáo, không nhận sao cá nhân của người trước. npm run backup trên DB thử cho kết quả PRAGMA integrity_check bằng ok. |
| npm audit, npm run measure | Không có lỗ hổng được npm báo tại thời điểm chạy. Mẫu quan sát trống, n = 0. |
| npm run test:browser với Chrome | BLOCKED. Trình duyệt tích hợp không có kết nối, Playwright báo spawn EPERM khi khởi chạy. Dừng ở giới hạn quyền. Chưa xác nhận trực quan desktop, tablet, mobile hay hành vi hai trình duyệt. |

Còn cảnh báo experimental của node:sqlite, chỉ thị use client trong Lucide và kích thước gói PDF.js. Gói JS chính khoảng 106 kB gzip. Bộ đọc nạp theo nhu cầu khoảng 153 kB gzip, worker khoảng 1,33 MB trước nén. Tốc độ thực tế trên mạng di động chưa được đo.

## Kiểm tra thủ công

Khởi chạy theo [README](README.md). Dùng kho demo riêng, cửa sổ thường A và hồ sơ riêng B. Nếu cần môi trường mới, đặt DATA_DIR riêng trước khi khởi động. Không đặt lại DB đang dùng chung.

- [ ] Ở 375, 768 và 1440 px, kiểm tra không tràn ngang. Dùng Tab để thấy tiêu điểm, gõ `mau00`, chọn bằng mũi tên và Enter. Thử `giai tich`, chọn kỳ 20251 và Đề thi, đổi thứ tự. Mong đợi một đề MAU001. Bỏ từng điều kiện rồi đặt lại.
- [ ] Lưu đề, đổi sang Đã lưu và quay lại. Mở bằng Enter. Kiểm tra hai chế độ vừa trang, zoom, cuộn, trang 1–3 và toàn màn hình. Esc lần đầu thu lại, lần tiếp đóng preview. Còn nguyên từ khóa, kỳ, loại và thứ tự.
- [ ] Trên điện thoại, chuyển Đọc PDF ↔ Thông tin & đánh giá. Mở tài liệu cùng môn. Thanh công cụ vẫn dễ tiếp cận, trang thu vừa không bị cắt. Tải mau-01.pdf đủ bốn trang. [mau-06](http://127.0.0.1:4173/#mau-06) chỉ có hai trang.
- [ ] A chấm mau-06 rồi sửa. B tải lại, thấy đúng một phiếu và không có lựa chọn cá nhân. Báo lỗi thời cho [mau-11](http://127.0.0.1:4173/#mau-11) đang có hai báo cáo mẫu. Đổi lý do vẫn giữ tổng ba. Phân biệt cảnh báo mẫu với phản hồi mới.
- [ ] Thử mất mạng khi mở PDF và gửi phiếu, khôi phục mạng rồi thử lại. Không tăng lượt khi yêu cầu chưa tới máy chủ. Kiểm tra console ở luồng bình thường.

Có thể tự động hóa trên máy có quyền mở Chromium.

```sh
npx playwright install chromium
npm run test:browser -- --dev
npm run test:browser
```

## Bảo mật và phát hành

API chỉ nhận JSON đúng schema, giới hạn 1 KiB. Khóa ghép chống trùng theo cookie ký HttpOnly, SameSite=Lax. Khi SECURE_COOKIE=true, máy chủ dùng cookie Secure có tiền tố __Host- và kiểm tra Origin HTTPS. Cookie này cần proxy giữ nguyên Host. Kiểm thử đã kiểm tra thuộc tính Set-Cookie và logic origin ở máy cục bộ, chưa kiểm tra TLS thật.

Người xóa cookie có thể tạo danh tính khác. Trước khi mở rộng công khai, cần chính sách giới hạn tần suất, sao lưu ngoài máy chủ và quy trình duyệt quyền nội dung. Không dùng điểm demo để suy luận chất lượng thật. Quyền approved do nhóm chịu trách nhiệm xác minh.

1. Xem [cấu hình triển khai](README.md#triển-khai-production), [render.yaml](render.yaml) và [tài liệu Persistent Disk](https://render.com/docs/disks). Cấu hình đề xuất một dịch vụ Node có phí. Chưa tạo hoặc mua dịch vụ.
2. Gắn ổ bền vững tại /var/data, đặt DATA_DIR cùng đường dẫn và REQUIRE_DISK=true. Khi thiếu thư mục yêu cầu, server dừng khởi động. Việc thư mục tồn tại không tự chứng minh nó là ổ bền vững. Sao lưu bằng npm run backup, giữ thư mục libraries và khóa ký trong DB.
3. Kiểm tra /api/health. Chạy `npm run smoke -- <URL-thật>` với bản build tương ứng. Xác nhận sửa phiếu sau restart và redeploy. Xin nhóm duyệt luồng trước buổi phỏng vấn. Chưa có kho nhóm A hay lịch buổi 14 để xác minh.

## Trạng thái cổng nghiệm thu

| Phase | Trạng thái | Bước tiếp theo |
|---|---|---|
| P0 | PASS | Giữ phạm vi hai thách thức và quy tắc không lọc năm. |
| P1 | PASS | Có dữ liệu mẫu và quy trình thay thế. Nhóm duyệt tệp trước nhập thật. |
| P2 | PASS | Logic tìm, lọc, sắp xếp và gợi ý đã được kiểm tra. |
| P3 | BLOCKED | Cần xác minh PDF, cuộn và tải xuống trên dev và production trong trình duyệt. |
| P4 | BLOCKED | Cần hai hồ sơ trình duyệt thật kiểm tra lưu, sửa, tải lại. |
| P5 | BLOCKED | Cần kiểm tra responsive, bàn phím, độ tương phản và focus thực tế. |
| P6 | BLOCKED | Cần URL thật, kiểm thử sau redeploy và duyệt nhóm. |
| P7 | BLOCKED về kết quả | Đã chuẩn bị [kịch bản](docs/VALIDATION_KIT.md), phiếu trống và lệnh đo. Chưa phỏng vấn. |
