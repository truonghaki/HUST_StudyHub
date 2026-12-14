# Thay kho mẫu bằng học liệu đã duyệt

Chỉ nhập tài liệu đã được phép phân phối. Người phụ trách đối chiếu nội dung, mã học phần, thời gian, quyền tác giả và nguồn trước khi chạy lệnh. Lưu minh chứng cấp quyền riêng theo mã tài liệu. Kiểm tra cả thuộc tính PDF, tên người soạn, liên kết và nội dung ẩn. Ứng dụng không xác minh quyền sử dụng hay tính đúng đắn học thuật.

## 1. Chuẩn bị tệp

Tạo thư mục riêng như `sample-data/approved/` trên máy nhập. Đặt `catalog.json` mã hóa UTF-8 và các PDF trực tiếp trong đó. Trên hosting có ổ bền vững, có thể dùng một thư mục đầu vào riêng ngoài web root. Không đưa nguyên thư mục vào Git hoặc ảnh Docker.

Khung dưới đây cố ý chưa hợp lệ để tránh phát hành nhầm. Điền mã, tên, nguồn thật, đặt tên PDF an toàn rồi đổi `pending` thành `approved` sau khi có quyền.

```json
{
  "courses": [
    {"id":"course-01","code":"","name":"","aliases":[]}
  ],
  "documents": [
    {
      "id":"resource-01",
      "courseId":"course-01",
      "title":"",
      "keywords":[],
      "semester":null,
      "yearLabel":null,
      "type":"summary",
      "sourceLabel":"",
      "sourceUrl":null,
      "filePath":"resource-01.pdf",
      "language":null,
      "isDemo":false,
      "permissionStatus":"pending"
    }
  ]
}
```

- ID duy nhất gồm chữ thường a–z, số, dấu gạch ngang. Tên PDF cùng quy tắc và đuôi .pdf, tối đa 50 MiB mỗi tệp. Không dùng đường dẫn con hoặc liên kết tượng trưng.
- code dùng chữ in hoa, chữ số và dấu gạch ngang. courseId phải khớp id của môn. Loại gồm past_exam, lecture_slides, summary. Chọn đúng loại cho mỗi tệp.
- semester dùng bốn chữ số năm bắt đầu và một chữ số kỳ 1, 2 hoặc 3. Giữ null khi chưa biết. yearLabel chỉ hiển thị. Không đoán năm từ tên tệp.
- sourceLabel là tên nguồn được phép công bố. Giữ sourceUrl bằng null. Không đưa link Drive, khóa, tên người tham gia hay ghi chú nội bộ vào các trường công khai.

## 2. Nhập và kích hoạt

Từ thư mục gốc trên chính máy có DATA_DIR, chạy trong PowerShell với thư mục đầu vào đã chuẩn bị.

```powershell
$env:DATA_DIR = "$PWD/var"
npm.cmd run import:catalog -- ./sample-data/approved v1
$env:CATALOG_VERSION = "v1"
npm.cmd start
```

Thay DATA_DIR bằng đường dẫn ổ được gắn khi dùng máy chủ. Tên phiên bản mới dài 1–40 ký tự, chữ thường, số và dấu gạch ngang, bắt đầu bằng chữ hoặc số. Lệnh không ghi đè phiên bản cũ. Trên Render, chạy lệnh nhập khi dịch vụ đang chạy trong shell có gắn disk, sau đó đặt CATALOG_VERSION trong biến môi trường của dịch vụ và khởi động lại. Không đặt biến này khi phiên bản chưa tồn tại.

Công cụ kiểm tra cấu trúc, quyền, kích thước, dấu hiệu PDF, tệp trùng, script và tệp đính kèm do PDF.js nhận biết. Nó đọc toán tử tối đa ba trang đầu, lưu PDF theo SHA-256 rồi công bố cả thư mục phiên bản khi kiểm tra thành công. Đây không phải phần mềm quét mã độc. Khi máy chủ khởi động, nó đối chiếu lại hash, từ chối dùng ID cũ cho nội dung PDF khác và không tự chuyển về kho mẫu nếu phiên bản được chỉ định bị lỗi.

## 3. Xác nhận và quay lại

Chạy smoke theo README, kiểm tra một tệp ngắn và một tệp dài. Kho đã duyệt phải hết nhãn mẫu và không có bất kỳ phiếu mô phỏng nào. Hãy kiểm tra đủ font, ảnh và công thức trên từng tài liệu thật trước khi dùng cho phỏng vấn.

- Đổi CATALOG_VERSION về phiên bản đã duyệt trước đó và khởi động lại nếu cần khôi phục danh mục. Kho đã duyệt dùng chung studyhub.sqlite theo ID ổn định. PDF thay nội dung cần ID mới.
- Bỏ biến CATALOG_VERSION và khởi động lại để dùng kho mẫu studyhub-demo.sqlite. Lệnh reset chỉ dành cho kho mẫu tách biệt.
- Với bản phát hành mới, sao lưu SQLite và các thư mục libraries ngoài máy chủ. Không xóa phiên bản cũ trong lúc dịch vụ còn sử dụng.
