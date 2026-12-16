// ============================================================================
// Gen 5 (Pokémon Black 2 / White 2) Type System — 17 Types (NO Fairy)
// Key Gen 5 rules: Steel resists Ghost (0.5x) and Dark (0.5x).
// ============================================================================

window.W2_TYPES = [
  'normal', 'fire', 'water', 'electric', 'grass', 'ice',
  'fighting', 'poison', 'ground', 'flying', 'psychic', 'bug',
  'rock', 'ghost', 'dragon', 'dark', 'steel'
];

window.W2_TYPE_META = {
  normal:   { vi: 'Thường',    en: 'Normal',   color: '#9ca3af', bg: '#4b5563', text: '#ffffff' },
  fire:     { vi: 'Lửa',       en: 'Fire',     color: '#f97316', bg: '#c2410c', text: '#ffffff' },
  water:    { vi: 'Nước',      en: 'Water',    color: '#3b82f6', bg: '#1d4ed8', text: '#ffffff' },
  electric: { vi: 'Điện',      en: 'Electric', color: '#eab308', bg: '#a16207', text: '#ffffff' },
  grass:    { vi: 'Cỏ',        en: 'Grass',    color: '#22c55e', bg: '#15803d', text: '#ffffff' },
  ice:      { vi: 'Băng',      en: 'Ice',      color: '#38bdf8', bg: '#0369a1', text: '#ffffff' },
  fighting: { vi: 'Đấu sĩ',    en: 'Fighting', color: '#ef4444', bg: '#b91c1c', text: '#ffffff' },
  poison:   { vi: 'Độc',       en: 'Poison',   color: '#a855f7', bg: '#7e22ce', text: '#ffffff' },
  ground:   { vi: 'Đất',       en: 'Ground',   color: '#d97706', bg: '#92400e', text: '#ffffff' },
  flying:   { vi: 'Bay',       en: 'Flying',   color: '#818cf8', bg: '#4338ca', text: '#ffffff' },
  psychic:  { vi: 'Tâm linh',  en: 'Psychic',  color: '#ec4899', bg: '#be185d', text: '#ffffff' },
  bug:      { vi: 'Bọ',        en: 'Bug',      color: '#84cc16', bg: '#4d7c0f', text: '#ffffff' },
  rock:     { vi: 'Đá',        en: 'Rock',     color: '#b45309', bg: '#78350f', text: '#ffffff' },
  ghost:    { vi: 'Ma',        en: 'Ghost',    color: '#6366f1', bg: '#3730a3', text: '#ffffff' },
  dragon:   { vi: 'Rồng',      en: 'Dragon',   color: '#7c3aed', bg: '#4c1d95', text: '#ffffff' },
  dark:     { vi: 'Bóng tối',  en: 'Dark',     color: '#52525b', bg: '#27272a', text: '#ffffff' },
  steel:    { vi: 'Thép',      en: 'Steel',    color: '#64748b', bg: '#334155', text: '#ffffff' }
};

// Attacking type -> { defendingType: multiplier } (omitted entries = 1)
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
  ghost:    { normal: 0, psychic: 2, ghost: 2, dark: 0.5, steel: 0.5 }, // Gen 5: Steel resists Ghost!
  dragon:   { dragon: 2, steel: 0.5 },
  dark:     { fighting: 0.5, psychic: 2, ghost: 2, dark: 0.5, steel: 0.5 }, // Gen 5: Steel resists Dark!
  steel:    { fire: 0.5, water: 0.5, electric: 0.5, ice: 2, rock: 2, steel: 0.5 }
};

