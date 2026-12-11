// SPDX-FileCopyrightText: 2026 Eugen Lupricht <eugen@lupricht.net>
// SPDX-License-Identifier: MIT
//
// GitHub: https://github.com/eugen252009
// Created: 2026-12-05

import p5 from "p5";
import { AssetManager } from "./src/assets.ts"
import { Assets } from "./src/assetId.ts"
import type { Entity, GlobalPlayer } from "./types.d.ts"
import { Cam } from "./src/cam.ts";
import { Texts, UI } from "./src/ui.ts"
import { EnemyUnitNames, Mobs, PlayerUnitNames, Towers } from "./src/mobs.ts";
import { settings, wave, unitCost } from "./settings.ts"

const texts = new Texts()
const MobCreator = new Mobs()


//----------------------------
//Hier sind alle "Magic Werte"
const scale = 40
let ui: UI;
let cam = new Cam(0, 0, 16 * scale, 9 * scale)
cam.setMaxX(3 * 640)
let entitys: Array<Entity> = []
const playerSize = 32
const globalPlayer: GlobalPlayer = { health: 100, mana: 10, lastTick: 0, manaRegen: 500, wave: 0, maxMana: 10, lastSpawn: 0, lastWaveSpawn: 0 }
const triggerpoints = { debug: false, cutscene: true, cutsceneTrigger: 0, enableInput: true, cutsceneTimer: 0, autoBattle: false, autoTrigger: false, ui: false, end: false }


//DEBUG
const s = new URLSearchParams(window.location.search)
const demo = s.has("demo")
const endlessMode = s.has("endless") || s.has("skipintro") || s.has("skipIntro")
const finalWaveIndex = wave.length - 1
triggerpoints.autoBattle = demo || s.has("autobattle")
triggerpoints.autoTrigger = demo || s.has("autotrigger")
if (s.has("end") && !endlessMode) {
  triggerpoints.debug = true
  triggerpoints.cutscene = true
  triggerpoints.end = true
  triggerpoints.cutsceneTrigger = 100
}

if (endlessMode) {
  triggerpoints.cutsceneTrigger = 7
  triggerpoints.enableInput = false
  globalPlayer.maxMana = 1_000
  globalPlayer.manaRegen = 230
  if (s.has("mana")) {
    globalPlayer.manaRegen = 1
  }
}
if (s.has("debug")) triggerpoints.debug = true

//----------------------------

