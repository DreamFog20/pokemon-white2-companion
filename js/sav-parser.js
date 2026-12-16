// ============================================================================
// Pure JS Pokémon Black 2 / White 2 (.sav) Party, Move Types & Progress Decoder
// Supports 512 KB NDS .sav files (DSi TwilightMenu / Flashcard / melonDS / DeSmuME)
// ============================================================================

window.W2SavParser = (function () {
  const BLOCK_ORDERS = [
    'ABCD','ABDC','ACBD','ACDB','ADBC','ADCB',
    'BACD','BADC','BCAD','BCDA','BDAC','BDCA',
    'CABD','CADB','CBAD','CBDA','CDAB','CDBA',
    'DABC','DACB','DBAC','DBCA','DCAB','DCBA'
  ];

  const NATURES = [
    'Hardy','Lonely (+Atk -Def)','Brave (+Atk -Spe)','Adamant (+Atk -SpA)','Naughty (+Atk -SpD)',
    'Bold (+Def -Atk)','Docile','Relaxed (+Def -Spe)','Impish (+Def -SpA)','Lax (+Def -SpD)',
    'Timid (+Spe -Atk)','Hasty (+Spe -Def)','Serious','Jolly (+Spe -SpA)','Naive (+Spe -SpD)',
    'Modest (+SpA -Atk)','Mild (+SpA -Def)','Quiet (+SpA -Spe)','Bashful','Rash (+SpA -SpD)',
    'Calm (+SpD -Atk)','Gentle (+SpD -Def)','Sassy (+SpD -Spe)','Careful (+SpD -SpA)','Quirky'
  ];

  const ABILITY_NAMES = {
    5: 'Sturdy', 9: 'Static', 10: 'Volt Absorb', 11: 'Water Absorb', 14: 'Compound Eyes',
    18: 'Flash Fire', 22: 'Intimidate', 26: 'Levitate', 31: 'Lightning Rod', 33: 'Swift Swim',
    34: 'Chlorophyll', 37: 'Huge Power', 38: 'Poison Point', 39: 'Inner Focus', 42: 'Magnet Pull',
    47: 'Thick Fat', 51: 'Keen Eye', 52: 'Hyper Cutter', 53: 'Pickup', 55: 'Hustle',
    62: 'Guts', 65: 'Overgrow', 66: 'Blaze', 67: 'Torrent', 68: 'Swarm', 72: 'Vital Spirit',
    75: 'Shell Armor', 78: 'Motor Drive', 87: 'Dry Skin', 91: 'Adaptability', 92: 'Skill Link',
    98: 'Magic Guard', 104: 'Mold Breaker', 114: 'Storm Drain', 125: 'Sheer Force',
    128: 'Defiant', 142: 'Overcoat', 144: 'Regenerator', 146: 'Sand Rush', 149: 'Illusion',
    153: 'Moxie', 157: 'Sap Sipper', 159: 'Sand Force', 160: 'Iron Barbs'
  };

  // Common Gen 5 offensive move IDs -> [name, type] for automatic coverage detection
  const COMMON_MOVES = {
    7: ['Fire Punch','fire'], 8: ['Ice Punch','ice'], 9: ['ThunderPunch','electric'],
    17: ['Wing Attack','flying'], 19: ['Fly','flying'], 33: ['Tackle','normal'],
    36: ['Take Down','normal'], 44: ['Bite','dark'], 52: ['Ember','fire'],
    53: ['Flamethrower','fire'], 55: ['Water Gun','water'], 57: ['Surf','water'],
    58: ['Ice Beam','ice'], 59: ['Blizzard','ice'], 60: ['Psybeam','psychic'],
    67: ['Low Kick','fighting'], 70: ['Strength','normal'], 75: ['Razor Leaf','grass'],
    84: ['ThunderShock','electric'], 85: ['Thunderbolt','electric'], 87: ['Thunder','electric'],
    89: ['Earthquake','ground'], 91: ['Dig','ground'], 93: ['Confusion','psychic'],
    94: ['Psychic','psychic'], 98: ['Quick Attack','normal'], 126: ['Fire Blast','fire'],
    127: ['Waterfall','water'], 129: ['Swift','normal'], 149: ['Psywave','psychic'],
    157: ['Rock Slide','rock'], 172: ['Flame Wheel','fire'], 179: ['Reversal','fighting'],
    188: ['Sludge Bomb','poison'], 200: ['Outrage','dragon'], 202: ['Giga Drain','grass'],
    210: ['Fury Cutter','bug'], 216: ['Return','normal'], 224: ['Megahorn','bug'],
    231: ['Iron Tail','steel'], 232: ['Metal Claw','steel'], 242: ['Crunch','dark'],
    247: ['Shadow Ball','ghost'], 249: ['Rock Smash','fighting'], 276: ['Superpower','fighting'],
    280: ['Brick Break','fighting'], 314: ['Air Cutter','flying'], 317: ['Rock Tomb','rock'],
    324: ['Signal Beam','bug'], 332: ['Aerial Ace','flying'], 337: ['Dragon Claw','dragon'],
    348: ['Leaf Blade','grass'], 351: ['Shock Wave','electric'], 352: ['Water Pulse','water'],
    366: ['Tailwind','flying'], 369: ['U-turn','bug'], 370: ['Close Combat','fighting'],
    394: ['Flare Blitz','fire'], 395: ['Force Palm','fighting'], 396: ['Aura Sphere','fighting'],
    398: ['Poison Jab','poison'], 399: ['Dark Pulse','dark'], 400: ['Night Slash','dark'],
    401: ['Aqua Tail','water'], 403: ['Air Slash','flying'], 404: ['X-Scissor','bug'],
    405: ['Bug Buzz','bug'], 406: ['Dragon Pulse','dragon'], 409: ['Drain Punch','fighting'],
    411: ['Focus Blast','fighting'], 412: ['Energy Ball','grass'], 414: ['Earth Power','ground'],
    420: ['Ice Shard','ice'], 421: ['Shadow Claw','ghost'], 424: ['Fire Fang','fire'],
    428: ['Zen Headbutt','psychic'], 430: ['Flash Cannon','steel'], 435: ['Discharge','electric'],
    442: ['Iron Head','steel'], 444: ['Stone Edge','rock'], 450: ['Bug Bite','bug'],
    473: ['Psyshock','psychic'], 481: ['Flame Burst','fire'], 488: ['Flame Charge','fire'],
    492: ['Foul Play','dark'], 503: ['Scald','water'], 512: ['Acrobatics','flying'],
    521: ['Volt Switch','electric'], 522: ['Struggle Bug','bug'], 523: ['Bulldoze','ground'],
    526: ['Work Up','normal'], 528: ['Wild Charge','electric'], 529: ['Drill Run','ground'],
    530: ['Dual Chop','dragon'], 534: ['Razor Shell','water'], 539: ['Night Daze','dark']
  };

  function readGen5String(dv, offset, maxChars) {
    let out = '';
    for (let i = 0; i < maxChars; i++) {
      const code = dv.getUint16(offset + i * 2, true);
      if (code === 0xFFFF || code === 0x0000) break;
      out += String.fromCharCode(code);
    }
    return out;
  }

  function lcgNext(seed) {
    return (Math.imul(0x41C64E6D, seed) + 0x6073) >>> 0;
  }

  function decryptPartyMon(bytes, offset) {
    const d = bytes.slice(offset, offset + 220);
    const dv = new DataView(d.buffer, d.byteOffset, d.byteLength);
    const pid = dv.getUint32(0, true);
    const checksum = dv.getUint16(6, true);
    if (pid === 0 && checksum === 0) return null;

    let seed = checksum >>> 0;
    let sum = 0;
    for (let i = 0; i < 64; i++) {
      seed = lcgNext(seed);
      const key = (seed >>> 16) & 0xFFFF;
      const pos = 8 + i * 2;
      const w = (dv.getUint16(pos, true) ^ key) & 0xFFFF;
      dv.setUint16(pos, w, true);
      sum = (sum + w) & 0xFFFF;
    }
    if (sum !== checksum) return null;

    const sv = ((pid >>> 13) & 31) % 24;
    const ord = BLOCK_ORDERS[sv];
    const u = new Uint8Array(220);
    u.set(d.subarray(0, 8), 0);
    for (let phys = 0; phys < 4; phys++) {
      const logical = ord.charCodeAt(phys) - 65;
      u.set(d.subarray(8 + phys * 32, 8 + (phys + 1) * 32), 8 + logical * 32);
    }

    u.set(d.subarray(0x88, 220), 0x88);
    const uv = new DataView(u.buffer, u.byteOffset, u.byteLength);
    let bseed = pid >>> 0;
    for (let i = 0; i < 42; i++) {
      bseed = lcgNext(bseed);
      const key = (bseed >>> 16) & 0xFFFF;
      const pos = 0x88 + i * 2;
      const w = (uv.getUint16(pos, true) ^ key) & 0xFFFF;
      uv.setUint16(pos, w, true);
    }

    const speciesId = uv.getUint16(0x08, true);
    if (speciesId === 0 || speciesId > 649) return null;

    const abilityId = u[0x15];
    const friendship = u[0x14];
    const natureId = u[0x41];
    const level = u[0x8C];
    const curHp = uv.getUint16(0x8E, true);
    const maxHp = uv.getUint16(0x90, true);
    const nickname = readGen5String(uv, 0x48, 11);

    const iv32 = uv.getUint32(0x38, true);
    const ivs = [
      iv32 & 31,
      (iv32 >>> 5) & 31,
      (iv32 >>> 10) & 31,
      (iv32 >>> 20) & 31,
      (iv32 >>> 25) & 31,
      (iv32 >>> 15) & 31
    ];

    const moveIds = [
      uv.getUint16(0x28, true),
      uv.getUint16(0x2A, true),
      uv.getUint16(0x2C, true),
      uv.getUint16(0x2E, true)
    ].filter(id => id > 0);

    const moveNames = [];
    const moveTypesSet = new Set();
    for (const mid of moveIds) {
      if (COMMON_MOVES[mid]) {
        moveNames.push(COMMON_MOVES[mid][0]);
        if (COMMON_MOVES[mid][0] !== 'Work Up' && COMMON_MOVES[mid][0] !== 'Tailwind') {
          moveTypesSet.add(COMMON_MOVES[mid][1]);
        }
      }
    }

    return {
      id: speciesId,
      nickname,
      level,
      curHp,
      maxHp,
      friendship,
      abilityId,
      abilityName: ABILITY_NAMES[abilityId] || '',
      nature: NATURES[natureId] || '',
      ivs,
      moveNames,
      moveTypes: [...moveTypesSet]
    };
  }

  function parseArrayBuffer(arrayBuffer) {
    const bytes = new Uint8Array(arrayBuffer);
    if (bytes.length < 0x4C000) {
      throw new Error('File không đúng kích thước save Pokémon White 2 (cần 512 KB / .sav).');
    }

    const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    const base = 0x00000;
    const trainerName = readGen5String(dv, base + 0x19404, 8);
    const hours = dv.getUint16(base + 0x19424, true);
    const mins = bytes[base + 0x19426];
    const money = dv.getUint32(base + 0x21100, true);
    const badgesByte = bytes[base + 0x21104];
    let badgeCount = 0;
    for (let bit = 0; bit < 8; bit++) {
      if ((badgesByte >> bit) & 1) badgeCount++;
    }

    const partyCount = dv.getUint32(base + 0x18E04, true);
    if (partyCount < 1 || partyCount > 6) {
      throw new Error('Không đọc được đội hình trong file .sav (kiểm tra đúng bản Black 2 / White 2).');
    }

    const party = [];
    for (let i = 0; i < partyCount; i++) {
      const mon = decryptPartyMon(bytes, base + 0x18E08 + i * 220);
      if (mon) party.push(mon);
    }
    if (party.length === 0) {
      throw new Error('Không giải mã được Pokémon nào trong party.');
    }

    return {
      trainerName: trainerName || 'Trainer',
      playtime: `${hours}h ${String(mins).padStart(2, '0')}m`,
      money,
      badgeCount,
      suggestedStage: Math.min(9, badgeCount + 1),
      party
    };
  }

  return { parseArrayBuffer };
})();