window.W2TypeCalc = {
  getSingleMult(atkType, defType) {
    const row = window.W2_GEN5_CHART[atkType];
    if (!row) return 1;
    return row[defType] !== undefined ? row[defType] : 1;
  },

  /**
   * Calculate defensive multiplier of an attacking type against a defender's types + optional ability.
   * Returns { mult, abilityNote }
   */
  getEffectiveness(atkType, defTypes, abilityName) {
    let mult = 1;
    for (const dt of defTypes) {
      if (!dt || !window.W2_TYPE_META[dt]) continue;
      mult *= this.getSingleMult(atkType, dt);
    }

    const ab = (abilityName || '').toLowerCase();
    let abilityNote = null;

    if (ab.includes('levitate') && atkType === 'ground') {
      mult = 0;
      abilityNote = 'Levitate';
    } else if ((ab.includes('water absorb') || ab.includes('storm drain')) && atkType === 'water') {
      mult = 0;
      abilityNote = ab.includes('storm drain') ? 'Storm Drain' : 'Water Absorb';
    } else if (ab.includes('dry skin')) {
      if (atkType === 'water') { mult = 0; abilityNote = 'Dry Skin'; }
      if (atkType === 'fire') { mult *= 1.25; abilityNote = 'Dry Skin (+25%)'; }
    } else if ((ab.includes('volt absorb') || ab.includes('lightning rod') || ab.includes('motor drive')) && atkType === 'electric') {
      mult = 0;
      abilityNote = ab.includes('motor drive') ? 'Motor Drive' : ab.includes('lightning rod') ? 'Lightning Rod' : 'Volt Absorb';
    } else if (ab.includes('flash fire') && atkType === 'fire') {
      mult = 0;
      abilityNote = 'Flash Fire';
    } else if (ab.includes('sap sipper') && atkType === 'grass') {
      mult = 0;
      abilityNote = 'Sap Sipper';
    } else if (ab.includes('thick fat') && (atkType === 'fire' || atkType === 'ice')) {
      mult *= 0.5;
      abilityNote = 'Thick Fat';
    } else if (ab.includes('heatproof') && atkType === 'fire') {
      mult *= 0.5;
      abilityNote = 'Heatproof';
    } else if (ab.includes('wonder guard') && mult < 2) {
      mult = 0;
      abilityNote = 'Wonder Guard';
    }

    return { mult, abilityNote };
  },

  /**
   * Full defensive profile for a Pokemon (grouped into x4, x2, x1, x0.5, x0.25, x0)
   */
  getDefenseProfile(defTypes, abilityName) {
    const profile = { x4: [], x2: [], x1: [], x05: [], x025: [], x0: [], notes: [] };
    for (const atk of window.W2_TYPES) {
      const { mult, abilityNote } = this.getEffectiveness(atk, defTypes, abilityName);
      const entry = { type: atk, mult, abilityNote };
      if (mult === 0) profile.x0.push(entry);
      else if (mult >= 3.5) profile.x4.push(entry);
      else if (mult >= 1.5) profile.x2.push(entry);
      else if (mult <= 0.3) profile.x025.push(entry);
      else if (mult < 1) profile.x05.push(entry);
      else profile.x1.push(entry);
    }

    const ab = (abilityName || '').toLowerCase();
    if (ab.includes('sturdy')) {
      profile.notes.push('Sturdy: Không thể 1-hit KO khi đầy máu (sẽ còn 1 HP).');
    }
    if (ab.includes('solid rock') || ab.includes('filter')) {
      profile.notes.push('Solid Rock / Filter: Giảm 25% sát thương từ đòn khắc hệ.');
    }
    if (ab.includes('intimidate')) {
      profile.notes.push('Intimidate: Giảm 1 bậc Attack của Pokémon bạn khi địch ra sân.');
    }
    if (ab.includes('mummy')) {
      profile.notes.push('Mummy: Đánh đòn tiếp xúc sẽ đổi Ability của bạn thành Mummy.');
    }
    if (ab.includes('mold breaker')) {
      profile.notes.push('Mold Breaker: Xuyên qua Ability phòng thủ như Levitate / Sturdy!');
    }
    if (ab.includes('guts')) {
      profile.notes.push('Guts: Đừng gây Bỏng/Độc/Tê liệt — sẽ tăng 50% Attack cho địch!');
    }
    return profile;
  },

  /**
   * Score how well one of the player's team Pokemon matches up against an enemy Pokemon.
   * Uses player's STAB types + configured moveTypes vs enemy types/ability,
   * and enemy's known moveTypes (or STAB types) vs player's types/ability.
   */
  scoreMatchup(playerMon, enemyMon) {
    const attackTypes = new Set([
      ...(playerMon.types || []),
      ...(playerMon.moveTypes || [])
    ]);

    let bestOffense = 0;
    let bestOffenseType = null;
    for (const atk of attackTypes) {
      if (!window.W2_TYPE_META[atk]) continue;
      const { mult } = this.getEffectiveness(atk, enemyMon.types, enemyMon.ability);
      if (mult > bestOffense) {
        bestOffense = mult;
        bestOffenseType = atk;
      }
    }

    // Enemy threat against player
    const enemyAttackTypes = (enemyMon.moveTypes && enemyMon.moveTypes.length > 0)
      ? enemyMon.moveTypes
      : (enemyMon.types || []);

    let worstDefense = 0;
    let worstThreatType = null;
    for (const eatk of enemyAttackTypes) {
      if (!window.W2_TYPE_META[eatk]) continue;
      const { mult } = this.getEffectiveness(eatk, playerMon.types, playerMon.ability);
      if (mult > worstDefense) {
        worstDefense = mult;
        worstThreatType = eatk;
      }
    }

    // Composite tactical score (higher = better counter)
    let score = 0;
    if (bestOffense >= 4) score += 55;
    else if (bestOffense >= 2) score += 35;
    else if (bestOffense >= 1) score += 10;
    else score -= 25;

    if (worstDefense === 0) score += 35;
    else if (worstDefense <= 0.25) score += 28;
    else if (worstDefense <= 0.5) score += 18;
    else if (worstDefense === 1) score += 0;
    else if (worstDefense === 2) score -= 30;
    else if (worstDefense >= 4) score -= 55;

    // Slight level comparison bonus if player set a level
    if (playerMon.level && enemyMon.level) {
      const diff = playerMon.level - enemyMon.level;
      score += Math.max(-15, Math.min(15, diff * 1.5));
    }

    let verdict = 'Cân bằng';
    let verdictClass = 'neutral';
    if (score >= 45) { verdict = 'Khắc cứng!'; verdictClass = 'great'; }
    else if (score >= 20) { verdict = 'Có lợi thế'; verdictClass = 'good'; }
    else if (score <= -20) { verdict = 'Nguy hiểm!'; verdictClass = 'danger'; }
    else if (score < 0) { verdict = 'Bất lợi'; verdictClass = 'warn'; }

    return {
      score,
      bestOffense,
      bestOffenseType,
      worstDefense,
      worstThreatType,
      verdict,
      verdictClass
    };
  }
};
