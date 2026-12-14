# Phiếu thực hành buổi 14

Dùng kèm [kế hoạch phỏng vấn](VALIDATION_PLAN.md). Đây là kịch bản đề xuất cho nhóm B với dữ liệu minh họa. Chưa có kết quả vòng 2. Chưa thể đo chất lượng học liệu thật bằng các tệp này.

## Trước phiên

- Xác nhận đúng người đã tham gia, xin phép trước khi ghi âm. Một người điều phối, một người bấm giờ và ghi quan sát. Dự kiến 6 phiên × 10 phút, 10 phút dự phòng.
- Dùng máy chủ demo riêng, trình duyệt hoặc hồ sơ sạch. Mở trang chủ trước khi trao máy. Khởi tạo lại dữ liệu chỉ trong môi trường thử tách biệt theo README. Không nhập tên, email hoặc liên kết riêng tư.
- Sao chép `docs/validation-template.json` vào `var/observations.json` trên máy ghi chép. Không lưu bản điền ở thư mục public, không gửi lên Git hay máy chủ. Không thay đổi workbook gốc.

## Lời dẫn và nhiệm vụ

| Phút | Nói với người tham gia | Quan sát riêng |
|---|---|---|
| 0–2 | Lần gần nhất bạn cần tìm tài liệu là khi nào? Bạn thường bắt đầu ở đâu? Theo bạn trang này giúp gì? | Ghi cách cũ và mức tự tin trước thử nghiệm từ 1 đến 5. |
| 2–5 | Bạn cần một đề thi môn Giải tích 1 cho kỳ 20251. Hãy tìm và mở tài liệu phù hợp. | Bắt đầu khi đọc xong đề bài, dừng khi thấy đúng trang đầu. Mục tiêu MAU001, mau-01. Ghi thời gian, lần thử, lỗi, hỗ trợ. Không gợi ý từ khóa. |
| 5–7 | Hãy so sánh với tài liệu khác cùng môn và chọn tệp muốn tải. Bạn dựa vào đâu? | Quan sát nguồn, năm, kỳ chưa rõ của mau-11, lượt đánh giá và nội dung PDF. Hỏi mức tự tin sau trên cùng thang. |
| 7–9 | Giả sử slide Giải tích 1 đã lỗi thời. Bạn sẽ làm gì? Khi thấy một cảnh báo bạn hiểu thế nào? | mau-11 có sẵn hai báo cáo mẫu. Một phiên mới đưa lên ba. mau-12 có sẵn cảnh báo, mau-06 chưa được đánh giá. Tránh nói trước kết quả. |
| 9–10 | Hãy thử sử dụng bộ lọc để tìm tài liệu theo học kỳ và loại tài liệu mong muốn. Bạn gặp khó khăn gì, nếu có? Khi nào bạn muốn dùng lại? | Ghi riêng nhận xét, ý định sử dụng và hành vi. Không hỏi bộ lọc năm. |

## Sau phiên

Ghi giây đo thực, boolean true/false và điểm 1–5. Để null nếu thiếu. Chỉ đặt comparable thành true khi có bài đối chứng tương đương đo trực tiếp, luân phiên thứ tự nếu thực hiện. Không đưa thời gian nhớ lại vào baselineSeconds. Dùng `npm run measure -- var/observations.json`. Công cụ chỉ lấy cặp hợp lệ có nhiệm vụ thành công, loại giá trị thiếu và in mẫu số. Kiểm tra từng ca, nêu riêng các trường hợp khác phạm vi. Không suy rộng ra toàn trường. Đối chiếu mục tiêu đề xuất trong kế hoạch trước khi nhóm quyết định thay đổi sản phẩm.
