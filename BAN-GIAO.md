# Bàn giao MạchLab cho người phát triển, Claude và Antigravity

MạchLab là website thực hành Điện tử cơ bản bằng tiếng Việt cho sinh viên mới học. Trang thật ở [machlab.phamthanhtuan.cv](https://machlab.phamthanhtuan.cv/). Kho chính là [PhamThanhTuanDev/machlab](https://github.com/PhamThanhTuanDev/machlab), nhánh main. Website này độc lập với các dự án sản xuất video.

## Bắt đầu một phiên làm việc

1. Đọc README.md, kiểm tra `git status -sb`, `git log -3 --oneline` và `git diff`. Giữ lại thay đổi đang làm của người khác. Nếu chia việc, thống nhất ai sửa tệp dùng chung và ai phát hành.
2. Từ thư mục chứa README, chạy `py -X utf8 -m http.server 8080 --bind 127.0.0.1 --directory public` trên Windows. Mở [trang chủ cục bộ](http://127.0.0.1:8080/) qua HTTP. Trên Linux dùng python3 thay py.
3. Mở đúng bài và mục mà người học phản ánh, ghi lại URL gồm phần sau dấu #, kích thước màn hình, thao tác, số đo, đơn vị và kết quả mong đợi. Dùng hồ sơ trình duyệt thử nghiệm riêng.
4. Chỉnh mã nguồn trong public. Không có bước build, trình quản lý gói hay cơ sở dữ liệu máy chủ. Không sửa tệp ZIP cũ rồi tải đè website.

## Tài liệu và cách dạy

- Hai tài liệu thầy gửi là **Giao_trinh_tam.pdf** và **Kiem_tra_cuoi_ky.docx** trong thư mục môn học của chủ dự án. Các bản hướng dẫn Equation và giải đề do AI soạn chỉ để tham khảo. Nếu thiếu nguồn, ghi rõ phần chưa đối chiếu. Không đưa tài liệu riêng lên kho công khai.
- Đi từ thao tác đơn giản tới phức tạp. Giải thích ký hiệu, cách nhận chân và lắp mạch, sau đó chỉ rõ từng điểm kẹp que, mốc chung, chế độ máy, thang đo, cách đọc ô và ghi kết quả. Ghi rõ giả thiết của mô hình và phân biệt số tính, số mô phỏng, số đo tại lớp.
- Giữ đường đi từ tập đo sang báo cáo. Hỏi trước khi thay ô đã có số khác, đánh dấu số mô phỏng và kiểm tra cả phiếu in. Không tự lấp số đo thật bằng số mẫu. Trang có 41 video: tập 01–04 phát trong BAI-1.html#hoc/, tập 05–41 phát trong index.html#video/ và khai báo ở site/videos.js. Lời giải Đề 1–10 cũng nằm trong tệp này với số n từ 101 đến 110. Từ 23/12/2026 mọi video dùng hình đồng hồ DE-241 và máy hiện sóng Pintek vẽ theo mô phỏng trên web. Video trên kênh YouTube của thầy khai báo ở site/thay.js, gồm mạch, tập và đề tương ứng, và được nhúng từ YouTube, không chép tệp về kho.

## Bản đồ mã nguồn

| Nơi sửa | Vai trò |
| --- | --- |
| public/site/osc.js, site/osc.css | Máy hiện sóng tương tác dùng chung (MLOsc). Bài học gọi mount hoặc bench để đặt máy, feed để cấp hai tín hiệu, reading để lấy vị trí núm, problem để biết vì sao chưa đọc được. |
| public/index.html, site/book.js, site/hub.js, site/hub.css | Trang chủ, dữ liệu điều hướng, thanh cuộn và giao diện chung. book.js chứa dữ liệu mà bộ kiểm thử cũng đọc. |
| public/BAI-*.html, ON-THI.html | Điểm vào. Các script defer dùng chung phạm vi toàn cục trên mỗi trang. Giữ đúng thứ tự nạp. |
| public/lab-tools.js, site/basics.js | Vạch chia nhỏ, ghi kết quả, nút chọn cọc, định dạng toán học và phần lý thuyết tương tác Bài 1–3. |
| public/bai-1/ | Bài nhập môn, linh kiện, video, DMM và máy hiện sóng. Xem core.js, formula.js, practice.js, report.js và view.js. |
| public/bai-2/, bai-3/, bai-11/ | Đặc tuyến diode, chỉnh lưu, transistor ngắt dẫn. Mỗi bài có mô hình, lắp mạch và báo cáo riêng. Thư viện Three.js dùng chung nằm tại bai-2/three.js. |
| public/machlab/, bai-12/, bai-13/, bai-IC/ | Khung dùng chung và từng lesson.js cho ổn áp, op-amp và IC. Kiểm tra các trang dùng chung trước khi sửa khung. |
| public/on-thi/ | 10 đề. circuits.js định nghĩa thông số, lessons.js là lý thuyết, board.js và schematics.js hiển thị mạch, scope.js và plots.js vẽ sóng, equations.js tính và lập bảng, report.js nhập số và in. |
| deploy/, .github/workflows/publish.yml | Kiểm thử, tạo danh sách tệp đã duyệt và đồng bộ hosting. |

Các đường dẫn trong bảng tính từ public nếu nằm cùng hàng với thư mục đó. Bài 1 dùng #hoc/, #lt/, #lab/, #baocao/. Các bài khác thường dùng #lt/, #lap/, #do/, #so/ và riêng thiết kế Bài 3 dùng #tk/. Số sau dấu / có thể là chỉ số bắt đầu bằng 0. Tra site/book.js và hàm routes() trong deploy/browser_check.py.

Dữ liệu lưu ở localStorage theo trình duyệt và tên miền. Không xóa dữ liệu để thử. Nếu đổi cấu trúc bản ghi, kiểm tra nhập lại JSON cũ, đơn vị, số 0, dấu phẩy thập phân, ô trống, tải lại trang, CSV và bản in. Không đưa số liệu cá nhân hay khóa đăng nhập vào Git.

Trang **Nối dây trên kit** có ở mọi bài và 10 đề ôn thi: BAI-2, 3, 11, 12, 13, IC và ON-THI mở bằng #kit/N, BAI-1 mở bằng #lab/bo/N. Mã nằm trong public/kit. board.js là bảng 249 linh kiện và 639 chốt cắm đọc từ 7 ảnh kit của lớp. engine.js giải mạch theo thời gian, đo Ω, đi-ốt, tụ, áp, dòng và chấm mạch theo nút. circuits.js khai báo từng mạch: dây mẫu, linh kiện cần cắm, hàng của phiếu, phép đo, đầu dò. scene.js dựng bo bằng Three.js. lab.js là giao diện nối dây và đo bằng DE-241, máy hiện sóng. report.js đưa số vào phiếu theo cách đặt tên ô của từng bài. Mạch của 10 đề nằm ở book.thi trong circuits.js, vài đề dùng linh kiện có trên kit thay cho trị số tính (tụ lọc 1000 µF, LM741, điện trở nối tiếp với biến trở). Đề có hai lượt giữ riêng vị trí núm và thông số của từng lượt. Đề 10 chọn số cuối MSSV ngay trên trang. Muốn thêm mạch thì thêm một mục trong circuits.js và tăng số ở biến kits trong deploy/browser_check.py. Đo dòng phải mở một dây rồi mắc đồng hồ nối tiếp, mắc song song thì mô phỏng báo đứt cầu chì. Hai kẹp mass của máy hiện sóng nối chung. Ảnh chụp ở lớp không đưa vào kho. Ảnh cho thấy chốt 12~ ở khối 3 chỉ còn lỗ hàn, các đế IC130x và đế transistor, LED đang trống, VR1301 là 10 kΩ. Một phần nhãn bị chốt che, chưa đối chiếu lại trên kit thật. Khi mạch đã nối đúng hoặc đang cầm que, bo khoanh tròn chỗ đặt que đỏ, que đen, mũi và mass CH1, CH2. Vị trí lấy từ `meas` và `scope` của từng mạch qua hàm `targets()` trong lab.js, phần vẽ là `ringed()` và `circle()` trong scene.js.

## Viết công thức

Viết công thức ký hiệu trước, rồi thay số và kết quả kèm đơn vị. Tính bằng giá trị chưa làm tròn. Dùng hàm fmt hoặc fmtU của đúng trang. Ví dụ cho các bài dùng mlEquation

```js
eq('Dòng qua tải', 'I<sub>L</sub>', frac('V<sub>o</sub>', 'R<sub>L</sub>'),
   frac('6 V', '2 kΩ'), '3 mA')
```

Khi thay số, thế từng giá trị vào đúng chỗ của ký hiệu, không thế một tích hay tổng đã nhân, cộng sẵn. Ví dụ 2fRC/(1 + 2fRC) phải viết 2 × 50 × 620 × 47 × 10⁻⁶ ở cả tử và mẫu, không viết 2,914/(1 + 2,914). Điện dung dùng `mlFarad(C)`, chu kỳ tính bằng giây dùng `mlSecond(T)` để ra dạng 47 × 10⁻⁶. Một đại lượng có ký hiệu riêng và đã có dòng tính ngay phía trên, hoặc là số đo trong phiếu, thì được thế bằng giá trị của nó.

Số đo và số tính ra từ số đo phải bọc bằng `mlDo(...)`, cả ở ký hiệu lẫn ở số thế vào, để hiện màu cam và có nhãn “● số đo” cạnh tên công thức. Số lý thuyết, thông số linh kiện để màu thường, kết quả màu xanh lá. Giá trị mẫu dùng tạm khi chưa có số đo thì không bọc.

Bài 1 dùng `eq(nhãn, chain(...))`. site/basics.js nhận mỗi dòng riêng. Các hàm đi qua mlMathSymbols trong lab-tools.js để tạo MathML. Dùng frac cho phân số, thẻ sub và sup cho chỉ số, √2 cho căn số. RC là tích R nhân C, còn điện trở collector phải ghi `R<sub>C</sub>`. Chỉ đưa mẫu do dự án soạn và số đã kiểm tra vào bộ dựng. Không truyền ghi chú HTML của người dùng. Khi cần biểu thức mới như căn chứa tổng, bổ sung cấu trúc MathML và phép thử riêng.

Cambria Math được dùng nếu máy có sẵn. Thiết bị khác tải STIX Two Math kèm giấy phép trong site/. Kiểm tra cả hai, nhất là dấu căn, chỉ số, chữ số, đơn vị, phân số lồng và khi in. Tránh tách giữa số và đơn vị khi xuống dòng.

## Kiểm tra và đưa lên web

```powershell
py -X utf8 deploy/test_sync.py
py -X utf8 deploy/check.py
py -X utf8 deploy/browser_check.py 320
py -X utf8 deploy/browser_check.py 1280
```

Hai lệnh cuối dùng Playwright Python và Chromium, bỏ qua phát MP4. Cần Python, Node và trình duyệt như README. Thử thêm WebKit ở 375 hoặc 390 px với font dự phòng. Các điểm thử hữu ích gồm BAI-1.html#lt/kit, BAI-3.html#so/1, BAI-11.html#so/0, BAI-IC.html#so/4 và ON-THI.html#so/0. Mở chi tiết, thay số, xem trước khi in và kiểm tra không tràn ngang. Giả lập không thay thế thử trên thiết bị thật.

Đổi tham số ?v= của JS/CSS vừa sửa ở mọi HTML sử dụng chúng. Xem lại diff, chỉ thêm tệp liên quan rồi đẩy lên main khi có yêu cầu phát hành. GitHub Actions chạy kiểm tra tĩnh và kiểm thử đồng bộ, không chạy bộ trình duyệt. Khi đạt, workflow tạo manifest trên published. Cron iNET kiểm tra mỗi 5 phút cho riêng MạchLab. So sánh [phiên bản đang chạy](https://machlab.phamthanhtuan.cv/machlab-version.txt) với `git rev-parse HEAD` và xác minh tệp đã thay. Không sửa trực tiếp published. Xem README để chẩn đoán hoặc hoàn tác bằng git revert.

Cuối phiên ghi rõ thay đổi, đường dẫn thử, kết quả, giới hạn còn lại và mã commit trong phần bàn giao cho chủ dự án.