new p5((p) => {
  const musicData = fetch("./assets/music/just-out-of-time.wav")
    .then(response => {
      if (!response.ok) throw new Error(`Music request failed: ${response.status}`)
      return response.arrayBuffer()
    })
    .catch(error => {
      console.warn("Could not load music", error)
      return undefined
    })
  let musicContext: AudioContext | undefined
  let musicGain: GainNode | undefined
  let musicStarted = false
  let musicVolume = 35

  async function startMusic() {
    try {
      // Unlock audio before waiting for the download or decoding.
      const context = musicContext ??= new AudioContext()
      if (context.state !== "running") await context.resume()
      if (musicStarted) return
      musicStarted = true

      const data = await musicData
      if (!data) return
      const source = context.createBufferSource()
      source.buffer = await context.decodeAudioData(data)
      source.loop = true

      musicGain = context.createGain()
      musicGain.gain.value = musicVolume / 100
      source.connect(musicGain).connect(context.destination)
      source.start()
    } catch (error) {
      console.warn("Could not start music", error)
    }
  }

  let fullscreenAttempted = false
  function tryMobileFullscreen() {
    if (fullscreenAttempted || !window.matchMedia("(any-pointer: coarse)").matches) return
    fullscreenAttempted = true
    if (!document.fullscreenEnabled || document.fullscreenElement) return
    void document.documentElement.requestFullscreen().catch(() => { })
  }

  let buf: p5.Graphics;
  let assetManager: AssetManager
  p.setup = async () => {
    p.createCanvas(p.windowWidth, p.windowHeight).parent("sketch");

    p.noSmooth()
    p.pixelDensity(1)
    buf = p.createGraphics(16 * scale * 4, 9 * scale) //640x360 * 4 screens
    buf.noSmooth()
    buf.pixelDensity(1)

    assetManager = new AssetManager(buf)
    await assetManager.loadImages()
    ui = new UI(p, [
      assetManager.getImage(Assets.Player_Drone_1)!,
      assetManager.getImage(Assets.Player_Car_1)!,
      assetManager.getImage(Assets.Player_Hover_Rover_1)!,
      assetManager.getImage(Assets.Player_Rocket_1)!,
    ]);
    p.noStroke();
    p.background("#2e2e2e")
    assetManager.draw(Assets.Background, 0, 0)
    p.windowResized = () => {
      p.resizeCanvas(p.windowWidth, p.windowHeight);
      if (ui) ui.reCalcTiles()
      p.background("#2e2e2e");
    };


    if (!endlessMode) {
      const playerTower = MobCreator.createTroup(Towers.Player_Tower, settings.playerHqPositionX, settings.playerHqPositionY)
      playerTower.components.assets!.animaitionId = 1
      const enemyTower = MobCreator.createTroup(Towers.Enemy_Tower, settings.enemyhqPositionX, settings.enemyhqPositionY)
      entitys.push(playerTower, enemyTower)
    }
  };

  p.draw = () => {
    if (triggerpoints.autoTrigger && triggerpoints.enableInput) {
      triggerpoints.cutsceneTrigger += 1
      triggerpoints.enableInput = false
    }
    const timestep = p.millis()
    buf.background("#eeeeee")
    assetManager.draw(Assets.Background, 640 * 0, 0)
    assetManager.draw(Assets.Background, 640 * 1, 0)
    assetManager.draw(Assets.Background, 640 * 2, 0)
    assetManager.draw(Assets.Background, 640 * 3, 0)

    for (const e of entitys) {
      if (e.components.decay) continue
      if (e.components.dead) continue
      let move = true

      for (const e2 of entitys) {
        if (e === e2) continue
        if (!e.components.combat) continue
        if (e2.components.dead) continue

        if (
          (e.components.enemy && e2.components.enemy) ||
          (e.components.player && e2.components.player)
        ) continue

        if (Math.abs(e.x - e2.x) <= e.components.combat.range + playerSize) {
          move = false

          if (e2.components.combat) {
            const combat = e.components.combat
            const target = e2.components.combat

            if (timestep - combat.lastAttack >= combat.attackCooldown) {
              target.health -= combat.damage
              combat.lastAttack = timestep
              if (e.components.singleShot) e.components.dead = {}
              if (target.health <= 0) {
                if (e2.components.hq) e2.components.decay = {}
                e2.components.dead = {}
              }
            }
          }
          break
        }
      }

      if (move && e.components.moveable && !e.components.stop) {
        e.x += e.components.moveable.xVel
      }

      if (e.components.assets) {
        const entityAsset = e.components.assets
        const entityCombat = e.components.combat!
        if (entityAsset.lastAnimation + 100 < timestep) {
          entityAsset.currentId = (entityAsset.currentId + 1) % entityAsset.animations[entityAsset.animaitionId]!.length
          entityAsset.lastAnimation = timestep
        }
        const frames = entityAsset.animations[entityAsset.animaitionId]!;
        const assetIndex = frames[entityAsset.currentId]!;
        buf.push()
        buf.stroke("red")
        buf.fill("red")
        if (!e.components.hq && e.components.combat)
          buf.rect(e.x, e.y - 10, 32 * (entityCombat.health / entityCombat.maxHealth), 4)
        if (e.components.hq && e.components.combat)
          buf.rect(e.x, e.y - 15, 64 * (entityCombat.health / entityCombat.maxHealth), 8)
        buf.pop()

        if (e.components.mirror)
          assetManager.mirror(entityAsset.assets[assetIndex]!, e.x, e.y);
        else
          assetManager.draw(entityAsset.assets[assetIndex]!, e.x, e.y);
      }
    }
    const playerhq = entitys.find(x => x.components.hq && x.components.player)
    if (playerhq) globalPlayer.health = playerhq.components.combat!.health

    const d = entitys.filter(x => x.components.dead && x.components.cutsceneTrigger)
    if (d.length !== 0) { triggerpoints.cutscene = true }
    for (const trigger of d) {
      if (trigger.components.cutsceneTrigger!.scene) {
        triggerpoints.cutsceneTrigger = trigger.components.cutsceneTrigger!.scene ?? 0
      } else {
        triggerpoints.cutsceneTrigger += 1
      }
    }

    entitys = entitys.filter(x => !x.components.dead)
    if (globalPlayer.lastTick + globalPlayer.manaRegen < timestep) {
      globalPlayer.mana++
      globalPlayer.mana = Math.min(globalPlayer.mana, globalPlayer.maxMana)
      globalPlayer.lastTick = timestep
    }

    //waves
    if (!triggerpoints.cutscene && (globalPlayer.lastWaveSpawn + 2_500 < timestep)) {
      const enemyTower = entitys.find(x => x.components.hq && x.components.enemy)
      if (enemyTower) {
        const pool = wave[globalPlayer.wave]
        if (pool?.length) {
          const n = pool.length
          let r = Math.random() * (n * (n + 1) / 2)
          for (const [i, unit] of pool.entries()) {
            r -= n - i
            if (r >= 0) continue
            const mob = MobCreator.createTroup(unit, enemyTower.x, 290)
            const height = assetManager.getImageHeight(mob.components.assets!.assets[0])
            mob.y -= height
            entitys.push(mob)
            globalPlayer.lastWaveSpawn = timestep
            break
          }
        }
      }
    }

    const enemyUnits = entitys.filter(x => x.components.enemy && !x.components.hq)
    const playerUnits = entitys.filter(x => x.components.player && !x.components.hq)
    if (demo && !triggerpoints.cutscene && globalPlayer.wave !== 0) {
      let target = Math.max(...playerUnits.map(x => x.x), 640) - 320
      cam.moveTo(target, 0, 4)
    }
    //AutoBattler?!
    if (!triggerpoints.cutscene && (globalPlayer.lastSpawn + 2_000 < timestep) && triggerpoints.autoBattle) {
      const playerhq = entitys.find(x => x.components.hq && x.components.player)
      const playerunits = entitys.filter(x => !x.components.hq && x.components.player)
      if (playerhq) {
        if (globalPlayer.wave === 0) {
          if (globalPlayer.mana >= unitCost[0].cost) {
            globalPlayer.mana -= unitCost[0]!.cost
            entitys.push(MobCreator.createTroup(unitCost[0]!.unit, playerhq.x, 258))
          }
        }
        if (globalPlayer.wave === 1) {
          if (globalPlayer.mana >= unitCost[1].cost) {
            globalPlayer.mana -= unitCost[1]!.cost
            entitys.push(MobCreator.createTroup(unitCost[1]!.unit, playerhq.x, 258))
          }
        }
        if (globalPlayer.wave >= 2) {
          if (globalPlayer.mana >= unitCost[2].cost) {
            globalPlayer.mana -= unitCost[2]!.cost
            entitys.push(MobCreator.createTroup(unitCost[2]!.unit, playerhq.x, 258))
          }
          if (playerunits.length < 5) {
            if (globalPlayer.mana >= unitCost[2].cost) {
              globalPlayer.mana -= unitCost[2]!.cost
              entitys.push(MobCreator.createTroup(unitCost[2]!.unit, playerhq.x, 258))
            }
          } else {
            if (enemyUnits.find(x => (x.components.combat?.health ?? 0) > 2000)) {

              if (globalPlayer.mana >= unitCost[3].cost) {
                globalPlayer.mana -= unitCost[3]!.cost
                entitys.push(MobCreator.createTroup(unitCost[2]!.unit, playerhq.x, 258))
              }
            }
            if (globalPlayer.mana >= unitCost[1].cost) {
              globalPlayer.mana -= unitCost[1]!.cost
              entitys.push(MobCreator.createTroup(unitCost[1]!.unit, playerhq.x, 258))
            }
          }
        }
      }
    }



    p.background("#2e2e2e");
    const zoomX = p.width / cam.width;
    const zoomY = p.height / cam.height;

    cam.move()
    p.image(buf, -cam.x * zoomX, -cam.y * zoomY, buf.width * zoomX, buf.height * zoomY);



    switch (true) {
      case triggerpoints.cutscene && triggerpoints.cutsceneTrigger === 0: texts.startUI(p); break;
      case triggerpoints.cutscene && triggerpoints.cutsceneTrigger === 1: {
        entitys.filter(x => x.components.hq && x.components.player)[0]!.components.assets!.animaitionId = 0
        entitys.filter(x => x.components.hq && x.components.enemy)[0]!.components.assets!.animaitionId = 0
        cam.moveTo(380, 0);
        if (cam.x < 380)
          texts.startGameStory(p)
        else {
          texts.sequence1UI(p);
          triggerpoints.enableInput = true
        }
        break;
      }
      case triggerpoints.cutscene && triggerpoints.cutsceneTrigger === 2: {
        if (entitys.length !== 3) {
          const newMob = MobCreator.createTroup(PlayerUnitNames.Car, 680, 258)
          newMob.components.combat!.damage = 100
          newMob.components.moveable!.xVel = 2
          entitys.push(newMob)
        }
        cam.moveTo(640, 0, 2)
        triggerpoints.cutsceneTrigger = 3
        break;
      };
      case triggerpoints.cutscene && triggerpoints.cutsceneTrigger === 3: {
        if (entitys.length == 2) {
          entitys = []
          const tower1 = MobCreator.createTroup(Towers.Player_Tower, 680, 180)
          const tower = MobCreator.createTroup(Towers.Enemy_Tower, 1_200, 180)
          tower.components.cutsceneTrigger = { scene: 7 }
          const newMob = MobCreator.createTroup(PlayerUnitNames.Car, 1157, 258)
          delete newMob.components.combat
          newMob.components.moveable!.xVel = -3
          newMob.components.mirror = {}
          entitys.push(tower1, tower, newMob)
          triggerpoints.cutsceneTrigger += 1
        }
        if (cam.camFinishedMoving())
          texts.stealTheLetter2(p)
        else texts.stealTheLetter(p)
        break;
      };
      case triggerpoints.cutscene && triggerpoints.cutsceneTrigger === 4: {
        const e = entitys.filter(x => x.x <= 700)
        if (e.length !== 1) {
          entitys = entitys.filter(x => x.components.hq)
          const playerhq = entitys.filter(x => x.components.hq && x.components.player)[0]
          playerhq!.components.assets!.animaitionId = 1
          triggerpoints.cutsceneTrigger += 1
        }
        break;
      }
      case triggerpoints.cutscene && triggerpoints.cutsceneTrigger === 5: {
        texts.RealStart(p)
        triggerpoints.enableInput = true
        break
      }
      case triggerpoints.cutscene && triggerpoints.cutsceneTrigger === 6: {
        triggerpoints.cutscene = false
        globalPlayer.maxMana = 1_000
        globalPlayer.manaRegen = 230
        break
      }

      case triggerpoints.cutscene && triggerpoints.cutsceneTrigger === 7: {
        globalPlayer.mana = 10
        globalPlayer.wave = endlessMode ? finalWaveIndex : Math.min(globalPlayer.wave + 1, finalWaveIndex)
        entitys = []
        const playerTower = MobCreator.createTroup(Towers.Player_Tower, settings.playerHqPositionX, settings.playerHqPositionY)
        playerTower.components.assets!.animaitionId += 1
        if (endlessMode) playerTower.components.cutsceneTrigger = { scene: 9 }
        else if (globalPlayer.wave === finalWaveIndex) playerTower.components.cutsceneTrigger = { scene: 100 }
        const enemyTower = MobCreator.createTroup(Towers.Enemy_Tower, ((200 * globalPlayer.wave) + settings.enemyhqPositionX), settings.enemyhqPositionY)
        enemyTower.components.cutsceneTrigger = { scene: 7 }
        entitys.push(playerTower, enemyTower)
        if (endlessMode) cam.setAbsolute(640, 0)
        else cam.moveTo(enemyTower.x - 500, 0, 2)
        triggerpoints.cutsceneTrigger += 1
        break
      }
      case triggerpoints.cutscene && triggerpoints.cutsceneTrigger === 8: {
        const enemyTower = entitys.find(x => x.components.hq && x.components.enemy)
        if (enemyTower && cam.camFinishedMoving()) {
          const opener = wave[globalPlayer.wave]?.at(-1)
          if (opener !== undefined) {
            const mob = MobCreator.createTroup(opener, enemyTower.x, 290)
            const height = assetManager.getImageHeight(mob.components.assets!.assets[0])
            mob.y -= height
            entitys.push(mob)
            if (globalPlayer.wave < 5) triggerpoints.cutsceneTrigger = 11
          }
        }
        break
      }

      case triggerpoints.cutscene && triggerpoints.cutsceneTrigger === 9: {
        entitys = entitys.filter(x => x.components.hq)
        cam.moveTo(640, undefined, 8)
        texts.areYouASoloPlanEmployee(p)
        if (cam.camFinishedMoving()) {
          if (triggerpoints.cutsceneTimer === 0) triggerpoints.cutsceneTimer = timestep
          if (triggerpoints.cutsceneTimer + 2_000 < timestep) {
            texts.tryAgain(p)
            triggerpoints.enableInput = true
          }
        }
        break
      }
      case triggerpoints.cutscene && triggerpoints.cutsceneTrigger === 10: {
        if (endlessMode) {
          triggerpoints.cutsceneTimer = 0
          triggerpoints.cutsceneTrigger = 7
          break
        }
        const playerTower = MobCreator.createTroup(Towers.Player_Tower, settings.playerHqPositionX, settings.playerHqPositionY)
        playerTower.components.assets!.animaitionId = 1
        const enemyTower = MobCreator.createTroup(Towers.Enemy_Tower, settings.enemyhqPositionX, settings.enemyhqPositionY)
        entitys.push(playerTower, enemyTower)
        globalPlayer.manaRegen = Math.min(globalPlayer.manaRegen - 10, 180)
        globalPlayer.mana = 10
        globalPlayer.wave--
        triggerpoints.cutsceneTimer = 0
        triggerpoints.cutsceneTrigger = 7
        break
      }

      case triggerpoints.cutscene && triggerpoints.cutsceneTrigger === 100: {
        triggerpoints.enableInput = false
        entitys = [
          MobCreator.createTroup(Towers.Player_Tower, 30, 300 - 128),
          MobCreator.createTroup(PlayerUnitNames.Drone, 100, 300 - 32),
          MobCreator.createTroup(PlayerUnitNames.Car, 200, 300 - 32),
          MobCreator.createTroup(PlayerUnitNames.Rover, 300, 300 - 32),
          MobCreator.createTroup(PlayerUnitNames.Rocket, 400, 300 - 32),

          MobCreator.createTroup(Towers.Enemy_Tower, 500, 300 - 128),
          MobCreator.createTroup(EnemyUnitNames.Mailman, 600, 300 - 32),
          MobCreator.createTroup(EnemyUnitNames.Car, 700, 300 - 32),
          MobCreator.createTroup(EnemyUnitNames.Truck, 800, 300 - 32),
          MobCreator.createTroup(EnemyUnitNames.Train, 900, 300 - 32),
          MobCreator.createTroup(EnemyUnitNames.Ship, 1_100, 300 - 64),
        ]
        entitys.forEach(x => x.components.stop = {})
        ui.addMessageToQueue("Thanks for playing!", 10_000)
        ui.addMessageToQueue("Try the Endless Mode!", 4_000)
        ui.addMessageToQueue("This project is open source!", 4_000)
        ui.addMessageToQueue("Feel free to fork it, modify it...", 4_000)
        ui.addMessageToQueue("...and make it your own!", 4_000)
        ui.addMessageToQueue("Sharing is caring :D", 10_000)
        ui.addMessageToQueue("press <Q> to get to the Endless Mode!", 15_000)
        cam.x = 640 * 2
        cam.moveTo(0, 0, 1)

        triggerpoints.cutsceneTrigger += 1
        break
      }
      case triggerpoints.cutscene && triggerpoints.cutsceneTrigger === 101: {
        ui.draw(timestep)
        if (cam.camFinishedMoving()) triggerpoints.enableInput = true
        break
      }
      case triggerpoints.cutscene && triggerpoints.cutsceneTrigger === 102: {
        const url = new URL(window.location.href)
        url.searchParams.delete("end")
        url.searchParams.set("endless", "")
        window.location.href = url.href
        break
      }


      case triggerpoints.cutscene && triggerpoints.cutsceneTrigger === 11: {
        triggerpoints.cutscene = false
        triggerpoints.cutsceneTimer = 0
        if (globalPlayer.wave === 1) ui.addMessageToQueue("Soloplan Express – Same Minute Delivery unlocked.", 5_000)
        if (globalPlayer.wave === 2) ui.addMessageToQueue("Soloplan Heavy Freight – Express Delivery was not enough.", 5_000)
        if (globalPlayer.wave === 3) ui.addMessageToQueue("Soloplan Rail Freight – We are running out of roads.", 5_000)
        if (globalPlayer.wave === 4) ui.addMessageToQueue("Soloplan – All available transport options have been exhausted.", 5_000)
        break
      }

      case triggerpoints.ui:
      default:
        texts.drawUi(p, globalPlayer, endlessMode ? finalWaveIndex + 1 : undefined)
        ui.drawSpawnTiles()
        ui.draw(timestep)
    }

  };
  p.keyPressed = ((event: KeyboardEvent) => {
    void startMusic()
    switch (event.code) {
      case "Space": {
        if (triggerpoints.enableInput) {
          triggerpoints.cutsceneTrigger += 1
          triggerpoints.enableInput = false
          return
        }
        break
      }
      case "KeyH": {
        console.log({ entitys })
        console.log({ assetManager })
        console.log({ globalPlayer })
        console.log({ cam })
        console.log({ triggerpoints })
        console.log({ ui })
        break
      }
      case "KeyJ": {
        if (triggerpoints.debug) ui.addMessageToQueue("Test")
        break
      }
      case "KeyI": {
        const f = entitys.filter(x => {
          if (x.components.hq) return false
          return false
        })
        if (f.length) return

        if (triggerpoints.debug) {
          const playerTower = entitys.find(x => x.components.hq && x.components.player)!
          const newPlayer = MobCreator.createTroup(PlayerUnitNames.Drone, playerTower.x, 258)
          const enemyTower = entitys.find(x => x.components.hq && x.components.enemy)!
          const newEnemy = MobCreator.createTroup(EnemyUnitNames.Mailman, enemyTower.x, 258)
          entitys.push(newPlayer, newEnemy)
        }
        break
      }

      case "ArrowUp":
      case "ArrowDown": {
        event.preventDefault()
        const change = event.code === "ArrowUp" ? 5 : -5
        musicVolume = Math.max(0, Math.min(100, musicVolume + change))
        if (musicGain) musicGain.gain.value = musicVolume / 100
        break
      }
      case "ArrowRight": if (!triggerpoints.cutscene) cam.setRelative(50, 0); break
      case "ArrowLeft": if (!triggerpoints.cutscene) cam.setRelative(- 50, 0); break

      case "Digit1":
      case "KeyQ": {
        if (triggerpoints.enableInput) {
          triggerpoints.cutsceneTrigger += 1
          triggerpoints.enableInput = false
        }
        if (!triggerpoints.cutscene && globalPlayer.mana >= unitCost[0]!.cost) {
          globalPlayer.mana -= unitCost[0]!.cost
          entitys.push(MobCreator.createTroup(unitCost[0]!.unit, 680, 258))
        }
        break
      }
      case "Digit2":
      case "KeyW": {
        if (!triggerpoints.cutscene && globalPlayer.mana >= unitCost[1]!.cost) {
          globalPlayer.mana -= unitCost[1]!.cost
          entitys.push(MobCreator.createTroup(unitCost[1]!.unit, 680, 258))
        }
        break
      }
      case "Digit3":
      case "KeyE": {
        if (!triggerpoints.cutscene && globalPlayer.mana >= unitCost[2]!.cost) {
          globalPlayer.mana -= unitCost[2]!.cost
          entitys.push(MobCreator.createTroup(unitCost[2]!.unit, 680, 258))
        }
        break
      }
      case "Digit4":
      case "KeyR": {
        if (!triggerpoints.cutscene && globalPlayer.mana >= unitCost[3]!.cost) {
          globalPlayer.mana -= unitCost[3]!.cost
          entitys.push(MobCreator.createTroup(unitCost[3]!.unit, 680, 258))
        }
        break
      }

      default:
        console.log(event.code)
    }
  })
  //@ts-ignore
  p.mouseWheel = (event: MouseEvent) => {
    if (triggerpoints.debug) {
      //@ts-ignore
      if (event.delta > 0) {
        cam.moveTo(cam.x + 50, 0, 2)
      } else {
        cam.moveTo(cam.x - 50, 0, 2)
      }
    }
  }
  p.mouseDragged = (e: MouseEvent) => {
    if (!triggerpoints.cutscene) {
      cam.setRelative(-e.movementX, 0)
      cam.targetX = cam.x
    }
  }
  p.mouseClicked = (e: MouseEvent) => {
    void startMusic()
    tryMobileFullscreen()
    if (triggerpoints.enableInput) {
      triggerpoints.cutsceneTrigger += 1
      triggerpoints.enableInput = false
      return
    }


    const click = ui.checkClick(e.x, e.y)
    if (click !== -1) {
      if (!triggerpoints.cutscene && globalPlayer.mana >= unitCost[click]!.cost) {
        globalPlayer.mana -= unitCost[click]!.cost
        entitys.push(MobCreator.createTroup(unitCost[click]!.unit, 680, 258))
      }
    }
  }

});
