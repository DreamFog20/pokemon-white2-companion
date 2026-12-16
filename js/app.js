// ============================================================================
// Unova Tactical Dex — Main Interactive UI Controller (V2 Tactical Edition)
// Partial DOM updates, Battle Plan Matrix, Gap Advisor, Challenge Mode,
// Speed Check, PC Box integration, TM/HM Guide, Crosshair Table, Nuzlocke,
// 2-step inline confirm, and Arrow-key Autocomplete.
// ============================================================================

(function () {
  const S = window.W2State;
  const DB = window.W2PokemonDB;
  const TC = window.W2TypeCalc;
  const SC = window.W2StatCalc;
  const I = window.W2Icons;

  const FRIENDSHIP_EVO_IDS = new Set([42, 133, 298, 447, 527, 541]);

  let guideCheckTypes = ['dragon', 'ground'];
  let guideItemFilter = 'all';
  let guideTmScope = 'all'; // 'all' | 'unlocked' | 'postgame'
  let guideTmType = 'all';
  let wildSearchQuery = '';
  let wildAbilityOverride = null;
  let teamAddQuery = '';
  let clearArmedTimer = null;

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function toast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => el.classList.remove('show'), 2900);
  }

  function typePill(type, extra = '', cls = '') {
    const meta = window.W2_TYPE_META[type];
    if (!meta) return '';
    return `<span class="type-pill ${cls}" style="background:${meta.bg};color:${meta.text}">${esc(meta.vi)}${extra ? ' ' + esc(extra) : ''}</span>`;
  }

  function spriteHtml(id, name, sizeClass = '', isEgg = false) {
    if (isEgg) {
      return `
        <div class="sprite-wrap ${sizeClass}" title="Trứng Pokémon">
          <div class="sprite-fallback" style="display:flex;color:var(--gold)">${I.svg('egg', sizeClass === 'sm' ? 20 : 28)}</div>
        </div>
      `;
    }
    const url = DB.getSpriteUrl(id, name);
    const initials = (name || '?').slice(0, 2).toUpperCase();
    return `
      <div class="sprite-wrap ${sizeClass}">
        <img src="${url}" alt="${esc(name)}" width="56" height="56" loading="lazy"
          onerror="this.style.display='none';this.nextElementSibling.style.display='flex';" />
        <div class="sprite-fallback" style="display:none" aria-hidden="true">${esc(initials)}</div>
      </div>
    `;
  }

  function statColor(val) {
    if (val >= 110) return '#10b981';
    if (val >= 85) return '#38bdf8';
    if (val >= 60) return '#f59e0b';
    return '#ef4444';
  }

  function getRoleTag(stats) {
    if (!stats || stats.length < 6) return null;
    const [hp, atk, def, spa, spd, spe] = stats;
    const bst = hp + atk + def + spa + spd + spe;
    let role = 'Cân bằng';
    if (atk - spa >= 20) role = spe >= 90 ? 'Vật lý tốc độ' : 'Đánh vật lý (Atk)';
    else if (spa - atk >= 20) role = spe >= 90 ? 'Phép tốc độ' : 'Đánh đặc biệt (SpA)';
    else if (def >= 100 || spd >= 100 || hp >= 110) role = 'Phòng thủ / Tank';
    return { role, bst };
  }

  function getActiveCombatTeam() {
    return S.data.team.filter(m => !m.isEgg && !m.fainted);
  }

  function computeTeamAnalytics() {
    const activeTeam = getActiveCombatTeam();
    const defMatrix = {};
    const offCoverage = {};
    for (const t of window.W2_TYPES) {
      defMatrix[t] = { weak: 0, resist: 0, immune: 0 };
      offCoverage[t] = 0;
    }

    for (const m of activeTeam) {
      for (const atk of window.W2_TYPES) {
        const { mult } = TC.getEffectiveness(atk, m.types, m.ability, { defItem: m.heldItemName });
        if (mult === 0) defMatrix[atk].immune++;
        else if (mult < 1) defMatrix[atk].resist++;
        else if (mult > 1) defMatrix[atk].weak++;
      }
      const myAtkTypes = new Set(TC.getActualAttackTypes(m).types);
      for (const def of window.W2_TYPES) {
        for (const mt of myAtkTypes) {
          if (TC.getSingleMult(mt, def) >= 2) {
            offCoverage[def]++;
            break;
          }
        }
      }
    }

    const holes = window.W2_TYPES.filter(t => defMatrix[t].weak >= 2 && (defMatrix[t].resist + defMatrix[t].immune) === 0);
    const uncoveredOff = window.W2_TYPES.filter(t => offCoverage[t] === 0);
    const avgLvl = activeTeam.length
      ? Math.round(activeTeam.reduce((acc, m) => acc + (Number(m.level) || 0), 0) / activeTeam.length)
      : 0;

    return { activeTeam, defMatrix, offCoverage, holes, uncoveredOff, avgLvl };
  }

  function hydrateStaticIcons() {
    document.querySelectorAll('[data-static-ico]').forEach(el => {
      el.innerHTML = I.svg(el.dataset.staticIco, 15);
    });
    const dropIco = document.getElementById('dropOverlayIcon');
    if (dropIco) dropIco.innerHTML = I.svg('gamepad', 28);
  }

  function syncHeaderHeight() {
    const header = document.querySelector('.app-header');
    if (!header) return;
    const h = header.offsetHeight || Math.round(header.getBoundingClientRect().height);
    if (h > 0) {
      document.documentElement.style.setProperty('--header-h', `${h}px`);
    }
  }

  function renderHeaderControls() {
    const sel = document.getElementById('globalStageSelect');
    sel.innerHTML = window.W2_STAGES.map(st =>
      `<option value="${st.stage}" ${Number(S.data.currentStage) === st.stage ? 'selected' : ''}>${esc(st.label)}</option>`
    ).join('');

    document.body.classList.toggle('theme-light', S.data.theme === 'light');
    document.body.classList.toggle('compact-mode', !!S.data.compactMode);

    const themeIco = document.getElementById('themeIcoSlot');
    const themeTxt = document.getElementById('themeTextSlot');
    if (themeIco) themeIco.innerHTML = I.svg(S.data.theme === 'light' ? 'moon' : 'sun', 15);
    if (themeTxt) themeTxt.textContent = S.data.theme === 'light' ? 'Tối' : 'Sáng';

    const btnCompact = document.getElementById('btnCompactMode');
    btnCompact.classList.toggle('active', !!S.data.compactMode);
    btnCompact.setAttribute('aria-pressed', String(!!S.data.compactMode));

    const badge = document.getElementById('teamCountBadge');
    const alive = getActiveCombatTeam().length;
    badge.textContent = S.data.nuzlockeMode && alive !== S.data.team.length
      ? `${alive}/${S.data.team.length}`
      : `${S.data.team.length}/6`;

    document.querySelectorAll('#mainNav .nav-tab').forEach(btn => {
      const isAct = btn.dataset.tab === S.data.activeTab;
      btn.classList.toggle('active', isAct);
      btn.setAttribute('aria-selected', String(isAct));
    });
  }

  // ==========================================================================
  // BENTO TELEMETRY STRIP (INDEPENDENT PARTIAL UPDATE TARGET)
  // ==========================================================================
  function renderTelemetryHtml() {
    const cap = S.getCurrentStageCap();
    const { activeTeam, holes, uncoveredOff, avgLvl } = computeTeamAnalytics();
    const tm = S.data.trainerMeta;
    const earnedBadges = tm ? tm.badgeCount : Math.max(0, Math.min(8, Number(S.data.currentStage) - 1));
    const pips = Array.from({ length: 8 }, (_, idx) =>
      `<span class="badge-pip ${idx < earnedBadges ? 'earned' : ''}" title="Huy hiệu ${idx + 1}"></span>`
    ).join('');

    const lvlDiff = activeTeam.length ? avgLvl - cap : null;
    const lvlNote = activeTeam.length === 0
      ? 'Kéo thả file .sav hoặc thêm Pokémon'
      : (lvlDiff < -3 ? `Thiếu ~${Math.abs(lvlDiff)} cấp so với Cap ${cap}`
        : (lvlDiff > 2 ? `Cao hơn Level Cap ${cap}` : `Sát Level Cap ${cap} (ổn định)`));

    return `
      <section class="kpi-strip" aria-label="Tổng quan nhanh đội hình và tiến độ">
        <div class="kpi-card">
          <div class="kpi-label">${I.svg('award', 13)} ${tm ? `Trainer: ${esc(tm.trainerName)}` : 'Tiến độ Unova'}</div>
          <div class="kpi-val">
            <span class="mono">${earnedBadges}/8</span>
            <span class="small muted">Huy hiệu</span>
            ${S.data.bossMode === 'challenge' ? '<span class="lvl-badge" style="color:var(--danger-ink);border-color:var(--danger-border);background:var(--danger-soft)">Challenge</span>' : ''}
          </div>
          <div class="badge-pips" aria-label="Đã đạt ${earnedBadges} trên 8 huy hiệu">${pips}</div>
          <div class="kpi-sub">${tm ? `Chơi ${esc(tm.playtime)} • Box: ${S.data.pcBox.length} con` : 'Kéo thả file .sav hoặc bấm Đọc .sav'}</div>
        </div>

        <div class="kpi-card">
          <div class="kpi-label">${I.svg('zap', 13)} Level TB / Cap</div>
          <div class="kpi-val mono">
            <span>${activeTeam.length ? `Lv.${avgLvl}` : '—'}</span>
            <span class="small muted">/ Cap ${cap}</span>
          </div>
          <div class="kpi-sub" style="color:${lvlDiff !== null && lvlDiff < -3 ? 'var(--warn-ink)' : 'var(--ink-muted)'}">${esc(lvlNote)}</div>
        </div>

        <div class="kpi-card">
          <div class="kpi-label">${I.svg(holes.length ? 'shieldAlert' : 'shieldCheck', 13)} Lỗ hổng hệ</div>
          <div class="kpi-val">
            <span class="mono" style="color:${holes.length ? 'var(--danger-ink)' : 'var(--good-ink)'}">${holes.length}</span>
            <span class="small muted">hệ nguy hiểm</span>
          </div>
          <div class="kpi-sub">${holes.length ? holes.slice(0, 3).map(t => window.W2_TYPE_META[t].vi).join(', ') : (activeTeam.length ? 'Phòng thủ cân bằng tốt' : 'Thêm Pokémon để phân tích')}</div>
        </div>

        <div class="kpi-card">
          <div class="kpi-label">${I.svg('swords', 13)} Phủ tấn công</div>
          <div class="kpi-val mono">
            <span>${activeTeam.length ? 17 - uncoveredOff.length : 0}/17</span>
            <span class="small muted">hệ 2x+</span>
          </div>
          <div class="kpi-sub">${activeTeam.length ? (uncoveredOff.length ? `Còn thiếu ${uncoveredOff.length} hệ` : 'Phủ toàn bộ 17 hệ Gen 5') : 'STAB + chiêu phủ hệ'}</div>
        </div>
      </section>
    `;
  }

  function refreshTelemetry() {
    renderHeaderControls();
    const slot = document.getElementById('telemetrySlot');
    if (slot) slot.innerHTML = renderTelemetryHtml();
  }

  // ==========================================================================
  // REUSABLE KEYBOARD-NAVIGABLE AUTOCOMPLETE (ArrowUp / ArrowDown / Enter / Esc)
  // ==========================================================================
  function attachAutocomplete(inputEl, listEl, onPickLocal, onPickApi, apiLabelPrefix) {
    if (!inputEl || !listEl) return;
    let activeIdx = -1;

    const getItems = () => Array.from(listEl.querySelectorAll('.autocomplete-item'));

    const setActive = (idx) => {
      const items = getItems();
      if (!items.length) { activeIdx = -1; return; }
      activeIdx = ((idx % items.length) + items.length) % items.length;
      items.forEach((el, i) => {
        el.classList.toggle('active-opt', i === activeIdx);
        el.setAttribute('aria-selected', String(i === activeIdx));
      });
      items[activeIdx].scrollIntoView({ block: 'nearest' });
    };

    const showDropdown = () => {
      const q = inputEl.value;
      activeIdx = -1;
      if (!q.trim()) { listEl.style.display = 'none'; return; }
      const matches = DB.searchLocal(q, 10);
      listEl.innerHTML = matches.map((p, idx) => `
        <button type="button" role="option" aria-selected="false" class="autocomplete-item" data-ac-local="${esc(p.name)}" data-ac-idx="${idx}">
          ${spriteHtml(p.spriteId || p.id, p.name, 'sm')}
          <div>
            <strong>${esc(p.name)}</strong> <span class="small muted mono">#${p.id}</span>
            <div class="pill-row">${p.types.map(t => typePill(t)).join('')}</div>
          </div>
        </button>
      `).join('') + `
        <button type="button" role="option" aria-selected="false" class="autocomplete-item" data-ac-api="1" style="color:var(--accent);font-weight:700">
          ${I.svg('globe', 15)} ${apiLabelPrefix} "${esc(q.trim())}" trên PokéAPI (Gen 1–5)
        </button>
      `;
      listEl.style.display = 'block';

      listEl.querySelectorAll('[data-ac-local]').forEach(btn => {
        btn.addEventListener('click', () => {
          listEl.style.display = 'none';
          onPickLocal(btn.dataset.acLocal);
        });
      });
      const apiBtn = listEl.querySelector('[data-ac-api]');
      if (apiBtn) {
        apiBtn.addEventListener('click', () => {
          listEl.style.display = 'none';
          onPickApi(inputEl.value);
        });
      }
    };

    inputEl.addEventListener('input', showDropdown);
    inputEl.addEventListener('keydown', e => {
      const visible = listEl.style.display !== 'none';
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (!visible) showDropdown();
        setActive(activeIdx + 1);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (visible) setActive(activeIdx - 1);
      } else if (e.key === 'Escape') {
        listEl.style.display = 'none';
        activeIdx = -1;
      } else if (e.key === 'Enter' && !e.isComposing && e.keyCode !== 229) {
        e.preventDefault();
        const items = getItems();
        if (visible && activeIdx >= 0 && items[activeIdx]) {
          items[activeIdx].click();
        } else {
          listEl.style.display = 'none';
          onPickApi(inputEl.value);
        }
      }
    });
  }

  // ==========================================================================
  // MAIN RENDER ROUTER
  // ==========================================================================
  function render() {
    renderHeaderControls();
    const root = document.getElementById('appRoot');
    let tabHtml = '';
    if (S.data.activeTab === 'battle') tabHtml = renderBattleTab();
    else if (S.data.activeTab === 'team') tabHtml = renderTeamTab();
    else if (S.data.activeTab === 'routes') tabHtml = renderRoutesTab();
    else tabHtml = renderGuidesTab();

    root.innerHTML = `<div id="telemetrySlot">${renderTelemetryHtml()}</div><div id="tabBodySlot">${tabHtml}</div>`;

    if (S.data.activeTab === 'battle') bindBattleEvents();
    else if (S.data.activeTab === 'team') bindTeamEvents();
    else if (S.data.activeTab === 'routes') bindRoutesEvents();
    else bindGuidesEvents();
  }

  // ==========================================================================
  // TAB 1: BATTLE HELPER, BOSS BATTLE PLAN MATRIX & SPEED CHECK
  // ==========================================================================
  function getEffectiveSelectedBoss() {
    const raw = window.W2_BOSSES.find(b => b.id === S.data.selectedBossId) || window.W2_BOSSES[4];
    return window.W2BossDB.getEffectiveBoss(raw, S.data.bossMode, S.data.playerStarter || 'oshawott');
  }

  function resolvePcMonDex(bm) {
    if (!bm) return null;
    const local = DB.findLocal(String(bm.id));
    if (local) return local;
    if (bm.dex && bm.dex.types && bm.dex.types.length) return bm.dex;
    return null;
  }

  function getActiveEnemy() {
    if (S.data.battleMode === 'wild' && S.data.customEnemy) {
      const p = S.data.customEnemy;
      return {
        id: p.id,
        name: p.name,
        level: null,
        types: p.types,
        ability: wildAbilityOverride !== null ? wildAbilityOverride : ((p.abilities && p.abilities[0]) || ''),
        abilitiesList: p.abilities || [],
        item: null,
        moves: [],
        moveTypes: p.types,
        stats: p.stats,
        evo: p.evo,
        build: p.build,
        isWild: true
      };
    }

    const boss = getEffectiveSelectedBoss();
    const slot = Math.min(S.data.selectedBossSlot || 0, boss.team.length - 1);
    const mon = boss.team[slot];
    const dex = DB.findLocal(mon.name);
    return {
      ...mon,
      stats: mon.stats || (dex ? dex.stats : null),
      evo: dex ? dex.evo : null,
      build: dex ? dex.build : null,
      isWild: false,
      boss
    };
  }

  function renderBossPlanMatrix(boss) {
    const activeTeam = getActiveCombatTeam();
    if (!S.data.showBattlePlan) return '';
    if (activeTeam.length === 0) {
      return `
        <div class="panel plan-panel">
          <div class="panel-header" style="margin-bottom:4px">
            <h2 class="panel-title">${I.svg('layers', 16)} Kế Hoạch Cả Trận: ${esc(boss.name)} (${boss.activeMode === 'challenge' ? 'Challenge Mode' : 'Normal Mode'})</h2>
          </div>
          <div class="small muted">Nạp file <strong>.sav</strong> hoặc thêm đội hình ở Tab 2 để xem ma trận phân công toàn đội (Team bạn × ${esc(boss.name)}).</div>
        </div>
      `;
    }

    const isChallenge = boss.activeMode === 'challenge';
    // Build score matrix: rows = activeTeam, cols = boss.team
    const matrix = activeTeam.map(pm =>
      boss.team.map(em => {
        const dex = DB.findLocal(em.name);
        return TC.scoreMatchup(pm, { ...em, stats: em.stats || (dex ? dex.stats : null) }, isChallenge);
      })
    );

    // Greedy balanced assignment: pick best counter per boss slot, penalizing overloading one mon slightly
    const loadCount = new Array(activeTeam.length).fill(0);
    const assignments = boss.team.map((em, col) => {
      let bestRow = 0;
      let bestAdj = -9999;
      for (let row = 0; row < activeTeam.length; row++) {
        const raw = matrix[row][col].score;
        const adj = raw - loadCount[row] * 8;
        if (adj > bestAdj) { bestAdj = adj; bestRow = row; }
      }
      loadCount[bestRow]++;
      return { bossMon: em, col, row: bestRow, playerMon: activeTeam[bestRow], eval: matrix[bestRow][col] };
    });

    // Check PC Box bench for standout upgrades against weak assignments
    let pcTips = [];
    if (S.data.pcBox && S.data.pcBox.length > 0) {
      const weakSlots = assignments.filter(a => a.eval.score < 22);
      const seenBox = new Set();
      for (const ws of weakSlots) {
        let bestBench = null;
        let bestBenchEval = null;
        for (const bm of S.data.pcBox) {
          if (bm.isEgg) continue;
          const bDex = resolvePcMonDex(bm);
          if (!bDex) continue;
          const bMon = {
            id: bDex.id, name: bDex.name, types: bDex.types,
            level: Math.max(bm.level || 15, ws.bossMon.level - 3),
            ability: bm.abilityName || (bDex.abilities && bDex.abilities[0]) || '',
            moveTypes: (bm.moveTypes || []).filter(t => !bDex.types.includes(t)),
            realStats: bm.realStats
          };
          const eDex = DB.findLocal(ws.bossMon.name);
          const ev = TC.scoreMatchup(bMon, { ...ws.bossMon, stats: ws.bossMon.stats || (eDex ? eDex.stats : null) }, isChallenge);
          if (ev.score >= ws.eval.score + 18 && (!bestBenchEval || ev.score > bestBenchEval.score)) {
            bestBench = { bm, bDex };
            bestBenchEval = ev;
          }
        }
        if (bestBench && !seenBox.has(bestBench.bDex.name)) {
          seenBox.add(bestBench.bDex.name);
          pcTips.push(`<strong>${esc(bestBench.bDex.name)}</strong> (Box ${bestBench.bm.box}, Lv.${bestBench.bm.level || '?'}, ${esc(bestBench.bm.abilityName || '—')}) trị rất tốt <strong>${esc(ws.bossMon.name)}</strong> (${bestBenchEval.verdict} — ${bestBenchEval.bestOffense}x).`);
        }
      }
    }

    return `
      <div class="panel plan-panel">
        <div class="panel-header">
          <h2 class="panel-title">${I.svg('layers', 16)} Ma Trận Kế Hoạch Cả Trận: ${esc(boss.name)}</h2>
          <span class="small muted">Viền xanh = Được phân công • Biểu tượng tia sét = Đi trước • Bấm ô để soi chi tiết</span>
        </div>

        <div class="plan-scroll">
          <table class="plan-table mono">
            <thead>
              <tr>
                <th class="plan-row-head" style="font-family:var(--font-body)">Đội bạn \\ ${esc(boss.name)}</th>
                ${boss.team.map((em, c) => `
                  <th>
                    <div style="font-family:var(--font-heading)">${esc(em.name)}</div>
                    <div class="small muted">Lv.${em.level}</div>
                  </th>
                `).join('')}
              </tr>
            </thead>
            <tbody>
              ${activeTeam.map((pm, r) => `
                <tr>
                  <th class="plan-row-head">
                    <span style="font-family:var(--font-heading)">${esc(pm.name)}</span>
                    <span class="small muted">Lv.${pm.level}</span>
                  </th>
                  ${boss.team.map((em, c) => {
                    const ev = matrix[r][c];
                    const isAssigned = assignments[c].row === r;
                    const offLabel = ev.bestOffense ? `${ev.bestOffense}x` : '0x';
                    const defLabel = `đỡ ${ev.worstDefense}x`;
                    const spdMark = ev.speedStatus === 'faster' ? I.svg('zap', 11) : '';
                    return `
                      <td class="plan-cell ${ev.verdictClass} ${isAssigned ? 'assigned' : ''}" data-plan-slot="${c}"
                          title="${esc(pm.name)} vs ${esc(em.name)}: ${ev.verdict} (Điểm ${ev.score})">
                        <div>${offLabel} ${spdMark}</div>
                        <div style="font-size:10px;opacity:0.88">${defLabel}</div>
                      </td>
                    `;
                  }).join('')}
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>

        <div class="small muted" style="font-weight:700;margin-bottom:6px;text-transform:uppercase;letter-spacing:0.03em">Phân công tối ưu đề xuất:</div>
        <div class="assign-grid">
          ${assignments.map(a => `
            <div class="assign-card" style="cursor:pointer" data-plan-slot="${a.col}">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:4px">
                <strong>vs ${esc(a.bossMon.name)} <span class="muted mono">Lv.${a.bossMon.level}</span></strong>
                <span class="verdict-tag ${a.eval.verdictClass}" style="font-size:10px;padding:1px 7px">${esc(a.eval.verdict)}</span>
              </div>
              <div>
                Tung: <strong style="color:var(--accent)">${esc(a.playerMon.name)}</strong>
                ${a.eval.bestOffenseType ? `<span class="small muted">(${window.W2_TYPE_META[a.eval.bestOffenseType].vi} ${a.eval.bestOffense}x${a.eval.bestIsStab ? ' STAB' : ''})</span>` : ''}
              </div>
              ${a.eval.speedStatus ? `
                <div class="small muted">
                  Tốc độ: <strong style="color:${a.eval.speedStatus === 'faster' ? 'var(--good-ink)' : (a.eval.speedStatus === 'slower' ? 'var(--danger-ink)' : 'var(--warn-ink)')}">
                    ${a.eval.speedStatus === 'faster' ? `Đi trước (+${a.eval.speedDiff})` : (a.eval.speedStatus === 'slower' ? `Đi sau (${a.eval.speedDiff})` : 'Ngang tốc')}
                  </strong>
                </div>
              ` : ''}
            </div>
          `).join('')}
        </div>

        ${pcTips.length ? `
          <div class="strategy-box" style="margin-top:10px;margin-bottom:0">
            <strong>${I.svg('box', 14)} Gợi ý rút quân từ PC Box (.sav):</strong><br>
            ${pcTips.join('<br>')}
          </div>
        ` : ''}
      </div>
    `;
  }

  function renderBattleTab() {
    const boss = getEffectiveSelectedBoss();
    const enemy = getActiveEnemy();
    const grp = S.data.bossGroupFilter || 'all';
    const filteredBosses = window.W2_BOSSES.filter(b => grp === 'all' || b.group === grp);

    const bossGroups = [
      { id: 'all', label: `Tất cả (${window.W2_BOSSES.length})` },
      { id: 'gym', label: '8 Gym' },
      { id: 'story', label: 'Cốt truyện & Rival' },
      { id: 'league', label: 'E4 & Iris' },
      { id: 'postgame', label: 'Post-game' }
    ];

    const leftColumn = S.data.battleMode === 'boss'
      ? `
        <div class="panel">
          <div class="panel-header">
            <h2 class="panel-title">${I.svg('trophy', 16)} Chọn Boss / Gym White 2</h2>
            <div class="mode-switch" role="group" aria-label="Độ khó Boss">
              <button class="mode-btn ${S.data.bossMode === 'normal' ? 'active' : ''}" data-boss-mode="normal" aria-pressed="${S.data.bossMode === 'normal'}">Normal</button>
              <button class="mode-btn ${S.data.bossMode === 'challenge' ? 'challenge-active' : ''}" data-boss-mode="challenge" aria-pressed="${S.data.bossMode === 'challenge'}">Challenge</button>
            </div>
          </div>

          <div class="pill-row" style="margin-bottom:10px">
            ${bossGroups.map(g => `
              <button class="btn btn-sm ${grp === g.id ? 'btn-primary' : ''}" data-boss-group="${g.id}" aria-pressed="${grp === g.id}">${g.label}</button>
            `).join('')}
          </div>

          <div class="boss-pills">
            ${filteredBosses.map(b => {
              const active = b.id === boss.id ? 'active' : '';
              const cur = b.stage === Number(S.data.currentStage) ? 'current-stage' : '';
              return `<button class="boss-pill ${active} ${cur}" data-boss-id="${b.id}" aria-pressed="${b.id === boss.id}">
                <span>${esc(b.category)}</span> <strong>${esc(b.name)}</strong>
              </button>`;
            }).join('')}
          </div>

          <div class="boss-meta-bar">
            ${typePill(boss.specialty, '', 'type-pill-lg')}
            <span class="meta-chip">${I.svg('mapPin', 13)} ${esc(boss.city)}</span>
            <span class="meta-chip mono">${I.svg('zap', 13)} Cap Lv.${boss.levelCap}</span>
            <span class="meta-chip">${I.svg('award', 13)} ${esc(boss.reward)}</span>
          </div>

          ${boss.starterDependent ? `
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px">
              <span class="small muted" style="font-weight:700">Starter của bạn:</span>
              <div class="mode-switch" role="group" aria-label="Chọn Starter của bạn để đổi đội hình Rival Hugh">
                <button class="mode-btn ${S.data.playerStarter === 'oshawott' ? 'active' : ''}" data-player-starter="oshawott" aria-pressed="${S.data.playerStarter === 'oshawott'}">Oshawott</button>
                <button class="mode-btn ${S.data.playerStarter === 'snivy' ? 'active' : ''}" data-player-starter="snivy" aria-pressed="${S.data.playerStarter === 'snivy'}">Snivy</button>
                <button class="mode-btn ${S.data.playerStarter === 'tepig' ? 'active' : ''}" data-player-starter="tepig" aria-pressed="${S.data.playerStarter === 'tepig'}">Tepig</button>
              </div>
            </div>
          ` : ''}

          <div class="strategy-box">
            <strong>${I.svg('lightbulb', 14)} Chiến thuật qua ${esc(boss.name)}:</strong> ${esc(boss.strategy)}
          </div>

          <div class="boss-team-list" id="bossRosterList">
            ${boss.team.map((m, idx) => {
              const isSel = idx === Math.min(S.data.selectedBossSlot || 0, boss.team.length - 1);
              return `
                <button class="enemy-card ${isSel ? 'selected' : ''}" data-boss-slot="${idx}" aria-pressed="${isSel}">
                  ${spriteHtml(m.spriteId || m.id, m.name)}
                  <div class="enemy-card-info">
                    <div class="enemy-card-top">
                      <span class="enemy-name">${esc(m.name)}</span>
                      <span class="lvl-badge">Lv.${m.level}</span>
                    </div>
                    <div class="pill-row">
                      ${m.types.map(t => typePill(t)).join('')}
                      <span class="meta-chip">${I.svg('sparkles', 12)} ${esc(m.ability)}</span>
                      ${m.item ? `<span class="meta-chip">${I.svg('briefcase', 12)} ${esc(m.item)}</span>` : ''}
                    </div>
                    <div class="moves-inline" title="${esc(m.moves.join(' • '))}">Chiêu: ${esc(m.moves.join(' • '))}</div>
                  </div>
                </button>
              `;
            }).join('')}
          </div>
        </div>
      `
      : `
        <div class="panel">
          <div class="panel-header">
            <h2 class="panel-title">${I.svg('search', 16)} Tra Nhanh Pokémon Địch (Gen 1–5)</h2>
          </div>
          <p class="small muted" style="margin-top:0">
            Gõ tên tiếng Anh hoặc số Pokédex. Hỗ trợ phím <strong>↑ / ↓ / Enter</strong> trên danh sách gợi ý + tự động tra PokéAPI cho #1–#649.
          </p>
          <div class="search-wrap" style="margin-bottom:12px">
            <label for="wildSearchInput" class="small muted" style="display:block;margin-bottom:4px;font-weight:600">Tên Pokémon (phím tắt <kbd class="kbd-hint">/</kbd>)</label>
            <div style="display:flex;gap:8px">
              <input id="wildSearchInput" class="input" placeholder="VD: Hydreigon, Excadrill, Spiritomb, Garchomp..." value="${esc(wildSearchQuery)}" autocomplete="off" />
              <button id="btnWildApiFetch" class="btn btn-primary" style="white-space:nowrap">${I.svg('globe', 14)} Tra ngay</button>
            </div>
            <div id="wildAutocomplete" class="autocomplete-list" role="listbox" style="display:none"></div>
          </div>
          <div class="small muted" style="margin-bottom:6px;font-weight:600">Truy cập nhanh các địch thủ khó:</div>
          <div class="pill-row">
            ${['Excadrill','Klinklang','Haxorus','Hydreigon','Eelektross','Spiritomb','Garchomp','Chandelure','Jellicent','Volcarona'].map(n =>
              `<button class="btn btn-sm" data-quick-wild="${n}">${n}</button>`
            ).join('')}
          </div>
        </div>
      `;

    return `
      <div class="panel-header" style="margin-bottom:12px">
        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
          <div class="mode-switch" role="group" aria-label="Chế độ soi trận">
            <button class="mode-btn ${S.data.battleMode === 'boss' ? 'active' : ''}" data-battle-mode="boss" aria-pressed="${S.data.battleMode === 'boss'}">
              ${I.svg('trophy', 14)} Đấu Gym / Boss
            </button>
            <button class="mode-btn ${S.data.battleMode === 'wild' ? 'active' : ''}" data-battle-mode="wild" aria-pressed="${S.data.battleMode === 'wild'}">
              ${I.svg('search', 14)} Tra Pokémon bất kỳ
            </button>
          </div>
          ${S.data.battleMode === 'boss' ? `
            <button class="btn btn-sm ${S.data.showBattlePlan ? 'btn-primary' : ''}" id="btnToggleBattlePlan" aria-pressed="${!!S.data.showBattlePlan}">
              ${I.svg('layers', 13)} ${S.data.showBattlePlan ? 'Ẩn ma trận kế hoạch' : 'Hiện ma trận kế hoạch'}
            </button>
          ` : ''}
        </div>
        <div class="small muted">Gen 5: Không có Tiên • Thép kháng Ma/Bóng tối • Air Balloon, Mold Breaker, Huge Power, Scrappy, Tinted Lens</div>
      </div>

      ${S.data.battleMode === 'boss' ? renderBossPlanMatrix(boss) : ''}

      <div class="battle-grid">
        <div>${leftColumn}</div>
        <div id="enemyDetailSlot">${renderEnemyDetailPanel(enemy)}</div>
      </div>
    `;
  }

  function renderEnemyDetailPanel(enemy) {
    if (!enemy) {
      return `<div class="panel"><div class="empty-state">Chọn một Pokémon địch để xem điểm yếu, Speed Check và đề xuất tung quân.</div></div>`;
    }

    const isChallenge = S.data.bossMode === 'challenge';
    const prof = TC.getDefenseProfile(enemy.types, enemy.ability, enemy.item || '', '');
    const roleInfo = getRoleTag(enemy.stats);
    const enemySpeEst = (enemy.stats && enemy.level)
      ? SC.estimateBossSpeed(enemy.stats[5], enemy.level, isChallenge || enemy.level >= 48)
      : null;

    const effSection = (list, iconName, label, cls) => {
      if (!list.length) return '';
      return `
        <div class="eff-group">
          <div class="eff-label ${cls}">${I.svg(iconName, 14)} ${label}</div>
          <div class="pill-row">
            ${list.map(e => {
              const mStr = e.mult === 0 ? '0x' : `${e.mult}x`;
              return typePill(e.type, e.abilityNote ? `${mStr} (${e.abilityNote})` : mStr);
            }).join('')}
          </div>
        </div>
      `;
    };

    const resCombined = [...prof.x025.map(e => ({ ...e, tag: '¼x' })), ...prof.x05.map(e => ({ ...e, tag: '½x' }))];

    let teamRecHtml = '';
    if (S.data.team.length === 0) {
      teamRecHtml = `
        <div class="empty-state" style="padding:18px">
          <div style="margin-bottom:10px">Kéo thả file <strong>.sav</strong> của DSi vào đây hoặc tạo team để xem xếp hạng khắc chế &amp; Speed Check!</div>
          <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap">
            <button class="btn btn-primary btn-sm" id="btnGoTeam">${I.svg('users', 14)} Tạo Team ngay</button>
            <button class="btn btn-sm" id="btnLoadSampleFromBattle">${I.svg('zap', 14)} Nạp team mẫu White 2</button>
          </div>
        </div>
      `;
    } else {
      const scored = S.data.team
        .map(m => ({ member: m, eval: TC.scoreMatchup(m, enemy, isChallenge) }))
        .sort((a, b) => b.eval.score - a.eval.score);

      const verdictIcons = { great: 'checkCircle', good: 'check', neutral: 'circle', warn: 'alertTriangle', danger: 'ban' };

      teamRecHtml = `
        <div class="matchup-list">
          ${scored.map(({ member, eval: ev }) => {
            if (ev.skipped) {
              return `
                <div class="matchup-row" style="opacity:0.55">
                  ${spriteHtml(member.id, member.name, 'sm', member.isEgg)}
                  <div style="flex:1"><strong>${esc(member.isEgg ? 'Trứng Pokémon' : member.name)}</strong> <span class="small muted">(${esc(ev.verdict)})</span></div>
                </div>
              `;
            }
            const atkTxt = ev.bestOffenseType
              ? `${window.W2_TYPE_META[ev.bestOffenseType].vi} ${ev.bestOffense}x${ev.bestIsStab ? ' STAB' : ''}`
              : 'Không có đòn khắc hệ';
            const defTxt = ev.worstThreatType
              ? `Địch: ${window.W2_TYPE_META[ev.worstThreatType].vi} ${ev.worstDefense}x`
              : 'An toàn';

            let speedChipHtml = '';
            if (ev.speedStatus && ev.playerSpe !== null && ev.enemySpe !== null) {
              const sLbl = ev.speedStatus === 'faster'
                ? `Đi trước (${ev.playerSpe} vs ~${ev.enemySpe})`
                : (ev.speedStatus === 'slower'
                  ? `Đi sau (${ev.playerSpe} vs ~${ev.enemySpe})`
                  : `Ngang tốc (${ev.playerSpe} vs ~${ev.enemySpe})`);
              speedChipHtml = `<span class="speed-chip ${ev.speedStatus}" title="${ev.exactPlayerSpe ? 'Speed thật từ file .sav' : 'Speed ước tính theo Level'}">${I.svg('gauge', 11)} ${sLbl}</span>`;
            }

            return `
              <div class="matchup-row ${ev.verdictClass}">
                ${spriteHtml(member.id, member.name, 'sm')}
                <div style="flex:1;min-width:0">
                  <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
                    <strong>${esc(member.name)}</strong>
                    <span class="small muted mono">Lv.${member.level || '?'}</span>
                    ${speedChipHtml}
                  </div>
                  <div class="small muted" style="margin-top:3px">
                    ${I.svg('swords', 12)} ${esc(atkTxt)} &nbsp;•&nbsp; ${I.svg('shield', 12)} ${esc(defTxt)}
                    ${ev.notes && ev.notes.length ? `<br><span style="color:var(--warn-ink)">${esc(ev.notes.join(' • '))}</span>` : ''}
                  </div>
                </div>
                <span class="verdict-tag ${ev.verdictClass}">
                  ${I.svg(verdictIcons[ev.verdictClass] || 'circle', 12)}
                  ${esc(ev.verdict)}
                </span>
              </div>
            `;
          }).join('')}
        </div>
      `;
    }

    const statLabels = ['HP', 'Atk', 'Def', 'SpA', 'SpD', 'Spe'];
    const statsHtml = enemy.stats ? `
      <div class="stats-box">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;flex-wrap:wrap;gap:6px">
          <span class="small muted" style="font-weight:700;text-transform:uppercase;letter-spacing:0.03em">Chỉ số gốc (Base Stats)</span>
          <div style="display:flex;gap:6px;flex-wrap:wrap">
            ${enemySpeEst ? `<span class="meta-chip mono" title="Mốc tốc độ ước tính của địch ở Lv.${enemy.level}">${I.svg('gauge', 12)} Speed địch: ~${enemySpeEst.est} (${enemySpeEst.min}–${enemySpeEst.max})</span>` : ''}
            ${roleInfo ? `<span class="meta-chip mono">${esc(roleInfo.role)} • BST ${roleInfo.bst}</span>` : ''}
          </div>
        </div>
        <div class="stats-grid">
          ${enemy.stats.map((val, i) => `
            <div class="stat-row">
              <span class="muted"><strong>${statLabels[i]}</strong></span>
              <span class="mono">${val}</span>
              <div class="stat-bar-bg">
                <div class="stat-bar-fill" style="width:${Math.min(100, Math.round(val / 170 * 100))}%;background:${statColor(val)}"></div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    ` : '';

    const abilitySelectorHtml = enemy.isWild && enemy.abilitiesList && enemy.abilitiesList.length > 0 ? `
      <div style="margin-bottom:10px;display:flex;align-items:center;gap:8px;flex-wrap:wrap">
        <label for="wildAbilitySelect" class="small muted" style="font-weight:600">Giả lập Ability địch:</label>
        <select id="wildAbilitySelect" class="select" style="width:auto;padding:4px 10px;min-height:32px">
          ${enemy.abilitiesList.map(ab => `<option value="${esc(ab)}" ${enemy.ability === ab ? 'selected' : ''}>${esc(ab)}</option>`).join('')}
          <option value="" ${enemy.ability === '' ? 'selected' : ''}>(Không tính Ability)</option>
        </select>
      </div>
    ` : '';

    return `
      <div class="panel">
        <div class="detail-hero">
          ${spriteHtml(enemy.spriteId || enemy.id, enemy.name, 'lg')}
          <div style="flex:1;min-width:0">
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px">
              <h2 style="margin:0;font-family:var(--font-heading);font-size:20px">${esc(enemy.name)}</h2>
              <span class="small muted mono">#${enemy.id}</span>
              ${enemy.level ? `<span class="lvl-badge">Lv.${enemy.level}</span>` : ''}
            </div>
            <div class="pill-row" style="margin-bottom:7px">
              ${enemy.types.map(t => typePill(t, '', 'type-pill-lg')).join('')}
            </div>
            <div class="pill-row">
              ${enemy.ability ? `<span class="meta-chip">${I.svg('sparkles', 12)} Ability: ${esc(enemy.ability)}</span>` : ''}
              ${enemy.item ? `<span class="meta-chip">${I.svg('briefcase', 12)} Item: ${esc(enemy.item)}</span>` : ''}
              ${enemy.isWild ? `<button class="btn btn-sm" id="btnAddWildToTeam">${I.svg('plus', 13)} Thêm vào Team</button>` : ''}
            </div>
          </div>
        </div>

        ${abilitySelectorHtml}

        ${enemy.moves && enemy.moves.length ? `
          <div style="margin-bottom:12px">
            <div class="small muted" style="font-weight:700;margin-bottom:5px;text-transform:uppercase;letter-spacing:0.03em">Bộ chiêu thức của địch</div>
            <div class="pill-row">
              ${enemy.moves.map(mv => `<span class="meta-chip">${I.svg('swords', 12)} ${esc(mv)}</span>`).join('')}
            </div>
          </div>
        ` : ''}

        <div style="margin-bottom:10px">
          ${effSection(prof.x4, 'flame', 'Cực yếu (3x–4x — Ưu tiên kết liễu)', 'x4')}
          ${effSection(prof.x2, 'zap', 'Yếu (1.5x–2x)', 'x2')}
          ${resCombined.length ? `
            <div class="eff-group">
              <div class="eff-label res">${I.svg('shield', 14)} Kháng (Tránh dùng)</div>
              <div class="pill-row">
                ${resCombined.map(e => typePill(e.type, e.abilityNote ? `${e.tag} (${e.abilityNote})` : e.tag)).join('')}
              </div>
            </div>
          ` : ''}
          ${effSection(prof.x0, 'ban', 'Miễn nhiễm (0x — Không gây sát thương)', 'x0')}
          ${prof.notes.length ? `<div class="ability-note-box">${prof.notes.map(n => `<div>${I.svg('alertTriangle', 13)} ${esc(n)}</div>`).join('')}</div>` : ''}
        </div>

        ${statsHtml}

        <div style="border-top:1px solid var(--border-subtle);padding-top:12px;margin-top:8px">
          <div class="panel-header" style="margin-bottom:8px">
            <h3 class="panel-title" style="font-size:14px">${I.svg('cpu', 15)} Gợi Ý Tung Quân + Speed Check</h3>
            <span class="small muted">Tính STAB 1.5x • Vật lý/Phép • Tốc độ</span>
          </div>
          ${teamRecHtml}
        </div>

        ${enemy.evo || enemy.build ? `
          <div class="evo-tip-box" style="margin-top:12px">
            ${enemy.evo ? `<div><strong>${I.svg('dna', 13)} Tiến hóa:</strong> ${esc(enemy.evo)}</div>` : ''}
            ${enemy.build ? `<div style="margin-top:4px"><strong>${I.svg('book', 13)} Build gợi ý:</strong> ${esc(enemy.build)}</div>` : ''}
          </div>
        ` : ''}
      </div>
    `;
  }

  function refreshEnemyDetailOnly() {
    const slot = document.getElementById('enemyDetailSlot');
    if (slot) {
      slot.innerHTML = renderEnemyDetailPanel(getActiveEnemy());
      bindEnemyDetailEvents();
    }
  }

  function bindEnemyDetailEvents() {
    const btnGoTeam = document.getElementById('btnGoTeam');
    if (btnGoTeam) btnGoTeam.addEventListener('click', () => {
      S.data.activeTab = 'team';
      S.save();
      render();
    });

    const btnSample = document.getElementById('btnLoadSampleFromBattle');
    if (btnSample) btnSample.addEventListener('click', () => {
      S.loadSampleTeam();
      toast('Đã nạp team mẫu White 2!');
      render();
    });

    const abSel = document.getElementById('wildAbilitySelect');
    if (abSel) {
      abSel.addEventListener('change', () => {
        wildAbilityOverride = abSel.value;
        refreshEnemyDetailOnly();
      });
    }

    const btnAddWild = document.getElementById('btnAddWildToTeam');
    if (btnAddWild && S.data.customEnemy) {
      btnAddWild.addEventListener('click', () => {
        const res = S.addToTeam(S.data.customEnemy);
        toast(res.ok ? `Đã thêm ${S.data.customEnemy.name} vào Team!` : res.msg);
        refreshTelemetry();
        refreshEnemyDetailOnly();
      });
    }
  }

  function bindBattleEvents() {
    bindEnemyDetailEvents();

    document.querySelectorAll('[data-battle-mode]').forEach(btn => {
      btn.addEventListener('click', () => {
        S.data.battleMode = btn.dataset.battleMode;
        if (S.data.battleMode === 'wild' && !S.data.customEnemy) {
          S.data.customEnemy = DB.findLocal('Excadrill');
        }
        S.save();
        render();
      });
    });

    const btnPlan = document.getElementById('btnToggleBattlePlan');
    if (btnPlan) btnPlan.addEventListener('click', () => {
      S.data.showBattlePlan = !S.data.showBattlePlan;
      S.save();
      render();
    });

    document.querySelectorAll('[data-boss-mode]').forEach(btn => {
      btn.addEventListener('click', () => {
        S.data.bossMode = btn.dataset.bossMode;
        S.save();
        toast(S.data.bossMode === 'challenge' ? 'Đã chuyển sang Challenge Mode (+1 Pokémon & +4/+5 Lv)!' : 'Đã chuyển về Normal Mode.');
        render();
      });
    });

    document.querySelectorAll('[data-player-starter]').forEach(btn => {
      btn.addEventListener('click', () => {
        S.data.playerStarter = btn.dataset.playerStarter;
        S.data.selectedBossSlot = 0;
        S.save();
        toast(`Đã đổi đội hình Rival Hugh theo Starter ${btn.textContent}!`);
        render();
      });
    });

    document.querySelectorAll('[data-boss-group]').forEach(btn => {
      btn.addEventListener('click', () => {
        S.data.bossGroupFilter = btn.dataset.bossGroup;
        const first = window.W2_BOSSES.find(b => S.data.bossGroupFilter === 'all' || b.group === S.data.bossGroupFilter);
        if (first && !window.W2_BOSSES.some(b => b.id === S.data.selectedBossId && (S.data.bossGroupFilter === 'all' || b.group === S.data.bossGroupFilter))) {
          S.data.selectedBossId = first.id;
          S.data.selectedBossSlot = 0;
        }
        S.save();
        render();
      });
    });

    document.querySelectorAll('[data-boss-id]').forEach(btn => {
      btn.addEventListener('click', () => {
        S.data.selectedBossId = btn.dataset.bossId;
        S.data.selectedBossSlot = 0;
        S.save();
        render();
      });
    });

    // Partial update when clicking Boss Pokémon slot (zero roster flicker!)
    const selectBossSlot = (idx) => {
      S.data.selectedBossSlot = idx;
      S.save();
      document.querySelectorAll('#bossRosterList [data-boss-slot]').forEach(el => {
        const isSel = Number(el.dataset.bossSlot) === idx;
        el.classList.toggle('selected', isSel);
        el.setAttribute('aria-pressed', String(isSel));
      });
      refreshEnemyDetailOnly();
    };

    document.querySelectorAll('[data-boss-slot]').forEach(btn => {
      btn.addEventListener('click', () => selectBossSlot(Number(btn.dataset.bossSlot)));
    });

    document.querySelectorAll('[data-plan-slot]').forEach(el => {
      el.addEventListener('click', () => {
        selectBossSlot(Number(el.dataset.planSlot));
        const detail = document.getElementById('enemyDetailSlot');
        if (detail) detail.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
    });

    const wildInput = document.getElementById('wildSearchInput');
    const wildList = document.getElementById('wildAutocomplete');
    attachAutocomplete(
      wildInput,
      wildList,
      (name) => {
        const p = DB.findLocal(name);
        if (p) {
          S.data.customEnemy = p;
          wildSearchQuery = p.name;
          wildAbilityOverride = (p.abilities && p.abilities[0]) || '';
          S.save();
          if (wildInput) wildInput.value = p.name;
          refreshEnemyDetailOnly();
        }
      },
      (q) => doWildApiLookup(q),
      'Tìm trực tuyến'
    );

    const btnWildApi = document.getElementById('btnWildApiFetch');
    if (btnWildApi) {
      btnWildApi.addEventListener('click', () => doWildApiLookup(document.getElementById('wildSearchInput')?.value || ''));
    }

    document.querySelectorAll('[data-quick-wild]').forEach(btn => {
      btn.addEventListener('click', () => {
        const p = DB.findLocal(btn.dataset.quickWild);
        if (p) {
          S.data.customEnemy = p;
          wildSearchQuery = p.name;
          wildAbilityOverride = (p.abilities && p.abilities[0]) || '';
          S.save();
          if (wildInput) wildInput.value = p.name;
          refreshEnemyDetailOnly();
        }
      });
    });
  }

  async function doWildApiLookup(query) {
    if (!query.trim()) return;
    toast(`Đang tìm "${query.trim()}"...`);
    const result = await DB.fetchFromPokeAPI(query);
    if (!result) { toast(`Không tìm thấy Pokémon "${query.trim()}". Hãy gõ đúng tên tiếng Anh!`); return; }
    if (result.error) { toast(result.error); return; }
    S.data.customEnemy = result;
    wildSearchQuery = result.name;
    wildAbilityOverride = (result.abilities && result.abilities[0]) || '';
    S.save();
    refreshEnemyDetailOnly();
  }

  // ==========================================================================
  // TAB 2: TEAM BUILDER, SMART GAP ADVISOR, PC BOX & NUZLOCKE FAINTED
  // ==========================================================================
  function buildGapAdvisorHtml(holes, uncoveredOff) {
    const curStage = Number(S.data.currentStage);
    const teamNames = new Set(S.data.team.map(m => m.name.toLowerCase()));
    const items = [];

    // 1. Defensive Hole Suggestions (find PC Box or Route catches that resist the hole!)
    for (const hType of holes.slice(0, 3)) {
      const suggestions = [];
      // Check PC Box first (supports both curated local & PokéAPI-hydrated PC Box mons)
      for (const bm of (S.data.pcBox || [])) {
        if (bm.isEgg) continue;
        const dex = resolvePcMonDex(bm);
        if (!dex || teamNames.has(dex.name.toLowerCase())) continue;
        const { mult } = TC.getEffectiveness(hType, dex.types, bm.abilityName);
        if (mult < 1) {
          suggestions.push(`<strong>[Box ${bm.box}] ${esc(dex.name)}</strong> (${mult === 0 ? 'miễn nhiễm' : 'kháng ½x'})`);
          if (suggestions.length >= 2) break;
        }
      }
      // Check available encounters up to currentStage
      const routePicks = window.W2_ENCOUNTERS.filter(e => {
        if (e.stage > curStage || teamNames.has(e.name.toLowerCase())) return false;
        const dex = DB.findLocal(e.name);
        const ab = dex && dex.abilities ? dex.abilities[0] : '';
        return TC.getEffectiveness(hType, e.types, ab).mult < 1;
      }).slice(0, 2);

      for (const rp of routePicks) {
        suggestions.push(`Bắt <strong>${esc(rp.name)}</strong> tại <em>${esc(rp.area)}</em>`);
      }

      if (suggestions.length) {
        items.push(`
          <div class="advisor-item hole">
            <div><strong>Lấp lỗ hổng phòng thủ hệ ${typePill(hType)}:</strong></div>
            <div class="small muted">${suggestions.join(' &nbsp;•&nbsp; ')}</div>
          </div>
        `);
      }
    }

    // 2. Missing Offensive Coverage -> Recommend TMs, Shard Move Tutors, or Route catches!
    const priorityTargets = ['dragon', 'ground', 'water', 'steel', 'flying', 'dark', 'ghost', 'ice', 'electric', 'grass', 'fire', 'fighting'];
    const sortedMissing = [...uncoveredOff].sort((a, b) => {
      const ia = priorityTargets.indexOf(a); const ib = priorityTargets.indexOf(b);
      return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
    });

    for (const defType of sortedMissing.slice(0, 3)) {
      const goodAtkTypes = window.W2_TYPES.filter(atk => TC.getSingleMult(atk, defType) >= 2);
      const tips = [];

      // Find unlocked Shard Tutors
      for (const tut of window.W2_MOVE_TUTORS) {
        if (tut.stage > curStage) continue;
        for (const h of tut.highlights) {
          const hTypes = h.altTypes && h.altTypes.length ? h.altTypes : [h.moveType];
          if (hTypes.some(t => goodAtkTypes.includes(t))) {
            tips.push(`Học <strong>${esc(h.move)}</strong> (${h.cost} ${esc(tut.shard.split(' ')[0])} Shard ở <em>${esc(tut.city)}</em>)`);
            break;
          }
        }
        if (tips.length >= 2) break;
      }

      // Find unlocked TMs
      for (const tm of window.W2_TMS_GUIDE) {
        if (tm.stage > curStage || tm.cat === 'Hỗ trợ') continue;
        if (goodAtkTypes.includes(tm.type)) {
          tips.push(`Dùng <strong>${esc(tm.code)} ${esc(tm.move)}</strong> (${esc(tm.where.split('.')[0])})`);
          break;
        }
      }

      // Find available catch
      const catchPick = window.W2_ENCOUNTERS.find(e =>
        e.stage <= curStage && !teamNames.has(e.name.toLowerCase()) && e.types.some(t => goodAtkTypes.includes(t))
      );
      if (catchPick) {
        tips.push(`Hoặc bắt <strong>${esc(catchPick.name)}</strong> (${esc(catchPick.area)})`);
      }

      if (tips.length) {
        items.push(`
          <div class="advisor-item">
            <div><strong>Chưa có chiêu đánh 2x lên hệ ${typePill(defType)}</strong> (cần đòn ${goodAtkTypes.map(t => window.W2_TYPE_META[t].vi).join('/')}):</div>
            <div class="small muted">${tips.join(' &nbsp;•&nbsp; ')}</div>
          </div>
        `);
      }
    }

    if (!items.length) return '';
    return `
      <div class="panel" style="margin-bottom:16px">
        <div class="panel-header" style="margin-bottom:6px">
          <h3 class="panel-title">${I.svg('lightbulb', 16)} Cố Vấn Lấp Lỗ Hổng Đội Hình (Theo Stage ${curStage})</h3>
          <span class="small muted">Tự nối Team ↔ PC Box ↔ Khu vực ↔ TM &amp; Shard Tutor</span>
        </div>
        <div class="advisor-list">${items.join('')}</div>
      </div>
    `;
  }

  function renderTeamAnalyticsHtml() {
    const { activeTeam, defMatrix, holes, uncoveredOff } = computeTeamAnalytics();
    if (activeTeam.length === 0) return '';

    return `
      ${buildGapAdvisorHtml(holes, uncoveredOff)}

      <div class="panel" style="margin-bottom:16px">
        <div class="panel-header">
          <h3 class="panel-title">${I.svg('shield', 16)} Ma Trận Phòng Thủ Cả Đội (17 Hệ Gen 5)</h3>
          <span class="small muted">Đỏ = Lỗ hổng (≥2 con yếu, 0 con kháng)</span>
        </div>
        ${holes.length ? `
          <div class="ability-note-box" style="margin-top:0">
            ${I.svg('alertTriangle', 14)} <strong>Cảnh báo lỗ hổng phòng thủ:</strong> Team bạn dễ bị áp đảo bởi hệ:
            ${holes.map(t => typePill(t)).join(' ')}
          </div>
        ` : `<div class="strategy-box" style="margin-top:0">${I.svg('shieldCheck', 14)} Tuyệt vời! Team hiện chưa có lỗ hổng phòng thủ nghiêm trọng nào.</div>`}

        <div class="matrix-grid">
          ${window.W2_TYPES.map(t => {
            const info = defMatrix[t];
            const safeTotal = info.resist + info.immune;
            const isHole = info.weak >= 2 && safeTotal === 0;
            const isSafe = safeTotal >= 2 && info.weak === 0;
            return `
              <div class="matrix-cell ${isHole ? 'hole' : (isSafe ? 'safe' : '')}">
                <div>${typePill(t)}</div>
                <div class="matrix-counts mono">
                  <span style="color:${info.weak > 0 ? 'var(--danger-ink)' : 'var(--ink-muted)'}">Yếu:${info.weak}</span>
                  <span style="color:${safeTotal > 0 ? 'var(--good-ink)' : 'var(--ink-muted)'}">Kháng:${safeTotal}</span>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>

      <div class="panel" style="margin-bottom:16px">
        <div class="panel-header">
          <h3 class="panel-title">${I.svg('swords', 16)} Độ Phủ Tấn Công (Đánh 2x+ được bao nhiêu hệ?)</h3>
          <span class="meta-chip mono">Phủ ${17 - uncoveredOff.length}/17 hệ</span>
        </div>
        ${uncoveredOff.length ? `
          <div class="small muted" style="margin-bottom:8px">Các hệ bạn <strong>chưa có chiêu đánh 2x</strong>:</div>
          <div class="pill-row">${uncoveredOff.map(t => typePill(t, '', 'type-pill-lg')).join('')}</div>
        ` : `<div class="strategy-box" style="margin-bottom:0">${I.svg('checkCircle', 14)} Xuất sắc! Đội hình đã có đòn khắc hệ (2x+) lên toàn bộ 17 hệ Gen 5.</div>`}
      </div>
    `;
  }

  function renderPcBoxSectionHtml() {
    if (!S.data.pcBox || S.data.pcBox.length === 0) return '';
    return `
      <div class="panel">
        <div class="panel-header">
          <h3 class="panel-title">${I.svg('box', 16)} PC Box Dự Bị Từ File .sav <span class="mono muted">(${S.data.pcBox.length} con)</span></h3>
          <span class="small muted">Đưa nhanh Pokémon từ PC Box vào đội hình để test matchup</span>
        </div>
        <div class="pcbox-grid">
          ${S.data.pcBox.map((bm, idx) => {
            const dex = resolvePcMonDex(bm);
            const name = bm.isEgg ? 'Trứng Pokémon' : (dex ? dex.name : (bm.nickname || `#${bm.id}`));
            const types = dex ? dex.types : [];
            return `
              <div class="pcbox-card">
                ${spriteHtml(bm.id, name, 'sm', bm.isEgg)}
                <div style="flex:1;min-width:0">
                  <div style="display:flex;justify-content:space-between;gap:6px;align-items:center">
                    <div style="display:flex;align-items:center;gap:6px;min-width:0;flex-wrap:wrap">
                      <strong>${esc(name)}</strong>
                      ${!bm.isEgg && bm.level ? `<span class="lvl-badge">Lv.${bm.level}</span>` : ''}
                    </div>
                    <span class="meta-chip mono">Box ${bm.box}</span>
                  </div>
                  <div class="pill-row" style="margin:4px 0">
                    ${types.length ? types.map(t => typePill(t)).join('') : (!bm.isEgg ? `<span class="meta-chip">#${bm.id}</span>` : '')}
                    ${bm.abilityName ? `<span class="small muted">${esc(bm.abilityName)}</span>` : ''}
                  </div>
                  <div class="small muted">
                    ${bm.nature ? `${esc(bm.nature)}` : ''}
                    ${bm.heldItemName ? ` • <strong>Item: ${esc(bm.heldItemName)}</strong>` : ''}
                  </div>
                  ${bm.ivs ? `<div class="small muted mono">IV: ${bm.ivs.join('/')}</div>` : ''}
                  ${!bm.isEgg ? `<button class="btn btn-sm" style="margin-top:6px" data-pcbox-add="${idx}">${I.svg(dex ? 'plus' : 'globe', 12)} ${dex ? 'Đưa vào Team' : 'Tra & Đưa vào Team'}</button>` : ''}
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  function renderTeamTab() {
    const cap = S.getCurrentStageCap();

    return `
      <div class="panel" style="margin-bottom:16px">
        <div class="panel-header">
          <h2 class="panel-title">${I.svg('users', 16)} Đội Hình Pokémon White 2 <span class="mono muted">(${S.data.team.length}/6)</span></h2>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button class="btn btn-sm nuz-toggle-btn ${S.data.nuzlockeMode ? 'active' : ''}" id="btnTeamNuzlocke" aria-pressed="${!!S.data.nuzlockeMode}">
              ${I.svg('skull', 13)} Nuzlocke: ${S.data.nuzlockeMode ? 'BẬT' : 'Tắt'}
            </button>
            <button class="btn btn-sm" id="btnTeamSample">${I.svg('zap', 13)} Nạp team mẫu</button>
            ${S.data.team.length ? `<button class="btn btn-danger btn-sm" id="btnTeamClear">${I.svg('trash', 13)} Xóa hết</button>` : ''}
          </div>
        </div>

        <div class="team-toolbar">
          <div class="search-wrap" style="flex:1;min-width:240px">
            <label for="teamAddInput" class="small muted" style="display:block;margin-bottom:4px;font-weight:600">Thêm Pokémon (hỗ trợ phím ↑ / ↓ / Enter hoặc kéo thả file .sav)</label>
            <div style="display:flex;gap:8px">
              <input id="teamAddInput" class="input" placeholder="Gõ tên tiếng Anh (VD: Dewott, Growlithe, Riolu, Sigilyph)..." value="${esc(teamAddQuery)}" autocomplete="off" />
              <button id="btnTeamApiAdd" class="btn btn-primary" style="white-space:nowrap">${I.svg('plus', 14)} Thêm</button>
            </div>
            <div id="teamAddDropdown" class="autocomplete-list" role="listbox" style="display:none"></div>
          </div>
          <span class="meta-chip mono" style="align-self:flex-end;min-height:38px">${I.svg('zap', 13)} Level Cap: Lv.${cap}</span>
        </div>

        ${S.data.team.length === 0 ? `
          <div class="empty-state">
            Chưa có Pokémon nào trong team. Bấm <strong>Đọc .sav</strong> ở góc trên (hoặc kéo thả file save DSi vào đây) để nạp thẳng đội hình thật của bạn!
          </div>
        ` : `
          <div class="team-grid" id="teamGridSlot">
            ${S.data.team.map(m => {
              const dex = DB.findLocal(m.name) || {};
              const abs = dex.abilities && dex.abilities.length ? [...new Set([...dex.abilities, m.ability].filter(Boolean))] : [m.ability || '—'];
              const overCap = !m.isEgg && Number(m.level) > cap;
              const isFriendEvo = !m.isEgg && FRIENDSHIP_EVO_IDS.has(m.id);
              const friendPct = typeof m.friendship === 'number' ? Math.min(100, Math.round(m.friendship / 255 * 100)) : null;

              const hasRealMoves = Array.isArray(m.moves) && m.moves.length > 0;
              const realMoveAtkTypes = new Set(
                (m.moves || []).filter(mv => mv && mv.category !== 'stat' && mv.type).map(mv => mv.type)
              );
              const actualAtkTypes = new Set(TC.getActualAttackTypes(m).types);
              const missingStabTypes = hasRealMoves
                ? (m.types || []).filter(t => !actualAtkTypes.has(t))
                : [];

              const movesDisp = hasRealMoves
                ? m.moves.map(mv => `${mv.name}${mv.pp !== undefined ? ` (${mv.pp})` : ''}`).join(' • ')
                : (m.moveNames && m.moveNames.length ? m.moveNames.join(' • ') : '');

              const baseStats = (dex && dex.stats) || m.baseStats || null;
              const rs = m.realStats || (baseStats ? SC.calcStats(baseStats, m.level, m.ivs || undefined, m.evs || undefined, m.nature || '', m.id) : null);
              const statNames = ['HP','Atk','Def','SpA','SpD','Spe'];

              const hpInfo = m.hiddenPower || (m.ivs && SC.calcHiddenPower ? SC.calcHiddenPower(m.ivs) : null);
              const hpBadgeHtml = hpInfo && window.W2_TYPE_META[hpInfo.type]
                ? `<div><strong>Hidden Power:</strong> ${typePill(hpInfo.type, `${hpInfo.power} BP`)}</div>`
                : '';

              const telemetryHtml = (!m.isEgg && (m.nature || m.ivs || m.evs || m.heldItemName || friendPct !== null || movesDisp || rs)) ? `
                <div class="sav-telemetry">
                  <div style="display:flex;flex-wrap:wrap;gap:6px;justify-content:space-between">
                    ${m.nature ? `<span><strong>Nature:</strong> ${esc(m.nature)}</span>` : ''}
                    ${m.heldItemName ? `<span>${I.svg('briefcase', 12)} <strong>${esc(m.heldItemName)}</strong></span>` : ''}
                  </div>
                  ${rs ? `
                    <div class="real-stats-row mono" data-stats-uid="${m.uid}" title="${m.realStats ? 'Chỉ số thực từ file .sav' : 'Chỉ số ước tính theo Level'}">
                      ${rs.map((v, i) => `<span>${statNames[i]} <strong>${v}</strong></span>`).join('')}
                    </div>
                  ` : ''}
                  ${m.ivs ? `<div><strong>IVs:</strong> <span class="mono">${m.ivs.join('/')}</span>${m.evs ? ` &nbsp;•&nbsp; <strong>EVs:</strong> <span class="mono">${m.evs.join('/')}</span>` : ''}</div>` : ''}
                  ${hpBadgeHtml}
                  ${movesDisp ? `<div><strong>Chiêu (PP):</strong> ${esc(movesDisp)}</div>` : ''}
                  <div data-stab-warn-uid="${m.uid}">${missingStabTypes.length ? `<div style="color:var(--warn-ink)">${I.svg('alertTriangle', 12)} <strong>Chưa có đòn đánh STAB từ .sav:</strong> ${missingStabTypes.map(t => typePill(t)).join(' ')}</div>` : ''}</div>
                  ${friendPct !== null ? `
                    <div>
                      <div style="display:flex;justify-content:space-between;margin-bottom:3px">
                        <span>${I.svg('heart', 12)} <strong>Friendship:</strong> <span class="mono">${m.friendship}/255</span></span>
                        ${isFriendEvo ? `<span style="color:${m.friendship >= 220 ? 'var(--good-ink)' : 'var(--warn-ink)'};font-weight:700">${m.friendship >= 220 ? 'Đủ mốc tiến hóa!' : `Còn ${220 - m.friendship} điểm lên tiến hóa`}</span>` : ''}
                      </div>
                      <div class="friend-bar-track"><div class="friend-bar-fill" style="width:${friendPct}%"></div></div>
                    </div>
                  ` : ''}
                </div>
              ` : '';

              return `
                <div class="team-card ${m.fainted ? 'fainted' : ''} ${m.isEgg ? 'is-egg' : ''}" data-uid="${m.uid}">
                  <div class="team-card-head">
                    ${spriteHtml(m.id, m.name, '', m.isEgg)}
                    <div style="flex:1;min-width:0">
                      <div style="display:flex;align-items:center;justify-content:space-between;gap:6px">
                        <strong style="font-family:var(--font-heading);font-size:15.5px">${esc(m.isEgg ? `Trứng (${m.name})` : m.name)}</strong>
                        <div style="display:flex;gap:5px">
                          ${S.data.nuzlockeMode && !m.isEgg ? `
                            <button class="btn btn-sm ${m.fainted ? 'btn-danger' : ''}" data-faint-uid="${m.uid}" aria-pressed="${!!m.fainted}" title="Đánh dấu hy sinh (Nuzlocke)">
                              ${I.svg('skull', 12)} ${m.fainted ? 'RIP' : 'Ngất'}
                            </button>
                          ` : ''}
                          <button class="btn btn-danger btn-sm" data-remove-uid="${m.uid}" aria-label="Xóa ${esc(m.name)} khỏi team">${I.svg('x', 13)}</button>
                        </div>
                      </div>
                      <div class="pill-row" style="margin-top:5px">
                        ${m.isEgg ? `<span class="meta-chip" style="color:var(--gold)">${I.svg('egg', 12)} Trứng — bỏ qua khi soi trận</span>` : m.types.map(t => typePill(t)).join('')}
                        <span class="cap-badge-slot" data-cap-uid="${m.uid}">
                          ${overCap ? `<span class="meta-chip" style="color:var(--danger-ink);border-color:var(--danger-border)">${I.svg('alertTriangle', 12)} Vượt Cap ${cap}</span>` : ''}
                        </span>
                      </div>
                    </div>
                  </div>

                  ${!m.isEgg ? `
                    <div class="team-inputs-row">
                      <div>
                        <label for="lvl_${m.uid}" class="small muted">Cấp (Lv)</label>
                        <input id="lvl_${m.uid}" type="number" min="1" max="100" class="input mono" style="padding:5px 8px;min-height:34px" value="${m.level || 20}" data-level-uid="${m.uid}" />
                      </div>
                      <div>
                        <label for="ab_${m.uid}" class="small muted">Ability</label>
                        <select id="ab_${m.uid}" class="select" style="padding:5px 8px;min-height:34px" data-ability-uid="${m.uid}">
                          ${abs.map(ab => `<option value="${esc(ab)}" ${m.ability === ab ? 'selected' : ''}>${esc(ab)}</option>`).join('')}
                        </select>
                      </div>
                    </div>

                    ${telemetryHtml}

                    <div>
                      <div class="small muted" style="margin-bottom:5px;font-weight:600">${hasRealMoves ? 'Hệ chiêu phủ thêm (đã lấy chiêu thật từ .sav — bấm để giả lập thêm):' : 'Hệ chiêu phủ thêm ngoài STAB (bấm chọn):'}</div>
                      <div class="coverage-picker">
                        ${window.W2_TYPES.map(t => {
                          const isStab = m.types.includes(t);
                          const isPicked = (m.moveTypes || []).includes(t);
                          if (isStab && (!hasRealMoves || realMoveAtkTypes.has(t))) return '';
                          const meta = window.W2_TYPE_META[t];
                          return `<button type="button" class="type-pill type-pill-btn ${isPicked ? 'selected' : ''}"
                            aria-pressed="${isPicked}"
                            style="background:${meta.bg};color:${meta.text}"
                            data-toggle-move-uid="${m.uid}" data-move-type="${t}">${esc(meta.vi)}</button>`;
                        }).join('')}
                      </div>
                    </div>

                    <div class="evo-tip-box">
                      ${dex.evo ? `<div><strong>${I.svg('dna', 13)} Tiến hóa:</strong> ${esc(dex.evo)}</div>` : ''}
                      ${dex.build ? `<div style="margin-top:4px"><strong>${I.svg('lightbulb', 13)} Build W2:</strong> ${esc(dex.build)}</div>` : ''}
                    </div>
                  ` : ''}
                </div>
              `;
            }).join('')}
          </div>
        `}
      </div>

      <div id="teamAnalyticsSlot">${renderTeamAnalyticsHtml()}</div>
      ${renderPcBoxSectionHtml()}
    `;
  }

  function refreshTeamAnalyticsPartial() {
    refreshTelemetry();
    const slot = document.getElementById('teamAnalyticsSlot');
    if (slot) slot.innerHTML = renderTeamAnalyticsHtml();
  }

  function bindTeamEvents() {
    const btnNuz = document.getElementById('btnTeamNuzlocke');
    if (btnNuz) btnNuz.addEventListener('click', () => {
      S.data.nuzlockeMode = !S.data.nuzlockeMode;
      S.save();
      toast(S.data.nuzlockeMode ? 'Đã BẬT chế độ Nuzlocke (1 lần bắt/khu vực + đánh dấu Ngất)!' : 'Đã tắt chế độ Nuzlocke.');
      render();
    });

    const btnSample = document.getElementById('btnTeamSample');
    if (btnSample) btnSample.addEventListener('click', () => {
      S.loadSampleTeam();
      toast('Đã nạp team mẫu White 2!');
      render();
    });

    // 2-Step Inline Confirm (replaces window.confirm!)
    const btnClear = document.getElementById('btnTeamClear');
    if (btnClear) {
      btnClear.addEventListener('click', () => {
        if (btnClear.dataset.armed === '1') {
          clearTimeout(clearArmedTimer);
          S.data.team = [];
          S.data.trainerMeta = null;
          S.data.pcBox = [];
          S.save();
          toast('Đã xóa toàn bộ đội hình hiện tại.');
          render();
        } else {
          btnClear.dataset.armed = '1';
          btnClear.classList.add('btn-confirm-arm');
          btnClear.innerHTML = `${I.svg('alertTriangle', 13)} Bấm lại để xác nhận xóa?`;
          clearTimeout(clearArmedTimer);
          clearArmedTimer = setTimeout(() => {
            btnClear.dataset.armed = '0';
            btnClear.classList.remove('btn-confirm-arm');
            btnClear.innerHTML = `${I.svg('trash', 13)} Xóa hết`;
          }, 4000);
        }
      });
    }

    const input = document.getElementById('teamAddInput');
    const dd = document.getElementById('teamAddDropdown');
    attachAutocomplete(
      input,
      dd,
      (name) => {
        const p = DB.findLocal(name);
        if (p) {
          const res = S.addToTeam(p);
          teamAddQuery = '';
          toast(res.ok ? `Đã thêm ${p.name} vào Team!` : res.msg);
          render();
        }
      },
      (q) => doTeamApiAdd(q),
      'Tìm & thêm'
    );

    const btnAdd = document.getElementById('btnTeamApiAdd');
    if (btnAdd) btnAdd.addEventListener('click', () => doTeamApiAdd(document.getElementById('teamAddInput')?.value || ''));

    document.querySelectorAll('[data-remove-uid]').forEach(btn => {
      btn.addEventListener('click', () => {
        S.removeTeamMember(btn.dataset.removeUid);
        render();
      });
    });

    // Partial update for Fainted (Nuzlocke) — zero sprite flicker!
    document.querySelectorAll('[data-faint-uid]').forEach(btn => {
      btn.addEventListener('click', () => {
        const uid = btn.dataset.faintUid;
        S.toggleFainted(uid);
        const m = S.data.team.find(x => x.uid === uid);
        const card = btn.closest('.team-card');
        if (card && m) {
          card.classList.toggle('fainted', !!m.fainted);
          btn.classList.toggle('btn-danger', !!m.fainted);
          btn.setAttribute('aria-pressed', String(!!m.fainted));
          btn.innerHTML = `${I.svg('skull', 12)} ${m.fainted ? 'RIP' : 'Ngất'}`;
        }
        refreshTeamAnalyticsPartial();
      });
    });

    // Partial update for Level — zero sprite flicker, preserves scroll & updates 6 stats live!
    const statNames = ['HP', 'Atk', 'Def', 'SpA', 'SpD', 'Spe'];
    const applyLevelPartial = (inp, clampInput) => {
      const uid = inp.dataset.levelUid;
      const raw = Number(inp.value);
      if (!clampInput && (inp.value.trim() === '' || Number.isNaN(raw) || raw < 1 || raw > 100)) return;
      const lv = Math.max(1, Math.min(100, Math.round(raw) || 1));
      if (clampInput) inp.value = lv;
      S.updateTeamMember(uid, { level: lv, realStats: null });
      const m = S.data.team.find(x => x.uid === uid);
      const cap = S.getCurrentStageCap();
      const capSlot = document.querySelector(`[data-cap-uid="${uid}"]`);
      if (capSlot) {
        capSlot.innerHTML = lv > cap
          ? `<span class="meta-chip" style="color:var(--danger-ink);border-color:var(--danger-border)">${I.svg('alertTriangle', 12)} Vượt Cap ${cap}</span>`
          : '';
      }
      const statsSlot = document.querySelector(`[data-stats-uid="${uid}"]`);
      if (statsSlot && m) {
        const dex = DB.findLocal(m.name) || DB.findLocal(String(m.id)) || {};
        const baseStats = dex.stats || m.baseStats || null;
        if (baseStats) {
          const newStats = SC.calcStats(baseStats, lv, m.ivs || undefined, m.evs || undefined, m.nature || '', m.id);
          if (newStats) {
            statsSlot.title = 'Chỉ số ước tính theo Level';
            statsSlot.innerHTML = newStats.map((v, i) => `<span>${statNames[i]} <strong>${v}</strong></span>`).join('');
          }
        }
      }
      refreshTeamAnalyticsPartial();
    };
    document.querySelectorAll('[data-level-uid]').forEach(inp => {
      inp.addEventListener('input', () => applyLevelPartial(inp, false));
      inp.addEventListener('change', () => applyLevelPartial(inp, true));
    });

    // Partial update for Ability — zero sprite flicker!
    document.querySelectorAll('[data-ability-uid]').forEach(sel => {
      sel.addEventListener('change', () => {
        S.updateTeamMember(sel.dataset.abilityUid, { ability: sel.value });
        refreshTeamAnalyticsPartial();
      });
    });

    // Partial update for Coverage Move pills — zero sprite flicker!
    document.querySelectorAll('[data-toggle-move-uid]').forEach(btn => {
      btn.addEventListener('click', () => {
        const uid = btn.dataset.toggleMoveUid;
        const mt = btn.dataset.moveType;
        const m = S.data.team.find(x => x.uid === uid);
        if (!m) return;
        const cur = new Set(m.moveTypes || []);
        const added = !cur.has(mt);
        if (added) cur.add(mt);
        else cur.delete(mt);
        S.updateTeamMember(uid, { moveTypes: [...cur] });
        btn.classList.toggle('selected', added);
        btn.setAttribute('aria-pressed', String(added));
        const updatedMon = S.data.team.find(x => x.uid === uid);
        const stabWarnSlot = document.querySelector(`[data-stab-warn-uid="${uid}"]`);
        if (stabWarnSlot && updatedMon && Array.isArray(updatedMon.moves) && updatedMon.moves.length > 0) {
          const atkSet = new Set(TC.getActualAttackTypes(updatedMon).types);
          const missing = (updatedMon.types || []).filter(t => !atkSet.has(t));
          stabWarnSlot.innerHTML = missing.length
            ? `<div style="color:var(--warn-ink)">${I.svg('alertTriangle', 12)} <strong>Chưa có đòn đánh STAB từ .sav:</strong> ${missing.map(t => typePill(t)).join(' ')}</div>`
            : '';
        }
        refreshTeamAnalyticsPartial();
      });
    });

    // Add from PC Box (supports PokéAPI fetch on demand if not in local list)
    document.querySelectorAll('[data-pcbox-add]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const idx = Number(btn.dataset.pcboxAdd);
        const bm = S.data.pcBox[idx];
        if (!bm) return;
        let dex = resolvePcMonDex(bm);
        if (!dex) {
          toast(`Đang tra dữ liệu #${bm.id} từ PokéAPI...`);
          dex = await DB.fetchFromPokeAPI(String(bm.id));
          if (dex && !dex.error) {
            bm.dex = { id: dex.id, name: dex.name, types: dex.types, stats: dex.stats, abilities: dex.abilities };
            if (!bm.realStats && dex.stats) {
              bm.realStats = SC.calcStats(dex.stats, bm.level, bm.ivs, bm.evs, bm.nature, bm.id);
            }
            S.save();
          }
        }
        if (!dex || dex.error) {
          toast(`Không tra được dữ liệu cho #${bm.id} (cần có mạng để tải từ PokéAPI).`);
          return;
        }
        const nonStab = (bm.moveTypes || []).filter(t => !dex.types.includes(t));
        const res = S.addToTeam(dex, {
          level: bm.level,
          ability: bm.abilityName || (dex.abilities && dex.abilities[0]) || '',
          heldItemName: bm.heldItemName || '',
          moveTypes: nonStab,
          moveNames: bm.moveNames || [],
          moves: bm.moves || [],
          nature: bm.nature || '',
          friendship: bm.friendship,
          ivs: bm.ivs,
          evs: bm.evs,
          hiddenPower: bm.hiddenPower || null,
          realStats: bm.realStats
        });
        toast(res.ok ? `Đã đưa ${dex.name} (Box ${bm.box}) vào Team!` : res.msg);
        if (res.ok) render();
      });
    });
  }

  async function doTeamApiAdd(query) {
    if (!query.trim()) return;
    const p = await DB.fetchFromPokeAPI(query);
    if (!p) { toast(`Không tìm thấy "${query.trim()}"!`); return; }
    if (p.error) { toast(p.error); return; }
    const res = S.addToTeam(p);
    teamAddQuery = '';
    toast(res.ok ? `Đã thêm ${p.name} vào Team!` : res.msg);
    render();
  }

  // ==========================================================================
  // TAB 3: WHITE 2 ROUTE & TYPE FINDER (PARTIAL SEARCH + NUZLOCKE LOCK)
  // ==========================================================================
  function renderRoutesGridHtml() {
    const curStage = Number(S.data.currentStage);
    const scope = S.data.routeFilterScope || 'upto';
    const fType = S.data.routeFilterType || 'all';
    const q = (S.data.routeSearch || '').trim().toLowerCase();
    const caughtZones = S.data.nuzlockeMode ? S.getCaughtZones() : {};

    const filtered = window.W2_ENCOUNTERS.filter(e => {
      if (scope === 'upto' && e.stage > curStage) return false;
      if (scope === 'exact' && e.stage !== curStage) return false;
      if (fType !== 'all' && !e.types.includes(fType)) return false;
      if (q) {
        const hay = `${e.name} ${e.area} ${e.note}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (filtered.length === 0) {
      return `
        <div class="empty-state">
          Không có Pokémon phù hợp trong phạm vi hiện tại. Thử chuyển sang <strong>"Toàn bộ game"</strong> để xem khu vực nào sắp tới sẽ có nhé!
        </div>
      `;
    }

    return `
      <div class="encounters-grid">
        ${filtered.map(e => {
          const key = `${e.stage}-${e.area}-${e.pokemonId}`;
          const zone = window.W2WorldHelper ? window.W2WorldHelper.getZone(e) : e.area;
          const isCaught = !!S.data.caughtKeys[key];
          const zoneUsedKey = S.data.nuzlockeMode ? caughtZones[zone] : null;
          const isNuzLocked = Boolean(zoneUsedKey && zoneUsedKey !== key);
          const stInfo = window.W2_STAGES.find(s => s.stage === e.stage);
          return `
            <div class="encounter-card ${isCaught ? 'caught' : ''} ${isNuzLocked ? 'nuz-locked' : ''}">
              ${spriteHtml(e.pokemonId, e.name)}
              <div class="encounter-body">
                <div class="encounter-top">
                  <strong style="font-family:var(--font-heading);font-size:15px">${esc(e.name)}</strong>
                  <span class="lvl-badge">Lv.${esc(e.level)}</span>
                </div>
                <div class="area-tag">${I.svg('mapPin', 12)} ${esc(e.area)} <span class="muted">• ${esc(e.rate)}</span></div>
                <div class="pill-row" style="margin-bottom:6px">
                  ${e.types.map(t => typePill(t)).join('')}
                  <span class="meta-chip mono">${esc(stInfo ? stInfo.short : '')}</span>
                  ${S.data.nuzlockeMode ? `<span class="meta-chip">Khu: ${esc(zone)}</span>` : ''}
                  ${isNuzLocked ? `<span class="meta-chip" style="color:var(--danger-ink)">${I.svg('lock', 11)} Đã dùng lượt bắt khu này</span>` : ''}
                </div>
                <div class="small muted" style="margin-bottom:9px">${esc(e.note)}</div>
                <div style="display:flex;gap:6px;flex-wrap:wrap">
                  <button class="btn btn-sm ${isCaught ? 'btn-primary' : ''}" data-toggle-caught="${esc(key)}" data-area="${esc(e.area)}" aria-pressed="${isCaught}" ${isNuzLocked ? 'disabled title="Nuzlocke: Bỏ tích con đã bắt ở khu vực này trước nếu muốn đổi"' : ''}>
                    ${I.svg(isCaught ? 'checkCircle' : (isNuzLocked ? 'lock' : 'circle'), 13)} ${isCaught ? 'Đã bắt' : (isNuzLocked ? 'Khóa (Nuzlocke)' : 'Đánh dấu bắt')}
                  </button>
                  <button class="btn btn-sm" data-enc-add="${esc(e.name)}">${I.svg('plus', 13)} Vào Team</button>
                </div>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  function renderRoutesTab() {
    const curStage = Number(S.data.currentStage);
    const scope = S.data.routeFilterScope || 'upto';
    const fType = S.data.routeFilterType || 'all';
    const caughtCount = Object.keys(S.data.caughtKeys).length;
    const curStageShort = (window.W2_STAGES.find(s => s.stage === curStage) || {}).short || `Stage ${curStage}`;

    return `
      <div class="panel filter-bar">
        <div class="panel-header" style="margin-bottom:0">
          <h2 class="panel-title">${I.svg('compass', 16)} Tìm Pokémon Đáng Bắt (Chuẩn Bản White 2)</h2>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
            <button class="btn btn-sm nuz-toggle-btn ${S.data.nuzlockeMode ? 'active' : ''}" id="btnRouteNuzlocke" aria-pressed="${!!S.data.nuzlockeMode}">
              ${I.svg('skull', 13)} Nuzlocke (1 con/khu): ${S.data.nuzlockeMode ? 'BẬT' : 'Tắt'}
            </button>
            <span class="meta-chip mono" id="caughtCounterSlot">${I.svg('checkCircle', 13)} Đã đánh dấu: ${caughtCount}</span>
          </div>
        </div>

        <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center">
          <div class="mode-switch" role="group" aria-label="Phạm vi tuyến đường">
            <button class="mode-btn ${scope === 'upto' ? 'active' : ''}" data-scope="upto" aria-pressed="${scope === 'upto'}">Từ đầu → ${esc(curStageShort)}</button>
            <button class="mode-btn ${scope === 'exact' ? 'active' : ''}" data-scope="exact" aria-pressed="${scope === 'exact'}">Mới mở (${esc(curStageShort)})</button>
            <button class="mode-btn ${scope === 'all' ? 'active' : ''}" data-scope="all" aria-pressed="${scope === 'all'}">Toàn bộ game</button>
          </div>
          <div style="flex:1;min-width:200px;max-width:300px">
            <input id="routeSearchInput" class="input" aria-label="Lọc theo tên Pokémon hoặc khu vực" placeholder="Lọc theo tên / khu vực (không chớp trang)..." value="${esc(S.data.routeSearch)}" />
          </div>
        </div>

        <div>
          <div class="small muted" style="margin-bottom:6px;font-weight:600">Lọc nhanh theo Hệ (17 hệ Gen 5):</div>
          <div class="pill-row">
            <button class="btn btn-sm ${fType === 'all' ? 'btn-primary' : ''}" data-route-type="all" aria-pressed="${fType === 'all'}">Tất cả hệ</button>
            ${window.W2_TYPES.map(t => {
              const meta = window.W2_TYPE_META[t];
              return `<button class="type-pill type-pill-btn ${fType === t ? 'selected' : ''}"
                aria-pressed="${fType === t}"
                style="background:${meta.bg};color:${meta.text}" data-route-type="${t}">${esc(meta.vi)}</button>`;
            }).join('')}
          </div>
        </div>
      </div>

      <div id="routesGridSlot">${renderRoutesGridHtml()}</div>
    `;
  }

  function refreshRoutesGridOnly() {
    const slot = document.getElementById('routesGridSlot');
    if (slot) {
      slot.innerHTML = renderRoutesGridHtml();
      bindRoutesGridEvents();
    }
    const counter = document.getElementById('caughtCounterSlot');
    if (counter) {
      counter.innerHTML = `${I.svg('checkCircle', 13)} Đã đánh dấu: ${Object.keys(S.data.caughtKeys).length}`;
    }
  }

  function bindRoutesGridEvents() {
    document.querySelectorAll('#routesGridSlot [data-toggle-caught]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (btn.disabled) return;
        S.toggleCaught(btn.dataset.toggleCaught);
        refreshRoutesGridOnly();
      });
    });

    document.querySelectorAll('#routesGridSlot [data-enc-add]').forEach(btn => {
      btn.addEventListener('click', () => {
        const p = DB.findLocal(btn.dataset.encAdd);
        if (p) {
          const res = S.addToTeam(p);
          toast(res.ok ? `Đã thêm ${p.name} vào Team!` : res.msg);
          refreshTelemetry();
        }
      });
    });
  }

  function bindRoutesEvents() {
    bindRoutesGridEvents();

    const btnNuz = document.getElementById('btnRouteNuzlocke');
    if (btnNuz) btnNuz.addEventListener('click', () => {
      S.data.nuzlockeMode = !S.data.nuzlockeMode;
      S.save();
      toast(S.data.nuzlockeMode ? 'Đã BẬT Nuzlocke: Khóa 1 lần bắt cho mỗi khu vực!' : 'Đã tắt chế độ Nuzlocke.');
      render();
    });

    document.querySelectorAll('[data-scope]').forEach(btn => {
      btn.addEventListener('click', () => {
        S.data.routeFilterScope = btn.dataset.scope;
        S.save();
        document.querySelectorAll('[data-scope]').forEach(b => {
          const act = b.dataset.scope === S.data.routeFilterScope;
          b.classList.toggle('active', act);
          b.setAttribute('aria-pressed', String(act));
        });
        refreshRoutesGridOnly();
      });
    });

    document.querySelectorAll('[data-route-type]').forEach(btn => {
      btn.addEventListener('click', () => {
        S.data.routeFilterType = btn.dataset.routeType;
        S.save();
        document.querySelectorAll('[data-route-type]').forEach(b => {
          const isAll = b.dataset.routeType === 'all';
          const act = b.dataset.routeType === S.data.routeFilterType;
          if (isAll) b.classList.toggle('btn-primary', act);
          else b.classList.toggle('selected', act);
          b.setAttribute('aria-pressed', String(act));
        });
        refreshRoutesGridOnly();
      });
    });

    // Partial update on search input: focus & scroll NEVER jump!
    const inp = document.getElementById('routeSearchInput');
    if (inp) {
      inp.addEventListener('input', () => {
        S.data.routeSearch = inp.value;
        S.save();
        refreshRoutesGridOnly();
      });
    }
  }

  // ==========================================================================
  // TAB 4: GEN 5 TYPE CHART (CROSSHAIR!), ITEMS, TMs/HMs & SHARD MOVE TUTORS
  // ==========================================================================
  function renderGuidesTab() {
    const sub = S.data.activeGuideSubtab || 'typechart';
    const curStage = Number(S.data.currentStage);

    let body = '';
    if (sub === 'typechart') {
      const prof = TC.getDefenseProfile(guideCheckTypes, '');
      body = `
        <div class="panel" style="margin-bottom:16px">
          <div class="panel-header">
            <h3 class="panel-title">${I.svg('zap', 16)} Máy Tính Song Hệ Nhanh (Chuẩn Gen 5)</h3>
            <span class="small muted">Chọn 1 hoặc 2 hệ phòng thủ</span>
          </div>
          <div class="strategy-box">
            <strong>${I.svg('lightbulb', 14)} Quy tắc Gen 5 (White 2):</strong> Chưa có hệ <strong>Tiên (Fairy)</strong> (Spiritomb 0 điểm yếu, Azumarill thuần Nước, Togekiss Thường/Bay). Hệ <strong>Thép (Steel)</strong> vẫn kháng <strong>Ma (½x)</strong> và <strong>Bóng tối (½x)</strong>.
          </div>

          <div class="pill-row" style="margin-bottom:12px">
            ${window.W2_TYPES.map(t => {
              const meta = window.W2_TYPE_META[t];
              const isSel = guideCheckTypes.includes(t);
              return `<button class="type-pill type-pill-btn type-pill-lg ${isSel ? 'selected' : ''}"
                aria-pressed="${isSel}"
                style="background:${meta.bg};color:${meta.text}" data-dual-type="${t}">${esc(meta.vi)}</button>`;
            }).join('')}
          </div>

          <div style="margin-bottom:12px;display:flex;align-items:center;gap:8px;flex-wrap:wrap">
            <strong>Hệ đang kiểm tra:</strong> ${guideCheckTypes.map(t => typePill(t, '', 'type-pill-lg')).join(' + ')}
          </div>

          ${prof.x4.length ? `<div class="eff-group"><div class="eff-label x4">${I.svg('flame', 14)} Sợ 4x</div><div class="pill-row">${prof.x4.map(e => typePill(e.type, '4x')).join('')}</div></div>` : ''}
          ${prof.x2.length ? `<div class="eff-group"><div class="eff-label x2">${I.svg('zap', 14)} Sợ 2x</div><div class="pill-row">${prof.x2.map(e => typePill(e.type, '2x')).join('')}</div></div>` : ''}
          ${(prof.x05.length || prof.x025.length) ? `<div class="eff-group"><div class="eff-label res">${I.svg('shield', 14)} Kháng</div><div class="pill-row">${[...prof.x025.map(e => typePill(e.type, '¼x')), ...prof.x05.map(e => typePill(e.type, '½x'))].join('')}</div></div>` : ''}
          ${prof.x0.length ? `<div class="eff-group"><div class="eff-label x0">${I.svg('ban', 14)} Miễn nhiễm 0x</div><div class="pill-row">${prof.x0.map(e => typePill(e.type, '0x')).join('')}</div></div>` : ''}
        </div>

        <div class="panel">
          <div class="panel-header">
            <h3 class="panel-title">${I.svg('grid', 16)} Bảng Khắc Hệ 17×17 (Rê chuột hoặc chạm ô để dóng Hàng × Cột)</h3>
            <span class="small muted" id="crosshairReadout">Hàng = Hệ Đánh • Cột = Hệ Đỡ (Chạm ô để ghim)</span>
          </div>
          <div class="chart-scroll">
            <table class="type-table mono" id="gen5TypeTable">
              <thead>
                <tr>
                  <th>Đánh \\ Đỡ</th>
                  ${window.W2_TYPES.map((t, ci) => `<th data-col="${ci}" title="Hệ Đỡ: ${esc(window.W2_TYPE_META[t].vi)} (${esc(window.W2_TYPE_META[t].en)})" style="background:${window.W2_TYPE_META[t].bg};color:#fff">${esc(window.W2_TYPE_META[t].short)}</th>`).join('')}
                </tr>
              </thead>
              <tbody>
                ${window.W2_TYPES.map((atk, ri) => `
                  <tr data-row="${ri}">
                    <th style="background:${window.W2_TYPE_META[atk].bg};color:#fff;text-align:left;padding-left:6px;font-family:var(--font-body);white-space:nowrap">${esc(window.W2_TYPE_META[atk].vi)}</th>
                    ${window.W2_TYPES.map((def, ci) => {
                      const m = TC.getSingleMult(atk, def);
                      const cls = m === 2 ? 'cell-2' : (m === 0.5 ? 'cell-05' : (m === 0 ? 'cell-0' : 'muted'));
                      const txt = m === 2 ? '2' : (m === 0.5 ? '½' : (m === 0 ? '0' : '·'));
                      const tip = `${window.W2_TYPE_META[atk].vi} đánh ${window.W2_TYPE_META[def].vi}: ${m}x`;
                      return `<td class="${cls}" data-row="${ri}" data-col="${ci}" data-tip="${esc(tip)}" title="${esc(tip)}">${txt}</td>`;
                    }).join('')}
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
    } else if (sub === 'tms') {
      const tms = window.W2_TMS_GUIDE.filter(tm => {
        if (guideTmScope === 'unlocked' && tm.stage > curStage) return false;
        if (guideTmScope === 'postgame' && tm.stage < 10) return false;
        if (guideTmType !== 'all' && tm.type !== guideTmType) return false;
        return true;
      });
      body = `
        <div class="panel">
          <div class="panel-header">
            <h3 class="panel-title">${I.svg('disc', 16)} TM &amp; HM Cốt Lõi Của Pokémon White 2 (${tms.length})</h3>
            <div class="mode-switch">
              <button class="mode-btn ${guideTmScope === 'all' ? 'active' : ''}" data-tm-scope="all">Tất cả</button>
              <button class="mode-btn ${guideTmScope === 'unlocked' ? 'active' : ''}" data-tm-scope="unlocked">Lấy được ngay (≤ Stage ${curStage})</button>
              <button class="mode-btn ${guideTmScope === 'postgame' ? 'active' : ''}" data-tm-scope="postgame">Post-game</button>
            </div>
          </div>

          <div class="pill-row" style="margin-bottom:14px">
            <button class="btn btn-sm ${guideTmType === 'all' ? 'btn-primary' : ''}" data-tm-type="all">Tất cả hệ</button>
            ${window.W2_TYPES.map(t => {
              const meta = window.W2_TYPE_META[t];
              return `<button class="type-pill type-pill-btn ${guideTmType === t ? 'selected' : ''}"
                style="background:${meta.bg};color:${meta.text}" data-tm-type="${t}">${esc(meta.vi)}</button>`;
            }).join('')}
          </div>

          <div class="two-col-grid">
            ${tms.map(tm => {
              const unlocked = tm.stage <= curStage;
              const isPost = tm.stage >= 10;
              return `
                <div class="item-card">
                  <div style="display:flex;justify-content:space-between;gap:8px;align-items:center;margin-bottom:5px;flex-wrap:wrap">
                    <div style="display:flex;align-items:center;gap:6px">
                      <span class="lvl-badge">${esc(tm.code)}</span>
                      <strong style="font-family:var(--font-heading)">${esc(tm.move)}</strong>
                    </div>
                    <span class="meta-chip" style="color:${unlocked ? 'var(--good-ink)' : 'var(--ink-muted)'}">
                      ${I.svg(unlocked ? 'checkCircle' : 'lock', 12)}
                      ${unlocked ? 'Lấy được rồi' : (isPost ? 'Post-game' : `Từ Stage ${tm.stage}`)}
                    </span>
                  </div>
                  <div class="pill-row" style="margin-bottom:6px">
                    ${typePill(tm.type)}
                    <span class="meta-chip">${esc(tm.cat)}</span>
                    <span class="meta-chip mono">BP: ${esc(tm.power)}</span>
                  </div>
                  <div class="small" style="margin-bottom:4px"><strong>Vị trí:</strong> ${esc(tm.where)}</div>
                  <div class="small muted"><strong>Hợp với:</strong> ${esc(tm.bestFor)}</div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      `;
    } else if (sub === 'items') {
      const cats = ['all', 'Đá tiến hóa', 'Luyện cấp', 'Kinh tế', 'Chiến đấu', 'Tiến hóa', 'Tiện ích'];
      const items = window.W2_ITEMS_GUIDE.filter(it => guideItemFilter === 'all' || it.type === guideItemFilter);
      body = `
        <div class="panel">
          <div class="panel-header">
            <h3 class="panel-title">${I.svg('gem', 16)} Vật Phẩm Quan Trọng &amp; Đá Tiến Hóa (White 2)</h3>
          </div>
          <div class="pill-row" style="margin-bottom:14px">
            ${cats.map(c => `<button class="btn btn-sm ${guideItemFilter === c ? 'btn-primary' : ''}" data-item-cat="${esc(c)}" aria-pressed="${guideItemFilter === c}">${c === 'all' ? 'Tất cả' : esc(c)}</button>`).join('')}
          </div>
          <div class="two-col-grid">
            ${items.map(it => {
              const unlocked = it.stage <= curStage;
              return `
                <div class="item-card">
                  <div style="display:flex;justify-content:space-between;gap:8px;align-items:center;margin-bottom:5px">
                    <strong style="font-family:var(--font-heading)">${esc(it.name)}</strong>
                    <span class="meta-chip" style="color:${unlocked ? 'var(--good-ink)' : 'var(--ink-muted)'}">
                      ${I.svg(unlocked ? 'checkCircle' : 'lock', 12)}
                      ${unlocked ? 'Lấy được rồi' : `Từ Stage ${it.stage}`}
                    </span>
                  </div>
                  <div class="small muted" style="margin-bottom:5px">Phân loại: ${esc(it.type)}</div>
                  <div class="small">${esc(it.where)}</div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      `;
    } else {
      body = `
        <div class="strategy-box">
          <strong>${I.svg('gem', 14)} Mẹo farm Shard nhanh trong White 2:</strong> Chạy qua lại trong hang (Relic Passage, Chargestone Cave, Reversal Mountain) rồi chạy vào <strong>Đám Bụi (Dust Cloud)</strong> để nhặt ngẫu nhiên Red / Blue / Yellow / Green Shard và Đá tiến hóa, hoặc dùng Dowsing Machine rà vật phẩm ẩn.
        </div>
        <div class="two-col-grid">
          ${window.W2_MOVE_TUTORS.map(tut => `
            <div class="tutor-card">
              <div class="panel-header" style="margin-bottom:6px">
                <h3 class="panel-title">${I.svg('gradCap', 16)} ${esc(tut.city)}</h3>
                <span class="type-pill" style="background:${tut.shardColor};color:#fff">${esc(tut.shard)}</span>
              </div>
              <div class="small muted" style="margin-bottom:10px">${I.svg('mapPin', 12)} ${esc(tut.where)}</div>
              ${tut.highlights.map(h => `
                <div class="tutor-move-row">
                  <div>
                    <strong>${esc(h.move)}</strong>
                    <div class="small muted">${esc(h.note)}</div>
                  </div>
                  <span class="lvl-badge" style="height:fit-content;white-space:nowrap">${h.cost} Shard</span>
                </div>
              `).join('')}
            </div>
          `).join('')}
        </div>
      `;
    }

    return `
      <div class="subtab-bar" role="group" aria-label="Mục tra cứu">
        <button class="btn ${sub === 'typechart' ? 'btn-primary' : ''}" data-guide-sub="typechart" aria-pressed="${sub === 'typechart'}">
          ${I.svg('grid', 14)} Bảng Hệ Gen 5
        </button>
        <button class="btn ${sub === 'tms' ? 'btn-primary' : ''}" data-guide-sub="tms" aria-pressed="${sub === 'tms'}">
          ${I.svg('disc', 14)} TM / HM Cốt Lõi
        </button>
        <button class="btn ${sub === 'items' ? 'btn-primary' : ''}" data-guide-sub="items" aria-pressed="${sub === 'items'}">
          ${I.svg('gem', 14)} Đá Tiến Hóa &amp; Vật Phẩm
        </button>
        <button class="btn ${sub === 'tutors' ? 'btn-primary' : ''}" data-guide-sub="tutors" aria-pressed="${sub === 'tutors'}">
          ${I.svg('gradCap', 14)} Move Tutor Đổi Shard
        </button>
      </div>
      ${body}
    `;
  }

  function bindGuidesEvents() {
    document.querySelectorAll('[data-guide-sub]').forEach(btn => {
      btn.addEventListener('click', () => {
        S.data.activeGuideSubtab = btn.dataset.guideSub;
        S.save();
        render();
      });
    });

    document.querySelectorAll('[data-dual-type]').forEach(btn => {
      btn.addEventListener('click', () => {
        const t = btn.dataset.dualType;
        if (guideCheckTypes.includes(t)) {
          if (guideCheckTypes.length > 1) guideCheckTypes = guideCheckTypes.filter(x => x !== t);
        } else {
          if (guideCheckTypes.length >= 2) guideCheckTypes = [guideCheckTypes[1], t];
          else guideCheckTypes.push(t);
        }
        render();
      });
    });

    document.querySelectorAll('[data-item-cat]').forEach(btn => {
      btn.addEventListener('click', () => { guideItemFilter = btn.dataset.itemCat; render(); });
    });

    document.querySelectorAll('[data-tm-scope]').forEach(btn => {
      btn.addEventListener('click', () => { guideTmScope = btn.dataset.tmScope; render(); });
    });

    document.querySelectorAll('[data-tm-type]').forEach(btn => {
      btn.addEventListener('click', () => { guideTmType = btn.dataset.tmType; render(); });
    });

    // 17x17 Type Table Crosshair Highlighting (Hover + Touch/Click Pin)
    const table = document.getElementById('gen5TypeTable');
    const readout = document.getElementById('crosshairReadout');
    if (table) {
      let pinnedKey = null;
      const defaultReadout = 'Hàng = Hệ Đánh • Cột = Hệ Đỡ (Chạm ô để ghim)';

      const clearHighlight = () => {
        table.querySelectorAll('.hl-row, .hl-col, .hl-cross, .hl-pinned').forEach(el => {
          el.classList.remove('hl-row', 'hl-col', 'hl-cross', 'hl-pinned');
        });
        if (readout) readout.textContent = defaultReadout;
      };

      const applyHighlight = (td, isPinned) => {
        clearHighlight();
        const r = td.dataset.row;
        const c = td.dataset.col;
        const tr = table.querySelector(`tbody tr[data-row="${r}"]`);
        if (tr) tr.classList.add('hl-row');
        table.querySelectorAll(`[data-col="${c}"]`).forEach(cell => cell.classList.add('hl-col'));
        td.classList.add('hl-cross');
        if (isPinned) td.classList.add('hl-pinned');
        if (readout && td.dataset.tip) {
          readout.textContent = isPinned ? `${td.dataset.tip} (Đã ghim — chạm lại để bỏ)` : td.dataset.tip;
        }
      };

      table.addEventListener('mouseover', e => {
        if (pinnedKey) return;
        const td = e.target.closest('td[data-row]');
        if (!td) return;
        applyHighlight(td, false);
      });

      table.addEventListener('mouseleave', () => {
        if (!pinnedKey) clearHighlight();
      });

      table.addEventListener('click', e => {
        const td = e.target.closest('td[data-row]');
        if (!td) {
          if (pinnedKey) { pinnedKey = null; clearHighlight(); }
          return;
        }
        const key = `${td.dataset.row},${td.dataset.col}`;
        if (pinnedKey === key) {
          pinnedKey = null;
          clearHighlight();
        } else {
          pinnedKey = key;
          applyHighlight(td, true);
        }
      });
    }
  }

  // ==========================================================================
  // .SAV FILE LOADER (PARTY + EV/IV/REAL STATS/ITEMS/EGG + ALL 24 PC BOXES)
  // ==========================================================================
  async function handleSavFile(file) {
    if (!file) return;
    try {
      const buf = await file.arrayBuffer();
      const parsed = window.W2SavParser.parseArrayBuffer(buf);
      S.data.team = [];
      for (const pm of parsed.party) {
        let dex = DB.findLocal(String(pm.id));
        if (!dex) dex = await DB.fetchFromPokeAPI(String(pm.id));
        if (dex && !dex.error) {
          const nonStabMoves = (pm.moveTypes || []).filter(t => !dex.types.includes(t));
          S.addToTeam(dex, {
            level: pm.level,
            ability: pm.abilityName || (dex.abilities && dex.abilities[0]) || '',
            heldItemName: pm.heldItemName || '',
            isEgg: pm.isEgg,
            moveTypes: nonStabMoves,
            moveNames: pm.moveNames || [],
            moves: pm.moves || [],
            nature: pm.nature || '',
            friendship: pm.friendship,
            ivs: pm.ivs,
            evs: pm.evs,
            hiddenPower: pm.hiddenPower || null,
            realStats: pm.realStats
          });
        }
      }

      // Hydrate any PC Box Pokémon missing from local curated list via PokéAPI
      const pcBox = parsed.pcBox || [];
      const unknownPcIds = [...new Set(
        pcBox.filter(bm => !bm.isEgg && !DB.findLocal(String(bm.id))).map(bm => bm.id)
      )];
      if (unknownPcIds.length > 0) {
        const results = await Promise.allSettled(
          unknownPcIds.slice(0, 30).map(id => DB.fetchFromPokeAPI(String(id)))
        );
        const fetchedMap = {};
        results.forEach((r, i) => {
          if (r.status === 'fulfilled' && r.value && !r.value.error) {
            fetchedMap[unknownPcIds[i]] = r.value;
          }
        });
        for (const bm of pcBox) {
          const f = fetchedMap[bm.id] || DB.findLocal(String(bm.id));
          if (f && !f.error) {
            bm.dex = { id: f.id, name: f.name, types: f.types, stats: f.stats, abilities: f.abilities };
            if (!bm.realStats && f.stats) {
              bm.realStats = SC.calcStats(f.stats, bm.level, bm.ivs, bm.evs, bm.nature, bm.id);
            }
          }
        }
      }

      S.data.pcBox = pcBox;
      const detectedStarter = S.detectStarterFromIds([
        ...parsed.party.map(p => p.id),
        ...pcBox.map(p => p.id)
      ]);
      if (detectedStarter) S.data.playerStarter = detectedStarter;

      S.data.trainerMeta = {
        trainerName: parsed.trainerName,
        playtime: parsed.playtime,
        money: parsed.money,
        badgeCount: parsed.badgeCount
      };
      S.data.currentStage = parsed.suggestedStage;
      const nextBoss = window.W2_BOSSES.find(b => b.stage === parsed.suggestedStage && b.group === 'gym')
        || window.W2_BOSSES.find(b => b.stage === parsed.suggestedStage);
      if (nextBoss) {
        S.data.selectedBossId = nextBoss.id;
        S.data.selectedBossSlot = 0;
        if (S.data.bossGroupFilter !== 'all' && S.data.bossGroupFilter !== nextBoss.group) {
          S.data.bossGroupFilter = 'all';
        }
      }
      S.save();
      toast(`Đã nạp "${parsed.trainerName}" (${parsed.badgeCount} huy hiệu • ${S.data.team.length} Party • ${S.data.pcBox.length} PC Box)!`);
      render();
    } catch (err) {
      toast('Lỗi đọc .sav: ' + err.message);
    }
  }

  // ==========================================================================
  // GLOBAL HEADER, KEYBOARD SHORTCUTS, DRAG-DROP & INIT
  // ==========================================================================
  function bindGlobalEvents() {
    document.getElementById('globalStageSelect').addEventListener('change', e => {
      const newStage = Number(e.target.value);
      S.data.currentStage = newStage;
      const matchingBoss = window.W2_BOSSES.find(b => b.stage === newStage && b.group === 'gym')
        || window.W2_BOSSES.find(b => b.stage === newStage);
      if (matchingBoss) {
        S.data.selectedBossId = matchingBoss.id;
        S.data.selectedBossSlot = 0;
        if (S.data.bossGroupFilter !== 'all' && S.data.bossGroupFilter !== matchingBoss.group) {
          S.data.bossGroupFilter = 'all';
        }
      }
      S.save();
      toast(`Đã chuyển tiến độ sang Stage ${newStage}`);
      render();
    });

    document.querySelectorAll('#mainNav .nav-tab').forEach(btn => {
      btn.addEventListener('click', () => {
        S.data.activeTab = btn.dataset.tab;
        S.save();
        render();
      });
    });

    document.getElementById('btnCompactMode').addEventListener('click', () => {
      S.data.compactMode = !S.data.compactMode;
      S.save();
      renderHeaderControls();
      syncHeaderHeight();
      toast(S.data.compactMode ? 'Đã bật chế độ Cột hẹp (đặt cạnh giả lập)' : 'Đã chuyển về chế độ Toàn màn hình');
    });

    document.getElementById('btnThemeToggle').addEventListener('click', () => {
      S.data.theme = S.data.theme === 'light' ? 'dark' : 'light';
      S.save();
      renderHeaderControls();
      syncHeaderHeight();
    });

    document.getElementById('btnExport').addEventListener('click', () => {
      const blob = new Blob([S.exportJson()], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `pokemon-white2-save-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(a.href);
      toast('Đã tải xuống file sao lưu JSON!');
    });

    const savInput = document.getElementById('savFileInput');
    document.getElementById('btnImportSav').addEventListener('click', () => savInput.click());
    savInput.addEventListener('change', async e => {
      await handleSavFile(e.target.files[0]);
      e.target.value = '';
    });

    const importInput = document.getElementById('importFileInput');
    document.getElementById('btnImport').addEventListener('click', () => importInput.click());
    importInput.addEventListener('change', e => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try { S.importJson(reader.result); toast('Đã khôi phục Team & tiến độ từ JSON!'); render(); }
        catch (err) { toast('Lỗi nạp file: ' + err.message); }
      };
      reader.readAsText(file);
      e.target.value = '';
    });

    // Global Drag & Drop for .sav & .json files
    const overlay = document.getElementById('dropOverlay');
    let dragDepth = 0;
    window.addEventListener('dragenter', e => {
      if (e.dataTransfer && Array.from(e.dataTransfer.types || []).includes('Files')) {
        dragDepth++;
        overlay.classList.add('active');
        overlay.setAttribute('aria-hidden', 'false');
      }
    });
    window.addEventListener('dragover', e => e.preventDefault());
    window.addEventListener('dragleave', () => {
      dragDepth = Math.max(0, dragDepth - 1);
      if (dragDepth === 0) {
        overlay.classList.remove('active');
        overlay.setAttribute('aria-hidden', 'true');
      }
    });
    window.addEventListener('drop', async e => {
      e.preventDefault();
      dragDepth = 0;
      overlay.classList.remove('active');
      overlay.setAttribute('aria-hidden', 'true');
      const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      if (!file) return;
      if (file.name.toLowerCase().endsWith('.json')) {
        const text = await file.text();
        try { S.importJson(text); toast('Đã nạp file JSON!'); render(); }
        catch (err) { toast('Lỗi JSON: ' + err.message); }
      } else {
        await handleSavFile(file);
      }
    });

    // Dismiss dropdowns on click outside
    document.addEventListener('click', e => {
      if (!e.target.closest('.search-wrap')) {
        document.querySelectorAll('.autocomplete-list').forEach(el => { el.style.display = 'none'; });
      }
    });

    // Keyboard shortcuts: 1-4 tabs, / search, Esc close dropdowns
    document.addEventListener('keydown', e => {
      const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : '';
      const isTyping = tag === 'input' || tag === 'textarea' || tag === 'select';

      if (e.key === 'Escape') {
        document.querySelectorAll('.autocomplete-list').forEach(el => { el.style.display = 'none'; });
        return;
      }
      if (isTyping || e.ctrlKey || e.metaKey || e.altKey) return;

      const tabKeys = { '1': 'battle', '2': 'team', '3': 'routes', '4': 'guides' };
      if (tabKeys[e.key]) {
        S.data.activeTab = tabKeys[e.key];
        S.save();
        render();
      } else if (e.key === '/') {
        e.preventDefault();
        const searchEl = document.getElementById('wildSearchInput')
          || document.getElementById('teamAddInput')
          || document.getElementById('routeSearchInput');
        if (searchEl) {
          searchEl.focus();
        } else {
          S.data.activeTab = 'battle';
          S.data.battleMode = 'wild';
          if (!S.data.customEnemy) S.data.customEnemy = DB.findLocal('Excadrill');
          S.save();
          render();
          const el = document.getElementById('wildSearchInput');
          if (el) el.focus();
        }
      }
    });
  }

  S.load();
  hydrateStaticIcons();
  bindGlobalEvents();
  render();
  syncHeaderHeight();
  const appHeaderEl = document.querySelector('.app-header');
  if (appHeaderEl && typeof ResizeObserver !== 'undefined') {
    new ResizeObserver(syncHeaderHeight).observe(appHeaderEl);
  }
  window.addEventListener('resize', syncHeaderHeight);
})();
