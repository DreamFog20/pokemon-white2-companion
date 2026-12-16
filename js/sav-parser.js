// ============================================================================
// Pure JS Pokémon Black 2 / White 2 (.sav) Complete Read-Only Decoder — V2
// Decodes: All 164 Gen 5 Abilities, 280+ Gen 5 Moves (+Type/Category/PP),
// Held Items, IVs, EVs, Real Stats, Egg flag, Party (6) & All 24 PC Boxes!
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
    217: 'Quick Claw', 218: 'Soothe Bell', 219: 'Mental Herb', 220: 'Choice Band', 221: 'King\'s Rock',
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

  // Comprehensive Gen 1–5 Move Table: id -> [Name, Type, Category('phys'|'spec'|'stat')]
  const MOVES_DB = {
    1:['Pound','normal','phys'], 2:['Karate Chop','fighting','phys'], 3:['DoubleSlap','normal','phys'],
    5:['Mega Punch','normal','phys'], 7:['Fire Punch','fire','phys'], 8:['Ice Punch','ice','phys'],
    9:['ThunderPunch','electric','phys'], 10:['Scratch','normal','phys'], 11:['ViceGrip','normal','phys'],
    13:['Razor Wind','normal','spec'], 14:['Swords Dance','normal','stat'], 15:['Cut','normal','phys'],
    16:['Gust','flying','spec'], 17:['Wing Attack','flying','phys'], 19:['Fly','flying','phys'],
    20:['Bind','normal','phys'], 21:['Slam','normal','phys'], 22:['Vine Whip','grass','phys'],
    23:['Stomp','normal','phys'], 24:['Double Kick','fighting','phys'], 26:['Jump Kick','fighting','phys'],
    28:['Sand-Attack','ground','stat'], 29:['Headbutt','normal','phys'], 30:['Horn Attack','normal','phys'],
    31:['Fury Attack','normal','phys'], 33:['Tackle','normal','phys'], 34:['Body Slam','normal','phys'],
    35:['Wrap','normal','phys'], 36:['Take Down','normal','phys'], 37:['Thrash','normal','phys'],
    38:['Double-Edge','normal','phys'], 39:['Tail Whip','normal','stat'], 40:['Poison Sting','poison','phys'],
    41:['Twineedle','bug','phys'], 42:['Pin Missile','bug','phys'], 43:['Leer','normal','stat'],
    44:['Bite','dark','phys'], 45:['Growl','normal','stat'], 46:['Roar','normal','stat'],
    47:['Sing','normal','stat'], 48:['Supersonic','normal','stat'], 49:['SonicBoom','normal','spec'],
    50:['Disable','normal','stat'], 51:['Acid','poison','spec'], 52:['Ember','fire','spec'],
    53:['Flamethrower','fire','spec'], 55:['Water Gun','water','spec'], 56:['Hydro Pump','water','spec'],
    57:['Surf','water','spec'], 58:['Ice Beam','ice','spec'], 59:['Blizzard','ice','spec'],
    60:['Psybeam','psychic','spec'], 61:['BubbleBeam','water','spec'], 62:['Aurora Beam','ice','spec'],
    63:['Hyper Beam','normal','spec'], 64:['Peck','flying','phys'], 65:['Drill Peck','flying','phys'],
    66:['Submission','fighting','phys'], 67:['Low Kick','fighting','phys'], 68:['Counter','fighting','phys'],
    69:['Seismic Toss','fighting','phys'], 70:['Strength','normal','phys'], 71:['Absorb','grass','spec'],
    72:['Mega Drain','grass','spec'], 73:['Leech Seed','grass','stat'], 74:['Growth','normal','stat'],
    75:['Razor Leaf','grass','phys'], 76:['SolarBeam','grass','spec'], 77:['PoisonPowder','poison','stat'],
    78:['Stun Spore','grass','stat'], 79:['Sleep Powder','grass','stat'], 80:['Petal Dance','grass','spec'],
    81:['String Shot','bug','stat'], 82:['Dragon Rage','dragon','spec'], 83:['Fire Spin','fire','spec'],
    84:['ThunderShock','electric','spec'], 85:['Thunderbolt','electric','spec'], 86:['Thunder Wave','electric','stat'],
    87:['Thunder','electric','spec'], 88:['Rock Throw','rock','phys'], 89:['Earthquake','ground','phys'],
    91:['Dig','ground','phys'], 92:['Toxic','poison','stat'], 93:['Confusion','psychic','spec'],
    94:['Psychic','psychic','spec'], 95:['Hypnosis','psychic','stat'], 97:['Agility','psychic','stat'],
    98:['Quick Attack','normal','phys'], 99:['Rage','normal','phys'], 101:['Night Shade','ghost','spec'],
    103:['Screech','normal','stat'], 104:['Double Team','normal','stat'], 105:['Recover','normal','stat'],
    106:['Harden','normal','stat'], 109:['Confuse Ray','ghost','stat'], 111:['Defense Curl','normal','stat'],
    112:['Barrier','psychic','stat'], 113:['Light Screen','psychic','stat'], 115:['Reflect','psychic','stat'],
    116:['Focus Energy','normal','stat'], 117:['Bide','normal','phys'], 120:['Selfdestruct','normal','phys'],
    122:['Lick','ghost','phys'], 123:['Smog','poison','spec'], 124:['Sludge','poison','spec'],
    126:['Fire Blast','fire','spec'], 127:['Waterfall','water','phys'], 129:['Swift','normal','spec'],
    133:['Amnesia','psychic','stat'], 136:['Hi Jump Kick','fighting','phys'], 137:['Glare','normal','stat'],
    138:['Dream Eater','psychic','spec'], 139:['Poison Gas','poison','stat'], 141:['Leech Life','bug','phys'],
    143:['Sky Attack','flying','phys'], 145:['Bubble','water','spec'], 146:['Dizzy Punch','normal','phys'],
    147:['Spore','grass','stat'], 148:['Flash','normal','stat'], 149:['Psywave','psychic','spec'],
    150:['Splash','normal','stat'], 151:['Acid Armor','poison','stat'], 152:['Crabhammer','water','phys'],
    153:['Explosion','normal','phys'], 154:['Fury Swipes','normal','phys'], 157:['Rock Slide','rock','phys'],
    158:['Hyper Fang','normal','phys'], 161:['Tri Attack','normal','spec'], 162:['Super Fang','normal','phys'],
    163:['Slash','normal','phys'], 164:['Substitute','normal','stat'], 168:['Thief','dark','phys'],
    172:['Flame Wheel','fire','phys'], 173:['Snore','normal','spec'], 174:['Curse','ghost','stat'],
    175:['Flail','normal','phys'], 179:['Reversal','fighting','phys'], 181:['Powder Snow','ice','spec'],
    182:['Protect','normal','stat'], 183:['Mach Punch','fighting','phys'], 184:['Scary Face','normal','stat'],
    185:['Faint Attack','dark','phys'], 187:['Belly Drum','normal','stat'], 188:['Sludge Bomb','poison','spec'],
    189:['Mud-Slap','ground','spec'], 191:['Spikes','ground','stat'], 196:['Icy Wind','ice','spec'],
    197:['Detect','fighting','stat'], 198:['Bone Rush','ground','phys'], 200:['Outrage','dragon','phys'],
    201:['Sandstorm','rock','stat'], 202:['Giga Drain','grass','spec'], 203:['Endure','normal','stat'],
    204:['Charm','normal','stat'], 205:['Rollout','rock','phys'], 206:['False Swipe','normal','phys'],
    207:['Swagger','normal','stat'], 209:['Spark','electric','phys'], 210:['Fury Cutter','bug','phys'],
    211:['Steel Wing','steel','phys'], 213:['Attract','normal','stat'], 214:['Sleep Talk','normal','stat'],
    215:['Heal Bell','normal','stat'], 216:['Return','normal','phys'], 218:['Frustration','normal','phys'],
    220:['Pain Split','normal','stat'], 222:['Magnitude','ground','phys'], 223:['DynamicPunch','fighting','phys'],
    224:['Megahorn','bug','phys'], 225:['DragonBreath','dragon','spec'], 226:['Baton Pass','normal','stat'],
    227:['Encore','normal','stat'], 228:['Pursuit','dark','phys'], 229:['Rapid Spin','normal','phys'],
    231:['Iron Tail','steel','phys'], 232:['Metal Claw','steel','phys'], 233:['Vital Throw','fighting','phys'],
    234:['Morning Sun','normal','stat'], 235:['Synthesis','grass','stat'], 236:['Moonlight','normal','stat'],
    237:['Hidden Power','normal','spec'], 238:['Cross Chop','fighting','phys'], 239:['Twister','dragon','spec'],
    240:['Rain Dance','water','stat'], 241:['Sunny Day','fire','stat'], 242:['Crunch','dark','phys'],
    243:['Mirror Coat','psychic','spec'], 245:['ExtremeSpeed','normal','phys'], 246:['AncientPower','rock','spec'],
    247:['Shadow Ball','ghost','spec'], 249:['Rock Smash','fighting','phys'], 252:['Fake Out','normal','phys'],
    253:['Uproar','normal','spec'], 257:['Heat Wave','fire','spec'], 259:['Torment','dark','stat'],
    261:['Will-O-Wisp','fire','stat'], 263:['Facade','normal','phys'], 264:['Focus Punch','fighting','phys'],
    268:['Charge','electric','stat'], 269:['Taunt','dark','stat'], 270:['Helping Hand','normal','stat'],
    271:['Trick','psychic','stat'], 276:['Superpower','fighting','phys'], 279:['Revenge','fighting','phys'],
    280:['Brick Break','fighting','phys'], 281:['Yawn','normal','stat'], 282:['Knock Off','dark','phys'],
    283:['Endeavor','normal','phys'], 284:['Eruption','fire','spec'], 291:['Dive','water','phys'],
    292:['Arm Thrust','fighting','phys'], 297:['FeatherDance','flying','stat'], 304:['Hyper Voice','normal','spec'],
    305:['Poison Fang','poison','phys'], 306:['Crush Claw','normal','phys'], 309:['Meteor Mash','steel','phys'],
    310:['Astonish','ghost','phys'], 314:['Air Cutter','flying','spec'], 315:['Overheat','fire','spec'],
    317:['Rock Tomb','rock','phys'], 318:['Silver Wind','bug','spec'], 319:['Metal Sound','steel','stat'],
    323:['Water Spout','water','spec'], 324:['Signal Beam','bug','spec'], 325:['Shadow Punch','ghost','phys'],
    326:['Extrasensory','psychic','spec'], 328:['Sand Tomb','ground','phys'], 330:['Muddy Water','water','spec'],
    331:['Bullet Seed','grass','phys'], 332:['Aerial Ace','flying','phys'], 333:['Icicle Spear','ice','phys'],
    334:['Iron Defense','steel','stat'], 337:['Dragon Claw','dragon','phys'], 339:['Bulk Up','fighting','stat'],
    340:['Bounce','flying','phys'], 341:['Mud Shot','ground','spec'], 342:['Poison Tail','poison','phys'],
    343:['Covet','normal','phys'], 345:['Magical Leaf','grass','spec'], 346:['Water Sport','water','stat'],
    347:['Calm Mind','psychic','stat'], 348:['Leaf Blade','grass','phys'], 349:['Dragon Dance','dragon','stat'],
    350:['Rock Blast','rock','phys'], 351:['Shock Wave','electric','spec'], 352:['Water Pulse','water','spec'],
    355:['Roost','flying','stat'], 358:['Wake-Up Slap','fighting','phys'], 359:['Hammer Arm','fighting','phys'],
    360:['Gyro Ball','steel','phys'], 362:['Brine','water','spec'], 366:['Tailwind','flying','stat'],
    369:['U-turn','bug','phys'], 370:['Close Combat','fighting','phys'], 371:['Payback','dark','phys'],
    372:['Assurance','dark','phys'], 379:['Power Trick','psychic','stat'], 384:['Power Swap','psychic','stat'],
    389:['Sucker Punch','dark','phys'], 390:['Toxic Spikes','poison','stat'], 392:['Aqua Ring','water','stat'],
    393:['Magnet Rise','electric','stat'], 394:['Flare Blitz','fire','phys'], 395:['Force Palm','fighting','phys'],
    396:['Aura Sphere','fighting','spec'], 397:['Rock Polish','rock','stat'], 398:['Poison Jab','poison','phys'],
    399:['Dark Pulse','dark','spec'], 400:['Night Slash','dark','phys'], 401:['Aqua Tail','water','phys'],
    402:['Seed Bomb','grass','phys'], 403:['Air Slash','flying','spec'], 404:['X-Scissor','bug','phys'],
    405:['Bug Buzz','bug','spec'], 406:['Dragon Pulse','dragon','spec'], 407:['Dragon Rush','dragon','phys'],
    408:['Power Gem','rock','spec'], 409:['Drain Punch','fighting','phys'], 410:['Vacuum Wave','fighting','spec'],
    411:['Focus Blast','fighting','spec'], 412:['Energy Ball','grass','spec'], 413:['Brave Bird','flying','phys'],
    414:['Earth Power','ground','spec'], 416:['Giga Impact','normal','phys'], 417:['Nasty Plot','dark','stat'],
    418:['Bullet Punch','steel','phys'], 419:['Avalanche','ice','phys'], 420:['Ice Shard','ice','phys'],
    421:['Shadow Claw','ghost','phys'], 422:['Thunder Fang','electric','phys'], 423:['Ice Fang','ice','phys'],
    424:['Fire Fang','fire','phys'], 425:['Shadow Sneak','ghost','phys'], 426:['Mud Bomb','ground','spec'],
    427:['Psycho Cut','psychic','phys'], 428:['Zen Headbutt','psychic','phys'], 429:['Mirror Shot','steel','spec'],
    430:['Flash Cannon','steel','spec'], 431:['Rock Climb','normal','phys'], 434:['Draco Meteor','dragon','spec'],
    435:['Discharge','electric','spec'], 436:['Lava Plume','fire','spec'], 437:['Leaf Storm','grass','spec'],
    438:['Power Whip','grass','phys'], 440:['Cross Poison','poison','phys'], 441:['Gunk Shot','poison','phys'],
    442:['Iron Head','steel','phys'], 443:['Magnet Bomb','steel','phys'], 444:['Stone Edge','rock','phys'],
    446:['Stealth Rock','rock','stat'], 447:['Grass Knot','grass','spec'], 450:['Bug Bite','bug','phys'],
    451:['Charge Beam','electric','spec'], 452:['Wood Hammer','grass','phys'], 453:['Aqua Jet','water','phys'],
    457:['Head Smash','rock','phys'], 468:['Hone Claws','dark','stat'], 473:['Psyshock','psychic','spec'],
    474:['Venoshock','poison','spec'], 475:['Autotomize','steel','stat'], 479:['Smack Down','rock','phys'],
    480:['Storm Throw','fighting','phys'], 481:['Flame Burst','fire','spec'], 482:['Sludge Wave','poison','spec'],
    483:['Quiver Dance','bug','stat'], 484:['Heavy Slam','steel','phys'], 486:['Electro Ball','electric','spec'],
    488:['Flame Charge','fire','phys'], 489:['Coil','poison','stat'], 490:['Low Sweep','fighting','phys'],
    491:['Acid Spray','poison','spec'], 492:['Foul Play','dark','phys'], 496:['Round','normal','spec'],
    498:['Chip Away','normal','phys'], 499:['Clear Smog','poison','spec'], 503:['Scald','water','spec'],
    504:['Shell Smash','normal','stat'], 506:['Hex','ghost','spec'], 508:['Shift Gear','steel','stat'],
    510:['Incinerate','fire','spec'], 512:['Acrobatics','flying','phys'], 514:['Retaliate','normal','phys'],
    517:['Inferno','fire','spec'], 521:['Volt Switch','electric','spec'], 522:['Struggle Bug','bug','spec'],
    523:['Bulldoze','ground','phys'], 524:['Frost Breath','ice','spec'], 525:['Dragon Tail','dragon','phys'],
    526:['Work Up','normal','stat'], 527:['Electroweb','electric','spec'], 528:['Wild Charge','electric','phys'],
    529:['Drill Run','ground','phys'], 530:['Dual Chop','dragon','phys'], 531:['Heart Stamp','psychic','phys'],
    532:['Horn Leech','grass','phys'], 533:['Sacred Sword','fighting','phys'], 534:['Razor Shell','water','phys'],
    535:['Heat Crash','fire','phys'], 536:['Leaf Tornado','grass','spec'], 538:['Cotton Guard','grass','stat'],
    539:['Night Daze','dark','spec'], 541:['Tail Slap','normal','phys'], 542:['Hurricane','flying','spec'],
    543:['Head Charge','normal','phys'], 544:['Gear Grind','steel','phys'], 552:['Fiery Dance','fire','spec'],
    554:['Ice Burn','ice','spec'], 555:['Snarl','dark','spec'], 556:['Icicle Crash','ice','phys'],
    558:['Fusion Flare','fire','spec'], 559:['Fusion Bolt','electric','phys']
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

  function estimateLevelFromExp(exp) {
    if (!exp || exp <= 0) return 1;
    // Medium-Fast approximation (n^3 = exp) — close within 1-2 levels for PC box overview
    return Math.max(1, Math.min(100, Math.round(Math.cbrt(exp))));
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
    // EVs stored in Gen 5 at 0x18..0x1D: HP, Atk, Def, Spe, SpA, SpD -> reorder to HP, Atk, Def, SpA, SpD, Spe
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
      const info = MOVES_DB[mid];
      if (info) {
        moves.push({ id: mid, name: info[0], type: info[1], category: info[2], pp });
        moveNames.push(info[0]);
        if (info[2] !== 'stat') moveTypesSet.add(info[1]);
      } else {
        moves.push({ id: mid, name: `Move #${mid}`, type: null, category: 'phys', pp });
        moveNames.push(`Move #${mid}`);
      }
    }

    let level = estimateLevelFromExp(exp);
    let curHp = null;
    let maxHp = null;
    let realStats = null;

    if (size >= 220) {
      level = u[0x8C];
      curHp = uv.getUint16(0x8E, true);
      maxHp = uv.getUint16(0x90, true);
      // Party tail order: MaxHP(0x90), Atk(0x92), Def(0x94), Spe(0x96), SpA(0x98), SpD(0x9A) -> standard order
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

  function parseArrayBuffer(arrayBuffer) {
    const bytes = new Uint8Array(arrayBuffer);
    if (bytes.length < 0x4C000) {
      throw new Error('File không đúng kích thước save Pokémon White 2 (cần 512 KB / .sav).');
    }

    const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    const base = 0x00000;
    const trainerName = readGen5String(dv, base + 0x19404, 8);
    const hours = dv.getUint16(base + 0x19424, true);
    const mins = bytes[base + 0x19426];
    const money = dv.getUint32(base + 0x21100, true);
    const badgesByte = bytes[base + 0x21104];
    let badgeCount = 0;
    for (let bit = 0; bit < 8; bit++) {
      if ((badgesByte >> bit) & 1) badgeCount++;
    }

    const partyCount = dv.getUint32(base + 0x18E04, true);
    if (partyCount < 1 || partyCount > 6) {
      throw new Error('Không đọc được đội hình trong file .sav (kiểm tra đúng bản Black 2 / White 2).');
    }

    const party = [];
    for (let i = 0; i < partyCount; i++) {
      const mon = decryptMon(bytes, base + 0x18E08 + i * 220, 220);
      if (mon) party.push(mon);
    }
    if (party.length === 0) {
      throw new Error('Không giải mã được Pokémon nào trong party.');
    }

    // Decode all 24 PC Boxes (0x00400, box stride 0x1000, 30 slots x 136 bytes)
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

    return {
      trainerName: trainerName || 'Trainer',
      playtime: `${hours}h ${String(mins).padStart(2, '0')}m`,
      money,
      badgeCount,
      suggestedStage: Math.min(9, badgeCount + 1),
      party,
      pcBox
    };
  }

  return { parseArrayBuffer, MOVES_DB, ABILITIES_LIST, ITEM_NAMES };
})();
