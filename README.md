# Unova Tactical Dex — Pokémon White 2 Companion

Công cụ web/desktop app gọn nhẹ, tiếng Việt, thiết kế riêng cho **Pokémon White 2 (Gen 5)** theo phong cách **Dark Mode OLED Tactical HUD + Swiss Light Mode** — chạy offline trực tiếp không cần cài Node.js hay server.

## Tính năng nổi bật
* **⚔️ Soi Trận & Gym (Battle Helper):**
  * Đầy đủ **8 Gym Leader**, **Colress**, **Ghetsis**, **4 Tứ Đại Thiên Vương** và **Champion Iris** (Normal Mode) với chính xác Level, Ability, Held Item, Moveset và mẹo qua ải.
  * Bảng điểm yếu **chuẩn 17 hệ Gen 5** (chưa có hệ Tiên; hệ Thép vẫn kháng Ma & Bóng tối `½x`), tự động tính Ability miễn nhiễm (*Levitate, Water Absorb, Motor Drive, Flash Fire...*) và cảnh báo *Sturdy / Guts / Mold Breaker*.
  * **Tự chấm điểm & gợi ý tung quân** từ chính đội hình 6 con của bạn.
  * Tra nhanh mọi Pokémon `#1–#649` (dữ liệu White 2 tích hợp sẵn + tự động tra PokéAPI online).
* **🎮 Đọc trực tiếp file save `.sav` (DSi / DeSmuME / melonDS):**
  * Kéo thả trực tiếp file `.sav` (512 KB) vào cửa sổ app hoặc bấm nút **Đọc .sav** (chỉ đọc, không chỉnh sửa file save).
  * Tự giải mã đội hình 6 con, Level, Ability, Nature, IVs, bộ chiêu thức, **thanh tiến độ Friendship** (báo mốc 220 tiến hóa cho Riolu/Zubat/Eevee/Swadloon) và số Huy hiệu Unova.
* **🎒 Team Của Tôi & Phân Tích Hệ:**
  * Ma trận phòng thủ 17 hệ Gen 5 (cảnh báo lỗ hổng hệ), độ phủ tấn công (`X/17`), cảnh báo vượt Level Cap, ghi chú mốc tiến hóa & build gợi ý.
* **🗺️ Tìm Pokémon theo tiến độ White 2:**
  * Lọc Pokémon đáng bắt theo tiến độ Gym và theo Hệ (chuẩn hàng độc quyền White 2: *Elekid, Petilil, Solosis, Braviary Thứ 2, Pinsir, Numel...*), kèm tích đánh dấu Đã bắt.
* **📚 Tra Cứu Gen 5:**
  * Máy tính Song Hệ + Bảng 17×17 chuẩn Gen 5, vị trí vật phẩm quan trọng (*Exp. Share, Lucky Egg, Amulet Coin, Eviolite, Soothe Bell*), Đá tiến hóa, và 4 **Move Tutor đổi Shard**.
* **📱 Chế độ Cột hẹp & Phím tắt:**
  * Chế độ thu gọn đặt cạnh cửa sổ giả lập; phím tắt `1–4` chuyển tab, `/` tìm nhanh, `Esc` đóng menu.

## Cách chạy
1. Clone hoặc tải repo về máy.
2. Mở trực tiếp file `index.html` bằng Chrome / Edge / Firefox — hoặc chạy dạng Desktop App độc lập với Edge/Chrome:
   ```powershell
   msedge.exe --app="file:///DUONG_DAN_TOI/index.html" --window-size=1200,820
   ```

## Cấu trúc dự án
```text
pokemon-white2-companion/
├── index.html
├── assets/               # App icons (PNG & ICO)
├── css/styles.css        # 3-layer semantic tokens (Dark OLED & Swiss Light)
├── design-system/        # UI/UX Pro Max MASTER.md
└── js/
    ├── icons.js          # Unified inline SVG icon system
    ├── data-types.js     # Gen 5 17-type chart & matchup scorer
    ├── data-pokemon.js   # White 2 Pokédex + PokéAPI Gen 5 loader
    ├── data-bosses.js    # 15 White 2 Normal Mode Bosses
    ├── data-world.js     # Route encounters, items, stones & shard tutors
    ├── sav-parser.js     # Pure JS Gen 5 .sav read-only decoder
    ├── state.js          # LocalStorage & JSON backup manager
    └── app.js            # Interactive UI controller
```
