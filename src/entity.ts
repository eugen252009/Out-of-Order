import type p5 from "p5";
import { Assets } from "./assets";
export type EntityType = {
  x: number;
  y: number;
  asset: Assets[];
  components: unknown;
}
export type renderInfo = {
  x: number,
  y: number,
  asset: Assets
}
interface Tickable extends EntityType {
  tick(): void;
}

export class Entity implements Tickable {
  x: number;
  y: number;
  components: unknown;
  asset: Assets[]
  constructor(x: number, y: number, components: object, asset: Assets[]) {
    this.x = x
    this.y = y
    this.components = components
    this.asset = asset
  }

  tick(): void {

  }
}

export class EntityManager {
  private entitys: Array<Entity> = []
  constructor(private readonly p: p5) {
    this.entitys.push(new Entity(100, 100, {}, 0))
    this.entitys.push(new Entity(500, 100, {}, 1))
  }

  draw() {
    for (const entity of this.entitys) {
      entity.draw(this.p);
    }
  }

  tick() {

  }

  getEntity(n: number): Entity | undefined {
    return this.entitys[n]
  }

}
