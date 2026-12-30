# Unova Tactical Dex — Pokémon White 2 Companion (v3.1)

Công cụ web / desktop app gọn nhẹ, tiếng Việt, thiết kế riêng cho **Pokémon White 2 (Gen 5)** theo phong cách **Dark Mode OLED Tactical HUD + Swiss Light Mode** — chạy offline trực tiếp không cần Node.js hay server.

* **Live Web App (GitHub Pages):** https://dreamfog20.github.io/pokemon-white2-companion/

## Tính năng nổi bật (v3.1)
* **⚔️ Soi Trận, Kế Hoạch Cả Trận & Challenge Mode:**
  * Đầy đủ **25 trận Boss**: **8 Gym Leader**, **Rival Hugh** (Undella & Victory Road — tự đổi đội hình theo Starter Snivy / Tepig / Oshawott), **Zinzolin**, **Shadow Triad**, **Colress**, **White Kyurem**, **Ghetsis**, **4 Tứ Đại Thiên Vương**, **Champion Iris**, và trọn bộ **Post-game (Alder, Colress Rematch, N, Cynthia, Benga White Treehollow)** — kèm công tắc **Normal Mode / Challenge Mode**.
  * **Ma trận Kế Hoạch Cả Trận (Team bạn × Team Boss):** Xem toàn bộ matchup 1 màn hình, tự động phân công tối ưu *"ai đánh con nào"* và tự quét **PC Box** để gợi ý rút quân dự bị!
  * **Bộ tính chiến thuật Gen 5 chuẩn xác:** 17 hệ (chưa có Tiên; Thép kháng Ma/Bóng tối `½x`), **STAB `1.5x` theo đúng 4 chiêu thật từ `.sav`**, **Air Balloon** (Klinklang), **Focus Sash** (Haxorus), **Mold Breaker / Turboblaze / Teravolt** xuyên Ability phòng thủ, **Solid Rock / Filter (`0.75x`)**, **Huge Power / Pure Power (`×2` Attack)**, **Scrappy**, **Tinted Lens**, phân tích **Vật lý vs Đặc biệt**, và **Speed Check** so sánh tốc độ thật từ `.sav` với tốc độ ước tính của Boss.
* **🎮 Bộ giải mã `.sav` Gen 5 & Đồng Bộ Không Dây Wi-Fi DSi (Không Cần Tháo Thẻ SD):**
  * **Đồng bộ trực tiếp từ Nintendo DSi qua Wi-Fi (chỉ đọc 100%):** Chạy **DSi FTP** (`dsiftp.dsi`, hỗ trợ WPA2) hoặc `ftpd.nds` trên DSi + mở `Start-DSi-Sync.bat` (PowerShell chuẩn Windows, không cần cài Node/Python) → duyệt thư mục thẻ SD DSi và tải file `.sav` 512 KB dưới 1 giây ngay trong giao diện app! Hỗ trợ tự cập nhật (`Auto-Poll`) & mở trực tiếp trên điện thoại cùng mạng Wi-Fi.
  * **Gửi đội hình sang Điện thoại không cần server (`#sync=`):** Nén toàn bộ Team (6 Pokémon, Level, 4 chiêu, Nature, Item, Friendship, IV/EV, Stage) thành 1 đường link ngắn mở ngay trên điện thoại.
  * Kéo thả file `.sav` / `.dsv` (512 KB) vào bất kỳ đâu trên trang hoặc bấm **Đọc .sav** (chỉ đọc, tự kiểm tra 2 slot save theo `saveCounter` và cảnh báo nếu nạp nhầm Black 1/White 1).
  * Nhận diện đủ **164 Ability Gen 1–5**, **toàn bộ 559 chiêu thức Gen 1–5** (+ hệ, phân loại Vật lý/Đặc biệt/Hỗ trợ, PP), **Hidden Power chuẩn IVs Gen 5**, **Held Item**, **IVs**, **EVs**, **chỉ số thực (Real Stats)**, trạng thái **Trứng (Egg)**, **thanh Friendship** (báo mốc tiến hóa 220), số Huy hiệu và toàn bộ **24 PC Boxes** (tính chính xác Level theo đủ 6 đường cong EXP của 649 loài Gen 1–5).
