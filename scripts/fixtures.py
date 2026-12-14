"""Regenerate synthetic fixtures only. Run from project root with ReportLab and Arial."""
import json
import os
from pathlib import Path
from reportlab.pdfgen.canvas import Canvas
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.utils import simpleSplit

fonts = Path(os.environ.get('FONT_DIR', 'C:/Windows/Fonts'))
for style, filename in [('body','arial.ttf'), ('bold','arialbd.ttf')]:
    pdfmetrics.registerFont(TTFont(style, str(fonts / filename)))

subjects = [
 ('Giải tích 1','GT1|calculus|đạo hàm','Đạo hàm và tiếp tuyến','Cho f(x) = x² + 3x. Viết phương trình tiếp tuyến tại điểm có hoành độ 2.','Hệ số góc là giá trị của đạo hàm tại tiếp điểm.','f(2) = 10, f\'(2) = 7 nên y = 7(x − 2) + 10.','Tìm tiếp tuyến tại x = 0. Hai đường có song song không?'),
 ('Cấu trúc dữ liệu và giải thuật','CTDL|DSA|thuật toán','Ngăn xếp và hàng đợi','Thêm lần lượt A, B, C vào một ngăn xếp rỗng, lấy ra một phần tử rồi thêm D. Liệt kê thứ tự lấy ra tiếp theo.','Ngăn xếp lấy phần tử mới nhất trước. Hàng đợi lấy phần tử vào trước ra trước.','C đã được lấy ra. Thứ tự phần còn lại là D, B, A.','Lặp lại thao tác với một hàng đợi và so sánh.'),
 ('Đại số tuyến tính','ĐSTT|ma trận','Định thức ma trận','Xét ma trận có hai hàng (2, 3) và (1, 4). Tính định thức và xác định tính khả nghịch.','Định thức cấp hai bằng tích đường chéo chính trừ tích đường chéo phụ.','2 × 4 − 3 × 1 = 5 khác 0 nên ma trận khả nghịch.','Thay hàng thứ hai bằng (4, 6). Kết luận thay đổi ra sao?'),
 ('Vật lý đại cương 1','VLĐC|cơ học','Chuyển động thẳng','Một xe xuất phát từ trạng thái nghỉ, gia tốc không đổi 2 m/s² trong 5 giây. Tính quãng đường.','Khi vận tốc đầu bằng 0, quãng đường trong chuyển động nhanh dần đều là at²/2.','s = 2 × 5² / 2 = 25 m.','Nếu thời gian tăng gấp đôi, quãng đường tăng mấy lần?'),
 ('Xác suất thống kê','XSTK|xác suất','Biến cố độc lập','Tung đồng xu cân đối hai lần độc lập. Tính xác suất được đúng một mặt ngửa.','Liệt kê các kết quả đồng khả năng trước khi đếm số trường hợp thuận lợi.','Có 2 trong 4 kết quả thỏa mãn nên xác suất là 1/2.','Tính xác suất có ít nhất một mặt ngửa.'),
 ('Tin học đại cương','THĐC|lập trình','Vòng lặp','Cho biến s = 0. Với mỗi i từ 1 đến 4, cộng i vào s. Giá trị cuối của s là bao nhiêu?','Lập bảng theo dõi biến sau từng lượt chạy.','Các giá trị liên tiếp là 1, 3, 6 và 10.','Điều gì xảy ra nếu chỉ cộng các số chẵn?'),
 ('Lý thuyết mạch','LTM|điện','Mạch nối tiếp','Hai điện trở 2 và 4 ôm mắc nối tiếp vào nguồn lý tưởng 12 V. Tìm cường độ dòng điện.','Với mạch nối tiếp, điện trở tương đương bằng tổng các điện trở.','I = 12 / (2 + 4) = 2 A.','Xác định điện áp trên từng điện trở.'),
 ('Học máy','ML|machine learning','Đánh giá mô hình','Mô hình phân loại đúng 85 trên 100 mẫu kiểm tra. Tính độ chính xác tổng thể.','Độ chính xác tổng thể bằng số dự đoán đúng chia cho tổng số mẫu.','Accuracy = 85 / 100 = 85%.','Nếu 90 mẫu cùng nhãn, chỉ số này có đủ để so sánh hai mô hình không?'),
 ('Công nghệ Web','web|HTTP','Phương thức HTTP','Một trang cần đọc danh sách bài viết mà không thay đổi dữ liệu. Nên chọn phương thức HTTP nào?','Chọn phương thức theo mục đích của yêu cầu.','GET dùng để yêu cầu một biểu diễn của tài nguyên.','Mô tả dữ liệu đầu vào của chức năng lọc bài viết.'),
 ('Chương trình dịch','compiler|token','Phân tích từ vựng','Tách biểu thức a + 12 thành các token, bỏ qua khoảng trắng.','Bộ phân tích từ vựng nhóm các ký tự theo quy tắc của ngôn ngữ.','Có ba token gồm định danh a, toán tử + và số nguyên 12.','Thử lại với biểu thức total + 21 * b.')
]
out = Path('output/pdf')
out.mkdir(parents=True,exist_ok=True)
catalog = {'courses':[], 'documents':[]}
for i,(name, aliases,*_) in enumerate(subjects):
    catalog['courses'].append(dict(id=f'c{i}',code=f'MAU{i+1:03}',name=name,aliases=aliases.split('|')))
