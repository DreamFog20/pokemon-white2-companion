// ============================================================================
// Pokémon White 2 — Complete Boss Database (Normal Mode + Challenge Mode)
// 8 Gyms + Rival Hugh + Zinzolin + Shadow Triad + White Kyurem + Colress
// + Ghetsis + 4 Elite Four + Champion Iris + Post-game (Alder, N, Cynthia)
// ============================================================================

window.W2_STAGES = [
  { stage: 1,  short: 'Gym 1',     label: 'Trước Gym 1: Cheren (Normal — Lv 13)', cap: 13 },
  { stage: 2,  short: 'Gym 2',     label: 'Trước Gym 2: Roxie (Poison — Lv 18)', cap: 18 },
  { stage: 3,  short: 'Gym 3',     label: 'Trước Gym 3: Burgh (Bug — Lv 24)', cap: 24 },
  { stage: 4,  short: 'Gym 4',     label: 'Trước Gym 4: Elesa (Electric — Lv 30)', cap: 30 },
  { stage: 5,  short: 'Gym 5',     label: 'Trước Gym 5: Clay (Ground — Lv 33)', cap: 33 },
  { stage: 6,  short: 'Gym 6',     label: 'Trước Gym 6: Skyla (Flying — Lv 39)', cap: 39 },
  { stage: 7,  short: 'Gym 7',     label: 'Trước Gym 7: Drayden (Dragon — Lv 48)', cap: 48 },
  { stage: 8,  short: 'Gym 8',     label: 'Trước Gym 8: Marlon (Water — Lv 51)', cap: 51 },
  { stage: 9,  short: 'League',    label: 'Giant Chasm & Pokémon League (Lv 50–59)', cap: 59 },
  { stage: 10, short: 'Post-game', label: 'Post-game (Alder, Colress, N, Cynthia, Benga — Lv 60–80)', cap: 80 }
];

