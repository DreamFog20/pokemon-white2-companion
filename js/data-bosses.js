// ============================================================================
// Pokémon White 2 (Normal Mode) — Complete Boss Database
// 8 Gym Leaders + Colress + Ghetsis + 4 Elite Four + Champion Iris
// ============================================================================

window.W2_STAGES = [
  { stage: 1, short: 'Gym 1', label: 'Trước Gym 1: Cheren (Normal — Lv 13)', cap: 13 },
  { stage: 2, short: 'Gym 2', label: 'Trước Gym 2: Roxie (Poison — Lv 18)', cap: 18 },
  { stage: 3, short: 'Gym 3', label: 'Trước Gym 3: Burgh (Bug — Lv 24)', cap: 24 },
  { stage: 4, short: 'Gym 4', label: 'Trước Gym 4: Elesa (Electric — Lv 30)', cap: 30 },
  { stage: 5, short: 'Gym 5', label: 'Trước Gym 5: Clay (Ground — Lv 33)', cap: 33 },
  { stage: 6, short: 'Gym 6', label: 'Trước Gym 6: Skyla (Flying — Lv 39)', cap: 39 },
  { stage: 7, short: 'Gym 7', label: 'Trước Gym 7: Drayden (Dragon — Lv 48)', cap: 48 },
  { stage: 8, short: 'Gym 8', label: 'Trước Gym 8: Marlon (Water — Lv 51)', cap: 51 },
  { stage: 9, short: 'League', label: 'Giant Chasm & Pokémon League (Lv 50–59)', cap: 59 }
];

