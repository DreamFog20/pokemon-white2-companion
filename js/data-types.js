// ============================================================================
// Gen 5 (Pokémon Black 2 / White 2) Tactical Combat & Stat Engine — V2
// 17 Types (NO Fairy), Steel resists Ghost & Dark (0.5x)
// Supports: Air Balloon, Focus Sash, Mold Breaker / Turboblaze / Teravolt,
// Solid Rock / Filter (0.75x), STAB (1.5x), Phys/Spec split, and Speed Check.
// ============================================================================

window.W2_TYPES = [
  'normal', 'fire', 'water', 'electric', 'grass', 'ice',
  'fighting', 'poison', 'ground', 'flying', 'psychic', 'bug',
  'rock', 'ghost', 'dragon', 'dark', 'steel'
];

window.W2_TYPE_META = {
  normal:   { vi: 'Thường',    short: 'Thg',    en: 'Normal',   color: '#9ca3af', bg: '#4b5563', text: '#ffffff' },
  fire:     { vi: 'Lửa',       short: 'Lửa',    en: 'Fire',     color: '#f97316', bg: '#c2410c', text: '#ffffff' },
  water:    { vi: 'Nước',      short: 'Nước',   en: 'Water',    color: '#3b82f6', bg: '#1d4ed8', text: '#ffffff' },
  electric: { vi: 'Điện',      short: 'Điện',   en: 'Electric', color: '#eab308', bg: '#a16207', text: '#ffffff' },
  grass:    { vi: 'Cỏ',        short: 'Cỏ',     en: 'Grass',    color: '#22c55e', bg: '#15803d', text: '#ffffff' },
  ice:      { vi: 'Băng',      short: 'Băng',   en: 'Ice',      color: '#38bdf8', bg: '#0369a1', text: '#ffffff' },
  fighting: { vi: 'Đấu sĩ',    short: 'Đấu',    en: 'Fighting', color: '#ef4444', bg: '#b91c1c', text: '#ffffff' },
  poison:   { vi: 'Độc',       short: 'Độc',    en: 'Poison',   color: '#a855f7', bg: '#7e22ce', text: '#ffffff' },
  ground:   { vi: 'Đất',       short: 'Đất',    en: 'Ground',   color: '#d97706', bg: '#92400e', text: '#ffffff' },
  flying:   { vi: 'Bay',       short: 'Bay',    en: 'Flying',   color: '#818cf8', bg: '#4338ca', text: '#ffffff' },
  psychic:  { vi: 'Tâm linh',  short: 'T.Linh', en: 'Psychic',  color: '#ec4899', bg: '#be185d', text: '#ffffff' },
  bug:      { vi: 'Bọ',        short: 'Bọ',     en: 'Bug',      color: '#84cc16', bg: '#4d7c0f', text: '#ffffff' },
  rock:     { vi: 'Đá',        short: 'Đá',     en: 'Rock',     color: '#b45309', bg: '#78350f', text: '#ffffff' },
  ghost:    { vi: 'Ma',        short: 'Ma',     en: 'Ghost',    color: '#6366f1', bg: '#3730a3', text: '#ffffff' },
  dragon:   { vi: 'Rồng',      short: 'Rồng',   en: 'Dragon',   color: '#7c3aed', bg: '#4c1d95', text: '#ffffff' },
  dark:     { vi: 'Bóng tối',  short: 'B.Tối',  en: 'Dark',     color: '#52525b', bg: '#27272a', text: '#ffffff' },
  steel:    { vi: 'Thép',      short: 'Thép',   en: 'Steel',    color: '#64748b', bg: '#334155', text: '#ffffff' }
};

