import type { HouseObject } from './types';
import jam from '../jam.json';
import { postDispatch } from '../../art/objects/post-dispatch';
import { clockTrain } from '../../art/objects/clock-train';
import { slidingPortrait } from '../../art/objects/sliding-portrait';
import { starChart } from '../../art/objects/star-chart';
import { lanternWorkshop } from '../../art/objects/theatre-lantern';
import { dollhouseWorkshop } from '../../art/objects/dollhouse';
import { shelfLift } from '../../art/objects/library-shelves';
import { parlourBoard } from '../../art/objects/parlour-board';

const objects: Record<string, HouseObject> = {
  portrait: slidingPortrait,
  dispatch: postDispatch,
  geartrain: clockTrain,
  starchart: starChart,
  lantern: lanternWorkshop,
  dollhouse: dollhouseWorkshop,
  shelflift: shelfLift,
  tableautomaton: parlourBoard
};
export const houseObjects = jam.map((chapter) => objects[chapter.object]);
