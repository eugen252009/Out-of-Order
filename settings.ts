import { EnemyUnitNames, PlayerUnitNames } from "./src/mobs.ts"


export const settings = {
  hqHealth: 200,
  playerHqPositionX: 680,
  playerHqPositionY: 180,
  enemyhqPositionX: 1_200,
  enemyhqPositionY: 180,
} as const


export const wave = [
  [EnemyUnitNames.Mailman,],
  [EnemyUnitNames.Mailman, EnemyUnitNames.Car,],
  [EnemyUnitNames.Mailman, EnemyUnitNames.Car, EnemyUnitNames.Truck,],
  [EnemyUnitNames.Mailman, EnemyUnitNames.Car, EnemyUnitNames.Truck, EnemyUnitNames.Train],
  [EnemyUnitNames.Mailman, EnemyUnitNames.Car, EnemyUnitNames.Truck, EnemyUnitNames.Train, EnemyUnitNames.Ship]
] as const
export const unitCost = [
  { unit: PlayerUnitNames.Drone, cost: 7 },
  { unit: PlayerUnitNames.Car, cost: 10 },
  { unit: PlayerUnitNames.Rover, cost: 20 },
  { unit: PlayerUnitNames.Rocket, cost: 30 }
] as const
