import * as T from 'three';
import { buildBackwall } from '../art/backwall';
import { buildFurniture } from '../art/furniture';
import { furnishOrientation } from '../art/room-orientation';
import { buildWindows } from '../art/windows';
import { makeOcclusion } from '../art/occlusion';
import { makeBuilder, bake, type Builder } from './geometry';
import { materials } from './materials';
import { shell } from './shell';
import { outboundDoor } from './thresholds';
import { setFixtures } from './apertures';
import { RoomBindings } from './room-bindings';
import { shader } from './light';
import { attachHouseObjects } from './objects/estate';

import { rooms, type RoomKey } from './campaign';
import { postSurfaces, buildPost } from '../art/pneumatic-post';
import { towerSurfaces, buildTower } from '../art/clock-tower';
import { observatorySurfaces, buildObservatory } from '../art/observatory';
import { studioSurfaces, buildStudio } from '../art/photo-studio';
import { theatreSurfaces, buildTheatre } from '../art/home-theatre';
import { librarySurfaces, buildLibrary } from '../art/reading-library';
import { nurserySurfaces, buildNursery } from '../art/nursery';
import { parlourSurfaces, buildParlour } from '../art/gaming-parlour';

const interiors: Partial<Record<RoomKey, { finish?: (art: Builder) => void; furnish: (art: Builder) => void }>> = {
  nursery: { finish: nurserySurfaces, furnish: buildNursery },
  observatory: { finish: observatorySurfaces, furnish: buildObservatory },
  studio: { finish: studioSurfaces, furnish: buildStudio },
  theatre: { finish: theatreSurfaces, furnish: buildTheatre },
  library: { finish: librarySurfaces, furnish: buildLibrary },
  gamesroom: { finish: parlourSurfaces, furnish: buildParlour },
  study: {
    furnish(art) {
      buildBackwall(art);
      buildFurniture(art);
    }
  },
  post: { finish: postSurfaces, furnish: buildPost },
  tower: { finish: towerSurfaces, furnish: buildTower }
};

export function buildRoom(index: number) {
  const { key, grid, fixtures } = rooms[index];
  const interior = interiors[key];
  if (!interior) throw new Error('Unknown room interior: ' + key);
  const art = makeBuilder(grid, fixtures);
  const bindings = new RoomBindings(key);
  bindings.activate();
  materials(art);
  interior.finish?.(art);
  shell(art, key);
  interior.furnish(art);
  furnishOrientation(art, key);
  attachHouseObjects(art, key);
  buildWindows(art, key);
  setFixtures(art.lights);
  const world = bake(art, shader, grid);
  const atlasTexture = shader.uniforms.atlas.value;
  const occlusionTexture = makeOcclusion(world.root, grid.aoExtent);
  shader.uniforms.aoVolume.value = occlusionTexture;
  const selectable: T.Mesh[] = [];
  world.root.traverse((object) => {
    if (
      object instanceof T.Mesh &&
      (object.userData.role === 'body' ||
        object.userData.role === 'leaf' ||
        object.userData.role?.startsWith('kinetic-') ||
        object.userData.role?.startsWith('item/'))
    )
      selectable.push(object);
  });
  return {
    ...world,
    key,
    stage: index,
    exit: outboundDoor(key, grid),
    selectable,
    atlasTexture,
    occlusionTexture,
    activate: () => bindings.activate()
  };
}

export function releaseRoom(world: ReturnType<typeof buildRoom>) {
  world.root.removeFromParent();
  world.root.traverse((object) => {
    if (object instanceof T.Mesh) object.geometry.dispose();
  });
  world.atlasTexture.dispose();
  world.occlusionTexture.dispose();
}