window.W2_BOSSES = [
  {
    id: 'gym1-cheren', stage: 1, group: 'gym', category: 'Gym 1', name: 'Cheren', city: 'Aspertia City',
    specialty: 'normal', badge: 'Basic Badge', reward: 'TM83 Work Up', levelCap: 13, challengeLevelCap: 14,
    strategy: 'Cẩn thận Work Up (tăng Atk & SpA) — đừng để Lillipup buff quá 2 lần! Bắt Riolu ở Floccesy Ranch (5%) hoặc hạ Attack địch bằng Growl/Leer sẽ qua rất nhẹ.',
    team: [
      { id: 504, name: 'Patrat', level: 11, types: ['normal'], ability: 'Keen Eye', item: null, moves: ['Work Up', 'Bite', 'Tackle', 'Detect'], moveTypes: ['normal', 'dark'] },
      { id: 506, name: 'Lillipup', level: 13, types: ['normal'], ability: 'Vital Spirit', item: 'Oran Berry', moves: ['Work Up', 'Bite', 'Tackle', 'Helping Hand'], moveTypes: ['normal', 'dark'] }
    ],
    challengeTeam: [
      { id: 504, name: 'Patrat', level: 12, types: ['normal'], ability: 'Keen Eye', item: null, moves: ['Work Up', 'Bite', 'Tackle', 'Detect'], moveTypes: ['normal', 'dark'] },
      { id: 519, name: 'Pidove', level: 12, types: ['normal','flying'], ability: 'Super Luck', item: null, moves: ['Work Up', 'Quick Attack', 'Leer', 'Growl'], moveTypes: ['normal'] },
      { id: 506, name: 'Lillipup', level: 14, types: ['normal'], ability: 'Vital Spirit', item: 'Oran Berry', moves: ['Work Up', 'Bite', 'Tackle', 'Helping Hand'], moveTypes: ['normal', 'dark'] }
    ]
  },
  {
    id: 'gym2-roxie', stage: 2, group: 'gym', category: 'Gym 2', name: 'Roxie', city: 'Virbank City',
    specialty: 'poison', badge: 'Toxic Badge', reward: 'TM09 Venoshock', levelCap: 18, challengeLevelCap: 19,
    strategy: 'Magnemite bắt ngay tại Virbank Complex (25%) miễn nhiễm hoàn toàn hệ Độc! Đừng dùng chiêu Đất đánh Koffing vì nó có Levitate. Đeo Pecha Berry để tránh bị Venoshock nhân đôi sát thương.',
    team: [
      { id: 109, name: 'Koffing', level: 16, types: ['poison'], ability: 'Levitate', item: null, moves: ['Venoshock', 'Assurance', 'Tackle', 'Smog'], moveTypes: ['poison', 'dark', 'normal'] },
      { id: 544, name: 'Whirlipede', level: 18, types: ['bug', 'poison'], ability: 'Poison Point', item: 'Pecha Berry', moves: ['Venoshock', 'Poison Sting', 'Protect', 'Rollout'], moveTypes: ['poison', 'rock'] }
    ],
    challengeTeam: [
      { id: 109, name: 'Koffing', level: 17, types: ['poison'], ability: 'Levitate', item: null, moves: ['Venoshock', 'Assurance', 'Tackle', 'Smog'], moveTypes: ['poison', 'dark', 'normal'] },
      { id: 88,  name: 'Grimer', level: 17, types: ['poison'], ability: 'Stench', item: null, moves: ['Venoshock', 'Mud-Slap', 'Disable', 'Poison Gas'], moveTypes: ['poison', 'ground'] },
      { id: 544, name: 'Whirlipede', level: 19, types: ['bug', 'poison'], ability: 'Poison Point', item: 'Pecha Berry', moves: ['Venoshock', 'Poison Sting', 'Protect', 'Rollout'], moveTypes: ['poison', 'rock'] }
    ]
  },
  {
    id: 'gym3-burgh', stage: 3, group: 'gym', category: 'Gym 3', name: 'Burgh', city: 'Castelia City',
    specialty: 'bug', badge: 'Insect Badge', reward: 'TM76 Struggle Bug', levelCap: 24, challengeLevelCap: 26,
    strategy: 'Growlithe (Virbank Complex — White 2 không có Magby!) và Zubat (Castelia Sewers, kháng 4x Bug/Grass!) xử cực ngọt Swadloon & Leavanny (sợ Lửa & Bay 4x!). Riêng Dwebble (Bug/Rock) KHÔNG sợ Lửa — đổi Nước/Thép/Đấu sĩ ra xử!',
    team: [
      { id: 541, name: 'Swadloon', level: 22, types: ['bug', 'grass'], ability: 'Leaf Guard', item: null, moves: ['Struggle Bug', 'Razor Leaf', 'String Shot', 'Protect'], moveTypes: ['bug', 'grass'] },
      { id: 557, name: 'Dwebble', level: 22, types: ['bug', 'rock'], ability: 'Sturdy', item: null, moves: ['Smack Down', 'Feint Attack', 'Rock Tomb', 'Protect'], moveTypes: ['rock', 'dark'] },
      { id: 542, name: 'Leavanny', level: 24, types: ['bug', 'grass'], ability: 'Swarm', item: 'Sitrus Berry', moves: ['Struggle Bug', 'Razor Leaf', 'String Shot', 'Cut'], moveTypes: ['bug', 'grass', 'normal'] }
    ],
    challengeTeam: [
      { id: 557, name: 'Dwebble', level: 24, types: ['bug', 'rock'], ability: 'Sturdy', item: null, moves: ['Struggle Bug', 'Rock Blast', 'Faint Attack', 'Rock Polish'], moveTypes: ['bug', 'rock', 'dark'] },
      { id: 616, name: 'Shelmet', level: 24, types: ['bug'], ability: 'Shell Armor', item: null, moves: ['Struggle Bug', 'Acid', 'Yawn', 'Recover'], moveTypes: ['bug', 'poison'] },
      { id: 588, name: 'Karrablast', level: 24, types: ['bug'], ability: 'Shed Skin', item: null, moves: ['Struggle Bug', 'Acid', 'Fury Cutter', 'Endure'], moveTypes: ['bug', 'poison'] },
      { id: 542, name: 'Leavanny', level: 26, types: ['bug', 'grass'], ability: 'Swarm', item: 'Sitrus Berry', moves: ['Struggle Bug', 'Razor Leaf', 'String Shot', 'Return'], moveTypes: ['bug', 'grass', 'normal'] }
    ]
  },
  {
    id: 'gym4-elesa', stage: 4, group: 'gym', category: 'Gym 4', name: 'Elesa', city: 'Nimbasa City',
    specialty: 'electric', badge: 'Bolt Badge', reward: 'TM72 Volt Switch', levelCap: 30, challengeLevelCap: 32,
    strategy: 'Cả đội có Volt Switch đổi người liên tục! Hệ Đất (Sandile, Trapinch, Drilbur) chặn đứng Volt Switch — nhưng Emolga là Điện/Bay (miễn nhiễm Đất!) nên cần Rock Tomb/Rock Slide. Cẩn thận Zebstrika có Flame Charge!',
    team: [
      { id: 587, name: 'Emolga', level: 28, types: ['electric', 'flying'], ability: 'Static', item: null, moves: ['Volt Switch', 'Quick Attack', 'Pursuit', 'Electro Ball'], moveTypes: ['electric', 'normal', 'dark'] },
      { id: 180, name: 'Flaaffy', level: 28, types: ['electric'], ability: 'Static', item: null, moves: ['Volt Switch', 'Take Down', 'Thunder Wave', 'Electro Ball'], moveTypes: ['electric', 'normal'] },
      { id: 523, name: 'Zebstrika', level: 30, types: ['electric'], ability: 'Motor Drive', item: 'Sitrus Berry', moves: ['Volt Switch', 'Flame Charge', 'Quick Attack', 'Pursuit'], moveTypes: ['electric', 'fire', 'normal', 'dark'] }
    ],
    challengeTeam: [
      { id: 587, name: 'Emolga', level: 30, types: ['electric', 'flying'], ability: 'Static', item: null, moves: ['Volt Switch', 'Quick Attack', 'Pursuit', 'Aerial Ace'], moveTypes: ['electric', 'normal', 'dark', 'flying'] },
      { id: 180, name: 'Flaaffy', level: 30, types: ['electric'], ability: 'Static', item: null, moves: ['Charge Beam', 'Discharge', 'Take Down', 'Signal Beam'], moveTypes: ['electric', 'normal', 'bug'] },
      { id: 595, name: 'Joltik', level: 30, types: ['bug', 'electric'], ability: 'Compound Eyes', item: null, moves: ['Volt Switch', 'Bug Bite', 'Thunder Wave', 'Screech'], moveTypes: ['electric', 'bug'] },
      { id: 523, name: 'Zebstrika', level: 32, types: ['electric'], ability: 'Lightning Rod', item: 'Sitrus Berry', moves: ['Volt Switch', 'Flame Charge', 'Pursuit', 'Stomp'], moveTypes: ['electric', 'fire', 'dark', 'normal'] }
    ]
  },
  {
    id: 'gym5-clay', stage: 5, group: 'gym', category: 'Gym 5', name: 'Clay', city: 'Driftveil City',
    specialty: 'ground', badge: 'Quake Badge', reward: 'TM78 Bulldoze', levelCap: 33, challengeLevelCap: 36,
    strategy: 'Trận kiểm tra lực chiến giữa game! Excadrill (Đất/Thép) rất nhanh và mạnh với Drill Run & Rock Slide. Dùng hệ Nước (Dewott/Samurott, Azumarill, Vaporeon), hệ Cỏ (Lilligant, Roserade) hoặc Intimidate (Krokorok) để hạ Attack của nó trước!',
    team: [
      { id: 552, name: 'Krokorok', level: 31, types: ['ground', 'dark'], ability: 'Intimidate', item: null, moves: ['Bulldoze', 'Crunch', 'Sand Tomb', 'Torment'], moveTypes: ['ground', 'dark'] },
      { id: 28,  name: 'Sandslash', level: 31, types: ['ground'], ability: 'Sand Veil', item: null, moves: ['Bulldoze', 'Crush Claw', 'Rollout', 'Swift'], moveTypes: ['ground', 'normal', 'rock'] },
      { id: 530, name: 'Excadrill', level: 33, types: ['ground', 'steel'], ability: 'Sand Force', item: 'Sitrus Berry', moves: ['Drill Run', 'Rock Slide', 'Slash', 'Hone Claws'], moveTypes: ['ground', 'rock', 'normal'] }
    ],
    challengeTeam: [
      { id: 552, name: 'Krokorok', level: 34, types: ['ground', 'dark'], ability: 'Intimidate', item: null, moves: ['Bulldoze', 'Crunch', 'Sand Tomb', 'Torment'], moveTypes: ['ground', 'dark'] },
      { id: 28,  name: 'Sandslash', level: 34, types: ['ground'], ability: 'Sand Veil', item: null, moves: ['Bulldoze', 'Crush Claw', 'Rollout', 'Swift'], moveTypes: ['ground', 'normal', 'rock'] },
      { id: 95,  name: 'Onix', level: 34, types: ['rock', 'ground'], ability: 'Rock Head', item: null, moves: ['Bulldoze', 'Rock Slide', 'Rage', 'Slam'], moveTypes: ['ground', 'rock', 'normal'] },
      { id: 530, name: 'Excadrill', level: 36, types: ['ground', 'steel'], ability: 'Sand Rush', item: 'Sitrus Berry', moves: ['Bulldoze', 'Rock Slide', 'Metal Claw', 'Slash'], moveTypes: ['ground', 'rock', 'steel', 'normal'] }
    ]
  },
  {
    id: 'gym6-skyla', stage: 6, group: 'gym', category: 'Gym 6', name: 'Skyla', city: 'Mistralton City',
    specialty: 'flying', badge: 'Jet Badge', reward: 'TM62 Acrobatics', levelCap: 39, challengeLevelCap: 42,
    strategy: 'Hệ Điện (Magnezone, Ampharos, Jolteon, Galvantula, Electabuzz) càn quét sạch cả đội — đặc biệt Swanna sợ Điện 4x! Skarmory có Sturdy cần 2 đòn (hoặc đánh Lửa/Điện).',
    team: [
      { id: 528, name: 'Swoobat', level: 37, types: ['psychic', 'flying'], ability: 'Unaware', item: null, moves: ['Acrobatics', 'Heart Stamp', 'Assurance', 'Attract'], moveTypes: ['flying', 'psychic', 'dark'] },
      { id: 227, name: 'Skarmory', level: 37, types: ['steel', 'flying'], ability: 'Sturdy', item: null, moves: ['Air Cutter', 'Steel Wing', 'Fury Attack', 'Agility'], moveTypes: ['flying', 'steel', 'normal'] },
      { id: 581, name: 'Swanna', level: 39, types: ['water', 'flying'], ability: 'Keen Eye', item: 'Sitrus Berry', moves: ['Air Slash', 'BubbleBeam', 'Roost', 'FeatherDance'], moveTypes: ['flying', 'water'] }
    ],
    challengeTeam: [
      { id: 528, name: 'Swoobat', level: 40, types: ['psychic', 'flying'], ability: 'Unaware', item: null, moves: ['Acrobatics', 'Heart Stamp', 'Assurance', 'Attract'], moveTypes: ['flying', 'psychic', 'dark'] },
      { id: 227, name: 'Skarmory', level: 40, types: ['steel', 'flying'], ability: 'Sturdy', item: null, moves: ['Acrobatics', 'Air Cutter', 'Spikes', 'Fury Attack'], moveTypes: ['flying', 'normal'] },
      { id: 561, name: 'Sigilyph', level: 40, types: ['psychic', 'flying'], ability: 'Magic Guard', item: null, moves: ['Air Cutter', 'Psybeam', 'Flash', 'Hypnosis'], moveTypes: ['flying', 'psychic'] },
      { id: 581, name: 'Swanna', level: 42, types: ['water', 'flying'], ability: 'Big Pecks', item: 'Sitrus Berry', moves: ['Acrobatics', 'Water Pulse', 'BubbleBeam', 'Roost'], moveTypes: ['flying', 'water'] }
    ]
  },
  {
    id: 'rival-hugh-undella', stage: 7, group: 'story', category: 'Rival', name: 'Hugh (Undella)', city: 'Undella Town',
    specialty: 'fighting', badge: 'Rival Battle', reward: 'Mở đường sang Route 13', levelCap: 41, challengeLevelCap: 45,
    starterDependent: true,
    strategy: 'Hugh bất ngờ chặn đánh ngay khi bạn vừa đặt chân tới Undella Town (nhớ hồi máu trước ở Reversal Mountain!). Chọn đúng Starter của bạn ở thanh trên để xem chính xác nhánh đội hình của Hugh.',
    starterTeams: {
      oshawott: [
        { id: 521, name: 'Unfezant', level: 39, types: ['normal', 'flying'], ability: 'Super Luck', item: null, moves: ['Air Slash', 'Swagger', 'Taunt', 'Roost'], moveTypes: ['flying'] },
        { id: 514, name: 'Simisear', level: 39, types: ['fire'], ability: 'Gluttony', item: null, moves: ['Flame Burst', 'Crunch', 'Acrobatics', 'Work Up'], moveTypes: ['fire', 'dark', 'flying'] },
        { id: 497, name: 'Serperior', level: 41, types: ['grass'], ability: 'Overgrow', item: null, moves: ['Leaf Blade', 'Slam', 'Coil', 'Leech Seed'], moveTypes: ['grass', 'normal'] }
      ],
      snivy: [
        { id: 521, name: 'Unfezant', level: 39, types: ['normal', 'flying'], ability: 'Super Luck', item: null, moves: ['Air Slash', 'Swagger', 'Taunt', 'Roost'], moveTypes: ['flying'] },
        { id: 516, name: 'Simipour', level: 39, types: ['water'], ability: 'Gluttony', item: null, moves: ['Scald', 'Crunch', 'Acrobatics', 'Work Up'], moveTypes: ['water', 'dark', 'flying'] },
        { id: 500, name: 'Emboar', level: 41, types: ['fire', 'fighting'], ability: 'Blaze', item: null, moves: ['Heat Crash', 'Arm Thrust', 'Take Down', 'Rollout'], moveTypes: ['fire', 'fighting', 'normal', 'rock'] }
      ],
      tepig: [
        { id: 521, name: 'Unfezant', level: 39, types: ['normal', 'flying'], ability: 'Super Luck', item: null, moves: ['Air Slash', 'Swagger', 'Taunt', 'Roost'], moveTypes: ['flying'] },
        { id: 512, name: 'Simisage', level: 39, types: ['grass'], ability: 'Gluttony', item: null, moves: ['Seed Bomb', 'Crunch', 'Acrobatics', 'Work Up'], moveTypes: ['grass', 'dark', 'flying'] },
        { id: 503, name: 'Samurott', level: 41, types: ['water'], ability: 'Torrent', item: null, moves: ['Razor Shell', 'Revenge', 'Aqua Jet', 'Slash'], moveTypes: ['water', 'fighting', 'normal'] }
      ]
    },
    team: [
      { id: 521, name: 'Unfezant', level: 39, types: ['normal', 'flying'], ability: 'Super Luck', item: null, moves: ['Air Slash', 'Swagger', 'Taunt', 'Roost'], moveTypes: ['flying'] },
      { id: 514, name: 'Simisear', level: 39, types: ['fire'], ability: 'Gluttony', item: null, moves: ['Flame Burst', 'Crunch', 'Acrobatics', 'Work Up'], moveTypes: ['fire', 'dark', 'flying'] },
      { id: 497, name: 'Serperior', level: 41, types: ['grass'], ability: 'Overgrow', item: null, moves: ['Leaf Blade', 'Slam', 'Coil', 'Leech Seed'], moveTypes: ['grass', 'normal'] }
    ]
  },
  {
    id: 'gym7-drayden', stage: 7, group: 'gym', category: 'Gym 7', name: 'Drayden', city: 'Opelucid City',
    specialty: 'dragon', badge: 'Legend Badge', reward: 'TM82 Dragon Tail', levelCap: 48, challengeLevelCap: 52,
    strategy: 'Gen 5 chưa có Tiên! Mang chiêu Băng (Ice Punch 10 Red Shard ở Driftveil hoặc Ice Beam) — Flygon sợ Băng 4x! Cực kỳ chú ý Haxorus có Mold Breaker (xuyên Levitate/Sturdy!) và Dragon Dance.',
    team: [
      { id: 621, name: 'Druddigon', level: 46, types: ['dragon'], ability: 'Rough Skin', item: null, moves: ['Dragon Tail', 'Night Slash', 'Revenge', 'Chip Away'], moveTypes: ['dragon', 'dark', 'fighting', 'normal'] },
      { id: 330, name: 'Flygon', level: 46, types: ['ground', 'dragon'], ability: 'Levitate', item: null, moves: ['Dragon Claw', 'Earth Power', 'Crunch', 'Screech'], moveTypes: ['dragon', 'ground', 'dark'] },
      { id: 612, name: 'Haxorus', level: 48, types: ['dragon'], ability: 'Mold Breaker', item: 'Sitrus Berry', moves: ['Dragon Claw', 'Dragon Dance', 'Assurance', 'Slash'], moveTypes: ['dragon', 'dark', 'normal'] }
    ],
    challengeTeam: [
      { id: 621, name: 'Druddigon', level: 50, types: ['dragon'], ability: 'Rough Skin', item: null, moves: ['Dragon Tail', 'Night Slash', 'Revenge', 'Chip Away'], moveTypes: ['dragon', 'dark', 'fighting', 'normal'] },
      { id: 330, name: 'Flygon', level: 50, types: ['ground', 'dragon'], ability: 'Levitate', item: null, moves: ['Dragon Tail', 'Crunch', 'Earth Power', 'Screech'], moveTypes: ['dragon', 'dark', 'ground'] },
      { id: 334, name: 'Altaria', level: 50, types: ['dragon', 'flying'], ability: 'Natural Cure', item: null, moves: ['Dragon Tail', 'DragonBreath', 'Cotton Guard', 'Take Down'], moveTypes: ['dragon', 'normal'] },
      { id: 612, name: 'Haxorus', level: 52, types: ['dragon'], ability: 'Mold Breaker', item: 'Sitrus Berry', moves: ['Dragon Tail', 'Dragon Claw', 'Assurance', 'Scary Face'], moveTypes: ['dragon', 'dark'] }
    ]
  },
  {
    id: 'boss-zinzolin', stage: 8, group: 'story', category: 'Admin', name: 'Zinzolin', city: 'Opelucid / Plasma Frigate',
    specialty: 'ice', badge: 'Team Plasma Sage', reward: 'Mở đường cốt truyện Plasma', levelCap: 48, challengeLevelCap: 52,
    strategy: 'Cryogonal có Sp.Def 135 cực dày nhưng Def vật lý chỉ 30 (và có Levitate miễn nhiễm Đất) → đập bằng chiêu Đấu sĩ / Lửa / Thép / Đá VẬT LÝ là 1-hit bay màu! Weavile rất nhanh (Base Spe 125) và sợ Đấu sĩ 4x!',
    team: [
      { id: 615, name: 'Cryogonal', level: 46, types: ['ice'], ability: 'Levitate', item: null, moves: ['Ice Beam', 'Confuse Ray', 'Night Slash', 'Rapid Spin'], moveTypes: ['ice', 'dark', 'normal'] },
      { id: 615, name: 'Cryogonal', level: 46, types: ['ice'], ability: 'Levitate', item: null, moves: ['Ice Beam', 'Acid Armor', 'Night Slash', 'Recover'], moveTypes: ['ice', 'dark'] },
      { id: 461, name: 'Weavile', level: 48, types: ['dark', 'ice'], ability: 'Pressure', item: null, moves: ['Night Slash', 'Ice Punch', 'Slash', 'Hone Claws'], moveTypes: ['dark', 'ice', 'normal'] }
    ]
  },
  {
    id: 'boss-shadow-triad', stage: 8, group: 'story', category: 'Admin', name: 'Shadow Triad', city: 'Opelucid / Plasma Frigate',
    specialty: 'dark', badge: 'Team Plasma Ninjas', reward: 'Đánh liên tiếp trên tàu Plasma', levelCap: 51, challengeLevelCap: 55,
    strategy: 'Cả Pawniard/Bisharp lẫn Absol đều sợ hệ Đấu sĩ (riêng Pawniard/Bisharp sợ Đấu sĩ 4x!). Đừng dùng Intimidate lên Pawniard/Bisharp vì Defiant sẽ tăng +2 Attack cho chúng!',
    team: [
      { id: 624, name: 'Pawniard', level: 49, types: ['dark', 'steel'], ability: 'Defiant', item: null, moves: ['Night Slash', 'Iron Head', 'Metal Sound', 'Assurance'], moveTypes: ['dark', 'steel'] },
      { id: 624, name: 'Pawniard', level: 49, types: ['dark', 'steel'], ability: 'Defiant', item: null, moves: ['Night Slash', 'Iron Head', 'Embargo', 'Assurance'], moveTypes: ['dark', 'steel'] },
      { id: 359, name: 'Absol', level: 51, types: ['dark'], ability: 'Super Luck', item: null, moves: ['Night Slash', 'Psycho Cut', 'Slash', 'Detect'], moveTypes: ['dark', 'psychic', 'normal'] }
    ]
  },
  {
    id: 'gym8-marlon', stage: 8, group: 'gym', category: 'Gym 8', name: 'Marlon', city: 'Humilau City',
    specialty: 'water', badge: 'Wave Badge', reward: 'TM55 Scald', levelCap: 51, challengeLevelCap: 55,
    strategy: 'Hệ Cỏ (Lilligant, Roserade, Ferrothorn, Virizion) khắc toàn bộ Gym, Carracosta sợ Cỏ 4x! Hạ máu Wailord sớm để giảm sát thương Water Spout. Cẩn thận Jellicent có Water Absorb & Scald (dễ gây bỏng).',
    team: [
      { id: 565, name: 'Carracosta', level: 49, types: ['water', 'rock'], ability: 'Sturdy', item: null, moves: ['Aqua Jet', 'Rock Slide', 'Crunch', 'Curse'], moveTypes: ['water', 'rock', 'dark'] },
      { id: 321, name: 'Wailord', level: 49, types: ['water'], ability: 'Water Veil', item: null, moves: ['Water Spout', 'Bounce', 'Amnesia', 'Dive'], moveTypes: ['water', 'flying'] },
      { id: 593, name: 'Jellicent', level: 51, types: ['water', 'ghost'], ability: 'Water Absorb', item: 'Sitrus Berry', moves: ['Scald', 'Shadow Ball', 'Recover', 'Giga Drain'], moveTypes: ['water', 'ghost', 'grass'] }
    ],
    challengeTeam: [
      { id: 321, name: 'Wailord', level: 53, types: ['water'], ability: 'Water Veil', item: null, moves: ['Scald', 'Bounce', 'Rest', 'Amnesia'], moveTypes: ['water', 'flying'] },
      { id: 565, name: 'Carracosta', level: 53, types: ['water', 'rock'], ability: 'Sturdy', item: null, moves: ['Scald', 'Rock Slide', 'Crunch', 'Aqua Jet'], moveTypes: ['water', 'rock', 'dark'] },
      { id: 226, name: 'Mantine', level: 53, types: ['water', 'flying'], ability: 'Water Absorb', item: null, moves: ['Scald', 'Air Slash', 'Confuse Ray', 'Aqua Ring'], moveTypes: ['water', 'flying'] },
      { id: 593, name: 'Jellicent', level: 55, types: ['water', 'ghost'], ability: 'Water Absorb', item: 'Sitrus Berry', moves: ['Scald', 'Shadow Ball', 'Giga Drain', 'Recover'], moveTypes: ['water', 'ghost', 'grass'] }
    ]
  },
  {
    id: 'boss-colress', stage: 9, group: 'story', category: 'Story Boss', name: 'Colress', city: 'Plasma Frigate (Giant Chasm)',
    specialty: 'steel', badge: 'Team Plasma Boss', reward: 'Mở đường đánh White Kyurem', levelCap: 52, challengeLevelCap: 56,
    strategy: '4/5 con là hệ Thép — Lửa, Đất và Đấu sĩ nướng gọn cả đội! LƯU Ý: Magneton cầm Eviolite rất trâu, và Klinklang cầm AIR BALLOON (miễn nhiễm Đất cho tới khi trúng 1 đòn làm nổ bóng → dùng Lửa/Đấu sĩ hoặc gõ nhẹ làm vỡ bóng rồi Earthquake!).',
    team: [
      { id: 82,  name: 'Magneton', level: 50, types: ['electric', 'steel'], ability: 'Magnet Pull', item: 'Eviolite', moves: ['Volt Switch', 'Flash Cannon', 'Tri Attack', 'Thunder Wave'], moveTypes: ['electric', 'steel', 'normal'] },
      { id: 606, name: 'Beheeyem', level: 50, types: ['psychic'], ability: 'Synchronize', item: null, moves: ['Psychic', 'Shadow Ball', 'Energy Ball', 'Thunder Wave'], moveTypes: ['psychic', 'ghost', 'grass'] },
      { id: 375, name: 'Metang', level: 50, types: ['steel', 'psychic'], ability: 'Clear Body', item: null, moves: ['Meteor Mash', 'Zen Headbutt', 'Pursuit', 'Metal Sound'], moveTypes: ['steel', 'psychic', 'dark'] },
      { id: 462, name: 'Magnezone', level: 50, types: ['electric', 'steel'], ability: 'Sturdy', item: null, moves: ['Discharge', 'Flash Cannon', 'Tri Attack', 'Thunder Wave'], moveTypes: ['electric', 'steel', 'normal'] },
      { id: 601, name: 'Klinklang', level: 52, types: ['steel'], ability: 'Plus', item: 'Air Balloon', moves: ['Shift Gear', 'Gear Grind', 'Giga Impact', 'Thunder Wave'], moveTypes: ['steel', 'normal'] }
    ]
  },
  {
    id: 'boss-white-kyurem', stage: 9, group: 'story', category: 'Legendary', name: 'White Kyurem', city: 'Giant Chasm (Trước Ghetsis)',
    specialty: 'ice', badge: 'Không bắt được lúc này!', reward: 'Đánh Ghetsis ngay sau đó', levelCap: 55, challengeLevelCap: 59,
    strategy: 'KHÔNG BẮT ĐƯỢC ở trận này — phải đánh bại nó! Sp.Atk 170 siêu khủng + Turboblaze (XUYÊN QUA Sturdy / Thick Fat / Flash Fire!). Phải thắng nó xong rồi đánh tiếp Ghetsis ngay (trước trận Ghetsis game KHÔNG tự hồi máu → nhớ giữ máu hoặc uống Potion trước khi kết liễu!). Đập bằng Đấu sĩ / Đá / Thép / Rồng.',
    team: [
      { id: 646, spriteId: 10023, name: 'White Kyurem', level: 55, types: ['dragon', 'ice'], stats: [125,120,90,170,100,95], ability: 'Turboblaze', item: null, moves: ['Fusion Flare', 'Ice Burn', 'DragonBreath', 'Slash'], moveTypes: ['fire', 'ice', 'dragon', 'normal'] }
    ]
  },
  {
    id: 'boss-ghetsis', stage: 9, group: 'story', category: 'Story Boss', name: 'Ghetsis', city: 'Giant Chasm',
    specialty: 'dark', badge: 'Team Plasma Leader', reward: 'Hoàn tất cốt truyện Plasma', levelCap: 52, challengeLevelCap: 56,
    strategy: 'Đánh ngay sau White Kyurem! Seismitoad sợ Cỏ 4x, Toxicroak sợ Tâm linh 4x, Drapion CHỈ sợ Đất, Eelektross có Levitate (0 điểm yếu → xả STAB mạnh nhất), còn Hydreigon cầm Life Orb cực kỳ nguy hiểm (dùng Đấu sĩ / Băng / Rồng / Bọ tốc độ cao).',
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
    id: 'rival-hugh-vr', stage: 9, group: 'story', category: 'Rival', name: 'Hugh (Victory Rd)', city: 'Victory Road',
    specialty: 'fighting', badge: 'Final Rival Check', reward: 'TM24 Thunderbolt!', levelCap: 57, challengeLevelCap: 61,
    starterDependent: true,
    strategy: 'Thắng Hugh ở cuối Victory Road sẽ được tặng TM24 Thunderbolt siêu ngon! Cẩn thận Bouffalant rất trâu có Head Charge & Earthquake (đập bằng hệ Đấu sĩ). Chọn đúng Starter của bạn để xem đúng đội hình của Hugh.',
    starterTeams: {
      oshawott: [
        { id: 521, name: 'Unfezant', level: 55, types: ['normal', 'flying'], ability: 'Super Luck', item: null, moves: ['Air Cutter', 'Swagger', 'U-turn', 'FeatherDance'], moveTypes: ['flying', 'bug'] },
        { id: 514, name: 'Simisear', level: 55, types: ['fire'], ability: 'Gluttony', item: null, moves: ['Flamethrower', 'Crunch', 'Acrobatics', 'Rock Slide'], moveTypes: ['fire', 'dark', 'flying', 'rock'] },
        { id: 626, name: 'Bouffalant', level: 55, types: ['normal'], ability: 'Reckless', item: null, moves: ['Head Charge', 'Wild Charge', 'Megahorn', 'Earthquake'], moveTypes: ['normal', 'electric', 'bug', 'ground'] },
        { id: 497, name: 'Serperior', level: 57, types: ['grass'], ability: 'Overgrow', item: null, moves: ['Leaf Blade', 'Coil', 'Dragon Tail', 'Giga Drain'], moveTypes: ['grass', 'dragon'] }
      ],
      snivy: [
        { id: 521, name: 'Unfezant', level: 55, types: ['normal', 'flying'], ability: 'Super Luck', item: null, moves: ['Air Cutter', 'Swagger', 'U-turn', 'FeatherDance'], moveTypes: ['flying', 'bug'] },
        { id: 516, name: 'Simipour', level: 55, types: ['water'], ability: 'Gluttony', item: null, moves: ['Scald', 'Crunch', 'Acrobatics', 'Rock Slide'], moveTypes: ['water', 'dark', 'flying', 'rock'] },
        { id: 626, name: 'Bouffalant', level: 55, types: ['normal'], ability: 'Reckless', item: null, moves: ['Head Charge', 'Wild Charge', 'Megahorn', 'Earthquake'], moveTypes: ['normal', 'electric', 'bug', 'ground'] },
        { id: 500, name: 'Emboar', level: 57, types: ['fire', 'fighting'], ability: 'Blaze', item: null, moves: ['Heat Crash', 'Hammer Arm', 'Head Smash', 'Roar'], moveTypes: ['fire', 'fighting', 'rock'] }
      ],
      tepig: [
        { id: 521, name: 'Unfezant', level: 55, types: ['normal', 'flying'], ability: 'Super Luck', item: null, moves: ['Air Cutter', 'Swagger', 'U-turn', 'FeatherDance'], moveTypes: ['flying', 'bug'] },
        { id: 512, name: 'Simisage', level: 55, types: ['grass'], ability: 'Gluttony', item: null, moves: ['Seed Bomb', 'Crunch', 'Acrobatics', 'Rock Slide'], moveTypes: ['grass', 'dark', 'flying', 'rock'] },
        { id: 626, name: 'Bouffalant', level: 55, types: ['normal'], ability: 'Reckless', item: null, moves: ['Head Charge', 'Wild Charge', 'Megahorn', 'Earthquake'], moveTypes: ['normal', 'electric', 'bug', 'ground'] },
        { id: 503, name: 'Samurott', level: 57, types: ['water'], ability: 'Torrent', item: null, moves: ['Aqua Jet', 'Razor Shell', 'Revenge', 'Megahorn'], moveTypes: ['water', 'fighting', 'bug'] }
      ]
    },
    team: [
      { id: 521, name: 'Unfezant', level: 55, types: ['normal', 'flying'], ability: 'Super Luck', item: null, moves: ['Air Cutter', 'Swagger', 'U-turn', 'FeatherDance'], moveTypes: ['flying', 'bug'] },
      { id: 514, name: 'Simisear', level: 55, types: ['fire'], ability: 'Gluttony', item: null, moves: ['Flamethrower', 'Crunch', 'Acrobatics', 'Rock Slide'], moveTypes: ['fire', 'dark', 'flying', 'rock'] },
      { id: 626, name: 'Bouffalant', level: 55, types: ['normal'], ability: 'Reckless', item: null, moves: ['Head Charge', 'Wild Charge', 'Megahorn', 'Earthquake'], moveTypes: ['normal', 'electric', 'bug', 'ground'] },
      { id: 497, name: 'Serperior', level: 57, types: ['grass'], ability: 'Overgrow', item: null, moves: ['Leaf Blade', 'Coil', 'Dragon Tail', 'Giga Drain'], moveTypes: ['grass', 'dragon'] }
    ]
  },
  {
    id: 'e4-shauntal', stage: 9, group: 'league', category: 'Elite Four', name: 'Shauntal', city: 'Pokémon League',
    specialty: 'ghost', badge: 'Tứ Đại Thiên Vương #1', reward: '1/4 League', levelCap: 58, challengeLevelCap: 61,
    strategy: 'Krookodile (Moxie), Zoroark, Weavile hoặc Scrafty càn quét rất nhanh! Cẩn thận Will-O-Wisp của Cofagrigus, Brick Break của Golurk, và Chandelure Sp.Atk 145 có Energy Ball.',
    team: [
      { id: 563, name: 'Cofagrigus', level: 56, types: ['ghost'], ability: 'Mummy', item: null, moves: ['Will-O-Wisp', 'Grass Knot', 'Psychic', 'Shadow Ball'], moveTypes: ['grass', 'psychic', 'ghost'] },
      { id: 426, name: 'Drifblim', level: 56, types: ['ghost', 'flying'], ability: 'Aftermath', item: null, moves: ['Psychic', 'Thunderbolt', 'Acrobatics', 'Shadow Ball'], moveTypes: ['psychic', 'electric', 'flying', 'ghost'] },
      { id: 623, name: 'Golurk', level: 56, types: ['ground', 'ghost'], ability: 'Iron Fist', item: null, moves: ['Heavy Slam', 'Earthquake', 'Brick Break', 'Shadow Punch'], moveTypes: ['steel', 'ground', 'fighting', 'ghost'] },
      { id: 609, name: 'Chandelure', level: 58, types: ['ghost', 'fire'], ability: 'Flame Body', item: 'Sitrus Berry', moves: ['Energy Ball', 'Fire Blast', 'Psychic', 'Shadow Ball'], moveTypes: ['grass', 'fire', 'psychic', 'ghost'] }
    ],
    challengeTeam: [
      { id: 563, name: 'Cofagrigus', level: 59, types: ['ghost'], ability: 'Mummy', item: 'Leftovers', moves: ['Will-O-Wisp', 'Grass Knot', 'Psychic', 'Shadow Ball'], moveTypes: ['grass', 'psychic', 'ghost'] },
      { id: 426, name: 'Drifblim', level: 59, types: ['ghost', 'flying'], ability: 'Aftermath', item: null, moves: ['Psychic', 'Thunderbolt', 'Acrobatics', 'Shadow Ball'], moveTypes: ['psychic', 'electric', 'flying', 'ghost'] },
      { id: 429, name: 'Mismagius', level: 59, types: ['ghost'], ability: 'Levitate', item: null, moves: ['Shadow Ball', 'Thunderbolt', 'Psychic', 'Pain Split'], moveTypes: ['ghost', 'electric', 'psychic'] },
      { id: 623, name: 'Golurk', level: 59, types: ['ground', 'ghost'], ability: 'Iron Fist', item: null, moves: ['Heavy Slam', 'Earthquake', 'Brick Break', 'Shadow Punch'], moveTypes: ['steel', 'ground', 'fighting', 'ghost'] },
      { id: 609, name: 'Chandelure', level: 61, types: ['ghost', 'fire'], ability: 'Flame Body', item: 'Sitrus Berry', moves: ['Energy Ball', 'Fire Blast', 'Psychic', 'Shadow Ball'], moveTypes: ['grass', 'fire', 'psychic', 'ghost'] }
    ]
  },
  {
    id: 'e4-grimsley', stage: 9, group: 'league', category: 'Elite Four', name: 'Grimsley', city: 'Pokémon League',
    specialty: 'dark', badge: 'Tứ Đại Thiên Vương #2', reward: '2/4 League', levelCap: 58, challengeLevelCap: 61,
    strategy: 'Hệ Đấu sĩ (Lucario, Terrakion, Mienshao, Scrafty, Emboar) là vua trận này — Bisharp sợ Đấu sĩ 4x! Cẩn thận Earthquake của Krookodile và Aerial Ace của Liepard / Bisharp.',
    team: [
      { id: 510, name: 'Liepard', level: 56, types: ['dark'], ability: 'Unburden', item: null, moves: ['Night Slash', 'Fake Out', 'Aerial Ace', 'Attract'], moveTypes: ['dark', 'normal', 'flying'] },
      { id: 553, name: 'Krookodile', level: 56, types: ['ground', 'dark'], ability: 'Intimidate', item: null, moves: ['Crunch', 'Dragon Claw', 'Earthquake', 'Rock Tomb'], moveTypes: ['dark', 'dragon', 'ground', 'rock'] },
      { id: 560, name: 'Scrafty', level: 56, types: ['dark', 'fighting'], ability: 'Moxie', item: null, moves: ['Crunch', 'Brick Break', 'Poison Jab', 'Rock Tomb'], moveTypes: ['dark', 'fighting', 'poison', 'rock'] },
      { id: 625, name: 'Bisharp', level: 58, types: ['dark', 'steel'], ability: 'Defiant', item: 'Sitrus Berry', moves: ['Night Slash', 'X-Scissor', 'Metal Claw', 'Aerial Ace'], moveTypes: ['dark', 'bug', 'steel', 'flying'] }
    ],
    challengeTeam: [
      { id: 510, name: 'Liepard', level: 59, types: ['dark'], ability: 'Unburden', item: null, moves: ['Night Slash', 'Fake Out', 'Aerial Ace', 'Attract'], moveTypes: ['dark', 'normal', 'flying'] },
      { id: 553, name: 'Krookodile', level: 59, types: ['ground', 'dark'], ability: 'Intimidate', item: null, moves: ['Crunch', 'Dragon Claw', 'Earthquake', 'Rock Slide'], moveTypes: ['dark', 'dragon', 'ground', 'rock'] },
      { id: 560, name: 'Scrafty', level: 59, types: ['dark', 'fighting'], ability: 'Moxie', item: null, moves: ['Crunch', 'Brick Break', 'Poison Jab', 'Rock Slide'], moveTypes: ['dark', 'fighting', 'poison', 'rock'] },
      { id: 452, name: 'Drapion', level: 59, types: ['poison', 'dark'], ability: 'Sniper', item: null, moves: ['Night Slash', 'Cross Poison', 'Earthquake', 'X-Scissor'], moveTypes: ['dark', 'poison', 'ground', 'bug'] },
      { id: 625, name: 'Bisharp', level: 61, types: ['dark', 'steel'], ability: 'Defiant', item: 'Sitrus Berry', moves: ['Night Slash', 'X-Scissor', 'Iron Head', 'Aerial Ace'], moveTypes: ['dark', 'bug', 'steel', 'flying'] }
    ]
  },
  {
    id: 'e4-caitlin', stage: 9, group: 'league', category: 'Elite Four', name: 'Caitlin', city: 'Pokémon League',
    specialty: 'psychic', badge: 'Tứ Đại Thiên Vương #3', reward: '3/4 League', levelCap: 58, challengeLevelCap: 61,
    strategy: 'MẸO ĐỈNH: Nếu có N\'s Zoroark, đặt 1 con hệ Đấu sĩ/Độc ở slot 6 → AI của Caitlin sẽ spam Psychic vào Zoroark (0 sát thương!). Hệ Bọ (Volcarona) & Bóng tối (Krookodile, Weavile) rất dễ thắng.',
    team: [
      { id: 518, name: 'Musharna', level: 56, types: ['psychic'], ability: 'Synchronize', item: null, moves: ['Charge Beam', 'Dream Eater', 'Yawn', 'Reflect'], moveTypes: ['electric', 'psychic'] },
      { id: 561, name: 'Sigilyph', level: 56, types: ['psychic', 'flying'], ability: 'Wonder Skin', item: null, moves: ['Psychic', 'Shadow Ball', 'Ice Beam', 'Air Slash'], moveTypes: ['psychic', 'ghost', 'ice', 'flying'] },
      { id: 579, name: 'Reuniclus', level: 56, types: ['psychic'], ability: 'Magic Guard', item: null, moves: ['Psychic', 'Energy Ball', 'Focus Blast', 'Recover'], moveTypes: ['psychic', 'grass', 'fighting'] },
      { id: 576, name: 'Gothitelle', level: 58, types: ['psychic'], ability: 'Frisk', item: 'Sitrus Berry', moves: ['Psychic', 'Shadow Ball', 'Thunderbolt', 'Calm Mind'], moveTypes: ['psychic', 'ghost', 'electric'] }
    ],
    challengeTeam: [
      { id: 518, name: 'Musharna', level: 59, types: ['psychic'], ability: 'Synchronize', item: null, moves: ['Charge Beam', 'Dream Eater', 'Yawn', 'Reflect'], moveTypes: ['electric', 'psychic'] },
      { id: 561, name: 'Sigilyph', level: 59, types: ['psychic', 'flying'], ability: 'Wonder Skin', item: null, moves: ['Psychic', 'Shadow Ball', 'Ice Beam', 'Air Slash'], moveTypes: ['psychic', 'ghost', 'ice', 'flying'] },
      { id: 579, name: 'Reuniclus', level: 59, types: ['psychic'], ability: 'Magic Guard', item: null, moves: ['Psychic', 'Energy Ball', 'Focus Blast', 'Recover'], moveTypes: ['psychic', 'grass', 'fighting'] },
      { id: 576, name: 'Gothitelle', level: 59, types: ['psychic'], ability: 'Frisk', item: null, moves: ['Psychic', 'Shadow Ball', 'Thunderbolt', 'Calm Mind'], moveTypes: ['psychic', 'ghost', 'electric'] },
      { id: 65,  name: 'Alakazam', level: 61, types: ['psychic'], ability: 'Synchronize', item: 'Sitrus Berry', moves: ['Psychic', 'Focus Blast', 'Shadow Ball', 'Energy Ball'], moveTypes: ['psychic', 'fighting', 'ghost', 'grass'] }
    ]
  },
  {
    id: 'e4-marshal', stage: 9, group: 'league', category: 'Elite Four', name: 'Marshal', city: 'Pokémon League',
    specialty: 'fighting', badge: 'Tứ Đại Thiên Vương #4', reward: '4/4 League', levelCap: 58, challengeLevelCap: 61,
    strategy: 'MỌI CON của Marshal đều có chiêu Đá bắn rụng hệ Bay và Payback đập hệ Tâm linh chậm! Dùng Tâm linh tốc độ cao (Espeon, Starmie, Sigilyph) hoặc hệ Ma (Chandelure). Đừng gây Bỏng/Độc lên Throh & Conkeldurr (Guts)!',
    team: [
      { id: 538, name: 'Throh', level: 56, types: ['fighting'], ability: 'Guts', item: null, moves: ['Storm Throw', 'Bulldoze', 'Rock Tomb', 'Payback'], moveTypes: ['fighting', 'ground', 'rock', 'dark'] },
      { id: 539, name: 'Sawk', level: 56, types: ['fighting'], ability: 'Sturdy', item: null, moves: ['Brick Break', 'Retaliate', 'Rock Slide', 'Payback'], moveTypes: ['fighting', 'normal', 'rock', 'dark'] },
      { id: 620, name: 'Mienshao', level: 56, types: ['fighting'], ability: 'Regenerator', item: null, moves: ['Hi Jump Kick', 'U-turn', 'Bounce', 'Retaliate'], moveTypes: ['fighting', 'bug', 'flying', 'normal'] },
      { id: 534, name: 'Conkeldurr', level: 58, types: ['fighting'], ability: 'Guts', item: 'Sitrus Berry', moves: ['Hammer Arm', 'Bulk Up', 'Stone Edge', 'Retaliate'], moveTypes: ['fighting', 'rock', 'normal'] }
    ],
    challengeTeam: [
      { id: 538, name: 'Throh', level: 59, types: ['fighting'], ability: 'Guts', item: null, moves: ['Storm Throw', 'Earthquake', 'Rock Slide', 'Payback'], moveTypes: ['fighting', 'ground', 'rock', 'dark'] },
      { id: 539, name: 'Sawk', level: 59, types: ['fighting'], ability: 'Sturdy', item: null, moves: ['Close Combat', 'Retaliate', 'Rock Slide', 'Payback'], moveTypes: ['fighting', 'normal', 'rock', 'dark'] },
      { id: 620, name: 'Mienshao', level: 59, types: ['fighting'], ability: 'Regenerator', item: null, moves: ['Hi Jump Kick', 'U-turn', 'Bounce', 'Retaliate'], moveTypes: ['fighting', 'bug', 'flying', 'normal'] },
      { id: 448, name: 'Lucario', level: 59, types: ['fighting', 'steel'], ability: 'Inner Focus', item: null, moves: ['Close Combat', 'ExtremeSpeed', 'Crunch', 'Rock Slide'], moveTypes: ['fighting', 'normal', 'dark', 'rock'] },
      { id: 534, name: 'Conkeldurr', level: 61, types: ['fighting'], ability: 'Guts', item: 'Sitrus Berry', moves: ['Hammer Arm', 'Bulk Up', 'Stone Edge', 'Retaliate'], moveTypes: ['fighting', 'rock', 'normal'] }
    ]
  },
  {
    id: 'champion-iris', stage: 9, group: 'league', category: 'Champion', name: 'Champion Iris', city: 'Pokémon League',
    specialty: 'dragon', badge: 'Unova Champion', reward: 'Hall of Fame!', levelCap: 59, challengeLevelCap: 63,
    strategy: 'Trận đỉnh cao nhất cốt truyện! Mang hệ Băng (Mamoswine Ice Shard, Weavile, Starmie, Lapras) + Đấu sĩ/Đất (trị Aggron 4x, Lapras, Hydreigon). LƯU Ý CỰC MẠNH: Haxorus có MOLD BREAKER (xuyên Levitate!) & cầm FOCUS SASH → phá Sash rồi dùng chiêu ưu tiên (Ice Shard / ExtremeSpeed / Aqua Jet)!',
    team: [
      { id: 635, name: 'Hydreigon', level: 57, types: ['dark', 'dragon'], ability: 'Levitate', item: null, moves: ['Flamethrower', 'Charge Beam', 'Dragon Pulse', 'Surf'], moveTypes: ['fire', 'electric', 'dragon', 'water'] },
      { id: 621, name: 'Druddigon', level: 57, types: ['dragon'], ability: 'Sheer Force', item: 'Life Orb', moves: ['Rock Slide', 'Flamethrower', 'Dragon Tail', 'Focus Blast'], moveTypes: ['rock', 'fire', 'dragon', 'fighting'] },
      { id: 306, name: 'Aggron', level: 57, types: ['steel', 'rock'], ability: 'Rock Head', item: null, moves: ['Earthquake', 'Double-Edge', 'Rock Slide', 'Autotomize'], moveTypes: ['ground', 'normal', 'rock'] },
      { id: 131, name: 'Lapras', level: 57, types: ['water', 'ice'], ability: 'Water Absorb', item: null, moves: ['Surf', 'Ice Beam', 'Thunderbolt', 'Sing'], moveTypes: ['water', 'ice', 'electric'] },
      { id: 567, name: 'Archeops', level: 57, types: ['rock', 'flying'], ability: 'Defeatist', item: null, moves: ['Acrobatics', 'Rock Slide', 'Dragon Claw', 'Endeavor'], moveTypes: ['flying', 'rock', 'dragon', 'normal'] },
      { id: 612, name: 'Haxorus', level: 59, types: ['dragon'], ability: 'Mold Breaker', item: 'Focus Sash', moves: ['Earthquake', 'X-Scissor', 'Dual Chop', 'Dragon Dance'], moveTypes: ['ground', 'bug', 'dragon'] }
    ],
    challengeTeam: [
      { id: 635, name: 'Hydreigon', level: 61, types: ['dark', 'dragon'], ability: 'Levitate', item: 'Wise Glasses', moves: ['Flamethrower', 'Charge Beam', 'Dragon Pulse', 'Surf'], moveTypes: ['fire', 'electric', 'dragon', 'water'] },
      { id: 621, name: 'Druddigon', level: 61, types: ['dragon'], ability: 'Sheer Force', item: 'Life Orb', moves: ['Rock Slide', 'Flamethrower', 'Dragon Tail', 'Focus Blast'], moveTypes: ['rock', 'fire', 'dragon', 'fighting'] },
      { id: 306, name: 'Aggron', level: 61, types: ['steel', 'rock'], ability: 'Rock Head', item: 'Muscle Band', moves: ['Earthquake', 'Double-Edge', 'Rock Slide', 'Autotomize'], moveTypes: ['ground', 'normal', 'rock'] },
      { id: 131, name: 'Lapras', level: 61, types: ['water', 'ice'], ability: 'Water Absorb', item: 'Leftovers', moves: ['Surf', 'Ice Beam', 'Thunderbolt', 'Sing'], moveTypes: ['water', 'ice', 'electric'] },
      { id: 567, name: 'Archeops', level: 61, types: ['rock', 'flying'], ability: 'Defeatist', item: 'Flying Gem', moves: ['Acrobatics', 'Rock Slide', 'Dragon Claw', 'Endeavor'], moveTypes: ['flying', 'rock', 'dragon', 'normal'] },
      { id: 612, name: 'Haxorus', level: 63, types: ['dragon'], ability: 'Mold Breaker', item: 'Focus Sash', moves: ['Earthquake', 'X-Scissor', 'Dual Chop', 'Dragon Dance'], moveTypes: ['ground', 'bug', 'dragon'] }
    ]
  },
  // POST-GAME BOSSES (Stage 10)
  {
    id: 'post-alder', stage: 10, group: 'postgame', category: 'Post-game', name: 'Alder', city: 'Floccesy Town',
    specialty: 'bug', badge: 'Former Champion', reward: 'Mở khóa Benga (White Treehollow)', levelCap: 62, challengeLevelCap: 66,
    strategy: 'Cựu vô địch Unova! Escavalier chỉ sợ Lửa 4x, còn Volcarona (Ace Lv 62) sợ Đá 4x — đừng để Volcarona nhảy Quiver Dance! Accelgor tốc độ 145 cực nhanh nhưng thủ vật lý rất giấy.',
    team: [
      { id: 617, name: 'Accelgor', level: 60, types: ['bug'], ability: 'Hydration', item: null, moves: ['Bug Buzz', 'Focus Blast', 'Giga Drain', 'Acid Spray'], moveTypes: ['bug', 'fighting', 'grass', 'poison'] },
      { id: 589, name: 'Escavalier', level: 60, types: ['bug', 'steel'], ability: 'Swarm', item: null, moves: ['X-Scissor', 'Iron Head', 'Reversal', 'Swords Dance'], moveTypes: ['bug', 'steel', 'fighting'] },
      { id: 626, name: 'Bouffalant', level: 60, types: ['normal'], ability: 'Reckless', item: null, moves: ['Head Charge', 'Megahorn', 'Earthquake', 'Wild Charge'], moveTypes: ['normal', 'bug', 'ground', 'electric'] },
      { id: 534, name: 'Conkeldurr', level: 60, types: ['fighting'], ability: 'Guts', item: null, moves: ['Superpower', 'Stone Edge', 'Poison Jab', 'Earthquake'], moveTypes: ['fighting', 'rock', 'poison', 'ground'] },
      { id: 628, name: 'Braviary', level: 60, types: ['normal', 'flying'], ability: 'Sheer Force', item: null, moves: ['Crush Claw', 'Superpower', 'Aerial Ace', 'Rock Slide'], moveTypes: ['normal', 'fighting', 'flying', 'rock'] },
      { id: 637, name: 'Volcarona', level: 62, types: ['bug', 'fire'], ability: 'Flame Body', item: null, moves: ['Heat Wave', 'Quiver Dance', 'Silver Wind', 'Psychic'], moveTypes: ['fire', 'bug', 'psychic'] }
    ]
  },
  {
    id: 'post-n', stage: 10, group: 'postgame', category: 'Post-game', name: 'N (Reshiram)', city: "N's Castle",
    specialty: 'dragon', badge: 'Post-game Legend', reward: 'Light Stone → Bắt Reshiram Lv 70!', levelCap: 70, challengeLevelCap: 74,
    strategy: 'Trong White 2, N dùng Reshiram Lv 70 (Turboblaze xuyên Ability phòng thủ!). Thắng N xong bạn nhận Light Stone để lên đỉnh Dragonspiral Tower bắt Reshiram Lv 70, sau đó vào Giant Chasm bắt Kyurem để hợp thể thành White Kyurem!',
    team: [
      { id: 643, name: 'Reshiram', level: 70, types: ['dragon', 'fire'], ability: 'Turboblaze', item: null, moves: ['Fusion Flare', 'Dragon Pulse', 'Hyper Voice', 'Extrasensory'], moveTypes: ['fire', 'dragon', 'normal', 'psychic'] }
    ]
  },
  {
    id: 'post-cynthia', stage: 10, group: 'postgame', category: 'Post-game', name: 'Cynthia', city: 'Undella Town (Xuân/Hè)',
    specialty: 'dragon', badge: 'Sinnoh Champion', reward: 'Trùm Post-game mạnh nhất!', levelCap: 78, challengeLevelCap: 82,
    strategy: 'Trùm kinh điển mạnh bậc nhất cả series! LƯU Ý GEN 5: Spiritomb (Ma/Bóng tối) KHÔNG CÓ ĐIỂM YẾU nào ở Gen 5 (chưa có hệ Tiên!) và Togekiss vẫn là hệ Thường/Bay (yếu Điện/Đá/Băng)! Garchomp Lv 78 sợ Băng 4x nhưng cực nhanh (Base Spe 102) — kiểm tra Speed Check hoặc dùng Ice Shard!',
    team: [
      { id: 442, name: 'Spiritomb', level: 76, types: ['ghost', 'dark'], ability: 'Pressure', item: null, moves: ['Dark Pulse', 'Psychic', 'Shadow Ball', 'Silver Wind'], moveTypes: ['dark', 'psychic', 'ghost', 'bug'] },
      { id: 350, name: 'Milotic', level: 76, types: ['water'], ability: 'Marvel Scale', item: null, moves: ['Surf', 'Ice Beam', 'Dragon Pulse', 'Recover'], moveTypes: ['water', 'ice', 'dragon'] },
      { id: 468, name: 'Togekiss', level: 76, types: ['normal', 'flying'], ability: 'Serene Grace', item: null, moves: ['Air Slash', 'Aura Sphere', 'Water Pulse', 'Silver Wind'], moveTypes: ['flying', 'fighting', 'water', 'bug'] },
      { id: 448, name: 'Lucario', level: 76, types: ['fighting', 'steel'], ability: 'Steadfast', item: null, moves: ['Aura Sphere', 'Flash Cannon', 'Shadow Ball', 'Dragon Pulse'], moveTypes: ['fighting', 'steel', 'ghost', 'dragon'] },
      { id: 471, name: 'Glaceon', level: 76, types: ['ice'], ability: 'Snow Cloak', item: null, moves: ['Ice Beam', 'Water Pulse', 'Shadow Ball', 'Barrier'], moveTypes: ['ice', 'water', 'ghost'] },
      { id: 445, name: 'Garchomp', level: 78, types: ['dragon', 'ground'], ability: 'Sand Veil', item: null, moves: ['Dragon Rush', 'Earthquake', 'Brick Break', 'Giga Impact'], moveTypes: ['dragon', 'ground', 'fighting', 'normal'] }
    ]
  },
  {
    id: 'post-colress', stage: 10, group: 'postgame', category: 'Post-game', name: 'Colress (Rematch)', city: 'Plasma Frigate (P2 Lab)',
    specialty: 'steel', badge: 'Daily Rematch', reward: 'Luyện cấp cực ngon mỗi ngày', levelCap: 74, challengeLevelCap: 78,
    strategy: 'Đội hình nâng cấp toàn diện! Rotom-Wash (Điện/Nước + Levitate) CHỈ sợ duy nhất hệ Cỏ và cầm Life Orb + Will-O-Wisp. Magneton cầm Eviolite, Klinklang cầm Air Balloon + Shift Gear — mang theo hệ Lửa, Đất, Đấu sĩ và 1 con hệ Cỏ!',
    team: [
      { id: 82,  name: 'Magneton', level: 72, types: ['electric', 'steel'], ability: 'Sturdy', item: 'Eviolite', moves: ['Volt Switch', 'Flash Cannon', 'Tri Attack', 'Thunder Wave'], moveTypes: ['electric', 'steel', 'normal'] },
      { id: 462, name: 'Magnezone', level: 72, types: ['electric', 'steel'], ability: 'Sturdy', item: 'Wise Glasses', moves: ['Thunderbolt', 'Flash Cannon', 'Hyper Beam', 'Thunder Wave'], moveTypes: ['electric', 'steel', 'normal'] },
      { id: 479, spriteId: 10009, name: 'Rotom-Wash', level: 72, types: ['electric', 'water'], ability: 'Levitate', item: 'Life Orb', moves: ['Discharge', 'Hydro Pump', 'Will-O-Wisp', 'Substitute'], moveTypes: ['electric', 'water'] },
      { id: 376, name: 'Metagross', level: 72, types: ['steel', 'psychic'], ability: 'Clear Body', item: 'Muscle Band', moves: ['Meteor Mash', 'Zen Headbutt', 'Rock Slide', 'Agility'], moveTypes: ['steel', 'psychic', 'rock'] },
      { id: 606, name: 'Beheeyem', level: 72, types: ['psychic'], ability: 'Synchronize', item: 'Leftovers', moves: ['Psychic', 'Energy Ball', 'Calm Mind', 'Recover'], moveTypes: ['psychic', 'grass'] },
      { id: 601, name: 'Klinklang', level: 74, types: ['steel'], ability: 'Plus', item: 'Air Balloon', moves: ['Gear Grind', 'Wild Charge', 'Giga Impact', 'Shift Gear'], moveTypes: ['steel', 'electric', 'normal'] }
    ]
  },
  {
    id: 'post-benga', stage: 10, group: 'postgame', category: 'White 2 Exclusive', name: 'Benga (Treehollow)', city: 'White Treehollow (Area 10)',
    specialty: 'dragon', badge: 'Độc quyền White 2!', reward: 'Shiny Dratini Lv 1 (tại nhà Alder)!', levelCap: 80, challengeLevelCap: 85,
    strategy: 'TRÙM ĐỘC QUYỀN WHITE 2 (Black 2 là Black Tower với Latios + Garchomp)! LƯU Ý: Trong White Treehollow KHÔNG dùng được đồ hồi máu trong túi (nhưng Held Item như Leftovers/Sitrus Berry vẫn hoạt động!). Dragonite sợ Băng 4x, Volcarona sợ Đá 4x, còn Latias cầm White Herb (xóa giảm SpA sau phát Draco Meteor đầu tiên!).',
    team: [
      { id: 380, name: 'Latias', level: 80, types: ['dragon', 'psychic'], ability: 'Levitate', item: 'White Herb', moves: ['Draco Meteor', 'Psychic', 'Icy Wind', 'Thunderbolt'], moveTypes: ['dragon', 'psychic', 'ice', 'electric'] },
      { id: 149, name: 'Dragonite', level: 80, types: ['dragon', 'flying'], ability: 'Inner Focus', item: null, moves: ['Outrage', 'Focus Blast', 'Fire Blast', 'Dragon Dance'], moveTypes: ['dragon', 'fighting', 'fire'] },
      { id: 637, name: 'Volcarona', level: 80, types: ['bug', 'fire'], ability: 'Flame Body', item: null, moves: ['Fire Blast', 'Bug Buzz', 'Psychic', 'Quiver Dance'], moveTypes: ['fire', 'bug', 'psychic'] }
    ]
  }
];

window.W2BossDB = {
  getEffectiveBoss(boss, mode, playerStarter = 'oshawott') {
    if (!boss) return null;
    const baseTeam = (boss.starterTeams && boss.starterTeams[playerStarter])
      ? boss.starterTeams[playerStarter]
      : boss.team;

    if (mode === 'challenge') {
      if (boss.challengeTeam) {
        return {
          ...boss,
          activeMode: 'challenge',
          levelCap: boss.challengeLevelCap || boss.levelCap + 4,
          team: boss.challengeTeam
        };
      }
      const bump = boss.challengeLevelCap ? Math.max(1, boss.challengeLevelCap - boss.levelCap) : 4;
      return {
        ...boss,
        activeMode: 'challenge',
        levelCap: boss.challengeLevelCap || boss.levelCap + 4,
        team: baseTeam.map(m => ({ ...m, level: Math.min(100, m.level + bump) }))
      };
    }
    return { ...boss, activeMode: 'normal', team: baseTeam };
  }
};