* **🎒 Team Của Tôi, Tiến Hóa 1 Chạm, Chỉnh Trực Tiếp 4 Chiêu & Cố Vấn Chiêu Đánh Gym:**
  * **Tiến hóa trực tiếp 1 chạm ngay trên thẻ Pokémon (không cần xóa đi thêm lại):** Tự hiện nút **`Tiến hóa →`** kèm điều kiện (tự bật sáng xanh *Đủ điều kiện* khi đạt Level/Friendship) và hỗ trợ cả tiến hóa nhiều nhánh (*Eevee*, *Gloom*, *Kirlia*...) hoặc bấm vào bất kỳ dạng nào trong **Chuỗi Tiến Hóa** để tiến hóa / hoàn tác ngay tại chỗ — giữ nguyên Level, 4 chiêu, Nature, vật phẩm, IVs/EVs và tự tính lại 6 chỉ số + Ability + STAB.
  * **Chỉnh đầy đủ thông tin từng Pokémon trong Team mà không cần file `.sav`:** Chỉnh trực tiếp **Level**, **Ability**, **Hình dạng**, **Nature (25 tính cách)**, **Held Item**, **Friendship (0–255)** và **4 ô Chiêu thức** (lọc sẵn theo đúng chiêu Lên cấp / TM / Move Tutor của Pokémon đó + nút 1 chạm **4 chiêu đề xuất**), tự động tính lại ngay 6 chỉ số thực, STAB, Độ phủ tấn công, Ma trận phòng thủ & Kế hoạch đánh Boss.
  * **Gợi ý chiêu nên học cho từng Pokémon trong Team đánh Gym/Boss:** Dùng bộ dữ liệu learnset chính thức bản **Black 2 / White 2** (toàn bộ 649 loài, 54 TM/HM, 27 Shard Move Tutor & chỉ số BP chuẩn Gen 5), so sánh trực tiếp với 4 chiêu thật trong `.sav`, chỉ số Vật lý/Đặc biệt và tiến độ Stage hiện tại để gợi ý đúng chiêu học được ngay + vị trí TM/Tutor + nút **+ Giả lập** tính lại ma trận tức thì.
  * Tự động nối **Team ↔ PC Box ↔ Khu vực bắt ↔ TM & Shard Move Tutor** để gợi ý cách lấp lỗ hổng hệ ngay theo Stage hiện tại.
  * Cập nhật trực tiếp 6 chỉ số `HP/Atk/Def/SpA/SpD/Spe` ngay khi đổi Level trên thẻ Pokémon.
  * Hỗ trợ **chế độ Nuzlocke** (gom khu vực trùng tên & khóa 1 lượt bắt/khu ở tab Routes + đánh dấu **Ngất / RIP** trên thẻ Pokémon).
* **📚 Tra Cứu Gen 5 Đầy Đủ:**
  * **Bảng Hệ 17×17** với tên cột gọn rõ & **highlight dóng hàng/cột (crosshair)** hỗ trợ cả rê chuột lẫn chạm để ghim trên màn hình cảm ứng + Máy tính Song Hệ.
  * **Từ điển đầy đủ 559 Chiêu Thức Gen 1–5 (chuẩn Pokémon White 2):** Tra nhanh theo tên, hệ, Vật lý/Đặc biệt/Hỗ trợ hoặc hiệu ứng — hiển thị **Sức mạnh (BP)**, **Chính xác (%)**, **PP Gen 5**, **Độ ưu tiên**, **Tác dụng tiếng Việt**, **Đánh 2x lên hệ nào** và nguồn **TM/Tutor**; đồng thời bấm vào bất kỳ chip/tên chiêu nào trên thẻ Team, Boss hay bảng Learnset để xem popup chi tiết tức thì!
  * **Từ điển đầy đủ 164 Ability Gen 1–5** chuẩn cơ chế White 2 (hiển thị tác dụng trực tiếp trên thẻ Boss, Team, PC Box và mục Tra cứu có tìm kiếm tiếng Anh/Việt).
  * **Pokédex offline 649 loài Gen 1–5 + 24 hình dạng đặc biệt + Biểu đồ Tiến hóa & Bảng Chiêu Thức (White 2):** Tìm nhanh chịu lỗi gõ nhầm (`foon`/`foogus` → `Foongus`), xem sơ đồ chuỗi tiến hóa kèm điều kiện chuẩn White 2, xem toàn bộ **chiêu Lên cấp · 101 TM/HM · Move Tutor** có tự động **đề xuất bộ 4 chiêu mạnh nhất** theo Vật lý/Đặc biệt & STAB, và đổi hình dạng trực tiếp (Rotom 6 dạng, Kyurem 3 dạng, Darmanitan-Zen, Meloetta-Pirouette, Shaymin-Sky, Wormadam 3 dạng, Castform 4 dạng...) tự động tính lại hệ & điểm yếu!
  * **TM / HM Cốt Lõi (29 TM/HM)**, **Đá Tiến Hóa & Vật Phẩm**, và **4 Move Tutor đổi Shard**.
* **⚡ UX Tối Ưu & Chuẩn PWA Cài Đặt Offline:** Bảng chào mừng chọn Starter nhanh cho người dùng mới, nút hướng dẫn & phím tắt (`?`), đọc thông minh cả 2 slot save (tự cảnh báo nếu nạp nhầm Black 1/White 1), đổi thứ tự Slot `#1–#6` & **Đổi chỗ (Swap)** trực tiếp giữa Team và PC Box không mất Pokémon, tự động cuộn bảng chi tiết trên Mobile/Cột hẹp, và hỗ trợ **PWA (`manifest.json` + `sw.js`)** cài như app thật và cache sprite chạy offline!

## Cách chạy
1. Mở trực tiếp tại https://dreamfog20.github.io/pokemon-white2-companion/ hoặc mở file `index.html` trên máy.
2. Chạy thành cửa sổ Desktop App riêng trên Windows:
   ```powershell
   msedge.exe --app="file:///DUONG_DAN_TOI/index.html" --window-size=1200,820 --no-first-run
   ```
