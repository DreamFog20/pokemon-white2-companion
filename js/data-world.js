// ============================================================================
// Pokémon White 2 — Route Encounters by Gym Stage, Key Items, Stones & Tutors
// Strictly accurate for WHITE 2 (Elekid, Solosis, Petilil, Braviary, Pinsir, Numel)
// ============================================================================

window.W2_ENCOUNTERS = [
  // STAGE 1: Before Gym 1 (Cheren)
  { stage: 1, area: 'Aspertia City', pokemonId: 495, name: 'Snivy', types: ['grass'], rate: 'Starter', level: '5', note: 'Starter hệ Cỏ tốc độ cao (Coil + Leaf Blade).' },
  { stage: 1, area: 'Aspertia City', pokemonId: 498, name: 'Tepig', types: ['fire'], rate: 'Starter', level: '5', note: 'Starter hệ Lửa/Đấu sĩ — giải quyết sớm bài toán hệ Lửa.' },
  { stage: 1, area: 'Aspertia City', pokemonId: 501, name: 'Oshawott', types: ['water'], rate: 'Starter', level: '5', note: 'Starter hệ Nước toàn diện (Surf + Ice Beam + Megahorn).' },
  { stage: 1, area: 'Route 19 & 20', pokemonId: 504, name: 'Patrat', types: ['normal'], rate: '50%', level: '2–4', note: 'Dùng sớm làm HM slave / Super Fang bắt Pokémon.' },
  { stage: 1, area: 'Route 19 & 20', pokemonId: 509, name: 'Purrloin', types: ['dark'], rate: '50%', level: '2–4', note: 'Tốc độ khá, có Fake Out sớm.' },
  { stage: 1, area: 'Route 20', pokemonId: 540, name: 'Sewaddle', types: ['bug','grass'], rate: '25%', level: '2–4', note: 'Tiến hóa Leavanny rất mạnh (Leaf Blade + X-Scissor).' },
  { stage: 1, area: 'Route 20', pokemonId: 519, name: 'Pidove', types: ['normal','flying'], rate: '20%', level: '2–4', note: 'Hệ Bay sớm, hữu ích cho Gym 3 Burgh & bay map (Fly).' },
  { stage: 1, area: 'Route 20 (Cỏ đậm)', pokemonId: 543, name: 'Venipede', types: ['bug','poison'], rate: '15%', level: '3–4', note: 'Tiến hóa Scolipede tốc độ cao, học Megahorn.' },
  { stage: 1, area: 'Floccesy Ranch', pokemonId: 447, name: 'Riolu', types: ['fighting'], rate: '5%', level: '5–7', note: 'SIÊU NGON! Hiếm 5% — luyện Friendship ban ngày thành Lucario sớm!' },
  { stage: 1, area: 'Floccesy Ranch', pokemonId: 179, name: 'Mareep', types: ['electric'], rate: '20%', level: '5–7', note: 'Tiến hóa Ampharos — hệ Điện quốc dân rất trâu & mạnh.' },
  { stage: 1, area: 'Floccesy Ranch', pokemonId: 298, name: 'Azurill', types: ['normal'], rate: '20%', level: '5–7', note: 'Chọn Ability HUGE POWER! Tiến hóa Azumarill (Nước) đánh cực rát!' },
  { stage: 1, area: 'Floccesy Ranch', pokemonId: 506, name: 'Lillipup', types: ['normal'], rate: '20%', level: '5–7', note: 'Pickup → Intimidate khi lên Herdier/Stoutland. Rất khỏe đầu game!' },
  { stage: 1, area: 'Floccesy Ranch', pokemonId: 54,  name: 'Psyduck', types: ['water'], rate: '20%', level: '5–7', note: 'Lựa chọn hệ Nước sớm nếu không chọn Oshawott.' },

  // STAGE 2: Before Gym 2 (Roxie)
  { stage: 2, area: 'Virbank Complex (Bên trong)', pokemonId: 58,  name: 'Growlithe', types: ['fire'], rate: '20%', level: '11–13', note: 'LỬA SỚM DUY NHẤT ở White 2! Ưu tiên Ability Intimidate. (Bản W2 không có Magby!)' },
  { stage: 2, area: 'Virbank Complex (Bên trong)', pokemonId: 239, name: 'Elekid', types: ['electric'], rate: '25%', level: '10–12', note: 'Độc quyền White 2 (thay cho Magby của Black 2). Lên Electabuzz rất nhanh!' },
  { stage: 2, area: 'Virbank Complex (Bên trong)', pokemonId: 81,  name: 'Magnemite', types: ['electric','steel'], rate: '25%', level: '10–12', note: 'CỰC KHỎE! Khắc cứng Gym 2 Roxie (miễn nhiễm Độc) và lên Magnezone cực mạnh!' },
  { stage: 2, area: 'Virbank Complex (Bên trong)', pokemonId: 109, name: 'Koffing', types: ['poison'], rate: '15%', level: '10–12', note: 'Levitate giúp miễn nhiễm hệ Đất, thủ vật lý rất dày.' },

  // STAGE 3: Before Gym 3 (Burgh)
  { stage: 3, area: 'Castelia Sewers', pokemonId: 41,  name: 'Zubat', types: ['poison','flying'], rate: '40%', level: '14–16', note: 'Kháng 4x hệ Bug & Grass của Burgh! Tiến hóa Crobat tốc độ 130 siêu ngon.' },
  { stage: 3, area: 'Relic Passage (Cổng Castelia)', pokemonId: 529, name: 'Drilbur', types: ['ground'], rate: 'Dust Cloud', level: '17–19', note: 'Chạy qua lại đợi ĐÁM BỤI (Dust Cloud)! Tiến hóa Excadrill mạnh top 1 game!' },
  { stage: 3, area: 'Relic Passage (Cổng Castelia)', pokemonId: 524, name: 'Roggenrola', types: ['rock'], rate: '20%', level: '16–18', note: 'Sturdy + đánh hệ Đá khắc Burgh & Elesa Emolga.' },
  { stage: 3, area: 'Castelia Park (qua cống ngầm)', pokemonId: 133, name: 'Eevee', types: ['normal'], rate: '5%', level: '18–19', note: 'Đi xuyên Castelia Sewers lên cầu thang ra bãi cỏ ẩn! Tiến hóa Espeon/Vaporeon/Jolteon.' },
  { stage: 3, area: 'Castelia Park (qua cống ngầm)', pokemonId: 548, name: 'Petilil', types: ['grass'], rate: '20%', level: '16–18', note: 'Độc quyền White 2! Chọn Own Tempo → dùng Sun Stone thành Lilligant cực khủng!' },

  // STAGE 4: Before Gym 4 (Elesa)
  { stage: 4, area: 'Route 4 & Desert Resort', pokemonId: 554, name: 'Darumaka', types: ['fire'], rate: '35%', level: '14–21', note: 'Tiến hóa Darmanitan (Sheer Force, Attack 140) — hệ Lửa mạnh nhất cốt truyện!' },
  { stage: 4, area: 'Route 4 & Desert Resort', pokemonId: 551, name: 'Sandile', types: ['ground','dark'], rate: '40%', level: '14–21', note: 'Moxie / Intimidate! Krookodile gánh cả nửa sau game & E4.' },
  { stage: 4, area: 'Route 4 (Tĩnh — THỨ 2!)', pokemonId: 628, name: 'Braviary', types: ['normal','flying'], rate: 'Static (Thứ 2)', level: '25', note: 'ĐỘC QUYỀN WHITE 2! Xuất hiện cố định giữa Route 4 vào Thứ 2 (Ability Defiant cực mạnh!).' },
  { stage: 4, area: 'Route 4 & Desert Resort', pokemonId: 559, name: 'Scraggy', types: ['dark','fighting'], rate: '15%', level: '15–21', note: 'Chọn Moxie! Scrafty khắc 3/4 Tứ Đại Thiên Vương.' },
  { stage: 4, area: 'Desert Resort', pokemonId: 328, name: 'Trapinch', types: ['ground'], rate: '15%', level: '20–21', note: 'Tiến hóa Flygon (Đất/Rồng + Levitate).' },
  { stage: 4, area: 'Desert Resort', pokemonId: 561, name: 'Sigilyph', types: ['psychic','flying'], rate: '10%', level: '20–21', note: 'Chọn Magic Guard! Chỉ số cao ngay từ Lv 20, gánh team siêu tốt.' },
  { stage: 4, area: 'Desert Resort', pokemonId: 557, name: 'Dwebble', types: ['bug','rock'], rate: '15%', level: '20–21', note: 'Học Shell Smash → Crustle càn quét rất vui.' },
  { stage: 4, area: 'Route 5 & Route 16', pokemonId: 577, name: 'Solosis', types: ['psychic'], rate: '20%', level: '21–24', note: 'ĐỘC QUYỀN WHITE 2! Chọn Magic Guard → Reuniclus siêu trâu!' },
  { stage: 4, area: 'Route 5 (Hidden Grotto)', pokemonId: 572, name: 'Minccino', types: ['normal'], rate: 'Grotto (100% lần đầu)', level: '20', note: 'Bắt ngay trong Hidden Grotto của Bianca — có Skill Link đánh 5 hit liên tục!' },
  { stage: 4, area: 'Lostlorn Forest', pokemonId: 315, name: 'Roselia', types: ['grass','poison'], rate: '25%', level: '21–24', note: 'Tiến hóa Roserade (Shiny Stone ở Route 6) — Sp.Atk 125.' },
  { stage: 4, area: 'Lostlorn Forest', pokemonId: 127, name: 'Pinsir', types: ['bug'], rate: '5%', level: '22', note: 'Độc quyền White 2! Mold Breaker Attack 125.' },

  // STAGE 5: Before Gym 5 (Clay)
  { stage: 5, area: 'Driftveil City (Tặng miễn phí)', pokemonId: 570, name: 'Zorua', types: ['dark'], rate: 'Gift (N\'s Zorua)', level: '25', note: 'Nói chuyện với Rood trong nhà cựu Plasma — nhận 1.5x EXP & 30 IV tất cả chỉ số!' },
  { stage: 5, area: 'Driftveil Drawbridge', pokemonId: 580, name: 'Ducklett', types: ['water','flying'], rate: 'Bóng chim bay', level: '22–25', note: 'Swanna vừa học Surf vừa học Fly cực tiện.' },
  { stage: 5, area: 'Route 6 (Weather Institute)', pokemonId: 586, name: 'Sawsbuck', types: ['normal','grass'], rate: 'Gift (Deerling)', level: '30', note: 'Nhận Deerling miễn phí (Hidden Ability Serene Grace) hoặc bắt cỏ Route 6.' },

  // STAGE 6: Before Gym 6 (Skyla)
  { stage: 6, area: 'Relic Castle (qua PWT → Relic Passage)', pokemonId: 637, name: 'Volcarona', types: ['bug','fire'], rate: 'Static', level: '35', note: 'SAU GYM 5 vào hầm PWT → Relic Passage gặp Volcarona tĩnh Lv 35 siêu mạnh!' },
  { stage: 6, area: 'Chargestone Cave', pokemonId: 595, name: 'Joltik', types: ['bug','electric'], rate: '39%', level: '24–27', note: 'Chọn Compound Eyes → Galvantula dùng Thunder chính xác 91%!' },
  { stage: 6, area: 'Chargestone Cave', pokemonId: 597, name: 'Ferroseed', types: ['grass','steel'], rate: '20%', level: '24–27', note: 'Tiến hóa Ferrothorn — tanker cứng bậc nhất Gen 5.' },
  { stage: 6, area: 'Chargestone Cave', pokemonId: 602, name: 'Tynamo', types: ['electric'], rate: '2–8%', level: '25–28', note: 'Tầng B2F có tỉ lệ cao hơn (8%). Lên Eelektross không có điểm yếu!' },
  { stage: 6, area: 'Mistralton Cave (cần Surf)', pokemonId: 610, name: 'Axew', types: ['dragon'], rate: '20%', level: '27–30', note: 'Lên Haxorus (Attack 147 + Dragon Dance)! Chọn Mold Breaker!' },
  { stage: 6, area: 'Mistralton Cave', pokemonId: 306, name: 'Aggron', types: ['steel','rock'], rate: '25% (Aron)', level: '29–31', note: 'Bắt Aron Lv 29–31 tiến hóa Aggron giáp 180.' },
  { stage: 6, area: 'Celestial Tower', pokemonId: 607, name: 'Litwick', types: ['ghost','fire'], rate: '50%', level: '30–33', note: 'Tiến hóa Chandelure (Sp.Atk 145)! Dùng Dusk Stone ở Strange House.' },

  // STAGE 7: Before Gym 7 (Drayden)
  { stage: 7, area: 'Reversal Mountain', pokemonId: 322, name: 'Numel', types: ['fire','ground'], rate: '20%', level: '32–36', note: 'Độc quyền White 2! Lên Camerupt (Solid Rock).' },
  { stage: 7, area: 'Reversal Mountain (Bên ngoài)', pokemonId: 227, name: 'Skarmory', types: ['steel','flying'], rate: '10%', level: '34–35', note: 'Giáp vật lý cực dày, trị hệ Rồng & Đất rất tốt.' },
  { stage: 7, area: 'Reversal Mountain', pokemonId: 452, name: 'Drapion', types: ['poison','dark'], rate: '20% (Skorupi)', level: '33–36', note: 'Bắt Skorupi tiến hóa Drapion — chỉ sợ duy nhất hệ Đất.' },
  { stage: 7, area: 'Undella Town / Bay (Surf)', pokemonId: 120, name: 'Staryu', types: ['water'], rate: '30% (Nước gợn)', level: '30–40', note: 'Dùng Water Stone → Starmie (Surf/Ice Beam/Thunderbolt/Psychic) siêu đa năng!' },
  { stage: 7, area: 'Undella Bay (Surf)', pokemonId: 593, name: 'Jellicent', types: ['water','ghost'], rate: '60% (Frillish)', level: '25–40', note: 'Water Absorb + Scald + Recover tank rất khó chịu.' },
  { stage: 7, area: 'Village Bridge (Nước gợn)', pokemonId: 131, name: 'Lapras', types: ['water','ice'], rate: '5%', level: '40–50', note: 'Nước/Băng cực trâu, khắc Drayden & Champion Iris!' },
  { stage: 7, area: 'Route 11 (Tĩnh)', pokemonId: 640, name: 'Virizion', types: ['grass','fighting'], rate: 'Static', level: '45', note: 'Huyền thoại Cỏ/Đấu sĩ — tốc độ cao, khắc Gym 8 Marlon.' },
  { stage: 7, area: 'Route 13 (Tĩnh)', pokemonId: 638, name: 'Cobalion', types: ['steel','fighting'], rate: 'Static', level: '45', note: 'Huyền thoại Thép/Đấu sĩ — thủ vật lý 129 cực cứng.' },
  { stage: 7, area: 'Route 9', pokemonId: 625, name: 'Bisharp', types: ['dark','steel'], rate: '20% (Pawniard)', level: '37–39', note: 'Bắt Pawniard tiến hóa Bisharp (Defiant, Attack 125).' },

  // STAGE 8: Before Gym 8 (Marlon)
  { stage: 8, area: 'Route 22 (Tĩnh)', pokemonId: 639, name: 'Terrakion', types: ['rock','fighting'], rate: 'Static', level: '45', note: 'Huyền thoại Đá/Đấu sĩ cực mạnh — Close Combat + Rock Slide dọn sạch E4!' },
  { stage: 8, area: 'Route 22', pokemonId: 620, name: 'Mienshao', types: ['fighting'], rate: '25% (Mienfoo)', level: '40–42', note: 'Bắt Mienfoo (Regenerator) — tốc độ 105 + Attack 125.' },

  // STAGE 9: Giant Chasm / Victory Road (Before League)
  { stage: 9, area: 'Giant Chasm', pokemonId: 221, name: 'Piloswine', types: ['ice','ground'], rate: '20%', level: '45–47', note: 'Học AncientPower ở PWT → Mamoswine (Ice Shard khắc cứng Champion Iris!).' },
  { stage: 9, area: 'Giant Chasm', pokemonId: 215, name: 'Sneasel', types: ['dark','ice'], rate: '20%', level: '45–47', note: 'Nhặt Razor Claw gần đó lên cấp ban đêm → Weavile (Tốc 125!).' },
  { stage: 9, area: 'Giant Chasm', pokemonId: 375, name: 'Metang', types: ['steel','psychic'], rate: '15%', level: '45–47', note: 'Tỉ lệ bắt cực thấp (3) — đem Dusk Ball/Timer Ball! Lên Metagross cực khủng.' },
  { stage: 9, area: 'Victory Road', pokemonId: 623, name: 'Golurk', types: ['ground','ghost'], rate: '20%', level: '48–50', note: 'Bắt sẵn Golurk (Iron Fist) — vừa Earthquake vừa biết bay Fly!' },
  { stage: 9, area: 'Victory Road', pokemonId: 635, name: 'Hydreigon', types: ['dark','dragon'], rate: '20% (Zweilous)', level: '48–50', note: 'Bắt Zweilous (tiến hóa muộn ở Lv 64 nhưng cực mạnh).' }
];

