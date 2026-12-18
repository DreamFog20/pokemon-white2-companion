// ============================================================================
// Curated Pokémon White 2 (Gen 5) Pokédex + PokéAPI Live Gen 5 Lookup
// Every type strictly follows Gen 5 (NO Fairy type).
// ============================================================================

window.W2_POKEMON_LIST = [
  // Starters
  { id: 495, name: 'Snivy', types: ['grass'], stats: [45,45,55,45,55,63], abilities: ['Overgrow'], evo: 'Lv 17 → Servine → Lv 36 → Serperior', build: 'Leaf Blade, Coil, Aqua Tail (Tutor), Return' },
  { id: 496, name: 'Servine', types: ['grass'], stats: [60,60,75,60,75,83], abilities: ['Overgrow'], evo: 'Lv 36 → Serperior', build: 'Leaf Blade, Coil, Mega Drain, Return' },
  { id: 497, name: 'Serperior', types: ['grass'], stats: [75,75,95,75,95,113], abilities: ['Overgrow'], evo: 'Cấp cuối', build: 'Coil, Leaf Blade, Aqua Tail (Blue Shard), Return / Dragon Tail' },

  { id: 498, name: 'Tepig', types: ['fire'], stats: [65,63,45,45,45,45], abilities: ['Blaze'], evo: 'Lv 17 → Pignite → Lv 36 → Emboar', build: 'Flame Charge, Arm Thrust (Lv 17), Rock Tomb' },
  { id: 499, name: 'Pignite', types: ['fire','fighting'], stats: [90,93,55,70,55,55], abilities: ['Blaze'], evo: 'Lv 36 → Emboar', build: 'Flame Charge, Arm Thrust / Brick Break, Rock Tomb, Assurance' },
  { id: 500, name: 'Emboar', types: ['fire','fighting'], stats: [110,123,65,100,65,65], abilities: ['Blaze'], evo: 'Cấp cuối', build: 'Flare Blitz / Flamethrower, Brick Break / Hammer Arm, Wild Charge / Scald, Rock Slide' },

  { id: 501, name: 'Oshawott', types: ['water'], stats: [55,55,45,63,45,45], abilities: ['Torrent'], evo: 'Lv 17 → Dewott → Lv 36 → Samurott', build: 'Water Pulse, Razor Shell (Lv 17), Fury Cutter' },
  { id: 502, name: 'Dewott', types: ['water'], stats: [75,75,60,83,60,60], abilities: ['Torrent'], evo: 'Lv 36 → Samurott', build: 'Razor Shell / Surf, Revenge, Ice Beam (sau), Grass Knot' },
  { id: 503, name: 'Samurott', types: ['water'], stats: [95,100,85,108,70,70], abilities: ['Torrent'], evo: 'Cấp cuối', build: 'Surf / Waterfall, Ice Beam, Megahorn (Move Relearner!), Superpower / Grass Knot' },

  // Early Game (Stage 1 - Before Gym 1)
  { id: 504, name: 'Patrat', types: ['normal'], stats: [45,55,39,35,39,42], abilities: ['Run Away','Keen Eye'], evo: 'Lv 20 → Watchog', build: 'Bite, Crunch, Hypnosis, Super Fang' },
  { id: 505, name: 'Watchog', types: ['normal'], stats: [60,85,69,60,69,77], abilities: ['Illuminate','Keen Eye'], evo: 'Cấp cuối', build: 'Return, Crunch, Hypnosis, Super Fang (bắt Pokémon cực tiện)' },
  { id: 506, name: 'Lillipup', types: ['normal'], stats: [45,60,45,25,45,55], abilities: ['Vital Spirit','Pickup'], evo: 'Lv 16 → Herdier → Lv 32 → Stoutland (Pickup → Intimidate!)', build: 'Take Down, Bite, Work Up — Pickup lúc nhỏ sẽ đổi thành Intimidate khi tiến hóa!' },
  { id: 507, name: 'Herdier', types: ['normal'], stats: [65,80,65,35,65,60], abilities: ['Intimidate','Sand Rush'], evo: 'Lv 32 → Stoutland', build: 'Return, Crunch, Work Up, Rock Tomb' },
  { id: 508, name: 'Stoutland', types: ['normal'], stats: [85,100,90,45,90,80], abilities: ['Intimidate','Sand Rush'], evo: 'Cấp cuối', build: 'Return, Crunch, Ice Fang / Fire Fang (Relearner), Work Up / Strength' },
  { id: 509, name: 'Purrloin', types: ['dark'], stats: [41,50,37,50,37,66], abilities: ['Limber','Unburden'], evo: 'Lv 20 → Liepard', build: 'Pursuit, Fake Out, Fury Swipes' },
  { id: 510, name: 'Liepard', types: ['dark'], stats: [64,88,50,88,50,106], abilities: ['Limber','Unburden'], evo: 'Cấp cuối', build: 'Night Slash, Fake Out, U-turn, Aerial Ace' },
  { id: 519, name: 'Pidove', types: ['normal','flying'], stats: [50,55,50,36,30,43], abilities: ['Big Pecks','Super Luck'], evo: 'Lv 21 → Tranquill → Lv 32 → Unfezant', build: 'Quick Attack, Air Cutter, Roost' },
  { id: 520, name: 'Tranquill', types: ['normal','flying'], stats: [62,77,62,50,42,65], abilities: ['Big Pecks','Super Luck'], evo: 'Lv 32 → Unfezant', build: 'Fly, Return, Roost, Detect' },
  { id: 521, name: 'Unfezant', types: ['normal','flying'], stats: [80,105,80,65,55,93], abilities: ['Big Pecks','Super Luck'], evo: 'Cấp cuối', build: 'Fly, Return, U-turn, Roost / Quick Attack' },
  { id: 540, name: 'Sewaddle', types: ['bug','grass'], stats: [45,53,70,40,60,42], abilities: ['Swarm','Chlorophyll'], evo: 'Lv 20 → Swadloon → Friendship cao → Leavanny', build: 'Bug Bite, Razor Leaf, Protect' },
  { id: 541, name: 'Swadloon', types: ['bug','grass'], stats: [55,63,90,50,80,42], abilities: ['Leaf Guard','Chlorophyll'], evo: 'Friendship cao (220+) → Leavanny (cầm Soothe Bell + massage Castelia!)', build: 'Bug Bite, Razor Leaf, Protect' },
  { id: 542, name: 'Leavanny', types: ['bug','grass'], stats: [75,103,80,70,70,92], abilities: ['Swarm','Chlorophyll'], evo: 'Cấp cuối', build: 'Leaf Blade, X-Scissor, Swords Dance, Shadow Claw / Return' },
  { id: 543, name: 'Venipede', types: ['bug','poison'], stats: [30,45,59,30,39,57], abilities: ['Poison Point','Swarm'], evo: 'Lv 22 → Whirlipede → Lv 30 → Scolipede', build: 'Poison Tail, Bug Bite, Rollout' },
  { id: 544, name: 'Whirlipede', types: ['bug','poison'], stats: [40,55,99,40,79,47], abilities: ['Poison Point','Swarm'], evo: 'Lv 30 → Scolipede', build: 'Venoshock, Bug Bite, Protect, Rollout' },
  { id: 545, name: 'Scolipede', types: ['bug','poison'], stats: [60,90,89,55,69,112], abilities: ['Poison Point','Swarm'], evo: 'Cấp cuối', build: 'Megahorn, Poison Jab / Venoshock, Earthquake / Bulldoze, Rock Slide' },

  // Floccesy Ranch superstars
  { id: 447, name: 'Riolu', types: ['fighting'], stats: [40,70,40,35,40,60], abilities: ['Steadfast','Inner Focus'], evo: 'Friendship cao (220+) vào BAN NGÀY → Lucario (chỉ 5% ở Floccesy Ranch!)', build: 'Force Palm, Counter, Quick Attack — tiến hóa sớm trước Gym 3 cực khỏe!' },
  { id: 448, name: 'Lucario', types: ['fighting','steel'], stats: [70,110,70,115,70,90], abilities: ['Steadfast','Inner Focus'], evo: 'Cấp cuối', build: 'Close Combat / Aura Sphere, Ice Punch (Red Shard), Crunch / Dark Pulse, Swords Dance / Extremespeed' },
  { id: 179, name: 'Mareep', types: ['electric'], stats: [55,40,40,65,45,35], abilities: ['Static'], evo: 'Lv 15 → Flaaffy → Lv 30 → Ampharos', build: 'ThunderShock, Thunder Wave, Take Down' },
  { id: 180, name: 'Flaaffy', types: ['electric'], stats: [70,55,55,80,60,45], abilities: ['Static'], evo: 'Lv 30 → Ampharos', build: 'Electro Ball, Thunder Wave, Power Gem, Discharge' },
  { id: 181, name: 'Ampharos', types: ['electric'], stats: [90,75,75,115,90,55], abilities: ['Static'], evo: 'Cấp cuối', build: 'Thunderbolt / Discharge, Signal Beam (Lv 40 / Red Shard), Power Gem, Focus Blast / Thunder Wave' },
  { id: 298, name: 'Azurill', types: ['normal'], stats: [50,20,40,20,40,20], abilities: ['Huge Power','Thick Fat'], evo: 'Friendship cao → Marill → Lv 18 → Azumarill (Gen 5: chưa có hệ Tiên!)', build: 'NHẤT ĐỊNH chọn Ability Huge Power (nhân đôi Attack!).' },
  { id: 183, name: 'Marill', types: ['water'], stats: [70,20,50,20,50,40], abilities: ['Huge Power','Thick Fat'], evo: 'Lv 18 → Azumarill (Gen 5: thuần hệ Nước)', build: 'Aqua Tail, Rollout, Defense Curl' },
  { id: 184, name: 'Azumarill', types: ['water'], stats: [100,50,80,50,80,50], abilities: ['Huge Power','Thick Fat'], evo: 'Cấp cuối (Gen 5: thuần hệ Nước)', build: 'Waterfall / Aqua Tail, Ice Punch (Red Shard), Superpower (Lv 42 / Blue Shard), Return' },
  { id: 54,  name: 'Psyduck', types: ['water'], stats: [50,52,48,65,50,55], abilities: ['Damp','Cloud Nine'], evo: 'Lv 33 → Golduck', build: 'Water Pulse, Confusion, Fury Swipes' },
  { id: 55,  name: 'Golduck', types: ['water'], stats: [80,82,78,95,80,85], abilities: ['Damp','Cloud Nine'], evo: 'Cấp cuối', build: 'Surf, Ice Beam, Psychic / Calm Mind, Focus Blast' },

  // Stage 2: Virbank Complex (White 2 key mons!)
  { id: 58,  name: 'Growlithe', types: ['fire'], stats: [55,70,45,70,50,60], abilities: ['Intimidate','Flash Fire'], evo: 'Dùng Fire Stone → Arcanine! Nên giữ tới Lv 28 (Flame Burst) hoặc Lv 39 (Crunch) / Lv 45 (Flare Blitz) rồi mới tiến hóa!', build: 'Flame Wheel, Flame Burst (Lv 28), Crunch (Lv 39), Flare Blitz (Lv 45). Ưu tiên Intimidate!' },
  { id: 59,  name: 'Arcanine', types: ['fire'], stats: [90,110,80,100,80,95], abilities: ['Intimidate','Flash Fire'], evo: 'Cấp cuối (Arcanine học Extreme Speed ở Lv 34!)', build: 'Flare Blitz / Flamethrower, Extreme Speed (Lv 34), Crunch, Wild Charge / Outrage' },
  { id: 239, name: 'Elekid', types: ['electric'], stats: [45,63,37,65,55,95], abilities: ['Static'], evo: 'Lv 30 → Electabuzz → Trade cầm Electirizer → Electivire (Độc quyền White 2!)', build: 'Shock Wave, Low Kick, Light Screen, Swift' },
  { id: 125, name: 'Electabuzz', types: ['electric'], stats: [65,83,57,95,85,105], abilities: ['Static'], evo: 'Trade cầm Electirizer (Plasma Frigate) → Electivire (cầm Eviolite vẫn rất mạnh nếu không trade)', build: 'Thunderbolt / Discharge, Ice Punch (Red Shard), Brick Break / Low Kick, Psychic' },
  { id: 466, name: 'Electivire', types: ['electric'], stats: [75,123,67,95,85,95], abilities: ['Motor Drive'], evo: 'Cấp cuối', build: 'Wild Charge / Thunder Punch, Ice Punch, Cross Chop / Brick Break, Earthquake' },
  { id: 81,  name: 'Magnemite', types: ['electric','steel'], stats: [25,35,70,95,55,45], abilities: ['Sturdy','Magnet Pull'], evo: 'Lv 30 → Magneton → Lên cấp trong Chargestone Cave → Magnezone', build: 'SonicBoom, ThunderShock, Thunder Wave — khắc cứng Gym 2 Roxie & Gym 3 Burgh!' },
  { id: 82,  name: 'Magneton', types: ['electric','steel'], stats: [50,60,95,120,70,70], abilities: ['Sturdy','Magnet Pull'], evo: 'Lên 1 cấp trong Chargestone Cave → Magnezone', build: 'Flash Cannon, Discharge / Thunderbolt, Tri Attack, Thunder Wave' },
  { id: 462, name: 'Magnezone', types: ['electric','steel'], stats: [70,70,115,130,90,60], abilities: ['Sturdy','Magnet Pull'], evo: 'Cấp cuối (Siêu mạnh ở Gen 5 vì Thép kháng cả Ma & Bóng tối!)', build: 'Thunderbolt, Flash Cannon, Signal Beam (Red Shard), Thunder Wave / Tri Attack' },
  { id: 109, name: 'Koffing', types: ['poison'], stats: [40,65,95,60,45,35], abilities: ['Levitate'], evo: 'Lv 35 → Weezing', build: 'Sludge, Clear Smog, Assurance, Will-O-Wisp' },
  { id: 110, name: 'Weezing', types: ['poison'], stats: [65,90,120,85,70,60], abilities: ['Levitate'], evo: 'Cấp cuối', build: 'Sludge Bomb, Flamethrower, Will-O-Wisp, Shadow Ball' },

  // Stage 3: Castelia Sewers / Park / Relic Passage
  { id: 41,  name: 'Zubat', types: ['poison','flying'], stats: [40,45,35,30,40,55], abilities: ['Inner Focus'], evo: 'Lv 22 → Golbat → Friendship cao → Crobat (rất khỏe từ giữa game!)', build: 'Wing Attack (Lv 17), Bite, Confuse Ray — kháng x4 hệ Bug của Burgh!' },
  { id: 42,  name: 'Golbat', types: ['poison','flying'], stats: [75,80,70,65,75,90], abilities: ['Inner Focus'], evo: 'Friendship cao (220+) → Crobat (có thể tiến hóa ngay ở Lv 23!)', build: 'Acrobatics (TM62 từ Skyla), Poison Fang, Bite, Confuse Ray' },
  { id: 169, name: 'Crobat', types: ['poison','flying'], stats: [85,90,80,70,80,130], abilities: ['Inner Focus'], evo: 'Cấp cuối (Tốc độ 130 siêu nhanh!)', build: 'Acrobatics (không cầm item → 110 BP!), Cross Poison, U-turn / X-Scissor, Roost (Yellow Shard)' },
  { id: 133, name: 'Eevee', types: ['normal'], stats: [55,55,50,45,65,55], abilities: ['Run Away','Adaptability'], evo: 'Đá Nước/Điện/Lửa, Friendship ngày → Espeon, đêm → Umbreon, Pinwheel Moss Rock (post-game) → Leafeon', build: 'Bắt ở Castelia Park (5%). Espeon, Vaporeon, Jolteon đều cực mạnh cho White 2!' },
  { id: 134, name: 'Vaporeon', types: ['water'], stats: [130,65,60,110,95,65], abilities: ['Water Absorb'], evo: 'Từ Eevee + Water Stone', build: 'Surf / Scald, Ice Beam, Shadow Ball, Acid Armor / Signal Beam' },
  { id: 135, name: 'Jolteon', types: ['electric'], stats: [65,65,60,110,95,130], abilities: ['Volt Absorb'], evo: 'Từ Eevee + Thunder Stone', build: 'Thunderbolt, Shadow Ball, Signal Beam (Red Shard), Volt Switch' },
  { id: 136, name: 'Flareon', types: ['fire'], stats: [65,130,60,95,110,65], abilities: ['Flash Fire'], evo: 'Từ Eevee + Fire Stone', build: 'Fire Fang / Lava Plume, Return, Bite, Superpower (Blue Shard)' },
  { id: 196, name: 'Espeon', types: ['psychic'], stats: [65,65,60,130,95,110], abilities: ['Synchronize'], evo: 'Từ Eevee + Friendship cao ban ngày (lên cấp trước 17h)', build: 'Psychic, Shadow Ball, Signal Beam (Red Shard), Calm Mind / Morning Sun' },
  { id: 197, name: 'Umbreon', types: ['dark'], stats: [95,65,110,60,130,65], abilities: ['Synchronize'], evo: 'Từ Eevee + Friendship cao ban đêm', build: 'Foul Play (Blue Shard), Toxic, Moonlight, Confuse Ray / Protect' },
  { id: 548, name: 'Petilil', types: ['grass'], stats: [45,35,50,70,50,30], abilities: ['Own Tempo','Chlorophyll'], evo: 'Sun Stone (Nimbasa City!) → Lilligant (Độc quyền White 2! Nên chọn Own Tempo!)', build: 'Sleep Powder, Giga Drain (Lv 26) rồi hẵng dùng Sun Stone!' },
  { id: 549, name: 'Lilligant', types: ['grass'], stats: [70,60,75,110,75,90], abilities: ['Own Tempo','Chlorophyll'], evo: 'Cấp cuối (Combo Quiver Dance Lv 28 + Own Tempo Petal Dance Lv 46 bá cháy!)', build: 'Quiver Dance (Lv 28), Petal Dance (Lv 46 - Own Tempo không bị rối!), Giga Drain, Sleep Powder' },
  { id: 529, name: 'Drilbur', types: ['ground'], stats: [60,85,40,30,45,68], abilities: ['Sand Rush','Sand Force'], evo: 'Lv 31 → Excadrill (Bắt trong Dust Cloud ở Relic Passage / Chargestone Cave!)', build: 'Dig, Metal Claw, Rock Slide, Hone Claws' },
  { id: 530, name: 'Excadrill', types: ['ground','steel'], stats: [110,135,60,50,65,88], abilities: ['Sand Rush','Sand Force'], evo: 'Cấp cuối (Top 1 Pokémon đi story White 2!)', build: 'Earthquake (Lv 36!), Iron Head (Red Shard), Rock Slide, Swords Dance (Lv 42!)' },
  { id: 524, name: 'Roggenrola', types: ['rock'], stats: [55,75,85,25,25,15], abilities: ['Sturdy'], evo: 'Lv 25 → Boldore → Trade → Gigalith', build: 'Rock Blast, Headbutt, Iron Defense' },
  { id: 525, name: 'Boldore', types: ['rock'], stats: [70,105,105,50,40,20], abilities: ['Sturdy'], evo: 'Trade → Gigalith', build: 'Rock Slide, Bulldoze, Iron Defense, Strength' },
  { id: 526, name: 'Gigalith', types: ['rock'], stats: [85,135,130,60,70,25], abilities: ['Sturdy'], evo: 'Cấp cuối', build: 'Stone Edge / Rock Slide, Earthquake, Superpower (Blue Shard), Stealth Rock' },
  { id: 528, name: 'Swoobat', types: ['psychic','flying'], stats: [67,57,55,77,55,114], abilities: ['Unaware','Klutz'], evo: 'Từ Woobat (Friendship cao)', build: 'Psychic, Air Slash, Calm Mind, Signal Beam' },

  // Stage 4: Route 4 / Desert Resort / Route 5 & 16
  { id: 554, name: 'Darumaka', types: ['fire'], stats: [70,90,45,15,45,50], abilities: ['Hustle'], evo: 'Lv 35 → Darmanitan (Ability đổi thành Sheer Force — không bị trượt nữa!)', build: 'Fire Punch (Lv 22!), Headbutt, Brick Break, Belly Drum' },
  { id: 555, name: 'Darmanitan', types: ['fire'], stats: [105,140,55,30,55,95], abilities: ['Sheer Force'], evo: 'Cấp cuối (Attack 140 + Sheer Force đánh cực cháy!)', build: 'Flare Blitz / Fire Punch (boost Sheer Force!), Rock Slide (boost!), Superpower / Brick Break, Earthquake' },
  { id: 551, name: 'Sandile', types: ['ground','dark'], stats: [50,72,35,35,35,65], abilities: ['Intimidate','Moxie'], evo: 'Lv 29 → Krokorok → Lv 40 → Krookodile (Cả Moxie lẫn Intimidate đều siêu ngon!)', build: 'Dig / Bulldoze, Crunch (Lv 28), Rock Tomb' },
  { id: 552, name: 'Krokorok', types: ['ground','dark'], stats: [60,82,45,45,45,74], abilities: ['Intimidate','Moxie'], evo: 'Lv 40 → Krookodile', build: 'Crunch, Dig / Bulldoze, Rock Slide, Brick Break' },
  { id: 553, name: 'Krookodile', types: ['ground','dark'], stats: [95,117,70,65,70,92], abilities: ['Intimidate','Moxie'], evo: 'Cấp cuối (Càn quét E4 Shauntal & Caitlin cực dễ!)', build: 'Earthquake (Lv 54 / TM26), Crunch, Rock Slide, Brick Break / Outrage' },
  { id: 559, name: 'Scraggy', types: ['dark','fighting'], stats: [50,75,70,35,70,48], abilities: ['Shed Skin','Moxie'], evo: 'Lv 39 → Scrafty (Moxie cực mạnh đánh E4!)', build: 'Brick Break (Lv 20), Faint Attack / Crunch (Lv 31), Hi Jump Kick (Lv 38)' },
  { id: 560, name: 'Scrafty', types: ['dark','fighting'], stats: [65,90,115,45,115,58], abilities: ['Shed Skin','Moxie'], evo: 'Cấp cuối (Khắc 3/4 Tứ Đại Thiên Vương!)', build: 'Crunch, Drain Punch (Yellow Shard) / Hi Jump Kick, Ice Punch (Red Shard), Bulk Up' },
  { id: 328, name: 'Trapinch', types: ['ground'], stats: [45,100,45,45,45,10], abilities: ['Hyper Cutter','Arena Trap'], evo: 'Lv 35 → Vibrava → Lv 45 → Flygon', build: 'Earth Power / Dig, Rock Slide, Crunch (Lv 29 trước khi tiến hóa!)' },
  { id: 329, name: 'Vibrava', types: ['ground','dragon'], stats: [50,70,50,50,50,70], abilities: ['Levitate'], evo: 'Lv 45 → Flygon', build: 'DragonBreath, Earth Power, Rock Slide, Crunch' },
  { id: 330, name: 'Flygon', types: ['ground','dragon'], stats: [80,100,80,80,80,100], abilities: ['Levitate'], evo: 'Cấp cuối', build: 'Earthquake, Dragon Claw (Lv 45) / Outrage, Fly / U-turn, Rock Slide / Fire Punch' },
  { id: 561, name: 'Sigilyph', types: ['psychic','flying'], stats: [72,58,80,103,80,97], abilities: ['Wonder Skin','Magic Guard'], evo: 'Không tiến hóa (Bắt 10% ở Desert Resort — Magic Guard cực khỏe!)', build: 'Psychic, Air Slash, Ice Beam / Shadow Ball, Calm Mind / Roost' },
  { id: 557, name: 'Dwebble', types: ['bug','rock'], stats: [50,65,85,35,35,55], abilities: ['Sturdy','Shell Armor'], evo: 'Lv 34 → Crustle', build: 'Rock Slide, Bug Bite, Shell Smash (Lv 31!)' },
  { id: 558, name: 'Crustle', types: ['bug','rock'], stats: [70,95,125,65,75,45], abilities: ['Sturdy','Shell Armor'], evo: 'Cấp cuối', build: 'Shell Smash, Rock Slide, X-Scissor, Earthquake' },
  { id: 28,  name: 'Sandslash', types: ['ground'], stats: [75,100,110,45,55,65], abilities: ['Sand Veil'], evo: 'Từ Sandshrew (Lv 22)', build: 'Earthquake / Dig, Rock Slide, X-Scissor, Swords Dance' },
  { id: 563, name: 'Cofagrigus', types: ['ghost'], stats: [58,50,145,95,105,30], abilities: ['Mummy'], evo: 'Từ Yamask (Lv 34)', build: 'Shadow Ball, Will-O-Wisp, Psychic / Energy Ball, Calm Mind' },
  { id: 627, name: 'Rufflet', types: ['normal','flying'], stats: [70,83,50,37,50,60], abilities: ['Keen Eye','Sheer Force'], evo: 'Lv 54 → Braviary (Độc quyền White 2! Mẹo: Bắt sẵn Braviary Lv 25 ở Route 4 vào Thứ 2!)', build: 'Crush Claw, Aerial Ace, Hone Claws' },
  { id: 628, name: 'Braviary', types: ['normal','flying'], stats: [100,123,75,57,75,80], abilities: ['Defiant','Sheer Force','Keen Eye'], evo: 'Cấp cuối — ĐỘC QUYỀN WHITE 2: Bắt tĩnh Lv 25 ở Route 4 vào THỨ 2 (có Defiant)!', build: 'Return / Crush Claw, Fly / Brave Bird, Superpower (Lv 51 / Blue Shard), Rock Slide' },
  { id: 577, name: 'Solosis', types: ['psychic'], stats: [45,30,40,105,50,20], abilities: ['Overcoat','Magic Guard'], evo: 'Lv 32 → Duosion → Lv 41 → Reuniclus (Độc quyền White 2! Chọn Magic Guard!)', build: 'Psyshock, Recover, Hidden Power / Reflect' },
  { id: 578, name: 'Duosion', types: ['psychic'], stats: [65,40,50,125,60,30], abilities: ['Overcoat','Magic Guard'], evo: 'Lv 41 → Reuniclus', build: 'Psychic, Recover, Shadow Ball, Focus Blast' },
  { id: 579, name: 'Reuniclus', types: ['psychic'], stats: [110,65,75,125,85,30], abilities: ['Overcoat','Magic Guard'], evo: 'Cấp cuối (Độc quyền White 2 — siêu trâu & Sp.Atk 125!)', build: 'Psychic / Psyshock, Focus Blast, Shadow Ball / Energy Ball, Recover / Calm Mind' },
  { id: 576, name: 'Gothitelle', types: ['psychic'], stats: [70,55,95,95,110,65], abilities: ['Frisk'], evo: 'Độc quyền Black 2 (xuất hiện ở team E4 Caitlin)', build: 'Psychic, Shadow Ball, Thunderbolt, Calm Mind' },
  { id: 572, name: 'Minccino', types: ['normal'], stats: [55,50,40,40,40,75], abilities: ['Cute Charm','Technician','Skill Link'], evo: 'Shiny Stone → Cinccino (Bắt con Skill Link trong Hidden Grotto Route 5 cực khủng!)', build: 'Đợi học Tail Slap (Lv 25), Bullet Seed / Rock Blast (Move Relearner ở Cinccino!)' },
  { id: 573, name: 'Cinccino', types: ['normal'], stats: [75,95,60,65,60,115], abilities: ['Skill Link','Technician','Cute Charm'], evo: 'Cấp cuối (Skill Link + 3 chiêu đánh 5 hit = siêu sát thương!)', build: 'Tail Slap, Rock Blast (Relearner), Bullet Seed (Relearner), Wake-Up Slap / U-turn' },
  { id: 315, name: 'Roselia', types: ['grass','poison'], stats: [50,60,45,100,80,65], abilities: ['Natural Cure','Poison Point'], evo: 'Shiny Stone (Route 6!) → Roserade (Đợi Lv 25 Giga Drain hoặc học tutor rồi tiến hóa)', build: 'Giga Drain, Toxic Spikes, Magical Leaf, Leech Seed' },
  { id: 407, name: 'Roserade', types: ['grass','poison'], stats: [60,70,55,125,105,90], abilities: ['Natural Cure','Poison Point'], evo: 'Cấp cuối', build: 'Giga Drain / Energy Ball, Sludge Bomb, Shadow Ball, Sleep Powder / Toxic' },
  { id: 127, name: 'Pinsir', types: ['bug'], stats: [65,125,100,55,70,85], abilities: ['Hyper Cutter','Mold Breaker'], evo: 'Không tiến hóa (Độc quyền White 2 — Mold Breaker xuyên Sturdy/Levitate!)', build: 'X-Scissor, Brick Break / Superpower, Earthquake, Swords Dance / Rock Slide' },
  { id: 587, name: 'Emolga', types: ['electric','flying'], stats: [55,75,60,75,60,103], abilities: ['Static'], evo: 'Không tiến hóa', build: 'Volt Switch, Acrobatics, Encore, Roost' },
  { id: 523, name: 'Zebstrika', types: ['electric'], stats: [75,100,63,80,63,116], abilities: ['Lightning Rod','Motor Drive'], evo: 'Từ Blitzle (Lv 27)', build: 'Wild Charge / Discharge, Flame Charge, Return, Volt Switch' },

  // Stage 5: Driftveil / Route 6 / Relic Castle
  { id: 570, name: 'Zorua', types: ['dark'], stats: [40,65,40,80,40,65], abilities: ['Illusion'], evo: 'Lv 30 → Zoroark (Nhận miễn phí N\'s Zorua Lv 25 ở Driftveil City — tăng 1.5x EXP!)', build: 'Foul Play, Faint Attack, U-turn, Nasty Plot (Lv 41 ở Zorua hoặc dùng Zoroark luôn)' },
  { id: 571, name: 'Zoroark', types: ['dark'], stats: [60,105,60,120,60,105], abilities: ['Illusion'], evo: 'Cấp cuối (Mẹo: Đặt Pokémon hệ Đấu sĩ ở slot 6 để lừa AI Psychic dùng chiêu Tâm linh vô hiệu!)', build: 'Night Daze / Dark Pulse, Flamethrower, Focus Blast / Low Sweep, Grass Knot / U-turn' },
  { id: 580, name: 'Ducklett', types: ['water','flying'], stats: [62,44,50,44,50,55], abilities: ['Keen Eye','Big Pecks'], evo: 'Lv 35 → Swanna (Bắt ở bóng chim Driftveil Drawbridge)', build: 'BubbleBeam, Air Slash, Roost' },
  { id: 581, name: 'Swanna', types: ['water','flying'], stats: [75,87,63,87,63,98], abilities: ['Keen Eye','Big Pecks'], evo: 'Cấp cuối (Vừa Surf vừa Fly cực tiện đi map!)', build: 'Surf / Scald, Fly / Air Slash, Ice Beam, Roost' },
  { id: 637, name: 'Volcarona', types: ['bug','fire'], stats: [85,60,65,135,105,100], abilities: ['Flame Body'], evo: 'Bắt tĩnh Lv 35 trong Relic Castle (đi từ PWT → Relic Passage) NGAY SAU GYM 5!', build: 'Quiver Dance (Lv 59), Fiery Dance / Flamethrower, Bug Buzz (Signal Beam sớm), Giga Drain (Yellow Shard)' },
  { id: 586, name: 'Sawsbuck', types: ['normal','grass'], stats: [80,100,70,60,70,95], abilities: ['Chlorophyll','Sap Sipper'], evo: 'Từ Deerling (Lv 34 — tặng miễn phí ở Route 6)', build: 'Horn Leech (Lv 37!), Return, Jump Kick, Wild Charge / Megahorn' },

  // Stage 6: Chargestone Cave / Mistralton Cave / Celestial Tower
  { id: 595, name: 'Joltik', types: ['bug','electric'], stats: [50,47,50,57,50,65], abilities: ['Compound Eyes','Unnerve'], evo: 'Lv 36 → Galvantula (CHỌN Compound Eyes để Thunder chính xác 91%!)', build: 'Electroweb, Bug Bite, Signal Beam' },
  { id: 596, name: 'Galvantula', types: ['bug','electric'], stats: [70,77,60,97,60,108], abilities: ['Compound Eyes','Unnerve'], evo: 'Cấp cuối', build: 'Thunder (91% accuracy với Compound Eyes!), Bug Buzz, Energy Ball / Giga Drain, Volt Switch' },
  { id: 597, name: 'Ferroseed', types: ['grass','steel'], stats: [44,50,91,24,86,10], abilities: ['Iron Barbs'], evo: 'Lv 40 → Ferrothorn', build: 'Metal Claw, Pin Missile, Curse, Gyro Ball' },
  { id: 598, name: 'Ferrothorn', types: ['grass','steel'], stats: [74,94,131,54,116,20], abilities: ['Iron Barbs'], evo: 'Cấp cuối (Siêu tanker của Gen 5!)', build: 'Power Whip (Lv 40), Gyro Ball / Iron Head, Curse / Leech Seed, Bulldoze / Payback' },
  { id: 602, name: 'Tynamo', types: ['electric'], stats: [35,55,40,45,40,60], abilities: ['Levitate'], evo: 'Lv 39 → Eelektrik → Thunder Stone → Eelektross (KHÔNG CÓ ĐIỂM YẾU!)', build: 'Luyện hơi cực lúc đầu (học ít chiêu), lên Eelektrik là bung sức mạnh.' },
  { id: 604, name: 'Eelektross', types: ['electric'], stats: [85,115,80,105,80,50], abilities: ['Levitate'], evo: 'Cấp cuối (Thuần Điện + Levitate = 0 điểm yếu!)', build: 'Thunderbolt / Wild Charge, Flamethrower, Giga Drain / Drain Punch, Crunch / Acrobatics' },
  { id: 601, name: 'Klinklang', types: ['steel'], stats: [60,100,115,70,85,90], abilities: ['Plus','Minus'], evo: 'Từ Klink (Lv 38 → Klang → Lv 49)', build: 'Shift Gear, Gear Grind, Wild Charge, Return' },
  { id: 610, name: 'Axew', types: ['dragon'], stats: [46,87,60,30,40,57], abilities: ['Mold Breaker','Rivalry'], evo: 'Lv 38 → Fraxure → Lv 48 → Haxorus (Bắt ở Mistralton Cave — ưu tiên Mold Breaker!)', build: 'Dragon Claw (Lv 28), Dragon Dance (Lv 32), Assurance' },
  { id: 612, name: 'Haxorus', types: ['dragon'], stats: [76,147,90,60,70,97], abilities: ['Mold Breaker','Rivalry'], evo: 'Cấp cuối (Attack 147 + Dragon Dance = quái vật!)', build: 'Dragon Dance, Dragon Claw / Outrage, Earthquake, Brick Break / X-Scissor / Rock Slide' },
  { id: 306, name: 'Aggron', types: ['steel','rock'], stats: [70,110,180,60,60,50], abilities: ['Sturdy','Rock Head'], evo: 'Từ Aron (Lv 32 → Lairon → Lv 42)', build: 'Iron Head / Heavy Slam, Rock Slide / Head Smash, Earthquake, Ice Punch / Autotomize' },
  { id: 607, name: 'Litwick', types: ['ghost','fire'], stats: [50,30,55,65,55,20], abilities: ['Flash Fire','Flame Body'], evo: 'Lv 41 → Lampent → Dusk Stone (Strange House!) → Chandelure', build: 'Flame Burst, Hex / Shadow Ball (Lv 53 hoặc dùng TM30 sớm!), Will-O-Wisp' },
  { id: 608, name: 'Lampent', types: ['ghost','fire'], stats: [60,40,60,95,60,55], abilities: ['Flash Fire','Flame Body'], evo: 'Dusk Stone → Chandelure (Dùng TM30 Shadow Ball & TM35 Flamethrower thì tiến hóa ngay Lv 41 được luôn!)', build: 'Flamethrower, Shadow Ball, Energy Ball, Calm Mind' },
  { id: 609, name: 'Chandelure', types: ['ghost','fire'], stats: [60,55,90,145,90,80], abilities: ['Flash Fire','Flame Body'], evo: 'Cấp cuối (Sp.Atk 145 cao bậc nhất game!)', build: 'Flamethrower / Fire Blast, Shadow Ball, Energy Ball, Psychic / Calm Mind' },
  { id: 227, name: 'Skarmory', types: ['steel','flying'], stats: [65,80,140,40,70,70], abilities: ['Keen Eye','Sturdy'], evo: 'Không tiến hóa (Reversal Mountain bên ngoài - 10%)', build: 'Steel Wing / Iron Head, Fly / Drill Peck, Roost, Spikes / Swords Dance' },

  // Stage 7: Reversal Mountain / Undella / Route 9-14
  { id: 322, name: 'Numel', types: ['fire','ground'], stats: [60,60,40,65,45,35], abilities: ['Oblivious','Simple'], evo: 'Lv 33 → Camerupt (Độc quyền White 2!)', build: 'Lava Plume, Earth Power, Amnesia' },
  { id: 323, name: 'Camerupt', types: ['fire','ground'], stats: [70,100,70,105,75,40], abilities: ['Magma Armor','Solid Rock'], evo: 'Cấp cuối (Độc quyền White 2 — Solid Rock giảm bớt sợ Nước/Đất)', build: 'Flamethrower / Eruption, Earth Power / Earthquake, Rock Slide, Flash Cannon' },
  { id: 452, name: 'Drapion', types: ['poison','dark'], stats: [70,90,110,60,75,95], abilities: ['Battle Armor','Sniper'], evo: 'Từ Skorupi (Lv 40 — chỉ sợ duy nhất hệ Đất!)', build: 'Crunch / Night Slash, Cross Poison, Ice Fang (Relearner), Earthquake / Swords Dance' },
  { id: 426, name: 'Drifblim', types: ['ghost','flying'], stats: [150,80,44,90,54,80], abilities: ['Aftermath','Unburden'], evo: 'Từ Drifloon (Lv 28)', build: 'Shadow Ball, Acrobatics / Fly, Thunderbolt, Calm Mind' },
  { id: 120, name: 'Staryu', types: ['water'], stats: [30,45,55,70,55,85], abilities: ['Natural Cure','Illuminate'], evo: 'Water Stone → Starmie (Dùng TM học Surf/Ice Beam/Thunderbolt/Psychic nên tiến hóa ngay khi có đá!)', build: 'Bắt ở Undella Town (Surf / nước gợn sóng).' },
  { id: 121, name: 'Starmie', types: ['water','psychic'], stats: [60,75,85,100,85,115], abilities: ['Natural Cure','Illuminate'], evo: 'Cấp cuối (Bộ 4 chiêu phủ gần hết mọi hệ trong game!)', build: 'Surf / Scald, Psychic, Ice Beam, Thunderbolt' },
  { id: 593, name: 'Jellicent', types: ['water','ghost'], stats: [100,60,70,85,105,60], abilities: ['Water Absorb','Cursed Body'], evo: 'Từ Frillish (Lv 40)', build: 'Scald / Surf, Shadow Ball, Ice Beam / Energy Ball, Recover' },
  { id: 365, name: 'Walrein', types: ['ice','water'], stats: [110,80,90,95,90,65], abilities: ['Thick Fat','Ice Body'], evo: 'Từ Spheal (Lv 32 → Sealeo → Lv 44)', build: 'Surf, Ice Beam, Signal Beam, Encore / Body Slam' },
  { id: 472, name: 'Gliscor', types: ['ground','flying'], stats: [75,95,125,45,75,95], abilities: ['Hyper Cutter','Sand Veil'], evo: 'Gligar cầm Razor Fang (Route 11 / Battle Subway) lên cấp BAN ĐÊM', build: 'Earthquake, Acrobatics, X-Scissor / Ice Fang, Swords Dance / Roost' },
  { id: 625, name: 'Bisharp', types: ['dark','steel'], stats: [65,125,100,60,70,70], abilities: ['Defiant','Inner Focus'], evo: 'Từ Pawniard (Lv 52 — Route 9)', build: 'Iron Head, Night Slash / Sucker Punch, Brick Break, Swords Dance' },
  { id: 131, name: 'Lapras', types: ['water','ice'], stats: [130,85,80,85,95,60], abilities: ['Water Absorb','Shell Armor'], evo: 'Không tiến hóa (5% nước gợn sóng dưới Village Bridge!)', build: 'Surf, Ice Beam, Thunderbolt, Psychic / Body Slam' },
  { id: 620, name: 'Mienshao', types: ['fighting'], stats: [65,125,60,95,60,105], abilities: ['Regenerator','Inner Focus'], evo: 'Từ Mienfoo (Lv 50)', build: 'Hi Jump Kick / Drain Punch, U-turn, Fake Out, Stone Edge / Acrobatics' },
  { id: 334, name: 'Altaria', types: ['dragon','flying'], stats: [75,70,90,70,105,80], abilities: ['Natural Cure'], evo: 'Từ Swablu (Lv 35)', build: 'Dragon Dance, Dragon Claw, Earthquake, Roost / Fly' },
  { id: 621, name: 'Druddigon', types: ['dragon'], stats: [77,120,90,60,90,48], abilities: ['Rough Skin','Sheer Force'], evo: 'Không tiến hóa', build: 'Dragon Claw / Outrage, Crunch, Fire Punch / Superpower, Rock Slide' },

  // Stage 8 & 9: Late game, Legendaries, E4 & Champion Iris
  { id: 321, name: 'Wailord', types: ['water'], stats: [170,90,45,90,45,60], abilities: ['Water Veil','Oblivious'], evo: 'Từ Wailmer (Lv 40)', build: 'Water Spout / Surf, Ice Beam, Bounce, Heavy Slam' },
  { id: 565, name: 'Carracosta', types: ['water','rock'], stats: [74,108,133,83,65,32], abilities: ['Solid Rock','Sturdy'], evo: 'Từ Tirtouga (Lv 37)', build: 'Shell Smash, Waterfall / Aqua Jet, Rock Slide, Earthquake / Crunch' },
  { id: 638, name: 'Cobalion', types: ['steel','fighting'], stats: [91,90,129,90,72,108], abilities: ['Justified'], evo: 'Huyền thoại tĩnh Lv 45 tại Route 13', build: 'Sacred Sword, Iron Head, Swords Dance, X-Scissor / Volt Switch' },
  { id: 639, name: 'Terrakion', types: ['rock','fighting'], stats: [91,129,90,72,90,108], abilities: ['Justified'], evo: 'Huyền thoại tĩnh Lv 45 tại Route 22 (Cực mạnh đánh E4 & Iris!)', build: 'Close Combat / Sacred Sword, Rock Slide / Stone Edge, X-Scissor, Swords Dance' },
  { id: 640, name: 'Virizion', types: ['grass','fighting'], stats: [91,90,72,90,129,108], abilities: ['Justified'], evo: 'Huyền thoại tĩnh Lv 45 tại Route 11', build: 'Leaf Blade / Giga Drain, Sacred Sword, Calm Mind / Swords Dance, Stone Edge' },
  { id: 221, name: 'Piloswine', types: ['ice','ground'], stats: [100,100,80,60,60,50], abilities: ['Oblivious','Snow Cloak'], evo: 'Học AncientPower (Move Relearner ở PWT - 1 Heart Scale) rồi lên 1 cấp → Mamoswine!', build: 'Ice Shard, Earthquake, Icicle Crash' },
  { id: 473, name: 'Mamoswine', types: ['ice','ground'], stats: [110,130,80,70,60,80], abilities: ['Oblivious','Snow Cloak'], evo: 'Cấp cuối (Khắc tinh số 1 của Champion Iris!)', build: 'Earthquake, Icicle Crash / Blizzard, Ice Shard (ưu tiên đánh trước Haxorus/Hydreigon!), Stone Edge' },
  { id: 215, name: 'Sneasel', types: ['dark','ice'], stats: [55,95,55,35,75,115], abilities: ['Inner Focus','Keen Eye'], evo: 'Cầm Razor Claw (Giant Chasm / PWT) lên cấp BAN ĐÊM → Weavile', build: 'Ice Punch, Night Slash, Ice Shard, Brick Break' },
  { id: 461, name: 'Weavile', types: ['dark','ice'], stats: [70,120,65,45,85,125], abilities: ['Pressure'], evo: 'Cấp cuối (Tốc 125 — outspeed gần như toàn bộ E4 & Iris!)', build: 'Ice Punch (Red Shard), Night Slash, Ice Shard, Brick Break / Low Kick' },
  { id: 375, name: 'Metang', types: ['steel','psychic'], stats: [60,75,100,55,80,50], abilities: ['Clear Body'], evo: 'Lv 45 → Metagross (Giant Chasm — tỉ lệ bắt rất thấp, đem Ultra/Dusk Ball + Sleep!)', build: 'Meteor Mash, Zen Headbutt, Agility, Bullet Punch' },
  { id: 376, name: 'Metagross', types: ['steel','psychic'], stats: [80,135,130,95,90,70], abilities: ['Clear Body'], evo: 'Cấp cuối (Pseudo-Legendary cực trâu ở Gen 5!)', build: 'Meteor Mash, Zen Headbutt, Earthquake, Ice Punch / Agility' },
  { id: 635, name: 'Hydreigon', types: ['dark','dragon'], stats: [92,105,90,125,90,98], abilities: ['Levitate'], evo: 'Từ Zweilous ở Lv 64 (Victory Road)', build: 'Dragon Pulse, Dark Pulse, Flamethrower, Surf / Focus Blast' },
  { id: 623, name: 'Golurk', types: ['ground','ghost'], stats: [89,124,80,55,80,55], abilities: ['Iron Fist','Klutz'], evo: 'Từ Golett (Lv 43 — Victory Road)', build: 'Earthquake, Shadow Punch (boost Iron Fist!), Ice Punch / Drain Punch, Fly (!)' },
  { id: 518, name: 'Musharna', types: ['psychic'], stats: [116,55,85,107,95,29], abilities: ['Synchronize','Forewarn'], evo: 'Từ Munna + Moon Stone', build: 'Psychic, Shadow Ball, Calm Mind, Moonlight' },
  { id: 538, name: 'Throh', types: ['fighting'], stats: [120,100,85,30,85,45], abilities: ['Guts','Inner Focus'], evo: 'Không tiến hóa', build: 'Storm Throw, Bulk Up, Payback, Earthquake / Rock Slide' },
  { id: 539, name: 'Sawk', types: ['fighting'], stats: [75,125,75,30,75,85], abilities: ['Sturdy','Inner Focus'], evo: 'Không tiến hóa', build: 'Close Combat / Brick Break, Rock Slide, Payback, Bulk Up' },
  { id: 534, name: 'Conkeldurr', types: ['fighting'], stats: [105,140,95,55,65,45], abilities: ['Guts','Sheer Force'], evo: 'Từ Gurdurr (Trade)', build: 'Drain Punch / Hammer Arm, Rock Slide, Payback / Ice Punch, Bulk Up' },
  { id: 567, name: 'Archeops', types: ['rock','flying'], stats: [75,140,65,112,65,110], abilities: ['Defeatist'], evo: 'Từ Archen (Lv 37)', build: 'Acrobatics, Rock Slide, Earthquake, U-turn / Dragon Claw' },
  { id: 606, name: 'Beheeyem', types: ['psychic'], stats: [75,75,75,125,95,40], abilities: ['Telepathy','Synchronize'], evo: 'Từ Elgyem (Lv 42)', build: 'Psychic, Thunderbolt, Shadow Ball, Recover / Calm Mind' },
  { id: 537, name: 'Seismitoad', types: ['water','ground'], stats: [105,85,75,85,75,74], abilities: ['Swift Swim','Poison Touch'], evo: 'Từ Palpitoad (Lv 36)', build: 'Surf / Muddy Water, Earthquake / Earth Power, Sludge Wave, Drain Punch' },
  { id: 454, name: 'Toxicroak', types: ['poison','fighting'], stats: [83,106,65,86,65,85], abilities: ['Anticipation','Dry Skin'], evo: 'Từ Croagunk (Lv 37)', build: 'Drain Punch, Poison Jab, Sucker Punch, Ice Punch / Swords Dance' },
  { id: 646, name: 'Kyurem', types: ['dragon','ice'], stats: [125,130,90,130,90,95], abilities: ['Pressure'], evo: 'Post-game Giant Chasm (hợp thể với Reshiram bằng DNA Splicers → White Kyurem!)', build: 'Ice Beam / Ice Burn, Dragon Pulse, Earth Power, Focus Blast' },

  // Challenge Mode, Rival, Admins & Post-game Boss Pokemon
  { id: 88,  name: 'Grimer', types: ['poison'], stats: [80,80,50,40,50,25], abilities: ['Stench','Sticky Hold'], evo: 'Lv 38 → Muk', build: 'Poison Jab, Shadow Sneak, Minimize, Curse' },
  { id: 616, name: 'Shelmet', types: ['bug'], stats: [50,40,85,40,65,25], abilities: ['Hydration','Shell Armor'], evo: 'Trade với Karrablast → Accelgor', build: 'Struggle Bug, Acid, Yawn, Recover' },
  { id: 588, name: 'Karrablast', types: ['bug'], stats: [50,75,45,40,45,60], abilities: ['Swarm','Shed Skin'], evo: 'Trade với Shelmet → Escavalier', build: 'Megahorn, X-Scissor, Aerial Ace' },
  { id: 95,  name: 'Onix', types: ['rock','ground'], stats: [35,45,160,30,45,70], abilities: ['Rock Head','Sturdy'], evo: 'Trade cầm Metal Coat → Steelix', build: 'Rock Slide, Bulldoze, Stealth Rock' },
  { id: 226, name: 'Mantine', types: ['water','flying'], stats: [65,40,70,80,140,70], abilities: ['Swift Swim','Water Absorb'], evo: 'Từ Mantyke (có Remoraid trong team)', build: 'Scald, Air Slash, Ice Beam, Roost' },
  { id: 429, name: 'Mismagius', types: ['ghost'], stats: [60,60,60,105,105,105], abilities: ['Levitate'], evo: 'Từ Misdreavus + Dusk Stone', build: 'Shadow Ball, Thunderbolt, Psychic, Calm Mind' },
  { id: 65,  name: 'Alakazam', types: ['psychic'], stats: [55,50,45,135,85,120], abilities: ['Synchronize','Inner Focus'], evo: 'Từ Kadabra (Trade)', build: 'Psychic, Focus Blast, Shadow Ball, Energy Ball' },
  { id: 615, name: 'Cryogonal', types: ['ice'], stats: [70,50,30,95,135,105], abilities: ['Levitate'], evo: 'Không tiến hóa (Def vật lý 30 cực mỏng!)', build: 'Ice Beam, Flash Cannon, Recover, Rapid Spin' },
  { id: 359, name: 'Absol', types: ['dark'], stats: [65,130,60,75,60,75], abilities: ['Pressure','Super Luck'], evo: 'Không tiến hóa', build: 'Night Slash, Sucker Punch, Psycho Cut, Superpower' },
  { id: 624, name: 'Pawniard', types: ['dark','steel'], stats: [45,85,70,40,40,60], abilities: ['Defiant','Inner Focus'], evo: 'Lv 52 → Bisharp (Route 9)', build: 'Night Slash, Iron Head, Brick Break' },
  { id: 626, name: 'Bouffalant', types: ['normal'], stats: [95,110,95,40,95,55], abilities: ['Reckless','Sap Sipper'], evo: 'Không tiến hóa (Route 23)', build: 'Head Charge, Earthquake, Wild Charge, Megahorn' },
  { id: 516, name: 'Simipour', types: ['water'], stats: [75,98,63,98,63,101], abilities: ['Gluttony'], evo: 'Từ Panpour + Water Stone', build: 'Scald, Ice Beam, Crunch, Acrobatics' },
  { id: 514, name: 'Simisear', types: ['fire'], stats: [75,98,63,98,63,101], abilities: ['Gluttony'], evo: 'Từ Pansear + Fire Stone', build: 'Flamethrower, Crunch, Acrobatics, Focus Blast' },
  { id: 512, name: 'Simisage', types: ['grass'], stats: [75,98,63,98,63,101], abilities: ['Gluttony'], evo: 'Từ Pansage + Leaf Stone', build: 'Seed Bomb, Crunch, Acrobatics, Brick Break' },
  { id: 442, name: 'Spiritomb', types: ['ghost','dark'], stats: [50,92,108,92,108,35], abilities: ['Pressure'], evo: 'Không tiến hóa (Gen 5: KHÔNG CÓ ĐIỂM YẾU vì chưa có hệ Tiên!)', build: 'Shadow Ball, Dark Pulse, Psychic, Sucker Punch' },
  { id: 350, name: 'Milotic', types: ['water'], stats: [95,60,79,100,125,81], abilities: ['Marvel Scale'], evo: 'Từ Feebas (Trade cầm Prism Scale)', build: 'Surf, Ice Beam, Dragon Pulse, Recover' },
  { id: 468, name: 'Togekiss', types: ['normal','flying'], stats: [85,50,95,120,115,80], abilities: ['Hustle','Serene Grace'], evo: 'Gen 5: Hệ Thường/Bay (chưa có Tiên!)', build: 'Air Slash (60% flinch với Serene Grace!), Aura Sphere, Roost' },
  { id: 471, name: 'Glaceon', types: ['ice'], stats: [65,60,110,130,95,65], abilities: ['Snow Cloak'], evo: 'Eevee lên cấp cạnh Ice Rock (Twist Mountain)', build: 'Ice Beam, Shadow Ball, Water Pulse, Signal Beam' },
  { id: 445, name: 'Garchomp', types: ['dragon','ground'], stats: [108,130,95,80,85,102], abilities: ['Sand Veil'], evo: 'Từ Gabite Lv 48 (Sợ Băng 4x!)', build: 'Earthquake, Dragon Rush / Outrage, Brick Break, Stone Edge' },
  { id: 617, name: 'Accelgor', types: ['bug'], stats: [80,70,40,100,60,145], abilities: ['Hydration','Sticky Hold'], evo: 'Từ Shelmet (Tốc độ 145 siêu nhanh!)', build: 'Bug Buzz, Focus Blast, Giga Drain, Recover' },
  { id: 589, name: 'Escavalier', types: ['bug','steel'], stats: [70,135,105,60,105,20], abilities: ['Swarm','Shell Armor'], evo: 'Từ Karrablast (Chỉ sợ Lửa 4x!)', build: 'Megahorn, Iron Head, Swords Dance, Reversal' },
  { id: 643, name: 'Reshiram', types: ['dragon','fire'], stats: [100,120,100,150,120,90], abilities: ['Turboblaze'], evo: 'Huyền thoại White 2 (Post-game Dragonspiral Tower!)', build: 'Blue Flare / Fusion Flare, Dragon Pulse, Earth Power, Psychic' },
  { id: 644, name: 'Zekrom', types: ['dragon','electric'], stats: [100,150,120,120,100,90], abilities: ['Teravolt'], evo: 'Huyền thoại Black 2', build: 'Bolt Strike / Fusion Bolt, Dragon Claw, Crunch, Hone Claws' },
  { id: 380, name: 'Latias', types: ['dragon','psychic'], stats: [80,80,90,110,130,110], abilities: ['Levitate'], evo: 'Huyền thoại độc quyền White 2 (Post-game Dreamyard Lv 68!)', build: 'Draco Meteor / Dragon Pulse, Psychic / Psyshock, Surf, Calm Mind / Recover' },
  { id: 149, name: 'Dragonite', types: ['dragon','flying'], stats: [91,134,95,100,100,80], abilities: ['Inner Focus','Multiscale'], evo: 'Từ Dragonair Lv 55 (Thắng Benga nhận Shiny Dratini ở White 2!)', build: 'Dragon Dance, Outrage / Dragon Claw, Fire Punch / Earthquake, ExtremeSpeed' },
  { id: 479, spriteId: 10009, name: 'Rotom-Wash', types: ['electric','water'], stats: [50,65,107,105,107,86], abilities: ['Levitate'], evo: 'Đổi dạng Rotom tại tầng hầm Shopping Mall Nine (Chỉ sợ duy nhất hệ Cỏ!)', build: 'Hydro Pump, Thunderbolt / Volt Switch, Will-O-Wisp, Pain Split' }
];