window.W2_GEN5_CHART = {
  normal:   { rock: 0.5, ghost: 0, steel: 0.5 },
  fire:     { fire: 0.5, water: 0.5, grass: 2, ice: 2, bug: 2, rock: 0.5, dragon: 0.5, steel: 2 },
  water:    { fire: 2, water: 0.5, grass: 0.5, ground: 2, rock: 2, dragon: 0.5 },
  electric: { water: 2, electric: 0.5, grass: 0.5, ground: 0, flying: 2, dragon: 0.5 },
  grass:    { fire: 0.5, water: 2, grass: 0.5, poison: 0.5, ground: 2, flying: 0.5, bug: 0.5, rock: 2, dragon: 0.5, steel: 0.5 },
  ice:      { fire: 0.5, water: 0.5, grass: 2, ice: 0.5, ground: 2, flying: 2, dragon: 2, steel: 0.5 },
  fighting: { normal: 2, ice: 2, poison: 0.5, flying: 0.5, psychic: 0.5, bug: 0.5, rock: 2, ghost: 0, dark: 2, steel: 2 },
  poison:   { grass: 2, poison: 0.5, ground: 0.5, rock: 0.5, ghost: 0.5, steel: 0 },
  ground:   { fire: 2, electric: 2, grass: 0.5, poison: 2, flying: 0, bug: 0.5, rock: 2, steel: 2 },
  flying:   { electric: 0.5, grass: 2, fighting: 2, bug: 2, rock: 0.5, steel: 0.5 },
  psychic:  { fighting: 2, poison: 2, psychic: 0.5, dark: 0, steel: 0.5 },
  bug:      { fire: 0.5, grass: 2, fighting: 0.5, poison: 0.5, flying: 0.5, psychic: 2, ghost: 0.5, dark: 2, steel: 0.5 },
  rock:     { fire: 2, ice: 2, fighting: 0.5, ground: 0.5, flying: 2, bug: 2, steel: 0.5 },
  ghost:    { normal: 0, psychic: 2, ghost: 2, dark: 0.5, steel: 0.5 },
  dragon:   { dragon: 2, steel: 0.5 },
  dark:     { fighting: 0.5, psychic: 2, ghost: 2, dark: 0.5, steel: 0.5 },
  steel:    { fire: 0.5, water: 0.5, electric: 0.5, ice: 2, rock: 2, steel: 0.5 }
};

// Nature stat modifiers: [Atk, Def, SpA, SpD, Spe] index into 6-stat array [1..5]
window.W2_NATURE_MODS = {
  lonely:  [1, 2], brave:   [1, 5], adamant: [1, 3], naughty: [1, 4],
  bold:    [2, 1], relaxed: [2, 5], impish:  [2, 3], lax:     [2, 4],
  timid:   [5, 1], hasty:   [5, 2], jolly:   [5, 3], naive:   [5, 4],
  modest:  [3, 1], mild:    [3, 2], quiet:   [3, 5], rash:    [3, 4],
  calm:    [4, 1], gentle:  [4, 2], sassy:   [4, 5], careful: [4, 3]
};

