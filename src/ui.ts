import p5 from "p5"

export class UI {
  lastMessage: number = 0;
  messageQueue: { message: string, duration: number }[] = [];

  constructor(private readonly p: p5) { }

  addMessageToQueue(message: string, duration = 5000) { this.messageQueue.push({ message, duration }) }
  clearMessageQueue(): void { this.messageQueue = [] }
  message() { }
  draw() {
    if (this.messageQueue.length !== 0) {
      this.p.text(this.messageQueue[0]!, 50, 50)
    }
  }
}


export class Texts {

  drawUi(p: p5, { health = 100, mana = 0 }) {
    p.push()
    p.stroke("#2e2e2e")
    p.textFont("Press Start 2P", 24)
    // p.textAlign("center", "center")
    p.text(`Health:\t${health}`, 100, 50)
    p.text(`Mana:\t\t${mana}`, 100, 90)
    // p.rect(50, 50, 50, 50)
    p.pop()
  }
  startUI(p: p5) {
    p.push()
    p.stroke("#2e2e2e")
    p.textFont("Press Start 2P", 24)
    p.textAlign("center", "center")
    p.text("Hello Jam!", p.width / 2, p.height / 3)
    p.text("Press <Space> to start the game", p.width / 2, p.height / 3 + 50)
    p.text("Have Fun Playing!", p.width / 2, p.height / 3 + 100)
    p.text("© MIT", p.width / 2, p.height - 50)
    p.pop()
  }
  HelloScreen(p: p5) {
    p.push()
    p.text("Hello Jam!", p.width / 2, p.height / 3)
    p.pop()
  }

  sequence1UI(p: p5) {
    p.push()
    p.textFont("Press Start 2P", 24)
    p.textAlign("center", "center")
    p.text("Press <q> to Spawn your first Troup!", p.width / 2, p.height / 3)
    p.pop()
  }

  // const triggerpoints = { startGame: false, sequence1: false, roundStarted: false, follow_troup: false, returnToSender: false }
  startGameStory(p: p5) {
    p.push()
    p.textFont("Press Start 2P", 24)
    p.textAlign("center", "center")
    p.text("Once upon a Time...", p.width / 2, p.height / 3)
    p.text("there was a castle...", p.width / 2, p.height / 3 + 50)
    p.text("and a small company with big ambitions...", p.width / 2, p.height / 3 + 100)
    p.pop()
  }

  stealTheLetter(p: p5) {
    p.push()
    p.textFont("Press Start 2P", 24)
    p.textAlign("center", "center")
    p.text("They had a dream to reach the Stars...", p.width / 2, p.height / 3)
    p.text("and they needed the Letter S...", p.width / 2, p.height / 3 + 50)
    p.pop()
  }

  stealTheLetter2(p: p5) {
    p.push()
    p.textFont("Press Start 2P", 24)
    p.textAlign("center", "center")
    p.text("And they found an target!", p.width / 2, p.height / 3)
    p.pop()
  }


}
