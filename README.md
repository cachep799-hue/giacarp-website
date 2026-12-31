# GIACARP — Website quảng bá DJ (`giacarp.id.vn`)

Trang web tĩnh (HTML / CSS / JS thuần) sẵn sàng triển khai miễn phí lên **Cloudflare Pages**, **GitHub Pages**, **Vercel**, hoặc **Netlify**.

## Cấu trúc thư mục

- `index.html` — Cấu trúc trang, lịch diễn, hồ sơ EPK, technical rider và form đặt lịch
- `styles.css` — Giao diện chủ đề dark obsidian kết hợp điểm nhấn tungsten amber
- `script.js` — Trình nghe thử Web Audio API, bộ lọc lịch diễn, sao chép EPK và xử lý form booking
- `assets/` — Hình ảnh biên tập (`dj_hero.jpg`, `dj_press.jpg`, `dj_club.jpg`)

## Cách tùy chỉnh thông tin nhanh

1. Đổi email `booking@giacarp.id.vn` và số Zalo/điện thoại trong `index.html` và `script.js`.
2. Cập nhật link mạng xã hội (SoundCloud, Instagram, Mixcloud, YouTube) trong `index.html`.
3. Cập nhật lịch diễn thực tế tại phần `<section id="shows">` trong `index.html`.
4. Thay bản mix demo trong `script.js` bằng link MP3 thật hoặc nhúng iframe SoundCloud/Mixcloud.

## Gợi ý trỏ DNS tại Tenten.vn

Tên miền `giacarp.id.vn` hiện đang dùng nameserver:
- `ns-b1.tenten.vn`
- `ns-b2.tenten.vn`
- `ns-b3.tenten.vn`

### Phương án A — GitHub Pages
Tạo bản ghi tại trang quản lý DNS Tenten:
- 4 bản ghi `A` cho `@`:
  - `185.199.108.153`
  - `185.199.109.153`
  - `185.199.110.153`
  - `185.199.111.153`
- 1 bản ghi `CNAME` cho `www` trỏ về `<tên-user-github>.github.io`

### Phương án B — Vercel
- Bản ghi `A` cho `@` -> `76.76.21.21` (hoặc IP cụ thể hiển thị trong Dashboard Vercel)
- Bản ghi `CNAME` cho `www` -> `cname.vercel-dns.com`

### Phương án C — Cloudflare Pages (Khuyến nghị: tốc độ nhanh tại VN + SSL miễn phí)
Đổi nameserver tại Tenten sang 2 nameserver do Cloudflare cấp, sau đó kết nối `giacarp.id.vn` trong mục Custom Domains của Cloudflare Pages.
