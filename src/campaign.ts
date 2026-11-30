import { vec } from './geometry';
import jam from './jam.json';
import { grids, type RoomGrid } from './grid';
import type { Turn } from './puzzle';

export type RoomKey =
  | 'study'
  | 'salon'
  | 'observatory'
  | 'garden'
  | 'printshop'
  | 'anatomy'
  | 'engine'
  | 'studio'
  | 'post'
  | 'theatre'
  | 'tower'
  | 'coachhouse'
  | 'joinery'
  | 'locksmith'
  | 'library'
  | 'gamesroom'
  | 'nursery';
interface Chapter {
  key: RoomKey;
  mechanism: string;
  name: { ru: string; en: string };
  grid: RoomGrid;
  entry: ReturnType<typeof vec>;
  aim: ReturnType<typeof vec>;
  fixtures: readonly [number, number, number][];
  turns: Turn[];
}

export const studyFixtures: [[number, number, number], [number, number, number], [number, number, number]] = [
  [0.14, -2.74, -2.87],
  [-1.47, -1.6, -1.43],
  [0, 2.22, 0.1]
];

export const rooms: Chapter[] = [
  {
    key: 'study',
    mechanism: 'portrait',
    name: { ru: 'Кабинет Веспера', en: 'Vesper’s Study' },
    grid: grids[3],
    entry: vec(-0.79, -0.84, 3.11),
    aim: vec(0.83, -0.75, -3.13),
    fixtures: studyFixtures,
    turns: [
      { a: 0, l: -1, s: 1 },
      { a: 1, l: 0, s: -1 }
    ]
  },
  {
    key: 'salon',
    mechanism: 'songbird',
    name: { ru: 'Музыкальный салон', en: 'Music Salon' },
    grid: grids[3],
    entry: vec(0.12, -0.7, 3.15),
    aim: vec(-0.42, -1.04, -2.73),
    fixtures: [
      [-1.9, -1.124, -2.78],
      [1.32, -1.124, -2.78],
      [0, 2.22, 0.1]
    ],
    turns: [
      { a: 1, l: -1, s: 1 },
      { a: 2, l: 0, s: -1 },
      { a: 0, l: 1, s: 1 },
      { a: 1, l: 0, s: -1 }
    ]
  },
  {
    key: 'observatory',
    mechanism: 'starchart',
    name: { ru: 'Кабинет астронома', en: 'Astronomer’s Study' },
    grid: grids[3],
    entry: vec(0.02, -0.88, 3.04),
    aim: vec(0.3, 0.81, -2.6),
    fixtures: [[-2.87, -1.46, -2.1]],
    turns: [
      { a: 2, l: 1, s: 1 },
      { a: 0, l: -1, s: -1 },
      { a: 1, l: 0, s: 1 },
      { a: 2, l: -1, s: -1 },
      { a: 0, l: 0, s: 1 },
      { a: 1, l: -1, s: -1 },
      { a: 2, l: 0, s: 1 }
    ]
  },
  {
    key: 'garden',
    mechanism: 'trellismaze',
    name: { ru: 'Зимний сад', en: 'Winter Garden' },
    grid: grids[4],
    entry: vec(0.5, 0.37, 2.6),
    aim: vec(0, -2.25, -0.75),
    fixtures: [
      [-1.61, -0.4, -2.92],
      [1.61, -0.4, -2.92],
      [0.2, 1.83, 0.56]
    ],
    turns: [
      { a: 1, l: -0.5, s: 1 },
      { a: 0, l: -1.5, s: -1 },
      { a: 2, l: 0.5, s: 1 },
      { a: 1, l: 1.5, s: 1 },
      { a: 0, l: 0.5, s: -1 },
      { a: 2, l: -0.5, s: -1 }
    ]
  },
  {
    key: 'printshop',
    mechanism: 'printersform',
    name: { ru: 'Типография', en: 'Print Room' },
    grid: grids[4],
    entry: vec(0.08, -0.75, 3.13),
    aim: vec(-0.18, -0.94, -2.52),
    fixtures: [
      [-2.72, -0.5, -2.95],
      [2.49, -0.93, -2.42],
      [-0.43, 2.18, 0.14]
    ],
    turns: [
      { a: 2, l: 1.5, s: 1 },
      { a: 0, l: -0.5, s: 1 },
      { a: 1, l: -1.5, s: -1 },
      { a: 2, l: 0.5, s: -1 },
      { a: 0, l: 1.5, s: 1 },
      { a: 1, l: 0.5, s: -1 },
      { a: 2, l: -1.5, s: 1 },
      { a: 0, l: 0.5, s: -1 }
    ]
  },
  {
    key: 'anatomy',
    mechanism: 'skeletonmount',
    name: { ru: 'Анатомический кабинет', en: 'Anatomy Study' },
    grid: grids[5],
    entry: vec(0.74, -0.35, 0.78),
    aim: vec(0.02, -1.27, -4.3),
    fixtures: [
      [-3.9, -0.8, -5.519],
      [3.9, -0.8, -5.519],
      [0.47, 0.1, 1.55]
    ],
    turns: [
      { a: 0, l: -2, s: 1 },
      { a: 2, l: 1, s: -1 },
      { a: 1, l: 0, s: 1 },
      { a: 0, l: 1, s: -1 },
      { a: 2, l: -2, s: 1 },
      { a: 1, l: -1, s: -1 },
      { a: 0, l: 0, s: 1 },
      { a: 2, l: 2, s: -1 }
    ]
  },
  {
    key: 'engine',
    mechanism: 'measuringtanks',
    name: { ru: 'Машинный зал', en: 'Engine Hall' },
    grid: grids[5],
    entry: vec(-0.28, -0.68, 3.15),
    aim: vec(-0.07, -0.68, -2.0),
    fixtures: [
      [-2.76, -2.98, -0.91],
      [2.82, 0.43, -3.18],
      [-0.42, 2.18, 0.12]
    ],
    turns: [
      { a: 1, l: 2, s: -1 },
      { a: 2, l: -1, s: 1 },
      { a: 0, l: 0, s: -1 },
      { a: 1, l: -2, s: 1 },
      { a: 2, l: 2, s: 1 },
      { a: 0, l: -1, s: -1 },
      { a: 1, l: 1, s: 1 },
      { a: 2, l: 0, s: -1 },
      { a: 0, l: 2, s: 1 },
      { a: 1, l: 0, s: 1 }
    ]
  },
  {
    key: 'studio',
    mechanism: 'platelock',
    name: { ru: 'Фотографическое ателье', en: 'Photographic Atelier' },
    grid: grids[3],
    entry: vec(-1.1, -0.7, 3.13),
    aim: vec(0.94, -1.05, -1.5),
    fixtures: [
      [-2.55, -1.04, -2.7],
      [2.59, -0.53, -1.84],
      [0, 2.78, 0.28]
    ],
    turns: [
      { a: 2, l: 0, s: -1 },
      { a: 0, l: -1, s: 1 },
      { a: 1, l: 1, s: -1 },
      { a: 0, l: 0, s: 1 },
      { a: 2, l: 1, s: -1 }
    ]
  },
  {
    key: 'post',
    mechanism: 'dispatch',
    name: { ru: 'Станция пневмопочты', en: 'Pneumatic Post' },
    grid: grids[4],
    entry: vec(0.32, -0.52, 3.19),
    aim: vec(0, -0.67, -3.1),
    fixtures: [
      [-2.75, -0.8, -3.35],
      [2.82, -0.45, -3.3],
      [0.05, 2.15, -1.2]
    ],
    turns: [
      { a: 1, l: 0.5, s: -1 },
      { a: 0, l: -1.5, s: 1 },
      { a: 2, l: 0.5, s: -1 },
      { a: 1, l: -1.5, s: 1 },
      { a: 0, l: -0.5, s: -1 }
    ]
  },
  {
    key: 'theatre',
    mechanism: 'lantern',
    name: { ru: 'Домашний театр', en: 'House Theatre' },
    grid: grids[4],
    entry: vec(-0.075, -1.73, 2.94),
    aim: vec(0.35, 0.12, -2.35),
    fixtures: [
      [-2.07, -3.35, -1.58],
      [2.8, -3.35, -1.58],
      [-1.37, -2.82, 3.88]
    ],
    turns: [
      { a: 2, l: 0.5, s: 1 },
      { a: 0, l: -1.5, s: 1 },
      { a: 1, l: -0.5, s: -1 },
      { a: 0, l: 0.5, s: -1 },
      { a: 2, l: -0.5, s: -1 },
      { a: 1, l: 1.5, s: 1 },
      { a: 2, l: -1.5, s: 1 },
      { a: 0, l: 1.5, s: -1 }
    ]
  },
  {
    key: 'tower',
    mechanism: 'geartrain',
    name: { ru: 'Часовая башня', en: 'Clock Tower' },
    grid: grids[5],
    entry: vec(1, -0.28, 3.12),
    aim: vec(-0.24, 0.32, -3.9),
    fixtures: [
      [-2.78, -3.55, -2.82],
      [3.12, -2.91, -4.15],
      [-0.18, 3.52, -5.23]
    ],
    turns: [
      { a: 0, l: 1, s: 1 },
      { a: 1, l: -2, s: -1 },
      { a: 2, l: 0, s: 1 },
      { a: 0, l: -1, s: 1 },
      { a: 2, l: 2, s: -1 },
      { a: 1, l: 1, s: 1 }
    ]
  },
  {
    key: 'coachhouse',
    mechanism: 'carriageyard',
    name: { ru: 'Каретный сарай', en: 'Coach House' },
    grid: grids[5],
    entry: vec(0.45, 2.35, 1.5),
    aim: vec(0.2, -1.5, -1.35),
    fixtures: [
      [-4.7, -2.3, -3.2],
      [4.65, -2.45, -3.4],
      [0, 3.05, -1.1]
    ],
    turns: [
      { a: 1, l: -1, s: 1 },
      { a: 0, l: 0, s: -1 },
      { a: 2, l: 2, s: 1 },
      { a: 1, l: -2, s: -1 },
      { a: 0, l: 1, s: 1 },
      { a: 2, l: 0, s: -1 },
      { a: 1, l: 1, s: 1 }
    ]
  },
  {
    key: 'joinery',
    mechanism: 'marquetrywall',
    name: { ru: 'Салон краснодеревщика', en: 'Cabinetmaker’s Parlour' },
    grid: grids[4],
    entry: vec(0.32, -0.25, 1.42),
    aim: vec(-2.36, -1.05, -3.98),
    fixtures: [
      [-2.37, -4.04, -4.05],
      [-4.31, -1.05, -2.35],
      [0.82, 1.68, 0.76]
    ],
    turns: [
      { a: 2, l: -0.5, s: 1 },
      { a: 1, l: 1.5, s: -1 },
      { a: 0, l: -1.5, s: 1 },
      { a: 2, l: 0.5, s: 1 },
      { a: 1, l: -0.5, s: -1 },
      { a: 0, l: 0.5, s: 1 }
    ]
  },
  {
    key: 'locksmith',
    mechanism: 'exhibitionsafe',
    name: { ru: 'Мастерская замочника', en: 'Locksmith’s Workshop' },
    grid: grids[3],
    entry: vec(-0.92, -0.68, 2.93),
    aim: vec(0, -1.58, -2.57),
    fixtures: [
      [-2.36, -0.3, -3.0],
      [2.35, -0.3, -3.0],
      [0.26, 2.72, 0.38]
    ],
    turns: [
      { a: 0, l: 1, s: -1 },
      { a: 1, l: 0, s: 1 },
      { a: 2, l: -1, s: 1 },
      { a: 0, l: 0, s: 1 },
      { a: 1, l: 1, s: -1 }
    ]
  },
  {
    key: 'library',
    mechanism: 'shelflift',
    name: { ru: 'Библиотека редких изданий', en: 'Rare Books Library' },
    grid: grids[4],
    entry: vec(0.95, -1.4, 2.2),
    aim: vec(-0.87, -0.55, -3.58),
    fixtures: [
      [-3.3, -1.78, -3.88],
      [1.42, -2.82, 3.18],
      [-0.94, 1.49, 0.87]
    ],
    turns: [
      { a: 1, l: -0.5, s: 1 },
      { a: 2, l: 1.5, s: -1 },
      { a: 0, l: -1.5, s: 1 },
      { a: 2, l: -0.5, s: 1 }
    ]
  },
  {
    key: 'gamesroom',
    mechanism: 'tableautomaton',
    name: { ru: 'Салон Арлекина', en: 'The Harlequin’s Parlour' },
    grid: grids[4],
    entry: vec(0.48, -1.35, 1.95),
    aim: vec(-0.83, -1.43, -1.49),
    fixtures: [
      [-4.2, -1.68, -2.75],
      [2.94, -1.68, -4.2],
      [0.68, 1.08, 0.76]
    ],
    turns: [
      { a: 0, l: 1.5, s: -1 },
      { a: 2, l: -0.5, s: 1 },
      { a: 1, l: 0.5, s: -1 },
      { a: 0, l: -0.5, s: 1 },
      { a: 2, l: 1.5, s: 1 },
      { a: 0, l: 0.5, s: -1 },
      { a: 1, l: -1.5, s: 1 },
      { a: 2, l: 0.5, s: -1 },
      { a: 0, l: -1.5, s: 1 }
    ]
  },
  {
    key: 'nursery',
    mechanism: 'dollhouse',
    name: { ru: 'Детская', en: 'The Nursery' },
    grid: grids[3],
    entry: vec(-0.58, -1.43, 2.63),
    aim: vec(0.1, -1.64, -2.44),
    fixtures: [
      [-2.63, -0.49, -3.18],
      [2.5, 1.16, -3.18],
      [0.49, 1.94, 0.51]
    ],
    turns: [
      { a: 2, l: -1, s: 1 },
      { a: 1, l: 0, s: -1 },
      { a: 0, l: 1, s: 1 }
    ]
  }
];

export const jamStages = jam.map((chapter) => rooms.findIndex((room) => room.key === chapter.room));
