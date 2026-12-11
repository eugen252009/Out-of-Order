import p5 from "p5"

export class UI {
  lastMessage: number = 0;
  startMessageTime: number = 0;
  messageQueue: { message: string, duration: number }[] = [];
  tiles: Array<{ x: number, y: number, w: number, h: number }> = []
  space: number = 10
  width = 50
  height = 50
  assets: Array<p5.Image>

  constructor(private readonly p: p5, assets: Array<p5.Image>) {
    this.assets = assets
    this.reCalcTiles()
  }
  reCalcTiles(): void {
    this.tiles = []
    const center = this.p.width / 2
    const keys = ["Q", "W", "E", "R"]
    const centerRect = (60 * keys.length) / 2
    for (let i = 0; i < 4; i++) {
      const x = center - centerRect + (60 * i)
      this.tiles.push({ x, y: this.p.height - 80, w: this.width, h: this.height })
    }
  }
  addMessageToQueue(message: string, duration = 5_000) { this.messageQueue.push({ message, duration }) }
  clearMessageQueue(): void { this.messageQueue = [] }
  message() { }
  draw(timestep: number) {
    const message = this.messageQueue[0]
    if (!message) {
      this.startMessageTime = 0
      return
    }

    if (this.startMessageTime === 0) this.startMessageTime = timestep
    if (timestep - this.startMessageTime >= message.duration) {
      this.messageQueue.shift()
      this.startMessageTime = 0
      return
    }

    this.p.push()
    this.p.stroke("#2e2e2e")
    this.p.textFont("Press Start 2P", 22)
    this.p.textAlign("center", "center")
    this.p.text(message.message, this.p.width / 2, this.p.height / 3)
    this.p.pop()
  }

  drawSpawnTiles(): void {
    this.p.push()
    this.p.textFont("Press Start 2P", 12)
    const keys = ["Q 07", "W 10", "E 15", "R 30"]
    for (let i = 0; i < 4; i++) {
      const tile = this.tiles[i]!
      this.p.rect(tile.x, tile.y, tile.w)
      this.p.text(keys[i]!, tile.x + 15, tile.y - 10)
      this.p.image(this.assets[i]!, tile.x + 1, tile.y + 1, 48, 48)
    }
    this.p.pop()
  }

  checkClick(x: number, y: number): number {
    for (let i = 0; i < this.tiles.length; i++) {
      const tile = this.tiles[i]!
      if (
        x >= tile.x &&
        x < tile.x + tile.w &&
        y >= tile.y &&
        y < tile.y + tile.h
      ) {
        return i
      }
    }

    return -1
  }
}




export class Texts {
  _message(p: p5, str: string[]): void {
    p.push()
    p.stroke("#2e2e2e")
    p.textFont("Press Start 2P", 22)
    p.textAlign("center", "center")

    for (let i = 0; i < str.length; i++) {
      p.text(str[i]!, p.width / 2, p.height / 3 + (50 * i))
    }
    p.pop()
  }
  drawUi(p: p5, { health = 100, mana = 0 }, waveNumber?: number) {
    p.push()
    p.stroke("#2e2e2e")
    p.textFont("Press Start 2P", 16)
    // p.textAlign("center", "center")
    p.text(`Health: ${health}`, 100, 50)
    p.text(`Mana:   ${mana}`, 100, 90)
    if (waveNumber !== undefined) p.text(`Wave:   ${waveNumber}`, 100, 130)
    p.pop()
  }
  startUI(p: p5) {
    this._message(p, [
      "Hello Jam!",
      "",
      "Press <Space> to start the game",
      "Have fun playing!",
      "volume Control Arrow Up/Down",
    ])
  }

  sequence1UI(p: p5) {
    this._message(p, [
      "Press <Q> to Spawn your first Unit!"
    ])
  }

  startGameStory(p: p5) {
    this._message(p, [
      "Once upon a time...",
      "there was a castle...",
      "and a small company with big ambitions..."
    ])
  }

  stealTheLetter(p: p5) {
    this._message(p, [
      "They had a dream to reach the Stars...",
      "but they needed the letter S..."
    ])
  }

  stealTheLetter2(p: p5) {
    this._message(p, [
      "And soon enough, they found an target!"
    ])
  }

  RealStart(p: p5) {
    this._message(p, [
      "you got them angry!",
      "Defend yourself! <Q>"
    ])
  }

  cutscene2_prolog(p: p5) {
    this._message(p, [
      "Sie haben uns das S geklaut und verdrängen uns auch noch!",
      "wir müssen stärkere Geschütze auffahren!",
    ])
  }
  areYouASoloPlanEmployee(p: p5) {
    this._message(p, [
      "Are you, by any chance, a Soloplan employee?",
    ])
  }
  tryAgain(p: p5) {
    this._message(p, [
      "",
      "try again <Q>",
    ])
  }
  carUnlocked(p: p5) {
    this._message(p, [
      "Soloplan Express – Same Minute Delivery unlocked.",
    ])
  }
  truckUnlocked(p: p5) {
    this._message(p, [
      "Soloplan Heavy Freight – Express Delivery was not enough."
    ])
  }
  trainUnlocked(p: p5) {
    this._message(p, [
      "Soloplan Heavy Freight – Express Delivery was not enough."
    ])
  }
  shipUnlocked(p: p5) {
    this._message(p, [
      "Soloplan Rail Freight – We are running out of roads."
    ])
  }



}