window.W2_BOSSES = [
  {
    id: 'gym1-cheren',
    stage: 1,
    category: 'Gym 1',
    name: 'Cheren',
    city: 'Aspertia City',
    specialty: 'normal',
    badge: 'Basic Badge',
    reward: 'TM83 Work Up',
    levelCap: 13,
    strategy: 'Cẩn thận Work Up (tăng Atk & SpA) — đừng để Lillipup buff quá 2 lần! Nếu bắt được Riolu ở Floccesy Ranch (5%) hoặc dùng Pokémon hệ Đấu sĩ / hạ Atk bằng Growl / Leer thì qua rất nhẹ. Nhớ trang bị Oran Berry.',
    team: [
      { id: 504, name: 'Patrat', level: 11, types: ['normal'], ability: 'Keen Eye', item: null, moves: ['Work Up', 'Bite', 'Tackle', 'Detect'], moveTypes: ['normal', 'dark'] },
      { id: 506, name: 'Lillipup', level: 13, types: ['normal'], ability: 'Vital Spirit', item: 'Oran Berry', moves: ['Work Up', 'Bite', 'Tackle', 'Helping Hand'], moveTypes: ['normal', 'dark'] }
    ]
  },
  {
    id: 'gym2-roxie',
    stage: 2,
    category: 'Gym 2',
    name: 'Roxie',
    city: 'Virbank City',
    specialty: 'poison',
    badge: 'Toxic Badge',
    reward: 'TM09 Venoshock',
    levelCap: 18,
    strategy: 'Magnemite bắt ngay tại Virbank Complex (25%) là "vũ khí hủy diệt" Gym này vì hệ Thép MIỄN NHIỄM Độc! Đừng dùng chiêu Đất đánh Koffing vì nó có Levitate. Chuẩn bị Pecha Berry giải độc để tránh bị Venoshock nhân đôi sát thương.',
    team: [
      { id: 109, name: 'Koffing', level: 16, types: ['poison'], ability: 'Levitate', item: null, moves: ['Venoshock', 'Assurance', 'Tackle', 'Smog'], moveTypes: ['poison', 'dark', 'normal'] },
      { id: 544, name: 'Whirlipede', level: 18, types: ['bug', 'poison'], ability: 'Poison Point', item: 'Pecha Berry', moves: ['Venoshock', 'Poison Sting', 'Protect', 'Rollout'], moveTypes: ['poison', 'rock'] }
    ]
  },
  {
    id: 'gym3-burgh',
    stage: 3,
    category: 'Gym 3',
    name: 'Burgh',
    city: 'Castelia City',
    specialty: 'bug',
    badge: 'Insect Badge',
    reward: 'TM76 Struggle Bug',
    levelCap: 24,
    strategy: 'Growlithe (Virbank Complex — bản White 2 không có Magby!) và Zubat (Castelia Sewers, kháng 4x Bug/Grass!) xử cực ngọt Swadloon & Leavanny (cả hai đều sợ Lửa & Bay 4x!). Riêng Dwebble (Bug/Rock) KHÔNG sợ Lửa và có Rock Tomb — đổi hệ Nước / Thép / Đấu sĩ ra xử nó!',
    team: [
      { id: 541, name: 'Swadloon', level: 22, types: ['bug', 'grass'], ability: 'Leaf Guard', item: null, moves: ['Struggle Bug', 'Razor Leaf', 'String Shot', 'Protect'], moveTypes: ['bug', 'grass'] },
      { id: 557, name: 'Dwebble', level: 22, types: ['bug', 'rock'], ability: 'Sturdy', item: null, moves: ['Smack Down', 'Feint Attack', 'Rock Tomb', 'Protect'], moveTypes: ['rock', 'dark'] },
      { id: 542, name: 'Leavanny', level: 24, types: ['bug', 'grass'], ability: 'Swarm', item: 'Sitrus Berry', moves: ['Struggle Bug', 'Razor Leaf', 'String Shot', 'Cut'], moveTypes: ['bug', 'grass', 'normal'] }
    ]
  },
  {
    id: 'gym4-elesa',
    stage: 4,
    category: 'Gym 4',
    name: 'Elesa',
    city: 'Nimbasa City',
    specialty: 'electric',
    badge: 'Bolt Badge',
    reward: 'TM72 Volt Switch',
    levelCap: 30,
    strategy: 'Cả 3 con đều có Volt Switch liên tục đổi người! Pokémon hệ Đất (Sandile, Trapinch, Drilbur) chặn đứng Volt Switch — nhưng lưu ý Emolga là Điện/Bay (miễn nhiễm Đất!) nên cần chiêu hệ Đá (Rock Tomb / Rock Slide) để đập Emolga. Cẩn thận Zebstrika có Flame Charge (Lửa)!',
    team: [
      { id: 587, name: 'Emolga', level: 28, types: ['electric', 'flying'], ability: 'Static', item: null, moves: ['Volt Switch', 'Quick Attack', 'Pursuit', 'Electro Ball'], moveTypes: ['electric', 'normal', 'dark'] },
      { id: 180, name: 'Flaaffy', level: 28, types: ['electric'], ability: 'Static', item: null, moves: ['Volt Switch', 'Take Down', 'Thunder Wave', 'Electro Ball'], moveTypes: ['electric', 'normal'] },
      { id: 523, name: 'Zebstrika', level: 30, types: ['electric'], ability: 'Motor Drive', item: 'Sitrus Berry', moves: ['Volt Switch', 'Flame Charge', 'Quick Attack', 'Pursuit'], moveTypes: ['electric', 'fire', 'normal', 'dark'] }
    ]
  },
  {
    id: 'gym5-clay',
    stage: 5,
    category: 'Gym 5',
    name: 'Clay',
    city: 'Driftveil City',
    specialty: 'ground',
    badge: 'Quake Badge',
    reward: 'TM78 Bulldoze',
    levelCap: 33,
    strategy: 'Boss rất mạnh ở giữa game! Excadrill (Đất/Thép) đánh cực rát với Drill Run & Rock Slide và tốc độ cao. Dùng hệ Nước (Samurott, Azumarill Huge Power, Vaporeon, Ducklett), hệ Cỏ (Lilligant Quiver Dance, Serperior, Roserade) hoặc hệ Đấu sĩ / Lửa cho Excadrill.',
    team: [
      { id: 552, name: 'Krokorok', level: 31, types: ['ground', 'dark'], ability: 'Intimidate', item: null, moves: ['Bulldoze', 'Crunch', 'Sand Tomb', 'Torment'], moveTypes: ['ground', 'dark'] },
      { id: 28,  name: 'Sandslash', level: 31, types: ['ground'], ability: 'Sand Veil', item: null, moves: ['Bulldoze', 'Crush Claw', 'Rollout', 'Swift'], moveTypes: ['ground', 'normal', 'rock'] },
      { id: 530, name: 'Excadrill', level: 33, types: ['ground', 'steel'], ability: 'Sand Force', item: 'Sitrus Berry', moves: ['Drill Run', 'Rock Slide', 'Slash', 'Hone Claws'], moveTypes: ['ground', 'rock', 'normal'] }
    ]
  },
  {
    id: 'gym6-skyla',
    stage: 6,
    category: 'Gym 6',
    name: 'Skyla',
    city: 'Mistralton City',
    specialty: 'flying',
    badge: 'Jet Badge',
    reward: 'TM62 Acrobatics',
    levelCap: 39,
    strategy: 'Hệ Điện (Magnezone, Ampharos, Jolteon, Galvantula, Electabuzz) càn quét sạch cả 3 con! Đặc biệt Swanna (Nước/Bay) sợ Điện 4x! Riêng Skarmory có Sturdy nên cần 2 đòn (hoặc đánh lửa/điện) và cẩn thận Swoobat có Attract (nếu Pokémon bạn khác giới tính).',
    team: [
      { id: 528, name: 'Swoobat', level: 37, types: ['psychic', 'flying'], ability: 'Unaware', item: null, moves: ['Acrobatics', 'Heart Stamp', 'Assurance', 'Attract'], moveTypes: ['flying', 'psychic', 'dark'] },
      { id: 227, name: 'Skarmory', level: 37, types: ['steel', 'flying'], ability: 'Sturdy', item: null, moves: ['Air Cutter', 'Steel Wing', 'Fury Attack', 'Agility'], moveTypes: ['flying', 'steel', 'normal'] },
      { id: 581, name: 'Swanna', level: 39, types: ['water', 'flying'], ability: 'Keen Eye', item: 'Sitrus Berry', moves: ['Air Slash', 'BubbleBeam', 'Roost', 'Feather Dance'], moveTypes: ['flying', 'water'] }
    ]
  },
  {
    id: 'gym7-drayden',
    stage: 7,
    category: 'Gym 7',
    name: 'Drayden',
    city: 'Opelucid City',
    specialty: 'dragon',
    badge: 'Legend Badge',
    reward: 'TM82 Dragon Tail',
    levelCap: 48,
    strategy: 'Gen 5 CHƯA CÓ hệ Tiên! Nên hệ Băng (Ice Beam / Ice Punch từ Driftveil Red Shard Tutor!) là vũ khí tốt nhất — Flygon sợ Băng 4x! Nhớ đừng để Haxorus nhảy Dragon Dance nhiều lần. Hệ Thép (Magnezone, Excadrill, Ferrothorn) tank chiêu Rồng rất tốt nhưng cẩn thận Earth Power của Flygon.',
    team: [
      { id: 621, name: 'Druddigon', level: 46, types: ['dragon'], ability: 'Rough Skin', item: null, moves: ['Dragon Tail', 'Night Slash', 'Revenge', 'Chip Away'], moveTypes: ['dragon', 'dark', 'fighting', 'normal'] },
      { id: 330, name: 'Flygon', level: 46, types: ['ground', 'dragon'], ability: 'Levitate', item: null, moves: ['Dragon Claw', 'Earth Power', 'Crunch', 'Screech'], moveTypes: ['dragon', 'ground', 'dark'] },
      { id: 612, name: 'Haxorus', level: 48, types: ['dragon'], ability: 'Mold Breaker', item: 'Sitrus Berry', moves: ['Dragon Claw', 'Dragon Dance', 'Assurance', 'Slash'], moveTypes: ['dragon', 'dark', 'normal'] }
    ]
  },
  {
    id: 'gym8-marlon',
    stage: 8,
    category: 'Gym 8',
    name: 'Marlon',
    city: 'Humilau City',
    specialty: 'water',
    badge: 'Wave Badge',
    reward: 'TM55 Scald',
    levelCap: 51,
    strategy: 'Hệ Cỏ (Lilligant, Roserade, Ferrothorn, Virizion, Sawsbuck) khắc toàn bộ Gym, đặc biệt Carracosta sợ Cỏ 4x! Nhớ hạ Wailord nhanh hoặc đánh nó mất máu ngay lượt đầu để Water Spout yếu đi. Cẩn thận Jellicent có Water Absorb & Scald (gây Bỏng) + Giga Drain.',
    team: [
      { id: 565, name: 'Carracosta', level: 49, types: ['water', 'rock'], ability: 'Sturdy', item: null, moves: ['Aqua Jet', 'Rock Slide', 'Crunch', 'Curse'], moveTypes: ['water', 'rock', 'dark'] },
      { id: 321, name: 'Wailord', level: 49, types: ['water'], ability: 'Water Veil', item: null, moves: ['Water Spout', 'Bounce', 'Amnesia', 'Dive'], moveTypes: ['water', 'flying'] },
      { id: 593, name: 'Jellicent', level: 51, types: ['water', 'ghost'], ability: 'Water Absorb', item: 'Sitrus Berry', moves: ['Scald', 'Shadow Ball', 'Recover', 'Giga Drain'], moveTypes: ['water', 'ghost', 'grass'] }
    ]
  },
  {
    id: 'boss-colress',
    stage: 9,
    category: 'Story Boss',
    name: 'Colress',
    city: 'Plasma Frigate (Giant Chasm)',
    specialty: 'steel',
    badge: 'Team Plasma Boss',
    reward: 'Mở đường đánh Ghetsis',
    levelCap: 52,
    strategy: '4/5 con là hệ Thép — hệ Lửa, Đất và Đấu sĩ nướng gọn cả đội! Lưu ý: Magneton cầm Eviolite khá trâu, và Klinklang cầm Air Balloon (lúc đầu miễn nhiễm Đất → gõ 1 đòn bất kỳ làm nổ bóng rồi mới Earthquake, hoặc đốt Lửa luôn!).',
    team: [
      { id: 82,  name: 'Magneton', level: 50, types: ['electric', 'steel'], ability: 'Magnet Pull', item: 'Eviolite', moves: ['Volt Switch', 'Flash Cannon', 'Tri Attack', 'Thunder Wave'], moveTypes: ['electric', 'steel', 'normal'] },
      { id: 606, name: 'Beheeyem', level: 50, types: ['psychic'], ability: 'Synchronize', item: null, moves: ['Psychic', 'Shadow Ball', 'Energy Ball', 'Thunder Wave'], moveTypes: ['psychic', 'ghost', 'grass'] },
      { id: 375, name: 'Metang', level: 50, types: ['steel', 'psychic'], ability: 'Clear Body', item: null, moves: ['Meteor Mash', 'Zen Headbutt', 'Pursuit', 'Metal Sound'], moveTypes: ['steel', 'psychic', 'dark'] },
      { id: 462, name: 'Magnezone', level: 50, types: ['electric', 'steel'], ability: 'Sturdy', item: null, moves: ['Discharge', 'Flash Cannon', 'Tri Attack', 'Thunder Wave'], moveTypes: ['electric', 'steel', 'normal'] },
      { id: 601, name: 'Klinklang', level: 52, types: ['steel'], ability: 'Plus', item: 'Air Balloon', moves: ['Shift Gear', 'Gear Grind', 'Giga Impact', 'Thunder Wave'], moveTypes: ['steel', 'normal'] }
    ]
  },
  {
    id: 'boss-ghetsis',
    stage: 9,
    category: 'Story Boss',
    name: 'Ghetsis',
    city: 'Giant Chasm',
    specialty: 'dark',
    badge: 'Team Plasma Leader',
    reward: 'Hoàn tất cốt truyện Plasma',
    levelCap: 52,
    strategy: 'Đánh ngay sau White Kyurem! Lưu ý: Seismitoad sợ Cỏ 4x, Toxicroak sợ Tâm linh 4x, Drapion CHỈ sợ Đất, Eelektross có Levitate (KHÔNG điểm yếu → cứ xả chiêu STAB mạnh nhất), còn Hydreigon cầm Life Orb cực kỳ nguy hiểm (dùng chiêu Đấu sĩ / Băng / Rồng / Bọ tốc độ cao).',
    team: [
      { id: 563, name: 'Cofagrigus', level: 50, types: ['ghost'], ability: 'Mummy', item: 'Leftovers', moves: ['Protect', 'Shadow Ball', 'Toxic', 'Psychic'], moveTypes: ['ghost', 'psychic'] },
      { id: 537, name: 'Seismitoad', level: 50, types: ['water', 'ground'], ability: 'Poison Touch', item: null, moves: ['Muddy Water', 'Sludge Wave', 'Earthquake', 'Drain Punch'], moveTypes: ['water', 'poison', 'ground', 'fighting'] },
      { id: 604, name: 'Eelektross', level: 50, types: ['electric'], ability: 'Levitate', item: null, moves: ['Thunderbolt', 'Crunch', 'Flamethrower', 'Acrobatics'], moveTypes: ['electric', 'dark', 'fire', 'flying'] },
      { id: 452, name: 'Drapion', level: 50, types: ['poison', 'dark'], ability: 'Battle Armor', item: null, moves: ['Night Slash', 'Earthquake', 'Poison Fang', 'X-Scissor'], moveTypes: ['dark', 'ground', 'poison', 'bug'] },
      { id: 454, name: 'Toxicroak', level: 50, types: ['poison', 'fighting'], ability: 'Dry Skin', item: null, moves: ['Brick Break', 'Poison Jab', 'Sucker Punch', 'Shadow Ball'], moveTypes: ['fighting', 'poison', 'dark', 'ghost'] },
      { id: 635, name: 'Hydreigon', level: 52, types: ['dark', 'dragon'], ability: 'Levitate', item: 'Life Orb', moves: ['Dragon Rush', 'Crunch', 'Rock Slide', 'Frustration'], moveTypes: ['dragon', 'dark', 'rock', 'normal'] }
    ]
  },
  {
    id: 'e4-shauntal',
    stage: 9,
    category: 'Elite Four',
    name: 'Shauntal',
    city: 'Pokémon League',
    specialty: 'ghost',
    badge: 'Tứ Đại Thiên Vương #1',
    reward: '1/4 League',
    levelCap: 58,
    strategy: 'Krookodile (Moxie), Zoroark, Weavile hoặc Scrafty càn quét rất nhanh! Cẩn thận Will-O-Wisp của Cofagrigus làm giảm nửa Attack, Brick Break của Golurk, và Chandelure Sp.Atk cực cao (đừng mang hệ Nước/Đất chậm vào vì nó có Energy Ball!).',
    team: [
      { id: 563, name: 'Cofagrigus', level: 56, types: ['ghost'], ability: 'Mummy', item: null, moves: ['Will-O-Wisp', 'Grass Knot', 'Psychic', 'Shadow Ball'], moveTypes: ['grass', 'psychic', 'ghost'] },
      { id: 426, name: 'Drifblim', level: 56, types: ['ghost', 'flying'], ability: 'Aftermath', item: null, moves: ['Psychic', 'Thunderbolt', 'Acrobatics', 'Shadow Ball'], moveTypes: ['psychic', 'electric', 'flying', 'ghost'] },
      { id: 623, name: 'Golurk', level: 56, types: ['ground', 'ghost'], ability: 'Iron Fist', item: null, moves: ['Heavy Slam', 'Earthquake', 'Brick Break', 'Shadow Punch'], moveTypes: ['steel', 'ground', 'fighting', 'ghost'] },
      { id: 609, name: 'Chandelure', level: 58, types: ['ghost', 'fire'], ability: 'Flame Body', item: 'Sitrus Berry', moves: ['Energy Ball', 'Fire Blast', 'Psychic', 'Shadow Ball'], moveTypes: ['grass', 'fire', 'psychic', 'ghost'] }
    ]
  },
  {
    id: 'e4-grimsley',
    stage: 9,
    category: 'Elite Four',
    name: 'Grimsley',
    city: 'Pokémon League',
    specialty: 'dark',
    badge: 'Tứ Đại Thiên Vương #2',
    reward: '2/4 League',
    levelCap: 58,
    strategy: 'Hệ Đấu sĩ (Lucario, Terrakion, Mienshao, Scrafty, Emboar) là vua trận này — Bisharp sợ Đấu sĩ 4x! Nhớ cẩn thận Earthquake của Krookodile và Aerial Ace của Liepard / Bisharp.',
    team: [
      { id: 510, name: 'Liepard', level: 56, types: ['dark'], ability: 'Unburden', item: null, moves: ['Night Slash', 'Fake Out', 'Aerial Ace', 'Attract'], moveTypes: ['dark', 'normal', 'flying'] },
      { id: 553, name: 'Krookodile', level: 56, types: ['ground', 'dark'], ability: 'Intimidate', item: null, moves: ['Crunch', 'Dragon Claw', 'Earthquake', 'Rock Tomb'], moveTypes: ['dark', 'dragon', 'ground', 'rock'] },
      { id: 560, name: 'Scrafty', level: 56, types: ['dark', 'fighting'], ability: 'Moxie', item: null, moves: ['Crunch', 'Brick Break', 'Poison Jab', 'Rock Tomb'], moveTypes: ['dark', 'fighting', 'poison', 'rock'] },
      { id: 625, name: 'Bisharp', level: 58, types: ['dark', 'steel'], ability: 'Defiant', item: 'Sitrus Berry', moves: ['Night Slash', 'X-Scissor', 'Metal Claw', 'Aerial Ace'], moveTypes: ['dark', 'bug', 'steel', 'flying'] }
    ]
  },
  {
    id: 'e4-caitlin',
    stage: 9,
    category: 'Elite Four',
    name: 'Caitlin',
    city: 'Pokémon League',
    specialty: 'psychic',
    badge: 'Tứ Đại Thiên Vương #3',
    reward: '3/4 League',
    levelCap: 58,
    strategy: 'MẸO CỰC ĐỈNH: Nếu có N\'s Zoroark, đặt 1 con hệ Đấu sĩ / Độc ở slot 6 → AI của Caitlin sẽ spam Psychic vào Zoroark (0 sát thương!) để bạn thoải mái dọn sạch! Ngoài ra hệ Bọ (Volcarona Quiver Dance) & Bóng tối (Krookodile, Weavile) rất dễ thắng.',
    team: [
      { id: 518, name: 'Musharna', level: 56, types: ['psychic'], ability: 'Synchronize', item: null, moves: ['Charge Beam', 'Dream Eater', 'Yawn', 'Reflect'], moveTypes: ['electric', 'psychic'] },
      { id: 561, name: 'Sigilyph', level: 56, types: ['psychic', 'flying'], ability: 'Wonder Skin', item: null, moves: ['Psychic', 'Shadow Ball', 'Ice Beam', 'Air Slash'], moveTypes: ['psychic', 'ghost', 'ice', 'flying'] },
      { id: 579, name: 'Reuniclus', level: 56, types: ['psychic'], ability: 'Magic Guard', item: null, moves: ['Psychic', 'Energy Ball', 'Focus Blast', 'Recover'], moveTypes: ['psychic', 'grass', 'fighting'] },
      { id: 576, name: 'Gothitelle', level: 58, types: ['psychic'], ability: 'Frisk', item: 'Sitrus Berry', moves: ['Psychic', 'Shadow Ball', 'Thunderbolt', 'Calm Mind'], moveTypes: ['psychic', 'ghost', 'electric'] }
    ]
  },
  {
    id: 'e4-marshal',
    stage: 9,
    category: 'Elite Four',
    name: 'Marshal',
    city: 'Pokémon League',
    specialty: 'fighting',
    badge: 'Tứ Đại Thiên Vương #4',
    reward: '4/4 League',
    levelCap: 58,
    strategy: 'Cẩn thận MỌI CON của Marshal đều có chiêu hệ Đá (Rock Tomb / Rock Slide / Stone Edge) để bắn rụng hệ Bay, và Payback để đập hệ Tâm linh chậm! Dùng hệ Tâm linh nhanh (Espeon, Starmie, Sigilyph) hoặc Reuniclus / Crobat / Chandelure (miễn nhiễm Đấu sĩ!). Đừng gây độc/bỏng lên Throh & Conkeldurr vì chúng có Guts!',
    team: [
      { id: 538, name: 'Throh', level: 56, types: ['fighting'], ability: 'Guts', item: null, moves: ['Storm Throw', 'Bulldoze', 'Rock Tomb', 'Payback'], moveTypes: ['fighting', 'ground', 'rock', 'dark'] },
      { id: 539, name: 'Sawk', level: 56, types: ['fighting'], ability: 'Sturdy', item: null, moves: ['Brick Break', 'Retaliate', 'Rock Slide', 'Payback'], moveTypes: ['fighting', 'normal', 'rock', 'dark'] },
      { id: 620, name: 'Mienshao', level: 56, types: ['fighting'], ability: 'Regenerator', item: null, moves: ['Hi Jump Kick', 'U-turn', 'Bounce', 'Retaliate'], moveTypes: ['fighting', 'bug', 'flying', 'normal'] },
      { id: 534, name: 'Conkeldurr', level: 58, types: ['fighting'], ability: 'Guts', item: 'Sitrus Berry', moves: ['Hammer Arm', 'Bulk Up', 'Stone Edge', 'Retaliate'], moveTypes: ['fighting', 'rock', 'normal'] }
    ]
  },
  {
    id: 'champion-iris',
    stage: 9,
    category: 'Champion',
    name: 'Champion Iris',
    city: 'Pokémon League (Trùm Cuối)',
    specialty: 'dragon',
    badge: 'Unova Champion',
    reward: 'Hall of Fame!',
    levelCap: 59,
    strategy: 'Trận chiến đỉnh cao nhất game! Mang theo hệ Băng (Mamoswine với Ice Shard, Weavile, Starmie Ice Beam, Lapras) + hệ Đấu sĩ/Đất (trị Aggron 4x, Lapras, Hydreigon). CỰC KỲ LƯU Ý: Haxorus cầm Focus Sash (sống 1 HP sau đòn đầu tiên) rồi Dragon Dance → dùng chiêu đánh ưu tiên (Ice Shard / Extreme Speed / Aqua Jet) hoặc chiêu đánh nhiều hit (Dual Chop / Tail Slap) để kết liễu ngay!',
    team: [
      { id: 635, name: 'Hydreigon', level: 57, types: ['dark', 'dragon'], ability: 'Levitate', item: null, moves: ['Flamethrower', 'Charge Beam', 'Dragon Pulse', 'Surf'], moveTypes: ['fire', 'electric', 'dragon', 'water'] },
      { id: 621, name: 'Druddigon', level: 57, types: ['dragon'], ability: 'Sheer Force', item: 'Life Orb', moves: ['Rock Slide', 'Flamethrower', 'Dragon Tail', 'Focus Blast'], moveTypes: ['rock', 'fire', 'dragon', 'fighting'] },
      { id: 306, name: 'Aggron', level: 57, types: ['steel', 'rock'], ability: 'Rock Head', item: null, moves: ['Earthquake', 'Double-Edge', 'Rock Slide', 'Autotomize'], moveTypes: ['ground', 'normal', 'rock'] },
      { id: 131, name: 'Lapras', level: 57, types: ['water', 'ice'], ability: 'Water Absorb', item: null, moves: ['Surf', 'Ice Beam', 'Thunderbolt', 'Sing'], moveTypes: ['water', 'ice', 'electric'] },
      { id: 567, name: 'Archeops', level: 57, types: ['rock', 'flying'], ability: 'Defeatist', item: null, moves: ['Acrobatics', 'Rock Slide', 'Dragon Claw', 'Endeavor'], moveTypes: ['flying', 'rock', 'dragon', 'normal'] },
      { id: 612, name: 'Haxorus', level: 59, types: ['dragon'], ability: 'Mold Breaker', item: 'Focus Sash', moves: ['Earthquake', 'X-Scissor', 'Dual Chop', 'Dragon Dance'], moveTypes: ['ground', 'bug', 'dragon'] }
    ]
  }
];
