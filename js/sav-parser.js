// ============================================================================
// Pure JS Pokémon Black 2 / White 2 (.sav) Complete Read-Only Decoder — V2.2
// Uses complete official Gen 1–5 tables: 164 Abilities, ALL 559 Moves
// (+Gen 5 Types, Category, PP), Hidden Power IVs, Held Items, IVs, EVs,
// Real Stats, Egg flag, Exact 6-group EXP-to-Level, Party & All 24 PC Boxes!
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

  // Complete Gen 1–5 Ability index list (1..164)
  const ABILITIES_LIST = [
    '', 'Stench','Drizzle','Speed Boost','Battle Armor','Sturdy','Damp','Limber','Sand Veil','Static',
    'Volt Absorb','Water Absorb','Oblivious','Cloud Nine','Compound Eyes','Insomnia','Color Change','Immunity','Flash Fire','Shield Dust',
    'Own Tempo','Suction Cups','Intimidate','Shadow Tag','Rough Skin','Wonder Guard','Levitate','Effect Spore','Synchronize','Clear Body',
    'Natural Cure','Lightning Rod','Serene Grace','Swift Swim','Chlorophyll','Illuminate','Trace','Huge Power','Poison Point','Inner Focus',
    'Magma Armor','Water Veil','Magnet Pull','Soundproof','Rain Dish','Sand Stream','Pressure','Thick Fat','Early Bird','Flame Body',
    'Run Away','Keen Eye','Hyper Cutter','Pickup','Truant','Hustle','Cute Charm','Plus','Minus','Forecast',
    'Sticky Hold','Shed Skin','Guts','Marvel Scale','Liquid Ooze','Overgrow','Blaze','Torrent','Swarm','Rock Head',
    'Drought','Arena Trap','Vital Spirit','White Smoke','Pure Power','Shell Armor','Air Lock','Tangled Feet','Motor Drive','Rivalry',
    'Steadfast','Snow Cloak','Gluttony','Anger Point','Unburden','Heatproof','Simple','Dry Skin','Download','Iron Fist',
    'Poison Heal','Adaptability','Skill Link','Hydration','Solar Power','Quick Feet','Normalize','Sniper','Magic Guard','No Guard',
    'Stall','Technician','Leaf Guard','Klutz','Mold Breaker','Super Luck','Aftermath','Anticipation','Forewarn','Unaware',
    'Tinted Lens','Filter','Slow Start','Scrappy','Storm Drain','Ice Body','Solid Rock','Snow Warning','Honey Gather','Frisk',
    'Reckless','Multitype','Flower Gift','Bad Dreams','Pickpocket','Sheer Force','Contrary','Unnerve','Defiant','Defeatist',
    'Cursed Body','Healer','Friend Guard','Weak Armor','Heavy Metal','Light Metal','Multiscale','Toxic Boost','Flare Boost','Harvest',
    'Telepathy','Moody','Overcoat','Poison Touch','Regenerator','Big Pecks','Sand Rush','Wonder Skin','Analytic','Illusion',
    'Imposter','Infiltrator','Mummy','Moxie','Justified','Rattled','Magic Bounce','Sap Sipper','Prankster','Sand Force',
    'Iron Barbs','Zen Mode','Victory Star','Turboblaze','Teravolt'
  ];

  // Gen 5 Key Held Items (Internal Item Index -> Name)
  const ITEM_NAMES = {
    0: '', 17: 'Potion', 26: 'Fresh Water', 79: 'Repel', 149: 'Cheri Berry', 150: 'Chesto Berry',
    151: 'Pecha Berry', 152: 'Rawst Berry', 153: 'Aspear Berry', 154: 'Leppa Berry', 155: 'Oran Berry',
    156: 'Persim Berry', 157: 'Lum Berry', 158: 'Sitrus Berry', 184: 'Occa Berry', 185: 'Passho Berry',
    186: 'Wacan Berry', 187: 'Rindo Berry', 188: 'Yache Berry', 189: 'Chople Berry', 194: 'Shuca Berry',
    199: 'Haban Berry', 213: 'BrightPowder', 214: 'White Herb', 215: 'Macho Brace', 216: 'Exp. Share',
    217: 'Quick Claw', 218: 'Soothe Bell', 219: 'Mental Herb', 220: 'Choice Band', 221: "King's Rock",
    222: 'SilverPowder', 223: 'Amulet Coin', 224: 'Cleanse Tag', 225: 'Soul Dew', 228: 'Smoke Ball',
    229: 'Everstone', 230: 'Focus Band', 231: 'Lucky Egg', 232: 'Scope Lens', 233: 'Metal Coat',
    234: 'Leftovers', 235: 'Dragon Scale', 236: 'Light Ball', 237: 'Soft Sand', 238: 'Hard Stone',
    239: 'Miracle Seed', 240: 'BlackGlasses', 241: 'Black Belt', 242: 'Magnet', 243: 'Mystic Water',
    244: 'Sharp Beak', 245: 'Poison Barb', 246: 'NeverMeltIce', 247: 'Spell Tag', 248: 'TwistedSpoon',
    249: 'Charcoal', 250: 'Dragon Fang', 251: 'Silk Scarf', 253: 'Shell Bell', 254: 'Sea Incense',
    255: 'Lax Incense', 265: 'Wide Lens', 266: 'Muscle Band', 267: 'Wise Glasses', 268: 'Expert Belt',
    269: 'Light Clay', 270: 'Life Orb', 271: 'Power Herb', 272: 'Toxic Orb', 273: 'Flame Orb',
    275: 'Focus Sash', 276: 'Zoom Lens', 277: 'Metronome', 281: 'Black Sludge', 282: 'Icy Rock',
    283: 'Smooth Rock', 284: 'Heat Rock', 285: 'Damp Rock', 287: 'Choice Scarf', 288: 'Sticky Barb',
    289: 'Power Bracer', 290: 'Power Belt', 291: 'Power Lens', 292: 'Power Band', 293: 'Power Anklet',
    294: 'Power Weight', 295: 'Shed Shell', 296: 'Big Root', 297: 'Choice Specs', 322: 'Electirizer',
    323: 'Magmarizer', 326: 'Razor Claw', 327: 'Razor Fang', 538: 'Eviolite', 539: 'Float Stone',
    540: 'Rocky Helmet', 541: 'Air Balloon', 542: 'Red Card', 547: 'Fire Gem', 548: 'Water Gem',
    549: 'Electric Gem', 550: 'Grass Gem', 551: 'Ice Gem', 552: 'Fighting Gem', 553: 'Poison Gem',
    554: 'Ground Gem', 555: 'Flying Gem', 556: 'Psychic Gem', 557: 'Bug Gem', 558: 'Rock Gem',
    559: 'Ghost Gem', 560: 'Dragon Gem', 561: 'Dark Gem', 562: 'Steel Gem', 564: 'Normal Gem'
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

  function decryptMon(bytes, offset, size) {
    const d = bytes.slice(offset, offset + size);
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
    const u = new Uint8Array(size);
    u.set(d.subarray(0, 8), 0);
    for (let phys = 0; phys < 4; phys++) {
      const logical = ord.charCodeAt(phys) - 65;
      u.set(d.subarray(8 + phys * 32, 8 + (phys + 1) * 32), 8 + logical * 32);
    }

    const uv = new DataView(u.buffer, u.byteOffset, u.byteLength);
    if (size >= 220) {
      u.set(d.subarray(0x88, 220), 0x88);
      let bseed = pid >>> 0;
      for (let i = 0; i < 42; i++) {
        bseed = lcgNext(bseed);
        const key = (bseed >>> 16) & 0xFFFF;
        const pos = 0x88 + i * 2;
        const w = (uv.getUint16(pos, true) ^ key) & 0xFFFF;
        uv.setUint16(pos, w, true);
      }
    }

    const speciesId = uv.getUint16(0x08, true);
    if (speciesId === 0 || speciesId > 649) return null;

    const heldItemId = uv.getUint16(0x0A, true);
    const exp = uv.getUint32(0x10, true);
    const friendship = u[0x14];
    const abilityId = u[0x15];
    const evs = [u[0x18], u[0x19], u[0x1A], u[0x1C], u[0x1D], u[0x1B]];

    const iv32 = uv.getUint32(0x38, true);
    const ivs = [
      iv32 & 31,
      (iv32 >>> 5) & 31,
      (iv32 >>> 10) & 31,
      (iv32 >>> 20) & 31,
      (iv32 >>> 25) & 31,
      (iv32 >>> 15) & 31
    ];
    const isEgg = ((iv32 >>> 30) & 1) === 1;
    const natureId = u[0x41];
    const nature = NATURES[natureId] || '';
    const nickname = readGen5String(uv, 0x48, 11);

    const movesDb = window.W2_MOVES_559 || {};
    const moves = [];
    const moveNames = [];
    const moveTypesSet = new Set();
    const hiddenPower = (window.W2StatCalc && window.W2StatCalc.calcHiddenPower)
      ? window.W2StatCalc.calcHiddenPower(ivs)
      : null;

    for (let m = 0; m < 4; m++) {
      const mid = uv.getUint16(0x28 + m * 2, true);
      const pp = u[0x30 + m];
      if (!mid) continue;
      if (mid === 237 && hiddenPower) {
        const meta = window.W2_TYPE_META && window.W2_TYPE_META[hiddenPower.type];
        const hpLabel = `Hidden Power [${meta ? meta.vi : hiddenPower.type} ${hiddenPower.power}]`;
        moves.push({ id: mid, name: hpLabel, type: hiddenPower.type, category: 'spec', power: hiddenPower.power, pp });
        moveNames.push(hpLabel);
        moveTypesSet.add(hiddenPower.type);
        continue;
      }
      const info = movesDb[mid];
      if (info) {
        moves.push({ id: mid, name: info[0], type: info[1], category: info[2], pp });
        moveNames.push(info[0]);
        if (info[2] !== 'stat') moveTypesSet.add(info[1]);
      } else {
        moves.push({ id: mid, name: `Move #${mid}`, type: null, category: 'phys', pp });
        moveNames.push(`Move #${mid}`);
      }
    }

    let level = (window.W2ExpCalc && window.W2ExpCalc.levelFromExp)
      ? window.W2ExpCalc.levelFromExp(speciesId, exp)
      : Math.max(1, Math.min(100, Math.round(Math.cbrt(exp || 1))));
    let curHp = null;
    let maxHp = null;
    let realStats = null;

    if (size >= 220) {
      level = u[0x8C];
      curHp = uv.getUint16(0x8E, true);
      maxHp = uv.getUint16(0x90, true);
      realStats = [
        maxHp,
        uv.getUint16(0x92, true),
        uv.getUint16(0x94, true),
        uv.getUint16(0x98, true),
        uv.getUint16(0x9A, true),
        uv.getUint16(0x96, true)
      ];
    } else if (window.W2PokemonDB && window.W2StatCalc) {
      const dex = window.W2PokemonDB.findLocal(String(speciesId));
      if (dex && dex.stats) {
        realStats = window.W2StatCalc.calcStats(dex.stats, level, ivs, evs, nature, speciesId);
      }
    }

    return {
      id: speciesId,
      nickname,
      isEgg,
      level,
      exp,
      curHp,
      maxHp,
      realStats,
      heldItemId,
      heldItemName: ITEM_NAMES[heldItemId] || (heldItemId ? `Item #${heldItemId}` : ''),
      friendship,
      abilityId,
      abilityName: ABILITIES_LIST[abilityId] || '',
      nature,
      ivs,
      evs,
      hiddenPower,
      moves,
      moveNames,
      moveTypes: [...moveTypesSet]
    };
  }

  function readSlotCandidate(bytes, dv, base, slotIndex) {
    if (base + 0x26000 > bytes.length) return null;
    const versionId = bytes[base + 0x1941F];
    const magicB2W2 = dv.getUint32(base + 0x25F9C, true) === 0x31053527;
    const magicBW1 = dv.getUint32(base + 0x23F9C, true) === 0x31053527;

    if (versionId === 20 || versionId === 21 || (magicBW1 && !magicB2W2)) {
      return { isBW1: true, versionId };
    }

    const partyCount = dv.getUint32(base + 0x18E04, true);
    if (partyCount < 1 || partyCount > 6) return null;

    const party = [];
    for (let i = 0; i < partyCount; i++) {
      const mon = decryptMon(bytes, base + 0x18E08 + i * 220, 220);
      if (mon) party.push(mon);
    }
    if (party.length === 0) return null;

    const trainerName = readGen5String(dv, base + 0x19404, 8);
    const hours = dv.getUint16(base + 0x19424, true);
    const mins = bytes[base + 0x19426];
    const secs = bytes[base + 0x19427];
    const money = dv.getUint32(base + 0x21100, true);
    const badgesByte = bytes[base + 0x21104];
    let badgeCount = 0;
    for (let bit = 0; bit < 8; bit++) {
      if ((badgesByte >> bit) & 1) badgeCount++;
    }

    const pcBox = [];
    for (let box = 0; box < 24; box++) {
      const boxBase = base + 0x00400 + box * 0x1000;
      for (let slot = 0; slot < 30; slot++) {
        const mon = decryptMon(bytes, boxBase + slot * 136, 136);
        if (mon) {
          mon.box = box + 1;
          mon.slot = slot + 1;
          pcBox.push(mon);
        }
      }
    }

    const versionName = versionId === 22
      ? 'Pokémon White 2'
      : (versionId === 23 ? 'Pokémon Black 2' : 'Pokémon Black 2 / White 2');

    return {
      isBW1: false,
      slotIndex,
      magicValid: magicB2W2,
      saveCounter: magicB2W2 ? dv.getUint32(base + 0x25F94, true) : 0,
      playtimeSeconds: hours * 3600 + mins * 60 + secs,
      versionId,
      versionName,
      trainerName: trainerName || 'Trainer',
      playtime: `${hours}h ${String(mins).padStart(2, '0')}m`,
      money,
      badgeCount,
      suggestedStage: Math.min(9, badgeCount + 1),
      party,
      pcBox
    };
  }

  function parseArrayBuffer(arrayBuffer) {
    const bytes = new Uint8Array(arrayBuffer);
    if (bytes.length > 8 * 1024 * 1024) {
      throw new Error('File quá lớn — có vẻ bạn chọn nhầm file ROM (.nds) thay vì file save (.sav / .dsv 512 KB).');
    }
    if (bytes.length < 0x4C000) {
      throw new Error('File không đúng kích thước save Pokémon White 2 (cần 512 KB, đuôi .sav hoặc .dsv).');
    }

    const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    const c0 = readSlotCandidate(bytes, dv, 0x00000, 0);
    const c1 = readSlotCandidate(bytes, dv, 0x26000, 1);

    if ((c0 && c0.isBW1) && (!c1 || c1.isBW1)) {
      throw new Error('File này là save của Pokémon Black 1 / White 1. Công cụ này giải mã & hỗ trợ riêng cho bản Pokémon White 2 / Black 2!');
    }

    const valid = [c0, c1].filter(c => c && !c.isBW1);
    if (valid.length === 0) {
      throw new Error('Không đọc được đội hình Gen 5 trong file này. Hãy kiểm tra đúng file save .sav / .dsv của Pokémon White 2 (hoặc Black 2).');
    }

    // Prefer valid B2W2 magic, then monotonic saveCounter, then playtime
    valid.sort((a, b) =>
      (Number(b.magicValid) - Number(a.magicValid)) ||
      (b.saveCounter - a.saveCounter) ||
      (b.playtimeSeconds - a.playtimeSeconds)
    );

    const best = valid[0];
    return {
      activeSlot: best.slotIndex,
      versionId: best.versionId,
      versionName: best.versionName,
      trainerName: best.trainerName,
      playtime: best.playtime,
      money: best.money,
      badgeCount: best.badgeCount,
      suggestedStage: best.suggestedStage,
      party: best.party,
      pcBox: best.pcBox
    };
  }

  return { parseArrayBuffer, ABILITIES_LIST, ITEM_NAMES };
})();
