// ============================================================================
// Complete Gen 1–5 Official Tables (Auto-verified from PokeAPI CSV)
// - W2_MOVES_559: All 559 Gen 1–5 moves [Name, Gen5Type, Category]
// - W2_GROWTH_649: Exact growth_rate_id (1..6) for all 649 Gen 1–5 species
// - W2ExpCalc: Exact Gen 5 EXP-to-Level formulas for all 6 growth groups
// ============================================================================

window.W2_MOVES_559 = {
  1:['Pound','normal','phys'], 2:['Karate Chop','fighting','phys'], 3:['Double Slap','normal','phys'], 4:['Comet Punch','normal','phys'],
  5:['Mega Punch','normal','phys'], 6:['Pay Day','normal','phys'], 7:['Fire Punch','fire','phys'], 8:['Ice Punch','ice','phys'],
  9:['Thunder Punch','electric','phys'], 10:['Scratch','normal','phys'], 11:['Vice Grip','normal','phys'], 12:['Guillotine','normal','phys'],
  13:['Razor Wind','normal','spec'], 14:['Swords Dance','normal','stat'], 15:['Cut','normal','phys'], 16:['Gust','flying','spec'],
  17:['Wing Attack','flying','phys'], 18:['Whirlwind','normal','stat'], 19:['Fly','flying','phys'], 20:['Bind','normal','phys'],
  21:['Slam','normal','phys'], 22:['Vine Whip','grass','phys'], 23:['Stomp','normal','phys'], 24:['Double Kick','fighting','phys'],
  25:['Mega Kick','normal','phys'], 26:['Jump Kick','fighting','phys'], 27:['Rolling Kick','fighting','phys'], 28:['Sand Attack','ground','stat'],
  29:['Headbutt','normal','phys'], 30:['Horn Attack','normal','phys'], 31:['Fury Attack','normal','phys'], 32:['Horn Drill','normal','phys'],
  33:['Tackle','normal','phys'], 34:['Body Slam','normal','phys'], 35:['Wrap','normal','phys'], 36:['Take Down','normal','phys'],
  37:['Thrash','normal','phys'], 38:['Double-Edge','normal','phys'], 39:['Tail Whip','normal','stat'], 40:['Poison Sting','poison','phys'],
  41:['Twineedle','bug','phys'], 42:['Pin Missile','bug','phys'], 43:['Leer','normal','stat'], 44:['Bite','dark','phys'],
  45:['Growl','normal','stat'], 46:['Roar','normal','stat'], 47:['Sing','normal','stat'], 48:['Supersonic','normal','stat'],
  49:['Sonic Boom','normal','spec'], 50:['Disable','normal','stat'], 51:['Acid','poison','spec'], 52:['Ember','fire','spec'],
  53:['Flamethrower','fire','spec'], 54:['Mist','ice','stat'], 55:['Water Gun','water','spec'], 56:['Hydro Pump','water','spec'],
  57:['Surf','water','spec'], 58:['Ice Beam','ice','spec'], 59:['Blizzard','ice','spec'], 60:['Psybeam','psychic','spec'],
  61:['Bubble Beam','water','spec'], 62:['Aurora Beam','ice','spec'], 63:['Hyper Beam','normal','spec'], 64:['Peck','flying','phys'],
  65:['Drill Peck','flying','phys'], 66:['Submission','fighting','phys'], 67:['Low Kick','fighting','phys'], 68:['Counter','fighting','phys'],
  69:['Seismic Toss','fighting','phys'], 70:['Strength','normal','phys'], 71:['Absorb','grass','spec'], 72:['Mega Drain','grass','spec'],
  73:['Leech Seed','grass','stat'], 74:['Growth','normal','stat'], 75:['Razor Leaf','grass','phys'], 76:['Solar Beam','grass','spec'],
  77:['Poison Powder','poison','stat'], 78:['Stun Spore','grass','stat'], 79:['Sleep Powder','grass','stat'], 80:['Petal Dance','grass','spec'],
  81:['String Shot','bug','stat'], 82:['Dragon Rage','dragon','spec'], 83:['Fire Spin','fire','spec'], 84:['Thunder Shock','electric','spec'],
  85:['Thunderbolt','electric','spec'], 86:['Thunder Wave','electric','stat'], 87:['Thunder','electric','spec'], 88:['Rock Throw','rock','phys'],
  89:['Earthquake','ground','phys'], 90:['Fissure','ground','phys'], 91:['Dig','ground','phys'], 92:['Toxic','poison','stat'],
  93:['Confusion','psychic','spec'], 94:['Psychic','psychic','spec'], 95:['Hypnosis','psychic','stat'], 96:['Meditate','psychic','stat'],
  97:['Agility','psychic','stat'], 98:['Quick Attack','normal','phys'], 99:['Rage','normal','phys'], 100:['Teleport','psychic','stat'],
  101:['Night Shade','ghost','spec'], 102:['Mimic','normal','stat'], 103:['Screech','normal','stat'], 104:['Double Team','normal','stat'],
  105:['Recover','normal','stat'], 106:['Harden','normal','stat'], 107:['Minimize','normal','stat'], 108:['Smokescreen','normal','stat'],
  109:['Confuse Ray','ghost','stat'], 110:['Withdraw','water','stat'], 111:['Defense Curl','normal','stat'], 112:['Barrier','psychic','stat'],
  113:['Light Screen','psychic','stat'], 114:['Haze','ice','stat'], 115:['Reflect','psychic','stat'], 116:['Focus Energy','normal','stat'],
  117:['Bide','normal','phys'], 118:['Metronome','normal','stat'], 119:['Mirror Move','flying','stat'], 120:['Self Destruct','normal','phys'],
  121:['Egg Bomb','normal','phys'], 122:['Lick','ghost','phys'], 123:['Smog','poison','spec'], 124:['Sludge','poison','spec'],
  125:['Bone Club','ground','phys'], 126:['Fire Blast','fire','spec'], 127:['Waterfall','water','phys'], 128:['Clamp','water','phys'],
  129:['Swift','normal','spec'], 130:['Skull Bash','normal','phys'], 131:['Spike Cannon','normal','phys'], 132:['Constrict','normal','phys'],
  133:['Amnesia','psychic','stat'], 134:['Kinesis','psychic','stat'], 135:['Soft Boiled','normal','stat'], 136:['High Jump Kick','fighting','phys'],
  137:['Glare','normal','stat'], 138:['Dream Eater','psychic','spec'], 139:['Poison Gas','poison','stat'], 140:['Barrage','normal','phys'],
  141:['Leech Life','bug','phys'], 142:['Lovely Kiss','normal','stat'], 143:['Sky Attack','flying','phys'], 144:['Transform','normal','stat'],
  145:['Bubble','water','spec'], 146:['Dizzy Punch','normal','phys'], 147:['Spore','grass','stat'], 148:['Flash','normal','stat'],
  149:['Psywave','psychic','spec'], 150:['Splash','normal','stat'], 151:['Acid Armor','poison','stat'], 152:['Crabhammer','water','phys'],
  153:['Explosion','normal','phys'], 154:['Fury Swipes','normal','phys'], 155:['Bonemerang','ground','phys'], 156:['Rest','psychic','stat'],
  157:['Rock Slide','rock','phys'], 158:['Hyper Fang','normal','phys'], 159:['Sharpen','normal','stat'], 160:['Conversion','normal','stat'],
  161:['Tri Attack','normal','spec'], 162:['Super Fang','normal','phys'], 163:['Slash','normal','phys'], 164:['Substitute','normal','stat'],
  165:['Struggle','normal','phys'], 166:['Sketch','normal','stat'], 167:['Triple Kick','fighting','phys'], 168:['Thief','dark','phys'],
  169:['Spider Web','bug','stat'], 170:['Mind Reader','normal','stat'], 171:['Nightmare','ghost','stat'], 172:['Flame Wheel','fire','phys'],
  173:['Snore','normal','spec'], 174:['Curse','ghost','stat'], 175:['Flail','normal','phys'], 176:['Conversion 2','normal','stat'],
  177:['Aeroblast','flying','spec'], 178:['Cotton Spore','grass','stat'], 179:['Reversal','fighting','phys'], 180:['Spite','ghost','stat'],
  181:['Powder Snow','ice','spec'], 182:['Protect','normal','stat'], 183:['Mach Punch','fighting','phys'], 184:['Scary Face','normal','stat'],
  185:['Feint Attack','dark','phys'], 186:['Sweet Kiss','normal','stat'], 187:['Belly Drum','normal','stat'], 188:['Sludge Bomb','poison','spec'],
  189:['Mud-Slap','ground','spec'], 190:['Octazooka','water','spec'], 191:['Spikes','ground','stat'], 192:['Zap Cannon','electric','spec'],
  193:['Foresight','normal','stat'], 194:['Destiny Bond','ghost','stat'], 195:['Perish Song','normal','stat'], 196:['Icy Wind','ice','spec'],
  197:['Detect','fighting','stat'], 198:['Bone Rush','ground','phys'], 199:['Lock-On','normal','stat'], 200:['Outrage','dragon','phys'],
  201:['Sandstorm','rock','stat'], 202:['Giga Drain','grass','spec'], 203:['Endure','normal','stat'], 204:['Charm','normal','stat'],
  205:['Rollout','rock','phys'], 206:['False Swipe','normal','phys'], 207:['Swagger','normal','stat'], 208:['Milk Drink','normal','stat'],
  209:['Spark','electric','phys'], 210:['Fury Cutter','bug','phys'], 211:['Steel Wing','steel','phys'], 212:['Mean Look','normal','stat'],
  213:['Attract','normal','stat'], 214:['Sleep Talk','normal','stat'], 215:['Heal Bell','normal','stat'], 216:['Return','normal','phys'],
  217:['Present','normal','phys'], 218:['Frustration','normal','phys'], 219:['Safeguard','normal','stat'], 220:['Pain Split','normal','stat'],
  221:['Sacred Fire','fire','phys'], 222:['Magnitude','ground','phys'], 223:['Dynamic Punch','fighting','phys'], 224:['Megahorn','bug','phys'],
  225:['Dragon Breath','dragon','spec'], 226:['Baton Pass','normal','stat'], 227:['Encore','normal','stat'], 228:['Pursuit','dark','phys'],
  229:['Rapid Spin','normal','phys'], 230:['Sweet Scent','normal','stat'], 231:['Iron Tail','steel','phys'], 232:['Metal Claw','steel','phys'],
  233:['Vital Throw','fighting','phys'], 234:['Morning Sun','normal','stat'], 235:['Synthesis','grass','stat'], 236:['Moonlight','normal','stat'],
  237:['Hidden Power','normal','spec'], 238:['Cross Chop','fighting','phys'], 239:['Twister','dragon','spec'], 240:['Rain Dance','water','stat'],
  241:['Sunny Day','fire','stat'], 242:['Crunch','dark','phys'], 243:['Mirror Coat','psychic','spec'], 244:['Psych Up','normal','stat'],
  245:['Extreme Speed','normal','phys'], 246:['Ancient Power','rock','spec'], 247:['Shadow Ball','ghost','spec'], 248:['Future Sight','psychic','spec'],
  249:['Rock Smash','fighting','phys'], 250:['Whirlpool','water','spec'], 251:['Beat Up','dark','phys'], 252:['Fake Out','normal','phys'],
  253:['Uproar','normal','spec'], 254:['Stockpile','normal','stat'], 255:['Spit Up','normal','spec'], 256:['Swallow','normal','stat'],
  257:['Heat Wave','fire','spec'], 258:['Hail','ice','stat'], 259:['Torment','dark','stat'], 260:['Flatter','dark','stat'],
  261:['Will-O-Wisp','fire','stat'], 262:['Memento','dark','stat'], 263:['Facade','normal','phys'], 264:['Focus Punch','fighting','phys'],
  265:['Smelling Salts','normal','phys'], 266:['Follow Me','normal','stat'], 267:['Nature Power','normal','stat'], 268:['Charge','electric','stat'],
  269:['Taunt','dark','stat'], 270:['Helping Hand','normal','stat'], 271:['Trick','psychic','stat'], 272:['Role Play','psychic','stat'],
  273:['Wish','normal','stat'], 274:['Assist','normal','stat'], 275:['Ingrain','grass','stat'], 276:['Superpower','fighting','phys'],
  277:['Magic Coat','psychic','stat'], 278:['Recycle','normal','stat'], 279:['Revenge','fighting','phys'], 280:['Brick Break','fighting','phys'],
  281:['Yawn','normal','stat'], 282:['Knock Off','dark','phys'], 283:['Endeavor','normal','phys'], 284:['Eruption','fire','spec'],
  285:['Skill Swap','psychic','stat'], 286:['Imprison','psychic','stat'], 287:['Refresh','normal','stat'], 288:['Grudge','ghost','stat'],
  289:['Snatch','dark','stat'], 290:['Secret Power','normal','phys'], 291:['Dive','water','phys'], 292:['Arm Thrust','fighting','phys'],
  293:['Camouflage','normal','stat'], 294:['Tail Glow','bug','stat'], 295:['Luster Purge','psychic','spec'], 296:['Mist Ball','psychic','spec'],
  297:['Feather Dance','flying','stat'], 298:['Teeter Dance','normal','stat'], 299:['Blaze Kick','fire','phys'], 300:['Mud Sport','ground','stat'],
  301:['Ice Ball','ice','phys'], 302:['Needle Arm','grass','phys'], 303:['Slack Off','normal','stat'], 304:['Hyper Voice','normal','spec'],
  305:['Poison Fang','poison','phys'], 306:['Crush Claw','normal','phys'], 307:['Blast Burn','fire','spec'], 308:['Hydro Cannon','water','spec'],
  309:['Meteor Mash','steel','phys'], 310:['Astonish','ghost','phys'], 311:['Weather Ball','normal','spec'], 312:['Aromatherapy','grass','stat'],
  313:['Fake Tears','dark','stat'], 314:['Air Cutter','flying','spec'], 315:['Overheat','fire','spec'], 316:['Odor Sleuth','normal','stat'],
  317:['Rock Tomb','rock','phys'], 318:['Silver Wind','bug','spec'], 319:['Metal Sound','steel','stat'], 320:['Grass Whistle','grass','stat'],
  321:['Tickle','normal','stat'], 322:['Cosmic Power','psychic','stat'], 323:['Water Spout','water','spec'], 324:['Signal Beam','bug','spec'],
  325:['Shadow Punch','ghost','phys'], 326:['Extrasensory','psychic','spec'], 327:['Sky Uppercut','fighting','phys'], 328:['Sand Tomb','ground','phys'],
  329:['Sheer Cold','ice','spec'], 330:['Muddy Water','water','spec'], 331:['Bullet Seed','grass','phys'], 332:['Aerial Ace','flying','phys'],
  333:['Icicle Spear','ice','phys'], 334:['Iron Defense','steel','stat'], 335:['Block','normal','stat'], 336:['Howl','normal','stat'],
  337:['Dragon Claw','dragon','phys'], 338:['Frenzy Plant','grass','spec'], 339:['Bulk Up','fighting','stat'], 340:['Bounce','flying','phys'],
  341:['Mud Shot','ground','spec'], 342:['Poison Tail','poison','phys'], 343:['Covet','normal','phys'], 344:['Volt Tackle','electric','phys'],
  345:['Magical Leaf','grass','spec'], 346:['Water Sport','water','stat'], 347:['Calm Mind','psychic','stat'], 348:['Leaf Blade','grass','phys'],
  349:['Dragon Dance','dragon','stat'], 350:['Rock Blast','rock','phys'], 351:['Shock Wave','electric','spec'], 352:['Water Pulse','water','spec'],
  353:['Doom Desire','steel','spec'], 354:['Psycho Boost','psychic','spec'], 355:['Roost','flying','stat'], 356:['Gravity','psychic','stat'],
  357:['Miracle Eye','psychic','stat'], 358:['Wake-Up Slap','fighting','phys'], 359:['Hammer Arm','fighting','phys'], 360:['Gyro Ball','steel','phys'],
  361:['Healing Wish','psychic','stat'], 362:['Brine','water','spec'], 363:['Natural Gift','normal','phys'], 364:['Feint','normal','phys'],
  365:['Pluck','flying','phys'], 366:['Tailwind','flying','stat'], 367:['Acupressure','normal','stat'], 368:['Metal Burst','steel','phys'],
  369:['U-turn','bug','phys'], 370:['Close Combat','fighting','phys'], 371:['Payback','dark','phys'], 372:['Assurance','dark','phys'],
  373:['Embargo','dark','stat'], 374:['Fling','dark','phys'], 375:['Psycho Shift','psychic','stat'], 376:['Trump Card','normal','spec'],
  377:['Heal Block','psychic','stat'], 378:['Wring Out','normal','spec'], 379:['Power Trick','psychic','stat'], 380:['Gastro Acid','poison','stat'],
  381:['Lucky Chant','normal','stat'], 382:['Me First','normal','stat'], 383:['Copycat','normal','stat'], 384:['Power Swap','psychic','stat'],
  385:['Guard Swap','psychic','stat'], 386:['Punishment','dark','phys'], 387:['Last Resort','normal','phys'], 388:['Worry Seed','grass','stat'],
  389:['Sucker Punch','dark','phys'], 390:['Toxic Spikes','poison','stat'], 391:['Heart Swap','psychic','stat'], 392:['Aqua Ring','water','stat'],
  393:['Magnet Rise','electric','stat'], 394:['Flare Blitz','fire','phys'], 395:['Force Palm','fighting','phys'], 396:['Aura Sphere','fighting','spec'],
  397:['Rock Polish','rock','stat'], 398:['Poison Jab','poison','phys'], 399:['Dark Pulse','dark','spec'], 400:['Night Slash','dark','phys'],
  401:['Aqua Tail','water','phys'], 402:['Seed Bomb','grass','phys'], 403:['Air Slash','flying','spec'], 404:['X-Scissor','bug','phys'],
  405:['Bug Buzz','bug','spec'], 406:['Dragon Pulse','dragon','spec'], 407:['Dragon Rush','dragon','phys'], 408:['Power Gem','rock','spec'],
  409:['Drain Punch','fighting','phys'], 410:['Vacuum Wave','fighting','spec'], 411:['Focus Blast','fighting','spec'], 412:['Energy Ball','grass','spec'],
  413:['Brave Bird','flying','phys'], 414:['Earth Power','ground','spec'], 415:['Switcheroo','dark','stat'], 416:['Giga Impact','normal','phys'],
  417:['Nasty Plot','dark','stat'], 418:['Bullet Punch','steel','phys'], 419:['Avalanche','ice','phys'], 420:['Ice Shard','ice','phys'],
  421:['Shadow Claw','ghost','phys'], 422:['Thunder Fang','electric','phys'], 423:['Ice Fang','ice','phys'], 424:['Fire Fang','fire','phys'],
  425:['Shadow Sneak','ghost','phys'], 426:['Mud Bomb','ground','spec'], 427:['Psycho Cut','psychic','phys'], 428:['Zen Headbutt','psychic','phys'],
  429:['Mirror Shot','steel','spec'], 430:['Flash Cannon','steel','spec'], 431:['Rock Climb','normal','phys'], 432:['Defog','flying','stat'],
  433:['Trick Room','psychic','stat'], 434:['Draco Meteor','dragon','spec'], 435:['Discharge','electric','spec'], 436:['Lava Plume','fire','spec'],
  437:['Leaf Storm','grass','spec'], 438:['Power Whip','grass','phys'], 439:['Rock Wrecker','rock','phys'], 440:['Cross Poison','poison','phys'],
  441:['Gunk Shot','poison','phys'], 442:['Iron Head','steel','phys'], 443:['Magnet Bomb','steel','phys'], 444:['Stone Edge','rock','phys'],
  445:['Captivate','normal','stat'], 446:['Stealth Rock','rock','stat'], 447:['Grass Knot','grass','spec'], 448:['Chatter','flying','spec'],
  449:['Judgment','normal','spec'], 450:['Bug Bite','bug','phys'], 451:['Charge Beam','electric','spec'], 452:['Wood Hammer','grass','phys'],
  453:['Aqua Jet','water','phys'], 454:['Attack Order','bug','phys'], 455:['Defend Order','bug','stat'], 456:['Heal Order','bug','stat'],
  457:['Head Smash','rock','phys'], 458:['Double Hit','normal','phys'], 459:['Roar Of Time','dragon','spec'], 460:['Spacial Rend','dragon','spec'],
  461:['Lunar Dance','psychic','stat'], 462:['Crush Grip','normal','phys'], 463:['Magma Storm','fire','spec'], 464:['Dark Void','dark','stat'],
  465:['Seed Flare','grass','spec'], 466:['Ominous Wind','ghost','spec'], 467:['Shadow Force','ghost','phys'], 468:['Hone Claws','dark','stat'],
  469:['Wide Guard','rock','stat'], 470:['Guard Split','psychic','stat'], 471:['Power Split','psychic','stat'], 472:['Wonder Room','psychic','stat'],
  473:['Psyshock','psychic','spec'], 474:['Venoshock','poison','spec'], 475:['Autotomize','steel','stat'], 476:['Rage Powder','bug','stat'],
  477:['Telekinesis','psychic','stat'], 478:['Magic Room','psychic','stat'], 479:['Smack Down','rock','phys'], 480:['Storm Throw','fighting','phys'],
  481:['Flame Burst','fire','spec'], 482:['Sludge Wave','poison','spec'], 483:['Quiver Dance','bug','stat'], 484:['Heavy Slam','steel','phys'],
  485:['Synchronoise','psychic','spec'], 486:['Electro Ball','electric','spec'], 487:['Soak','water','stat'], 488:['Flame Charge','fire','phys'],
  489:['Coil','poison','stat'], 490:['Low Sweep','fighting','phys'], 491:['Acid Spray','poison','spec'], 492:['Foul Play','dark','phys'],
  493:['Simple Beam','normal','stat'], 494:['Entrainment','normal','stat'], 495:['After You','normal','stat'], 496:['Round','normal','spec'],
  497:['Echoed Voice','normal','spec'], 498:['Chip Away','normal','phys'], 499:['Clear Smog','poison','spec'], 500:['Stored Power','psychic','spec'],
  501:['Quick Guard','fighting','stat'], 502:['Ally Switch','psychic','stat'], 503:['Scald','water','spec'], 504:['Shell Smash','normal','stat'],
  505:['Heal Pulse','psychic','stat'], 506:['Hex','ghost','spec'], 507:['Sky Drop','flying','phys'], 508:['Shift Gear','steel','stat'],
  509:['Circle Throw','fighting','phys'], 510:['Incinerate','fire','spec'], 511:['Quash','dark','stat'], 512:['Acrobatics','flying','phys'],
  513:['Reflect Type','normal','stat'], 514:['Retaliate','normal','phys'], 515:['Final Gambit','fighting','spec'], 516:['Bestow','normal','stat'],
  517:['Inferno','fire','spec'], 518:['Water Pledge','water','spec'], 519:['Fire Pledge','fire','spec'], 520:['Grass Pledge','grass','spec'],
  521:['Volt Switch','electric','spec'], 522:['Struggle Bug','bug','spec'], 523:['Bulldoze','ground','phys'], 524:['Frost Breath','ice','spec'],
  525:['Dragon Tail','dragon','phys'], 526:['Work Up','normal','stat'], 527:['Electroweb','electric','spec'], 528:['Wild Charge','electric','phys'],
  529:['Drill Run','ground','phys'], 530:['Dual Chop','dragon','phys'], 531:['Heart Stamp','psychic','phys'], 532:['Horn Leech','grass','phys'],
  533:['Sacred Sword','fighting','phys'], 534:['Razor Shell','water','phys'], 535:['Heat Crash','fire','phys'], 536:['Leaf Tornado','grass','spec'],
  537:['Steamroller','bug','phys'], 538:['Cotton Guard','grass','stat'], 539:['Night Daze','dark','spec'], 540:['Psystrike','psychic','spec'],
  541:['Tail Slap','normal','phys'], 542:['Hurricane','flying','spec'], 543:['Head Charge','normal','phys'], 544:['Gear Grind','steel','phys'],
  545:['Searing Shot','fire','spec'], 546:['Techno Blast','normal','spec'], 547:['Relic Song','normal','spec'], 548:['Secret Sword','fighting','spec'],
  549:['Glaciate','ice','spec'], 550:['Bolt Strike','electric','phys'], 551:['Blue Flare','fire','spec'], 552:['Fiery Dance','fire','spec'],
  553:['Freeze Shock','ice','phys'], 554:['Ice Burn','ice','spec'], 555:['Snarl','dark','spec'], 556:['Icicle Crash','ice','phys'],
  557:['V-create','fire','phys'], 558:['Fusion Flare','fire','spec'], 559:['Fusion Bolt','electric','phys']
};

