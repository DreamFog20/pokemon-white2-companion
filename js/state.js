// ============================================================================
// Persistent LocalStorage State Manager — V2
// Supports: Team (with EVs, IVs, RealStats, Moves, HeldItem, Egg, Fainted),
// PC Box, Challenge Mode, Nuzlocke Mode, Boss Plan Matrix, and JSON backup.
// ============================================================================

window.W2State = {
  STORAGE_KEY: 'pkmn_w2_companion_v1',

  data: {
    currentStage: 5,
    activeTab: 'battle',
    activeGuideSubtab: 'typechart',
    selectedBossId: 'gym5-clay',
    selectedBossSlot: 0,
    bossMode: 'normal',       // 'normal' | 'challenge'
    bossGroupFilter: 'all',   // 'all' | 'gym' | 'story' | 'league' | 'postgame'
    showBattlePlan: true,
    customEnemy: null,
    battleMode: 'boss',
    theme: 'dark',
    compactMode: false,
    nuzlockeMode: false,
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

  getCaughtAreas() {
    const areas = {};
    for (const k of Object.keys(this.data.caughtKeys)) {
      if (!this.data.caughtKeys[k]) continue;
      // key format: stage-area-pokemonId
      const parts = k.split('-');
      if (parts.length >= 3) {
        const area = parts.slice(1, -1).join('-');
        areas[area] = k;
      }
    }
    return areas;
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
  }
};
