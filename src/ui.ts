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

export function drawUi(p: p5, { health = 100, mana = 0 }) {
  p.text(`Health:\t\t${health}`, 50, 50)
  p.text(`Mana:\t\t${mana}`, 50, 70)
  // p.rect(50, 50, 50, 50)
}
export function startUI(p: p5) {
  p.push()
  p.stroke("#2e2e2e")
  p.textFont("Press Start 2P", 24)
  p.textAlign("center", "center")
  p.text("Hello Jam", p.width / 2, p.height / 3)
  p.text("Scroll with your Mouse Wheel or press <-/-> to scroll the scene", p.width / 2, p.height / 3 + 50)
  p.text("Thanks for Playing!", p.width / 2, p.height / 3 + 100)
  p.pop()
}
