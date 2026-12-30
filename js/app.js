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
  const MA = window.W2MoveAdvisor;
  const MD = window.W2MoveDex;
  const AB = window.W2AbilityDB;
  const EV = window.W2EvoDB;
  const I = window.W2Icons;

  const FRIENDSHIP_EVO_IDS = new Set([42, 133, 298, 447, 527, 541]);

  const W2_NATURES_LIST = [
    'Hardy', 'Lonely (+Atk -Def)', 'Brave (+Atk -Spe)', 'Adamant (+Atk -SpA)', 'Naughty (+Atk -SpD)',
    'Bold (+Def -Atk)', 'Docile', 'Relaxed (+Def -Spe)', 'Impish (+Def -SpA)', 'Lax (+Def -SpD)',
    'Timid (+Spe -Atk)', 'Hasty (+Spe -Def)', 'Serious', 'Jolly (+Spe -SpA)', 'Naive (+Spe -SpD)',
    'Modest (+SpA -Atk)', 'Mild (+SpA -Def)', 'Quiet (+SpA -Spe)', 'Bashful', 'Rash (+SpA -SpD)',
    'Calm (+SpD -Atk)', 'Gentle (+SpD -Def)', 'Sassy (+SpD -Spe)', 'Careful (+SpD -SpA)', 'Quirky'
  ];

  const W2_COMMON_ITEMS = [
    'Leftovers', 'Eviolite', 'Life Orb', 'Focus Sash', 'Air Balloon', 'Expert Belt',
    'Muscle Band', 'Wise Glasses', 'Choice Band', 'Choice Specs', 'Choice Scarf',
    'Rocky Helmet', 'Shell Bell', 'Sitrus Berry', 'Lum Berry', 'White Herb',
    'Scope Lens', 'Wide Lens', 'Quick Claw', 'Silk Scarf', 'Charcoal', 'Mystic Water',
    'Miracle Seed', 'Magnet', 'Soft Sand', 'NeverMeltIce', 'Black Belt', 'BlackGlasses',
    'Spell Tag', 'Sharp Beak', 'Hard Stone', 'Metal Coat', 'Poison Barb', 'Dragon Fang',
    'SilverPowder', 'TwistedSpoon', 'Soothe Bell', 'Lucky Egg', 'Exp. Share', 'Amulet Coin'
  ];

  let guideCheckTypes = ['dragon', 'ground'];
  let guideItemFilter = 'all';
  let guideTmScope = 'all'; // 'all' | 'unlocked' | 'postgame'
  let guideTmType = 'all';
  let guideAbilitySearch = '';
  let guideAbilityCat = 'all'; // 'all' | 'atk' | 'def' | 'spd' | 'util'
  let guideMoveSearch = '';
  let guideMoveType = 'all';
  let guideMoveCat = 'all'; // 'all' | 'phys' | 'spec' | 'stat'
  let guideMoveSort = 'power'; // 'power' | 'name' | 'acc'
  let guideMoveLimit = 60;
  let wildSearchQuery = '';
  let wildAbilityOverride = null;
  let bossFormPreview = null;
  let movesetActiveTab = 'level'; // 'level' | 'tm' | 'tutor'
  let movesetStrongOnly = false;
  let teamAddQuery = '';
  let pcBoxSearch = '';
  let pcBoxFilter = 'all';
  const expandedTeamUids = new Set();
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
    return S.data.team.filter(m => !m.isEgg && !(S.data.nuzlockeMode && m.fainted));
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
  // COMPACT STATUS STRIP (1-LINE SUMMARY — INDEPENDENT PARTIAL UPDATE TARGET)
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
    const lvlColor = lvlDiff !== null && lvlDiff < -3 ? 'var(--warn-ink)' : 'var(--ink-primary)';

    const hasTeam = activeTeam.length > 0;
    const holesColor = !hasTeam ? 'var(--ink-muted)' : (holes.length ? 'var(--danger-ink)' : 'var(--good-ink)');
    const holesTitle = !hasTeam
      ? 'Thêm Pokémon vào Team để phân tích lỗ hổng phòng thủ'
      : (holes.length ? 'Lỗ hổng: ' + holes.map(t => window.W2_TYPE_META[t].vi).join(', ') : 'Phòng thủ cân bằng');

    return `
      <section class="status-strip" aria-label="Tổng quan nhanh đội hình và tiến độ">
        <div class="status-item">
          <span class="status-label">${tm ? esc(tm.trainerName) : 'Huy hiệu'}</span>
          <strong class="mono">${earnedBadges}/8</strong>
          <span class="badge-pips" aria-label="Đã đạt ${earnedBadges} trên 8 huy hiệu">${pips}</span>
          ${S.data.bossMode === 'challenge' ? '<span class="status-flag danger">Challenge</span>' : ''}
        </div>

        <span class="status-sep" aria-hidden="true"></span>

        <div class="status-item" title="${hasTeam ? `Level trung bình đội hình so với Level Cap ${cap}` : 'Kéo thả file .sav hoặc thêm Pokémon ở Tab Team'}">
          <span class="status-label">Level TB</span>
          <strong class="mono" style="color:${lvlColor}">${hasTeam ? `Lv.${avgLvl}` : '—'}</strong>
          <span class="small muted mono">/ Cap ${cap}</span>
        </div>

        <span class="status-sep" aria-hidden="true"></span>

        <div class="status-item" title="${esc(holesTitle)}">
          <span class="status-label">Lỗ hổng hệ</span>
          <strong class="mono" style="color:${holesColor}">${hasTeam ? holes.length : '—'}</strong>
          ${hasTeam && holes.length ? `<span class="small muted status-hide-xs">(${holes.slice(0, 2).map(t => window.W2_TYPE_META[t].vi).join(', ')})</span>` : ''}
        </div>

        <span class="status-sep" aria-hidden="true"></span>

        <div class="status-item" title="${hasTeam ? `Đội hình hiện đánh 2x+ lên ${17 - uncoveredOff.length}/17 hệ Gen 5` : 'Thêm Pokémon vào Team để đo độ phủ tấn công'}">
          <span class="status-label">Phủ 2x</span>
          <strong class="mono" style="color:${hasTeam ? 'var(--ink-primary)' : 'var(--ink-muted)'}">${hasTeam ? `${17 - uncoveredOff.length}/17` : '—'}</strong>
          ${hasTeam ? '<span class="small muted status-hide-xs">hệ</span>' : ''}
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
          const firstLocal = listEl.querySelector('[data-ac-local]');
          if (visible && firstLocal) {
            firstLocal.click();
          } else {
            listEl.style.display = 'none';
            onPickApi(inputEl.value);
          }
        }
      }
    });
  }

  function renderOnboardingBannerHtml() {
    if (S.data.team.length > 0 || S.data.dismissedOnboarding) return '';
    if (S.data.activeTab !== 'battle' && S.data.activeTab !== 'team') return '';
    const starters = [
      { key: 'snivy', id: 495, name: 'Snivy', vi: 'Hệ Cỏ' },
      { key: 'tepig', id: 498, name: 'Tepig', vi: 'Hệ Lửa' },
      { key: 'oshawott', id: 501, name: 'Oshawott', vi: 'Hệ Nước' }
    ];
    return `
      <section class="onboarding-banner" id="onboardingBanner" aria-label="Bắt đầu nhanh">
        <div class="onboarding-head">
          <div>
            <h2 class="onboarding-title">${I.svg('sparkles', 16)} Chào mừng đến với Unova Tactical Dex (Pokémon White 2)</h2>
            <div class="small muted" style="margin-top:3px">Soi khắc hệ chuẩn 17 hệ Gen 5, lập kế hoạch đánh 25 Boss, gợi ý chiêu học &amp; đọc thẳng file save <code>.sav</code>. Chọn 1 trong 2 cách để bắt đầu ngay:</div>
          </div>
          <button type="button" class="icon-btn" id="btnDismissOnboarding" aria-label="Ẩn bảng chào mừng" title="Ẩn hướng dẫn này">${I.svg('x', 15)}</button>
        </div>
        <div class="onboarding-paths">
          <div class="onboarding-path-card">
            <div class="small" style="font-weight:700;color:var(--ink-primary)">Cách 1 · Bắt đầu tay (chọn Starter của bạn)</div>
            <div class="starter-pick-row">
              ${starters.map(st => `
                <button type="button" class="starter-pick-btn" data-onboard-starter="${st.key}" data-onboard-name="${st.name}">
                  <img src="${DB.getSpriteUrl(st.id, st.name)}" alt="" width="24" height="24" />
                  <span>${st.name}</span>
                  <span class="small muted">(${st.vi})</span>
                </button>
              `).join('')}
            </div>
            <div class="small muted">Tự thêm Starter Lv.5 vào Team, chỉnh đội hình Rival Hugh khớp Starter &amp; sẵn sàng đấu Gym 1 Cheren.</div>
          </div>
          <div class="onboarding-path-card">
            <div class="small" style="font-weight:700;color:var(--ink-primary)">Cách 2 · Có sẵn file save White 2 (.sav / .dsv)</div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">
              <button type="button" class="btn btn-primary btn-sm" id="btnOnboardSav">${I.svg('gamepad', 14)} Chọn file .sav / .dsv</button>
              <button type="button" class="btn btn-sm" id="btnOnboardWifi">${I.svg('wifi', 13)} Đồng bộ Wi-Fi DSi</button>
              <button type="button" class="btn btn-sm" id="btnOnboardSavGuide">${I.svg('helpCircle', 13)} Cách lấy .sav?</button>
              <button type="button" class="btn btn-sm" id="btnOnboardSample">${I.svg('zap', 13)} Dùng thử team mẫu</button>
            </div>
            <div class="small muted">Tự giải mã 6 Pokémon, 4 chiêu thật, IV/EV, Friendship, số Huy hiệu &amp; toàn bộ 24 PC Boxes (chỉ đọc).</div>
          </div>
        </div>
      </section>
    `;
  }

  function applySampleTeamShowcase() {
    S.loadSampleTeam();
    S.data.trainerMeta = null;
    S.data.currentStage = 5;
    S.data.selectedBossId = 'gym5-clay';
    S.data.selectedBossSlot = 0;
    S.data.bossGroupFilter = 'gym';
    S.data.dismissedOnboarding = true;
    S.save();
    toast('Đã nạp team mẫu giữa game (Gym 5 Clay · Cap Lv.33) để bạn trải nghiệm ngay!');
    render();
  }

  function bindOnboardingEvents() {
    const btnDismiss = document.getElementById('btnDismissOnboarding');
    if (btnDismiss) {
      btnDismiss.addEventListener('click', () => {
        S.data.dismissedOnboarding = true;
        S.save();
        const el = document.getElementById('onboardingBanner');
        if (el) el.remove();
      });
    }
    document.querySelectorAll('[data-onboard-starter]').forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.onboardStarter;
        const name = btn.dataset.onboardName;
        const p = DB.findLocal(name);
        if (!p) return;
        S.data.playerStarter = key;
        S.data.currentStage = 1;
        S.data.selectedBossId = 'gym1-cheren';
        S.data.selectedBossSlot = 0;
        S.data.bossGroupFilter = 'gym';
        S.data.dismissedOnboarding = true;
        S.addToTeam(p, { level: 5 });
        S.data.activeTab = 'team';
        S.save();
        toast(`Đã chọn Starter ${name} (Lv.5) & đặt tiến độ về Gym 1 Cheren!`);
        render();
      });
    });
    const btnSav = document.getElementById('btnOnboardSav');
    if (btnSav) btnSav.addEventListener('click', () => document.getElementById('savFileInput')?.click());
    const btnWifi = document.getElementById('btnOnboardWifi');
    if (btnWifi) btnWifi.addEventListener('click', () => openDsiSyncModal('wifi'));
    const btnGuide = document.getElementById('btnOnboardSavGuide');
    if (btnGuide) btnGuide.addEventListener('click', () => openHelpModal());
    const btnSamp = document.getElementById('btnOnboardSample');
    if (btnSamp) {
      btnSamp.addEventListener('click', () => applySampleTeamShowcase());
    }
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

    root.innerHTML = `<div id="telemetrySlot">${renderTelemetryHtml()}</div>${renderOnboardingBannerHtml()}<div id="tabBodySlot">${tabHtml}</div>`;
    bindOnboardingEvents();

    if (S.data.activeTab === 'battle') bindBattleEvents();
    else if (S.data.activeTab === 'team') bindTeamEvents();
    else if (S.data.activeTab === 'routes') bindRoutesEvents();
    else bindGuidesEvents();
  }

  // ==========================================================================
  // TAB 1: BATTLE HELPER, BOSS BATTLE PLAN MATRIX & SPEED CHECK
  // ==========================================================================
  function getEffectiveSelectedBoss() {
    const raw = window.W2_BOSSES.find(b => b.id === S.data.selectedBossId) || window.W2_BOSSES[0];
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
        spriteId: p.spriteId || null,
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
    if (bossFormPreview && bossFormPreview.id === mon.id) {
      return {
        ...mon,
        spriteId: bossFormPreview.spriteId || null,
        name: bossFormPreview.name,
        types: bossFormPreview.types,
        ability: (bossFormPreview.abilities && bossFormPreview.abilities[0]) || mon.ability,
        stats: bossFormPreview.stats || mon.stats || (dex ? dex.stats : null),
        evo: bossFormPreview.evo || (dex ? dex.evo : null),
        build: bossFormPreview.build || (dex ? dex.build : null),
        isWild: false,
        isFormPreview: true,
        bossOriginalName: mon.name,
        boss
      };
    }
    return {
      ...mon,
      stats: mon.stats || (dex ? dex.stats : null),
      evo: dex ? dex.evo : null,
      build: dex ? dex.build : null,
      isWild: false,
      isFormPreview: false,
      boss
    };
  }

  function renderEvoNodeHtml(node, currentId, teamUid = null) {
    const p = DB.findLocal(String(node.id));
    if (!p) return '';
    const isCur = Number(node.id) === Number(currentId);
    const numStr = '#' + String(p.id).padStart(4, '0');
    const url = DB.getSpriteUrl(p.id, p.name);
    const arrowSvg = `<svg class="ico" width="22" height="14" viewBox="0 0 24 14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="2" y1="7" x2="21" y2="7"/><polyline points="15 2 21 7 15 12"/></svg>`;

    const actionAttrs = teamUid
      ? (isCur
        ? `disabled aria-current="true" title="${esc(p.name)} (dạng hiện tại trong team)"`
        : `data-team-evolve-uid="${esc(teamUid)}" data-evolve-target="${p.id}" title="Bấm để tiến hóa / chuyển thẳng sang ${esc(p.name)} (giữ nguyên Lv, chiêu, Nature & vật phẩm)"`)
      : `data-evo-inspect="${p.id}" title="${isCur ? `${esc(p.name)} (đang xem)` : `Bấm để soi hệ & chỉ số của ${esc(p.name)}`}"`;

    const selfHtml = `
      <button type="button" class="evo-node ${isCur ? 'current' : ''}" ${actionAttrs}>
        <div class="evo-sprite">
          <img src="${url}" alt="${esc(p.name)}" width="56" height="56" loading="lazy" />
        </div>
        <div class="evo-num mono">${numStr}</div>
        <div class="evo-name">${esc(p.name)}</div>
        <div class="evo-types">${p.types.map(t => typePill(t)).join('')}</div>
      </button>
    `;

    if (!node.children || node.children.length === 0) {
      return selfHtml;
    }

    if (node.children.length === 1) {
      const child = node.children[0];
      return `
        <div class="evo-tree">
          ${selfHtml}
          <div class="evo-step">
            <div class="evo-arrow">${arrowSvg}</div>
            <div class="evo-cond">(${esc(child.cond)})</div>
          </div>
          ${renderEvoNodeHtml(child, currentId, teamUid)}
        </div>
      `;
    }

    return `
      <div class="evo-tree">
        ${selfHtml}
        <div class="evo-branches">
          ${node.children.map(child => `
            <div class="evo-branch-row">
              <div class="evo-step">
                <div class="evo-arrow">${arrowSvg}</div>
                <div class="evo-cond">(${esc(child.cond)})</div>
              </div>
              ${renderEvoNodeHtml(child, currentId, teamUid)}
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  function renderEvolutionChartHtml(speciesId, compact = false, extraNote = '', teamUid = null) {
    if (!EV || !speciesId) return '';
    const hasEvo = EV.hasEvolution(speciesId);
    const tree = hasEvo ? EV.getTree(speciesId) : null;
    const p = DB.findLocal(String(speciesId));
    const pName = p ? p.name : `#${speciesId}`;

    if (!hasEvo) {
      const cleanNote = String(extraNote || '').replace(/^Không tiến hóa\s*[-–—]?\s*/i, '').replace(/^\((.+)\)$/, '$1').trim();
      return `
        <div class="evo-chart-section ${compact ? 'evo-chart-compact' : ''}">
          <div class="panel-header" style="margin-bottom:6px">
            <h3 class="panel-title" style="font-size:${compact ? '12.5px' : '14.5px'}">${I.svg('dna', compact ? 13 : 15)} Chuỗi Tiến Hóa</h3>
          </div>
          <div class="evo-none-note">${esc(pName)} không tiến hóa.${cleanNote ? ` <span style="color:var(--ink-secondary)">${esc(cleanNote)}</span>` : ''}</div>
        </div>
      `;
    }

    return `
      <div class="evo-chart-section ${compact ? 'evo-chart-compact' : ''}">
        <div class="panel-header" style="margin-bottom:6px">
          <h3 class="panel-title" style="font-size:${compact ? '12.5px' : '14.5px'}">${I.svg('dna', compact ? 13 : 15)} Chuỗi Tiến Hóa (Chuẩn White 2)</h3>
          <span class="small muted">${teamUid ? 'Bấm vào dạng bất kỳ để tiến hóa / đổi trực tiếp' : 'Bấm vào từng dạng để soi hệ'}</span>
        </div>
        <div class="evo-chart-scroll">
          ${renderEvoNodeHtml(tree, speciesId, teamUid)}
        </div>
        ${extraNote ? `<div class="small muted" style="margin-top:4px"><strong style="color:var(--ink-secondary)">Mẹo White 2:</strong> ${esc(extraNote)}</div>` : ''}
      </div>
    `;
  }

  function bindEvoInspectButtons(container = document) {
    container.querySelectorAll('[data-evo-inspect]').forEach(btn => {
      btn.addEventListener('click', () => {
        const p = DB.findLocal(btn.dataset.evoInspect);
        if (!p) return;
        S.data.activeTab = 'battle';
        S.data.battleMode = 'wild';
        S.data.customEnemy = p;
        wildSearchQuery = p.name;
        wildAbilityOverride = (p.abilities && p.abilities[0]) || '';
        bossFormPreview = null;
        S.save();
        render();
        const detail = document.getElementById('enemyDetailSlot');
        if (detail) detail.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
  }

  function renderMovesetTableHtml(view, tab, strongOnly) {
    const catLabel = c => c === 'phys' ? 'Vật lý' : (c === 'spec' ? 'Đặc biệt' : 'Hỗ trợ');
    const tierBadge = t => t === 'top'
      ? `<span class="mv-tier-badge top" title="Nằm trong Bộ 4 chiêu đề xuất mạnh nhất">Đề xuất</span>`
      : (t === 'good' ? `<span class="mv-tier-badge good" title="Chiêu mạnh, dùng tốt trong White 2">Mạnh</span>` : '');

    if (tab === 'level') {
      const rows = strongOnly ? view.levelUp.filter(r => r.tier) : view.levelUp;
      if (!rows.length) return `<div class="empty-state" style="padding:14px">Không có chiêu lên cấp nào khớp bộ lọc.</div>`;
      return `
        <div class="moveset-table-scroll">
          <table class="moveset-table">
            <thead>
              <tr><th>Cấp</th><th>Chiêu thức</th><th>Hệ</th><th>Loại</th><th>BP</th><th>Acc</th></tr>
            </thead>
            <tbody>
              ${rows.map(r => `
                <tr class="${r.tier === 'top' ? 'row-top-move' : ''}">
                  <td class="mono muted">${r.lv <= 1 ? 'Lv.1' : `Lv.${r.lv}`}</td>
                  <td><button type="button" class="move-link-btn" data-inspect-move="${r.id}">${esc(r.name)}</button>${r.isStab ? ' <span class="stab-tag">STAB</span>' : ''}${tierBadge(r.tier)}</td>
                  <td>${typePill(r.type)}</td>
                  <td><span class="mv-cat-pill ${r.category}">${catLabel(r.category)}</span></td>
                  <td class="mono">${r.bp || '—'}</td>
                  <td class="mono muted">${r.acc ? `${r.acc}%` : '—'}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `;
    }

    if (tab === 'tm') {
      const rows = strongOnly ? view.tm.filter(r => r.tier) : view.tm;
      if (!rows.length) return `<div class="empty-state" style="padding:14px">${strongOnly ? 'Chưa có TM/HM nổi bật nào (bấm tắt lọc để xem toàn bộ).' : 'Pokémon này không học được TM/HM nào.'}</div>`;
      return `
        <div class="moveset-table-scroll">
          <table class="moveset-table">
            <thead>
              <tr><th>Mã</th><th>Chiêu thức</th><th>Hệ</th><th>Loại</th><th>BP</th><th>Vị trí / Tiến độ</th></tr>
            </thead>
            <tbody>
              ${rows.map(r => `
                <tr class="${r.tier === 'top' ? 'row-top-move' : ''}">
                  <td class="mono"><strong>${esc(r.code)}</strong></td>
                  <td><button type="button" class="move-link-btn" data-inspect-move="${r.id}">${esc(r.name)}</button>${r.isStab ? ' <span class="stab-tag">STAB</span>' : ''}${tierBadge(r.tier)}</td>
                  <td>${typePill(r.type)}</td>
                  <td><span class="mv-cat-pill ${r.category}">${catLabel(r.category)}</span></td>
                  <td class="mono">${r.bp || '—'}</td>
                  <td class="mv-where-cell">${r.where ? `${esc(r.where)}${r.unlockedNow ? ' <strong style="color:var(--good-ink)">(Lấy được)</strong>' : (r.stage ? ` (St.${r.stage})` : '')}` : 'TM White 2'}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `;
    }

    const rows = strongOnly ? view.tutor.filter(r => r.tier) : view.tutor;
    if (!rows.length) return `<div class="empty-state" style="padding:14px">${strongOnly ? 'Không có chiêu Move Tutor nổi bật khớp bộ lọc.' : 'Không có chiêu Move Tutor đổi Shard nào.'}</div>`;
    return `
      <div class="moveset-table-scroll">
        <table class="moveset-table">
          <thead>
            <tr><th>Chi phí</th><th>Chiêu thức</th><th>Hệ</th><th>Loại</th><th>BP</th><th>Thành phố</th></tr>
          </thead>
          <tbody>
            ${rows.map(r => `
              <tr class="${r.tier === 'top' ? 'row-top-move' : ''}">
                <td class="mono"><strong>${esc(r.costBadge)}</strong></td>
                <td><button type="button" class="move-link-btn" data-inspect-move="${r.id}">${esc(r.name)}</button>${r.isStab ? ' <span class="stab-tag">STAB</span>' : ''}${tierBadge(r.tier)}</td>
                <td>${typePill(r.type)}</td>
                <td><span class="mv-cat-pill ${r.category}">${catLabel(r.category)}</span></td>
                <td class="mono">${r.bp || '—'}</td>
                <td class="mv-where-cell">${esc(r.where)}${r.unlockedNow ? ' <strong style="color:var(--good-ink)">(Mở rồi)</strong>' : ` (St.${r.stage})`}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;
  }

  function renderPokemonMovesetSection(enemy) {
    if (!MA || !enemy) return '';
    const view = MA.getLearnsetView(enemy, S.data.currentStage);
    if (!view) return '';
    const catLabel = c => c === 'phys' ? 'Vật lý' : (c === 'spec' ? 'Đặc biệt' : 'Hỗ trợ');

    return `
      <div class="moveset-section" id="pokemonMovesetSection">
        <div class="panel-header" style="margin-bottom:8px">
          <h3 class="panel-title" style="font-size:14.5px">${I.svg('sparkles', 15)} Đề Xuất Chiêu Mạnh &amp; Bảng Chiêu (White 2)</h3>
          <span class="small muted">Khớp Vật lý/Đặc biệt &amp; STAB Gen 5</span>
        </div>

        ${view.recommended.length ? `
          <div class="best-moves-grid" id="bestMovesetGrid">
            ${view.recommended.map(r => `
              <div class="best-move-card">
                <div class="best-move-top">
                  <div style="display:flex;align-items:center;gap:5px;flex-wrap:wrap">
                    <strong>${esc(r.name)}</strong>
                    ${typePill(r.type)}
                    ${r.isStab ? `<span class="stab-tag">STAB</span>` : ''}
                  </div>
                  <span class="lvl-badge">${esc(r.sourceBadge)}</span>
                </div>
                <div class="small muted">
                  <span class="mv-cat-pill ${r.category}">${catLabel(r.category)}</span>
                  ${r.bp ? ` · <span class="mono">${r.bp} BP</span>` : ''}
                  · ${esc(r.sourceWhere)}${r.unlockedNow ? ` <strong style="color:var(--good-ink)">(Lấy được ngay)</strong>` : ''}
                </div>
                <div class="small" style="color:var(--ink-secondary)">${esc(r.reason)}</div>
              </div>
            `).join('')}
          </div>
        ` : ''}

        <details class="collapsible-panel" id="movesetDetailsBox" style="margin-top:6px;border-top:none;padding-top:0" ${enemy.isWild ? 'open' : ''}>
          <summary class="collapsible-summary">
            <span>Bảng chiêu Lên cấp (${view.levelUp.length}) · TM/HM (${view.tm.length}) · Move Tutor (${view.tutor.length})</span>
          </summary>
          <div class="collapsible-body">
            <div class="moveset-controls">
              <div class="mode-switch" role="group" aria-label="Nguồn học chiêu">
                <button type="button" class="mode-btn ${movesetActiveTab === 'level' ? 'active' : ''}" data-ms-tab="level" aria-pressed="${movesetActiveTab === 'level'}">Lên cấp (${view.levelUp.length})</button>
                <button type="button" class="mode-btn ${movesetActiveTab === 'tm' ? 'active' : ''}" data-ms-tab="tm" aria-pressed="${movesetActiveTab === 'tm'}">TM / HM (${view.tm.length})</button>
                <button type="button" class="mode-btn ${movesetActiveTab === 'tutor' ? 'active' : ''}" data-ms-tab="tutor" aria-pressed="${movesetActiveTab === 'tutor'}">Tutor (${view.tutor.length})</button>
              </div>
              <button type="button" class="btn btn-sm ${movesetStrongOnly ? 'btn-primary' : ''}" id="btnMsStrongOnly" aria-pressed="${movesetStrongOnly}">
                ${I.svg('sparkles', 12)} Chỉ chiêu mạnh
              </button>
            </div>
            <div id="movesetTableSlot">${renderMovesetTableHtml(view, movesetActiveTab, movesetStrongOnly)}</div>
          </div>
        </details>
      </div>
    `;
  }

  function renderMoveRecRowHtml(m, rec, curStage) {
    const atkSet = new Set(TC.getActualAttackTypes(m).types);
    const alreadyHasType = !rec.isSetup && atkSet.has(rec.type);
    const catLbl = rec.category === 'phys' ? 'Vật lý' : (rec.category === 'spec' ? 'Đặc biệt' : 'Buff');
    return `
      <div class="move-rec-row">
        <div class="move-rec-main">
          <div class="move-rec-top">
            <strong>${esc(rec.name)}</strong>
            ${typePill(rec.type)}
            <span class="small muted">${catLbl}${rec.bp ? ` · <span class="mono">${rec.bp} BP</span>` : ''}</span>
            ${rec.isStab ? `<span class="stab-tag">STAB</span>` : ''}
          </div>
          <div class="small muted">
            <strong style="color:var(--ink-secondary)">${esc(rec.sourceBadge)}</strong> · ${esc(rec.sourceWhere)}
            ${rec.unlockStage > curStage ? `<span class="stage-future-tag">Mở ở Stage ${rec.unlockStage}</span>` : ''}
          </div>
          <div class="small" style="color:var(--ink-secondary)">${esc(rec.reason)}</div>
        </div>
        ${!rec.isSetup && !alreadyHasType ? `
          <button type="button" class="btn btn-sm" data-sim-move-uid="${m.uid}" data-sim-move-type="${rec.type}" data-sim-move-name="${esc(rec.name)}" title="Giả lập đã học chiêu hệ này để tính lại Ma trận &amp; Độ phủ">
            ${I.svg('plus', 12)} Giả lập
          </button>
        ` : ''}
      </div>
    `;
  }

  function renderGymMoveAdvisorPanel(boss, showBossPicker = false) {
    if (!MA || !boss) return '';
    const activeTeam = getActiveCombatTeam();
    if (activeTeam.length === 0) return '';
    const curStage = Number(S.data.currentStage);
    const teamRecs = MA.recommendForTeam(activeTeam, boss, curStage);
    if (!teamRecs.length) return '';

    const upgradeCount = teamRecs.filter(r => r.status === 'upgrade' && r.recommendations.length > 0).length;
    const statusMeta = {
      upgrade: { label: 'Nên bổ sung', cls: 'warn' },
      ready:   { label: 'Đủ chiêu tốt', cls: 'great' },
      bench:   { label: 'Nên dự bị', cls: 'danger' }
    };

    const pickerHtml = showBossPicker ? `
      <div class="plan-boss-picker">
        <label for="teamAdvisorBossSelect" class="small muted" style="font-weight:600;white-space:nowrap">Mục tiêu:</label>
        <select id="teamAdvisorBossSelect" class="select select-compact" aria-label="Chọn Gym hoặc Boss cần chuẩn bị chiêu">
          ${window.W2_BOSSES.map(b => `<option value="${b.id}" ${b.id === boss.id ? 'selected' : ''}>${esc(b.category)} — ${esc(b.name)}</option>`).join('')}
        </select>
      </div>
    ` : `<span class="small muted">${upgradeCount ? `${upgradeCount}/${teamRecs.length} con có chiêu nâng cấp` : 'Cả đội đã có bộ chiêu ổn'} · Chuẩn B2W2</span>`;

    return `
      <div class="panel" id="gymMoveAdvisorPanel" style="margin-bottom:16px">
        <div class="panel-header">
          <div>
            <h3 class="panel-title">${I.svg('sparkles', 16)} Chiêu Nên Học Đánh ${esc(boss.name)}</h3>
            <div class="small muted" style="margin-top:2px">Lọc đúng bộ chiêu hợp lệ bản White 2 (Lên cấp · TM/HM · Move Tutor) khớp Vật lý/Đặc biệt &amp; tiến độ Stage ${Math.max(curStage, boss.stage)}</div>
          </div>
          ${pickerHtml}
        </div>

        <div class="two-col-grid">
          ${teamRecs.map(item => {
            const m = item.member;
            const st = statusMeta[item.status] || statusMeta.ready;
            return `
              <div class="move-advisor-card">
                <div class="move-advisor-head">
                  <div class="move-advisor-id">
                    ${spriteHtml(m.spriteId || m.id, m.name, 'sm')}
                    <div style="min-width:0">
                      <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
                        <strong>${esc(m.name)}</strong>
                        <span class="small muted mono">Lv.${m.level || '?'}</span>
                      </div>
                      <div class="pill-row" style="margin-top:2px">${m.types.map(t => typePill(t)).join('')}</div>
                    </div>
                  </div>
                  <span class="verdict-tag ${st.cls}" style="font-size:10.5px;padding:2px 8px">${st.label}</span>
                </div>

                ${item.currentGoodMoves.length ? `
                  <div class="small" style="color:var(--good-ink)">
                    <strong>Đã có chiêu khắc:</strong> ${item.currentGoodMoves.map(g => `${esc(g.name)} (${g.bp} BP)`).join(' · ')}
                  </div>
                ` : ''}

                ${item.recommendations.length ? `
                  <div class="move-rec-list">
                    ${item.recommendations.map(rec => renderMoveRecRowHtml(m, rec, curStage)).join('')}
                  </div>
                ` : `
                  <div class="small muted">
                    ${item.status === 'bench'
                      ? `Bất lợi hệ trước ${esc(boss.name)} — nên để dự bị, ưu tiên dồn TM/Shard cho con khác.`
                      : `Bộ chiêu hiện tại đã đủ tốt cho trận ${esc(boss.name)}.`}
                  </div>
                `}

                ${item.replaceHint && item.recommendations.length ? `
                  <div class="small muted">Gợi ý thay cho ô yếu: <strong style="color:var(--ink-secondary)">${esc(item.replaceHint.name)}</strong></div>
                ` : ''}
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  function bindSimMoveButtons(container = document) {
    container.querySelectorAll('[data-sim-move-uid]').forEach(btn => {
      btn.addEventListener('click', () => {
        const uid = btn.dataset.simMoveUid;
        const mt = btn.dataset.simMoveType;
        const mvName = btn.dataset.simMoveName || mt;
        const m = S.data.team.find(x => x.uid === uid);
        if (!m || !mt) return;
        const cur = new Set(m.moveTypes || []);
        if (!cur.has(mt)) {
          cur.add(mt);
          S.updateTeamMember(uid, { moveTypes: [...cur] });
          const vi = window.W2_TYPE_META[mt] ? window.W2_TYPE_META[mt].vi : mt;
          toast(`Đã giả lập chiêu ${mvName} (hệ ${vi}) cho ${m.name}!`);
          render();
        }
      });
    });
  }

  function renderBossPlanMatrix(boss) {
    const activeTeam = getActiveCombatTeam();
    const bossSelectHtml = `
      <div class="plan-boss-picker">
        <label for="planBossSelect" class="small muted" style="font-weight:600;white-space:nowrap">Boss:</label>
        <select id="planBossSelect" class="select select-compact" aria-label="Chọn Boss để lập kế hoạch">
          ${window.W2_BOSSES.map(b => `<option value="${b.id}" ${b.id === boss.id ? 'selected' : ''}>${esc(b.category)} — ${esc(b.name)}</option>`).join('')}
        </select>
      </div>
    `;

    const starterPickerHtml = boss.starterDependent ? `
      <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px">
        <span class="small muted" style="font-weight:600">Starter của bạn:</span>
        <div class="mode-switch" role="group" aria-label="Chọn Starter của bạn để đổi đội hình Rival Hugh">
          <button class="mode-btn ${S.data.playerStarter === 'oshawott' ? 'active' : ''}" data-player-starter="oshawott" aria-pressed="${S.data.playerStarter === 'oshawott'}">Oshawott</button>
          <button class="mode-btn ${S.data.playerStarter === 'snivy' ? 'active' : ''}" data-player-starter="snivy" aria-pressed="${S.data.playerStarter === 'snivy'}">Snivy</button>
          <button class="mode-btn ${S.data.playerStarter === 'tepig' ? 'active' : ''}" data-player-starter="tepig" aria-pressed="${S.data.playerStarter === 'tepig'}">Tepig</button>
        </div>
      </div>
    ` : '';

    if (activeTeam.length === 0) {
      return `
        <div class="panel plan-panel">
          <div class="panel-header">
            <h2 class="panel-title">${I.svg('layers', 16)} Kế Hoạch Cả Trận: ${esc(boss.name)}</h2>
            ${bossSelectHtml}
          </div>
          ${starterPickerHtml}
          <div class="empty-state">
            <div style="margin-bottom:10px">Nạp file <strong>.sav</strong> hoặc thêm đội hình ở Tab Team để xem ma trận phân công toàn đội (Team bạn × ${esc(boss.name)}).</div>
            <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap">
              <button class="btn btn-primary btn-sm" id="btnGoTeamPlan">${I.svg('users', 14)} Tạo Team ngay</button>
              <button class="btn btn-sm" id="btnLoadSamplePlan">${I.svg('zap', 14)} Nạp team mẫu White 2</button>
            </div>
          </div>
        </div>
      `;
    }

    const isChallenge = boss.activeMode === 'challenge';
    const matrix = activeTeam.map(pm =>
      boss.team.map(em => {
        const dex = DB.findLocal(em.name);
        return TC.scoreMatchup(pm, { ...em, stats: em.stats || (dex ? dex.stats : null) }, isChallenge);
      })
    );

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
          <div>
            <h2 class="panel-title">${I.svg('layers', 16)} Ma Trận Cả Trận: ${esc(boss.name)}</h2>
            <div class="small muted" style="margin-top:2px">Viền xanh = Phân công tối ưu · Tia sét = Đi trước · Bấm ô để mở soi chi tiết</div>
          </div>
          ${bossSelectHtml}
        </div>
        ${starterPickerHtml}

        <div class="plan-scroll">
          <table class="plan-table mono">
            <thead>
              <tr>
                <th class="plan-row-head" style="font-family:var(--font-body)">Đội bạn \\ ${esc(boss.name)}</th>
                ${boss.team.map(em => `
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

        <div class="section-kicker">Phân công đề xuất theo từng con địch</div>
        <div class="assign-grid">
          ${assignments.map(a => `
            <button type="button" class="assign-card" data-plan-slot="${a.col}">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;width:100%">
                <strong>vs ${esc(a.bossMon.name)} <span class="muted mono small">Lv.${a.bossMon.level}</span></strong>
                <span class="verdict-tag ${a.eval.verdictClass}" style="font-size:10px;padding:1px 7px">${esc(a.eval.verdict)}</span>
              </div>
              <div class="small">
                Tung <strong style="color:var(--accent)">${esc(a.playerMon.name)}</strong>
                ${a.eval.bestOffenseType ? `<span class="muted">· ${window.W2_TYPE_META[a.eval.bestOffenseType].vi} ${a.eval.bestOffense}x${a.eval.bestIsStab ? ' STAB' : ''}</span>` : ''}
              </div>
              ${a.eval.speedStatus ? `
                <div class="small muted">
                  Tốc độ: <strong style="color:${a.eval.speedStatus === 'faster' ? 'var(--good-ink)' : (a.eval.speedStatus === 'slower' ? 'var(--danger-ink)' : 'var(--warn-ink)')}">
                    ${a.eval.speedStatus === 'faster' ? `Đi trước (+${a.eval.speedDiff})` : (a.eval.speedStatus === 'slower' ? `Đi sau (${a.eval.speedDiff})` : 'Ngang tốc')}
                  </strong>
                </div>
              ` : ''}
            </button>
          `).join('')}
        </div>

        ${pcTips.length ? `
          <div class="strategy-box" style="margin-top:12px;margin-bottom:0">
            <strong>Gợi ý rút quân từ PC Box (.sav):</strong><br>
            ${pcTips.join('<br>')}
          </div>
        ` : ''}
      </div>
      ${renderGymMoveAdvisorPanel(boss, false)}
    `;
  }

  function renderBattleTab() {
    const boss = getEffectiveSelectedBoss();
    const enemy = getActiveEnemy();
    const rawBoss = window.W2_BOSSES.find(b => b.id === boss.id);
    const grp = S.data.bossGroupFilter || (rawBoss ? rawBoss.group : 'gym');
    const filteredBosses = window.W2_BOSSES.filter(b => grp === 'all' || b.group === grp);

    const bossGroups = [
      { id: 'gym', label: '8 Gym' },
      { id: 'story', label: 'Cốt truyện' },
      { id: 'league', label: 'E4 & Iris' },
      { id: 'postgame', label: 'Post-game' },
      { id: 'all', label: `Tất cả (${window.W2_BOSSES.length})` }
    ];

    const topBar = `
      <div class="battle-toolbar">
        <div class="mode-switch" role="group" aria-label="Chế độ soi trận">
          <button class="mode-btn ${S.data.battleMode === 'boss' ? 'active' : ''}" data-battle-mode="boss" aria-pressed="${S.data.battleMode === 'boss'}">
            ${I.svg('trophy', 14)} Soi Boss / Gym
          </button>
          <button class="mode-btn ${S.data.battleMode === 'plan' ? 'active' : ''}" data-battle-mode="plan" aria-pressed="${S.data.battleMode === 'plan'}">
            ${I.svg('layers', 14)} Kế hoạch cả trận
          </button>
          <button class="mode-btn ${S.data.battleMode === 'wild' ? 'active' : ''}" data-battle-mode="wild" aria-pressed="${S.data.battleMode === 'wild'}">
            ${I.svg('search', 14)} Tra nhanh
          </button>
        </div>

        ${S.data.battleMode !== 'wild' ? `
          <div class="mode-switch" role="group" aria-label="Độ khó Boss">
            <button class="mode-btn ${S.data.bossMode === 'normal' ? 'active' : ''}" data-boss-mode="normal" aria-pressed="${S.data.bossMode === 'normal'}">Normal</button>
            <button class="mode-btn ${S.data.bossMode === 'challenge' ? 'challenge-active' : ''}" data-boss-mode="challenge" aria-pressed="${S.data.bossMode === 'challenge'}">Challenge</button>
          </div>
        ` : ''}
      </div>
    `;

    if (S.data.battleMode === 'plan') {
      return `${topBar}${renderBossPlanMatrix(boss)}`;
    }

    const leftColumn = S.data.battleMode === 'boss'
      ? `
        <div class="panel">
          <div class="boss-group-tabs" role="group" aria-label="Nhóm Boss">
            ${bossGroups.map(g => `
              <button class="filter-tab ${grp === g.id ? 'active' : ''}" data-boss-group="${g.id}" aria-pressed="${grp === g.id}">${g.label}</button>
            `).join('')}
          </div>

          <div class="boss-pills ${grp === 'all' ? 'boss-pills-scroll' : ''}">
            ${filteredBosses.map(b => {
              const active = b.id === boss.id ? 'active' : '';
              const cur = b.stage === Number(S.data.currentStage) ? 'current-stage' : '';
              return `<button class="boss-pill ${active} ${cur}" data-boss-id="${b.id}" aria-pressed="${b.id === boss.id}">
                <span class="boss-pill-cat">${esc(b.category)}</span> <strong>${esc(b.name)}</strong>
              </button>`;
            }).join('')}
          </div>

          <div class="boss-header-summary">
            <div class="boss-meta-line">
              ${typePill(boss.specialty)}
              <span>${esc(boss.city)}</span>
              <span class="dot-sep" aria-hidden="true">·</span>
              <span class="mono">Cap Lv.${boss.levelCap}</span>
              <span class="dot-sep" aria-hidden="true">·</span>
              <span>${esc(boss.reward)}</span>
            </div>
          </div>

          ${boss.starterDependent ? `
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px">
              <span class="small muted" style="font-weight:600">Starter của bạn:</span>
              <div class="mode-switch" role="group" aria-label="Chọn Starter của bạn để đổi đội hình Rival Hugh">
                <button class="mode-btn ${S.data.playerStarter === 'oshawott' ? 'active' : ''}" data-player-starter="oshawott" aria-pressed="${S.data.playerStarter === 'oshawott'}">Oshawott</button>
                <button class="mode-btn ${S.data.playerStarter === 'snivy' ? 'active' : ''}" data-player-starter="snivy" aria-pressed="${S.data.playerStarter === 'snivy'}">Snivy</button>
                <button class="mode-btn ${S.data.playerStarter === 'tepig' ? 'active' : ''}" data-player-starter="tepig" aria-pressed="${S.data.playerStarter === 'tepig'}">Tepig</button>
              </div>
            </div>
          ` : ''}

          <div class="strategy-box">
            <strong>Mẹo qua ${esc(boss.name)}:</strong> ${esc(boss.strategy)}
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
                    <div class="enemy-meta-row">
                      <span class="pill-row">${m.types.map(t => typePill(t)).join('')}</span>
                      <span class="small muted" title="${esc(m.ability)}${AB && AB.getDesc(m.ability) ? ': ' + esc(AB.getDesc(m.ability)) : ''}">${esc(m.ability)}${m.item ? ` · ${esc(m.item)}` : ''}</span>
                    </div>
                    <div class="moves-inline" title="${esc(m.moves.join(' · '))}">${esc(m.moves.join(' · '))}</div>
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
          <div class="search-wrap" style="margin-bottom:14px">
            <div style="display:flex;gap:8px">
              <input id="wildSearchInput" class="input" aria-label="Tìm tên Pokémon tiếng Anh hoặc số Pokédex" placeholder="Gõ tên tiếng Anh hoặc #ID (VD: Hydreigon, Excadrill...)" value="${esc(wildSearchQuery)}" autocomplete="off" />
              <button id="btnWildApiFetch" class="btn btn-primary" style="white-space:nowrap">${I.svg('globe', 14)} Tra</button>
            </div>
            <div id="wildAutocomplete" class="autocomplete-list" role="listbox" style="display:none"></div>
          </div>
          <div class="section-kicker">Địch thủ hay gặp trong White 2</div>
          <div class="pill-row">
            ${['Excadrill','Klinklang','Haxorus','Hydreigon','Eelektross','Spiritomb','Garchomp','Chandelure','Jellicent','Volcarona'].map(n =>
              `<button class="btn btn-sm" data-quick-wild="${n}">${n}</button>`
            ).join('')}
          </div>
        </div>
      `;

    return `
      ${topBar}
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
                ${spriteHtml(member.spriteId || member.id, member.name, 'sm')}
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

    const forms = DB.getForms(enemy.id);
    const formsChangeType = forms.length > 1 && new Set(forms.map(f => f.types.join('/'))).size > 1;
    const formSwitcherHtml = forms.length > 1 ? `
      <div class="form-switcher-box" id="enemyFormSwitcher">
        <div class="form-switcher-head">
          <span class="small muted" style="font-weight:700">${I.svg('layers', 13)} Hình dạng khác (${forms.length} dạng${formsChangeType ? ' · Đổi dạng sẽ đổi hệ &amp; điểm yếu' : ''})</span>
          ${enemy.isFormPreview ? `<button type="button" class="btn-ghost-toggle" id="btnResetBossForm">Về dạng của Boss (${esc(enemy.bossOriginalName)})</button>` : ''}
        </div>
        <div class="form-pills-row">
          ${forms.map(f => {
            const isCur = (enemy.spriteId || enemy.id) === (f.spriteId || f.id) && enemy.name.toLowerCase() === f.name.toLowerCase();
            return `
              <button type="button" class="form-pill ${isCur ? 'active' : ''}" data-enemy-form="${esc(f.name)}" aria-pressed="${isCur}"
                title="${esc(f.name)} (${f.types.map(t => window.W2_TYPE_META[t].vi).join('/')})">
                <img src="${DB.getSpriteUrl(f.spriteId || f.id, f.name)}" alt="" width="24" height="24" loading="lazy" />
                <span>${esc(f.formLabel || f.name)}</span>
                ${formsChangeType ? `<span class="form-type-dots">${f.types.map(t => `<span class="form-type-dot" style="background:${window.W2_TYPE_META[t].bg}" title="${esc(window.W2_TYPE_META[t].vi)}"></span>`).join('')}</span>` : ''}
              </button>
            `;
          }).join('')}
        </div>
      </div>
    ` : '';

    const hasDetails = Boolean(enemy.stats || enemy.evo || enemy.build);

    return `
      <div class="panel">
        <div class="detail-hero">
          ${spriteHtml(enemy.spriteId || enemy.id, enemy.name, 'lg')}
          <div style="flex:1;min-width:0">
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px">
              <h2 style="margin:0;font-family:var(--font-heading);font-size:20px">${esc(enemy.name)}</h2>
              <span class="small muted mono">#${enemy.id}</span>
              ${enemy.level ? `<span class="lvl-badge">Lv.${enemy.level}</span>` : ''}
              ${enemy.isWild ? `<button class="btn btn-sm" id="btnAddWildToTeam" style="margin-left:auto">${I.svg('plus', 13)} Vào Team</button>` : ''}
            </div>
            <div class="pill-row" style="margin-bottom:6px">
              ${enemy.types.map(t => typePill(t, '', 'type-pill-lg')).join('')}
            </div>
            <div class="small muted">
              ${[
                enemy.ability ? `Ability: ${enemy.ability}` : '',
                enemy.item ? `Item: ${enemy.item}` : '',
                enemySpeEst ? `Speed ~${enemySpeEst.est}` : ''
              ].filter(Boolean).map(esc).join(' · ')}
            </div>
          </div>
        </div>

        ${formSwitcherHtml}

        ${abilitySelectorHtml}

        ${enemy.ability && AB && AB.getDesc(enemy.ability) ? `
          <div class="ability-desc-bar" id="enemyAbilityDescBar">
            <span class="ability-desc-label">${I.svg('sparkles', 13)} <strong>${esc(enemy.ability)}:</strong></span>
            <span>${esc(AB.getDesc(enemy.ability))}</span>
          </div>
        ` : ''}

        ${enemy.moves && enemy.moves.length ? `
          <div class="enemy-moves-bar" style="flex-direction:column;align-items:flex-start;gap:6px">
            <span class="small muted" style="font-weight:600">Chiêu địch (bấm vào từng chiêu để xem sát thương &amp; tác dụng):</span>
            <div class="team-moves-chips">
              ${enemy.moves.map(mn => renderInteractiveMoveChipHtml(mn)).join('')}
            </div>
          </div>
        ` : ''}

        <div class="eff-section-wrap">
          ${effSection(prof.x4, 'flame', 'Cực yếu (3x–4x)', 'x4')}
          ${effSection(prof.x2, 'zap', 'Yếu (1.5x–2x)', 'x2')}
          ${resCombined.length ? `
            <div class="eff-group">
              <div class="eff-label res">${I.svg('shield', 14)} Kháng (Tránh dùng)</div>
              <div class="pill-row">
                ${resCombined.map(e => typePill(e.type, e.abilityNote ? `${e.tag} (${e.abilityNote})` : e.tag)).join('')}
              </div>
            </div>
          ` : ''}
          ${effSection(prof.x0, 'ban', 'Miễn nhiễm (0x)', 'x0')}
          ${prof.notes.length ? `<div class="ability-note-box">${prof.notes.map(n => `<div>${esc(n)}</div>`).join('')}</div>` : ''}
        </div>

        <div class="detail-divider">
          <div class="panel-header" style="margin-bottom:10px">
            <h3 class="panel-title" style="font-size:14.5px">${I.svg('swords', 15)} Gợi Ý Tung Quân</h3>
            <span class="small muted">STAB · Vật lý/Phép · Speed Check</span>
          </div>
          ${teamRecHtml}
          ${!enemy.isWild && enemy.boss && MA && getActiveCombatTeam().length > 0 ? (() => {
            const up = MA.recommendForTeam(getActiveCombatTeam(), enemy.boss, S.data.currentStage)
              .filter(r => r.status === 'upgrade' && r.recommendations.length > 0);
            if (!up.length) return '';
            const sample = up[0].recommendations[0];
            return `
              <div class="move-jump-bar">
                <span>${I.svg('sparkles', 14)} Có <strong>${up.length} Pokémon</strong> học thêm được chiêu đánh ${esc(enemy.boss.name)} tốt hơn (VD: <strong>${esc(up[0].member.name)}</strong> → <strong>${esc(sample.name)}</strong>).</span>
                <button type="button" class="btn btn-sm btn-primary" id="btnJumpToMovePlan">Xem chiêu nên học</button>
              </div>
            `;
          })() : ''}
        </div>

        ${renderEvolutionChartHtml(enemy.id, false, enemy.evo || '')}

        ${renderPokemonMovesetSection(enemy)}

        ${hasDetails ? `
          <details class="collapsible-panel">
            <summary class="collapsible-summary">
              <span>Chỉ số gốc &amp; Build gợi ý</span>
              ${roleInfo ? `<span class="small muted mono">${esc(roleInfo.role)} · BST ${roleInfo.bst}</span>` : ''}
            </summary>
            <div class="collapsible-body">
              ${statsHtml}
              ${enemy.build ? `
                <div class="evo-tip-box">
                  <div><strong>Build gợi ý:</strong> ${esc(enemy.build)}</div>
                </div>
              ` : ''}
            </div>
          </details>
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
    const slot = document.getElementById('enemyDetailSlot');
    if (slot) bindEvoInspectButtons(slot);

    const refreshMovesetTableOnly = () => {
      const tableSlot = document.getElementById('movesetTableSlot');
      if (!tableSlot || !MA) return;
      const view = MA.getLearnsetView(getActiveEnemy(), S.data.currentStage);
      if (view) tableSlot.innerHTML = renderMovesetTableHtml(view, movesetActiveTab, movesetStrongOnly);
    };

    document.querySelectorAll('[data-ms-tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        movesetActiveTab = btn.dataset.msTab;
        document.querySelectorAll('[data-ms-tab]').forEach(b => {
          const act = b.dataset.msTab === movesetActiveTab;
          b.classList.toggle('active', act);
          b.setAttribute('aria-pressed', String(act));
        });
        refreshMovesetTableOnly();
      });
    });

    const btnStrong = document.getElementById('btnMsStrongOnly');
    if (btnStrong) {
      btnStrong.addEventListener('click', () => {
        movesetStrongOnly = !movesetStrongOnly;
        btnStrong.classList.toggle('btn-primary', movesetStrongOnly);
        btnStrong.setAttribute('aria-pressed', String(movesetStrongOnly));
        refreshMovesetTableOnly();
      });
    }

    const btnGoTeam = document.getElementById('btnGoTeam');
    if (btnGoTeam) btnGoTeam.addEventListener('click', () => {
      S.data.activeTab = 'team';
      S.save();
      render();
    });

    const btnSample = document.getElementById('btnLoadSampleFromBattle');
    if (btnSample) btnSample.addEventListener('click', () => applySampleTeamShowcase());

    const btnJumpMove = document.getElementById('btnJumpToMovePlan');
    if (btnJumpMove) btnJumpMove.addEventListener('click', () => {
      S.data.battleMode = 'plan';
      S.save();
      render();
      const panel = document.getElementById('gymMoveAdvisorPanel');
      if (panel) panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    const btnResetForm = document.getElementById('btnResetBossForm');
    if (btnResetForm) {
      btnResetForm.addEventListener('click', () => {
        bossFormPreview = null;
        refreshEnemyDetailOnly();
      });
    }

    document.querySelectorAll('[data-enemy-form]').forEach(btn => {
      btn.addEventListener('click', () => {
        const picked = DB.findLocal(btn.dataset.enemyForm);
        if (!picked) return;
        if (S.data.battleMode === 'wild') {
          S.data.customEnemy = picked;
          wildSearchQuery = picked.name;
          wildAbilityOverride = (picked.abilities && picked.abilities[0]) || '';
          S.save();
          const wInp = document.getElementById('wildSearchInput');
          if (wInp) wInp.value = picked.name;
        } else {
          const boss = getEffectiveSelectedBoss();
          const slot = Math.min(S.data.selectedBossSlot || 0, boss.team.length - 1);
          const orig = boss.team[slot];
          bossFormPreview = (orig && picked.name.toLowerCase() === orig.name.toLowerCase()) ? null : picked;
        }
        refreshEnemyDetailOnly();
      });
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
    bindSimMoveButtons();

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

    const btnGoTeamPlan = document.getElementById('btnGoTeamPlan');
    if (btnGoTeamPlan) btnGoTeamPlan.addEventListener('click', () => {
      S.data.activeTab = 'team';
      S.save();
      render();
    });

    const btnSamplePlan = document.getElementById('btnLoadSamplePlan');
    if (btnSamplePlan) btnSamplePlan.addEventListener('click', () => applySampleTeamShowcase());

    const planBossSel = document.getElementById('planBossSelect');
    if (planBossSel) {
      planBossSel.addEventListener('change', () => {
        S.data.selectedBossId = planBossSel.value;
        S.data.selectedBossSlot = 0;
        const picked = window.W2_BOSSES.find(b => b.id === planBossSel.value);
        if (picked && S.data.bossGroupFilter !== 'all') S.data.bossGroupFilter = picked.group;
        S.save();
        render();
      });
    }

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
        bossFormPreview = null;
        S.data.selectedBossId = btn.dataset.bossId;
        S.data.selectedBossSlot = 0;
        S.save();
        render();
      });
    });

    const selectBossSlot = (idx) => {
      bossFormPreview = null;
      S.data.selectedBossSlot = idx;
      S.save();
      document.querySelectorAll('#bossRosterList [data-boss-slot]').forEach(el => {
        const isSel = Number(el.dataset.bossSlot) === idx;
        el.classList.toggle('selected', isSel);
        el.setAttribute('aria-pressed', String(isSel));
      });
      refreshEnemyDetailOnly();
      if (window.innerWidth <= 880 || S.data.compactMode) {
        const detail = document.getElementById('enemyDetailSlot');
        if (detail) detail.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    };

    document.querySelectorAll('[data-boss-slot]').forEach(btn => {
      btn.addEventListener('click', () => selectBossSlot(Number(btn.dataset.bossSlot)));
    });

    document.querySelectorAll('[data-plan-slot]').forEach(el => {
      el.addEventListener('click', () => {
        S.data.selectedBossSlot = Number(el.dataset.planSlot);
        S.data.battleMode = 'boss';
        S.save();
        render();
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
    const targetBoss = getEffectiveSelectedBoss();

    return `
      ${renderGymMoveAdvisorPanel(targetBoss, true)}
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

  function renderPcBoxCardsHtml() {
    const q = pcBoxSearch.trim().toLowerCase();
    const boxF = pcBoxFilter;
    const matched = [];
    (S.data.pcBox || []).forEach((bm, origIdx) => {
      if (boxF !== 'all' && String(bm.box) !== String(boxF)) return;
      const dex = resolvePcMonDex(bm);
      const name = bm.isEgg ? 'Trứng Pokémon' : (dex ? dex.name : (bm.nickname || `#${bm.id}`));
      if (q) {
        const typeNames = (dex && dex.types ? dex.types.map(t => (window.W2_TYPE_META[t]?.vi || '') + ' ' + t).join(' ') : '');
        const abDesc = AB ? AB.getDesc(bm.abilityName) : '';
        const hay = `${name} ${bm.nickname || ''} ${bm.abilityName || ''} ${abDesc} ${bm.nature || ''} ${typeNames} #${bm.id} box ${bm.box}`.toLowerCase();
        if (!hay.includes(q)) return;
      }
      matched.push({ bm, origIdx, dex, name });
    });

    if (matched.length === 0) {
      return `<div class="empty-state" style="padding:20px">Không tìm thấy Pokémon nào trong PC Box khớp bộ lọc hiện tại.</div>`;
    }

    return `
      <div class="pcbox-grid">
        ${matched.map(({ bm, origIdx, dex, name }) => {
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
                  <span class="small muted mono">Box ${bm.box}</span>
                </div>
                <div class="enemy-meta-row" style="margin:4px 0">
                  <span class="pill-row">${types.length ? types.map(t => typePill(t)).join('') : (!bm.isEgg ? `<span class="small muted mono">#${bm.id}</span>` : '')}</span>
                  ${bm.abilityName ? `<span class="small muted" title="${esc(AB ? AB.getDesc(bm.abilityName) : '')}"><strong>${esc(bm.abilityName)}</strong></span>` : ''}
                </div>
                ${bm.abilityName && AB && AB.getDesc(bm.abilityName) ? `<div class="small ability-pc-desc">${esc(AB.getDesc(bm.abilityName))}</div>` : ''}
                <div class="small muted" style="margin-top:2px">
                  ${[bm.nature, bm.heldItemName ? `Item: ${bm.heldItemName}` : ''].filter(Boolean).map(esc).join(' · ')}
                </div>
                ${!bm.isEgg ? (S.data.team.length >= 6 ? `
                  <div style="margin-top:6px">
                    <button type="button" class="btn btn-sm" data-pcbox-swap-toggle="${origIdx}">${I.svg('swap', 12)} Đổi chỗ với Team (6/6)</button>
                    <div class="pcbox-swap-picker" data-pcbox-swap-panel="${origIdx}" hidden>
                      <div class="small muted" style="font-weight:600">Chọn Pokémon trong Team để đổi vào Box ${bm.box}:</div>
                      <div class="pcbox-swap-grid">
                        ${S.data.team.map((tm, ti) => `
                          <button type="button" class="pcbox-swap-opt" data-pcbox-swap-exec="${origIdx}" data-swap-team-uid="${tm.uid}" title="Đổi ${esc(name)} vào Slot #${ti + 1}, cất ${esc(tm.name)} về Box ${bm.box}">
                            <img src="${DB.getSpriteUrl(tm.spriteId || tm.id, tm.name)}" alt="" width="20" height="20" loading="lazy" />
                            <span>#${ti + 1} ${esc(tm.name)} (Lv.${tm.level})</span>
                          </button>
                        `).join('')}
                      </div>
                    </div>
                  </div>
                ` : `<button type="button" class="btn btn-sm" style="margin-top:6px" data-pcbox-add="${origIdx}">${I.svg(dex ? 'plus' : 'globe', 12)} ${dex ? 'Đưa vào Team' : 'Tra & Đưa vào Team'}</button>`) : ''}
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  function renderPcBoxSectionHtml() {
    if (!S.data.pcBox || S.data.pcBox.length === 0) return '';
    const boxNums = [...new Set(S.data.pcBox.map(b => b.box))].sort((a, b) => a - b);
    return `
      <div class="panel">
        <div class="panel-header">
          <h3 class="panel-title">${I.svg('box', 16)} PC Box Dự Bị <span class="mono muted">(${S.data.pcBox.length})</span></h3>
          <div class="inline-filters">
            <input id="pcBoxSearchInput" class="input input-compact" style="min-width:170px" aria-label="Tìm Pokémon trong PC Box" placeholder="Tìm tên, hệ, Ability..." value="${esc(pcBoxSearch)}" />
            <select id="pcBoxFilterSelect" class="select select-compact" aria-label="Lọc theo số Box">
              <option value="all" ${pcBoxFilter === 'all' ? 'selected' : ''}>Tất cả Box</option>
              ${boxNums.map(n => `<option value="${n}" ${String(pcBoxFilter) === String(n) ? 'selected' : ''}>Box ${n}</option>`).join('')}
            </select>
          </div>
        </div>
        <div id="pcBoxGridSlot">${renderPcBoxCardsHtml()}</div>
      </div>
    `;
  }

  function getMemberMoveIds(m) {
    const ids = [];
    if (Array.isArray(m.moves) && m.moves.length > 0) {
      for (const mv of m.moves) {
        if (mv && mv.id) ids.push(Number(mv.id));
      }
    } else if (Array.isArray(m.moveNames) && m.moveNames.length > 0 && window.W2_MOVES_559) {
      const byNorm = {};
      for (const [idStr, arr] of Object.entries(window.W2_MOVES_559)) {
        byNorm[String(arr[0]).toLowerCase().replace(/[^a-z0-9]/g, '')] = Number(idStr);
      }
      for (const nm of m.moveNames) {
        const found = byNorm[String(nm).toLowerCase().replace(/[^a-z0-9]/g, '')];
        if (found) ids.push(found);
      }
    }
    return [ids[0] || 0, ids[1] || 0, ids[2] || 0, ids[3] || 0];
  }

  function renderInteractiveMoveChipHtml(mvOrName) {
    const info = MD ? MD.get(typeof mvOrName === 'object' ? (mvOrName.id || mvOrName.name) : mvOrName) : null;
    const name = typeof mvOrName === 'object' ? (mvOrName.name || (info ? info.name : '')) : (info ? info.name : String(mvOrName || ''));
    const type = (typeof mvOrName === 'object' && mvOrName.type) ? mvOrName.type : (info ? info.type : '');
    const cat = (typeof mvOrName === 'object' && mvOrName.category) ? mvOrName.category : (info ? info.category : '');
    const bp = info ? info.power : 0;
    const acc = info ? (info.acc ? `${info.acc}%` : (info.neverMiss ? 'Chắc trúng' : '—')) : '';
    const pp = (typeof mvOrName === 'object' && mvOrName.pp !== undefined) ? mvOrName.pp : (info ? info.pp : null);
    const meta = window.W2_TYPE_META[type];
    const bg = meta ? meta.bg : 'var(--ink-muted)';
    const bpLabel = bp > 0 ? String(bp) : (cat === 'stat' ? 'HT' : '—');
    const tipParts = [
      name,
      meta ? meta.vi : '',
      bp > 0 ? `Sức mạnh ${bp}` : (cat === 'stat' ? 'Hỗ trợ' : 'Sát thương biến thiên'),
      acc ? `Chính xác ${acc}` : '',
      pp !== null ? `PP ${pp}` : '',
      info ? info.effect : ''
    ].filter(Boolean);
    const key = info ? String(info.id) : name;
    return `<button type="button" class="move-chip" data-inspect-move="${esc(key)}" title="${esc(tipParts.join(' · '))}"><span class="move-chip-dot" style="background:${bg}"></span><span>${esc(name)}</span><span class="move-chip-bp ${bp >= 80 ? 'strong' : ''}">${bpLabel}</span></button>`;
  }

  function renderTeamMovesChipsHtml(m) {
    const hasReal = Array.isArray(m.moves) && m.moves.length > 0;
    if (hasReal) {
      return `<div class="team-moves-chips">${m.moves.map(mv => renderInteractiveMoveChipHtml(mv)).join('')}</div>`;
    }
    if (m.moveNames && m.moveNames.length) {
      return `<div class="team-moves-chips">${m.moveNames.map(nm => renderInteractiveMoveChipHtml(nm)).join('')}</div>`;
    }
    return '';
  }

  function buildMoveSlotOptionsHtml(m, selectedId) {
    const view = MA ? MA.getLearnsetView(m, S.data.currentStage) : null;
    const fmtMove = (id, prefix = '') => {
      const arr = window.W2_MOVES_559 && window.W2_MOVES_559[id];
      if (!arr) return `Move #${id}`;
      const [name, type, cat, bp] = arr;
      const viType = window.W2_TYPE_META[type] ? window.W2_TYPE_META[type].vi : type;
      const catShort = cat === 'phys' ? 'VL' : (cat === 'spec' ? 'ĐB' : 'HT');
      const bpTxt = bp ? ` · ${bp}` : '';
      return `${prefix}${name} (${viType} · ${catShort}${bpTxt})`;
    };

    const used = new Set();
    let html = `<option value="0" ${!selectedId ? 'selected' : ''}>— (Trống) —</option>`;

    const addGroup = (label, entries) => {
      const opts = [];
      for (const e of entries) {
        if (!e.id || used.has(e.id)) continue;
        used.add(e.id);
        opts.push(`<option value="${e.id}" ${Number(selectedId) === Number(e.id) ? 'selected' : ''}>${esc(fmtMove(e.id, e.prefix || ''))}</option>`);
      }
      if (opts.length) html += `<optgroup label="${esc(label)}">${opts.join('')}</optgroup>`;
    };

    if (view) {
      addGroup('Đề xuất mạnh nhất (White 2)', view.recommended.map(r => ({ id: r.id, prefix: '★ ' })));
      addGroup('Học khi lên cấp', view.levelUp.map(r => ({ id: r.id, prefix: r.lv <= 1 ? 'Lv.1 · ' : `Lv.${r.lv} · ` })));
      addGroup('TM / HM', view.tm.map(r => ({ id: r.id, prefix: `${r.code} · ` })));
      addGroup('Move Tutor (Shard)', view.tutor.map(r => ({ id: r.id, prefix: `${r.costBadge} · ` })));
    }

    // Preserve any equipped .sav / Egg / Event move outside standard L/TM/Tutor
    const curIds = getMemberMoveIds(m).filter(Boolean);
    const extras = curIds.filter(id => !used.has(id)).map(id => ({ id, prefix: '' }));
    if (selectedId && !used.has(Number(selectedId)) && !curIds.includes(Number(selectedId))) {
      extras.push({ id: Number(selectedId), prefix: '' });
    }
    if (extras.length) addGroup('Chiêu hiện tại (.sav / Egg)', extras);

    return html;
  }

  function isEvoConditionReady(m, cond) {
    if (!m || !cond) return false;
    const lvMatch = String(cond).match(/^Lv\.\s*(\d+)/i);
    if (lvMatch && Number(m.level) >= Number(lvMatch[1])) return true;
    if (/Friendship/i.test(cond) && typeof m.friendship === 'number' && m.friendship >= 220) return true;
    return false;
  }

  function renderTeamQuickEvolveHtml(m) {
    if (!EV || m.isEgg) return '';
    const nextEvos = EV.getNextEvolutions(m.id);
    if (!nextEvos.length) return '';

    if (nextEvos.length === 1) {
      const evo = nextEvos[0];
      const target = DB.findLocal(String(evo.id));
      if (!target) return '';
      const ready = isEvoConditionReady(m, evo.cond);
      return `
        <div class="team-evo-bar" data-evo-bar-uid="${m.uid}">
          <button type="button" class="evo-action-btn single ${ready ? 'ready' : ''}"
            data-team-evolve-uid="${m.uid}" data-evolve-target="${target.id}" data-evo-cond="${esc(evo.cond)}"
            title="Tiến hóa ${esc(m.name)} thành ${esc(target.name)} ngay tại chỗ — giữ nguyên Lv, 4 chiêu, Nature, vật phẩm & chỉ số IV/EV">
            <span class="evo-action-main">
              ${I.svg('sparkles', 13)}
              <span>Tiến hóa →</span>
              <img src="${DB.getSpriteUrl(target.spriteId || target.id, target.name)}" alt="" width="22" height="22" loading="lazy" />
              <strong>${esc(target.name)}</strong>
              <span class="evo-cond-pill">(${esc(evo.cond)})</span>
            </span>
            <span class="evo-ready-tag" ${ready ? '' : 'hidden'}>Đủ điều kiện</span>
          </button>
        </div>
      `;
    }

    return `
      <div class="team-evo-bar" data-evo-bar-uid="${m.uid}">
        <span class="small muted" style="font-weight:600">${I.svg('sparkles', 12)} Tiến hóa nhanh (giữ nguyên Lv, chiêu &amp; Nature):</span>
        <div class="team-evo-pills">
          ${nextEvos.map(evo => {
            const target = DB.findLocal(String(evo.id));
            if (!target) return '';
            const ready = isEvoConditionReady(m, evo.cond);
            return `
              <button type="button" class="evo-action-btn ${ready ? 'ready' : ''}"
                data-team-evolve-uid="${m.uid}" data-evolve-target="${target.id}" data-evo-cond="${esc(evo.cond)}"
                title="Tiến hóa thành ${esc(target.name)} (${esc(evo.cond)}) — giữ nguyên Lv, chiêu, Nature & vật phẩm">
                <img src="${DB.getSpriteUrl(target.spriteId || target.id, target.name)}" alt="" width="22" height="22" loading="lazy" />
                <span>${esc(target.name)}</span>
                <span class="evo-ready-tag" ${ready ? '' : 'hidden'}>Đủ</span>
              </button>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  function isDescendantSpecies(ancestorId, targetId) {
    let cur = Number(targetId);
    const seen = new Set();
    while (window.W2_EVO_EDGES && window.W2_EVO_EDGES[cur] && !seen.has(cur)) {
      seen.add(cur);
      const parent = Number(window.W2_EVO_EDGES[cur][0]);
      if (parent === Number(ancestorId)) return true;
      cur = parent;
    }
    return false;
  }

  function evolveTeamMemberInPlace(uid, targetId) {
    const m = S.data.team.find(x => x.uid === uid);
    const target = DB.findLocal(String(targetId));
    if (!m || !target || Number(m.id) === Number(target.id)) return;

    const oldName = m.name;
    const oldId = m.id;
    const oldDex = DB.findLocal(m.name) || DB.findLocal(String(m.id));
    const newAbs = target.abilities || [];
    let nextAbility = newAbs[0] || '';
    if (m.ability && newAbs.includes(m.ability)) {
      nextAbility = m.ability;
    } else if (oldDex && Array.isArray(oldDex.abilities)) {
      const slotIdx = oldDex.abilities.indexOf(m.ability);
      if (slotIdx >= 0 && newAbs[slotIdx]) nextAbility = newAbs[slotIdx];
    }

    const targetTypeSet = new Set(target.types || []);
    let nextMoveTypes;
    if (Array.isArray(m.moves) && m.moves.length > 0) {
      const fromReal = m.moves
        .filter(mv => mv && mv.category !== 'stat' && mv.type && !targetTypeSet.has(mv.type))
        .map(mv => mv.type);
      const extraSim = (m.moveTypes || []).filter(t => !targetTypeSet.has(t));
      nextMoveTypes = [...new Set([...fromReal, ...extraSim])];
    } else {
      nextMoveTypes = (m.moveTypes || []).filter(t => !targetTypeSet.has(t));
    }

    S.updateTeamMember(uid, {
      id: target.id,
      spriteId: target.spriteId || null,
      name: target.name,
      types: [...target.types],
      ability: nextAbility,
      baseStats: target.stats ? [...target.stats] : null,
      realStats: null,
      moveTypes: nextMoveTypes
    });

    const isForward = isDescendantSpecies(oldId, target.id);
    const typeStr = target.types.map(t => window.W2_TYPE_META[t] ? window.W2_TYPE_META[t].vi : t).join('/');
    toast(isForward
      ? `${oldName} đã tiến hóa thành ${target.name} (${typeStr})! Giữ nguyên Lv.${m.level}, chiêu thức & vật phẩm.`
      : `Đã chuyển ${oldName} → ${target.name} (${typeStr}) — giữ nguyên Lv.${m.level}, chiêu thức & vật phẩm.`);
    render();
  }

  function renderTeamTab() {
    const cap = S.getCurrentStageCap();
    const hasPcBox = S.data.pcBox && S.data.pcBox.length > 0;
    const teamSub = (S.data.activeTeamSubtab === 'pcbox' && hasPcBox) ? 'pcbox' : 'analytics';

    return `
      <div class="panel" style="margin-bottom:16px">
        <div class="panel-header">
          <h2 class="panel-title">${I.svg('users', 16)} Đội Hình Của Tôi <span class="mono muted">(${S.data.team.length}/6)</span></h2>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button class="btn btn-sm nuz-toggle-btn ${S.data.nuzlockeMode ? 'active' : ''}" id="btnTeamNuzlocke" aria-pressed="${!!S.data.nuzlockeMode}">
              ${I.svg('skull', 13)} Nuzlocke: ${S.data.nuzlockeMode ? 'BẬT' : 'Tắt'}
            </button>
            <button class="btn btn-sm" id="btnTeamSample">${I.svg('zap', 13)} Team mẫu</button>
            ${S.data.team.length ? `<button class="btn btn-danger btn-sm" id="btnTeamClear">${I.svg('trash', 13)} Xóa hết</button>` : ''}
          </div>
        </div>

        <div class="team-toolbar">
          <div class="search-wrap" style="flex:1;min-width:240px">
            <div style="display:flex;gap:8px">
              <input id="teamAddInput" class="input" aria-label="Thêm Pokémon theo tên tiếng Anh" placeholder="Thêm Pokémon (VD: Dewott, Growlithe, Riolu...) hoặc kéo thả file .sav" value="${esc(teamAddQuery)}" autocomplete="off" />
              <button id="btnTeamApiAdd" class="btn btn-primary" style="white-space:nowrap">${I.svg('plus', 14)} Thêm</button>
            </div>
            <div id="teamAddDropdown" class="autocomplete-list" role="listbox" style="display:none"></div>
          </div>
          <span class="small muted mono" style="white-space:nowrap">Cap hiện tại: <strong>Lv.${cap}</strong></span>
        </div>

        ${S.data.team.length === 0 ? `
          <div class="empty-state">
            Chưa có Pokémon nào trong team. Bấm <strong>Đọc .sav</strong> ở góc trên (hoặc kéo thả file save DSi vào đây) để nạp thẳng đội hình thật của bạn!
          </div>
        ` : `
          <div class="team-grid" id="teamGridSlot">
            ${S.data.team.map((m, slotIndex) => {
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

              const slotMoveIds = getMemberMoveIds(m);
              const itemOptions = [...new Set([...W2_COMMON_ITEMS, m.heldItemName].filter(Boolean))];
              const natureOptions = [...new Set([...W2_NATURES_LIST, m.nature].filter(Boolean))];

              const baseStats = (dex && dex.stats) || m.baseStats || null;
              const rs = m.realStats || (baseStats ? SC.calcStats(baseStats, m.level, m.ivs || undefined, m.evs || undefined, m.nature || '', m.id) : null);
              const statNames = ['HP','Atk','Def','SpA','SpD','Spe'];

              const hpInfo = m.hiddenPower || (m.ivs && SC.calcHiddenPower ? SC.calcHiddenPower(m.ivs) : null);
              const pickedMoves = m.moveTypes || [];
              const isExpanded = expandedTeamUids.has(m.uid);

              const isVisuallyFainted = !!(S.data.nuzlockeMode && m.fainted);
              return `
                <div class="team-card ${isVisuallyFainted ? 'fainted' : ''} ${m.isEgg ? 'is-egg' : ''}" data-uid="${m.uid}">
                  <div class="team-card-head">
                    ${spriteHtml(m.spriteId || m.id, m.name, '', m.isEgg)}
                    <div style="flex:1;min-width:0">
                      <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap">
                        <div style="display:flex;align-items:center;gap:6px;min-width:0;flex-wrap:wrap">
                          <span class="slot-num-badge ${slotIndex === 0 ? 'lead' : ''}" title="${slotIndex === 0 ? 'Vị trí #1 (Lead ra sân đầu)' : `Vị trí #${slotIndex + 1} trong đội hình`}">${slotIndex === 0 ? '#1 Lead' : `#${slotIndex + 1}`}</span>
                          <strong style="font-family:var(--font-heading);font-size:15.5px">${esc(m.isEgg ? `Trứng (${m.name})` : m.name)}</strong>
                        </div>
                        <div style="display:flex;gap:4px;align-items:center">
                          ${S.data.team.length > 1 ? `
                            <span class="slot-order-bar">
                              <button type="button" class="slot-move-btn" data-move-up-uid="${m.uid}" ${slotIndex === 0 ? 'disabled' : ''} aria-label="Đẩy ${esc(m.name)} lên trước" title="Đổi lên vị trí trước">${I.svg('chevronUp', 13)}</button>
                              <button type="button" class="slot-move-btn" data-move-down-uid="${m.uid}" ${slotIndex === S.data.team.length - 1 ? 'disabled' : ''} aria-label="Đẩy ${esc(m.name)} xuống sau" title="Đổi xuống vị trí sau">${I.svg('chevronDown', 13)}</button>
                            </span>
                          ` : ''}
                          ${S.data.nuzlockeMode && !m.isEgg ? `
                            <button class="btn btn-sm ${m.fainted ? 'btn-danger' : ''}" data-faint-uid="${m.uid}" aria-pressed="${!!m.fainted}" title="Đánh dấu hy sinh (Nuzlocke)">
                              ${I.svg('skull', 12)} ${m.fainted ? 'RIP' : 'Ngất'}
                            </button>
                          ` : ''}
                          <button type="button" class="btn btn-sm" data-bench-uid="${m.uid}" aria-label="Cất ${esc(m.name)} vào PC Box dự bị" title="Cất vào PC Box dự bị (giữ nguyên Lv, chiêu &amp; chỉ số)">${I.svg('box', 13)}</button>
                          <button class="btn btn-danger btn-sm" data-remove-uid="${m.uid}" aria-label="Xóa ${esc(m.name)} khỏi team" title="Xóa khỏi Team">${I.svg('x', 13)}</button>
                        </div>
                      </div>
                      <div class="enemy-meta-row" style="margin-top:4px">
                        <span class="pill-row">
                          ${m.isEgg ? `<span class="small" style="color:var(--gold);font-weight:600">Trứng — bỏ qua khi soi trận</span>` : m.types.map(t => typePill(t)).join('')}
                        </span>
                        <span class="cap-badge-slot" data-cap-uid="${m.uid}">
                          ${overCap ? `<span class="small" style="color:var(--danger-ink);font-weight:700">· Vượt Cap ${cap}</span>` : ''}
                        </span>
                      </div>
                    </div>
                  </div>

                  ${!m.isEgg ? `
                    ${renderTeamQuickEvolveHtml(m)}
                    ${(() => {
                      const forms = DB.getForms(m.id);
                      if (forms.length <= 1) return '';
                      return `
                        <div class="team-form-bar">
                          <span class="small muted" style="font-weight:600">Đổi hình dạng (Form):</span>
                          <div class="form-pills-row">
                            ${forms.map(f => {
                              const isCur = (m.spriteId || m.id) === (f.spriteId || f.id) && m.name.toLowerCase() === f.name.toLowerCase();
                              return `<button type="button" class="form-pill form-pill-sm ${isCur ? 'active' : ''}" data-team-form-uid="${m.uid}" data-team-form-name="${esc(f.name)}" aria-pressed="${isCur}">
                                <img src="${DB.getSpriteUrl(f.spriteId || f.id, f.name)}" alt="" width="20" height="20" loading="lazy" />
                                <span>${esc(f.formLabel || f.name)}</span>
                              </button>`;
                            }).join('')}
                          </div>
                        </div>
                      `;
                    })()}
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

                    <div class="ability-hint small muted" data-ability-desc-uid="${m.uid}">${m.ability && AB && AB.getDesc(m.ability) ? `<strong style="color:var(--ink-secondary)">${esc(m.ability)}:</strong> ${esc(AB.getDesc(m.ability))}` : ''}</div>

                    <div class="sav-telemetry">
                      <div class="small muted" data-meta-uid="${m.uid}">${[m.nature ? `Nature: ${m.nature}` : '', m.heldItemName ? `Item: ${m.heldItemName}` : ''].filter(Boolean).map(esc).join(' · ')}</div>
                      ${rs ? `<div class="real-stats-row mono" data-stats-uid="${m.uid}" title="${m.realStats ? 'Chỉ số thực từ file .sav' : 'Chỉ số ước tính theo Level & Nature'}">${rs.map((v, i) => `<span>${statNames[i]} <strong>${v}</strong></span>`).join('')}</div>` : ''}
                      <div data-moves-disp-uid="${m.uid}">${renderTeamMovesChipsHtml(m)}</div>
                      <div data-stab-warn-uid="${m.uid}">${missingStabTypes.length ? `<div class="small" style="color:var(--warn-ink)"><strong>Chưa có đòn STAB:</strong> ${missingStabTypes.map(t => typePill(t)).join(' ')}</div>` : ''}</div>
                      <div data-friend-bar-uid="${m.uid}">${friendPct !== null && isFriendEvo ? `<div><div style="display:flex;justify-content:space-between;margin-bottom:3px" class="small"><span class="muted">Friendship <strong class="mono">${m.friendship}/255</strong></span><span style="color:${m.friendship >= 220 ? 'var(--good-ink)' : 'var(--warn-ink)'};font-weight:700">${m.friendship >= 220 ? 'Đủ mốc tiến hóa!' : `Còn ${220 - m.friendship} điểm`}</span></div><div class="friend-bar-track"><div class="friend-bar-fill" style="width:${friendPct}%"></div></div></div>` : ''}</div>
                    </div>

                    <div class="team-card-footer">
                      <div class="pill-row" data-picked-moves-uid="${m.uid}" style="flex:1;min-width:0">
                        ${pickedMoves.length
                          ? pickedMoves.map(t => typePill(t)).join('')
                          : `<span class="small muted">${hasRealMoves ? `Đã điền ${m.moves.length}/4 chiêu` : 'Chưa điền chiêu thức'}</span>`}
                      </div>
                      <button type="button" class="btn-ghost-toggle" data-toggle-card-uid="${m.uid}" aria-expanded="${isExpanded}">
                        <span>${isExpanded ? 'Thu gọn' : 'Chỉnh chiêu & Chi tiết'}</span>
                        ${I.svg('chevronDown', 13, isExpanded ? 'rot-180' : '')}
                      </button>
                    </div>

                    <div class="team-card-drawer" data-drawer-uid="${m.uid}" ${isExpanded ? '' : 'hidden'}>
                      <div class="team-editor-block">
                        <div class="team-editor-head">
                          <span class="small" style="font-weight:700;color:var(--ink-secondary)">${I.svg('sliders', 13)} Chỉnh Nature, Vật phẩm &amp; 4 Chiêu Thức</span>
                          <div style="display:flex;gap:5px;flex-wrap:wrap">
                            <button type="button" class="btn btn-sm" data-autofill-moves-uid="${m.uid}" title="Tự điền 4 chiêu mạnh nhất đề xuất cho ${esc(m.name)}">
                              ${I.svg('sparkles', 12)} 4 chiêu đề xuất
                            </button>
                            <button type="button" class="btn btn-sm" data-clear-moves-uid="${m.uid}" ${hasRealMoves ? '' : 'hidden'} title="Xóa 4 ô chiêu thức">Xóa chiêu</button>
                          </div>
                        </div>

                        <div class="team-inputs-row">
                          <div>
                            <label for="nat_${m.uid}" class="small muted">Nature (Tính cách)</label>
                            <select id="nat_${m.uid}" class="select move-slot-select" data-nature-uid="${m.uid}">
                              <option value="" ${!m.nature ? 'selected' : ''}>— (Cân bằng) —</option>
                              ${natureOptions.map(n => `<option value="${esc(n)}" ${m.nature === n ? 'selected' : ''}>${esc(n)}</option>`).join('')}
                            </select>
                          </div>
                          <div>
                            <label for="itm_${m.uid}" class="small muted">Vật phẩm cầm (Item)</label>
                            <select id="itm_${m.uid}" class="select move-slot-select" data-item-uid="${m.uid}">
                              <option value="" ${!m.heldItemName ? 'selected' : ''}>— (Không cầm) —</option>
                              ${itemOptions.map(it => `<option value="${esc(it)}" ${m.heldItemName === it ? 'selected' : ''}>${esc(it)}</option>`).join('')}
                            </select>
                          </div>
                        </div>

                        <div>
                          <div class="small muted" style="margin-bottom:4px;font-weight:600">4 Chiêu thức hiện có (tự cập nhật STAB, Độ phủ &amp; Ma trận đánh Boss):</div>
                          <div class="move-slots-grid">
                            ${[0, 1, 2, 3].map(idx => `
                              <select class="select move-slot-select" aria-label="Chiêu ${idx + 1} của ${esc(m.name)}"
                                data-move-slot-uid="${m.uid}" data-slot-idx="${idx}">
                                ${buildMoveSlotOptionsHtml(m, slotMoveIds[idx])}
                              </select>
                            `).join('')}
                          </div>
                        </div>

                        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
                          <label for="fr_${m.uid}" class="small muted" style="font-weight:600">Friendship (0–255):</label>
                          <input id="fr_${m.uid}" type="number" min="0" max="255" class="input mono" style="width:88px;padding:4px 8px;min-height:30px;font-size:12px"
                            placeholder="VD: 220" value="${typeof m.friendship === 'number' ? m.friendship : ''}" data-friendship-uid="${m.uid}" />
                          <span class="small muted">(Mốc tiến hóa ≥ 220 · Return tối đa ở 255)</span>
                        </div>
                      </div>

                      <div class="small muted" style="margin-bottom:6px;font-weight:600">${hasRealMoves ? 'Giả lập thêm hệ chiêu phủ ngoài 4 chiêu trên:' : 'Hoặc tick nhanh hệ chiêu phủ ngoài STAB:'}</div>
                      <div class="coverage-picker" style="margin-bottom:10px">
                        ${window.W2_TYPES.map(t => {
                          const isStab = m.types.includes(t);
                          const isPicked = pickedMoves.includes(t);
                          if (isStab && (!hasRealMoves || realMoveAtkTypes.has(t))) return '';
                          const meta = window.W2_TYPE_META[t];
                          return `<button type="button" class="type-pill type-pill-btn ${isPicked ? 'selected' : ''}"
                            aria-pressed="${isPicked}"
                            style="background:${meta.bg};color:${meta.text}"
                            data-toggle-move-uid="${m.uid}" data-move-type="${t}">${esc(meta.vi)}</button>`;
                        }).join('')}
                      </div>

                      ${(m.ivs || m.evs || hpInfo || (friendPct !== null && !isFriendEvo)) ? `
                        <div class="small muted" style="display:flex;flex-direction:column;gap:4px;margin-bottom:8px">
                          ${m.ivs ? `<div><strong>IVs:</strong> <span class="mono">${m.ivs.join('/')}</span>${m.evs ? ` · <strong>EVs:</strong> <span class="mono">${m.evs.join('/')}</span>` : ''}</div>` : ''}
                          ${hpInfo && window.W2_TYPE_META[hpInfo.type] ? `<div><strong>Hidden Power:</strong> ${typePill(hpInfo.type, `${hpInfo.power} BP`)}</div>` : ''}
                          ${friendPct !== null && !isFriendEvo ? `<div><strong>Friendship:</strong> <span class="mono">${m.friendship}/255</span></div>` : ''}
                        </div>
                      ` : ''}

                      ${(() => {
                        if (!MA) return '';
                        const targetBoss = getEffectiveSelectedBoss();
                        const recInfo = MA.recommendForPokemon(m, targetBoss, S.data.currentStage);
                        if (!recInfo || !recInfo.recommendations.length) return '';
                        return `
                          <div class="drawer-move-box">
                            <div class="small" style="font-weight:700;color:var(--ink-secondary)">${I.svg('sparkles', 12)} Chiêu khuyên thêm đánh ${esc(targetBoss.name)}:</div>
                            ${recInfo.recommendations.slice(0, 2).map(rec => renderMoveRecRowHtml(m, rec, Number(S.data.currentStage))).join('')}
                            ${recInfo.replaceHint ? `<div class="small muted">Gợi ý thay ô yếu: <strong>${esc(recInfo.replaceHint.name)}</strong></div>` : ''}
                          </div>
                        `;
                      })()}

                      ${renderEvolutionChartHtml(m.id, true, dex.evo || '', m.uid)}

                      <div style="margin-top:8px">
                        <button type="button" class="btn btn-sm" style="width:100%" data-open-moveset="${esc(m.name)}">
                          ${I.svg('book', 13)} Xem toàn bộ chiêu Lên cấp, TM &amp; Đề xuất chiêu mạnh của ${esc(m.name)}
                        </button>
                      </div>

                      ${dex.build ? `
                        <div class="evo-tip-box" style="margin-top:8px">
                          <div><strong>Build W2:</strong> ${esc(dex.build)}</div>
                        </div>
                      ` : ''}
                    </div>
                  ` : ''}
                </div>
              `;
            }).join('')}
          </div>
        `}
      </div>

      ${hasPcBox ? `
        <div class="battle-toolbar" style="margin-bottom:12px">
          <div class="mode-switch" role="group" aria-label="Phân tích đội hình hoặc PC Box">
            <button class="mode-btn ${teamSub === 'analytics' ? 'active' : ''}" data-team-sub="analytics" aria-pressed="${teamSub === 'analytics'}">
              ${I.svg('shield', 14)} Phân tích hệ &amp; Cố vấn
            </button>
            <button class="mode-btn ${teamSub === 'pcbox' ? 'active' : ''}" data-team-sub="pcbox" aria-pressed="${teamSub === 'pcbox'}">
              ${I.svg('box', 14)} PC Box (${S.data.pcBox.length})
            </button>
          </div>
        </div>
      ` : ''}

      <div id="teamAnalyticsSlot" ${teamSub === 'pcbox' ? 'hidden' : ''}>${renderTeamAnalyticsHtml()}</div>
      ${hasPcBox && teamSub === 'pcbox' ? renderPcBoxSectionHtml() : ''}
    `;
  }

  function bindTeamAnalyticsEvents() {
    const slot = document.getElementById('teamAnalyticsSlot');
    if (!slot) return;
    bindSimMoveButtons(slot);
    const sel = document.getElementById('teamAdvisorBossSelect');
    if (sel) {
      sel.addEventListener('change', () => {
        S.data.selectedBossId = sel.value;
        S.data.selectedBossSlot = 0;
        const picked = window.W2_BOSSES.find(b => b.id === sel.value);
        if (picked && S.data.bossGroupFilter !== 'all') S.data.bossGroupFilter = picked.group;
        S.save();
        render();
      });
    }
  }

  function refreshTeamAnalyticsPartial() {
    refreshTelemetry();
    const slot = document.getElementById('teamAnalyticsSlot');
    if (slot) {
      slot.innerHTML = renderTeamAnalyticsHtml();
      bindTeamAnalyticsEvents();
    }
  }

  function bindPcBoxGridEvents() {
    const ensurePcDex = async (bm) => {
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
      return (dex && !dex.error) ? dex : null;
    };

    const doPcBoxAdd = (idx, bm, dex) => {
      const nonStab = (bm.moveTypes || []).filter(t => !dex.types.includes(t));
      const res = S.addToTeam(dex, {
        spriteId: bm.spriteId || dex.spriteId || null,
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
      if (res.ok) {
        S.data.pcBox.splice(idx, 1);
        S.save();
        toast(`Đã rút ${dex.name} (Box ${bm.box}) vào Team!`);
        render();
      } else {
        toast(res.msg);
      }
    };

    document.querySelectorAll('#pcBoxGridSlot [data-pcbox-add]').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.pcboxAdd);
        const bm = S.data.pcBox[idx];
        if (!bm) return;
        const localDex = resolvePcMonDex(bm);
        if (localDex) {
          doPcBoxAdd(idx, bm, localDex);
          return;
        }
        ensurePcDex(bm).then(dex => {
          if (!dex) {
            toast(`Không tra được dữ liệu cho #${bm.id} (cần có mạng để tải từ PokéAPI).`);
            return;
          }
          doPcBoxAdd(idx, bm, dex);
        });
      });
    });

    document.querySelectorAll('#pcBoxGridSlot [data-pcbox-swap-toggle]').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = btn.dataset.pcboxSwapToggle;
        const panel = document.querySelector(`#pcBoxGridSlot [data-pcbox-swap-panel="${idx}"]`);
        if (!panel) return;
        const willOpen = panel.hidden;
        document.querySelectorAll('#pcBoxGridSlot [data-pcbox-swap-panel]').forEach(p => { p.hidden = true; });
        panel.hidden = !willOpen;
      });
    });

    const doPcBoxSwap = (pcIdx, teamUid, bm, dex) => {
      const swapped = S.swapTeamWithPcBox(teamUid, pcIdx, dex);
      if (swapped) {
        toast(`Đã đổi chỗ: ${swapped.inMon.name} vào Team ↔ ${swapped.outMon.name} về Box ${bm.box || 1}!`);
        render();
      }
    };

    document.querySelectorAll('#pcBoxGridSlot [data-pcbox-swap-exec]').forEach(btn => {
      btn.addEventListener('click', () => {
        const pcIdx = Number(btn.dataset.pcboxSwapExec);
        const teamUid = btn.dataset.swapTeamUid;
        const bm = S.data.pcBox[pcIdx];
        if (!bm || !teamUid) return;
        const localDex = resolvePcMonDex(bm);
        if (localDex) {
          doPcBoxSwap(pcIdx, teamUid, bm, localDex);
          return;
        }
        ensurePcDex(bm).then(dex => {
          if (!dex) {
            toast(`Không tra được dữ liệu cho #${bm.id}.`);
            return;
          }
          doPcBoxSwap(pcIdx, teamUid, bm, dex);
        });
      });
    });
  }

  function refreshPcBoxGridOnly() {
    const slot = document.getElementById('pcBoxGridSlot');
    if (slot) {
      slot.innerHTML = renderPcBoxCardsHtml();
      bindPcBoxGridEvents();
    }
  }

  function bindTeamEvents() {
    const btnNuz = document.getElementById('btnTeamNuzlocke');
    if (btnNuz) btnNuz.addEventListener('click', () => {
      S.data.nuzlockeMode = !S.data.nuzlockeMode;
      S.save();
      toast(S.data.nuzlockeMode
        ? 'Đã BẬT chế độ Nuzlocke (1 lần bắt/khu vực + đánh dấu Ngất)!'
        : 'Đã tắt Nuzlocke — toàn bộ Pokémon trong Team được tính lại bình thường.');
      render();
    });

    const btnSample = document.getElementById('btnTeamSample');
    if (btnSample) btnSample.addEventListener('click', () => applySampleTeamShowcase());

    const btnClear = document.getElementById('btnTeamClear');
    if (btnClear) {
      btnClear.addEventListener('click', () => {
        if (btnClear.dataset.armed === '1') {
          clearTimeout(clearArmedTimer);
          S.data.team = [];
          S.data.trainerMeta = null;
          S.data.pcBox = [];
          S.data.activeTeamSubtab = 'analytics';
          pcBoxSearch = '';
          pcBoxFilter = 'all';
          expandedTeamUids.clear();
          S.save();
          toast('Đã xóa toàn bộ đội hình hiện tại.');
          render();
        } else {
          btnClear.dataset.armed = '1';
          btnClear.classList.add('btn-confirm-arm');
          btnClear.innerHTML = `${I.svg('alertTriangle', 13)} Bấm lại để xóa?`;
          clearTimeout(clearArmedTimer);
          clearArmedTimer = setTimeout(() => {
            btnClear.dataset.armed = '0';
            btnClear.classList.remove('btn-confirm-arm');
            btnClear.innerHTML = `${I.svg('trash', 13)} Xóa hết`;
          }, 4000);
        }
      });
    }

    document.querySelectorAll('[data-team-sub]').forEach(btn => {
      btn.addEventListener('click', () => {
        S.data.activeTeamSubtab = btn.dataset.teamSub;
        S.save();
        render();
      });
    });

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
        expandedTeamUids.delete(btn.dataset.removeUid);
        S.removeTeamMember(btn.dataset.removeUid);
        render();
      });
    });

    document.querySelectorAll('[data-move-up-uid]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (S.moveTeamMember(btn.dataset.moveUpUid, -1)) render();
      });
    });

    document.querySelectorAll('[data-move-down-uid]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (S.moveTeamMember(btn.dataset.moveDownUid, 1)) render();
      });
    });

    document.querySelectorAll('[data-bench-uid]').forEach(btn => {
      btn.addEventListener('click', () => {
        const uid = btn.dataset.benchUid;
        expandedTeamUids.delete(uid);
        const moved = S.moveTeamMemberToPcBox(uid);
        if (moved) {
          toast(`Đã cất ${moved.name} vào PC Box 1 (giữ nguyên Lv, chiêu & chỉ số)!`);
          render();
        }
      });
    });

    document.querySelectorAll('[data-toggle-card-uid]').forEach(btn => {
      btn.addEventListener('click', () => {
        const uid = btn.dataset.toggleCardUid;
        const drawer = document.querySelector(`[data-drawer-uid="${uid}"]`);
        if (!drawer) return;
        const willOpen = drawer.hidden;
        drawer.hidden = !willOpen;
        if (willOpen) expandedTeamUids.add(uid);
        else expandedTeamUids.delete(uid);
        btn.setAttribute('aria-expanded', String(willOpen));
        btn.innerHTML = `<span>${willOpen ? 'Thu gọn' : 'Chỉnh chiêu & Chi tiết'}</span> ${I.svg('chevronDown', 13, willOpen ? 'rot-180' : '')}`;
      });
    });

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

    const refreshEvoReadyBadges = (uid) => {
      const m = S.data.team.find(x => x.uid === uid);
      if (!m) return;
      document.querySelectorAll(`[data-evo-bar-uid="${uid}"] [data-team-evolve-uid="${uid}"]`).forEach(btn => {
        const ready = isEvoConditionReady(m, btn.dataset.evoCond || '');
        btn.classList.toggle('ready', ready);
        const tag = btn.querySelector('.evo-ready-tag');
        if (tag) tag.hidden = !ready;
      });
    };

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
          ? `<span class="small" style="color:var(--danger-ink);font-weight:700">· Vượt Cap ${cap}</span>`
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
      refreshEvoReadyBadges(uid);
      refreshTeamAnalyticsPartial();
    };
    document.querySelectorAll('[data-level-uid]').forEach(inp => {
      inp.addEventListener('input', () => applyLevelPartial(inp, false));
      inp.addEventListener('change', () => applyLevelPartial(inp, true));
    });

    document.querySelectorAll('[data-team-form-uid]').forEach(btn => {
      btn.addEventListener('click', () => {
        const uid = btn.dataset.teamFormUid;
        const picked = DB.findLocal(btn.dataset.teamFormName);
        const curMon = S.data.team.find(x => x.uid === uid);
        if (!picked || !curMon) return;
        const newAbs = picked.abilities || [];
        const nextAbility = newAbs.includes(curMon.ability) ? curMon.ability : (newAbs[0] || '');
        S.updateTeamMember(uid, {
          name: picked.name,
          spriteId: picked.spriteId || null,
          types: [...picked.types],
          baseStats: picked.stats ? [...picked.stats] : curMon.baseStats,
          realStats: null,
          ability: nextAbility
        });
        toast(`Đã đổi sang dạng ${picked.name} (${picked.types.map(t => window.W2_TYPE_META[t].vi).join('/')})!`);
        render();
      });
    });

    const updateCardLiveStats = (uid) => {
      const m = S.data.team.find(x => x.uid === uid);
      const statsSlot = document.querySelector(`[data-stats-uid="${uid}"]`);
      if (!statsSlot || !m) return;
      const dex = DB.findLocal(m.name) || DB.findLocal(String(m.id)) || {};
      const baseStats = dex.stats || m.baseStats || null;
      if (!baseStats) return;
      const newStats = SC.calcStats(baseStats, m.level, m.ivs || undefined, m.evs || undefined, m.nature || '', m.id);
      if (newStats) {
        statsSlot.title = 'Chỉ số ước tính theo Level & Nature';
        statsSlot.innerHTML = newStats.map((v, i) => `<span>${statNames[i]} <strong>${v}</strong></span>`).join('');
      }
    };

    const updateCardMetaLine = (uid) => {
      const m = S.data.team.find(x => x.uid === uid);
      const metaSlot = document.querySelector(`[data-meta-uid="${uid}"]`);
      if (!metaSlot || !m) return;
      metaSlot.textContent = [
        m.nature ? `Nature: ${m.nature}` : '',
        m.heldItemName ? `Item: ${m.heldItemName}` : ''
      ].filter(Boolean).join(' · ');
    };

    const syncMemberMovesFromSlots = (uid) => {
      const m = S.data.team.find(x => x.uid === uid);
      if (!m) return;
      const selects = Array.from(document.querySelectorAll(`[data-move-slot-uid="${uid}"]`))
        .sort((a, b) => Number(a.dataset.slotIdx) - Number(b.dataset.slotIdx));
      const newMoves = [];
      const seen = new Set();
      for (const sel of selects) {
        const mid = Number(sel.value) || 0;
        if (!mid) continue;
        if (seen.has(mid)) {
          sel.value = '0';
          toast('Chiêu này đã có ở ô khác!');
          continue;
        }
        seen.add(mid);
        const arr = window.W2_MOVES_559 && window.W2_MOVES_559[mid];
        if (!arr) continue;
        const oldMv = (m.moves || []).find(x => Number(x.id) === mid);
        newMoves.push({
          id: mid,
          name: arr[0],
          type: (mid === 237 && m.hiddenPower) ? m.hiddenPower.type : arr[1],
          category: arr[2],
          pp: oldMv && oldMv.pp !== undefined ? oldMv.pp : undefined
        });
      }
      const nonStab = [...new Set(
        newMoves.filter(mv => mv.category !== 'stat' && !(m.types || []).includes(mv.type)).map(mv => mv.type)
      )];
      S.updateTeamMember(uid, {
        moves: newMoves,
        moveNames: newMoves.map(mv => mv.name),
        moveTypes: nonStab
      });

      const updated = S.data.team.find(x => x.uid === uid);
      const dispSlot = document.querySelector(`[data-moves-disp-uid="${uid}"]`);
      if (dispSlot && updated) dispSlot.innerHTML = renderTeamMovesChipsHtml(updated);

      const clearBtn = document.querySelector(`[data-clear-moves-uid="${uid}"]`);
      if (clearBtn) clearBtn.hidden = newMoves.length === 0;

      const pickedSlot = document.querySelector(`[data-picked-moves-uid="${uid}"]`);
      if (pickedSlot && updated) {
        pickedSlot.innerHTML = nonStab.length
          ? nonStab.map(t => typePill(t)).join('')
          : `<span class="small muted">${newMoves.length ? `Đã điền ${newMoves.length}/4 chiêu` : 'Chưa điền chiêu thức'}</span>`;
      }

      const stabWarnSlot = document.querySelector(`[data-stab-warn-uid="${uid}"]`);
      if (stabWarnSlot && updated) {
        if (newMoves.length > 0) {
          const atkSet = new Set(TC.getActualAttackTypes(updated).types);
          const missing = (updated.types || []).filter(t => !atkSet.has(t));
          stabWarnSlot.innerHTML = missing.length
            ? `<div class="small" style="color:var(--warn-ink)"><strong>Chưa có đòn STAB:</strong> ${missing.map(t => typePill(t)).join(' ')}</div>`
            : '';
        } else {
          stabWarnSlot.innerHTML = '';
        }
      }

      // Sync coverage picker pills inside this card
      document.querySelectorAll(`[data-toggle-move-uid="${uid}"]`).forEach(btn => {
        const isSel = nonStab.includes(btn.dataset.moveType);
        btn.classList.toggle('selected', isSel);
        btn.setAttribute('aria-pressed', String(isSel));
      });

      refreshTeamAnalyticsPartial();
    };

    document.querySelectorAll('[data-nature-uid]').forEach(sel => {
      sel.addEventListener('change', () => {
        const uid = sel.dataset.natureUid;
        S.updateTeamMember(uid, { nature: sel.value, realStats: null });
        updateCardMetaLine(uid);
        updateCardLiveStats(uid);
        refreshTeamAnalyticsPartial();
      });
    });

    document.querySelectorAll('[data-item-uid]').forEach(sel => {
      sel.addEventListener('change', () => {
        const uid = sel.dataset.itemUid;
        S.updateTeamMember(uid, { heldItemName: sel.value });
        updateCardMetaLine(uid);
        refreshTeamAnalyticsPartial();
      });
    });

    document.querySelectorAll('[data-friendship-uid]').forEach(inp => {
      inp.addEventListener('change', () => {
        const uid = inp.dataset.friendshipUid;
        const raw = inp.value.trim();
        const val = raw === '' ? null : Math.max(0, Math.min(255, Math.round(Number(raw) || 0)));
        if (val !== null) inp.value = val;
        S.updateTeamMember(uid, { friendship: val });
        const m = S.data.team.find(x => x.uid === uid);
        const fSlot = document.querySelector(`[data-friend-bar-uid="${uid}"]`);
        if (fSlot && m) {
          const isFriendEvo = FRIENDSHIP_EVO_IDS.has(m.id);
          if (val !== null && isFriendEvo) {
            const pct = Math.min(100, Math.round(val / 255 * 100));
            fSlot.innerHTML = `
              <div>
                <div style="display:flex;justify-content:space-between;margin-bottom:3px" class="small">
                  <span class="muted">Friendship <strong class="mono">${val}/255</strong></span>
                  <span style="color:${val >= 220 ? 'var(--good-ink)' : 'var(--warn-ink)'};font-weight:700">${val >= 220 ? 'Đủ mốc tiến hóa!' : `Còn ${220 - val} điểm`}</span>
                </div>
                <div class="friend-bar-track"><div class="friend-bar-fill" style="width:${pct}%"></div></div>
              </div>`;
          } else {
            fSlot.innerHTML = '';
          }
        }
        refreshEvoReadyBadges(uid);
        refreshTeamAnalyticsPartial();
      });
    });

    document.querySelectorAll('[data-move-slot-uid]').forEach(sel => {
      sel.addEventListener('change', () => syncMemberMovesFromSlots(sel.dataset.moveSlotUid));
    });

    document.querySelectorAll('[data-autofill-moves-uid]').forEach(btn => {
      btn.addEventListener('click', () => {
        const uid = btn.dataset.autofillMovesUid;
        const m = S.data.team.find(x => x.uid === uid);
        if (!m || !MA) return;
        const view = MA.getLearnsetView(m, S.data.currentStage);
        if (!view || !view.recommended.length) return;
        const newMoves = view.recommended.slice(0, 4).map(r => ({
          id: r.id, name: r.name, type: r.type, category: r.category
        }));
        const nonStab = [...new Set(
          newMoves.filter(mv => mv.category !== 'stat' && !(m.types || []).includes(mv.type)).map(mv => mv.type)
        )];
        S.updateTeamMember(uid, {
          moves: newMoves,
          moveNames: newMoves.map(mv => mv.name),
          moveTypes: nonStab
        });
        expandedTeamUids.add(uid);
        toast(`Đã điền 4 chiêu đề xuất cho ${m.name}!`);
        render();
      });
    });

    document.querySelectorAll('[data-clear-moves-uid]').forEach(btn => {
      btn.addEventListener('click', () => {
        const uid = btn.dataset.clearMovesUid;
        const m = S.data.team.find(x => x.uid === uid);
        if (!m) return;
        S.updateTeamMember(uid, { moves: [], moveNames: [], moveTypes: [] });
        expandedTeamUids.add(uid);
        toast(`Đã xóa 4 ô chiêu của ${m.name}.`);
        render();
      });
    });

    document.querySelectorAll('[data-ability-uid]').forEach(sel => {
      sel.addEventListener('change', () => {
        const uid = sel.dataset.abilityUid;
        S.updateTeamMember(uid, { ability: sel.value });
        const descSlot = document.querySelector(`[data-ability-desc-uid="${uid}"]`);
        if (descSlot) {
          const desc = AB ? AB.getDesc(sel.value) : '';
          descSlot.innerHTML = desc ? `<strong style="color:var(--ink-secondary)">${esc(sel.value)}:</strong> ${esc(desc)}` : '';
        }
        refreshTeamAnalyticsPartial();
      });
    });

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
        const hasReal = Array.isArray(updatedMon?.moves) && updatedMon.moves.length > 0;
        const pickedSlot = document.querySelector(`[data-picked-moves-uid="${uid}"]`);
        if (pickedSlot && updatedMon) {
          const picked = updatedMon.moveTypes || [];
          pickedSlot.innerHTML = picked.length
            ? picked.map(t => typePill(t)).join('')
            : `<span class="small muted">${hasReal ? `Đã điền ${updatedMon.moves.length}/4 chiêu` : 'Chưa điền chiêu thức'}</span>`;
        }
        const stabWarnSlot = document.querySelector(`[data-stab-warn-uid="${uid}"]`);
        if (stabWarnSlot && updatedMon && hasReal) {
          const atkSet = new Set(TC.getActualAttackTypes(updatedMon).types);
          const missing = (updatedMon.types || []).filter(t => !atkSet.has(t));
          stabWarnSlot.innerHTML = missing.length
            ? `<div class="small" style="color:var(--warn-ink)"><strong>Chưa có đòn STAB:</strong> ${missing.map(t => typePill(t)).join(' ')}</div>`
            : '';
        }
        refreshTeamAnalyticsPartial();
      });
    });

    const pcSearchEl = document.getElementById('pcBoxSearchInput');
    if (pcSearchEl) {
      pcSearchEl.addEventListener('input', () => {
        pcBoxSearch = pcSearchEl.value;
        refreshPcBoxGridOnly();
      });
    }
    const pcFilterEl = document.getElementById('pcBoxFilterSelect');
    if (pcFilterEl) {
      pcFilterEl.addEventListener('change', () => {
        pcBoxFilter = pcFilterEl.value;
        refreshPcBoxGridOnly();
      });
    }
    bindPcBoxGridEvents();
    bindTeamAnalyticsEvents();
    const gridSlot = document.getElementById('teamGridSlot');
    if (gridSlot) {
      gridSlot.querySelectorAll('[data-team-evolve-uid]').forEach(btn => {
        btn.addEventListener('click', () => {
          const uid = btn.dataset.teamEvolveUid;
          const targetId = Number(btn.dataset.evolveTarget);
          if (uid && targetId) evolveTeamMemberInPlace(uid, targetId);
        });
      });
      bindSimMoveButtons(gridSlot);
      bindEvoInspectButtons(gridSlot);
      gridSlot.querySelectorAll('[data-open-moveset]').forEach(btn => {
        btn.addEventListener('click', () => {
          const p = DB.findLocal(btn.dataset.openMoveset);
          if (!p) return;
          S.data.activeTab = 'battle';
          S.data.battleMode = 'wild';
          S.data.customEnemy = p;
          wildSearchQuery = p.name;
          wildAbilityOverride = (p.abilities && p.abilities[0]) || '';
          bossFormPreview = null;
          S.save();
          render();
          const sec = document.getElementById('pokemonMovesetSection');
          if (sec) sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
      });
    }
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
                <div class="area-tag">${esc(e.area)} <span class="muted">· ${esc(e.rate)}${stInfo ? ` · ${esc(stInfo.short)}` : ''}</span></div>
                <div class="enemy-meta-row" style="margin-bottom:6px">
                  <span class="pill-row">${e.types.map(t => typePill(t)).join('')}</span>
                  ${S.data.nuzlockeMode ? `<span class="small muted">Khu: ${esc(zone)}</span>` : ''}
                  ${isNuzLocked ? `<span class="small" style="color:var(--danger-ink);font-weight:600">· Đã bắt ở khu này</span>` : ''}
                </div>
                <div class="small muted" style="margin-bottom:9px">${esc(e.note)}</div>
                <div style="display:flex;gap:6px;flex-wrap:wrap">
                  <button class="btn btn-sm ${isCaught ? 'btn-primary' : ''}" data-toggle-caught="${esc(key)}" data-area="${esc(e.area)}" aria-pressed="${isCaught}" ${isNuzLocked ? 'disabled title="Nuzlocke: Bỏ tích con đã bắt ở khu vực này trước nếu muốn đổi"' : ''}>
                    ${I.svg(isCaught ? 'checkCircle' : (isNuzLocked ? 'lock' : 'circle'), 13)} ${isCaught ? 'Đã bắt' : (isNuzLocked ? 'Khóa' : 'Đánh dấu bắt')}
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
          <h2 class="panel-title">${I.svg('compass', 16)} Tìm Pokémon White 2</h2>
          <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">
            <span class="small muted mono" id="caughtCounterSlot">Đã bắt: <strong>${caughtCount}</strong></span>
            <button class="btn btn-sm nuz-toggle-btn ${S.data.nuzlockeMode ? 'active' : ''}" id="btnRouteNuzlocke" aria-pressed="${!!S.data.nuzlockeMode}">
              ${I.svg('skull', 13)} Nuzlocke: ${S.data.nuzlockeMode ? 'BẬT' : 'Tắt'}
            </button>
          </div>
        </div>

        <div class="inline-filters">
          <div class="mode-switch" role="group" aria-label="Phạm vi tuyến đường">
            <button class="mode-btn ${scope === 'upto' ? 'active' : ''}" data-scope="upto" aria-pressed="${scope === 'upto'}">Đến ${esc(curStageShort)}</button>
            <button class="mode-btn ${scope === 'exact' ? 'active' : ''}" data-scope="exact" aria-pressed="${scope === 'exact'}">Mới mở</button>
            <button class="mode-btn ${scope === 'all' ? 'active' : ''}" data-scope="all" aria-pressed="${scope === 'all'}">Tất cả</button>
          </div>
          <select id="routeTypeSelect" class="select select-compact" aria-label="Lọc theo Hệ">
            <option value="all" ${fType === 'all' ? 'selected' : ''}>Tất cả 17 hệ</option>
            ${window.W2_TYPES.map(t => `<option value="${t}" ${fType === t ? 'selected' : ''}>Hệ ${esc(window.W2_TYPE_META[t].vi)}</option>`).join('')}
          </select>
          <input id="routeSearchInput" class="input input-compact" style="flex:1;min-width:180px" aria-label="Lọc theo tên Pokémon hoặc khu vực" placeholder="Tìm theo tên hoặc khu vực..." value="${esc(S.data.routeSearch)}" />
        </div>
      </div>

      <div class="routes-info-note">
        <strong>Lưu ý:</strong> Mục này tuyển chọn <strong>${window.W2_ENCOUNTERS.length} Pokémon tiêu biểu dễ chơi &amp; độc quyền Pokémon White 2</strong> theo từng giai đoạn Gym (không phải toàn bộ cỏ hoang). Để tra đủ toàn bộ <strong>649 loài Gen 1–5</strong>, hãy dùng ô tìm kiếm ở tab <strong>Soi Trận &amp; Gym → Tra nhanh</strong>!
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
      counter.innerHTML = `Đã bắt: <strong>${Object.keys(S.data.caughtKeys).length}</strong>`;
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

    const routeTypeSel = document.getElementById('routeTypeSelect');
    if (routeTypeSel) {
      routeTypeSel.addEventListener('change', () => {
        S.data.routeFilterType = routeTypeSel.value;
        S.save();
        refreshRoutesGridOnly();
      });
    }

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
  function renderMoveDexCardHtml(mv) {
    const catLabel = mv.category === 'phys' ? 'Vật lý' : (mv.category === 'spec' ? 'Đặc biệt' : 'Hỗ trợ');
    const accTxt = mv.acc ? `${mv.acc}%` : (mv.neverMiss ? 'Chắc trúng' : '—');
    const bpCls = mv.power >= 100 ? 'top' : (mv.power >= 75 ? 'hi' : '');
    const seTypes = mv.category !== 'stat'
      ? window.W2_TYPES.filter(def => TC.getSingleMult(mv.type, def) >= 2)
      : [];
    const priBadge = mv.priority !== 0
      ? `<span class="move-pri-badge" title="Độ ưu tiên ra đòn">${mv.priority > 0 ? `Ưu tiên +${mv.priority}` : `Đi sau ${mv.priority}`}</span>`
      : '';
    const sourceBadge = mv.tmCode
      ? `<span class="lvl-badge">${esc(mv.tmCode)}</span>`
      : (mv.tutorCost ? `<span class="lvl-badge" title="Move Tutor tại ${esc(mv.tutorCity)}">${esc(mv.tutorCost)}</span>` : '');

    return `
      <div class="move-dex-card">
        <div class="move-dex-head">
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;min-width:0">
            <button type="button" class="move-link-btn" style="font-family:var(--font-heading);font-size:14.5px" data-inspect-move="${mv.id}">${esc(mv.name)}</button>
            ${typePill(mv.type)}
            <span class="mv-cat-pill ${mv.category}">${catLabel}</span>
          </div>
          <div style="display:flex;align-items:center;gap:5px;flex-wrap:wrap">
            ${priBadge}
            ${sourceBadge}
          </div>
        </div>
        <div class="move-dex-stats">
          <div class="move-stat-box">
            <span class="move-stat-label">Sức mạnh (BP)</span>
            <span class="move-stat-val ${bpCls}">${mv.power > 0 ? mv.power : '—'}</span>
          </div>
          <div class="move-stat-box">
            <span class="move-stat-label">Chính xác</span>
            <span class="move-stat-val" style="font-size:13px">${accTxt}</span>
          </div>
          <div class="move-stat-box">
            <span class="move-stat-label">PP (Gen 5)</span>
            <span class="move-stat-val">${mv.pp || '—'}</span>
          </div>
        </div>
        <div class="small" style="color:var(--ink-secondary);line-height:1.45">${esc(mv.effect)}</div>
        ${seTypes.length ? `
          <div class="small muted" style="display:flex;align-items:center;gap:4px;flex-wrap:wrap;margin-top:2px">
            <strong style="color:var(--good-ink)">Đánh 2x:</strong>
            ${seTypes.map(t => typePill(t)).join('')}
          </div>
        ` : ''}
      </div>
    `;
  }

  function renderMovesDexGridHtml() {
    if (!MD) return '';
    const matches = MD.search(guideMoveSearch, {
      type: guideMoveType,
      category: guideMoveCat,
      sort: guideMoveSort
    });
    if (!matches.length) {
      return `<div class="empty-state" style="padding:20px">Không tìm thấy chiêu thức nào khớp "${esc(guideMoveSearch)}".</div>`;
    }
    const isFiltered = Boolean(guideMoveSearch.trim() || guideMoveType !== 'all' || guideMoveCat !== 'all');
    const shown = isFiltered ? matches.slice(0, Math.max(120, guideMoveLimit)) : matches.slice(0, guideMoveLimit);
    const remain = matches.length - shown.length;
    return `
      <div class="small muted" style="margin-bottom:8px">Tìm thấy <strong class="mono" style="color:var(--ink-primary)">${matches.length}</strong> chiêu thức Gen 1–5 (sức mạnh &amp; PP chuẩn Pokémon White 2)</div>
      <div class="move-dex-grid">
        ${shown.map(mv => renderMoveDexCardHtml(mv)).join('')}
      </div>
      ${remain > 0 ? `
        <div style="margin-top:12px;text-align:center">
          <button type="button" class="btn btn-sm" id="btnMovesShowMore">Hiện thêm (còn ${remain} chiêu)</button>
        </div>
      ` : ''}
    `;
  }

  function renderAbilitiesGridHtml() {
    if (!AB) return '';
    const q = guideAbilitySearch.trim().toLowerCase();
    const catLabels = { atk: 'Tấn công', def: 'Phòng thủ', spd: 'Tốc độ / Thời tiết', util: 'Hỗ trợ / Trạng thái' };
    const list = AB.getAll().filter(ab => {
      if (guideAbilityCat !== 'all' && ab.cat !== guideAbilityCat) return false;
      if (q && !(`${ab.name} ${ab.desc}`.toLowerCase().includes(q))) return false;
      return true;
    });
    if (!list.length) {
      return `<div class="empty-state" style="padding:20px">Không tìm thấy Ability nào khớp "${esc(guideAbilitySearch)}".</div>`;
    }
    return `
      <div class="two-col-grid">
        ${list.map(ab => `
          <div class="item-card">
            <div style="display:flex;justify-content:space-between;gap:8px;align-items:center;margin-bottom:5px">
              <strong style="font-family:var(--font-heading)">${esc(ab.name)}</strong>
              <span class="ability-cat-tag ${ab.cat}">${catLabels[ab.cat] || 'Khác'}</span>
            </div>
            <div class="small" style="color:var(--ink-secondary);line-height:1.48">${esc(ab.desc)}</div>
          </div>
        `).join('')}
      </div>
    `;
  }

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
            <h3 class="panel-title">${I.svg('disc', 16)} TM &amp; HM Cốt Lõi (${tms.length})</h3>
            <div class="inline-filters">
              <div class="mode-switch">
                <button class="mode-btn ${guideTmScope === 'all' ? 'active' : ''}" data-tm-scope="all">Tất cả</button>
                <button class="mode-btn ${guideTmScope === 'unlocked' ? 'active' : ''}" data-tm-scope="unlocked">≤ Stage ${curStage}</button>
                <button class="mode-btn ${guideTmScope === 'postgame' ? 'active' : ''}" data-tm-scope="postgame">Post-game</button>
              </div>
              <select id="guideTmTypeSelect" class="select select-compact" aria-label="Lọc TM theo Hệ">
                <option value="all" ${guideTmType === 'all' ? 'selected' : ''}>Tất cả hệ</option>
                ${window.W2_TYPES.map(t => `<option value="${t}" ${guideTmType === t ? 'selected' : ''}>Hệ ${esc(window.W2_TYPE_META[t].vi)}</option>`).join('')}
              </select>
            </div>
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
                      <button type="button" class="move-link-btn" style="font-family:var(--font-heading)" data-inspect-move="${esc(tm.move)}">${esc(tm.move)}</button>
                    </div>
                    <span class="small" style="font-weight:600;color:${unlocked ? 'var(--good-ink)' : 'var(--ink-muted)'}">
                      ${unlocked ? 'Lấy được rồi' : (isPost ? 'Post-game' : `Từ Stage ${tm.stage}`)}
                    </span>
                  </div>
                  <div class="enemy-meta-row" style="margin-bottom:6px">
                    ${typePill(tm.type)}
                    <span class="small muted">${esc(tm.cat)} · <span class="mono">BP ${esc(tm.power)}</span></span>
                  </div>
                  <div class="small" style="margin-bottom:4px"><strong>Vị trí:</strong> ${esc(tm.where)}</div>
                  <div class="small muted"><strong>Hợp với:</strong> ${esc(tm.bestFor)}</div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      `;
    } else if (sub === 'moves') {
      const mvCats = [
        { id: 'all', label: 'Tất cả (559)' },
        { id: 'phys', label: 'Vật lý' },
        { id: 'spec', label: 'Đặc biệt' },
        { id: 'stat', label: 'Hỗ trợ' }
      ];
      body = `
        <div class="panel">
          <div class="panel-header">
            <h3 class="panel-title">${I.svg('zap', 16)} Từ Điển Chiêu Thức Gen 1–5 (Chuẩn White 2)</h3>
            <span class="small muted">Sức mạnh (BP) · Chính xác · PP · Tác dụng Gen 5</span>
          </div>
          <div class="move-dex-toolbar">
            <input id="guideMoveSearchInput" class="input input-compact" style="flex:1;min-width:210px" aria-label="Tìm tên hoặc tác dụng chiêu thức"
              placeholder="Tìm chiêu (VD: Tackle, Ice Punch, Earthquake, ưu tiên, bỏng...)" value="${esc(guideMoveSearch)}" />
            <select id="guideMoveTypeSelect" class="select select-compact" aria-label="Lọc chiêu theo Hệ">
              <option value="all" ${guideMoveType === 'all' ? 'selected' : ''}>Tất cả hệ</option>
              ${window.W2_TYPES.map(t => `<option value="${t}" ${guideMoveType === t ? 'selected' : ''}>Hệ ${esc(window.W2_TYPE_META[t].vi)}</option>`).join('')}
            </select>
            <select id="guideMoveSortSelect" class="select select-compact" aria-label="Sắp xếp chiêu thức">
              <option value="power" ${guideMoveSort === 'power' ? 'selected' : ''}>Sức mạnh cao → thấp</option>
              <option value="name" ${guideMoveSort === 'name' ? 'selected' : ''}>Tên A → Z</option>
              <option value="acc" ${guideMoveSort === 'acc' ? 'selected' : ''}>Chính xác cao → thấp</option>
            </select>
          </div>
          <div class="boss-group-tabs" style="margin-bottom:14px">
            ${mvCats.map(c => `<button class="filter-tab ${guideMoveCat === c.id ? 'active' : ''}" data-mv-cat="${c.id}" aria-pressed="${guideMoveCat === c.id}">${c.label}</button>`).join('')}
          </div>
          <div id="guideMoveGridSlot">${renderMovesDexGridHtml()}</div>
        </div>
      `;
    } else if (sub === 'abilities') {
      const abCats = [
        { id: 'all', label: `Tất cả (${AB ? AB.getAll().length : 0})` },
        { id: 'atk', label: 'Tấn công' },
        { id: 'def', label: 'Phòng thủ / Miễn nhiễm' },
        { id: 'spd', label: 'Tốc độ / Thời tiết' },
        { id: 'util', label: 'Hỗ trợ / Trạng thái' }
      ];
      body = `
        <div class="panel">
          <div class="panel-header">
            <h3 class="panel-title">${I.svg('sparkles', 16)} Từ Điển Ability Gen 1–5 (Chuẩn Pokémon White 2)</h3>
            <input id="guideAbilitySearchInput" class="input input-compact" style="min-width:220px" aria-label="Tìm tên hoặc tác dụng Ability" placeholder="Tìm Ability (VD: Moxie, Levitate, giảm Attack...)" value="${esc(guideAbilitySearch)}" />
          </div>
          <div class="boss-group-tabs" style="margin-bottom:14px">
            ${abCats.map(c => `<button class="filter-tab ${guideAbilityCat === c.id ? 'active' : ''}" data-ab-cat="${c.id}" aria-pressed="${guideAbilityCat === c.id}">${c.label}</button>`).join('')}
          </div>
          <div id="guideAbilityGridSlot">${renderAbilitiesGridHtml()}</div>
        </div>
      `;
    } else if (sub === 'items') {
      const cats = ['all', 'Đá tiến hóa', 'Luyện cấp', 'Kinh tế', 'Chiến đấu', 'Tiến hóa', 'Tiện ích'];
      const items = window.W2_ITEMS_GUIDE.filter(it => guideItemFilter === 'all' || it.type === guideItemFilter);
      body = `
        <div class="panel">
          <div class="panel-header">
            <h3 class="panel-title">${I.svg('gem', 16)} Đá Tiến Hóa &amp; Vật Phẩm</h3>
          </div>
          <div class="boss-group-tabs" style="margin-bottom:14px">
            ${cats.map(c => `<button class="filter-tab ${guideItemFilter === c ? 'active' : ''}" data-item-cat="${esc(c)}" aria-pressed="${guideItemFilter === c}">${c === 'all' ? 'Tất cả' : esc(c)}</button>`).join('')}
          </div>
          <div class="two-col-grid">
            ${items.map(it => {
              const unlocked = it.stage <= curStage;
              return `
                <div class="item-card">
                  <div style="display:flex;justify-content:space-between;gap:8px;align-items:center;margin-bottom:4px">
                    <strong style="font-family:var(--font-heading)">${esc(it.name)}</strong>
                    <span class="small" style="font-weight:600;color:${unlocked ? 'var(--good-ink)' : 'var(--ink-muted)'}">
                      ${unlocked ? 'Lấy được rồi' : `Từ Stage ${it.stage}`}
                    </span>
                  </div>
                  <div class="small muted" style="margin-bottom:5px">${esc(it.type)}</div>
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
          <strong>Mẹo farm Shard nhanh trong White 2:</strong> Chạy qua lại trong hang (Relic Passage, Chargestone Cave, Reversal Mountain) rồi chạy vào <strong>Đám Bụi (Dust Cloud)</strong> để nhặt Red / Blue / Yellow / Green Shard và Đá tiến hóa, hoặc dùng Dowsing Machine rà vật phẩm ẩn.
        </div>
        <div class="two-col-grid">
          ${window.W2_MOVE_TUTORS.map(tut => `
            <div class="tutor-card">
              <div class="panel-header" style="margin-bottom:6px">
                <h3 class="panel-title">${I.svg('gradCap', 16)} ${esc(tut.city)}</h3>
                <span class="type-pill" style="background:${tut.shardColor};color:#fff">${esc(tut.shard)}</span>
              </div>
              <div class="small muted" style="margin-bottom:10px">${esc(tut.where)}</div>
              ${tut.highlights.map(h => `
                <div class="tutor-move-row">
                  <div>
                    <button type="button" class="move-link-btn" data-inspect-move="${esc(h.move)}">${esc(h.move)}</button>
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
      <div class="battle-toolbar" style="margin-bottom:14px">
        <div class="mode-switch" role="group" aria-label="Mục tra cứu">
          <button class="mode-btn ${sub === 'typechart' ? 'active' : ''}" data-guide-sub="typechart" aria-pressed="${sub === 'typechart'}">
            ${I.svg('grid', 14)} Bảng Hệ Gen 5
          </button>
          <button class="mode-btn ${sub === 'moves' ? 'active' : ''}" data-guide-sub="moves" aria-pressed="${sub === 'moves'}">
            ${I.svg('zap', 14)} Chiêu Thức (559)
          </button>
          <button class="mode-btn ${sub === 'tms' ? 'active' : ''}" data-guide-sub="tms" aria-pressed="${sub === 'tms'}">
            ${I.svg('disc', 14)} TM / HM
          </button>
          <button class="mode-btn ${sub === 'items' ? 'active' : ''}" data-guide-sub="items" aria-pressed="${sub === 'items'}">
            ${I.svg('gem', 14)} Đá &amp; Vật Phẩm
          </button>
          <button class="mode-btn ${sub === 'tutors' ? 'active' : ''}" data-guide-sub="tutors" aria-pressed="${sub === 'tutors'}">
            ${I.svg('gradCap', 14)} Move Tutor
          </button>
          <button class="mode-btn ${sub === 'abilities' ? 'active' : ''}" data-guide-sub="abilities" aria-pressed="${sub === 'abilities'}">
            ${I.svg('sparkles', 14)} Ability Gen 5
          </button>
        </div>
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

    const tmTypeSel = document.getElementById('guideTmTypeSelect');
    if (tmTypeSel) {
      tmTypeSel.addEventListener('change', () => { guideTmType = tmTypeSel.value; render(); });
    }

    const refreshMovesDexOnly = () => {
      const slot = document.getElementById('guideMoveGridSlot');
      if (!slot) return;
      slot.innerHTML = renderMovesDexGridHtml();
      const moreBtn = document.getElementById('btnMovesShowMore');
      if (moreBtn) {
        moreBtn.addEventListener('click', () => {
          guideMoveLimit += 80;
          refreshMovesDexOnly();
        });
      }
    };
    const mvSearch = document.getElementById('guideMoveSearchInput');
    if (mvSearch) {
      mvSearch.addEventListener('input', () => {
        guideMoveSearch = mvSearch.value;
        guideMoveLimit = 60;
        refreshMovesDexOnly();
      });
    }
    const mvTypeSel = document.getElementById('guideMoveTypeSelect');
    if (mvTypeSel) {
      mvTypeSel.addEventListener('change', () => {
        guideMoveType = mvTypeSel.value;
        guideMoveLimit = 60;
        refreshMovesDexOnly();
      });
    }
    const mvSortSel = document.getElementById('guideMoveSortSelect');
    if (mvSortSel) {
      mvSortSel.addEventListener('change', () => {
        guideMoveSort = mvSortSel.value;
        refreshMovesDexOnly();
      });
    }
    document.querySelectorAll('[data-mv-cat]').forEach(btn => {
      btn.addEventListener('click', () => {
        guideMoveCat = btn.dataset.mvCat;
        guideMoveLimit = 60;
        document.querySelectorAll('[data-mv-cat]').forEach(b => {
          const act = b.dataset.mvCat === guideMoveCat;
          b.classList.toggle('active', act);
          b.setAttribute('aria-pressed', String(act));
        });
        refreshMovesDexOnly();
      });
    });
    const initMoreBtn = document.getElementById('btnMovesShowMore');
    if (initMoreBtn) {
      initMoreBtn.addEventListener('click', () => {
        guideMoveLimit += 80;
        refreshMovesDexOnly();
      });
    }

    const refreshAbilitiesOnly = () => {
      const slot = document.getElementById('guideAbilityGridSlot');
      if (slot) slot.innerHTML = renderAbilitiesGridHtml();
    };
    const abSearch = document.getElementById('guideAbilitySearchInput');
    if (abSearch) {
      abSearch.addEventListener('input', () => {
        guideAbilitySearch = abSearch.value;
        refreshAbilitiesOnly();
      });
    }
    document.querySelectorAll('[data-ab-cat]').forEach(btn => {
      btn.addEventListener('click', () => {
        guideAbilityCat = btn.dataset.abCat;
        document.querySelectorAll('[data-ab-cat]').forEach(b => {
          const act = b.dataset.abCat === guideAbilityCat;
          b.classList.toggle('active', act);
          b.setAttribute('aria-pressed', String(act));
        });
        refreshAbilitiesOnly();
      });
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
  async function loadSavArrayBuffer(buf, sourcePrefix = '') {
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
    pcBoxSearch = '';
    pcBoxFilter = 'all';
    expandedTeamUids.clear();
    const detectedStarter = S.detectStarterFromIds([
      ...parsed.party.map(p => p.id),
      ...pcBox.map(p => p.id)
    ]);
    if (detectedStarter) S.data.playerStarter = detectedStarter;

    S.data.trainerMeta = {
      trainerName: parsed.trainerName,
      playtime: parsed.playtime,
      money: parsed.money,
      badgeCount: parsed.badgeCount,
      versionName: parsed.versionName || 'Pokémon White 2'
    };
    S.data.dismissedOnboarding = true;
    S.data.currentStage = parsed.suggestedStage;
    const nextBoss = window.W2_BOSSES.find(b => b.stage === parsed.suggestedStage && b.group === 'gym')
      || window.W2_BOSSES.find(b => b.stage === parsed.suggestedStage);
    if (nextBoss) {
      S.data.selectedBossId = nextBoss.id;
      S.data.selectedBossSlot = 0;
      if (S.data.bossGroupFilter !== 'all') {
        S.data.bossGroupFilter = nextBoss.group;
      }
    }
    S.save();
    const b2Note = parsed.versionId === 23 ? ' · Lưu ý: lộ trình/khu vực trong app theo White 2' : '';
    toast(`${sourcePrefix}Đã nạp "${parsed.trainerName}" [${parsed.versionName}] (${parsed.badgeCount} huy hiệu • ${S.data.team.length} Party • ${S.data.pcBox.length} PC Box${b2Note})!`);
    render();
    return parsed;
  }

  async function handleSavFile(file) {
    if (!file) return;
    try {
      const buf = await file.arrayBuffer();
      await loadSavArrayBuffer(buf, '');
    } catch (err) {
      toast('Lỗi đọc .sav: ' + err.message);
    }
  }

  // ==========================================================================
  // WIRELESS DSi WI-FI SYNC MODAL, SD BROWSER, AUTO-POLL & CROSS-DEVICE #sync
  // ==========================================================================
  let dsiSyncModalEl = null;
  let dsiSyncActiveTab = 'wifi'; // 'wifi' | 'phone' | 'setup'
  let dsiBridgeInfo = null;
  let dsiSessionPass = '';
  let dsiBrowseState = null; // { dir, entries }
  let dsiPollTimer = null;

  function getBridgeBaseUrl() {
    if (location.protocol === 'http:' && location.port && location.port !== '80') {
      return location.origin;
    }
    const cfg = S.data.dsiSync || {};
    return String(cfg.bridgeUrl || 'http://127.0.0.1:47200').replace(/\/+$/, '');
  }

  function updateBridgeDotUi() {
    const dot = document.getElementById('dsiBridgeDot');
    if (dot) dot.hidden = !(dsiBridgeInfo && dsiBridgeInfo.ok);
  }

  async function pingDsiBridge(timeoutMs = 1500) {
    const base = getBridgeBaseUrl();
    const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), timeoutMs) : null;
    try {
      const resp = await fetch(`${base}/api/ping`, {
        cache: 'no-store',
        signal: ctrl ? ctrl.signal : undefined
      });
      if (!resp.ok) throw new Error('HTTP ' + resp.status);
      const data = await resp.json();
      if (data && data.app === 'unova-dsi-bridge') {
        dsiBridgeInfo = data;
        updateBridgeDotUi();
        return data;
      }
    } catch (_e) {
      // Bridge not running
    } finally {
      if (timer) clearTimeout(timer);
    }
    dsiBridgeInfo = null;
    updateBridgeDotUi();
    return null;
  }

  async function fetchCachedSaveFromBridge(prefix = 'Wi-Fi DSi · ') {
    const base = getBridgeBaseUrl();
    const resp = await fetch(`${base}/api/latest.sav`, { cache: 'no-store' });
    if (!resp.ok) {
      let msg = 'Chưa có file save nào trên Bridge.';
      try { const j = await resp.json(); if (j.error) msg = j.error; } catch (_e) {}
      throw new Error(msg);
    }
    const etag = resp.headers.get('ETag') || '';
    const syncTime = resp.headers.get('X-Sync-Time') || new Date().toISOString();
    const buf = await resp.arrayBuffer();
    await loadSavArrayBuffer(buf, prefix);
    if (!S.data.dsiSync) S.data.dsiSync = {};
    if (etag) S.data.dsiSync.lastEtag = etag;
    S.data.dsiSync.lastSyncAt = syncTime;
    S.save();
  }

  function syncAutoPollTimer() {
    if (dsiPollTimer) { clearInterval(dsiPollTimer); dsiPollTimer = null; }
    if (!(S.data.dsiSync && S.data.dsiSync.autoPoll)) return;
    dsiPollTimer = setInterval(async () => {
      const info = await pingDsiBridge(1500);
      if (info && info.hasCachedSave && info.etag && info.etag !== (S.data.dsiSync && S.data.dsiSync.lastEtag)) {
        try {
          await fetchCachedSaveFromBridge('Tự đồng bộ · ');
        } catch (_e) {}
      }
    }, 5000);
  }

  function closeDsiSyncModal() {
    if (dsiSyncModalEl) dsiSyncModalEl.hidden = true;
  }

  function buildShareSyncUrl() {
    const base = (location.protocol === 'http:' || location.protocol === 'https:')
      ? `${location.origin}${location.pathname}`
      : 'https://dreamfog20.github.io/pokemon-white2-companion/';
    return `${base}#sync=${S.encodeSyncPayload()}`;
  }

  function renderDsiSyncModalContent() {
    if (!dsiSyncModalEl) return;
    const cfg = S.data.dsiSync || {};
    const online = Boolean(dsiBridgeInfo && dsiBridgeInfo.ok);
    const tab = dsiSyncActiveTab;
    const shareUrl = S.data.team.length ? buildShareSyncUrl() : '';

    let tabBody = '';
    if (tab === 'wifi') {
      const parentDir = dsiBrowseState && dsiBrowseState.dir && dsiBrowseState.dir !== '/'
        ? (dsiBrowseState.dir.split('/').slice(0, -1).join('/') || '/')
        : null;

      tabBody = `
        <div class="dsi-status-bar ${online ? 'online' : 'offline'}">
          <div style="display:flex;align-items:center;gap:8px;min-width:0;flex:1">
            ${I.svg(online ? 'checkCircle' : 'alertTriangle', 15)}
            <div class="small" style="line-height:1.4">
              ${online
                ? `<strong>Bridge đang chạy</strong> <span class="mono">(${esc(getBridgeBaseUrl())})</span>${dsiBridgeInfo.hasCachedSave ? `<br><span class="muted">Bản gần nhất: <strong>${esc(dsiBridgeInfo.lastFileName)}</strong></span>` : ''}`
                : `<strong>Chưa thấy Bridge trên PC</strong><br><span class="muted">Mở file <code>Start-DSi-Sync.bat</code> trong thư mục app rồi bấm Kiểm tra lại.</span>`}
            </div>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap">
            <button type="button" class="btn btn-sm" id="btnDsiRecheck">${I.svg('refresh', 12)} Kiểm tra</button>
            ${online && dsiBridgeInfo.hasCachedSave ? `<button type="button" class="btn btn-primary btn-sm" id="btnDsiLoadCached">${I.svg('download', 12)} Nạp bản gần nhất</button>` : ''}
          </div>
        </div>

        <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">
          <span class="small muted" style="font-weight:600">Preset máy DSi:</span>
          <button type="button" class="filter-tab ${Number(cfg.port || 21) === 21 ? 'active' : ''}" data-dsi-preset="21">DSi FTP (WPA2 · Cổng 21)</button>
          <button type="button" class="filter-tab ${Number(cfg.port) === 5000 ? 'active' : ''}" data-dsi-preset="5000">ftpd.nds (Cổng 5000)</button>
        </div>

        <div class="dsi-form-grid">
          <div>
            <label for="dsiHostInp" class="small muted">IP máy DSi (xem trên màn hình DSi)</label>
            <input id="dsiHostInp" class="input mono" placeholder="VD: 192.168.1.42" value="${esc(cfg.host || '')}" />
          </div>
          <div>
            <label for="dsiPortInp" class="small muted">Cổng FTP</label>
            <input id="dsiPortInp" type="number" min="1" max="65535" class="input mono" value="${esc(cfg.port || 21)}" />
          </div>
        </div>

        <div class="dsi-form-grid two">
          <div>
            <label for="dsiUserInp" class="small muted">User (để trống nếu ẩn danh)</label>
            <input id="dsiUserInp" class="input mono" placeholder="(trống hoặc tên user)" value="${esc(cfg.user || '')}" />
          </div>
          <div>
            <label for="dsiPassInp" class="small muted">Mật khẩu / Mã PIN trên DSi</label>
            <input id="dsiPassInp" class="input mono" placeholder="Mã PIN hiện trên DSi" value="${esc(dsiSessionPass)}" />
          </div>
        </div>

        <div>
          <label for="dsiPathInp" class="small muted">Đường dẫn file .sav trên thẻ SD DSi</label>
          <div style="display:flex;gap:6px;margin-top:3px">
            <input id="dsiPathInp" class="input mono" style="flex:1;min-width:0" placeholder="VD: /sd/1. Game NDS/saves/PKM-White2.sav" value="${esc(cfg.remotePath || '')}" />
            <button type="button" class="btn btn-sm" id="btnDsiBrowse" style="white-space:nowrap" ${online ? '' : 'disabled'}>${I.svg('folder', 13)} Duyệt thẻ SD</button>
          </div>
        </div>

        ${dsiBrowseState ? `
          <div class="ftp-browser-box">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap">
              <span class="small mono" style="color:var(--ink-secondary)">Thư mục: <strong>${esc(dsiBrowseState.dir)}</strong></span>
              ${parentDir ? `<button type="button" class="btn btn-sm" id="btnFtpUp">← Thư mục cha</button>` : ''}
            </div>
            <div class="ftp-browser-list">
              ${dsiBrowseState.entries.length ? dsiBrowseState.entries.map(en => `
                <button type="button" class="ftp-entry-btn ${en.isSav ? 'is-sav' : ''}"
                  data-ftp-entry="${esc(en.path)}" data-ftp-isdir="${en.isDir ? '1' : '0'}">
                  <span class="ftp-entry-name">${I.svg(en.isDir ? 'folder' : 'gamepad', 13)} <span>${esc(en.name)}</span></span>
                  <span class="small muted mono">${en.isDir ? 'Mở →' : `${Math.round((en.size || 0) / 1024)} KB`}</span>
                </button>
              `).join('') : '<div class="small muted" style="padding:8px">Không có thư mục hoặc file .sav nào ở đây.</div>'}
            </div>
          </div>
        ` : ''}

        <div id="dsiSyncMsgSlot" class="small muted"></div>

        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap">
          <label class="small" style="display:inline-flex;align-items:center;gap:6px;cursor:pointer;color:var(--ink-secondary)">
            <input type="checkbox" id="chkDsiAutoPoll" ${cfg.autoPoll ? 'checked' : ''} />
            <span>Tự cập nhật khi có bản mới (5s/lần)</span>
          </label>
          <button type="button" class="btn btn-primary" id="btnDsiPullNow" ${online ? '' : 'disabled'}>
            ${I.svg('wifi', 14)} Đồng bộ Save từ DSi ngay
          </button>
        </div>

        ${online && dsiBridgeInfo.lanEnabled ? `
          <div class="small" style="background:var(--bg-well);border:1px solid var(--border-subtle);border-radius:var(--radius-sm);padding:8px 10px">
            <strong>Mở trên điện thoại (cùng Wi-Fi):</strong> <span class="mono" style="color:var(--accent)">${esc(dsiBridgeInfo.lanUrl)}</span> — bật <em>Tự cập nhật</em> để điện thoại tự đổi đội hình ngay sau khi đồng bộ từ DSi!
          </div>
        ` : ''}
      `;
    } else if (tab === 'phone') {
      tabBody = `
        <div class="help-section">
          <div class="small" style="font-weight:700;color:var(--ink-primary)">${I.svg('link', 14)} Cách 1 · Gửi Link đồng bộ Team sang Điện thoại (không cần server)</div>
          <div class="small muted">Nén toàn bộ Team (6 con, Level, 4 chiêu, Nature, Item, Friendship, IV/EV, Stage) thành 1 đường link ngắn. Gửi qua Zalo/Messenger rồi mở trên điện thoại là nhận đủ đội hình ngay!</div>
          ${shareUrl ? `
            <textarea id="syncLinkOutput" class="sync-link-area" readonly aria-label="Đường link đồng bộ đội hình">${esc(shareUrl)}</textarea>
            <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
              <button type="button" class="btn btn-primary btn-sm" id="btnCopySyncLink">${I.svg('link', 13)} Chép link đồng bộ (${S.data.team.length} Pokémon)</button>
              <span class="small muted mono">${shareUrl.length} ký tự</span>
            </div>
          ` : `<div class="small muted">Chưa có Pokémon nào trong Team để tạo link. Hãy nạp .sav hoặc thêm Pokémon trước!</div>`}
        </div>

        <div class="help-section">
          <div class="small" style="font-weight:700;color:var(--ink-primary)">Nhận đội hình từ Link đồng bộ</div>
          <div style="display:flex;gap:6px">
            <input id="inpApplySyncLink" class="input mono" style="flex:1;min-width:0" placeholder="Dán link #sync=... vào đây" />
            <button type="button" class="btn btn-sm" id="btnApplySyncLink" style="white-space:nowrap">Nạp ngay</button>
          </div>
        </div>

        <div class="help-section">
          <div class="small" style="font-weight:700;color:var(--ink-primary)">${I.svg('smartphone', 14)} Cách 2 · Lấy thẳng file .sav từ DSi sang Điện thoại (không cần PC)</div>
          <div class="small" style="color:var(--ink-secondary);line-height:1.5">
            <div>1. Trên DSi: mở <strong>DSi FTP</strong> (kết nối chung Wi-Fi nhà với điện thoại).</div>
            <div>2. Trên Điện thoại: mở app FTP miễn phí (<strong>Android:</strong> <em>Cx File Explorer</em> hoặc <em>Solid Explorer</em> · <strong>iOS:</strong> <em>Owlfiles</em>) → kết nối <code>ftp://IP-DSi</code> (chế độ Passive, Plain FTP) → tải file <code>.sav</code> về máy (chỉ mất ~1 giây).</div>
            <div>3. Mở <strong>Unova Tactical Dex</strong> trên điện thoại → bấm <strong>Đọc .sav</strong> chọn file vừa tải là xong!</div>
          </div>
        </div>
      `;
    } else {
      tabBody = `
        <div class="help-section">
          <div class="small" style="font-weight:700;color:var(--ink-primary)">Bước 1 · Cài DSi FTP lên thẻ nhớ DSi (chỉ cần cắm thẻ ĐÚNG 1 LẦN này)</div>
          <div class="small" style="color:var(--ink-secondary);line-height:1.55">
            <div>• Tải <strong>DSi FTP (hỗ trợ Wi-Fi WPA2 hiện đại)</strong> tại: <a href="https://github.com/nuraghex/dsi-ftp-nand-sd/releases" target="_blank" rel="noopener" style="color:var(--accent)">github.com/nuraghex/dsi-ftp-nand-sd/releases</a> → giải nén chép file <code>dsiftp.dsi</code> vào thẻ SD DSi.</div>
            <div>• (Hoặc bản thay thế: <a href="https://github.com/mtheall/ftpd/releases" target="_blank" rel="noopener" style="color:var(--accent)">mtheall/ftpd</a> → file <code>ftpd.nds</code>, cổng mặc định <code>5000</code>).</div>
            <div>• <strong>Cài Wi-Fi WPA2 trên DSi:</strong> Vào <em>System Settings → Internet → Connection Settings → Advanced Setup (Connections 4, 5 hoặc 6)</em> để nối mạng Wi-Fi 2.4GHz nhà bạn (lưu ý DSi không hỗ trợ mạng chỉ WPA3 hoặc 5GHz).</div>
            <div>• Chạy <code>dsiftp.dsi</code> bằng <strong>TWiLight Menu++</strong> (ở chế độ <em>DSi Mode</em>) hoặc <strong>Unlaunch</strong> → màn hình DSi hiện địa chỉ IP &amp; mã PIN (tốc độ tải ~600 KB/s → file save 512 KB tải xong dưới 1 giây!).</div>
          </div>
        </div>

        <div class="help-section">
          <div class="small" style="font-weight:700;color:var(--ink-primary)">Bước 2 · Chạy Bridge trên Windows mỗi lần muốn đồng bộ 1 chạm</div>
          <div class="small" style="color:var(--ink-secondary);line-height:1.55">
            <div>• Mở đúp file <code>Start-DSi-Sync.bat</code> trong thư mục app trên PC (không cần cài Node.js hay Python — chạy sẵn bằng Windows PowerShell).</div>
            <div>• Quay sang tab <strong>DSi → App (Wi-Fi)</strong> → nhập IP DSi, bấm <strong>Duyệt thẻ SD</strong> chọn đúng file <code>.sav</code> 1 lần duy nhất (app tự nhớ đường dẫn cho các lần sau) → bấm <strong>Đồng bộ Save từ DSi ngay</strong>!</div>
            <div class="muted" style="margin-top:3px"><em>An toàn tuyệt đối: Bridge chỉ dùng lệnh ĐỌC (Download/List), không có mã ghi/xóa và DSi FTP cũng tự khóa ghi NAND mặc định.</em></div>
          </div>
        </div>
      `;
    }

    dsiSyncModalEl.innerHTML = `
      <div class="move-modal-card" style="max-width:560px">
        <div class="move-modal-head">
          <div>
            <h3 id="dsiSyncModalTitle" style="margin:0;font-family:var(--font-heading);font-size:18px">${I.svg('wifi', 17)} Đồng Bộ DSi Không Dây (Wi-Fi)</h3>
            <div class="small muted" style="margin-top:3px">Đọc trực tiếp file save từ thẻ SD DSi qua Wi-Fi — không cần tháo thẻ nhớ!</div>
          </div>
          <button type="button" class="icon-btn" id="btnCloseDsiSync" aria-label="Đóng cửa sổ đồng bộ">${I.svg('x', 16)}</button>
        </div>

        <div class="mode-switch" role="tablist" aria-label="Phương thức đồng bộ không dây">
          <button type="button" class="mode-btn ${tab === 'wifi' ? 'active' : ''}" data-dsisync-tab="wifi">${I.svg('wifi', 13)} DSi → App (Wi-Fi)</button>
          <button type="button" class="mode-btn ${tab === 'phone' ? 'active' : ''}" data-dsisync-tab="phone">${I.svg('smartphone', 13)} Sang Điện thoại</button>
          <button type="button" class="mode-btn ${tab === 'setup' ? 'active' : ''}" data-dsisync-tab="setup">${I.svg('book', 13)} Cài trên DSi (1 lần)</button>
        </div>

        ${tabBody}
      </div>
    `;

    bindDsiSyncModalEvents();
  }

  function readDsiFormIntoState() {
    const hostEl = document.getElementById('dsiHostInp');
    const portEl = document.getElementById('dsiPortInp');
    const userEl = document.getElementById('dsiUserInp');
    const passEl = document.getElementById('dsiPassInp');
    const pathEl = document.getElementById('dsiPathInp');
    if (!S.data.dsiSync) S.data.dsiSync = {};
    if (hostEl) S.data.dsiSync.host = hostEl.value.trim();
    if (portEl) S.data.dsiSync.port = Math.max(1, Math.min(65535, Number(portEl.value) || 21));
    if (userEl) S.data.dsiSync.user = userEl.value.trim();
    if (passEl) dsiSessionPass = passEl.value;
    if (pathEl) S.data.dsiSync.remotePath = pathEl.value.trim();
    S.save();
  }

  function bindDsiSyncModalEvents() {
    const btnX = document.getElementById('btnCloseDsiSync');
    if (btnX) btnX.addEventListener('click', closeDsiSyncModal);

    dsiSyncModalEl.querySelectorAll('[data-dsisync-tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (dsiSyncActiveTab === 'wifi') readDsiFormIntoState();
        dsiSyncActiveTab = btn.dataset.dsisyncTab;
        renderDsiSyncModalContent();
      });
    });

    const btnRecheck = document.getElementById('btnDsiRecheck');
    if (btnRecheck) {
      btnRecheck.addEventListener('click', async () => {
        readDsiFormIntoState();
        btnRecheck.disabled = true;
        await pingDsiBridge(2000);
        renderDsiSyncModalContent();
      });
    }

    const btnLoadCached = document.getElementById('btnDsiLoadCached');
    if (btnLoadCached) {
      btnLoadCached.addEventListener('click', async () => {
        const msgSlot = document.getElementById('dsiSyncMsgSlot');
        btnLoadCached.disabled = true;
        if (msgSlot) msgSlot.textContent = 'Đang nạp bản save gần nhất từ Bridge...';
        try {
          await fetchCachedSaveFromBridge('Bridge · ');
          closeDsiSyncModal();
        } catch (err) {
          if (msgSlot) msgSlot.innerHTML = `<span style="color:var(--danger-ink)">${esc(err.message)}</span>`;
          btnLoadCached.disabled = false;
        }
      });
    }

    dsiSyncModalEl.querySelectorAll('[data-dsi-preset]').forEach(btn => {
      btn.addEventListener('click', () => {
        readDsiFormIntoState();
        S.data.dsiSync.port = Number(btn.dataset.dsiPreset) || 21;
        S.save();
        renderDsiSyncModalContent();
      });
    });

    const runBrowse = async (dir) => {
      readDsiFormIntoState();
      const cfg = S.data.dsiSync;
      const msgSlot = document.getElementById('dsiSyncMsgSlot');
      if (!cfg.host) {
        if (msgSlot) msgSlot.innerHTML = `<span style="color:var(--warn-ink)">Hãy nhập IP máy DSi trước (VD: 192.168.1.42).</span>`;
        return;
      }
      if (msgSlot) msgSlot.textContent = `Đang duyệt thẻ SD DSi (${cfg.host}:${cfg.port})...`;
      try {
        const resp = await fetch(`${getBridgeBaseUrl()}/api/browse-ftp`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            host: cfg.host,
            port: cfg.port || 21,
            user: cfg.user || '',
            pass: dsiSessionPass || '',
            dir: dir || ''
          })
        });
        const data = await resp.json();
        if (!resp.ok || !data.ok) throw new Error(data.error || ('HTTP ' + resp.status));
        dsiBrowseState = { dir: data.dir, entries: data.entries || [] };
        renderDsiSyncModalContent();
      } catch (err) {
        if (msgSlot) msgSlot.innerHTML = `<span style="color:var(--danger-ink)">Lỗi duyệt FTP: ${esc(err.message)}</span>`;
      }
    };

    const btnBrowse = document.getElementById('btnDsiBrowse');
    if (btnBrowse) btnBrowse.addEventListener('click', () => runBrowse(''));

    const btnFtpUp = document.getElementById('btnFtpUp');
    if (btnFtpUp && dsiBrowseState) {
      btnFtpUp.addEventListener('click', () => {
        const parent = dsiBrowseState.dir.split('/').slice(0, -1).join('/') || '/';
        runBrowse(parent);
      });
    }

    dsiSyncModalEl.querySelectorAll('[data-ftp-entry]').forEach(btn => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.ftpEntry;
        if (btn.dataset.ftpIsdir === '1') {
          runBrowse(target);
        } else {
          readDsiFormIntoState();
          S.data.dsiSync.remotePath = target;
          S.save();
          const pathInp = document.getElementById('dsiPathInp');
          if (pathInp) pathInp.value = target;
          const msgSlot = document.getElementById('dsiSyncMsgSlot');
          if (msgSlot) msgSlot.innerHTML = `<span style="color:var(--good-ink)">Đã chọn <strong>${esc(target)}</strong> — bấm "Đồng bộ Save từ DSi ngay"!</span>`;
        }
      });
    });

    const chkPoll = document.getElementById('chkDsiAutoPoll');
    if (chkPoll) {
      chkPoll.addEventListener('change', () => {
        readDsiFormIntoState();
        S.data.dsiSync.autoPoll = chkPoll.checked;
        S.save();
        syncAutoPollTimer();
        toast(chkPoll.checked ? 'Đã bật tự động cập nhật từ Bridge (5 giây/lần).' : 'Đã tắt tự động cập nhật.');
      });
    }

    const btnPull = document.getElementById('btnDsiPullNow');
    if (btnPull) {
      btnPull.addEventListener('click', async () => {
        readDsiFormIntoState();
        const cfg = S.data.dsiSync;
        const msgSlot = document.getElementById('dsiSyncMsgSlot');
        if (!cfg.host) {
          if (msgSlot) msgSlot.innerHTML = `<span style="color:var(--warn-ink)">Hãy nhập IP máy DSi trước!</span>`;
          return;
        }
        if (!cfg.remotePath) {
          if (msgSlot) msgSlot.innerHTML = `<span style="color:var(--warn-ink)">Chưa có đường dẫn file .sav — bấm "Duyệt thẻ SD" để chọn file!</span>`;
          return;
        }
        btnPull.disabled = true;
        if (msgSlot) msgSlot.textContent = `Đang tải file save từ DSi (${cfg.host}:${cfg.port})...`;
        try {
          const resp = await fetch(`${getBridgeBaseUrl()}/api/sync-ftp`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              host: cfg.host,
              port: cfg.port || 21,
              user: cfg.user || '',
              pass: dsiSessionPass || '',
              remotePath: cfg.remotePath
            })
          });
          const data = await resp.json();
          if (!resp.ok || !data.ok) throw new Error(data.error || ('HTTP ' + resp.status));
          if (data.resolvedPath) {
            S.data.dsiSync.remotePath = data.resolvedPath;
            S.save();
          }
          await fetchCachedSaveFromBridge('Wi-Fi DSi · ');
          await pingDsiBridge(1500);
          closeDsiSyncModal();
        } catch (err) {
          if (msgSlot) msgSlot.innerHTML = `<span style="color:var(--danger-ink)">Lỗi đồng bộ DSi: ${esc(err.message)}</span>`;
          btnPull.disabled = false;
        }
      });
    }

    const btnCopyLink = document.getElementById('btnCopySyncLink');
    if (btnCopyLink) {
      btnCopyLink.addEventListener('click', async () => {
        const area = document.getElementById('syncLinkOutput');
        const txt = area ? area.value : buildShareSyncUrl();
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(txt);
          } else if (area) {
            area.select();
            document.execCommand('copy');
          }
          toast('Đã sao chép link đồng bộ Team — gửi sang điện thoại và mở là xong!');
        } catch (_e) {
          if (area) { area.focus(); area.select(); }
          toast('Hãy bấm Ctrl+C để chép link trong ô bên trên.');
        }
      });
    }

    const btnApplyLink = document.getElementById('btnApplySyncLink');
    if (btnApplyLink) {
      btnApplyLink.addEventListener('click', () => {
        const inp = document.getElementById('inpApplySyncLink');
        const raw = inp ? inp.value.trim() : '';
        const idx = raw.indexOf('#sync=');
        const token = idx >= 0 ? raw.slice(idx + 6) : raw;
        try {
          const res = S.applySyncPayload(token);
          closeDsiSyncModal();
          toast(`Đã nhận đồng bộ đội hình (${res.count} Pokémon · Stage ${res.stage})!`);
          render();
        } catch (err) {
          toast('Lỗi nạp link đồng bộ: ' + err.message);
        }
      });
    }
  }

  async function openDsiSyncModal(defaultTab = 'wifi') {
    dsiSyncActiveTab = defaultTab || 'wifi';
    if (!dsiSyncModalEl) {
      dsiSyncModalEl = document.createElement('div');
      dsiSyncModalEl.id = 'dsiSyncModalBackdrop';
      dsiSyncModalEl.className = 'move-modal-backdrop';
      dsiSyncModalEl.setAttribute('role', 'dialog');
      dsiSyncModalEl.setAttribute('aria-modal', 'true');
      dsiSyncModalEl.setAttribute('aria-labelledby', 'dsiSyncModalTitle');
      dsiSyncModalEl.hidden = true;
      dsiSyncModalEl.addEventListener('click', ev => {
        if (ev.target === dsiSyncModalEl) closeDsiSyncModal();
      });
      document.body.appendChild(dsiSyncModalEl);
    }
    dsiSyncModalEl.hidden = false;
    renderDsiSyncModalContent();
    if (dsiSyncActiveTab === 'wifi') {
      await pingDsiBridge(1500);
      if (!dsiSyncModalEl.hidden && dsiSyncActiveTab === 'wifi') {
        readDsiFormIntoState();
        renderDsiSyncModalContent();
      }
    }
  }

  let helpModalEl = null;
  function closeHelpModal() {
    if (helpModalEl) helpModalEl.hidden = true;
  }
  function openHelpModal() {
    if (!helpModalEl) {
      helpModalEl = document.createElement('div');
      helpModalEl.id = 'helpModalBackdrop';
      helpModalEl.className = 'move-modal-backdrop';
      helpModalEl.setAttribute('role', 'dialog');
      helpModalEl.setAttribute('aria-modal', 'true');
      helpModalEl.setAttribute('aria-labelledby', 'helpModalTitle');
      helpModalEl.hidden = true;
      helpModalEl.addEventListener('click', ev => {
        if (ev.target === helpModalEl) closeHelpModal();
      });
      document.body.appendChild(helpModalEl);
    }

    helpModalEl.innerHTML = `
      <div class="move-modal-card" style="max-width:520px">
        <div class="move-modal-head">
          <div>
            <h3 id="helpModalTitle" style="margin:0;font-family:var(--font-heading);font-size:18px">${I.svg('helpCircle', 17)} Hướng dẫn nhanh &amp; Phím tắt</h3>
            <div class="small muted" style="margin-top:3px">Unova Tactical Dex — thiết kế chuẩn cho <strong>Pokémon White 2 (Gen 5)</strong></div>
          </div>
          <button type="button" class="icon-btn" id="btnCloseHelpModal" aria-label="Đóng hướng dẫn">${I.svg('x', 16)}</button>
        </div>

        <div class="help-section">
          <div class="small" style="font-weight:700;color:var(--ink-primary)">${I.svg('gamepad', 14)} Cách lấy file save (.sav / .dsv) để nạp tự động</div>
          <div class="small" style="color:var(--ink-secondary);line-height:1.5">
            <div><strong>• Máy DSi / 3DS (TWiLightMenu++ / R4):</strong> Cắm thẻ SD → thư mục chứa ROM → vào thư mục <code>saves/</code> → chọn file <code>*.sav</code> (512 KB).</div>
            <div><strong>• DeSmuME (PC):</strong> Thư mục <code>Battery/</code> → chọn file <code>*.dsv</code> (hỗ trợ trực tiếp) hoặc vào <em>File → Export Backup Memory (.sav)</em>.</div>
            <div><strong>• melonDS (PC / Android):</strong> File <code>*.sav</code> nằm ngay cạnh file <code>.nds</code>.</div>
            <div><strong>• DraStic (Android):</strong> Vào <code>Android/data/.../DraStic/backup/</code> → chọn <code>*.dsv</code>.</div>
            <div><strong>• Delta (iOS):</strong> Giữ vào game White 2 → <em>Manage Save File → Export Save File</em>.</div>
            <div class="muted" style="margin-top:3px"><em>An toàn 100%: App chỉ đọc file trên trình duyệt máy bạn, không gửi đi đâu và không bao giờ ghi đè file save.</em></div>
          </div>
        </div>

        <div class="help-section">
          <div class="small" style="font-weight:700;color:var(--ink-primary)">${I.svg('sparkles', 14)} Mẹo hay ít người để ý</div>
          <div class="small" style="color:var(--ink-secondary);line-height:1.5">
            <div>• <strong>Bấm trực tiếp vào bất kỳ chip/tên chiêu nào</strong> (ở Team, Boss hay bảng Learnset) để bật popup xem Sức mạnh (BP), Chính xác, PP &amp; tác dụng chuẩn Gen 5.</div>
            <div>• <strong>Tiến hóa 1 chạm:</strong> Bấm <code>Tiến hóa →</code> ngay trên thẻ Pokémon trong Team để nâng cấp tại chỗ (giữ nguyên Lv, 4 chiêu, Nature, vật phẩm &amp; IV/EV).</div>
            <div>• <strong>Đổi thứ tự Slot #1–#6 &amp; PC Box:</strong> Dùng nút <code>↑ / ↓</code> để đặt Lead ở #1 hoặc đặt mồi nhử Zoroark ở #6; khi đủ 6 con dùng <strong>Đổi chỗ (Swap)</strong> trong PC Box không lo mất Pokémon.</div>
            <div>• <strong>Chơi trên điện thoại / PC offline:</strong> Mở menu trình duyệt chọn <em>Thêm vào màn hình chính / Cài đặt ứng dụng</em> để dùng như app thật.</div>
          </div>
        </div>

        <div class="help-section">
          <div class="small" style="font-weight:700;color:var(--ink-primary)">Phím tắt bàn phím (PC)</div>
          <div class="small" style="display:flex;flex-wrap:wrap;gap:8px;color:var(--ink-secondary)">
            <span><span class="help-kbd">1</span>–<span class="help-kbd">4</span> Đổi 4 Tab</span>
            <span><span class="help-kbd">/</span> Nhảy tới ô tìm kiếm</span>
            <span><span class="help-kbd">↑</span> <span class="help-kbd">↓</span> <span class="help-kbd">Enter</span> Chọn gợi ý</span>
            <span><span class="help-kbd">?</span> Mở bảng này</span>
            <span><span class="help-kbd">Esc</span> Đóng popup</span>
          </div>
        </div>

        <div style="display:flex;justify-content:flex-end;gap:8px">
          <button type="button" class="btn btn-primary btn-sm" id="btnOkHelpModal">Đã hiểu</button>
        </div>
      </div>
    `;

    helpModalEl.hidden = false;
    const btnX = document.getElementById('btnCloseHelpModal');
    const btnOk = document.getElementById('btnOkHelpModal');
    if (btnX) btnX.addEventListener('click', closeHelpModal);
    if (btnOk) btnOk.addEventListener('click', closeHelpModal);
  }

  // ==========================================================================
  // GLOBAL HEADER, KEYBOARD SHORTCUTS, DRAG-DROP & INIT
  // ==========================================================================
  function bindGlobalEvents() {
    const btnHelp = document.getElementById('btnHelpModal');
    if (btnHelp) btnHelp.addEventListener('click', () => openHelpModal());
    const btnDsiHdr = document.getElementById('btnDsiSyncHeader');
    if (btnDsiHdr) btnDsiHdr.addEventListener('click', () => openDsiSyncModal('wifi'));
    const btnDsiMenu = document.getElementById('btnDsiSyncMenu');
    if (btnDsiMenu) btnDsiMenu.addEventListener('click', () => { closeMoreMenu(); openDsiSyncModal('wifi'); });
    const moreBtn = document.getElementById('btnMoreMenu');
    const moreMenu = document.getElementById('moreMenuDropdown');
    const closeMoreMenu = () => {
      if (moreMenu && !moreMenu.hidden) {
        moreMenu.hidden = true;
        if (moreBtn) moreBtn.setAttribute('aria-expanded', 'false');
      }
    };
    if (moreBtn && moreMenu) {
      moreBtn.addEventListener('click', e => {
        e.stopPropagation();
        const willOpen = moreMenu.hidden;
        if (willOpen) {
          moreMenu.classList.remove('align-left');
          moreMenu.hidden = false;
          if (moreMenu.getBoundingClientRect().left < 8) {
            moreMenu.classList.add('align-left');
          }
        } else {
          moreMenu.hidden = true;
        }
        moreBtn.setAttribute('aria-expanded', String(willOpen));
      });
    }

    document.getElementById('globalStageSelect').addEventListener('change', e => {
      const newStage = Number(e.target.value);
      S.data.currentStage = newStage;
      const matchingBoss = window.W2_BOSSES.find(b => b.stage === newStage && b.group === 'gym')
        || window.W2_BOSSES.find(b => b.stage === newStage);
      if (matchingBoss) {
        S.data.selectedBossId = matchingBoss.id;
        S.data.selectedBossSlot = 0;
        if (S.data.bossGroupFilter !== 'all') {
          S.data.bossGroupFilter = matchingBoss.group;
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
      closeMoreMenu();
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
    document.getElementById('btnImport').addEventListener('click', () => {
      closeMoreMenu();
      importInput.click();
    });
    importInput.addEventListener('change', e => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          S.importJson(reader.result);
          pcBoxSearch = '';
          pcBoxFilter = 'all';
          expandedTeamUids.clear();
          toast('Đã khôi phục Team & tiến độ từ JSON!');
          render();
        }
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
        try {
          S.importJson(text);
          pcBoxSearch = '';
          pcBoxFilter = 'all';
          expandedTeamUids.clear();
          toast('Đã nạp file JSON!');
          render();
        }
        catch (err) { toast('Lỗi JSON: ' + err.message); }
      } else {
        await handleSavFile(file);
      }
    });

    // Global Move Detail Modal (works on any [data-inspect-move] across all tabs!)
    let moveModalEl = null;
    function closeMoveModal() {
      if (moveModalEl) moveModalEl.hidden = true;
    }
    function openMoveModal(idOrName) {
      if (!MD) return;
      const mv = MD.get(idOrName);
      if (!mv) return;
      if (!moveModalEl) {
        moveModalEl = document.createElement('div');
        moveModalEl.id = 'moveModalBackdrop';
        moveModalEl.className = 'move-modal-backdrop';
        moveModalEl.setAttribute('role', 'dialog');
        moveModalEl.setAttribute('aria-modal', 'true');
        moveModalEl.hidden = true;
        moveModalEl.addEventListener('click', ev => {
          if (ev.target === moveModalEl) closeMoveModal();
        });
        document.body.appendChild(moveModalEl);
      }

      const catLabel = mv.category === 'phys' ? 'Vật lý (dùng Atk)' : (mv.category === 'spec' ? 'Đặc biệt (dùng SpA)' : 'Hỗ trợ (Status)');
      const accTxt = mv.acc ? `${mv.acc}%` : (mv.neverMiss ? 'Chắc trúng' : '—');
      const bpCls = mv.power >= 100 ? 'top' : (mv.power >= 75 ? 'hi' : '');
      const seTypes = mv.category !== 'stat' ? window.W2_TYPES.filter(def => TC.getSingleMult(mv.type, def) >= 2) : [];
      const resTypes = mv.category !== 'stat' ? window.W2_TYPES.filter(def => TC.getSingleMult(mv.type, def) === 0.5) : [];
      const immTypes = mv.category !== 'stat' ? window.W2_TYPES.filter(def => TC.getSingleMult(mv.type, def) === 0) : [];

      moveModalEl.innerHTML = `
        <div class="move-modal-card">
          <div class="move-modal-head">
            <div>
              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
                <h3 id="moveModalTitle" style="margin:0;font-family:var(--font-heading);font-size:18px">${esc(mv.name)}</h3>
                <span class="small muted mono">#${mv.id}</span>
                ${mv.priority !== 0 ? `<span class="move-pri-badge">${mv.priority > 0 ? `Ưu tiên +${mv.priority}` : `Đi sau ${mv.priority}`}</span>` : ''}
              </div>
              <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-top:6px">
                ${typePill(mv.type, '', 'type-pill-lg')}
                <span class="mv-cat-pill ${mv.category}">${catLabel}</span>
              </div>
            </div>
            <button type="button" class="icon-btn" id="btnCloseMoveModal" aria-label="Đóng chi tiết chiêu thức">${I.svg('x', 16)}</button>
          </div>

          <div class="move-dex-stats">
            <div class="move-stat-box">
              <span class="move-stat-label">Sức mạnh (BP)</span>
              <span class="move-stat-val ${bpCls}">${mv.power > 0 ? mv.power : '—'}</span>
            </div>
            <div class="move-stat-box">
              <span class="move-stat-label">Chính xác</span>
              <span class="move-stat-val" style="font-size:13px">${accTxt}</span>
            </div>
            <div class="move-stat-box">
              <span class="move-stat-label">PP (Gen 5)</span>
              <span class="move-stat-val">${mv.pp || '—'}</span>
            </div>
          </div>

          <div class="move-modal-effect">
            <div class="small muted" style="font-weight:700;margin-bottom:4px">Tác dụng (chuẩn Pokémon White 2):</div>
            <div>${esc(mv.effect)}</div>
          </div>

          ${mv.category !== 'stat' ? `
            <div style="display:flex;flex-direction:column;gap:6px">
              ${seTypes.length ? `<div class="small" style="display:flex;align-items:center;gap:5px;flex-wrap:wrap"><strong style="color:var(--good-ink)">Đánh 2x lên:</strong> ${seTypes.map(t => typePill(t)).join('')}</div>` : '<div class="small muted">Không đánh 2x lên hệ nào (sát thương trung tính).</div>'}
              ${resTypes.length ? `<div class="small" style="display:flex;align-items:center;gap:5px;flex-wrap:wrap"><strong style="color:var(--warn-ink)">Bị kháng ½x:</strong> ${resTypes.map(t => typePill(t)).join('')}</div>` : ''}
              ${immTypes.length ? `<div class="small" style="display:flex;align-items:center;gap:5px;flex-wrap:wrap"><strong style="color:var(--danger-ink)">Vô hiệu 0x:</strong> ${immTypes.map(t => typePill(t)).join('')}</div>` : ''}
            </div>
          ` : ''}

          ${(mv.tmCode || mv.tutorCost) ? `
            <div class="small" style="background:var(--bg-well);border:1px solid var(--border-subtle);border-radius:var(--radius-sm);padding:8px 10px">
              ${mv.tmCode ? `<div><strong>Nguồn TM/HM:</strong> <span class="mono">${esc(mv.tmCode)}</span>${mv.tmWhere ? ` — ${esc(mv.tmWhere)}` : ''}</div>` : ''}
              ${mv.tutorCost ? `<div><strong>Move Tutor:</strong> ${esc(mv.tutorCost)}${mv.tutorCity ? ` tại ${esc(mv.tutorCity)}` : ''}</div>` : ''}
            </div>
          ` : ''}

          <div style="display:flex;justify-content:flex-end;gap:8px;flex-wrap:wrap">
            <button type="button" class="btn btn-sm" id="btnOpenMoveInDex">${I.svg('zap', 13)} Mở trong Từ điển Chiêu thức</button>
            <button type="button" class="btn btn-primary btn-sm" id="btnOkMoveModal">Đóng</button>
          </div>
        </div>
      `;

      moveModalEl.hidden = false;
      const btnX = document.getElementById('btnCloseMoveModal');
      const btnOk = document.getElementById('btnOkMoveModal');
      const btnDex = document.getElementById('btnOpenMoveInDex');
      if (btnX) btnX.addEventListener('click', closeMoveModal);
      if (btnOk) btnOk.addEventListener('click', closeMoveModal);
      if (btnDex) {
        btnDex.addEventListener('click', () => {
          closeMoveModal();
          guideMoveSearch = mv.name;
          guideMoveType = 'all';
          guideMoveCat = 'all';
          S.data.activeTab = 'guides';
          S.data.activeGuideSubtab = 'moves';
          S.save();
          render();
          const inp = document.getElementById('guideMoveSearchInput');
          if (inp) inp.focus();
        });
      }
    }

    // Dismiss dropdowns & handle global [data-inspect-move] clicks
    document.addEventListener('click', e => {
      const mvBtn = e.target.closest('[data-inspect-move]');
      if (mvBtn) {
        e.preventDefault();
        openMoveModal(mvBtn.dataset.inspectMove);
        return;
      }
      if (!e.target.closest('.search-wrap')) {
        document.querySelectorAll('.autocomplete-list').forEach(el => { el.style.display = 'none'; });
      }
      if (!e.target.closest('.menu-wrap')) {
        closeMoreMenu();
      }
    });

    // Keyboard shortcuts: 1-4 tabs, / search, Esc close modals/dropdowns
    document.addEventListener('keydown', e => {
      const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : '';
      const isTyping = tag === 'input' || tag === 'textarea' || tag === 'select';

      if (e.key === 'Escape') {
        if (dsiSyncModalEl && !dsiSyncModalEl.hidden) {
          closeDsiSyncModal();
          return;
        }
        if (helpModalEl && !helpModalEl.hidden) {
          closeHelpModal();
          return;
        }
        if (moveModalEl && !moveModalEl.hidden) {
          closeMoveModal();
          return;
        }
        document.querySelectorAll('.autocomplete-list').forEach(el => { el.style.display = 'none'; });
        closeMoreMenu();
        return;
      }
      if (isTyping || e.ctrlKey || e.metaKey || e.altKey) return;

      if (e.key === '?') {
        e.preventDefault();
        openHelpModal();
        return;
      }

      const tabKeys = { '1': 'battle', '2': 'team', '3': 'routes', '4': 'guides' };
      if (tabKeys[e.key]) {
        S.data.activeTab = tabKeys[e.key];
        S.save();
        render();
      } else if (e.key === '/') {
        e.preventDefault();
        const searchEl = document.getElementById('wildSearchInput')
          || document.getElementById('teamAddInput')
          || document.getElementById('routeSearchInput')
          || document.getElementById('guideMoveSearchInput')
          || document.getElementById('guideAbilitySearchInput');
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
  // Apply cross-device #sync= team link on startup if present
  if (location.hash && location.hash.startsWith('#sync=')) {
    try {
      const syncRes = S.applySyncPayload(location.hash.slice(6));
      try { history.replaceState(null, '', location.pathname + location.search); } catch (_e) {}
      setTimeout(() => toast(`Đã nhận đồng bộ đội hình (${syncRes.count} Pokémon · Stage ${syncRes.stage})!`), 150);
    } catch (err) {
      setTimeout(() => toast('Link đồng bộ không hợp lệ: ' + err.message), 150);
    }
  }
  hydrateStaticIcons();
  bindGlobalEvents();
  render();
  syncHeaderHeight();
  pingDsiBridge(1200).then(() => syncAutoPollTimer());
  const appHeaderEl = document.querySelector('.app-header');
  if (appHeaderEl && typeof ResizeObserver !== 'undefined') {
    new ResizeObserver(syncHeaderHeight).observe(appHeaderEl);
  }
  window.addEventListener('resize', syncHeaderHeight);

  // Register Offline PWA Service Worker on http(s) origins (safe skip on file://)
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }
})();
