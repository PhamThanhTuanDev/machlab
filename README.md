# MạchLab

Người mới tham gia dự án, Claude và Antigravity có thể bắt đầu từ [tài liệu bàn giao](BAN-GIAO.md).

Website thực hành điện tử cơ bản, gồm các bài học, mô phỏng, báo cáo và ôn thi. Địa chỉ [machlab.phamthanhtuan.cv](https://machlab.phamthanhtuan.cv/).

## Sửa bài và phát hành

Sửa trực tiếp các tệp trong `public/`. Chạy từ thư mục gốc của kho với Python 3.9+ và Node.js 22+.

```sh
python -m http.server 8080 --directory public
```

Mở http://localhost:8080/ để thử. Trong cửa sổ lệnh khác, chạy

```sh
python deploy/test_sync.py
python deploy/check.py
git add -- public
git diff --cached --stat
git commit -m "Cập nhật bài thực hành"
git push origin main
```

Mỗi lần đẩy lên main, [GitHub Actions](https://github.com/PhamThanhTuanDev/machlab/actions) kiểm tra tệp tĩnh, liên kết HTML cục bộ và cú pháp JavaScript. Khi đạt, workflow cập nhật nhánh tự động `published` với mã commit và SHA-256 từng tệp. Không sửa tay nhánh này. Bản lỗi sẽ không thay thế danh sách đã duyệt.

## Cài một lần trên iNET

Cần Python 3.6+ trên Linux, quyền chạy cron và kết nối HTTPS ra raw.githubusercontent.com. Trang đang chạy cần có index.html và site/hub.js tại thư mục riêng public_html/machlab.phamthanhtuan.cv. Tải riêng deploy/machlab_sync.py vào Home của cPanel, bên ngoài public_html. Trong Cron Jobs, đặt lịch mỗi 5 phút và dùng lệnh

```sh
/usr/bin/python3 "$HOME/machlab_sync.py" >> "$HOME/machlab-sync.log" 2>&1
```

Mã trên hosting chỉ tải tệp tĩnh thay đổi từ đúng commit. Sau khi kiểm tra toàn bộ SHA-256, nó thay từng tệp, trang chủ cuối cùng, rồi ghi [mã phiên bản đang chạy](https://machlab.phamthanhtuan.cv/machlab-version.txt). So sánh với `git rev-parse HEAD`. Nếu khác sau hai chu kỳ, kiểm tra Actions, đường dẫn Python và machlab-sync.log trong Home.

Các tệp bị xóa khỏi Git vẫn còn trên hosting cho đến khi quản trị viên dọn thủ công. Bản cũ gần nhất của từng tệp bị thay nằm trong ~/.machlab-sync/previous. Nếu cần quay lại, dùng git revert trên main rồi push. Script trên hosting không tự cập nhật chính nó. Không đưa khóa, tài khoản, dữ liệu riêng hoặc báo cáo đã điền vào kho công khai.

## Kiểm tra giao diện trước khi phát hành

Bộ kiểm tra trình duyệt chạy trên máy phát triển, độc lập với workflow xuất bản. Cần Python, Playwright cho Python và Chromium của Playwright. Chạy từng lệnh riêng từ thư mục gốc.

```sh
python deploy/browser_check.py 320
python deploy/browser_check.py 1280
```

Script mở máy chủ tạm thời trên 127.0.0.1 và dùng một phiên Chromium mới. Các bước kiểm tra gồm điều hướng, kích thước trang, ảnh lỗi, lỗi JavaScript, thay số và lưu phiếu. Script bỏ qua tải MP4. Để kiểm tra phụ đề và âm thanh, cần phát thử video riêng.

Khi sửa JS hoặc CSS có tham số `?v=` trong HTML, cập nhật giá trị đó trên các trang sử dụng tệp để trình duyệt lấy bản mới.

## Font công thức

MạchLab ưu tiên Cambria Math do thiết bị cung cấp. Trang dùng STIX Two Math khi không tìm thấy font cục bộ. Quy tắc áp dụng cho cả màn hình và khi in báo cáo từ web. Không chép tệp font Windows vào kho. Xem [quy định về font của Microsoft](https://learn.microsoft.com/en-us/typography/fonts/font-faq).

- [STIX Two Math 2.0.2, WOFF2 nguyên bản](https://github.com/stipub/stixfonts/blob/bea1dc9a3cc2d8b57e412dfd0f448a84382dfe46/archive/STIXv2.0.2/WOFF2/STIX2Math.woff2) được lưu tại public/site/stix-math.woff2.
- [Giấy phép SIL Open Font License 1.1](public/site/stix-license.txt) đi kèm tệp font.
