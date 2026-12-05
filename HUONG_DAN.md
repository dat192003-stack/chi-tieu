# Hướng dẫn: đưa app chi tiêu lên mạng miễn phí và cài lên Android

Toàn bộ dùng dịch vụ miễn phí: Google Sheets, Google Apps Script, GitHub Pages. Không có máy chủ hay cơ sở dữ liệu phải trả tiền.

Cấu trúc thư mục:

```
pwa-chi-tieu/
├── index.html      giao diện app
├── manifest.json   thông tin cài app
├── sw.js           chạy được khi mất mạng
├── icon-192.png
├── icon-512.png
├── Code.gs         backend (dán vào Apps Script)
└── HUONG_DAN.md    file này
```

---

## Bước 1: Tạo Google Sheets

1. Mở [sheets.new](https://sheets.new) và đặt tên, ví dụ **Chi tiêu 2026**.
2. Muốn đưa dữ liệu cũ vào: **Tệp → Nhập → Tải lên** và chọn 3 file Excel. Chọn "Thay thế bảng tính hiện tại" hoặc "Chèn sheet mới". Không bắt buộc, app sẽ tự tạo sheet mới.
3. Không cần tạo sheet thủ công: lần ghi đầu tiên, app tự tạo **Nhật ký** và **Cấu hình**.

---

## Bước 2: Dựng backend bằng Apps Script

1. Trong Google Sheets: **Tiện ích mở rộng → Apps Script**.
2. Xoá nội dung có sẵn, dán toàn bộ file `Code.gs`.
3. Sửa dòng `TOKEN` thành một chuỗi ngẫu nhiên dài (ít nhất 40 ký tự), ví dụ tạo bằng trình quản lý mật khẩu. **Ghi lại chuỗi này**, bạn sẽ nhập vào app.
4. Nhấn **Lưu** (biểu tượng đĩa mềm).
5. Nhấn **Triển khai → Triển khai mới**:
   - Loại: **Ứng dụng web**
   - Thực thi dưới tên: **Tôi**
   - Ai có quyền truy cập: **Bất kỳ ai**
6. Nhấn **Triển khai**, cấp quyền khi Google hỏi (chọn tài khoản của bạn, nếu có cảnh báo "chưa xác minh" thì chọn Nâng cao → Tiếp tục).
7. Sao chép **URL Ứng dụng web** (kết thúc bằng `/exec`).

Khi sửa `Code.gs` sau này: **Triển khai → Quản lý triển khai → Bút chì → Phiên bản mới → Triển khai**. URL không đổi.

> Bảo mật: URL và TOKEN là chìa khoá vào sổ của bạn. Không gửi cho người khác, không đưa vào ảnh chụp màn hình.

---

## Bước 3: Đưa app lên GitHub Pages

**Cách A: không cần cài gì, làm trên trình duyệt**

1. Đăng nhập [github.com](https://github.com), nhấn **New repository**, đặt tên `chi-tieu`, chọn **Public**, nhấn **Create repository**.
2. Nhấn **uploading an existing file**, kéo cả 7 file trong thư mục `pwa-chi-tieu` vào, rồi **Commit changes**.
3. Vào **Settings → Pages**. Ở mục **Build and deployment**, chọn **Source: Deploy from a branch**, nhánh **main**, thư mục **/ (root)**, nhấn **Save**.
4. Sau 1–2 phút, địa chỉ có dạng `https://<tên-github-của-bạn>.github.io/chi-tieu/`.

**Cách B: dùng Git trong PowerShell**

Cài Git nếu chưa có (`winget install Git.Git`). Sau đó chạy lần lượt từng lệnh, thay `<tên-github-của-bạn>`:

```powershell
cd "C:\đường\dẫn\tới\pwa-chi-tieu"
git init -b main
git add .
git commit -m "Ứng dụng chi tiêu"
git remote add origin https://github.com/<tên-github-của-bạn>/chi-tieu.git
git push -u origin main
```

Rồi bật GitHub Pages như ở cách A, bước 3.

---

## Bước 4: Kết nối app với Google Sheets

1. Mở địa chỉ GitHub Pages trên **Chrome Android** (hoặc trình duyệt máy tính).
2. Lần đầu, app hiện ô **Kết nối Google Sheets**: dán URL `/exec` và TOKEN, nhấn **Lưu và kết nối**.
3. Thử ghi một khoản, ví dụ 100 CZK. Mở sheet **Nhật ký** để kiểm tra có dòng mới.

---

## Bước 5: Cài lên màn hình chính Android

1. Trong Chrome, nhấn dấu **⋮** (góc trên bên phải).
2. Chọn **Cài đặt ứng dụng** hoặc **Thêm vào màn hình chính**.
3. Đặt tên và nhấn **Thêm**. Biểu tượng **CT** xuất hiện trên màn hình chính, mở ra sẽ không có thanh địa chỉ, giống app native.

---

## Cách app hoạt động

| Tính năng | Cách làm |
|---|---|
| Nhập nhanh | Chọn loại (Chi/Thu/Đầu tư/Cho vay), nhập số, chọn CZK hoặc VND. App tự quy đổi theo tỷ giá đang lưu trong sheet **Cấu hình** (ô B1). |
| Ngoại tuyến | Nếu mất mạng, khoản chi được lưu trên máy và tự gửi khi có mạng lại. |
| Tiến độ quỹ Fmarket | Fmarket không có API công khai miễn phí, nên bạn nhập giá trị quỹ (VND) vào ô **Cập nhật** một lần mỗi tháng. |
| Thanh tiến trình | Giá trị quỹ chia cho mục tiêu 10,1 tỷ VND (giá trị hiện tại) trong `Code.gs` (`GOAL_VND`). |

Đổi tỷ giá: mở sheet **Cấu hình**, sửa ô **B1**. Đổi quỹ thủ công: sửa **B2** hoặc dùng ô cập nhật trong app.

---

## Xử lý sự cố

| Triệu chứng | Nguyên nhân thường gặp | Cách sửa |
|---|---|---|
| "unauthorized" | TOKEN trong app khác TOKEN trong Code.gs | Nhập lại đúng chuỗi, hoặc **Đổi kết nối** |
| Không gửi được, nhưng sheet có dòng mới | Phản hồi bị chặn bởi trình duyệt | Không sao; dữ liệu đã vào sheet. Nếu muốn, chuyển `fetch` sang `mode: 'no-cors'` (khi đó không đọc được phản hồi) |
| Số tóm tắt không đổi | Chưa triển khai phiên bản mới của Apps Script | Triển khai lại theo bước 2 |
| Không hiện nút "Cài đặt ứng dụng" | Trang không chạy HTTPS hoặc chưa tải đủ | Mở đúng địa chỉ `https://...github.io` và tải lại trang |
| Icon không hiện | Thiếu file PNG | Giữ `icon-192.png` và `icon-512.png` cạnh `index.html` |

---

## Lưu ý

- Chi phí: 0 đồng. Apps Script và GitHub Pages có hạn mức sử dụng rất lớn so với nhu cầu cá nhân.
- Dữ liệu nằm trong Google Sheets của bạn; không có bên thứ ba nào khác giữ bản sao.
- Sao lưu: thỉnh thoảng vào **Tệp → Tải xuống → Microsoft Excel** để giữ bản sao.