window.W2_ITEMS_GUIDE = [
  { name: 'Exp. Share', type: 'Luyện cấp', stage: 3, where: 'Castelia City — Tòa nhà Battle Company (đại lộ chính), đi thang máy lên gặp Chủ tịch.' },
  { name: 'Amulet Coin (x2 tiền)', type: 'Kinh tế', stage: 3, where: 'Castelia City — Tòa nhà phố trên cùng (ngay dưới cổng ra Route 4), nói chuyện với người đàn ông tầng trệt.' },
  { name: 'Eviolite (+50% Def/SpD cho chưa tiến hóa cuối)', type: 'Chiến đấu', stage: 3, where: 'Castelia City — Tầng trệt tòa nhà đông bắc Central Plaza (cần đã thấy ít nhất 40 Pokémon trong Pokédex).' },
  { name: 'Soothe Bell (tăng Friendship nhanh)', type: 'Tiến hóa', stage: 4, where: 'Nimbasa City — Nhà bên cạnh Pokémon Center (cực hữu ích cho Riolu, Zubat, Eevee, Swadloon!).' },
  { name: 'Lucky Egg (x1.5 EXP)', type: 'Luyện cấp', stage: 6, where: 'Celestial Tower (Route 7) — Giáo sư Juniper tặng ngay tầng 1 khi mới vào.' },
  { name: 'Fire Stone (Đá Lửa)', type: 'Đá tiến hóa', stage: 4, where: 'Desert Resort (item ẩn giữa cát — dùng Dowsing Machine!) + Lentimas Town (NPC tặng) + Dust Cloud trong hang.' },
  { name: 'Sun Stone (Đá Mặt Trời)', type: 'Đá tiến hóa', stage: 4, where: 'Nimbasa City / Relic Castle — dùng tiến hóa Petilil → Lilligant!' },
  { name: 'Shiny Stone (Đá Ánh Sáng)', type: 'Đá tiến hóa', stage: 5, where: 'Route 6 (bóng item trên đường) & Undella Town — dùng cho Roselia → Roserade, Minccino → Cinccino.' },
  { name: 'Thunder Stone (Đá Sét)', type: 'Đá tiến hóa', stage: 6, where: 'Chargestone Cave (bóng item trong hang) + Dust Cloud — dùng cho Eevee → Jolteon, Eelektrik → Eelektross.' },
  { name: 'Water Stone (Đá Nước)', type: 'Đá tiến hóa', stage: 6, where: 'Route 19 (cần Surf) & Clay Tunnel + Dust Cloud — dùng cho Staryu → Starmie, Eevee → Vaporeon.' },
  { name: 'Leaf Stone (Đá Lá)', type: 'Đá tiến hóa', stage: 6, where: 'Route 7 (bãi cỏ) & Lostlorn Forest + Dust Cloud.' },
  { name: 'Dusk Stone (Đá Bóng Đêm)', type: 'Đá tiến hóa', stage: 7, where: 'Strange House (góc tây bắc tầng hầm) & Victory Road — dùng cho Lampent → Chandelure!' },
  { name: 'Move Relearner & Move Deleter', type: 'Tiện ích', stage: 5, where: 'Pokémon World Tournament (PWT — phía nam Driftveil City). Tốn 1 Heart Scale để nhớ lại chiêu cũ (nhớ Megahorn cho Samurott, AncientPower cho Piloswine!).' }
];