// 1-indexed (char at speciesId - 1): 1=Slow, 2=MedFast, 3=Fast, 4=MedSlow, 5=Erratic, 6=Fluctuating
window.W2_GROWTH_649 = '4444444442222224442222222222444444332233224442222222222221144444444444411444222222222222211444222222211222222211322222211222221111122222222221111111114444444444222233332112333322444433244443442222242322222242332241422221132231111222213222221311111111444444444422222222244444444221112266111555444663233431112211225646611662223334444455563322662255555524333313422244455513111111111111111144444444444422444444455552224422222223662234333222222342111144111122155111422122232224121232211111111111141144444444422444222222223344422444222234444442244444422222444442222222222222244334444442211122222222232222444111224441112222224422222211112211111111111111111';

window.W2ExpCalc = {
  expForLevel(rate, n) {
    if (n <= 1) return 0;
    const n3 = n * n * n;
    switch (rate) {
      case 1: return Math.floor((5 * n3) / 4);                                            // Slow
      case 2: return n3;                                                                   // Medium-Fast
      case 3: return Math.floor((4 * n3) / 5);                                             // Fast
      case 4: return Math.max(0, Math.floor((6 * n3) / 5) - 15 * n * n + 100 * n - 140);   // Medium-Slow
      case 5:                                                                              // Erratic
        if (n < 50) return Math.floor((n3 * (100 - n)) / 50);
        if (n < 68) return Math.floor((n3 * (150 - n)) / 100);
        if (n < 98) return Math.floor((n3 * Math.floor((1911 - 10 * n) / 3)) / 500);
        return Math.floor((n3 * (160 - n)) / 100);
      case 6:                                                                              // Fluctuating
        if (n < 15) return Math.floor(n3 * ((Math.floor((n + 1) / 3) + 24) / 50));
        if (n < 36) return Math.floor(n3 * ((n + 14) / 50));
        return Math.floor(n3 * ((Math.floor(n / 2) + 32) / 50));
      default: return n3;
    }
  },

  levelFromExp(speciesId, exp) {
    if (!exp || exp <= 0) return 1;
    const ch = (speciesId >= 1 && speciesId <= window.W2_GROWTH_649.length)
      ? Number(window.W2_GROWTH_649.charAt(speciesId - 1))
      : 2;
    let lo = 1, hi = 100;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if (this.expForLevel(ch, mid) <= exp) lo = mid;
      else hi = mid - 1;
    }
    return lo;
  }
};