// ============================================================================
// Unova Tactical Dex — Main Interactive UI Controller (UI/UX Pro Max Edition)
// Zero structural emojis, full SVG icon system, keyboard shortcuts, .sav DnD
// ============================================================================

(function () {
  const S = window.W2State;
  const DB = window.W2PokemonDB;
  const TC = window.W2TypeCalc;
  const I = window.W2Icons;

  const FRIENDSHIP_EVO_IDS = new Set([42, 133, 298, 447, 527, 541]);

  let guideCheckTypes = ['dragon', 'ground'];
  let guideItemFilter = 'all';
  let wildSearchQuery = '';
  let wildAbilityOverride = null;
  let teamAddQuery = '';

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
    toast._t = setTimeout(() => el.classList.remove('show'), 2800);
  }

  function typePill(type, extra = '', cls = '') {
    const meta = window.W2_TYPE_META[type];
    if (!meta) return '';
    return `<span class="type-pill ${cls}" style="background:${meta.bg};color:${meta.text}">${esc(meta.vi)}${extra ? ' ' + esc(extra) : ''}</span>`;
  }

  function spriteHtml(id, name, sizeClass = '') {
    const url = DB.getSpriteUrl(id);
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

  function computeTeamAnalytics() {
    const defMatrix = {};
    const offCoverage = {};
    for (const t of window.W2_TYPES) {
      defMatrix[t] = { weak: 0, resist: 0, immune: 0 };
      offCoverage[t] = 0;
    }

    for (const m of S.data.team) {
      for (const atk of window.W2_TYPES) {
        const { mult } = TC.getEffectiveness(atk, m.types, m.ability);
        if (mult === 0) defMatrix[atk].immune++;
        else if (mult < 1) defMatrix[atk].resist++;
        else if (mult > 1) defMatrix[atk].weak++;
      }
      const myAtkTypes = new Set([...m.types, ...(m.moveTypes || [])]);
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
    const avgLvl = S.data.team.length
      ? Math.round(S.data.team.reduce((acc, m) => acc + (Number(m.level) || 0), 0) / S.data.team.length)
      : 0;

    return { defMatrix, offCoverage, holes, uncoveredOff, avgLvl };
  }

  function hydrateStaticIcons() {
    document.querySelectorAll('[data-static-ico]').forEach(el => {
      const name = el.dataset.staticIco;
      el.innerHTML = I.svg(name, 15);
    });
    const dropIco = document.getElementById('dropOverlayIcon');
    if (dropIco) dropIco.innerHTML = I.svg('gamepad', 28);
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
    badge.textContent = `${S.data.team.length}/6`;

    document.querySelectorAll('#mainNav .nav-tab').forEach(btn => {
      const isAct = btn.dataset.tab === S.data.activeTab;
      btn.classList.toggle('active', isAct);
      btn.setAttribute('aria-selected', String(isAct));
    });
  }

  // ==========================================================================
  // BENTO TELEMETRY STRIP (GLANCEABLE STATUS)
  // ==========================================================================
  function renderTelemetryStrip() {
    const cap = S.getCurrentStageCap();
    const { holes, uncoveredOff, avgLvl } = computeTeamAnalytics();
    const tm = S.data.trainerMeta;
    const earnedBadges = tm ? tm.badgeCount : Math.max(0, Math.min(8, Number(S.data.currentStage) - 1));
    const pips = Array.from({ length: 8 }, (_, idx) =>
      `<span class="badge-pip ${idx < earnedBadges ? 'earned' : ''}" title="Huy hiệu ${idx + 1}"></span>`
    ).join('');

    const lvlDiff = S.data.team.length ? avgLvl - cap : null;
    const lvlNote = S.data.team.length === 0
      ? 'Chưa có team (bấm Đọc .sav hoặc Thêm)'
      : (lvlDiff < -3 ? `Thiếu khoảng ${Math.abs(lvlDiff)} cấp so với Cap ${cap}`
        : (lvlDiff > 2 ? `Cao hơn Level Cap ${cap}` : `Sát Level Cap ${cap} (ổn định)`));

    return `
      <section class="kpi-strip" aria-label="Tổng quan nhanh đội hình và tiến độ">
        <div class="kpi-card">
          <div class="kpi-label">${I.svg('award', 13)} ${tm ? `Trainer: ${esc(tm.trainerName)}` : 'Tiến độ Unova'}</div>
          <div class="kpi-val">
            <span class="mono">${earnedBadges}/8</span>
            <span class="small muted">Huy hiệu</span>
          </div>
          <div class="badge-pips" aria-label="Đã đạt ${earnedBadges} trên 8 huy hiệu">${pips}</div>
          <div class="kpi-sub">${tm ? `Chơi ${esc(tm.playtime)} • Kéo thả .sav để cập nhật` : 'Kéo thả file .sav hoặc bấm Đọc .sav'}</div>
        </div>

        <div class="kpi-card">
          <div class="kpi-label">${I.svg('zap', 13)} Level TB / Cap</div>
          <div class="kpi-val mono">
            <span>${S.data.team.length ? `Lv.${avgLvl}` : '—'}</span>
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
          <div class="kpi-sub">${holes.length ? holes.slice(0, 3).map(t => window.W2_TYPE_META[t].vi).join(', ') : (S.data.team.length ? 'Phòng thủ cân bằng tốt' : 'Thêm Pokémon để phân tích')}</div>
        </div>

        <div class="kpi-card">
          <div class="kpi-label">${I.svg('swords', 13)} Phủ tấn công</div>
          <div class="kpi-val mono">
            <span>${S.data.team.length ? 17 - uncoveredOff.length : 0}/17</span>
            <span class="small muted">hệ 2x+</span>
          </div>
          <div class="kpi-sub">${S.data.team.length ? (uncoveredOff.length ? `Còn thiếu ${uncoveredOff.length} hệ` : 'Phủ toàn bộ 17 hệ Gen 5') : 'Tính theo STAB + chiêu phủ'}</div>
        </div>
      </section>
    `;
  }

  // ==========================================================================
  // MAIN RENDER ROUTER
  // ==========================================================================
  function render() {
    renderHeaderControls();
    const root = document.getElementById('appRoot');
    const strip = renderTelemetryStrip();
    if (S.data.activeTab === 'battle') {
      root.innerHTML = strip + renderBattleTab();
      bindBattleEvents();
    } else if (S.data.activeTab === 'team') {
      root.innerHTML = strip + renderTeamTab();
      bindTeamEvents();
    } else if (S.data.activeTab === 'routes') {
      root.innerHTML = strip + renderRoutesTab();
      bindRoutesEvents();
    } else {
      root.innerHTML = strip + renderGuidesTab();
      bindGuidesEvents();
    }
  }

  // ==========================================================================
  // TAB 1: BATTLE HELPER & GYM MATCHUPS
  // ==========================================================================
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

    const boss = window.W2_BOSSES.find(b => b.id === S.data.selectedBossId) || window.W2_BOSSES[4];
    const slot = Math.min(S.data.selectedBossSlot || 0, boss.team.length - 1);
    const mon = boss.team[slot];
    const dex = DB.findLocal(mon.name);
    return {
      ...mon,
      stats: dex ? dex.stats : null,
      evo: dex ? dex.evo : null,
      build: dex ? dex.build : null,
      isWild: false,
      boss
    };
  }

  function renderBattleTab() {
    const boss = window.W2_BOSSES.find(b => b.id === S.data.selectedBossId) || window.W2_BOSSES[4];
    const enemy = getActiveEnemy();

    const leftColumn = S.data.battleMode === 'boss'
      ? `
        <div class="panel">
          <div class="panel-header">
            <h2 class="panel-title">${I.svg('trophy', 16)} Chọn Boss / Gym White 2</h2>
            <span class="small muted">Viền vàng = tiến độ hiện tại</span>
          </div>
          <div class="boss-pills">
            ${window.W2_BOSSES.map(b => {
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

          <div class="strategy-box">
            <strong>${I.svg('lightbulb', 14)} Chiến thuật qua ${esc(boss.name)}:</strong> ${esc(boss.strategy)}
          </div>

          <div class="boss-team-list">
            ${boss.team.map((m, idx) => {
              const isSel = idx === (S.data.selectedBossSlot || 0);
              return `
                <button class="enemy-card ${isSel ? 'selected' : ''}" data-boss-slot="${idx}" aria-pressed="${isSel}">
                  ${spriteHtml(m.id, m.name)}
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
            Gõ tên tiếng Anh (VD: <strong>Excadrill</strong>, <strong>Eelektross</strong>, <strong>Haxorus</strong>) hoặc số Pokédex. Có sẵn dữ liệu White 2 offline + tự tra PokéAPI cho #1–#649.
          </p>
          <div class="search-wrap" style="margin-bottom:12px">
            <label for="wildSearchInput" class="small muted" style="display:block;margin-bottom:4px;font-weight:600">Tên Pokémon hoặc số Pokédex (phím tắt <kbd class="kbd-hint">/</kbd>)</label>
            <div style="display:flex;gap:8px">
              <input id="wildSearchInput" class="input" placeholder="VD: Hydreigon, Excadrill, Crobat..." value="${esc(wildSearchQuery)}" autocomplete="off" />
              <button id="btnWildApiFetch" class="btn btn-primary" style="white-space:nowrap">${I.svg('globe', 14)} Tra ngay</button>
            </div>
            <div id="wildAutocomplete" class="autocomplete-list" style="display:none"></div>
          </div>
          <div class="small muted" style="margin-bottom:6px;font-weight:600">Truy cập nhanh các địch thủ khó:</div>
          <div class="pill-row">
            ${['Excadrill','Leavanny','Dwebble','Zebstrika','Haxorus','Jellicent','Eelektross','Hydreigon','Chandelure','Cofagrigus'].map(n =>
              `<button class="btn btn-sm" data-quick-wild="${n}">${n}</button>`
            ).join('')}
          </div>
        </div>
      `;

    const rightColumn = renderEnemyDetailPanel(enemy);

    return `
      <div class="panel-header" style="margin-bottom:12px">
        <div class="mode-switch" role="group" aria-label="Chế độ soi trận">
          <button class="mode-btn ${S.data.battleMode === 'boss' ? 'active' : ''}" data-battle-mode="boss" aria-pressed="${S.data.battleMode === 'boss'}">
            ${I.svg('trophy', 14)} Đấu Gym / Boss
          </button>
          <button class="mode-btn ${S.data.battleMode === 'wild' ? 'active' : ''}" data-battle-mode="wild" aria-pressed="${S.data.battleMode === 'wild'}">
            ${I.svg('search', 14)} Tra Pokémon bất kỳ
          </button>
        </div>
        <div class="small muted">Chuẩn hệ Gen 5: Chưa có Tiên • Thép kháng Ma &amp; Bóng tối (½x)</div>
      </div>

      <div class="battle-grid">
        <div>${leftColumn}</div>
        <div>${rightColumn}</div>
      </div>
    `;
  }

  function renderEnemyDetailPanel(enemy) {
    if (!enemy) {
      return `<div class="panel"><div class="empty-state">Chọn một Pokémon địch để xem điểm yếu và đề xuất tung quân từ team của bạn.</div></div>`;
    }

    const prof = TC.getDefenseProfile(enemy.types, enemy.ability);
    const roleInfo = getRoleTag(enemy.stats);

    const effSection = (list, iconName, label, cls, multText) => {
      if (!list.length) return '';
      return `
        <div class="eff-group">
          <div class="eff-label ${cls}">${I.svg(iconName, 14)} ${label}</div>
          <div class="pill-row">
            ${list.map(e => typePill(e.type, e.abilityNote ? `(${e.abilityNote})` : multText)).join('')}
          </div>
        </div>
      `;
    };

    const resCombined = [...prof.x025.map(e => ({ ...e, tag: '¼x' })), ...prof.x05.map(e => ({ ...e, tag: '½x' }))];

    let teamRecHtml = '';
    if (S.data.team.length === 0) {
      teamRecHtml = `
        <div class="empty-state" style="padding:18px">
          <div style="margin-bottom:10px">Bạn chưa nạp đội hình. Kéo thả file <strong>.sav</strong> của DSi vào đây hoặc tạo team để tool tự xếp hạng khắc chế!</div>
          <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap">
            <button class="btn btn-primary btn-sm" id="btnGoTeam">${I.svg('users', 14)} Tạo Team ngay</button>
            <button class="btn btn-sm" id="btnLoadSampleFromBattle">${I.svg('zap', 14)} Nạp team mẫu White 2</button>
          </div>
        </div>
      `;
    } else {
      const scored = S.data.team
        .map(m => ({ member: m, eval: TC.scoreMatchup(m, enemy) }))
        .sort((a, b) => b.eval.score - a.eval.score);

      const verdictIcons = { great: 'checkCircle', good: 'check', neutral: 'circle', warn: 'alertTriangle', danger: 'ban' };

      teamRecHtml = `
        <div class="matchup-list">
          ${scored.map(({ member, eval: ev }) => {
            const atkTxt = ev.bestOffenseType
              ? `Đánh mạnh nhất: ${window.W2_TYPE_META[ev.bestOffenseType].vi} (${ev.bestOffense}x)`
              : 'Chưa có đòn khắc hệ';
            const defTxt = ev.worstThreatType
              ? `Địch đánh đau nhất: ${window.W2_TYPE_META[ev.worstThreatType].vi} (${ev.worstDefense}x)`
              : 'An toàn';
            return `
              <div class="matchup-row ${ev.verdictClass}">
                ${spriteHtml(member.id, member.name, 'sm')}
                <div style="flex:1;min-width:0">
                  <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
                    <strong>${esc(member.name)}</strong>
                    <span class="small muted mono">Lv.${member.level || '?'}</span>
                    ${member.types.map(t => typePill(t)).join('')}
                  </div>
                  <div class="small muted" style="margin-top:3px">
                    ${I.svg('swords', 12)} ${esc(atkTxt)} &nbsp;•&nbsp; ${I.svg('shield', 12)} ${esc(defTxt)}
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
          ${roleInfo ? `<span class="meta-chip mono">${esc(roleInfo.role)} • BST ${roleInfo.bst}</span>` : ''}
        </div>
        <div class="stats-grid">
          ${enemy.stats.map((val, i) => `
            <div class="stat-row">
              <span class="muted"><strong>${statLabels[i]}</strong></span>
              <span class="mono">${val}</span>
              <div class="stat-bar-bg">
                <div class="stat-bar-fill" style="width:${Math.min(100, Math.round(val / 160 * 100))}%;background:${statColor(val)}"></div>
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
          ${spriteHtml(enemy.id, enemy.name, 'lg')}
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
          ${effSection(prof.x4, 'flame', 'Cực yếu (4x — Ưu tiên kết liễu)', 'x4', '4x')}
          ${effSection(prof.x2, 'zap', 'Yếu (2x)', 'x2', '2x')}
          ${resCombined.length ? `
            <div class="eff-group">
              <div class="eff-label res">${I.svg('shield', 14)} Kháng (Tránh dùng)</div>
              <div class="pill-row">
                ${resCombined.map(e => typePill(e.type, e.abilityNote ? `${e.tag} ${e.abilityNote}` : e.tag)).join('')}
              </div>
            </div>
          ` : ''}
          ${effSection(prof.x0, 'ban', 'Miễn nhiễm (0x — Không gây sát thương)', 'x0', '0x')}
          ${prof.notes.length ? `<div class="ability-note-box">${prof.notes.map(n => `<div>${I.svg('alertTriangle', 13)} ${esc(n)}</div>`).join('')}</div>` : ''}
        </div>

        ${statsHtml}

        <div style="border-top:1px solid var(--border-subtle);padding-top:12px;margin-top:8px">
          <div class="panel-header" style="margin-bottom:8px">
            <h3 class="panel-title" style="font-size:14px">${I.svg('cpu', 15)} Gợi Ý Tung Quân Từ Team Của Bạn</h3>
            <span class="small muted">Tính STAB + chiêu phủ hệ</span>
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

  function bindBattleEvents() {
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

    document.querySelectorAll('[data-boss-id]').forEach(btn => {
      btn.addEventListener('click', () => {
        S.data.selectedBossId = btn.dataset.bossId;
        S.data.selectedBossSlot = 0;
        S.save();
        render();
      });
    });

    document.querySelectorAll('[data-boss-slot]').forEach(btn => {
      btn.addEventListener('click', () => {
        S.data.selectedBossSlot = Number(btn.dataset.bossSlot);
        S.save();
        render();
      });
    });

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

    const wildInput = document.getElementById('wildSearchInput');
    const wildList = document.getElementById('wildAutocomplete');
    if (wildInput && wildList) {
      const showDropdown = () => {
        const q = wildInput.value;
        wildSearchQuery = q;
        const matches = DB.searchLocal(q, 10);
        if (!q.trim()) { wildList.style.display = 'none'; return; }
        wildList.innerHTML = matches.map(p => `
          <button type="button" class="autocomplete-item" data-pick-wild="${esc(p.name)}">
            ${spriteHtml(p.id, p.name, 'sm')}
            <div>
              <strong>${esc(p.name)}</strong> <span class="small muted mono">#${p.id}</span>
              <div class="pill-row">${p.types.map(t => typePill(t)).join('')}</div>
            </div>
          </button>
        `).join('') + `
          <button type="button" class="autocomplete-item" data-fetch-api-wild="1" style="color:var(--accent);font-weight:700">
            ${I.svg('globe', 15)} Tìm "${esc(q.trim())}" trực tuyến trên PokéAPI (Gen 1–5)
          </button>
        `;
        wildList.style.display = 'block';

        wildList.querySelectorAll('[data-pick-wild]').forEach(item => {
          item.addEventListener('click', () => {
            const p = DB.findLocal(item.dataset.pickWild);
            if (p) {
              S.data.customEnemy = p;
              wildSearchQuery = p.name;
              wildAbilityOverride = (p.abilities && p.abilities[0]) || '';
              S.save();
              render();
            }
          });
        });

        const apiItem = wildList.querySelector('[data-fetch-api-wild]');
        if (apiItem) apiItem.addEventListener('click', () => doWildApiLookup(wildInput.value));
      };

      wildInput.addEventListener('input', showDropdown);
      wildInput.addEventListener('keydown', e => {
        if (e.key === 'Enter' && !e.isComposing && e.keyCode !== 229) {
          e.preventDefault();
          doWildApiLookup(wildInput.value);
        }
      });
    }

    const btnWildApi = document.getElementById('btnWildApiFetch');
    if (btnWildApi) {
      btnWildApi.addEventListener('click', () => {
        const q = document.getElementById('wildSearchInput')?.value || '';
        doWildApiLookup(q);
      });
    }

    document.querySelectorAll('[data-quick-wild]').forEach(btn => {
      btn.addEventListener('click', () => {
        const p = DB.findLocal(btn.dataset.quickWild);
        if (p) {
          S.data.customEnemy = p;
          wildSearchQuery = p.name;
          wildAbilityOverride = (p.abilities && p.abilities[0]) || '';
          S.save();
          render();
        }
      });
    });

    const abSel = document.getElementById('wildAbilitySelect');
    if (abSel) {
      abSel.addEventListener('change', () => {
        wildAbilityOverride = abSel.value;
        render();
      });
    }

    const btnAddWild = document.getElementById('btnAddWildToTeam');
    if (btnAddWild && S.data.customEnemy) {
      btnAddWild.addEventListener('click', () => {
        const res = S.addToTeam(S.data.customEnemy);
        toast(res.ok ? `Đã thêm ${S.data.customEnemy.name} vào Team!` : res.msg);
        render();
      });
    }
  }

  async function doWildApiLookup(query) {
    if (!query.trim()) return;
    toast(`Đang tìm "${query.trim()}"...`);
    const result = await DB.fetchFromPokeAPI(query);
    if (!result) {
      toast(`Không tìm thấy Pokémon "${query.trim()}". Hãy gõ đúng tên tiếng Anh!`);
      return;
    }
    if (result.error) {
      toast(result.error);
      return;
    }
    S.data.customEnemy = result;
    wildSearchQuery = result.name;
    wildAbilityOverride = (result.abilities && result.abilities[0]) || '';
    S.save();
    render();
  }

  // ==========================================================================
  // TAB 2: TEAM BUILDER, WEAKNESS MATRIX & FRIENDSHIP / EVOLUTION RADAR
  // ==========================================================================
  function renderTeamTab() {
    const cap = S.getCurrentStageCap();
    const { defMatrix, holes, uncoveredOff } = computeTeamAnalytics();

    return `
      <div class="panel" style="margin-bottom:16px">
        <div class="panel-header">
          <h2 class="panel-title">${I.svg('users', 16)} Đội Hình Pokémon White 2 <span class="mono muted">(${S.data.team.length}/6)</span></h2>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button class="btn btn-sm" id="btnTeamSample">${I.svg('zap', 13)} Nạp team mẫu</button>
            ${S.data.team.length ? `<button class="btn btn-danger btn-sm" id="btnTeamClear">${I.svg('trash', 13)} Xóa hết</button>` : ''}
          </div>
        </div>

        <div class="team-toolbar">
          <div class="search-wrap" style="flex:1;min-width:240px">
            <label for="teamAddInput" class="small muted" style="display:block;margin-bottom:4px;font-weight:600">Thêm Pokémon vào đội hình (hoặc kéo thả trực tiếp file .sav vào trang)</label>
            <div style="display:flex;gap:8px">
              <input id="teamAddInput" class="input" placeholder="Gõ tên tiếng Anh (VD: Dewott, Growlithe, Riolu, Sigilyph)..." value="${esc(teamAddQuery)}" autocomplete="off" />
              <button id="btnTeamApiAdd" class="btn btn-primary" style="white-space:nowrap">${I.svg('plus', 14)} Thêm</button>
            </div>
            <div id="teamAddDropdown" class="autocomplete-list" style="display:none"></div>
          </div>
          <span class="meta-chip mono" style="align-self:flex-end;min-height:38px">${I.svg('zap', 13)} Level Cap: Lv.${cap}</span>
        </div>

        ${S.data.team.length === 0 ? `
          <div class="empty-state">
            Chưa có Pokémon nào trong team. Bấm nút <strong>Đọc .sav</strong> ở góc trên (hoặc kéo thả file save DSi vào đây) để nạp thẳng đội hình thật của bạn!
          </div>
        ` : `
          <div class="team-grid">
            ${S.data.team.map(m => {
              const dex = DB.findLocal(m.name) || {};
              const abs = dex.abilities && dex.abilities.length ? [...new Set([...dex.abilities, m.ability].filter(Boolean))] : [m.ability || '—'];
              const overCap = Number(m.level) > cap;
              const isFriendEvo = FRIENDSHIP_EVO_IDS.has(m.id);
              const friendPct = typeof m.friendship === 'number' ? Math.min(100, Math.round(m.friendship / 255 * 100)) : null;

              const telemetryHtml = (m.nature || m.ivs || friendPct !== null || (m.moveNames && m.moveNames.length)) ? `
                <div class="sav-telemetry">
                  ${m.nature ? `<div><strong>Nature:</strong> ${esc(m.nature)}</div>` : ''}
                  ${m.ivs ? `<div><strong>IVs (HP/A/D/SA/SD/Sp):</strong> <span class="mono">${m.ivs.join('/')}</span></div>` : ''}
                  ${m.moveNames && m.moveNames.length ? `<div><strong>Chiêu từ .sav:</strong> ${esc(m.moveNames.join(' • '))}</div>` : ''}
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
                <div class="team-card" data-uid="${m.uid}">
                  <div class="team-card-head">
                    ${spriteHtml(m.id, m.name)}
                    <div style="flex:1;min-width:0">
                      <div style="display:flex;align-items:center;justify-content:space-between;gap:6px">
                        <strong style="font-family:var(--font-heading);font-size:15.5px">${esc(m.name)}</strong>
                        <button class="btn btn-danger btn-sm" data-remove-uid="${m.uid}" aria-label="Xóa ${esc(m.name)} khỏi team">${I.svg('x', 13)}</button>
                      </div>
                      <div class="pill-row" style="margin-top:5px">
                        ${m.types.map(t => typePill(t)).join('')}
                        ${overCap ? `<span class="meta-chip" style="color:var(--danger-ink);border-color:var(--danger-border)">${I.svg('alertTriangle', 12)} Vượt Cap ${cap}</span>` : ''}
                      </div>
                    </div>
                  </div>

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
                    <div class="small muted" style="margin-bottom:5px;font-weight:600">Hệ chiêu phủ thêm ngoài STAB:</div>
                    <div class="coverage-picker">
                      ${window.W2_TYPES.map(t => {
                        const isStab = m.types.includes(t);
                        const isPicked = (m.moveTypes || []).includes(t);
                        if (isStab) return '';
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
                </div>
              `;
            }).join('')}
          </div>
        `}
      </div>

      ${S.data.team.length > 0 ? `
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

        <div class="panel">
          <div class="panel-header">
            <h3 class="panel-title">${I.svg('swords', 16)} Độ Phủ Tấn Công (Đánh 2x+ được bao nhiêu hệ?)</h3>
            <span class="meta-chip mono">Phủ ${17 - uncoveredOff.length}/17 hệ</span>
          </div>
          ${uncoveredOff.length ? `
            <div class="small muted" style="margin-bottom:8px">Các hệ bạn <strong>chưa có chiêu đánh 2x</strong> (hãy cân nhắc bổ sung TM / Shard Move Tutor):</div>
            <div class="pill-row">${uncoveredOff.map(t => typePill(t, '', 'type-pill-lg')).join('')}</div>
          ` : `<div class="strategy-box" style="margin-bottom:0">${I.svg('checkCircle', 14)} Xuất sắc! Đội hình đã có đòn khắc hệ (2x+) lên toàn bộ 17 hệ Gen 5.</div>`}
        </div>
      ` : ''}
    `;
  }

  function bindTeamEvents() {
    const btnSample = document.getElementById('btnTeamSample');
    if (btnSample) btnSample.addEventListener('click', () => {
      S.loadSampleTeam();
      toast('Đã nạp team mẫu White 2!');
      render();
    });

    const btnClear = document.getElementById('btnTeamClear');
    if (btnClear) btnClear.addEventListener('click', () => {
      if (confirm('Xóa toàn bộ Pokémon khỏi Team hiện tại?')) {
        S.data.team = [];
        S.data.trainerMeta = null;
        S.save();
        render();
      }
    });

    const input = document.getElementById('teamAddInput');
    const dd = document.getElementById('teamAddDropdown');
    if (input && dd) {
      input.addEventListener('input', () => {
        const q = input.value;
        teamAddQuery = q;
        if (!q.trim()) { dd.style.display = 'none'; return; }
        const list = DB.searchLocal(q, 10);
        dd.innerHTML = list.map(p => `
          <button type="button" class="autocomplete-item" data-add-local="${esc(p.name)}">
            ${spriteHtml(p.id, p.name, 'sm')}
            <div>
              <strong>${esc(p.name)}</strong> <span class="small muted mono">#${p.id}</span>
              <div class="pill-row">${p.types.map(t => typePill(t)).join('')}</div>
            </div>
          </button>
        `).join('') + `
          <button type="button" class="autocomplete-item" data-add-api="1" style="color:var(--accent);font-weight:700">
            ${I.svg('globe', 15)} Tìm &amp; thêm "${esc(q.trim())}" từ PokéAPI
          </button>
        `;
        dd.style.display = 'block';

        dd.querySelectorAll('[data-add-local]').forEach(el => {
          el.addEventListener('click', () => {
            const p = DB.findLocal(el.dataset.addLocal);
            if (p) {
              const res = S.addToTeam(p);
              teamAddQuery = '';
              toast(res.ok ? `Đã thêm ${p.name} vào Team!` : res.msg);
              render();
            }
          });
        });

        const apiEl = dd.querySelector('[data-add-api]');
        if (apiEl) apiEl.addEventListener('click', () => doTeamApiAdd(input.value));
      });

      input.addEventListener('keydown', e => {
        if (e.key === 'Enter' && !e.isComposing && e.keyCode !== 229) {
          e.preventDefault();
          doTeamApiAdd(input.value);
        }
      });
    }

    const btnAdd = document.getElementById('btnTeamApiAdd');
    if (btnAdd) btnAdd.addEventListener('click', () => {
      doTeamApiAdd(document.getElementById('teamAddInput')?.value || '');
    });

    document.querySelectorAll('[data-remove-uid]').forEach(btn => {
      btn.addEventListener('click', () => {
        S.removeTeamMember(btn.dataset.removeUid);
        render();
      });
    });

    document.querySelectorAll('[data-level-uid]').forEach(inp => {
      inp.addEventListener('change', () => {
        S.updateTeamMember(inp.dataset.levelUid, { level: Math.max(1, Math.min(100, Number(inp.value) || 1)) });
        render();
      });
    });

    document.querySelectorAll('[data-ability-uid]').forEach(sel => {
      sel.addEventListener('change', () => {
        S.updateTeamMember(sel.dataset.abilityUid, { ability: sel.value });
        render();
      });
    });

    document.querySelectorAll('[data-toggle-move-uid]').forEach(btn => {
      btn.addEventListener('click', () => {
        const uid = btn.dataset.toggleMoveUid;
        const mt = btn.dataset.moveType;
        const m = S.data.team.find(x => x.uid === uid);
        if (!m) return;
        const cur = new Set(m.moveTypes || []);
        if (cur.has(mt)) cur.delete(mt);
        else cur.add(mt);
        S.updateTeamMember(uid, { moveTypes: [...cur] });
        render();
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
  // TAB 3: WHITE 2 ROUTE & TYPE FINDER (BY GYM PROGRESS)
  // ==========================================================================
  function renderRoutesTab() {
    const curStage = Number(S.data.currentStage);
    const scope = S.data.routeFilterScope || 'upto';
    const fType = S.data.routeFilterType || 'all';
    const q = (S.data.routeSearch || '').trim().toLowerCase();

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

    const caughtCount = Object.keys(S.data.caughtKeys).length;
    const curStageShort = (window.W2_STAGES.find(s => s.stage === curStage) || {}).short || `Stage ${curStage}`;

    return `
      <div class="panel filter-bar">
        <div class="panel-header" style="margin-bottom:0">
          <h2 class="panel-title">${I.svg('compass', 16)} Tìm Pokémon Đáng Bắt (Chuẩn Bản White 2)</h2>
          <span class="meta-chip mono">${I.svg('checkCircle', 13)} Đã đánh dấu: ${caughtCount}</span>
        </div>

        <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center">
          <div class="mode-switch" role="group" aria-label="Phạm vi tuyến đường">
            <button class="mode-btn ${scope === 'upto' ? 'active' : ''}" data-scope="upto" aria-pressed="${scope === 'upto'}">Từ đầu → ${esc(curStageShort)}</button>
            <button class="mode-btn ${scope === 'exact' ? 'active' : ''}" data-scope="exact" aria-pressed="${scope === 'exact'}">Mới mở (${esc(curStageShort)})</button>
            <button class="mode-btn ${scope === 'all' ? 'active' : ''}" data-scope="all" aria-pressed="${scope === 'all'}">Toàn bộ game</button>
          </div>
          <div style="flex:1;min-width:200px;max-width:300px">
            <input id="routeSearchInput" class="input" aria-label="Lọc theo tên Pokémon hoặc khu vực" placeholder="Lọc theo tên / khu vực..." value="${esc(S.data.routeSearch)}" />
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

      ${filtered.length === 0 ? `
        <div class="empty-state">
          Không có Pokémon hệ này trong phạm vi tiến độ bạn chọn. Hãy thử chuyển sang <strong>"Toàn bộ game"</strong> để xem khu vực nào sắp tới sẽ có nhé!
        </div>
      ` : `
        <div class="encounters-grid">
          ${filtered.map(e => {
            const key = `${e.stage}-${e.area}-${e.pokemonId}`;
            const isCaught = !!S.data.caughtKeys[key];
            const stInfo = window.W2_STAGES.find(s => s.stage === e.stage);
            return `
              <div class="encounter-card ${isCaught ? 'caught' : ''}">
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
                  </div>
                  <div class="small muted" style="margin-bottom:9px">${esc(e.note)}</div>
                  <div style="display:flex;gap:6px;flex-wrap:wrap">
                    <button class="btn btn-sm ${isCaught ? 'btn-primary' : ''}" data-toggle-caught="${esc(key)}" aria-pressed="${isCaught}">
                      ${I.svg(isCaught ? 'checkCircle' : 'circle', 13)} ${isCaught ? 'Đã bắt' : 'Đánh dấu bắt'}
                    </button>
                    <button class="btn btn-sm" data-enc-add="${esc(e.name)}">${I.svg('plus', 13)} Vào Team</button>
                  </div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      `}
    `;
  }

  function bindRoutesEvents() {
    document.querySelectorAll('[data-scope]').forEach(btn => {
      btn.addEventListener('click', () => {
        S.data.routeFilterScope = btn.dataset.scope;
        S.save();
        render();
      });
    });

    document.querySelectorAll('[data-route-type]').forEach(btn => {
      btn.addEventListener('click', () => {
        S.data.routeFilterType = btn.dataset.routeType;
        S.save();
        render();
      });
    });

    const inp = document.getElementById('routeSearchInput');
    if (inp) {
      inp.addEventListener('input', () => {
        S.data.routeSearch = inp.value;
        S.save();
        render();
        const el = document.getElementById('routeSearchInput');
        if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
      });
    }

    document.querySelectorAll('[data-toggle-caught]').forEach(btn => {
      btn.addEventListener('click', () => {
        S.toggleCaught(btn.dataset.toggleCaught);
        render();
      });
    });

    document.querySelectorAll('[data-enc-add]').forEach(btn => {
      btn.addEventListener('click', () => {
        const p = DB.findLocal(btn.dataset.encAdd);
        if (p) {
          const res = S.addToTeam(p);
          toast(res.ok ? `Đã thêm ${p.name} vào Team!` : res.msg);
          render();
        }
      });
    });
  }

  // ==========================================================================
  // TAB 4: GEN 5 TYPE CHART, ITEMS/STONES & SHARD MOVE TUTORS
  // ==========================================================================
  function renderGuidesTab() {
    const sub = S.data.activeGuideSubtab || 'typechart';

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
            <strong>${I.svg('lightbulb', 14)} Quy tắc Gen 5 (White 2):</strong> Chưa có hệ <strong>Tiên (Fairy)</strong> (Azumarill thuần Nước, Gardevoir thuần Tâm linh, Rồng chỉ sợ Băng &amp; Rồng). Hệ <strong>Thép (Steel)</strong> vẫn kháng <strong>Ma (½x)</strong> và <strong>Bóng tối (½x)</strong>.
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
            <h3 class="panel-title">${I.svg('grid', 16)} Bảng Khắc Hệ Đầy Đủ 17×17 (Hàng = Hệ Đánh, Cột = Hệ Đỡ)</h3>
          </div>
          <div class="chart-scroll">
            <table class="type-table mono">
              <thead>
                <tr>
                  <th>Đánh \\ Đỡ</th>
                  ${window.W2_TYPES.map(t => `<th style="background:${window.W2_TYPE_META[t].bg};color:#fff">${esc(window.W2_TYPE_META[t].vi.slice(0, 4))}</th>`).join('')}
                </tr>
              </thead>
              <tbody>
                ${window.W2_TYPES.map(atk => `
                  <tr>
                    <th style="background:${window.W2_TYPE_META[atk].bg};color:#fff;text-align:left;padding-left:6px;font-family:var(--font-body)">${esc(window.W2_TYPE_META[atk].vi)}</th>
                    ${window.W2_TYPES.map(def => {
                      const m = TC.getSingleMult(atk, def);
                      if (m === 2) return `<td class="cell-2">2</td>`;
                      if (m === 0.5) return `<td class="cell-05">½</td>`;
                      if (m === 0) return `<td class="cell-0">0</td>`;
                      return `<td class="muted">·</td>`;
                    }).join('')}
                  </tr>
                `).join('')}
              </tbody>
            </table>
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
              const unlocked = it.stage <= Number(S.data.currentStage);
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
      btn.addEventListener('click', () => {
        guideItemFilter = btn.dataset.itemCat;
        render();
      });
    });
  }

  // ==========================================================================
  // .SAV FILE LOADER (SHARED BY BUTTON & DRAG-AND-DROP)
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
            moveTypes: nonStabMoves,
            moveNames: pm.moveNames || [],
            nature: pm.nature || '',
            friendship: pm.friendship,
            ivs: pm.ivs
          });
        }
      }
      S.data.trainerMeta = {
        trainerName: parsed.trainerName,
        playtime: parsed.playtime,
        money: parsed.money,
        badgeCount: parsed.badgeCount
      };
      S.data.currentStage = parsed.suggestedStage;
      const nextBoss = window.W2_BOSSES.find(b => b.stage === parsed.suggestedStage);
      if (nextBoss) {
        S.data.selectedBossId = nextBoss.id;
        S.data.selectedBossSlot = 0;
      }
      S.save();
      toast(`Đã nạp save "${parsed.trainerName}" (${parsed.badgeCount} huy hiệu • ${S.data.team.length} Pokémon)!`);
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
      const matchingBoss = window.W2_BOSSES.find(b => b.stage === newStage);
      if (matchingBoss) {
        S.data.selectedBossId = matchingBoss.id;
        S.data.selectedBossSlot = 0;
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
      render();
      toast(S.data.compactMode ? 'Đã bật chế độ Cột hẹp (đặt cạnh giả lập)' : 'Đã chuyển về chế độ Toàn màn hình');
    });

    document.getElementById('btnThemeToggle').addEventListener('click', () => {
      S.data.theme = S.data.theme === 'light' ? 'dark' : 'light';
      S.save();
      render();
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
        try {
          S.importJson(reader.result);
          toast('Đã khôi phục Team & tiến độ từ JSON!');
          render();
        } catch (err) {
          toast('Lỗi nạp file: ' + err.message);
        }
      };
      reader.readAsText(file);
      e.target.value = '';
    });

    // Global Drag & Drop for .sav files
    const overlay = document.getElementById('dropOverlay');
    let dragDepth = 0;
    window.addEventListener('dragenter', e => {
      if (e.dataTransfer && Array.from(e.dataTransfer.types || []).includes('Files')) {
        dragDepth++;
        overlay.classList.add('active');
        overlay.setAttribute('aria-hidden', 'false');
      }
    });
    window.addEventListener('dragover', e => {
      e.preventDefault();
    });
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
        document.querySelectorAll('.autocomplete-list').forEach(el => {
          el.style.display = 'none';
        });
      }
    });

    // Keyboard shortcuts: 1-4 tabs, / search, Esc close dropdowns
    document.addEventListener('keydown', e => {
      const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : '';
      const isTyping = tag === 'input' || tag === 'textarea' || tag === 'select';

      if (e.key === 'Escape') {
        document.querySelectorAll('.autocomplete-list').forEach(el => {
          el.style.display = 'none';
        });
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
})();
