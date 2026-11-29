// PROTOTYPE - NOT FOR PRODUCTION
// Question: 背包拼圖的擺放選擇，能不能讓硬派近戰每一輪都打得不一樣？
// Date: 2026-11-29
// Every tuning value lives here, each with value, min, max and step. The game reads them live
// through tune.<name> (index.html); the tweak panel, an add-on, writes them back here.
// Distances are world pixels (the 320x180 pixel view; one tile is 16), times are seconds.
window.CONFIG = {
  seed: 1, // every gameplay random call reads rng(), seeded from this (or ?seed= in the address)
  volume: { value: 0.5, min: 0, max: 1, step: 0.05 },
  touchTextScale: { value: 1.3, min: 1, max: 2, step: 0.05 }, // words on a phone (touch), times their size on a computer
  touchSide:     { value: 1,    min: 0,   max: 1,   step: 0.1 },  // on a screen wider than 16:9, how far the buttons move out into the side (1 = to the edge)
  touchAimDead:  { value: 30,   min: 5,   max: 80,  step: 5 },    // logical px a finger drags off the attack or heavy button before it aims by hand
  touchFade:     { value: 0.15, min: 0,   max: 1,   step: 0.05 }, // a button's strength while a foe, a spike or a warning is under it
  camPad:        { value: 40,   min: 0,   max: 120, step: 4 },    // px the camera may follow past the room's edge, so corners leave the buttons
  camEase:       { value: 12,   min: 2,   max: 40,  step: 1 },    // how fast the camera catches up (per second); it eases into a sealed room

  godDamage:     { value: 9999, min: 10,  max: 9999, step: 10 }, // God mode (title, G): the least a blow deals; the team takes no harm

  // ---- The bunny ----
  playerSpeed:   { value: 74,   min: 40,  max: 140, step: 2 },    // px/s
  playerHp:      { value: 6,    min: 2,   max: 20,  step: 1 },    // half-hearts (6 = 3 hearts)
  invuln:        { value: 0.8,  min: 0.2, max: 2,   step: 0.05 }, // s of safety after a hit
  dashSpeed:     { value: 235,  min: 100, max: 400, step: 5 },    // px/s
  dashTime:      { value: 0.16, min: 0.06,max: 0.4, step: 0.01 }, // s
  dashInvuln:    { value: 0.2,  min: 0,   max: 0.5, step: 0.01 }, // s untouchable from the dash's first frame
  dashCooldown:  { value: 0.6,  min: 0.1, max: 2,   step: 0.05 }, // s

  // ---- The big hammer ----
  swingWindup:   { value: 0.17, min: 0.04,max: 0.6, step: 0.01 }, // s raised before the hit
  swingActive:   { value: 0.09, min: 0.03,max: 0.3, step: 0.01 }, // s the head can hit
  swingRecover:  { value: 0.24, min: 0.05,max: 0.8, step: 0.01 }, // s stuck after the hit
  swingArc:      { value: 150,  min: 60,  max: 360, step: 5 },    // degrees
  swingRange:    { value: 27,   min: 12,  max: 60,  step: 1 },    // px from the bunny
  swingDamage:   { value: 3,    min: 1,   max: 20,  step: 1 },
  knockback:     { value: 150,  min: 0,   max: 400, step: 10 },   // px/s pushed
  hitstop:       { value: 0,min: 0,   max: 0.2, step: 0.005 },// s the world freezes on a hit
  shake:         { value: 2,    min: 0,   max: 6,   step: 0.5 },  // px
  hurtHitstop:   { value: 0,    min: 0,   max: 0.2, step: 0.01 }, // s the world freezes when the bunny is hit

  // ---- The combo: swing left (the values above), swing right, fling it out ahead ----
  comboWindow:   { value: 0.35, min: 0.1, max: 1,   step: 0.05 }, // s after a blow to chain the next
  attackMoveSpeed: { value: 0.7, min: 0,  max: 1,   step: 0.05 }, // speed while swinging, fraction (1 = no slowdown)
  sprintMul:     { value: 1.6,  min: 1,   max: 3,   step: 0.1 },  // Shift run speed, times walking; only with no foes in the room
  combo2Windup:  { value: 0.1,  min: 0.03,max: 0.4, step: 0.01 },
  combo2Active:  { value: 0.08, min: 0.03,max: 0.3, step: 0.01 },
  combo2Recover: { value: 0.2,  min: 0.05,max: 0.6, step: 0.01 },
  combo2DamageMul: { value: 1,  min: 0.5, max: 3,   step: 0.1 },
  combo3Windup:  { value: 0.22, min: 0.05,max: 0.6, step: 0.01 },
  combo3Active:  { value: 0.08, min: 0.03,max: 0.3, step: 0.01 },
  combo3Recover: { value: 0.38, min: 0.1, max: 1,   step: 0.02 },
  combo3DamageMul: { value: 1.8, min: 1,  max: 4,   step: 0.1 },
  combo3Reach:   { value: 1.6,  min: 1,   max: 3,   step: 0.1 },  // the fling's reach, times the swing's range
  combo3Arc:     { value: 70,   min: 20,  max: 180, step: 5 },    // degrees, the fling's cone
  combo3Lunge:   { value: 12,   min: 0,   max: 40,  step: 1 },    // px the bunny lunges forward
  combo3Knock:   { value: 260,  min: 0,   max: 500, step: 10 },

  // ---- Magic: the heavy button chants a spell; the runes beside the hammer decide it ----
  manaMax:       { value: 100,  min: 40,  max: 300, step: 10 },
  manaRegen:     { value: 9,    min: 0,   max: 40,  step: 1 },    // mana a second (none while chanting)
  spellCost:     { value: 35,   min: 5,   max: 100, step: 5 },    // a full chant; a short one costs less
  castTime:      { value: 0.7,  min: 0.2, max: 2,   step: 0.05 }, // s to full power
  castRecover:   { value: 0.35, min: 0.1, max: 1.2, step: 0.05 },
  castMoveSlow:  { value: 0.5,  min: 0,   max: 1,   step: 0.05 }, // speed while chanting, fraction (1 = no slowdown)
  spellDamage:   { value: 9,    min: 1,   max: 40,  step: 1 },    // at full power, one element
  spellRadius:   { value: 46,   min: 16,  max: 90,  step: 2 },    // px, the ring cast with no rune
  spellKnock:    { value: 300,  min: 0,   max: 600, step: 10 },
  fireSpeed:     { value: 150,  min: 60,  max: 320, step: 10 },
  fireRange:     { value: 120,  min: 40,  max: 260, step: 10 },
  fireRadius:    { value: 30,   min: 10,  max: 80,  step: 2 },
  iceRange:      { value: 70,   min: 30,  max: 160, step: 5 },
  iceArc:        { value: 75,   min: 20,  max: 180, step: 5 },    // degrees
  freezeTime:    { value: 1.6,  min: 0.3, max: 5,   step: 0.1 },  // s (a boss holds 0.3 of it)
  zapRange:      { value: 120,  min: 40,  max: 240, step: 10 },
  zapChain:      { value: 2,    min: 0,   max: 6,   step: 1 },    // leaps after the first foe
  zapJump:       { value: 50,   min: 20,  max: 120, step: 5 },
  shockStun:     { value: 0.4,  min: 0,   max: 2,   step: 0.05 },
  zapEvery:      { value: 3,    min: 2,   max: 6,   step: 1 },    // the thunder rune: every Nth swing calls a bolt
  zapSwingDamage: { value: 3,   min: 1,   max: 12,  step: 1 },
  zapSwingRange: { value: 60,   min: 20,  max: 140, step: 5 },

  // ---- The floor answers: water, oil, rune traps ----
  poolsMax:      { value: 2,    min: 0,   max: 5,   step: 1 },    // pools in a room, at most
  poolRadius:    { value: 20,   min: 8,   max: 40,  step: 1 },
  oilSlow:       { value: 0.7,  min: 0.3, max: 1,   step: 0.05 }, // speed in oil, fraction
  oilBurnTime:   { value: 4,    min: 1,   max: 10,  step: 0.5 },
  oilBurnDamage: { value: 2,    min: 1,   max: 10,  step: 1 },    // to a foe, each tick
  icePoolTime:   { value: 4,    min: 1,   max: 10,  step: 0.5 },
  zapPoolTime:   { value: 1.6,  min: 0.5, max: 5,   step: 0.1 },
  zapPoolDamage: { value: 3,    min: 1,   max: 12,  step: 1 },
  poolHurt:      { value: 1,    min: 0,   max: 4,   step: 1 },    // half-hearts to the bunny in a burning or live pool
  trapChance:    { value: 0.35, min: 0,   max: 1,   step: 0.05 }, // chance a room has a rune trap
  trapRadius:    { value: 18,   min: 8,   max: 40,  step: 1 },
  trapDelay:     { value: 0.9,  min: 0.3, max: 3,   step: 0.1 },  // s of warning
  trapCool:      { value: 4,    min: 1,   max: 15,  step: 0.5 },
  trapDamage:    { value: 1,    min: 0,   max: 4,   step: 1 },    // half-hearts
  trapFoeDamage: { value: 6,    min: 1,   max: 30,  step: 1 },
  shrineChance:  { value: 0.6,  min: 0,   max: 1,   step: 0.05 }, // chance a floor has the rune-stone shrine

  // ---- Backpack items ----
  burnDps:       { value: 2,    min: 0.5, max: 10,  step: 0.5 },  // damage per second
  burnTime:      { value: 3,    min: 1,   max: 8,   step: 0.5 },  // s
  burnSpreadRadius: { value: 24, min: 0,  max: 60,  step: 2 },    // px a burning foe sets others alight
  burnSpreadEvery:  { value: 0.6, min: 0.2, max: 2, step: 0.1 },  // s
  anvilDamage:   { value: 2,    min: 1,   max: 6,   step: 1 },
  featherSwing:  { value: 0.25, min: 0.05,max: 0.6, step: 0.05 }, // swing time cut, fraction
  featherDash:   { value: 0.3,  min: 0.05,max: 0.6, step: 0.05 }, // dash cooldown cut, fraction
  frostSlow:     { value: 0.5,  min: 0.1, max: 0.9, step: 0.05 }, // speed cut, fraction
  frostTime:     { value: 1.6,  min: 0.5, max: 5,   step: 0.1 },  // s
  pickupRadius:  { value: 30,   min: 10,  max: 120, step: 5 },    // px coins fly in from
  magnetPickup:  { value: 50,   min: 0,   max: 120, step: 5 },    // px added by the magnet
  magnetKnock:   { value: 0.7,  min: 0,   max: 2,   step: 0.1 },  // knockback added, fraction
  carrotHeal:    { value: 1,    min: 0,   max: 4,   step: 1 },    // half-hearts per cleared room
  handleRange:   { value: 0.4,  min: 0.1, max: 1,   step: 0.05 }, // range added, fraction
  staffReach:    { value: 0.3,  min: 0,   max: 1,   step: 0.05 }, // the mithril haft: spell range added, fraction
  crystalMana:   { value: 40,   min: 0,   max: 150, step: 10 },
  crystalRegen:  { value: 4,    min: 0,   max: 20,  step: 1 },
  crystalCostCut: { value: 0.25, min: 0,  max: 0.7, step: 0.05 },
  lensPower:     { value: 0.4,  min: 0,   max: 1.5, step: 0.05 },
  thornHp:       { value: 2,    min: 1,   max: 6,   step: 1 },    // half-hearts
  thornDash:     { value: 3,    min: 1,   max: 10,  step: 1 },    // damage a dash deals
  oilLight:      { value: 0.35, min: 0.1, max: 1,   step: 0.05 }, // lantern radius added, fraction

  // ---- Room clear and its reward ----
  clearHitstop:  { value: 0, min: 0,   max: 0.3, step: 0.01 }, // s the world freezes on the last kill of a room
  rewardDelay:   { value: 0.9,  min: 0.2, max: 3,   step: 0.1 },  // s after a clear before the reward cards open (coins fly in first)
  gearHp:        { value: 1,    min: 0,   max: 3,   step: 1 },    // hearts a step of 'hp' on a piece of equipment adds
  gearMana:      { value: 20,   min: 0,   max: 60,  step: 5 },    // mana a step of 'mana' adds
  gearRegen:     { value: 3,    min: 0,   max: 10,  step: 1 },    // mana a second a step of 'regen' adds
  gearSpeed:     { value: 0.08, min: 0,   max: 0.3, step: 0.02 }, // walking speed a step of 'speed' adds, fraction
  gearGuard:     { value: 0.12, min: 0,   max: 0.4, step: 0.02 }, // chance a step of 'guard' gives to shrug off a hit
  gearSpell:     { value: 0.15, min: 0,   max: 0.5, step: 0.05 }, // spell damage a step of 'spell' adds, fraction
  gearDamage:    { value: 1,    min: 0,   max: 4,   step: 1 },    // swing damage a step of 'dmg' adds
  gearChestChance: { value: 1,  min: 0,   max: 1,   step: 0.05 }, // chance an opened treasure chest or mimic also drops equipment
  gearFightChance: { value: 0.2, min: 0,  max: 1,   step: 0.05 }, // chance a cleared fight room drops equipment
  rewardCards:   { value: 3,    min: 1,   max: 3,   step: 1 },    // cards to pick one from

  // ---- The cursed chest (a gamble after a plain fight) ----
  chestChance:   { value: 0.25,  min: 0,   max: 1,   step: 0.05 }, // chance a cleared room holds one
  chestElites:   { value: 3,    min: 1,   max: 6,   step: 1 },    // elite foes the curse lets out
  eliteHp:       { value: 1.8,  min: 1,   max: 4,   step: 0.1 },  // elite hp, times normal
  eliteSpeed:    { value: 0.15, min: 0,   max: 0.6, step: 0.05 }, // elite speed added, fraction
  chestCoins:    { value: 15,   min: 0,   max: 60,  step: 1 },    // carrot coins when the curse is beaten
  cometDamage:   { value: 2,    min: 1,   max: 8,   step: 1 },
  cometRange:    { value: 0.3,  min: 0.1, max: 1,   step: 0.05 }, // range added, fraction
  crownHealChance: { value: 0.25, min: 0, max: 1,   step: 0.05 }, // chance a kill heals half a heart
  cloverCoins:   { value: 2,    min: 1,   max: 4,   step: 0.5 },  // coin drop multiplier

  // ---- Foes (floor 1 values; floors scale them) ----
  floorHpScale:  { value: 0.3,  min: 0,   max: 1,   step: 0.05 }, // hp added per floor, fraction
  floorSpeedScale: { value: 0.08, min: 0, max: 0.4, step: 0.02 }, // speed added per floor, fraction
  mushHp:        { value: 7,    min: 1,   max: 40,  step: 1 },
  mushSpeed:     { value: 24,   min: 5,   max: 80,  step: 1 },
  mushWindup:    { value: 0.65, min: 0.2, max: 1.5, step: 0.05 },
  mushRadius:    { value: 21,   min: 8,   max: 40,  step: 1 },
  mushDamage:    { value: 1,    min: 1,   max: 6,   step: 1 },
  beetleHp:      { value: 12,   min: 2,   max: 60,  step: 1 },
  beetleSpeed:   { value: 20,   min: 5,   max: 80,  step: 1 },
  beetleWindup:  { value: 0.7,  min: 0.2, max: 1.5, step: 0.05 },
  beetleChargeSpeed: { value: 215, min: 80, max: 400, step: 5 },
  beetleChargeTime:  { value: 0.55, min: 0.2, max: 1.5, step: 0.05 },
  beetleDamage:  { value: 2,    min: 1,   max: 6,   step: 1 },
  beetleStun:    { value: 1.0,  min: 0.2, max: 3,   step: 0.1 },
  spitHp:        { value: 5,    min: 1,   max: 30,  step: 1 },
  spitSpeed:     { value: 28,   min: 5,   max: 80,  step: 1 },
  spitWindup:    { value: 0.55, min: 0.2, max: 1.5, step: 0.05 },
  spitShotSpeed: { value: 95,   min: 30,  max: 250, step: 5 },
  spitCooldown:  { value: 2.2,  min: 0.5, max: 6,   step: 0.1 },
  spitDamage:    { value: 1,    min: 1,   max: 6,   step: 1 },
  candleHp:      { value: 8,    min: 1,   max: 40,  step: 1 },
  candleSpeed:   { value: 15,   min: 5,   max: 60,  step: 1 },
  candleSummonEvery: { value: 4, min: 1,  max: 10,  step: 0.5 },
  wispHp:        { value: 1,    min: 1,   max: 10,  step: 1 },
  wispSpeed:     { value: 36,   min: 10,  max: 120, step: 2 },
  wispDamage:    { value: 1,    min: 1,   max: 6,   step: 1 },
  bossHp:        { value: 150,  min: 20,  max: 600, step: 10 },
  bossSpeed:     { value: 28,   min: 5,   max: 80,  step: 1 },
  coinDrop:      { value: 3,    min: 0,   max: 10,  step: 1 },    // carrot coins per foe

  // ---- AI companions ----
  allyHp:        { value: 5,    min: 1,   max: 20,  step: 1 },
  allyDamage:    { value: 1,    min: 0,   max: 6,   step: 1 },
  allySpeed:     { value: 66,   min: 20,  max: 140, step: 2 },
  reviveWindow:  { value: 3,    min: 1,   max: 10,  step: 0.5 },  // s the bunny can be picked up
  reviveTime:    { value: 1.1,  min: 0.3, max: 4,   step: 0.1 },  // s standing beside to revive

  // ---- Darkness ----
  lanternRadius: { value: 72,   min: 30,  max: 200, step: 2 },    // px
  darkCamp:      { value: 0.3,  min: 0,   max: 1,   step: 0.05 }, // darkness alpha at the campfire
  darkFloor1:    { value: 0.38, min: 0,   max: 1,   step: 0.02 },
  darkFloor2:    { value: 0.38, min: 0,   max: 1,   step: 0.02 },
  darkFloor3:    { value: 0.38, min: 0,   max: 1,   step: 0.02 },

  // ---- Campfire upgrades (carrot coins, kept between runs) ----
  costHp:        { value: 25,   min: 1,   max: 200, step: 1 },    // times the next level
  costDmg:       { value: 40,   min: 1,   max: 200, step: 1 },
  costDash:      { value: 30,   min: 1,   max: 200, step: 1 },

  // ---- The dungeon: each floor a random grid of rooms ----
  mapW:          { value: 4,    min: 3,   max: 6,   step: 1 },    // rooms across
  mapH:          { value: 4,    min: 3,   max: 6,   step: 1 },    // rooms down
  corridorChance: { value: 0.4, min: 0,   max: 0.8, step: 0.05 }, // chance each new cell is a corridor hall (rooms joined with no hall touch, sharing a doorway)
  mapRooms:      { value: 5,    min: 5,   max: 20,  step: 1 },    // rooms on floor 1
  mapRoomsPerFloor: { value: 1, min: 0,   max: 4,   step: 1 },    // rooms added each floor up
  chestRooms:    { value: 1,    min: 0,   max: 5,   step: 1 },    // treasure chests a floor (besides the key's chest)
  mimicChance:   { value: 0.5,  min: 0,   max: 1,   step: 0.05 }, // chance a floor hides a mimic among its chests
  pillarChance:  { value: 0.7,  min: 0,   max: 1,   step: 0.05 }, // chance a floor has a colour-pillar room
  fightChance:   { value: 0.5,  min: 0,   max: 1,   step: 0.05 }, // chance a remaining room holds foes (else it is empty)
  foesBase:      { value: 1,    min: 1,   max: 6,   step: 1 },    // foes in a floor-1 room (plus 0-1)
  foesPerFloor:  { value: 1,    min: 0,   max: 3,   step: 1 },    // foes added each floor up
  chestFoesExtra: { value: 0,   min: -2,  max: 3,   step: 1 },    // foes a chest lets out, beyond a room's count
  treasureCoins: { value: 8,    min: 0,   max: 40,  step: 1 },    // carrot coins from a chest's fight
  pillarCoins:   { value: 10,   min: 0,   max: 40,  step: 1 },    // carrot coins for the right pillar
  finalCoins:    { value: 40,   min: 0,   max: 120, step: 5 },    // carrot coins in the treasure past the queen
  mimicHp:       { value: 22,   min: 4,   max: 80,  step: 1 },
  mimicSpeed:    { value: 40,   min: 10,  max: 100, step: 2 },
  mimicDamage:   { value: 2,    min: 1,   max: 6,   step: 1 },

  // ---- The altar: what is offered picks the tower ----
  passCost:      { value: 30,   min: 0,   max: 200, step: 5 },    // carrot coins for the black-candle pass (hard)
  hardHp:        { value: 1.4,  min: 1,   max: 3,   step: 0.1 },  // foe hp with the pass, times
  hardExtra:     { value: 1,    min: 0,   max: 3,   step: 1 },    // foes added to every room with the pass
  hardRare:      { value: 0.3,  min: 0,   max: 1,   step: 0.05 }, // chance a reward offers a rare card with the pass
};