window.W2StatCalc = {
  getNatureMultipliers(natureStr) {
    const mults = [1, 1, 1, 1, 1, 1];
    if (!natureStr) return mults;
    const key = String(natureStr).split(/[\s(]/)[0].toLowerCase();
    const pair = window.W2_NATURE_MODS[key];
    if (pair) {
      mults[pair[0]] = 1.1;
      mults[pair[1]] = 0.9;
    }
    return mults;
  },

  /**
   * Exact Gen 5 stat formula: baseStats = [HP, Atk, Def, SpA, SpD, Spe]
   */
  calcStats(baseStats, level, ivs = [15,15,15,15,15,15], evs = [0,0,0,0,0,0], natureStr = '', speciesId = 0) {
    if (!baseStats || baseStats.length < 6) return null;
    const lv = Math.max(1, Math.min(100, Number(level) || 1));
    const nm = this.getNatureMultipliers(natureStr);
    const out = [];
    for (let i = 0; i < 6; i++) {
      const base = baseStats[i];
      const iv = ivs && typeof ivs[i] === 'number' ? ivs[i] : 15;
      const ev = evs && typeof evs[i] === 'number' ? evs[i] : 0;
      if (i === 0) {
        out.push(speciesId === 292 ? 1 : Math.floor(((2 * base + iv + Math.floor(ev / 4)) * lv) / 100) + lv + 10);
      } else {
        const raw = Math.floor(((2 * base + iv + Math.floor(ev / 4)) * lv) / 100) + 5;
        out.push(Math.floor(raw * nm[i]));
      }
    }
    return out;
  },

  /**
   * Estimate Boss Speed in B2W2 (Boss trainers typically have 18-30 IVs, neutral nature; Challenge/Champion ~30 IV)
   */
  estimateBossSpeed(baseSpe, level, isHighTier = false) {
    if (!baseSpe || !level) return null;
    const ivMid = isHighTier ? 28 : 20;
    const lv = Number(level);
    const min = Math.floor(((2 * baseSpe + 12) * lv) / 100) + 5;
    const est = Math.floor(((2 * baseSpe + ivMid) * lv) / 100) + 5;
    const max = Math.floor((Math.floor(((2 * baseSpe + 31) * lv) / 100) + 5) * 1.1);
    return { min, est, max };
  },

  getPlayerSpeed(playerMon, baseStats) {
    if (playerMon.realStats && playerMon.realStats[5]) {
      return { value: playerMon.realStats[5], exact: true };
    }
    if (baseStats && baseStats[5]) {
      const calc = this.calcStats(
        baseStats,
        playerMon.level || 25,
        playerMon.ivs || [15,15,15,15,15,15],
        playerMon.evs || [0,0,0,0,0,24],
        playerMon.nature || '',
        playerMon.id
      );
      return { value: calc ? calc[5] : null, exact: false };
    }
    return { value: null, exact: false };
  },

  /**
   * Exact Gen 3-5 Hidden Power calculation from 6 IVs [HP, Atk, Def, SpA, SpD, Spe]
   * Returns { type, power } (16 types excluding Normal; power 30..70)
   */
  calcHiddenPower(ivs) {
    if (!Array.isArray(ivs) || ivs.length < 6) return null;
    const [hp, atk, def, spa, spd, spe] = ivs;
    const hpTypes = [
      'fighting', 'flying', 'poison', 'ground', 'rock', 'bug', 'ghost', 'steel',
      'fire', 'water', 'grass', 'electric', 'psychic', 'ice', 'dragon', 'dark'
    ];
    // Bit order in Gen 3-5 formula: HP(1), Atk(2), Def(4), Spe(8), SpA(16), SpD(32)
    const y = (hp & 1) + ((atk & 1) << 1) + ((def & 1) << 2) + ((spe & 1) << 3) + ((spa & 1) << 4) + ((spd & 1) << 5);
    const typeIdx = Math.floor((y * 15) / 63);
    const x = ((hp >> 1) & 1) + (((atk >> 1) & 1) << 1) + (((def >> 1) & 1) << 2) + (((spe >> 1) & 1) << 3) + (((spa >> 1) & 1) << 4) + (((spd >> 1) & 1) << 5);
    const power = Math.floor((x * 40) / 63) + 30;
    return { type: hpTypes[typeIdx], power };
  }
};

window.W2TypeCalc = {
  isAbilityPiercing(abilityName) {
    const ab = (abilityName || '').toLowerCase();
    return ab.includes('mold breaker') || ab.includes('teravolt') || ab.includes('turboblaze');
  },

  getSingleMult(atkType, defType) {
    const row = window.W2_GEN5_CHART[atkType];
    if (!row) return 1;
    return row[defType] !== undefined ? row[defType] : 1;
  },

  /**
   * Calculate defensive multiplier of an attacking type against defender types + ability + item + attacker ability.
   * opts = { defItem, atkAbility }
   */
  getEffectiveness(atkType, defTypes, abilityName, opts = {}) {
    let mult = 1;
    const atkAb = (opts.atkAbility || '').toLowerCase();
    const isScrappy = atkAb.includes('scrappy');
    const isTintedLens = atkAb.includes('tinted lens');
    let scrappyApplied = false;

    for (const dt of (defTypes || [])) {
      if (!dt || !window.W2_TYPE_META[dt]) continue;
      let single = this.getSingleMult(atkType, dt);
      if (isScrappy && dt === 'ghost' && (atkType === 'normal' || atkType === 'fighting') && single === 0) {
        single = 1;
        scrappyApplied = true;
      }
      mult *= single;
    }

    const defItem = (opts.defItem || '').toLowerCase();
    const pierced = this.isAbilityPiercing(opts.atkAbility);
    const ab = (abilityName || '').toLowerCase();
    let abilityNote = scrappyApplied ? 'Scrappy (xuyên Ma)' : null;

    // Held Item effects (Items are NOT pierced by Mold Breaker!)
    if (defItem.includes('air balloon') && atkType === 'ground') {
      return { mult: 0, abilityNote: 'Air Balloon' };
    }

    // Defensive Abilities (Pierced by Mold Breaker / Teravolt / Turboblaze!)
    const applyOrPierce = (newMult, label) => {
      if (pierced) {
        abilityNote = `Xuyên ${label}`;
      } else {
        mult = newMult;
        abilityNote = label;
      }
    };

    if (ab.includes('levitate') && atkType === 'ground') {
      applyOrPierce(0, 'Levitate');
    } else if ((ab.includes('water absorb') || ab.includes('storm drain')) && atkType === 'water') {
      applyOrPierce(0, ab.includes('storm drain') ? 'Storm Drain' : 'Water Absorb');
    } else if (ab.includes('dry skin')) {
      if (atkType === 'water') applyOrPierce(0, 'Dry Skin');
      else if (atkType === 'fire') applyOrPierce(mult * 1.25, 'Dry Skin (+25%)');
    } else if ((ab.includes('volt absorb') || ab.includes('lightning rod') || ab.includes('motor drive')) && atkType === 'electric') {
      const lbl = ab.includes('motor drive') ? 'Motor Drive' : ab.includes('lightning rod') ? 'Lightning Rod' : 'Volt Absorb';
      applyOrPierce(0, lbl);
    } else if (ab.includes('flash fire') && atkType === 'fire') {
      applyOrPierce(0, 'Flash Fire');
    } else if (ab.includes('sap sipper') && atkType === 'grass') {
      applyOrPierce(0, 'Sap Sipper');
    } else if (ab.includes('thick fat') && (atkType === 'fire' || atkType === 'ice')) {
      applyOrPierce(mult * 0.5, 'Thick Fat');
    } else if (ab.includes('heatproof') && atkType === 'fire') {
      applyOrPierce(mult * 0.5, 'Heatproof');
    } else if (ab.includes('wonder guard') && mult < 2) {
      applyOrPierce(0, 'Wonder Guard');
    } else if ((ab.includes('solid rock') || ab.includes('filter')) && mult >= 2) {
      applyOrPierce(Number((mult * 0.75).toFixed(2)), ab.includes('solid rock') ? 'Solid Rock (-25%)' : 'Filter (-25%)');
    }

    if (isTintedLens && mult > 0 && mult < 1) {
      mult = Number((mult * 2).toFixed(2));
      abilityNote = abilityNote ? `${abilityNote} + Tinted Lens` : 'Tinted Lens (x2 kháng)';
    }

    return { mult, abilityNote };
  },

  /**
   * Returns actual attacking move types for a team Pokemon:
   * - If real moves were imported from .sav (playerMon.moves has entries), use ONLY real attacking
   *   move types + manually toggled coverage moves (do NOT assume unlearned STAB moves!).
   * - Otherwise (manual entry without .sav moves), assume STAB types + toggled coverage moves.
   */
  getActualAttackTypes(playerMon) {
    const hasRealMoves = Array.isArray(playerMon.moves) && playerMon.moves.length > 0;
    if (hasRealMoves) {
      const realTypes = new Set();
      for (const mv of playerMon.moves) {
        if (mv && mv.category !== 'stat' && mv.type && window.W2_TYPE_META[mv.type]) {
          realTypes.add(mv.type);
        }
      }
      for (const extra of (playerMon.moveTypes || [])) {
        if (window.W2_TYPE_META[extra]) realTypes.add(extra);
      }
      return { types: [...realTypes], fromRealMoves: true };
    }
    return {
      types: [...new Set([...(playerMon.types || []), ...(playerMon.moveTypes || [])])].filter(t => window.W2_TYPE_META[t]),
      fromRealMoves: false
    };
  },

  /**
   * Full defensive profile for a Pokemon (accounting for Ability & Held Item!)
   */
  getDefenseProfile(defTypes, abilityName, defItem = '', atkAbility = '') {
    const profile = { x4: [], x2: [], x1: [], x05: [], x025: [], x0: [], notes: [] };
    for (const atk of window.W2_TYPES) {
      const { mult, abilityNote } = this.getEffectiveness(atk, defTypes, abilityName, { defItem, atkAbility });
      const entry = { type: atk, mult, abilityNote };
      if (mult === 0) profile.x0.push(entry);
      else if (mult >= 3) profile.x4.push(entry); // includes 4x and Solid Rock 3x
      else if (mult >= 1.5) profile.x2.push(entry); // includes 2x and Solid Rock 1.5x
      else if (mult <= 0.3) profile.x025.push(entry);
      else if (mult < 1) profile.x05.push(entry);
      else profile.x1.push(entry);
    }

    const ab = (abilityName || '').toLowerCase();
    const it = (defItem || '').toLowerCase();
    if (it.includes('air balloon')) {
      profile.notes.push('Air Balloon: Miễn nhiễm hệ Đất cho đến khi nhận 1 đòn tấn công bất kỳ (bóng vỡ ngay sau đó).');
    }
    if (it.includes('focus sash')) {
      profile.notes.push('Focus Sash: Sống sót với 1 HP nếu bị 1-hit từ đầy máu — dùng đòn ưu tiên (Ice Shard/Aqua Jet/Extreme Speed) hoặc đòn đánh nhiều hit!');
    }
    if (it.includes('eviolite')) {
      profile.notes.push('Eviolite: Tăng 50% cả Defense lẫn Sp. Defense (trâu hơn bình thường rất nhiều).');
    }
    if (it.includes('life orb')) {
      profile.notes.push('Life Orb: Sát thương địch tăng thêm +30% (địch mất 10% HP mỗi lượt đánh).');
    }
    if (ab.includes('sturdy')) {
      profile.notes.push('Sturdy: Không thể 1-hit KO khi đầy máu (sẽ còn 1 HP — trừ khi bạn có Mold Breaker).');
    }
    if (ab.includes('solid rock') || ab.includes('filter')) {
      profile.notes.push('Solid Rock / Filter: Giảm 25% sát thương từ mọi đòn khắc hệ (4x → 3x, 2x → 1.5x).');
    }
    if (ab.includes('intimidate')) {
      profile.notes.push('Intimidate: Giảm 1 bậc Attack của Pokémon bạn khi địch ra sân.');
    }
    if (ab.includes('mummy')) {
      profile.notes.push('Mummy: Đánh đòn tiếp xúc sẽ đổi Ability của bạn thành Mummy.');
    }
    if (this.isAbilityPiercing(abilityName)) {
      profile.notes.push(`${abilityName}: XUYÊN QUA Ability phòng thủ của bạn (Levitate, Sturdy, Water Absorb, Thick Fat đều mất tác dụng)!`);
    }
    if (ab.includes('guts')) {
      profile.notes.push('Guts: Đừng gây Bỏng / Độc / Tê liệt — sẽ tăng +50% Attack cho địch!');
    }
    if (ab.includes('defiant')) {
      profile.notes.push('Defiant: Đừng dùng chiêu giảm chỉ số (hoặc Intimidate) — sẽ tăng +2 bậc Attack cho địch!');
    }
    return profile;
  },

  /**
   * Advanced Tactical Matchup Scorer (V2):
   * Factors: Type effectiveness, STAB (1.5x), Air Balloon, Mold Breaker piercing,
   * Solid Rock/Filter, Physical vs Special stat skew, Speed Check, and Level diff.
   */
  scoreMatchup(playerMon, enemyMon, isChallenge = false) {
    if (playerMon.isEgg) {
      return { skipped: true, score: -999, verdict: 'Đang là Trứng', verdictClass: 'neutral', notes: [] };
    }
    const nuzlockeOn = window.W2State ? !!window.W2State.data.nuzlockeMode : true;
    if (nuzlockeOn && playerMon.fainted) {
      return { skipped: true, score: -999, verdict: 'Đã ngất (Nuzlocke)', verdictClass: 'danger', notes: [] };
    }

    const DB = window.W2PokemonDB;
    const pDex = DB ? (DB.findLocal(playerMon.name) || DB.findLocal(String(playerMon.id || ''))) : null;
    const eDex = DB ? DB.findLocal(enemyMon.name) : null;
    const pBase = (pDex && pDex.stats) || playerMon.baseStats || playerMon.stats || null;
    const eBase = enemyMon.stats || (eDex ? eDex.stats : null);

    // 1. Offensive effectiveness WITH real .sav move check, STAB (1.5x), Scrappy, Tinted Lens, Mold Breaker & Air Balloon
    const stabSet = new Set(playerMon.types || []);
    const atkInfo = this.getActualAttackTypes(playerMon);
    const attackTypes = atkInfo.types;

    let bestEffectivePower = 0;
    let bestMult = 0;
    let bestOffenseType = null;
    let bestIsStab = false;
    let bestOffNote = null;

    for (const atk of attackTypes) {
      if (!window.W2_TYPE_META[atk]) continue;
      const { mult, abilityNote } = this.getEffectiveness(atk, enemyMon.types, enemyMon.ability, {
        defItem: enemyMon.item,
        atkAbility: playerMon.ability
      });
      const isStab = stabSet.has(atk);
      const effPower = mult * (isStab ? 1.5 : 1.0);
      if (effPower > bestEffectivePower || (effPower === bestEffectivePower && mult > bestMult)) {
        bestEffectivePower = effPower;
        bestMult = mult;
        bestOffenseType = atk;
        bestIsStab = isStab;
        bestOffNote = abilityNote;
      }
    }

    // 2. Enemy incoming threat WITH Enemy STAB & Enemy Mold Breaker/Turboblaze piercing!
    const enemyStabSet = new Set(enemyMon.types || []);
    const enemyAttackTypes = (enemyMon.moveTypes && enemyMon.moveTypes.length > 0)
      ? enemyMon.moveTypes
      : (enemyMon.types || []);

    let worstEffectiveThreat = 0;
    let worstDefense = 0;
    let worstThreatType = null;
    let worstThreatNote = null;

    for (const eatk of enemyAttackTypes) {
      if (!window.W2_TYPE_META[eatk]) continue;
      const { mult, abilityNote } = this.getEffectiveness(eatk, playerMon.types, playerMon.ability, {
        defItem: playerMon.heldItemName || '',
        atkAbility: enemyMon.ability
      });
      const eStab = enemyStabSet.has(eatk) ? 1.5 : 1.0;
      const threat = mult * eStab;
      if (threat > worstEffectiveThreat || (threat === worstEffectiveThreat && mult > worstDefense)) {
        worstEffectiveThreat = threat;
        worstDefense = mult;
        worstThreatType = eatk;
        worstThreatNote = abilityNote;
      }
    }

    // 3. Speed Check (Real .sav Speed vs Estimated Boss Speed)
    const pSpeInfo = window.W2StatCalc.getPlayerSpeed(playerMon, pBase);
    const isHighTier = isChallenge || (enemyMon.level && enemyMon.level >= 48);
    const eSpeInfo = (eBase && enemyMon.level)
      ? window.W2StatCalc.estimateBossSpeed(eBase[5], enemyMon.level, isHighTier)
      : (eBase ? { min: eBase[5], est: eBase[5], max: eBase[5] } : null);

    let speedStatus = null; // 'faster' | 'tie' | 'slower'
    let speedDiff = 0;
    if (pSpeInfo.value !== null && eSpeInfo && enemyMon.level) {
      speedDiff = pSpeInfo.value - eSpeInfo.est;
      if (pSpeInfo.value > eSpeInfo.est + 2) speedStatus = 'faster';
      else if (pSpeInfo.value < eSpeInfo.est - 2) speedStatus = 'slower';
      else speedStatus = 'tie';
    } else if (pBase && eBase) {
      speedDiff = pBase[5] - eBase[5];
      speedStatus = speedDiff > 5 ? 'faster' : (speedDiff < -5 ? 'slower' : 'tie');
    }

    // 4. Physical vs Special Matchup Modifier (including Huge Power / Pure Power x2 Attack!)
    let physSpecBonus = 0;
    let physSpecNote = null;
    const pAbLow = (playerMon.ability || '').toLowerCase();
    const eAbLow = (enemyMon.ability || '').toLowerCase();
    const pHugePower = pAbLow.includes('huge power') || pAbLow.includes('pure power');
    const eHugePower = eAbLow.includes('huge power') || eAbLow.includes('pure power');

    if (pBase && eBase) {
      const pAtk = (playerMon.realStats ? playerMon.realStats[1] : pBase[1]) * (pHugePower ? 2 : 1);
      const pSpA = playerMon.realStats ? playerMon.realStats[3] : pBase[3];
      const pDef = playerMon.realStats ? playerMon.realStats[2] : pBase[2];
      const pSpD = playerMon.realStats ? playerMon.realStats[4] : pBase[4];
      const eAtk = eBase[1] * (eHugePower ? 2 : 1);

      if (pHugePower) {
        physSpecBonus += 8;
        physSpecNote = 'Huge/Pure Power (x2 Attack)';
      }

      // Attacking into enemy's weaker defense
      if (pAtk - pSpA >= 15 && eBase[2] + 20 < eBase[4]) {
        physSpecBonus += 6;
        if (!physSpecNote) physSpecNote = 'Đánh đúng điểm yếu Def địch';
      } else if (pSpA - pAtk >= 15 && eBase[4] + 20 < eBase[2]) {
        physSpecBonus += 6;
        if (!physSpecNote) physSpecNote = 'Đánh đúng điểm yếu SpD địch';
      } else if (pAtk - pSpA >= 15 && eBase[2] >= 120 && eBase[4] <= 75) {
        physSpecBonus -= 8;
        if (!physSpecNote) physSpecNote = 'Địch giáp Def cực dày';
      }

      // Tanking enemy's primary offensive stat
      if (eAtk - eBase[3] >= 20 && pDef >= pSpD + 15) physSpecBonus += 4;
      if (eBase[3] - eAtk >= 20 && pSpD >= pDef + 15) physSpecBonus += 4;
    }

    // 5. Composite Tactical Score
    let score = 0;
    // Offense (with STAB weight!)
    if (bestEffectivePower >= 5.5) score += 62;       // 4x STAB (6.0)
    else if (bestEffectivePower >= 3.5) score += 50;  // 4x non-STAB (4.0) or 3x STAB (4.5)
    else if (bestEffectivePower >= 2.8) score += 42;  // 2x STAB (3.0)
    else if (bestEffectivePower >= 1.9) score += 30;  // 2x non-STAB (2.0) or 1.5x STAB (2.25)
    else if (bestEffectivePower >= 1.4) score += 16;  // 1x STAB (1.5)
    else if (bestEffectivePower >= 0.9) score += 6;   // 1x non-STAB
    else score -= 26;

    // Defense
    if (worstDefense === 0) score += 36;
    else if (worstDefense <= 0.25) score += 28;
    else if (worstDefense <= 0.5) score += 18;
    else if (worstDefense === 1) score += (worstEffectiveThreat >= 1.5 ? -4 : 0);
    else if (worstDefense < 2) score -= 18;           // Solid Rock 1.5x
    else if (worstDefense < 3) score -= (worstEffectiveThreat >= 3 ? 36 : 28);
    else score -= 58;                                 // 3x / 4x weakness

    // Speed Check impact
    if (speedStatus === 'faster') score += (bestMult >= 2 ? 14 : 8);
    else if (speedStatus === 'slower') score -= (worstDefense >= 2 ? 15 : 6);

    score += physSpecBonus;

    // Level comparison
    if (playerMon.level && enemyMon.level) {
      const diff = playerMon.level - enemyMon.level;
      score += Math.max(-18, Math.min(14, diff * 1.8));
    }

    const extraNotes = [];
    if (bestOffNote) extraNotes.push(bestOffNote);
    if (worstThreatNote) extraNotes.push(`Địch: ${worstThreatNote}`);
    if (physSpecNote) extraNotes.push(physSpecNote);
    if ((enemyMon.item || '').toLowerCase().includes('focus sash')) extraNotes.push('Địch cầm Focus Sash');

    let verdict = 'Cân bằng';
    let verdictClass = 'neutral';
    if (score >= 48) { verdict = 'Khắc cứng!'; verdictClass = 'great'; }
    else if (score >= 22) { verdict = 'Có lợi thế'; verdictClass = 'good'; }
    else if (score <= -20) { verdict = 'Nguy hiểm!'; verdictClass = 'danger'; }
    else if (score < 0) { verdict = 'Bất lợi'; verdictClass = 'warn'; }

    return {
      skipped: false,
      score: Math.round(score),
      bestOffense: bestMult,
      bestOffenseType,
      bestIsStab,
      worstDefense,
      worstThreatType,
      playerSpe: pSpeInfo.value,
      exactPlayerSpe: pSpeInfo.exact,
      enemySpe: eSpeInfo ? eSpeInfo.est : null,
      enemySpeRange: eSpeInfo,
      speedStatus,
      speedDiff,
      notes: extraNotes,
      verdict,
      verdictClass
    };
  }
};