window.W2_MOVE_TUTORS = [
  {
    city: 'Driftveil City',
    shard: 'Red Shard (Mảnh Đỏ)',
    shardColor: '#ef4444',
    stage: 5,
    where: 'Ngôi nhà phía tây bắc thành phố',
    highlights: [
      { move: 'Ice Punch', moveType: 'ice', cost: 10, note: 'CỰC NGON! Phủ hệ Băng cho Lucario, Azumarill, Scrafty, Metagross, Electabuzz!' },
      { move: 'Fire Punch / ThunderPunch', moveType: 'fire', altTypes: ['fire','electric'], cost: 10, note: 'Đòn vật lý phủ Lửa/Điện chuẩn 75 BP cho hệ Đấu sĩ / Rồng.' },
      { move: 'Low Kick / Gunk Shot', moveType: 'fighting', altTypes: ['fighting','poison'], cost: 8, note: 'Low Kick đánh nặng ký (Aggron, Lapras, Tyranitar) tới 120 BP.' },
      { move: 'Seed Bomb / Dual Chop', moveType: 'grass', altTypes: ['grass','dragon'], cost: 6, note: 'Dual Chop phá Focus Sash của Haxorus!' },
      { move: 'Drill Run / Iron Head / Signal Beam / Bounce', moveType: 'ground', altTypes: ['ground','steel','bug','flying'], cost: 4, note: 'Iron Head cho Excadrill; Signal Beam cho Ampharos / Magnezone / Jolteon!' }
    ]
  },
  {
    city: 'Lentimas Town',
    shard: 'Blue Shard (Mảnh Xanh Dương)',
    shardColor: '#3b82f6',
    stage: 7,
    where: 'Ngôi nhà góc trên bên trái thị trấn',
    highlights: [
      { move: 'Superpower / Dragon Pulse / Dark Pulse', moveType: 'dark', altTypes: ['fighting','dragon','dark'], cost: 10, note: 'Dark Pulse cho Zoroark/Hydreigon; Superpower cho Azumarill/Braviary.' },
      { move: 'Aqua Tail / Earth Power / Zen Headbutt / Foul Play', moveType: 'water', altTypes: ['water','ground','psychic','dark'], cost: 8, note: 'Aqua Tail cho Serperior; Earth Power cho Flygon/Camerupt; Foul Play cho Umbreon!' },
      { move: 'Hyper Voice / Icy Wind / Iron Tail', moveType: 'ice', altTypes: ['normal','ice','steel'], cost: 6, note: 'Icy Wind giảm tốc địch.' }
    ]
  },
  {
    city: 'Humilau City',
    shard: 'Yellow Shard (Mảnh Vàng)',
    shardColor: '#eab308',
    stage: 8,
    where: 'Ngôi nhà ngoài cùng bên phải thành phố',
    highlights: [
      { move: 'Giga Drain / Drain Punch / Heat Wave', moveType: 'grass', altTypes: ['grass','fighting','fire'], cost: 10, note: 'Giga Drain cho Volcarona/Eelektross; Drain Punch cho Scrafty/Mienshao!' },
      { move: 'Roost / Synthesis', moveType: 'flying', altTypes: [], cost: 6, note: 'Hồi 50% HP cực tốt cho Crobat, Sigilyph, Skarmory, Volcarona.' },
      { move: 'Heal Bell / Knock Off', moveType: 'dark', altTypes: ['dark'], cost: 4, note: 'Chữa trạng thái cả đội / đánh rơi item địch.' }
    ]
  },
  {
    city: 'Nacrene City (Post-game)',
    shard: 'Green Shard (Mảnh Xanh Lá)',
    shardColor: '#22c55e',
    stage: 10,
    where: 'Ngôi nhà phía đông thành phố (mở sau League)',
    highlights: [
      { move: 'Outrage / Stealth Rock / Trick', moveType: 'dragon', altTypes: ['dragon'], cost: 10, note: 'Outrage 120 BP cho Haxorus / Flygon / Krookodile.' },
      { move: 'Endeavor / Sleep Talk / Skill Swap', moveType: 'normal', altTypes: [], cost: 12, note: 'Chủ yếu dùng cho PWT / Battle Subway.' }
    ]
  }
];

