import type {RoomKey} from './campaign';
import type {Sound} from './feedback';

const organPhrase=[
  [0,146.83,.68], [.82,220,.35], [1.23,207.65,.53], [2.05,146.83,.72],
  [3.34,174.61,.48], [3.78,164.81,.44], [4.20,138.59,1.17], [5.71,146.83,1.28]
] as const;
const quarterChime=[[0,329.63,1.22],[.76,261.63,1.66]] as const;
const theatreBell=[[0,440,.62],[.64,415.30,.49],[1.37,329.63,1.05]] as const;

export class HouseMusic{
  private room:RoomKey|null=null;
  private age=0;
  private next=0;
  private cycle=0;
  enter(room:RoomKey|null){
    this.room=room;this.age=-1.24;this.next=0;this.cycle=0;
  }
  tick(dt:number,sound:Sound){
    const room=this.room;
    if(!room||!sound.enabled||sound.ctx?.state!=='running')return;
    const isOrgan=room==='gamesroom';
    const phrase=isOrgan?organPhrase:room==='tower'?quarterChime:room==='theatre'?theatreBell:null;
    if(!phrase)return;
    this.age+=dt;
    while(this.next<phrase.length&&this.age>=phrase[this.next][0]){
      const [,pitch,duration]=phrase[this.next++];
      if(isOrgan){
        sound.note(pitch,0,duration,.102,'triangle',pitch*.998,.34);
        sound.note(pitch*2.008,.024,duration*.87,.045,'sine',pitch*2.003,.38);
        if(this.next===1||this.next===5)sound.note(pitch*.5,.03,duration*1.65,.082,'sine',pitch*.498,.29);
      }else{
        sound.note(pitch,0,duration,room==='tower'?.14:.071,'sine',pitch,-.29);
        sound.note(pitch*2.71,.008,duration*.44,.028,'sine',pitch*2.70,-.31);
      }
    }
    if(isOrgan&&this.next===phrase.length&&this.age>37+(this.cycle%3)*6){
      this.next=0;this.age=0;this.cycle++;
    }
  }
}
