import p5 from "p5"
import { PlayerUnitNames } from "./mobs";
import { Assets } from "./assetId";

export class UI {
  lastMessage: number = 0;
  messageQueue: { message: string, duration: number }[] = [];

  constructor(private readonly p: p5) { }

  addMessageToQueue(message: string, duration = 5_000) { this.messageQueue.push({ message, duration }) }
  clearMessageQueue(): void { this.messageQueue = [] }
  message() { }
  draw() {
    if (this.messageQueue.length !== 0) {
      this.p.text(this.messageQueue[0]!, 50, 50)
    }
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

  drawSpawnTiles(p: p5): void {
    // const units = Object.keys(PlayerUnitNames)
    const keys = ["Q", "W", "E", "R"]
    p.push()
    p.textFont("Press Start 2P", 20)
    for (let i = 0; i < 4; i++) {
      p.rect(((p.width / 2) - (i - 1) * 60), p.height - 60, 50)
      p.text(keys[i]!, (p.width / 2) - (i - 1) * 60 + 5, p.height - 20)
    }
    p.pop()
  }
  drawUi(p: p5, { health = 100, mana = 0 }) {
    p.push()
    p.stroke("#2e2e2e")
    p.textFont("Press Start 2P", 16)
    // p.textAlign("center", "center")
    p.text(`Health: ${health}`, 100, 50)
    p.text(`Mana:   ${mana}`, 100, 90)
    p.pop()
  }
  startUI(p: p5) {
    this._message(p, [
      "Hello Jam!",
      "",
      "Press <Space> to start the game",
      "Have fun playing!",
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

}

//Soloplan Express – Same Minute Delivery unlocked.
//Soloplan Heavy Freight – Express Delivery was not enough.
//Soloplan Rail Freight – We are running out of roads.
//Soloplan – All available transport options have been exhausted.
