import {vec} from './geometry';
import jam from './jam.json';
import {grids,type RoomGrid} from './grid';
import type {Turn} from './puzzle';

export type RoomKey='study'|'salon'|'observatory'|'garden'|'printshop'|'anatomy'|'engine'|'studio'|'post'|'theatre'|'tower'|'coachhouse'|'joinery'|'locksmith'|'library'|'gamesroom'|'nursery';
interface Chapter {
  key:RoomKey;
  mechanism:string;
  name:{ru:string;en:string};
  grid:RoomGrid;
  entry:ReturnType<typeof vec>;
  aim:ReturnType<typeof vec>;
  fixtures:readonly [number,number,number][];
  turns:Turn[];
}

export const studyFixtures:[[number,number,number],[number,number,number],[number,number,number]]=[[.14,-2.74,-2.87],[-1.47,-1.60,-1.43],[0,2.22,.10]];

export const rooms:Chapter[]=[
  {
    key:'study',mechanism:'portrait',name:{ru:'Кабинет Веспера',en:'Vesper’s Study'},grid:grids[3],
    entry:vec(-.79,-.84,3.11),aim:vec(.83,-.75,-3.13),fixtures:studyFixtures,
    turns:[{a:0,l:-1,s:1},{a:1,l:0,s:-1}]
  },
  {
    key:'salon',mechanism:'songbird',name:{ru:'Музыкальный салон',en:'Music Salon'},grid:grids[3],
    entry:vec(.12,-.70,3.15),aim:vec(-.42,-1.04,-2.73),fixtures:[[-1.900,-1.124,-2.78],[1.320,-1.124,-2.78],[0,2.22,.10]],
    turns:[{a:1,l:-1,s:1},{a:2,l:0,s:-1},{a:0,l:1,s:1},{a:1,l:0,s:-1}]
  },
  {
    key:'observatory',mechanism:'starchart',name:{ru:'Кабинет астронома',en:'Astronomer’s Study'},grid:grids[3],
    entry:vec(.02,-.88,3.04),aim:vec(.30,.81,-2.60),fixtures:[[-2.87,-1.46,-2.10]],
    turns:[{a:2,l:1,s:1},{a:0,l:-1,s:-1},{a:1,l:0,s:1},{a:2,l:-1,s:-1},{a:0,l:0,s:1},{a:1,l:-1,s:-1},{a:2,l:0,s:1}]
  },
  {
    key:'garden',mechanism:'trellismaze',name:{ru:'Зимний сад',en:'Winter Garden'},grid:grids[4],
    entry:vec(.50,.37,2.60),aim:vec(0,-2.25,-.75),fixtures:[[-1.61,-.40,-2.92],[1.61,-.40,-2.92],[.20,1.83,.56]],
    turns:[{a:1,l:-.5,s:1},{a:0,l:-1.5,s:-1},{a:2,l:.5,s:1},{a:1,l:1.5,s:1},{a:0,l:.5,s:-1},{a:2,l:-.5,s:-1}]
  },
  {
    key:'printshop',mechanism:'printersform',name:{ru:'Типография',en:'Print Room'},grid:grids[4],
    entry:vec(.08,-.75,3.13),aim:vec(-.18,-.94,-2.52),fixtures:[[-2.72,-.50,-2.95],[2.49,-.93,-2.42],[-.43,2.18,.14]],
    turns:[{a:2,l:1.5,s:1},{a:0,l:-.5,s:1},{a:1,l:-1.5,s:-1},{a:2,l:.5,s:-1},{a:0,l:1.5,s:1},{a:1,l:.5,s:-1},{a:2,l:-1.5,s:1},{a:0,l:.5,s:-1}]
  },
  {
    key:'anatomy',mechanism:'skeletonmount',name:{ru:'Анатомический кабинет',en:'Anatomy Study'},grid:grids[5],
    entry:vec(.74,-.35,.78),aim:vec(.02,-1.27,-4.30),fixtures:[[-3.90,-.80,-5.519],[3.90,-.80,-5.519],[.47,.10,1.55]],
    turns:[{a:0,l:-2,s:1},{a:2,l:1,s:-1},{a:1,l:0,s:1},{a:0,l:1,s:-1},{a:2,l:-2,s:1},{a:1,l:-1,s:-1},{a:0,l:0,s:1},{a:2,l:2,s:-1}]
  },
  {
    key:'engine',mechanism:'measuringtanks',name:{ru:'Машинный зал',en:'Engine Hall'},grid:grids[5],
    entry:vec(-.28,-.68,3.15),aim:vec(-.07,-.68,-2.0),fixtures:[[-2.76,-2.98,-.91],[2.82,.43,-3.18],[-.42,2.18,.12]],
    turns:[{a:1,l:2,s:-1},{a:2,l:-1,s:1},{a:0,l:0,s:-1},{a:1,l:-2,s:1},{a:2,l:2,s:1},{a:0,l:-1,s:-1},{a:1,l:1,s:1},{a:2,l:0,s:-1},{a:0,l:2,s:1},{a:1,l:0,s:1}]
  },
  {
    key:'studio',mechanism:'platelock',name:{ru:'Фотографическое ателье',en:'Photographic Atelier'},grid:grids[3],
    entry:vec(-1.1,-.70,3.13),aim:vec(.94,-1.05,-1.50),fixtures:[[-2.55,-1.04,-2.70],[2.59,-.53,-1.84],[0,2.78,.28]],
    turns:[{a:2,l:0,s:-1},{a:0,l:-1,s:1},{a:1,l:1,s:-1},{a:0,l:0,s:1},{a:2,l:1,s:-1}]
  },
  {
    key:'post',mechanism:'dispatch',name:{ru:'Станция пневмопочты',en:'Pneumatic Post'},grid:grids[4],
    entry:vec(.32,-.52,3.19),aim:vec(0,-.67,-3.1),fixtures:[[-2.75,-.8,-3.35],[2.82,-.45,-3.3],[.05,2.15,-1.2]],
    turns:[{a:1,l:0.5,s:-1},{a:0,l:-1.5,s:1},{a:2,l:0.5,s:-1},{a:1,l:-1.5,s:1},{a:0,l:-0.5,s:-1}]
  },
  {
    key:'theatre',mechanism:'lantern',name:{ru:'Домашний театр',en:'House Theatre'},grid:grids[4],
    entry:vec(-.075,-1.73,2.94),aim:vec(.35,.12,-2.35),fixtures:[[-2.07,-3.35,-1.58],[2.80,-3.35,-1.58],[-1.37,-2.82,3.88]],
    turns:[{a:2,l:.5,s:1},{a:0,l:-1.5,s:1},{a:1,l:-.5,s:-1},{a:0,l:.5,s:-1},{a:2,l:-.5,s:-1},{a:1,l:1.5,s:1},{a:2,l:-1.5,s:1},{a:0,l:1.5,s:-1}]
  },
  {
    key:'tower',mechanism:'geartrain',name:{ru:'Часовая башня',en:'Clock Tower'},grid:grids[5],
    entry:vec(1,-.28,3.12),aim:vec(-.24,.32,-3.9),fixtures:[[-2.78,-3.55,-2.82],[3.12,-2.91,-4.15],[-.18,3.52,-5.23]],
    turns:[{a:0,l:1,s:1},{a:1,l:-2,s:-1},{a:2,l:0,s:1},{a:0,l:-1,s:1},{a:2,l:2,s:-1},{a:1,l:1,s:1}]
  },
  {
    key:'coachhouse',mechanism:'carriageyard',name:{ru:'Каретный сарай',en:'Coach House'},grid:grids[5],
    entry:vec(.45,2.35,1.50),aim:vec(.20,-1.50,-1.35),fixtures:[[-4.70,-2.30,-3.2],[4.65,-2.45,-3.4],[0,3.05,-1.1]],
    turns:[{a:1,l:-1,s:1},{a:0,l:0,s:-1},{a:2,l:2,s:1},{a:1,l:-2,s:-1},{a:0,l:1,s:1},{a:2,l:0,s:-1},{a:1,l:1,s:1}]
  },
  {
    key:'joinery',mechanism:'marquetrywall',name:{ru:'Салон краснодеревщика',en:'Cabinetmaker’s Parlour'},grid:grids[4],
    entry:vec(.32,-.25,1.42),aim:vec(-2.36,-1.05,-3.98),fixtures:[[-2.37,-4.04,-4.05],[-4.31,-1.05,-2.35],[.82,1.68,.76]],
    turns:[{a:2,l:-.5,s:1},{a:1,l:1.5,s:-1},{a:0,l:-1.5,s:1},{a:2,l:.5,s:1},{a:1,l:-.5,s:-1},{a:0,l:.5,s:1}]
  },
  {
    key:'locksmith',mechanism:'exhibitionsafe',name:{ru:'Мастерская замочника',en:'Locksmith’s Workshop'},grid:grids[3],
    entry:vec(-.92,-.68,2.93),aim:vec(0,-1.58,-2.57),fixtures:[[-2.36,-.30,-3.00],[2.35,-.30,-3.00],[.26,2.72,.38]],
    turns:[{a:0,l:1,s:-1},{a:1,l:0,s:1},{a:2,l:-1,s:1},{a:0,l:0,s:1},{a:1,l:1,s:-1}]
  },
  {
    key:'library',mechanism:'shelflift',name:{ru:'Библиотека редких изданий',en:'Rare Books Library'},grid:grids[4],
    entry:vec(.95,-1.40,2.20),aim:vec(-.87,-.55,-3.58),fixtures:[[-3.30,-1.78,-3.88],[1.42,-2.82,3.18],[-.94,1.49,.87]],
    turns:[{a:1,l:-.5,s:1},{a:2,l:1.5,s:-1},{a:0,l:-1.5,s:1},{a:2,l:-.5,s:1}]
  },
  {
    key:'gamesroom',mechanism:'tableautomaton',name:{ru:'Салон Арлекина',en:'The Harlequin’s Parlour'},grid:grids[4],
    entry:vec(.48,-1.35,1.95),aim:vec(-.83,-1.43,-1.49),fixtures:[[-4.20,-1.68,-2.75],[2.94,-1.68,-4.20],[.68,1.08,.76]],
    turns:[{a:0,l:1.5,s:-1},{a:2,l:-.5,s:1},{a:1,l:.5,s:-1},{a:0,l:-.5,s:1},{a:2,l:1.5,s:1},{a:0,l:.5,s:-1},{a:1,l:-1.5,s:1},{a:2,l:.5,s:-1},{a:0,l:-1.5,s:1}]
  },
  {
    key:'nursery',mechanism:'dollhouse',name:{ru:'Детская',en:'The Nursery'},grid:grids[3],
    entry:vec(-.58,-1.43,2.63),aim:vec(.10,-1.64,-2.44),fixtures:[[-2.63,-.49,-3.18],[2.5,1.16,-3.18],[.49,1.94,.51]],
    turns:[{a:2,l:-1,s:1},{a:1,l:0,s:-1},{a:0,l:1,s:1}]
  }
];

export const jamStages=jam.map(chapter=>rooms.findIndex(room=>room.key===chapter.room));
