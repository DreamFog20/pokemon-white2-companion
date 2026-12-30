// ============================================================================
// Persistent LocalStorage State Manager — V2
// Supports: Team (with EVs, IVs, RealStats, Moves, HeldItem, Egg, Fainted),
// PC Box, Challenge Mode, Nuzlocke Mode, Boss Plan Matrix, and JSON backup.
// ============================================================================

window.W2State = {
  STORAGE_KEY: 'pkmn_w2_companion_v1',

  data: {
    currentStage: 1,
    activeTab: 'battle',
    activeGuideSubtab: 'typechart',
    selectedBossId: 'gym1-cheren',
    selectedBossSlot: 0,
    bossMode: 'normal',       // 'normal' | 'challenge'
    bossGroupFilter: 'gym',   // 'gym' | 'story' | 'league' | 'postgame' | 'all'
    playerStarter: 'oshawott', // 'snivy' | 'tepig' | 'oshawott' (controls Rival Hugh team)
    showBattlePlan: true,
    activeTeamSubtab: 'analytics', // 'analytics' | 'pcbox'
    customEnemy: null,
    battleMode: 'boss',       // 'boss' | 'plan' | 'wild'
    theme: 'dark',
    compactMode: false,
    nuzlockeMode: false,
    dismissedOnboarding: false,
    dsiSync: {
      bridgeUrl: 'http://127.0.0.1:47200',
      host: '',
      port: 21,
      user: '',
      remotePath: '',
      autoPoll: false,
      lastEtag: '',
      lastSyncAt: ''
    },
    trainerMeta: null,
    team: [],
    pcBox: [],
    caughtKeys: {},
    routeFilterScope: 'upto',
    routeFilterType: 'all',
    routeSearch: ''
  },

  load() {
    try {
      const raw = localStorage.getItem(this.STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        this.data = Object.assign({}, this.data, parsed);
        if (!Array.isArray(this.data.team)) this.data.team = [];
        if (!Array.isArray(this.data.pcBox)) this.data.pcBox = [];
        if (!this.data.caughtKeys || typeof this.data.caughtKeys !== 'object') {
          this.data.caughtKeys = {};
        }
        this.data.dsiSync = Object.assign({
          bridgeUrl: 'http://127.0.0.1:47200',
          host: '',
          port: 21,
          user: '',
          remotePath: '',
          autoPoll: false,
          lastEtag: '',
          lastSyncAt: ''
        }, this.data.dsiSync || {});
      }
    } catch (e) {
      console.warn('Could not load saved state:', e);
    }
    return this.data;
  },

  save() {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.data));
    } catch (e) {
      console.warn('Could not save state:', e);
    }
  },

  addToTeam(pokemon, overrides = {}) {
    if (this.data.team.length >= 6) return { ok: false, msg: 'Đội hình đã đủ tối đa 6 Pokémon!' };
    const entry = {
      uid: 'm_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      id: pokemon.id,
      spriteId: overrides.spriteId || pokemon.spriteId || null,
      name: pokemon.name,
      types: [...(pokemon.types || ['normal'])],
      level: overrides.level || this.getCurrentStageCap(),
      ability: overrides.ability || (pokemon.abilities && pokemon.abilities[0]) || '',
      heldItemName: overrides.heldItemName || '',
      isEgg: !!overrides.isEgg,
      fainted: !!overrides.fainted,
      moveTypes: overrides.moveTypes || [],
      moveNames: overrides.moveNames || [],
      moves: overrides.moves || [],
      nature: overrides.nature || '',
      friendship: typeof overrides.friendship === 'number' ? overrides.friendship : null,
      ivs: Array.isArray(overrides.ivs) ? overrides.ivs : null,
      evs: Array.isArray(overrides.evs) ? overrides.evs : null,
      hiddenPower: overrides.hiddenPower || (Array.isArray(overrides.ivs) && window.W2StatCalc ? window.W2StatCalc.calcHiddenPower(overrides.ivs) : null),
      baseStats: Array.isArray(pokemon.stats) ? [...pokemon.stats] : (Array.isArray(overrides.baseStats) ? overrides.baseStats : null),
      realStats: Array.isArray(overrides.realStats) ? overrides.realStats : null,
      note: overrides.note || ''
    };
    this.data.team.push(entry);
    this.save();
    return { ok: true, entry };
  },

  updateTeamMember(uid, patch) {
    const idx = this.data.team.findIndex(m => m.uid === uid);
    if (idx === -1) return;
    this.data.team[idx] = Object.assign({}, this.data.team[idx], patch);
    this.save();
  },

  removeTeamMember(uid) {
    this.data.team = this.data.team.filter(m => m.uid !== uid);
    this.save();
  },

  moveTeamMember(uid, delta) {
    const idx = this.data.team.findIndex(m => m.uid === uid);
    if (idx === -1) return false;
    const nextIdx = idx + delta;
    if (nextIdx < 0 || nextIdx >= this.data.team.length) return false;
    const arr = [...this.data.team];
    const tmp = arr[idx];
    arr[idx] = arr[nextIdx];
    arr[nextIdx] = tmp;
    this.data.team = arr;
    this.save();
    return true;
  },

  teamMemberToPcEntry(m, box = 1, slot = 1) {
    return {
      box,
      slot,
      id: m.id,
      spriteId: m.spriteId || null,
      nickname: m.name,
      isEgg: !!m.isEgg,
      level: Number(m.level) || 20,
      abilityName: m.ability || '',
      heldItemName: m.heldItemName || '',
      nature: m.nature || '',
      friendship: typeof m.friendship === 'number' ? m.friendship : null,
      ivs: Array.isArray(m.ivs) ? [...m.ivs] : null,
      evs: Array.isArray(m.evs) ? [...m.evs] : null,
      hiddenPower: m.hiddenPower || null,
      realStats: Array.isArray(m.realStats) ? [...m.realStats] : null,
      moves: Array.isArray(m.moves) ? [...m.moves] : [],
      moveNames: Array.isArray(m.moveNames) ? [...m.moveNames] : [],
      moveTypes: Array.isArray(m.moveTypes) ? [...m.moveTypes] : [],
      dex: {
        id: m.id,
        spriteId: m.spriteId || null,
        name: m.name,
        types: [...(m.types || ['normal'])],
        stats: Array.isArray(m.baseStats) ? [...m.baseStats] : null,
        abilities: m.ability ? [m.ability] : []
      }
    };
  },

  pcEntryToTeamEntry(bm, dex) {
    const baseDex = dex || bm.dex || { id: bm.id, name: bm.nickname || `#${bm.id}`, types: ['normal'], abilities: [bm.abilityName || ''] };
    const types = [...(baseDex.types || ['normal'])];
    const moves = Array.isArray(bm.moves) ? [...bm.moves] : [];
    const moveNames = Array.isArray(bm.moveNames) && bm.moveNames.length ? [...bm.moveNames] : moves.map(mv => mv.name);
    const nonStab = moves.length
      ? [...new Set(moves.filter(mv => mv && mv.category !== 'stat' && !types.includes(mv.type)).map(mv => mv.type))]
      : (Array.isArray(bm.moveTypes) ? [...bm.moveTypes] : []);
    return {
      uid: 'm_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      id: baseDex.id || bm.id,
      spriteId: bm.spriteId || baseDex.spriteId || null,
      name: baseDex.name,
      types,
      level: bm.level || this.getCurrentStageCap(),
      ability: bm.abilityName || (baseDex.abilities && baseDex.abilities[0]) || '',
      heldItemName: bm.heldItemName || '',
      isEgg: !!bm.isEgg,
      fainted: false,
      moveTypes: nonStab,
      moveNames,
      moves,
      nature: bm.nature || '',
      friendship: typeof bm.friendship === 'number' ? bm.friendship : null,
      ivs: Array.isArray(bm.ivs) ? [...bm.ivs] : null,
      evs: Array.isArray(bm.evs) ? [...bm.evs] : null,
      hiddenPower: bm.hiddenPower || (Array.isArray(bm.ivs) && window.W2StatCalc ? window.W2StatCalc.calcHiddenPower(bm.ivs) : null),
      baseStats: Array.isArray(baseDex.stats) ? [...baseDex.stats] : null,
      realStats: Array.isArray(bm.realStats) ? [...bm.realStats] : null,
      note: ''
    };
  },

  moveTeamMemberToPcBox(uid) {
    const idx = this.data.team.findIndex(m => m.uid === uid);
    if (idx === -1) return null;
    const removed = this.data.team[idx];
    this.data.team.splice(idx, 1);
    const maxSlot = this.data.pcBox.filter(b => b.box === 1).reduce((mx, b) => Math.max(mx, b.slot || 0), 0);
    this.data.pcBox.unshift(this.teamMemberToPcEntry(removed, 1, maxSlot + 1));
    this.save();
    return removed;
  },

  swapTeamWithPcBox(teamUid, pcIndex, dex) {
    const tIdx = this.data.team.findIndex(m => m.uid === teamUid);
    const bm = this.data.pcBox[pcIndex];
    if (tIdx === -1 || !bm) return null;
    const outMon = this.data.team[tIdx];
    const inEntry = this.pcEntryToTeamEntry(bm, dex);
    this.data.team[tIdx] = inEntry;
    this.data.pcBox[pcIndex] = this.teamMemberToPcEntry(outMon, bm.box || 1, bm.slot || 1);
    this.save();
    return { inMon: inEntry, outMon };
  },

  toggleFainted(uid) {
    const m = this.data.team.find(x => x.uid === uid);
    if (!m) return;
    m.fainted = !m.fainted;
    this.save();
  },

  loadSampleTeam() {
    const picks = [
      { name: 'Dewott', level: 24, ability: 'Torrent', heldItemName: 'Mystic Water', moveTypes: ['bug'], moveNames: ['Tackle','Fury Cutter','Water Gun','Razor Shell'], nature: 'Hardy' },
      { name: 'Sandile', level: 28, ability: 'Intimidate', heldItemName: 'Soft Sand', moveTypes: ['rock'], moveNames: ['Bite','Rock Tomb','Crunch','Dig'], nature: 'Quiet (+SpA -Spe)' },
      { name: 'Riolu', level: 23, ability: 'Inner Focus', moveTypes: ['normal'], moveNames: ['Rock Smash','Quick Attack','Return','Force Palm'], nature: 'Brave (+Atk -Spe)', friendship: 200 },
      { name: 'Growlithe', level: 23, ability: 'Flash Fire', moveTypes: ['fighting','normal'], moveNames: ['Fire Fang','Reversal','Flame Wheel','Take Down'], nature: 'Hasty (+Spe -Def)', friendship: 210 },
      { name: 'Sigilyph', level: 22, ability: 'Magic Guard', heldItemName: 'Exp. Share', moveTypes: [], moveNames: ['Psywave','Tailwind','Air Cutter','Psybeam'], nature: 'Bashful' }
    ];
    this.data.team = [];
    for (const pick of picks) {
      const p = window.W2PokemonDB.findLocal(pick.name);
      if (p) this.addToTeam(p, pick);
    }
    this.save();
  },

  toggleCaught(key) {
    if (this.data.caughtKeys[key]) delete this.data.caughtKeys[key];
    else this.data.caughtKeys[key] = true;
    this.save();
  },

  getCaughtZones() {
    const zones = {};
    for (const k of Object.keys(this.data.caughtKeys)) {
      if (!this.data.caughtKeys[k]) continue;
      // key format: stage-area-pokemonId
      const parts = k.split('-');
      if (parts.length >= 3) {
        const area = parts.slice(1, -1).join('-');
        const zone = window.W2WorldHelper ? window.W2WorldHelper.getZone(area) : area;
        zones[zone] = k;
      }
    }
    return zones;
  },

  detectStarterFromIds(ids) {
    const set = new Set(ids);
    if (set.has(501) || set.has(502) || set.has(503)) return 'oshawott';
    if (set.has(498) || set.has(499) || set.has(500)) return 'tepig';
    if (set.has(495) || set.has(496) || set.has(497)) return 'snivy';
    return null;
  },

  getCurrentStageCap() {
    const st = window.W2_STAGES.find(s => s.stage === Number(this.data.currentStage));
    const baseCap = st ? st.cap : 33;
    return this.data.bossMode === 'challenge' ? Math.min(100, baseCap + 4) : baseCap;
  },

  exportJson() {
    return JSON.stringify({
      app: 'pokemon-white2-companion',
      version: 3,
      exportedAt: new Date().toISOString(),
      state: this.data
    }, null, 2);
  },

  importJson(text) {
    const parsed = JSON.parse(text);
    const incoming = parsed.state || parsed;
    if (!incoming || !Array.isArray(incoming.team)) {
      throw new Error('File JSON không đúng định dạng dữ liệu của tool.');
    }
    this.data = Object.assign({}, this.data, incoming);
    this.save();
  },

  encodeSyncPayload() {
    const payload = {
      v: 1,
      st: Number(this.data.currentStage) || 1,
      bs: this.data.selectedBossId || 'gym1-cheren',
      bm: this.data.bossMode === 'challenge' ? 1 : 0,
      ps: this.data.playerStarter || 'oshawott',
      tr: this.data.trainerMeta
        ? [this.data.trainerMeta.trainerName || 'Trainer', Number(this.data.trainerMeta.badgeCount) || 0]
        : null,
      t: (this.data.team || []).slice(0, 6).map(m => [
        Number(m.id) || 0,
        Number(m.level) || 20,
        m.ability || '',
        m.nature || '',
        m.heldItemName || '',
        (Array.isArray(m.moves) ? m.moves.map(x => Number(x.id) || 0).filter(Boolean) : []),
        typeof m.friendship === 'number' ? m.friendship : null,
        m.spriteId ? Number(m.spriteId) : 0,
        m.isEgg ? 1 : 0,
        (Array.isArray(m.moves) && m.moves.length) ? [] : (m.moveTypes || []),
        Array.isArray(m.ivs) && m.ivs.length === 6 ? m.ivs : null,
        Array.isArray(m.evs) && m.evs.length === 6 ? m.evs : null
      ])
    };
    const json = JSON.stringify(payload);
    const bytes = new TextEncoder().encode(json);
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  },

  applySyncPayload(encoded) {
    const clean = String(encoded || '').trim().replace(/^#?sync=/i, '');
    if (!clean) throw new Error('Mã đồng bộ trống.');
    let b64 = clean.replace(/-/g, '+').replace(/_/g, '/');
    while (b64.length % 4) b64 += '=';
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const payload = JSON.parse(new TextDecoder().decode(bytes));
    if (!payload || !Array.isArray(payload.t)) {
      throw new Error('Link đồng bộ không hợp lệ hoặc bị cắt thiếu ký tự.');
    }

    const DB = window.W2PokemonDB;
    const SC = window.W2StatCalc;
    const movesDb = window.W2_MOVES_559 || {};

    this.data.currentStage = Math.max(1, Math.min(10, Number(payload.st) || 1));
    if (payload.bs) this.data.selectedBossId = payload.bs;
    this.data.selectedBossSlot = 0;
    this.data.bossMode = payload.bm ? 'challenge' : 'normal';
    if (payload.ps) this.data.playerStarter = payload.ps;
    this.data.trainerMeta = Array.isArray(payload.tr)
      ? { trainerName: String(payload.tr[0] || 'Trainer'), badgeCount: Number(payload.tr[1]) || 0 }
      : null;
    this.data.dismissedOnboarding = true;
    this.data.team = [];

    for (const row of payload.t.slice(0, 6)) {
      const [id, lv, ab, nat, item, mvIds, friend, spriteId, isEgg, extraTypes, ivs, evs] = row;
      let dex = null;
      if (spriteId && DB) {
        const forms = DB.getForms(id) || [];
        dex = forms.find(f => Number(f.spriteId) === Number(spriteId)) || null;
      }
      if (!dex && DB) dex = DB.findLocal(String(id));
      if (!dex) dex = { id, name: `#${id}`, types: ['normal'], abilities: ab ? [ab] : [] };

      const hp = (Array.isArray(ivs) && ivs.length === 6 && SC && SC.calcHiddenPower) ? SC.calcHiddenPower(ivs) : null;
      const moves = [];
      for (const mid of (Array.isArray(mvIds) ? mvIds : [])) {
        if (mid === 237 && hp) {
          const meta = window.W2_TYPE_META && window.W2_TYPE_META[hp.type];
          moves.push({ id: mid, name: `Hidden Power [${meta ? meta.vi : hp.type} ${hp.power}]`, type: hp.type, category: 'spec', power: hp.power });
        } else if (movesDb[mid]) {
          const info = movesDb[mid];
          moves.push({ id: mid, name: info[0], type: info[1], category: info[2] });
        }
      }
      const nonStab = moves.length
        ? [...new Set(moves.filter(mv => mv.category !== 'stat' && !(dex.types || []).includes(mv.type)).map(mv => mv.type))]
        : (Array.isArray(extraTypes) ? extraTypes : []);
      const realStats = (dex.stats && SC && SC.calcStats && (Array.isArray(ivs) || Array.isArray(evs)))
        ? SC.calcStats(dex.stats, lv, ivs || undefined, evs || undefined, nat || '', id)
        : null;

      this.addToTeam(dex, {
        spriteId: spriteId || dex.spriteId || null,
        level: lv || 20,
        ability: ab || (dex.abilities && dex.abilities[0]) || '',
        nature: nat || '',
        heldItemName: item || '',
        moves,
        moveNames: moves.map(x => x.name),
        moveTypes: nonStab,
        friendship: typeof friend === 'number' ? friend : null,
        isEgg: !!isEgg,
        ivs: Array.isArray(ivs) ? ivs : null,
        evs: Array.isArray(evs) ? evs : null,
        hiddenPower: hp,
        realStats
      });
    }
    this.save();
    return { count: this.data.team.length, stage: this.data.currentStage };
  }
};