// Core TMs & HMs in Pokémon White 2 (Stages 1..9 = Main Story, Stage 10 = Post-game)
window.W2_TMS_GUIDE = [
  { code: 'TM83', move: 'Work Up', type: 'normal', cat: 'Hỗ trợ', power: '—', stage: 1, where: 'Thắng Gym 1 Cheren (Aspertia City).', bestFor: 'Buff +1 Atk & SpA đầu game.' },
  { code: 'TM27', move: 'Return', type: 'normal', cat: 'Vật lý', power: '102', stage: 1, where: 'Bianca tặng ở Aspertia City (sau Gym 1).', bestFor: 'Mọi Pokémon Friendship cao (Stoutland, Braviary, Lucario, Cinccino)!' },
  { code: 'HM04', move: 'Strength', type: 'normal', cat: 'Vật lý', power: '80', stage: 3, where: 'Rival Hugh tặng trong Castelia Sewers.', bestFor: 'Đòn hệ Thường ổn định 80 BP + đẩy đá mở đường.' },
  { code: 'TM28', move: 'Dig', type: 'ground', cat: 'Vật lý', power: '80', stage: 4, where: 'Nhặt ngay trên Route 4 (bãi cát gần nhà).', bestFor: 'Chiêu hệ Đất chủ lực sớm (Sandile, Lucario, Growlithe, Stoutland) — khắc Gym 4 Elesa!' },
  { code: 'TM39', move: 'Rock Tomb', type: 'rock', cat: 'Vật lý', power: '50', stage: 4, where: 'Nhặt trong Desert Resort.', bestFor: 'Giảm tốc địch + đập Emolga của Elesa!' },
  { code: 'TM72', move: 'Volt Switch', type: 'electric', cat: 'Đặc biệt', power: '70', stage: 4, where: 'Thắng Gym 4 Elesa (Nimbasa City).', bestFor: 'Đánh rồi rút về cho Magnezone, Jolteon, Galvantula, Ampharos.' },
  { code: 'HM02', move: 'Fly', type: 'flying', cat: 'Vật lý', power: '90', stage: 4, where: 'Bianca tặng ngay trên Route 5.', bestFor: 'Bay nhanh khắp Unova + 90 BP cho Braviary, Sigilyph, Crobat, Flygon, Golurk.' },
  { code: 'TM78', move: 'Bulldoze', type: 'ground', cat: 'Vật lý', power: '60', stage: 5, where: 'Thắng Gym 5 Clay (Driftveil City).', bestFor: 'Hạ tốc độ địch, phủ Đất ổn định trước khi có Earthquake.' },
  { code: 'TM31', move: 'Brick Break', type: 'fighting', cat: 'Vật lý', power: '75', stage: 5, where: 'Đổi 12 BP tại PWT (Driftveil) hoặc Battle Subway.', bestFor: 'Phá Reflect/Light Screen + phủ Đấu sĩ cho Emboar, Darmanitan, Krookodile, Weavile.' },
  { code: 'TM75', move: 'Swords Dance', type: 'normal', cat: 'Hỗ trợ', power: '—', stage: 5, where: 'Đổi 18 BP tại PWT (Driftveil) hoặc Battle Subway.', bestFor: 'Tăng +2 Attack — biến Excadrill, Lucario, Haxorus, Leavanny thành quái vật!' },
  { code: 'HM03', move: 'Surf', type: 'water', cat: 'Đặc biệt', power: '95', stage: 5, where: 'Bianca tặng trên Route 6 (trước cửa Chargestone Cave).', bestFor: 'Chiêu Nước mạnh nhất 95 BP (100% chính xác) cho Samurott, Starmie, Vaporeon, Lapras!' },
  { code: 'TM53', move: 'Energy Ball', type: 'grass', cat: 'Đặc biệt', power: '80', stage: 6, where: 'Aspertia City (bên phải nhà bạn — cần HM03 Surf/Cut quay lại nhặt!).', bestFor: 'Phủ Cỏ cực ngon cho Chandelure, Galvantula, Reuniclus, Roserade!' },
  { code: 'TM80', move: 'Rock Slide', type: 'rock', cat: 'Vật lý', power: '75', stage: 6, where: 'Mistralton Cave tầng 3F góc đông bắc (cần Surf).', bestFor: '30% Flinch + khắc Gym 6 Skyla (Excadrill, Krookodile, Darmanitan, Haxorus)!' },
  { code: 'TM62', move: 'Acrobatics', type: 'flying', cat: 'Vật lý', power: '55/110', stage: 6, where: 'Thắng Gym 6 Skyla (Mistralton City).', bestFor: 'Không cầm item → 110 BP! Cực khủng cho Crobat, Archeops, Mienshao.' },
  { code: 'TM65', move: 'Shadow Claw', type: 'ghost', cat: 'Vật lý', power: '70', stage: 6, where: 'Celestial Tower tầng 4F (Route 7).', bestFor: 'Phủ Ma vật lý cho Leavanny, Lucario, Excadrill, Zangoose.' },
  { code: 'TM30', move: 'Shadow Ball', type: 'ghost', cat: 'Đặc biệt', power: '80', stage: 7, where: 'Nhặt trong Reversal Mountain.', bestFor: 'Bắt buộc cho Chandelure, Espeon, Sigilyph, Jolteon, Reuniclus, Jellicent!' },
  { code: 'TM29', move: 'Psychic', type: 'psychic', cat: 'Đặc biệt', power: '90', stage: 7, where: 'Route 13 (dùng Surf tới bãi bờ gần Fisherman Vince).', bestFor: 'Chiêu Tâm linh 90 BP cho Sigilyph, Espeon, Starmie, Reuniclus, Chandelure!' },
  { code: 'TM55', move: 'Scald', type: 'water', cat: 'Đặc biệt', power: '80', stage: 8, where: 'Thắng Gym 8 Marlon (Humilau City).', bestFor: '80 BP + 30% gây Bỏng (giảm nửa Attack địch!) cho Vaporeon, Jellicent, Starmie.' },
  { code: 'TM81', move: 'X-Scissor', type: 'bug', cat: 'Vật lý', power: '80', stage: 8, where: 'Nhặt trên Route 22 (đường sang Giant Chasm).', bestFor: 'Phủ Bọ 80 BP cho Haxorus, Terrakion, Excadrill, Crobat, Leavanny.' },
  { code: 'TM13', move: 'Ice Beam', type: 'ice', cat: 'Đặc biệt', power: '95', stage: 9, where: 'Giant Chasm (tầng hang 1F, góc đông bắc).', bestFor: 'VŨ KHÍ DIỆT CHAMPION IRIS! Dạy cho Samurott, Starmie, Vaporeon, Lapras, Sigilyph!' },
  { code: 'TM03', move: 'Psyshock', type: 'psychic', cat: 'Đặc biệt', power: '80', stage: 9, where: 'Giant Chasm (khu rừng trung tâm).', bestFor: 'Đánh vào Def vật lý của địch — trị các con SpD cao (Espeon, Reuniclus, Starmie).' },
  { code: 'TM35', move: 'Flamethrower', type: 'fire', cat: 'Đặc biệt', power: '95', stage: 9, where: 'Route 23 (dùng Surf + Strength giải đố lên gờ đá).', bestFor: '95 BP 100% chính xác cho Chandelure, Arcanine, Volcarona, Zoroark, Eelektross!' },
  { code: 'TM24', move: 'Thunderbolt', type: 'electric', cat: 'Đặc biệt', power: '95', stage: 9, where: 'Rival Hugh tặng ở cuối Victory Road (trước cửa League!).', bestFor: '95 BP 100% chính xác cho Magnezone, Jolteon, Starmie, Ampharos, Electabuzz!' },
  { code: 'TM93', move: 'Wild Charge', type: 'electric', cat: 'Vật lý', power: '90', stage: 9, where: 'Nhặt trong Victory Road.', bestFor: 'Phủ Điện vật lý cho Arcanine, Emboar, Electivire, Zebstrika.' },
  { code: 'HM05', move: 'Waterfall', type: 'water', cat: 'Vật lý', power: '80', stage: 9, where: 'N tặng trong Victory Road.', bestFor: '80 BP + 20% Flinch cho Samurott, Azumarill (Huge Power), Floatzel!' },
  { code: 'TM26', move: 'Earthquake', type: 'ground', cat: 'Vật lý', power: '100', stage: 10, where: 'Route 15 (Post-game — qua các bậc đá phía đông nam).', bestFor: 'Đòn Đất số 1 game 100 BP (trước League dùng Dig/Bulldoze/Drill Run hoặc học tự nhiên ở Excadrill Lv 36 / Flygon / Krookodile!).' },
  { code: 'TM02', move: 'Dragon Claw', type: 'dragon', cat: 'Vật lý', power: '80', stage: 10, where: 'Dragonspiral Tower tầng 5F (Post-game).', bestFor: 'Đòn Rồng ổn định cho Haxorus, Flygon, Krookodile, Charizard.' },
  { code: 'TM36', move: 'Sludge Bomb', type: 'poison', cat: 'Đặc biệt', power: '90', stage: 10, where: 'Route 8 (Post-game).', bestFor: 'STAB Độc mạnh nhất cho Roserade, Weezing, Gengar.' },
  { code: 'TM04', move: 'Calm Mind', type: 'psychic', cat: 'Hỗ trợ', power: '—', stage: 10, where: 'Mua tại Poké Mart Striaton City (80,000₽ — Post-game).', bestFor: 'Tăng +1 SpA & SpD cho Reuniclus, Espeon, Chandelure, Sigilyph.' }
];