for k in range(27):
    i = k % 10
    name, _, topic, question, hint, solution, more = subjects[i]
    kind = k % 3
    doc_id = f'mau-{k+1:02}'
    exam = 'cuối kỳ' if k % 2 == 0 else 'giữa kỳ'
    title = [f'Đề thi {exam} {name}',f'Slide bài giảng {name}',f'Tóm tắt {name}'][kind]
    term = ['20251','20242','20241','20232','20231',None][(k + k//10) % 6]
    year = f'{term[:4]}–{int(term[:4])+1}' if term else None
    pages = [
        [('Đề bài',question),('Câu hỏi mở rộng',more),('Gợi ý',hint),('Lời giải tham khảo',solution)],
        [('Khái niệm',hint),('Ví dụ',question),('Phân tích',solution),('Thảo luận',more)],
        [('Ghi nhớ',hint+' '+question),('Tự kiểm tra',solution+' '+more)]
    ][kind]
    catalog['documents'].append(dict(id=doc_id,courseId=f'c{i}',title=title,keywords=[topic],semester=term,
        yearLabel=year,type=['past_exam','lecture_slides','summary'][kind],sourceLabel='Nhóm B',
        sourceUrl=None,filePath=f'{doc_id}.pdf',language='Tiếng Việt',isDemo=True,permissionStatus='synthetic'))
    pdf=Canvas(str(out/f'{doc_id}.pdf'),pagesize=(595,750),invariant=True,initialFontName="body")
    pdf.setTitle(title+' | Dữ liệu mẫu')
    for j,(section,content) in enumerate(pages):
        def label(x,y,s,size=14,font='body',color='#15264B'):
            pdf.setFillColor(color)
            pdf.setFont(font,size)
            pdf.drawString(x,y,s)
        blue='#225CDF'
        pdf.setFillColor(blue)
        pdf.rect(0,740,595,10,fill=1,stroke=0)
        label(42,693,'HUST StudyHub',18,'bold',blue)
        label(405,694,f'MAU{i+1:03}    /    {term or "Chưa rõ kỳ"}',14)
        label(42,624,title,21,'bold')
        label(42,590,topic,17,'body',blue)
        pdf.setFillColor('#EFF5FF')
        pdf.roundRect(40,350,515,190,12,stroke=0,fill=1)
        label(60,500,f'{j+1:02}    {section}',18,'bold',blue)
        for n,line in enumerate(simpleSplit(content,'body',17,467)):
            assert n<5
            label(60,460-25*n,line,17)
        label(42,298,'Ghi chú của bạn',16,'bold')
        pdf.setStrokeColor('#CCD9EF')
        for y in range(130,278,35):
            pdf.line(42,y,550,y)
        label(42,55,'Dữ liệu mẫu do Nhóm B biên soạn để thử ứng dụng.',13)
        label(42,35,'Không phải tài liệu chính thức của HUST.',13)
        label(490,45,f'{j+1} / {len(pages)}',16,'bold',blue)
        pdf.showPage()
    pdf.save()
Path('server').mkdir(exist_ok=True)
Path('server/catalog.json').write_text(json.dumps(catalog,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
