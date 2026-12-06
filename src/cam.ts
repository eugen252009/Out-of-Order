// SPDX-FileCopyrightText: 2026 Eugen Lupricht <eugen@lupricht.net>
// SPDX-License-Identifier: MIT
// GitHub: https://github.com/eugen252009 | Created: 2026-12-05


export class RenderUtils {
  gameX: number;
  gameY: number;
  screenX: number;
  screenY: number;
  camX: number = 0
  camY: number = 0

  constructor(gameX: number, gameY: number, screenX: number, screenY: number) {
    this.gameX = gameX;
    this.gameY = gameY;
    this.screenX = screenX;
    this.screenY = screenY;
  }

  getCamPosition(): { x: number, y: number } {
    return { x: this.camX, y: this.camY }
  }
}