// Canonical Nuzlocke Met-Location Zone normalizer (groups sub-areas into 1 shared catch zone!)
window.W2WorldHelper = {
  getZone(areaOrEncounter) {
    if (areaOrEncounter && typeof areaOrEncounter === 'object') {
      if (areaOrEncounter.zone) return areaOrEncounter.zone;
      areaOrEncounter = areaOrEncounter.area || '';
    }
    const raw = String(areaOrEncounter || '').trim();
    // Explicit mappings for multi-label White 2 areas
    if (/^Route 19\b/i.test(raw)) return 'Route 19';
    if (/^Route 20\b/i.test(raw)) return 'Route 20';
    if (/^Route 4\b/i.test(raw)) return 'Route 4';
    if (/^Route 5\b/i.test(raw)) return 'Route 5';
    if (/^Route 6\b/i.test(raw)) return 'Route 6';
    if (/^Route 11\b/i.test(raw)) return 'Route 11';
    if (/^Route 13\b/i.test(raw)) return 'Route 13';
    if (/^Route 22\b/i.test(raw)) return 'Route 22';
    if (/^Undella\b/i.test(raw)) return 'Undella Bay';
    if (/^Reversal Mountain\b/i.test(raw)) return 'Reversal Mountain';
    if (/^Mistralton Cave\b/i.test(raw)) return 'Mistralton Cave';
    if (/^Virbank Complex\b/i.test(raw)) return 'Virbank Complex';
    if (/^Relic Passage\b/i.test(raw)) return 'Relic Passage';
    if (/^Relic Castle\b/i.test(raw)) return 'Relic Castle';
    if (/^Castelia Park\b/i.test(raw)) return 'Castelia City';
    if (/^Castelia Sewers\b/i.test(raw)) return 'Castelia Sewers';
    if (/^Driftveil City\b/i.test(raw)) return 'Driftveil City';
    if (/^Village Bridge\b/i.test(raw)) return 'Village Bridge';
    // General fallback: strip parenthetical qualifiers "(...)"
    return raw.replace(/\s*\([^)]*\)\s*/g, '').trim() || raw;
  }
};
