// ============================================================================
// Persistent LocalStorage State Manager for Pokémon White 2 Companion
// ============================================================================

window.W2State = {
  STORAGE_KEY: 'pkmn_w2_companion_v1',

  data: {
    currentStage: 5, // Updated default: Ready for Gym 5 Clay (or auto-updated by .sav)
    activeTab: 'battle',
    activeGuideSubtab: 'typechart',
    selectedBossId: 'gym5-clay',
    selectedBossSlot: 0,
    customEnemy: null,
    battleMode: 'boss',
    theme: 'dark',
    compactMode: false,
    trainerMeta: null, // { trainerName, playtime, money, badgeCount }
    team: [],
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
      moveTypes: overrides.moveTypes || [],
      moveNames: overrides.moveNames || [],
      nature: overrides.nature || '',
      friendship: typeof overrides.friendship === 'number' ? overrides.friendship : null,
      ivs: Array.isArray(overrides.ivs) ? overrides.ivs : null,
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

  loadSampleTeam() {
    const picks = [
      { name: 'Dewott', level: 24, ability: 'Torrent', moveTypes: ['water', 'bug'], nature: 'Hardy' },
      { name: 'Sandile', level: 28, ability: 'Intimidate', moveTypes: ['ground', 'dark', 'rock'], nature: 'Quiet (+SpA -Spe)' },
      { name: 'Riolu', level: 23, ability: 'Inner Focus', moveTypes: ['fighting', 'normal'], nature: 'Brave (+Atk -Spe)', friendship: 200 },
      { name: 'Growlithe', level: 23, ability: 'Flash Fire', moveTypes: ['fire', 'fighting'], nature: 'Hasty (+Spe -Def)', friendship: 210 },
      { name: 'Sigilyph', level: 22, ability: 'Magic Guard', moveTypes: ['psychic', 'flying'], nature: 'Bashful' }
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

  getCurrentStageCap() {
    const st = window.W2_STAGES.find(s => s.stage === Number(this.data.currentStage));
    return st ? st.cap : 33;
  },

  exportJson() {
    return JSON.stringify({
      app: 'pokemon-white2-companion',
      version: 2,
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