// Gen 5 type restoration map for Pokemon that gained/changed to Fairy in Gen 6+
window.W2_GEN5_TYPE_OVERRIDES = {
  35: ['normal'], 36: ['normal'], 39: ['normal'], 40: ['normal'], // Clefairy/Jigglypuff lines
  122: ['psychic'], 173: ['normal'], 174: ['normal'], 175: ['normal'], 176: ['normal','flying'],
  183: ['water'], 184: ['water'], 209: ['normal'], 210: ['normal'], 280: ['psychic'],
  281: ['psychic'], 282: ['psychic'], 298: ['normal'], 303: ['steel'], 439: ['psychic'],
  468: ['normal','flying'], 546: ['grass'], 547: ['grass']
};

window.W2PokemonDB = {
  _byName: {},
  _byNorm: {},
  _byId: {},
  _formsBySpecies: {},
  _all: [],
  _apiCache: {},

  _norm(str) {
    return String(str || '').trim().toLowerCase().replace(/[^a-z0-9]/g, '');
  },

  _levenshtein(a, b) {
    const m = a.length;
    const n = b.length;
    if (m === 0) return n;
    if (n === 0) return m;
    let prev = new Array(n + 1);
    let curr = new Array(n + 1);
    for (let j = 0; j <= n; j++) prev[j] = j;
    for (let i = 1; i <= m; i++) {
      curr[0] = i;
      const ca = a.charCodeAt(i - 1);
      for (let j = 1; j <= n; j++) {
        const cost = ca === b.charCodeAt(j - 1) ? 0 : 1;
        curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
      }
      const tmp = prev; prev = curr; curr = tmp;
    }
    return prev[n];
  },

  _isSubseq(needle, hay) {
    let i = 0;
    for (let j = 0; j < hay.length && i < needle.length; j++) {
      if (hay.charCodeAt(j) === needle.charCodeAt(i)) i++;
    }
    return i === needle.length;
  },

  _register(p, overwriteId = true) {
    const key = p.name.toLowerCase();
    const nKey = this._norm(p.name);
    this._byName[key] = p;
    if (nKey) this._byNorm[nKey] = p;
    if (overwriteId && !p.spriteId) this._byId[p.id] = p;
  },

  init() {
    const baseLabels = window.W2_BASE_FORM_LABELS || {};
    this._formsBySpecies = {};

    // 1. Load complete offline Gen 1-5 Pokedex (all 649 base species)
    if (Array.isArray(window.W2_POKEDEX_649)) {
      for (const row of window.W2_POKEDEX_649) {
        const p = {
          id: row[0],
          name: row[1],
          formLabel: baseLabels[row[0]] || '',
          types: row[2],
          stats: row[3],
          abilities: row[4] && row[4].length ? row[4] : ['—']
        };
        this._register(p, true);
        if (baseLabels[row[0]]) {
          this._formsBySpecies[row[0]] = [p];
        }
      }
    }

    // 2. Load all 24 official Gen 1-5 Alternate Forms (10001..10024)
    if (Array.isArray(window.W2_FORMS_GEN5)) {
      for (const row of window.W2_FORMS_GEN5) {
        const [speciesId, spriteId, name, formLabel, types, stats, abilities] = row;
        const p = {
          id: speciesId,
          spriteId,
          name,
          formLabel,
          types,
          stats,
          abilities: abilities && abilities.length ? abilities : ['—']
        };
        this.FORM_SPRITE_IDS[name.toLowerCase()] = spriteId;
        this._register(p, false);
        if (!this._formsBySpecies[speciesId]) {
          const base = this._byId[speciesId];
          this._formsBySpecies[speciesId] = base ? [base] : [];
        }
        this._formsBySpecies[speciesId].push(p);
      }
    }

    // 3. Overlay curated White 2 entries (preserving Vietnamese evo/build guides & special forms like Rotom-Wash)
    for (const p of window.W2_POKEMON_LIST) {
      const existing = p.spriteId
        ? this._byName[p.name.toLowerCase()]
        : this._byId[p.id];
      const merged = existing
        ? {
            ...existing,
            ...p,
            formLabel: p.formLabel || existing.formLabel || '',
            abilities: p.abilities && p.abilities.length ? p.abilities : existing.abilities
          }
        : p;
      this._register(merged, !p.spriteId);
      if (this._formsBySpecies[merged.id]) {
        const arr = this._formsBySpecies[merged.id];
        const idx = arr.findIndex(f => (f.spriteId || f.id) === (merged.spriteId || merged.id));
        if (idx >= 0) arr[idx] = merged;
      }
    }

    // 4. Load cached alternate forms from PokéAPI
    try {
      const cached = localStorage.getItem('pkmn_w2_pokeapi_cache');
      if (cached) {
        this._apiCache = JSON.parse(cached);
        for (const p of Object.values(this._apiCache)) {
          if (p && p.name && !this._byName[p.name.toLowerCase()]) {
            this._register(p, false);
          }
        }
      }
    } catch (_) {}
    this._all = Object.values(this._byName).sort((a, b) => a.id - b.id || (a.spriteId || 0) - (b.spriteId || 0));
  },

  getForms(speciesId) {
    const arr = this._formsBySpecies[Number(speciesId)];
    return Array.isArray(arr) && arr.length > 1 ? arr : [];
  },

  FORM_SPRITE_IDS: {
    'rotom-wash': 10009,
    'white kyurem': 10023,
    'kyurem-white': 10023,
    'black kyurem': 10022,
    'kyurem-black': 10022
  },

  getSpriteUrl(id, name = '') {
    const formId = name ? this.FORM_SPRITE_IDS[String(name).trim().toLowerCase()] : null;
    return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${formId || id}.png`;
  },

  findLocal(query) {
    if (!query) return null;
    const raw = String(query).trim();
    const q = raw.toLowerCase();
    if (this._byName[q]) return this._byName[q];
    const numMatch = raw.match(/^#?(\d+)$/);
    if (numMatch && this._byId[Number(numMatch[1])]) return this._byId[Number(numMatch[1])];
    const nq = this._norm(q);
    if (nq && this._byNorm[nq]) return this._byNorm[nq];
    if (!nq) return null;
    return this._all.find(p => this._norm(p.name).startsWith(nq))
      || this._all.find(p => this._norm(p.name).includes(nq))
      || null;
  },

  searchLocal(query, limit = 12) {
    const raw = String(query || '').trim();
    if (!raw) return window.W2_POKEMON_LIST.slice(0, limit);
    const q = raw.toLowerCase();
    const numMatch = raw.match(/^#?(\d+)$/);

    if (numMatch) {
      const digits = numMatch[1];
      const exactId = Number(digits);
      return this._all
        .filter(p => String(p.id).startsWith(digits))
        .sort((a, b) => (a.id === exactId ? -1 : b.id === exactId ? 1 : a.id - b.id))
        .slice(0, limit);
    }

    const nq = this._norm(q);
    if (!nq) return [];
    const maxDist = nq.length >= 6 ? 2 : 1;
    const scored = [];

    for (const p of this._all) {
      const nn = this._norm(p.name);
      let score = -1;

      if (nn === nq) {
        score = 0;
      } else if (nn.startsWith(nq)) {
        score = 10 + (nn.length - nq.length) * 0.05;
      } else {
        const idx = nn.indexOf(nq);
        if (idx !== -1) {
          score = 25 + idx + (nn.length - nq.length) * 0.05;
        } else if (nq.length >= 3) {
          const fullDist = this._levenshtein(nq, nn);
          const prefA = nn.slice(0, nq.length);
          const prefB = nn.slice(0, Math.min(nn.length, nq.length + 1));
          const prefDist = Math.min(this._levenshtein(nq, prefA), this._levenshtein(nq, prefB));
          const sameStart = nn[0] === nq[0];

          if (fullDist <= maxDist && (sameStart || fullDist <= 1)) {
            score = 50 + fullDist * 14 + Math.abs(nn.length - nq.length);
          } else if (sameStart && prefDist <= 1 && nn.length >= nq.length) {
            score = 68 + prefDist * 12 + (nn.length - nq.length) * 0.5;
          } else if (sameStart && this._isSubseq(nq, nn) && nn.length - nq.length <= 4) {
            score = 84 + (nn.length - nq.length) * 3;
          }
        }
      }

      if (score >= 0) {
        // Slight preference for curated White 2 species on exact ties
        const curatedBonus = p.build ? -0.02 : 0;
        scored.push({ p, score: score + curatedBonus });
      }
    }

    scored.sort((a, b) => a.score - b.score || a.p.id - b.p.id);
    return scored.slice(0, limit).map(x => x.p);
  },

  normalizePokeApiSlug(query) {
    let s = String(query || '').trim().toLowerCase();
    if (/^\d+$/.test(s)) return s;
    s = s
      .replace(/♀/g, '-f')
      .replace(/♂/g, '-m')
      .replace(/['’]/g, '')
      .replace(/\.\s+/g, '-')
      .replace(/\./g, '')
      .replace(/[\s_]+/g, '-')
      .replace(/[^a-z0-9-]/g, '')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '');

    const aliases = {
      'nidoranf': 'nidoran-f',
      'nidoranm': 'nidoran-m',
      'mrmime': 'mr-mime',
      'mimejr': 'mime-jr',
      'deoxys': 'deoxys-normal',
      'wormadam': 'wormadam-plant',
      'giratina': 'giratina-altered',
      'shaymin': 'shaymin-land',
      'basculin': 'basculin-red-striped',
      'darmanitan': 'darmanitan-standard',
      'tornadus': 'tornadus-incarnate',
      'thundurus': 'thundurus-incarnate',
      'landorus': 'landorus-incarnate',
      'keldeo': 'keldeo-ordinary',
      'meloetta': 'meloetta-aria'
    };
    return aliases[s] || s;
  },

  async fetchFromPokeAPI(query) {
    const raw = String(query || '').trim();
    const qLow = raw.toLowerCase();
    const nq = this._norm(qLow);
    const numMatch = raw.match(/^#?(\d+)$/);

    // 1. Instant offline lookup for all 649 Gen 1-5 Pokemon (exact name, normalized name, or #ID)
    if (this._byName[qLow]) return this._byName[qLow];
    if (numMatch && this._byId[Number(numMatch[1])]) return this._byId[Number(numMatch[1])];
    if (nq && this._byNorm[nq]) return this._byNorm[nq];

    // If query has no hyphen (not an alternate form like rotom-heat), check fuzzy local match first!
    const topFuzzy = this.searchLocal(raw, 1)[0] || null;
    if (topFuzzy && !raw.includes('-')) return topFuzzy;

    const slug = this.normalizePokeApiSlug(query);
    if (!slug) return topFuzzy;
    if (this._apiCache[slug]) return this._apiCache[slug];

    try {
      const res = await fetch(`https://pokeapi.co/api/v2/pokemon/${slug}`);
      if (!res.ok) return topFuzzy;
      const data = await res.json();
      if (data.id > 649 && data.id < 10000) {
        return { error: `${data.name} thuộc Gen 6+ (không có trong Pokémon White 2 — chỉ tới #649 Genesect).` };
      }
      let types = data.types
        .sort((a, b) => a.slot - b.slot)
        .map(t => t.type.name)
        .filter(t => window.W2_TYPE_META[t]);

      if (window.W2_GEN5_TYPE_OVERRIDES[data.id]) {
        types = window.W2_GEN5_TYPE_OVERRIDES[data.id];
      }
      if (types.length === 0) types = ['normal'];

      const stats = data.stats.map(s => s.base_stat);
      const abilities = data.abilities
        .filter(a => !a.is_hidden)
        .map(a => a.ability.name.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase()));

      const formattedName = data.name.charAt(0).toUpperCase() + data.name.slice(1);
      const record = {
        id: data.id,
        name: formattedName,
        types,
        stats,
        abilities: abilities.length ? abilities : ['—'],
        evo: 'Tra cứu tự động từ PokéAPI (đã quy đổi hệ chuẩn Gen 5)',
        build: 'Gợi ý: Kết hợp chiêu STAB theo hệ + chiêu phủ khắc hệ từ TM / Shard Move Tutor.',
        fromApi: true
      };

      this._apiCache[slug] = record;
      this._register(record, false);
      this._all = Object.values(this._byName).sort((a, b) => a.id - b.id || a.name.localeCompare(b.name));
      try {
        localStorage.setItem('pkmn_w2_pokeapi_cache', JSON.stringify(this._apiCache));
      } catch (_) {}
      return record;
    } catch (_) {
      return topFuzzy;
    }
  }
};

window.W2PokemonDB.init();
