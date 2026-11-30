import * as T from 'three';
import {vec} from './geometry';
import {random} from './materials';
export type PostalSound='grip'|'ratchet'|'seat'|'seal'|'break'|'charge'|'launch'|'collar'|'arrival';
type PartialTone=readonly [number,number,number,number,number,OscillatorType?];
type AirStrike=readonly [number,number,number,number,number,number];
type PostalVoice={modes:readonly PartialTone[];air?:AirStrike};
const postalVoices:Record<PostalSound,PostalVoice>={
  grip:{modes:[[245,192,.061,.086,0,'triangle'],[1170,1104,.043,.043,.012]],air:[1200,780,.067,.085,0,1]},
  ratchet:{modes:[[847,488,.030,.092,0,'triangle'],[2112,1690,.034,.047,.014]],air:[2700,1830,.039,.15,0,1.2]},
  seat:{modes:[[156,98,.135,.20,0,'triangle'],[658,618,.107,.073,.008],[1290,1156,.064,.039,.022]],air:[2120,620,.11,.21,0,1.1]},
  seal:{modes:[[119,138,.21,.20,0],[398,355,.17,.12,.012],[802,753,.096,.048,.031]],air:[630,1510,.20,.19,.014,1.4]},
  break:{modes:[[176,97,.10,.16,0,'triangle'],[512,355,.085,.075,.016]],air:[2600,1240,.19,.26,.016,1.05]},
  charge:{modes:[[73,114,.36,.13,0],[249,396,.24,.037,.055]],air:[390,1410,.32,.19,0,1.8]},
  launch:{modes:[[112,47,.31,.36,0],[225,135,.17,.12,.013,'triangle'],[462,291,.16,.073,.026]],air:[2010,550,.47,.39,0,.85]},
  collar:{modes:[[385,281,.091,.11,0,'triangle'],[894,781,.073,.047,.020]],air:[1630,900,.075,.102,0,1.3]},
  arrival:{modes:[[106,49,.23,.28,0,'triangle'],[258,202,.15,.10,.015],[742,740,.83,.18,.065],[1852,1847,.46,.063,.065],[2745,2738,.24,.032,.066]],air:[1440,480,.23,.28,0,.86]}
};
type PostalRoll={source:AudioBufferSourceNode;band:BiquadFilterNode;level:GainNode;stereo:StereoPannerNode|null;lastUpdate:number};
export class Sound {
  ctx:AudioContext|null=null;master:GainNode|null=null; grind:GainNode|null=null; rasp:BiquadFilterNode|null=null;hum:GainNode|null=null; noise:AudioBuffer|null=null; enabled=true; lastDrive=-1; lastSoundUpdate=-1;
  private airNoise:AudioBuffer|null=null;
  private carriage:PostalRoll|null=null;
  private recentGrip=-1;
  private recentTooth=-1;
  private recentSeat=-1;
  private currentMetal=0;
  private dryAir(ctx:AudioContext){
    if(this.airNoise)return this.airNoise;
    const noise=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*.91),ctx.sampleRate);
    const samples=noise.getChannelData(0),rng=random(23789);
    let low=0;
    for(let i=0;i<samples.length;i++){
      const white=rng()*2-1;low=.76*low+.24*white;samples[i]=white*.58+low;
    }
    this.airNoise=noise;return noise;
  }
  postal(kind:PostalSound,pan:number,strength=1){
    const c=this.ctx,master=this.master;
    if(!c||!master||!this.enabled)return;
    const now=c.currentTime;
    if(kind==='ratchet'){if(now-this.recentTooth<.062)return;this.recentTooth=now;}
    else if(kind==='grip'){if(now-this.recentGrip<.065)return;this.recentGrip=now;}
    else if(kind==='seat'||kind==='break'||kind==='seal'){if(now-this.recentSeat<.057)return;this.recentSeat=now;}
    const voice=postalVoices[kind],output=c.createGain();
    const balance=c.createStereoPanner?.();
    const variance=.973+.052*((this.currentMetal++*17)%11)/10;
    output.gain.value=Math.max(0,Math.min(1.16,strength));
    if(balance){balance.pan.value=Math.max(-.92,Math.min(.92,pan));output.connect(balance).connect(master);}
    else output.connect(master);
    let voices=voice.modes.length+(voice.air?1:0);
    const done=()=>{if(!--voices){output.disconnect();balance?.disconnect();}};
    for(const [from,to,duration,volume,delay,wave] of voice.modes){
      const at=now+delay,o=c.createOscillator(),level=c.createGain();
      o.type=wave??'sine';o.frequency.setValueAtTime(from*variance,at);o.frequency.exponentialRampToValueAtTime(to*variance,at+duration);
      level.gain.setValueAtTime(.0001,at);level.gain.exponentialRampToValueAtTime(volume,at+.004);level.gain.exponentialRampToValueAtTime(.0001,at+duration);
      o.connect(level).connect(output);
      o.onended=()=>{o.disconnect();level.disconnect();done();};o.start(at);o.stop(at+duration+.009);
    }
    if(voice.air){
      const [from,to,duration,volume,delay,q]=voice.air;
      const at=now+delay,source=c.createBufferSource(),band=c.createBiquadFilter(),level=c.createGain();
      source.buffer=this.dryAir(c);band.type='bandpass';band.Q.value=q;
      band.frequency.setValueAtTime(from,at);band.frequency.exponentialRampToValueAtTime(to,at+duration);
      level.gain.setValueAtTime(.0001,at);level.gain.exponentialRampToValueAtTime(volume,at+.009);level.gain.exponentialRampToValueAtTime(.0001,at+duration);
      source.connect(band).connect(level).connect(output);
      source.onended=()=>{source.disconnect();band.disconnect();level.disconnect();done();};
      source.start(at,(.011*this.currentMetal)%.34);source.stop(at+duration+.01);
    }
  }
  postTravel(pan:number,speed:number,distance:number){
    const c=this.ctx,master=this.master;
    if(!c||!master||!this.enabled||speed<.006){this.stopPostTravel();return;}
    const now=c.currentTime;
    let roll=this.carriage;
    if(!roll){
      const source=c.createBufferSource(),band=c.createBiquadFilter(),level=c.createGain(),stereo=c.createStereoPanner?.()??null;
      source.buffer=this.dryAir(c);source.loop=true;band.type='bandpass';band.Q.value=1.4;
      level.gain.value=.0001;source.connect(band).connect(level);
      if(stereo)level.connect(stereo).connect(master);else level.connect(master);
      source.start();
      roll=this.carriage={source,band,level,stereo,lastUpdate:-1};
    }
    if(now-roll.lastUpdate<.035)return;
    roll.lastUpdate=now;
    const tread=.69+.31*Math.sin(distance*24),v=Math.min(1,speed*.24);
    roll.level.gain.setTargetAtTime(.061*v*tread,now,.034);
    roll.band.frequency.setTargetAtTime(370+v*730+85*Math.sin(distance*3.7),now,.045);
    roll.source.playbackRate.setTargetAtTime(.74+.42*v,now,.08);roll.stereo?.pan.setTargetAtTime(Math.max(-.9,Math.min(.9,pan)),now,.05);
  }
  stopPostTravel(){
    const roll=this.carriage,ctx=this.ctx;if(!roll||!ctx)return;
    this.carriage=null;const t=ctx.currentTime;
    roll.level.gain.cancelScheduledValues(t);roll.level.gain.setTargetAtTime(.0001,t,.018);
    roll.source.onended=()=>{roll.source.disconnect();roll.band.disconnect();roll.level.disconnect();roll.stereo?.disconnect();};
    roll.source.stop(t+.09);
  }
  init(){
    if(this.ctx){if(this.ctx.state==='suspended')this.ctx.resume().catch(()=>{});return}
    try{
      const AC=window.AudioContext||(window as any).webkitAudioContext;if(!AC)return;const ctx:AudioContext=this.ctx=new AC();
      this.master=ctx.createGain();this.master.gain.value=this.enabled?.45:0;this.master.connect(ctx.destination);
      const length=ctx.sampleRate*2.25|0,n=this.noise=ctx.createBuffer(1,length,ctx.sampleRate),arr=n.getChannelData(0),rng=random(4261);let brown=0;
      for(let i=0;i<length;i++){brown=(brown+.15*(rng()*2-1))/1.075;arr[i]=brown*2.7}
      const loop=ctx.createBufferSource();loop.buffer=n;loop.loop=true;
      const filter=this.rasp=ctx.createBiquadFilter();filter.type='bandpass';filter.Q.value=1.5;filter.frequency.value=420;
      const g=this.grind=ctx.createGain();g.gain.value=.00001;loop.connect(filter).connect(g).connect(this.master);loop.start();
      const h=this.hum=ctx.createGain();h.gain.value=.00001;h.connect(this.master);
      for(const f of [48.6,73.1,97.8]){const o=ctx.createOscillator();o.frequency.value=f;o.type='sine';o.connect(h);o.start()}
    }catch{this.ctx=null}
  }
  setting(enabled:boolean){this.enabled=enabled;if(!enabled)this.stopPostTravel();if(this.ctx&&this.master)this.master.gain.setTargetAtTime(enabled?.45:0,this.ctx.currentTime,.06)}
  motion(speed:number){if(!this.ctx||!this.grind||!this.hum||!this.rasp)return;const t=this.ctx.currentTime,v=Math.min(1,speed*.68);if(v<.002&&this.lastDrive===0)return;if(v>=.002&&t-this.lastSoundUpdate<.026)return;this.lastDrive=v<.002?0:v;this.lastSoundUpdate=t;
    this.grind.gain.setTargetAtTime(v*(.31+.08*Math.sin(t*39)),t,.035);this.rasp.frequency.setTargetAtTime(255+v*640+90*Math.sin(t*21),t,.05);this.hum.gain.setTargetAtTime(v*.105,t,.09);
  }
  hush(){this.motion(0);this.stopPostTravel()}
  note(f:number,dt:number,duration:number,vol:number,type:OscillatorType='sine',to=f,pan=0){
    const c=this.ctx;if(!c||!this.master)return;const osc=c.createOscillator(),g=c.createGain(),now=c.currentTime+dt;osc.type=type;osc.frequency.setValueAtTime(f,now);osc.frequency.exponentialRampToValueAtTime(Math.max(10,to),now+duration);
    g.gain.setValueAtTime(.0001,now);g.gain.exponentialRampToValueAtTime(Math.max(.0002,vol),now+.014);g.gain.exponentialRampToValueAtTime(.0001,now+duration);
    osc.connect(g);
    const stereo=pan&&c.createStereoPanner?c.createStereoPanner():null;
    if(stereo){stereo.pan.value=pan;g.connect(stereo).connect(this.master);}else g.connect(this.master);
    osc.onended=()=>{osc.disconnect();g.disconnect();stereo?.disconnect();};
    osc.start(now);osc.stop(now+duration+.02);
  }
  puff(duration:number,vol:number,freq:number){const c=this.ctx;if(!c||!this.master||!this.noise)return;const src=c.createBufferSource(),filter=c.createBiquadFilter(),g=c.createGain(),now=c.currentTime;
    src.buffer=this.noise;filter.type='lowpass';filter.frequency.value=freq;g.gain.setValueAtTime(vol,now);g.gain.exponentialRampToValueAtTime(.0001,now+duration);src.connect(filter).connect(g).connect(this.master);src.start(0,Math.random()*.5);src.stop(now+duration)}
  airLeak(pan:number){
    const c=this.ctx;if(!c||!this.master||!this.noise)return;
    const now=c.currentTime,source=c.createBufferSource(),band=c.createBiquadFilter(),gain=c.createGain();
    source.buffer=this.noise;band.type='bandpass';band.Q.value=.75;
    band.frequency.setValueAtTime(2650,now);band.frequency.exponentialRampToValueAtTime(1280,now+.69);
    gain.gain.setValueAtTime(.001,now);gain.gain.exponentialRampToValueAtTime(1.05,now+.033);gain.gain.exponentialRampToValueAtTime(.002,now+.82);
    source.connect(band).connect(gain);
    if(c.createStereoPanner){const stereo=c.createStereoPanner();stereo.pan.value=pan*.8;gain.connect(stereo).connect(this.master);}
    else gain.connect(this.master);
    source.start(now,.15);source.stop(now+.84);
  }
  crack(){this.puff(.65,.62,2100);this.note(108,0,.67,.44,'sine',39);this.note(618,.06,.77,.048,'triangle',610)}
  grip(){this.puff(.085,.27,1800);this.note(151,0,.13,.09,'triangle',84)}
  settle(){this.puff(.22,.59,1200);this.note(82,0,.48,.46,'sine',38);this.note(289,.076,.20,.105,'triangle',244);this.note(186,.12,.38,.084)}
  unlock(){[246.94,369.99,493.88,587.33].forEach((f,i)=>{this.note(f,i*.15,1.65,.13);this.note(f*2.005,i*.15,1.1,.024)});this.puff(.45,.25,1050)}
  streetBell(){
    this.note(130.8,0,2.35,.095);
    this.note(261.5,.008,1.58,.10);
    this.note(312.7,.014,.82,.036);
    this.note(520.9,.005,.67,.029);
    this.note(262.1,.31,1.65,.019,'sine',261.5,-.28);
  }
  door(){this.puff(.78,.39,600);this.note(103,.03,.76,.10,'triangle',74);this.note(470,.21,.49,.032,'sine',338)}
}
export function haptic(ms:number){try{navigator.vibrate?.(ms)}catch{}}
export const axes=[vec(1),vec(0,1),vec(0,0,1)];
