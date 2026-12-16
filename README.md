# Unova Tactical Dex — Pokémon White 2 Companion (v2.0)

Công cụ web / desktop app gọn nhẹ, tiếng Việt, thiết kế riêng cho **Pokémon White 2 (Gen 5)** theo phong cách **Dark Mode OLED Tactical HUD + Swiss Light Mode** — chạy offline trực tiếp không cần Node.js hay server.

* **Live Web App (GitHub Pages):** https://dreamfog20.github.io/pokemon-white2-companion/

## Tính năng nổi bật (v2.0)
* **⚔️ Soi Trận, Kế Hoạch Cả Trận & Challenge Mode:**
  * Đầy đủ **22 trận Boss**: **8 Gym Leader**, **Rival Hugh** (Undella & Victory Road), **Zinzolin**, **Shadow Triad**, **Colress**, **White Kyurem**, **Ghetsis**, **4 Tứ Đại Thiên Vương**, **Champion Iris**, và **Post-game (Alder, N, Cynthia)** — kèm công tắc **Normal Mode / Challenge Mode**.
  * **Ma trận Kế Hoạch Cả Trận (Team bạn × Team Boss):** Xem toàn bộ matchup 1 màn hình, tự động phân công tối ưu *"ai đánh con nào"* và tự quét **PC Box** để gợi ý rút quân dự bị!
  * **Bộ tính chiến thuật Gen 5 chuẩn xác:** 17 hệ (chưa có Tiên; Thép kháng Ma/Bóng tối `½x`), **STAB `1.5x`**, **Air Balloon** (Klinklang), **Focus Sash** (Haxorus), **Mold Breaker / Turboblaze / Teravolt** xuyên Ability phòng thủ, **Solid Rock / Filter (`0.75x`)**, phân tích **Vật lý vs Đặc biệt**, và **Speed Check** so sánh tốc độ thật từ `.sav` với tốc độ ước tính của Boss.
* **🎮 Bộ giải mã `.sav` Gen 5 toàn diện (DSi / DeSmuME / melonDS):**
  * Kéo thả file `.sav` (512 KB) vào bất kỳ đâu trên trang hoặc bấm **Đọc .sav** (chỉ đọc).
  * Nhận diện đủ **164 Ability Gen 1–5**, **280+ chiêu thức (+ hệ, phân loại Vật lý/Đặc biệt/Hỗ trợ, PP)**, **Held Item**, **IVs**, **EVs**, **chỉ số thực (Real Stats)**, trạng thái **Trứng (Egg)**, **thanh Friendship** (báo mốc tiến hóa 220), số Huy hiệu và toàn bộ **24 PC Boxes**.
* **🎒 Team Của Tôi, Cố Vấn Lấp Lỗ Hổng & Nuzlocke:**
  * Tự động nối **Team ↔ PC Box ↔ Khu vực bắt ↔ TM & Shard Move Tutor** để gợi ý cách lấp lỗ hổng hệ ngay theo Stage hiện tại.
  * Hỗ trợ **chế độ Nuzlocke** (khóa 1 lượt bắt/khu vực ở tab Routes + đánh dấu **Ngất / RIP** trên thẻ Pokémon).
* **📚 Tra Cứu Gen 5 Đầy Đủ:**
  * **Bảng Hệ 17×17** với tên cột gọn rõ & **highlight dóng hàng/cột (crosshair)** khi rê chuột + Máy tính Song Hệ.
  * **TM / HM Cốt Lõi (29 TM/HM)**, **Đá Tiến Hóa & Vật Phẩm**, và **4 Move Tutor đổi Shard**.
* **⚡ UX Tối Ưu:** Cập nhật DOM cục bộ (không chớp ảnh sprite, giữ nguyên vị trí cuộn), xác nhận 2 bước ngay trên nút, điều hướng bàn phím `↑ / ↓ / Enter / Esc` cho Autocomplete, phím tắt `1–4`, `/` tìm nhanh, và chế độ **Cột hẹp** đặt cạnh giả lập.

## Cách chạy
1. Mở trực tiếp tại https://dreamfog20.github.io/pokemon-white2-companion/ hoặc mở file `index.html` trên máy.
2. Chạy thành cửa sổ Desktop App riêng trên Windows:
   ```powershell
   msedge.exe --app="file:///DUONG_DAN_TOI/index.html" --window-size=1200,820 --no-first-run
   ```
