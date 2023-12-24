import {enumEntries} from '../util/util.js';

export enum PhysicsLayer {
  PASSIVE,                   // intersects with everything
  FRIENDLY_PROJECTILE,       // intersects with hostile units and passives
  FRIENDLY_STILL_PROJECTILE, // intersects with hostile units and passives
  FRIENDLY_UNIT,             // intersects with hostile units, hostile projectiles, and passives
  HOSTILE_PROJECTILE,        // intersects with friendly units and passives
  HOSTILE_STILL_PROJECTILE,  // intersects with friendly units and passives
  HOSTILE_UNIT,              // intersects with friendly units, hostile units, friendly projectiles, and passives
  NEUTRAL_PROJECTILE,
  PARTICLE,
}

export const AllPhysicsLayers = enumEntries(PhysicsLayer).map(v => v[1]);

export enum IntersectionInteraction {
  STOP,
  SLIDE,
  NOTIFY_ONLY,
}

export const layerInteractions: Record<PhysicsLayer, Record<IntersectionInteraction, PhysicsLayer[]>> = {
  [PhysicsLayer.PASSIVE]: {
    [IntersectionInteraction.STOP]: [],
    [IntersectionInteraction.SLIDE]: [],
    [IntersectionInteraction.NOTIFY_ONLY]: [],
  },
  [PhysicsLayer.FRIENDLY_PROJECTILE]: {
    [IntersectionInteraction.STOP]: [PhysicsLayer.PASSIVE, PhysicsLayer.HOSTILE_UNIT],
    [IntersectionInteraction.SLIDE]: [],
    [IntersectionInteraction.NOTIFY_ONLY]: [],
  },
  [PhysicsLayer.FRIENDLY_STILL_PROJECTILE]: {
    [IntersectionInteraction.STOP]: [],
    [IntersectionInteraction.SLIDE]: [],
    [IntersectionInteraction.NOTIFY_ONLY]: [PhysicsLayer.FRIENDLY_UNIT, PhysicsLayer.HOSTILE_UNIT],
  },
  [PhysicsLayer.FRIENDLY_UNIT]: {
    [IntersectionInteraction.STOP]: [],
    [IntersectionInteraction.SLIDE]: [PhysicsLayer.PASSIVE],
    [IntersectionInteraction.NOTIFY_ONLY]: [PhysicsLayer.HOSTILE_PROJECTILE, PhysicsLayer.HOSTILE_UNIT],
  },
  [PhysicsLayer.HOSTILE_PROJECTILE]: {
    [IntersectionInteraction.STOP]: [PhysicsLayer.PASSIVE, PhysicsLayer.FRIENDLY_UNIT],
    [IntersectionInteraction.SLIDE]: [],
    [IntersectionInteraction.NOTIFY_ONLY]: [],
  },
  [PhysicsLayer.HOSTILE_STILL_PROJECTILE]: {
    [IntersectionInteraction.STOP]: [],
    [IntersectionInteraction.SLIDE]: [],
    [IntersectionInteraction.NOTIFY_ONLY]: [PhysicsLayer.FRIENDLY_UNIT],
  },
  [PhysicsLayer.HOSTILE_UNIT]: {
    [IntersectionInteraction.STOP]: [],
    [IntersectionInteraction.SLIDE]: [PhysicsLayer.PASSIVE],
    [IntersectionInteraction.NOTIFY_ONLY]: [PhysicsLayer.FRIENDLY_PROJECTILE, PhysicsLayer.FRIENDLY_UNIT],
  },
  [PhysicsLayer.NEUTRAL_PROJECTILE]: {
    [IntersectionInteraction.STOP]: [PhysicsLayer.PASSIVE],
    [IntersectionInteraction.SLIDE]: [],
    [IntersectionInteraction.NOTIFY_ONLY]: [],
  },
  [PhysicsLayer.PARTICLE]: {
    [IntersectionInteraction.STOP]: [],
    [IntersectionInteraction.SLIDE]: [],
    [IntersectionInteraction.NOTIFY_ONLY]: [],
  },
};
