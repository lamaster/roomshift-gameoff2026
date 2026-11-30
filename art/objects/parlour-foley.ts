import type {Sound} from '../../src/feedback';
import {rowSounds} from './harlequin-orchestra';
import type {Pose} from '../../src/objects/types';
import {crownsIndex,offBoard,pieceCount,takenIndex} from './parlour-rules';

export function playDraught(sound:Sound,pose:Pose,id:string,duration:number){
  if(id==='deal'||id==='rewind'){
    sound.puff(.19,.084,780);
    for(const beat of [.07,.17,.29,.44,.61,.80])sound.note(525,beat*duration,.058,.069,'triangle',310,.22);
    sound.note(111,duration*.92,.15,.16,'triangle',81);
    return;
  }
  const rival=id.startsWith('rival'),piece=Number(id.slice(rival?5:3));
  if(!Number.isInteger(piece)||piece<0||piece>=pieceCount)return;
  const before=pose.act?.before,square=pose.value('man'+piece);
  const pan=((square%8)/7-.5)*.72,land=duration*(rival?.73:.58);
  if(rival){
    for(const beat of [.08,.17,.25])sound.note(583,duration*beat,.044,.036,'triangle',352,.2);
  }
  sound.note(rival?242:346,land,.078,.125,'triangle',145,pan);
  sound.note(109+(square>>3)*2,land+.012,.09,.093,'sine',78,pan);
  if(!before)return;
  const crown=(pose.value('crowns')&~before[crownsIndex]&(1<<piece))!==0;
  let captured=pose.value('taken')!==before[takenIndex];
  for(let i=0;i<pieceCount&&!captured;i++)captured=before[i]!==offBoard&&pose.value('man'+i)===offBoard;
  if(captured){
    sound.note(382,land+.07,.066,.116,'triangle',196,-pan);
    sound.note(192,land+.123,.075,.079,'triangle',103,-pan);
  }
  if(crown){
    sound.note(783.99,land+.15,.31,.079,'sine',781,pan);
    sound.note(1174.66,land+.22,.43,.046,'sine',1170,pan);
  }
}

const combNotes=[220,261.6,329.6,392,415.3,329.6,311.1,220];
export function playLostMeasure(sound:Sound,previous:number,time:number,reduced:boolean){
  if(!sound.enabled)return;
  rowSounds(previous,time,rank=>{
    const pitch=combNotes[rank],pan=(rank%2?1:-1)*.43;
    sound.note(pitch,0,.23,.050,'triangle',pitch*.998,pan);
    sound.note(pitch*2.71,.007,.096,.023,'sine',pitch*2.68,pan);
    sound.note(112,0,.055,.076,'triangle',68,pan*.55);
  },reduced);
  if(previous<1.14&&time>=1.14){
    sound.note(349,0,.23,.062,'triangle',277,-.54);
    sound.note(701,.046,.25,.025,'sine',556,-.51);
  }
  if(previous<1.71&&time>=1.71){
    sound.note(277,0,.24,.069,'triangle',343,.52);
    sound.note(418,.045,.29,.035,'sine',516,.46);
  }
  if(previous<2.38&&time>=2.38){
    sound.note(185,0,.52,.11,'sine',173);
    sound.note(390,.06,.56,.045,'sine',346);
  }
  if(previous<2.92&&time>=2.92){
    sound.puff(.32,reduced?.056:.125,810);
    sound.note(112,.035,.37,reduced?.092:.15,'triangle',52);
    sound.note(1050,.15,.39,.020,'sine',1039,.14);
  }
  if(previous<3.51&&time>=3.51){
    sound.note(173,0,.66,.067,'sine',172);
    sound.note(348,.012,.69,.028,'sine',345,-.08);
  }
}
