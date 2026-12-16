// ============================================================================
// Unova Tactical Dex — Pokémon White 2 (Gen 5) Gym Move Advisor Engine
// Uses official B2W2 (version_group 14) learnsets, exact Gen 5 move powers,
// verified TM/HM & Shard Move Tutor stages, and real .sav movesets to suggest
// concrete, legal, obtainable moves for each Team Pokémon against a target Boss.
// ============================================================================

window.W2MoveAdvisor = (function () {
  const PRIORITY_MOVES = new Set([98, 183, 245, 389, 418, 420, 425, 453]); // Quick Attack, Mach Punch, ExtremeSpeed, Sucker Punch, Bullet Punch, Ice Shard, Shadow Sneak, Aqua Jet
  const MULTIHIT_MOVES = new Set([155, 331, 333, 350, 530, 541]); // Bonemerang, Bullet Seed, Icicle Spear, Rock Blast, Dual Chop, Tail Slap
  const RECHARGE_MOVES = new Set([63, 307, 308, 338, 416, 459]);
  const TWO_TURN_SLOW = new Set([76, 143]); // SolarBeam, Sky Attack
  const TWO_TURN_SEMI = new Set([19, 91, 291, 340]); // Fly, Dig, Dive, Bounce
  const RECOIL_OR_DROP = new Set([38, 126, 276, 315, 370, 394, 413, 434, 437, 452, 457, 528]);

  const SETUP_MOVES = {
    14:  { style: 'phys', note: 'Tăng +2 Attack — càn quét cả đội hình Boss vật lý' },
    349: { style: 'phys', note: 'Tăng +1 Attack & +1 Speed — vừa đánh mạnh vừa outspeed Boss' },
    483: { style: 'spec', note: 'Tăng +1 SpA, SpD & Speed — chiêu buff mạnh nhất Gen 5' },
    417: { style: 'spec', note: 'Tăng +2 Sp.Atk — xuyên phá Boss bằng đòn Đặc biệt' },
    347: { style: 'spec', note: 'Tăng +1 Sp.Atk & +1 Sp.Def — vừa trâu phép vừa đánh rát' },
    489: { style: 'phys', note: 'Tăng +1 Attack, Defense & Chính xác' },
    504: { style: 'both', note: 'Tăng +2 Attack, SpA & Speed — sweep cực nhanh' },
    339: { style: 'phys', note: 'Tăng +1 Attack & +1 Defense' },
    468: { style: 'phys', note: 'Tăng +1 Attack & Chính xác' },
    526: { style: 'both', note: 'Tăng +1 Attack & +1 Sp.Atk (dùng tốt đầu/giữa game)' }
  };

  const KEEP_UTILITY_MOVES = new Set([
    14, 79, 86, 105, 135, 147, 208, 235, 236, 261, 303, 339, 347, 349, 355, 417, 468, 483, 489, 504, 526
  ]);

  let _nameToId = null;
  function getMoveIdByName(name) {
    if (!name || !window.W2_MOVES_559) return null;
    if (!_nameToId) {
      _nameToId = {};
      for (const [idStr, arr] of Object.entries(window.W2_MOVES_559)) {
        const key = String(arr[0]).toLowerCase().replace(/[^a-z0-9]/g, '');
        _nameToId[key] = Number(idStr);
      }
    }
    const norm = String(name).toLowerCase().replace(/[^a-z0-9]/g, '');
    return _nameToId[norm] || null;
  }

  function getMoveData(moveId) {
    const arr = window.W2_MOVES_559 && window.W2_MOVES_559[moveId];
    if (!arr) return null;
    return {
      id: Number(moveId),
      name: arr[0],
      type: arr[1],
      category: arr[2],
      power: Number(arr[3]) || 0,
      acc: Number(arr[4]) || 100
    };
  }

  function getEffectiveBasePower(mv, playerMon, baseStats) {
    if (mv.category === 'stat') return 0;
    const ab = (playerMon.ability || '').toLowerCase();
    const id = mv.id;
    let bp = mv.power;

    // Special Gen 5 variable & multi-hit moves
    if (id === 216) { // Return
      bp = typeof playerMon.friendship === 'number'
        ? Math.max(60, Math.min(102, Math.floor(playerMon.friendship / 2.5)))
        : 92;
    } else if (id === 67 || id === 447) { // Low Kick / Grass Knot
      bp = 75;
    } else if (id === 512) { // Acrobatics
      bp = playerMon.heldItemName ? 55 : 110;
    } else if (id === 331 || id === 333 || id === 350 || id === 541) { // 2-5 hit (25 BP each in Gen 5)
      bp = ab.includes('skill link') ? 125 : 75;
    } else if (id === 530 || id === 155) { // Dual Chop / Bonemerang (2 hits)
      bp = (bp || 40) * 2;
    } else if (id === 360) { // Gyro Ball
      const spe = baseStats ? baseStats[5] : 60;
      bp = spe <= 50 ? 85 : 35;
    } else if (id === 486) { // Electro Ball
      const spe = baseStats ? baseStats[5] : 60;
      bp = spe >= 95 ? 80 : 45;
    } else if (id === 237 && playerMon.hiddenPower) {
      bp = playerMon.hiddenPower.power || 60;
    } else if (id === 474) { // Venoshock
      bp = 65;
    } else if (id === 371) { // Payback
      const spe = baseStats ? baseStats[5] : 70;
      bp = spe <= 65 ? 80 : 50;
    }

    if (bp <= 0) return 0;

    // Ability boosts (Technician, Iron Fist, Sheer Force)
    if (ab.includes('technician') && bp <= 60) bp = Math.round(bp * 1.5);
    if (ab.includes('sheer force') && [7,8,9,53,58,85,94,157,247,412,442,428,399,414,401].includes(id)) {
      bp = Math.round(bp * 1.25);
    }

    // Practical reliability modifiers
    let acc = mv.acc || 100;
    if (ab.includes('compound eyes')) acc = Math.min(100, Math.round(acc * 1.3));
    let factor = 1.0;
    if (acc < 75) factor *= 0.72;
    else if (acc < 85) factor *= 0.84;
    else if (acc < 95) factor *= 0.94;

    if (RECHARGE_MOVES.has(id)) factor *= 0.60;
    else if (TWO_TURN_SLOW.has(id)) factor *= 0.65;
    else if (id === 91) factor *= 0.92; // Dig is practical in W2 story before Earthquake
    else if (TWO_TURN_SEMI.has(id)) factor *= 0.86;
    else if (RECOIL_OR_DROP.has(id)) factor *= 0.94;

    return Math.round(bp * factor);
  }

  function getStatFit(cat, playerMon, baseStats) {
    if (cat === 'stat') return 1.0;
    const ab = (playerMon.ability || '').toLowerCase();
    let atk = (playerMon.realStats && playerMon.realStats[1]) || (baseStats && baseStats[1]) || 70;
    let spa = (playerMon.realStats && playerMon.realStats[3]) || (baseStats && baseStats[3]) || 70;
    if (ab.includes('huge power') || ab.includes('pure power')) atk *= 2;
    const maxOff = Math.max(atk, spa, 1);
    const mine = cat === 'phys' ? atk : spa;
    const ratio = mine / maxOff;
    if (ratio >= 0.85) return 1.0;
    if (ratio >= 0.70) return 0.82;
    return Math.max(0.25, ratio * ratio);
  }

  function getKnownMoveIds(playerMon) {
    const known = new Set();
    if (Array.isArray(playerMon.moves)) {
      for (const mv of playerMon.moves) {
        if (!mv) continue;
        if (mv.id) known.add(Number(mv.id));
        const byName = getMoveIdByName(mv.name);
        if (byName) known.add(byName);
      }
    }
    if (Array.isArray(playerMon.moveNames)) {
      for (const nm of playerMon.moveNames) {
        const byName = getMoveIdByName(nm);
        if (byName) known.add(byName);
      }
    }
    return known;
  }

  function evalMoveVsSlot(mv, effBP, statFit, playerMon, enemySlot) {
    const TC = window.W2TypeCalc;
    const mType = (mv.id === 237 && playerMon.hiddenPower) ? playerMon.hiddenPower.type : mv.type;
    const { mult } = TC.getEffectiveness(mType, enemySlot.types, enemySlot.ability, {
      defItem: enemySlot.item || '',
      atkAbility: playerMon.ability || ''
    });
    if (mult === 0) return { mult: 0, score: 0, type: mType };

    const isStab = (playerMon.types || []).includes(mType);
    const stabMult = isStab ? 1.5 : 1.0;

    // Factor enemy Def vs SpD skew lightly
    let defSkew = 1.0;
    const eDex = window.W2PokemonDB ? window.W2PokemonDB.findLocal(enemySlot.name) : null;
    const eBase = enemySlot.stats || (eDex ? eDex.stats : null);
    if (eBase) {
      const eDef = eBase[2] || 70;
      const eSpD = eBase[4] || 70;
      if (mv.category === 'phys' && eDef + 25 < eSpD) defSkew = 1.12;
      else if (mv.category === 'spec' && eSpD + 25 < eDef) defSkew = 1.12;
      else if (mv.category === 'phys' && eDef > eSpD + 30) defSkew = 0.88;
      else if (mv.category === 'spec' && eSpD > eDef + 30) defSkew = 0.88;
    }

    const score = effBP * stabMult * mult * statFit * defSkew;
    return { mult, score, type: mType, isStab };
  }

  function findWeakestCurrentMove(playerMon, targetBoss, baseStats) {
    const has4 = Array.isArray(playerMon.moves) && playerMon.moves.length >= 4;
    if (!has4) return null;

    const parsedMoves = playerMon.moves
      .map(raw => (raw && raw.id ? getMoveData(raw.id) : null))
      .filter(Boolean);

    // Detect strictly outclassed attacking moves (another known move has same type + category + higher effBP)
    const effBPs = new Map();
    for (const mv of parsedMoves) {
      effBPs.set(mv.id, mv.category === 'stat' ? 0 : getEffectiveBasePower(mv, playerMon, baseStats));
    }

    let weakest = null;
    let lowestScore = Infinity;
    for (const mv of parsedMoves) {
      if (KEEP_UTILITY_MOVES.has(mv.id)) continue;

      let score = 0;
      if (mv.category === 'stat') {
        score = 12; // generic non-key status filler (Leer, Tail Whip, Foresight...)
      } else {
        const effBP = effBPs.get(mv.id) || 0;
        const statFit = getStatFit(mv.category, playerMon, baseStats);
        let bestVsBoss = 0;
        for (const em of targetBoss.team) {
          const ev = evalMoveVsSlot(mv, effBP, statFit, playerMon, em);
          if (ev.score > bestVsBoss) bestVsBoss = ev.score;
        }
        const isStab = (playerMon.types || []).includes(mv.type);
        const isStrictlyOutclassed = parsedMoves.some(other =>
          other.id !== mv.id && other.type === mv.type && other.category === mv.category &&
          (effBPs.get(other.id) || 0) > effBP + 5
        );
        score = bestVsBoss + effBP * (isStab ? 0.55 : 0.45) - (isStrictlyOutclassed ? 140 : 0);
      }
      if (score < lowestScore) {
        lowestScore = score;
        weakest = mv;
      }
    }
    return (weakest && lowestScore < 135) ? weakest : null;
  }

  function recommendForPokemon(playerMon, targetBoss, currentStage = 5) {
    if (!playerMon || playerMon.isEgg || playerMon.fainted || !targetBoss || !targetBoss.team || !targetBoss.team.length) {
      return null;
    }

    const DB = window.W2PokemonDB;
    const TC = window.W2TypeCalc;
    const pDex = DB ? (DB.findLocal(playerMon.name) || DB.findLocal(String(playerMon.id || ''))) : null;
    const baseStats = (pDex && pDex.stats) || playerMon.baseStats || playerMon.stats || null;
    const lsId = (pDex && pDex.spriteId) || playerMon.spriteId || playerMon.id;
    const learnset = window.W2_LEARNSETS && (window.W2_LEARNSETS[lsId] || window.W2_LEARNSETS[playerMon.id]);

    const curStage = Math.max(1, Math.min(10, Number(currentStage) || 5));
    const availStage = Math.max(curStage, Number(targetBoss.stage) || curStage);
    const monLv = Number(playerMon.level) || 20;
    const capLv = Math.max(monLv + 2, (Number(targetBoss.levelCap) || monLv) + 2);
    const knownIds = getKnownMoveIds(playerMon);
    const hasRealMoves = Array.isArray(playerMon.moves) && playerMon.moves.length > 0;

    // Overall defensive risk against Boss (so we know if this mon should sit out)
    let badDefSlots = 0;
    let safeDefSlots = 0;
    for (const em of targetBoss.team) {
      const mScore = TC.scoreMatchup(playerMon, em, targetBoss.activeMode === 'challenge');
      if (mScore.worstDefense >= 2) badDefSlots++;
      if (mScore.worstDefense <= 1) safeDefSlots++;
    }
    const bossHasSashOrSturdy = targetBoss.team.some(em =>
      (em.item || '').toLowerCase().includes('focus sash') ||
      (em.ability || '').toLowerCase().includes('sturdy')
    );

    // 1. Compute current baseline score per Boss slot & identify strong already-known moves
    const slotBaseline = new Array(targetBoss.team.length).fill(0);
    const currentGoodMoves = [];

    if (knownIds.size > 0) {
      for (const kid of knownIds) {
        const mv = getMoveData(kid);
        if (!mv || mv.category === 'stat') continue;
        const effBP = getEffectiveBasePower(mv, playerMon, baseStats);
        const statFit = getStatFit(mv.category, playerMon, baseStats);
        const seTargets = [];
        for (let c = 0; c < targetBoss.team.length; c++) {
          const ev = evalMoveVsSlot(mv, effBP, statFit, playerMon, targetBoss.team[c]);
          if (ev.score > slotBaseline[c]) slotBaseline[c] = ev.score;
          if (ev.mult >= 2) seTargets.push(targetBoss.team[c].name);
        }
        if (seTargets.length > 0 && effBP >= 50) {
          currentGoodMoves.push({ id: mv.id, name: mv.name, type: mv.type, bp: mv.power || effBP, targets: seTargets });
        }
      }
    } else {
      // Manual team without specific 4 moves: assume modest 65 BP moves of STAB + toggled types
      const assumedTypes = TC.getActualAttackTypes(playerMon).types;
      for (let c = 0; c < targetBoss.team.length; c++) {
        for (const t of assumedTypes) {
          const { mult } = TC.getEffectiveness(t, targetBoss.team[c].types, targetBoss.team[c].ability, {
            defItem: targetBoss.team[c].item || '',
            atkAbility: playerMon.ability || ''
          });
          const stab = (playerMon.types || []).includes(t) ? 1.5 : 1.0;
          const sc = 65 * stab * mult;
          if (sc > slotBaseline[c]) slotBaseline[c] = sc;
        }
      }
    }

    if (!learnset) {
      return {
        member: playerMon,
        status: currentGoodMoves.length ? 'ready' : 'neutral',
        currentGoodMoves,
        recommendations: [],
        replaceHint: null
      };
    }

    // 2. Collect all legal B2W2 candidate moves with their best obtainable source
    // Priority of acquisition: upcoming Level-up (free) < TM/HM (free/reusable) < Move Relearner < Shard Tutor
    const candidates = new Map(); // moveId -> { sourceRank, sourceKind, sourceBadge, sourceWhere, unlockStage }
    const putCandidate = (mid, info) => {
      if (knownIds.has(mid)) return;
      const prev = candidates.get(mid);
      if (!prev || info.sourceRank < prev.sourceRank || (info.sourceRank === prev.sourceRank && info.unlockStage < prev.unlockStage)) {
        candidates.set(mid, info);
      }
    };

    // Level-up moves
    for (const [mid, lv] of (learnset.l || [])) {
      if (lv > monLv && lv <= capLv) {
        putCandidate(mid, {
          sourceRank: 1,
          sourceKind: 'level',
          sourceBadge: `Lên Lv.${lv}`,
          sourceWhere: `Học tự nhiên ở Lv.${lv}`,
          unlockStage: curStage
        });
      } else if (lv <= monLv && availStage >= 6) {
        const mv = getMoveData(mid);
        const effBP = mv ? getEffectiveBasePower(mv, playerMon, baseStats) : 0;
        if (mv && (effBP >= 70 || SETUP_MOVES[mid] || MULTIHIT_MOVES.has(mid) || PRIORITY_MOVES.has(mid))) {
          putCandidate(mid, {
            sourceRank: 3,
            sourceKind: 'relearner',
            sourceBadge: 'Move Relearner',
            sourceWhere: 'PWT Driftveil (1 Heart Scale)',
            unlockStage: 6
          });
        }
      }
    }

    // TM / HM moves
    for (const mid of (learnset.m || [])) {
      const src = window.W2_TM_SOURCES && window.W2_TM_SOURCES[mid];
      if (!src) continue;
      const [, code, st, where] = src;
      if (st <= availStage) {
        putCandidate(mid, {
          sourceRank: 2,
          sourceKind: 'tm',
          sourceBadge: code,
          sourceWhere: where,
          unlockStage: st
        });
      }
    }

    // Shard Move Tutor moves
    for (const mid of (learnset.u || [])) {
      const src = window.W2_TUTOR_SOURCES && window.W2_TUTOR_SOURCES[mid];
      if (!src) continue;
      const [, costBadge, st, where] = src;
      if (st <= availStage) {
        putCandidate(mid, {
          sourceRank: 4,
          sourceKind: 'tutor',
          sourceBadge: costBadge,
          sourceWhere: where,
          unlockStage: st
        });
      }
    }

    // 3. Score each candidate specifically against targetBoss.team
    const scored = [];
    const abLow = (playerMon.ability || '').toLowerCase();
    const effAtk = ((playerMon.realStats && playerMon.realStats[1]) || (baseStats && baseStats[1]) || 70)
      * ((abLow.includes('huge power') || abLow.includes('pure power')) ? 2 : 1);
    const effSpA = (playerMon.realStats && playerMon.realStats[3]) || (baseStats && baseStats[3]) || 70;
    const prefStyle = effAtk >= effSpA + 15 ? 'phys' : (effSpA >= effAtk + 15 ? 'spec' : 'both');

    for (const [mid, src] of candidates.entries()) {
      const mv = getMoveData(mid);
      if (!mv) continue;

      // Setup move scoring
      if (SETUP_MOVES[mid]) {
        const sInfo = SETUP_MOVES[mid];
        if (sInfo.style !== 'both' && prefStyle !== 'both' && sInfo.style !== prefStyle) continue;
        if (badDefSlots > targetBoss.team.length / 2) continue; // Don't recommend setup if Boss destroys this mon
        // Slight preference for stronger setup moves
        const tierScore = [483, 504, 349, 14, 417, 489].includes(mid) ? 148 : 112;
        const stagePenalty = src.unlockStage > curStage ? -18 : 0;
        scored.push({
          id: mv.id,
          name: mv.name,
          type: mv.type,
          category: 'stat',
          bp: 0,
          isStab: false,
          isSetup: true,
          score: tierScore + stagePenalty,
          seTargets: [],
          reason: sInfo.note,
          ...src
        });
        continue;
      }

      if (mv.category === 'stat') continue;
      const effBP = getEffectiveBasePower(mv, playerMon, baseStats);
      if (effBP < 45) continue;

      const statFit = getStatFit(mv.category, playerMon, baseStats);
      const seTargets = [];
      let totalGain = 0;
      let maxSlotGain = 0;
      let totalDamage = 0;
      let maxMult = 0;
      let isStab = false;

      for (let c = 0; c < targetBoss.team.length; c++) {
        const em = targetBoss.team[c];
        const ev = evalMoveVsSlot(mv, effBP, statFit, playerMon, em);
        if (ev.isStab) isStab = true;
        if (ev.mult > maxMult) maxMult = ev.mult;
        if (ev.mult >= 2) seTargets.push({ name: em.name, mult: ev.mult });
        totalDamage += ev.score;
        const gain = Math.max(0, ev.score - slotBaseline[c]);
        if (gain > maxSlotGain) maxSlotGain = gain;
        totalGain += gain;
      }

      // Hard quality gates: never recommend off-stat junk or moves weaker than what you already know
      if (statFit < 0.45 && maxMult < 4) continue;
      const avgGain = totalGain / targetBoss.team.length;
      const avgDamage = totalDamage / targetBoss.team.length;

      const isUsefulCoverage = seTargets.length > 0 && maxSlotGain >= 18;
      const isMajorUpgrade = maxSlotGain >= 22 && avgDamage >= 85;
      const isAntiSashTech = bossHasSashOrSturdy && (PRIORITY_MOVES.has(mid) || MULTIHIT_MOVES.has(mid)) && statFit >= 0.78 && avgDamage >= 65;

      if (!isUsefulCoverage && !isMajorUpgrade && !isAntiSashTech) continue;

      let totalScore = avgGain * 1.15 + avgDamage * 0.45 + seTargets.length * 26;
      if (isStab) totalScore += 18;
      if (isAntiSashTech) totalScore += 22;
      if (src.sourceKind === 'level') totalScore += 14;
      else if (src.sourceKind === 'tm') totalScore += 8;
      if (src.unlockStage > curStage) totalScore -= 24;

      // Build clear Vietnamese tactical reason
      let reason = '';
      if (seTargets.length > 0) {
        const names = seTargets.slice(0, 3).map(t => t.mult >= 4 ? `${t.name} (4x)` : t.name).join(', ');
        const more = seTargets.length > 3 ? ` +${seTargets.length - 3}` : '';
        reason = `Đánh 2x+ lên ${seTargets.length}/${targetBoss.team.length} con (${names}${more})`;
      } else if (isStab) {
        reason = `Nâng cấp đòn STAB ${window.W2_TYPE_META[mv.type].vi} mạnh (${mv.power || effBP} BP)`;
      } else {
        reason = `Sát thương trung tính ổn định hơn bộ chiêu hiện tại (${mv.power || effBP} BP)`;
      }
      if (isAntiSashTech) reason += ' · Phá Focus Sash / Sturdy';

      scored.push({
        id: mv.id,
        name: mv.name,
        type: (mv.id === 237 && playerMon.hiddenPower) ? playerMon.hiddenPower.type : mv.type,
        category: mv.category,
        bp: mv.id === 216 ? effBP : (mv.power || effBP),
        isStab,
        isSetup: false,
        score: Math.round(totalScore),
        seTargets,
        reason,
        ...src
      });
    }

    // 4. Sort & deduplicate by (type + category) and limit setup to max 1
    scored.sort((a, b) => b.score - a.score);
    const picked = [];
    const seenBuckets = new Set();
    let setupCount = 0;

    for (const item of scored) {
      if (picked.length >= 3) break;
      if (item.isSetup) {
        if (setupCount >= 1) continue;
        setupCount++;
        picked.push(item);
        continue;
      }
      const bucket = `${item.type}:${item.category}`;
      if (seenBuckets.has(bucket)) continue;
      seenBuckets.add(bucket);
      picked.push(item);
    }

    const replaceHint = hasRealMoves ? findWeakestCurrentMove(playerMon, targetBoss, baseStats) : null;
    const isBenchRisk = badDefSlots >= Math.ceil(targetBoss.team.length * 0.6) && currentGoodMoves.length === 0 && picked.every(p => p.seTargets.length === 0);

    let status = 'upgrade';
    if (isBenchRisk) status = 'bench';
    else if (currentGoodMoves.length > 0 && (picked.length === 0 || picked[0].score < 115)) status = 'ready';
    else if (picked.length === 0) status = safeDefSlots >= targetBoss.team.length / 2 ? 'ready' : 'bench';

    return {
      member: playerMon,
      status,
      currentGoodMoves,
      recommendations: isBenchRisk ? picked.slice(0, 1) : picked,
      replaceHint
    };
  }

  function recommendForTeam(team, targetBoss, currentStage = 5) {
    if (!Array.isArray(team) || !targetBoss) return [];
    const results = [];
    for (const m of team) {
      if (!m || m.isEgg || m.fainted) continue;
      const rec = recommendForPokemon(m, targetBoss, currentStage);
      if (rec) results.push(rec);
    }
    const order = { upgrade: 0, ready: 1, bench: 2 };
    results.sort((a, b) => {
      if (order[a.status] !== order[b.status]) return order[a.status] - order[b.status];
      const topA = a.recommendations[0] ? a.recommendations[0].score : 0;
      const topB = b.recommendations[0] ? b.recommendations[0].score : 0;
      return topB - topA;
    });
    return results;
  }

  return {
    recommendForPokemon,
    recommendForTeam,
    getMoveData
  };
})();
