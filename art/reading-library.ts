import type {Builder} from '../src/geometry';
import {random} from '../src/materials';
import {ellipse,finish,patch,place,roomPaint,type Brush} from './era-craft';
import {overhead,upholsteredSeat,wallLamp,wing,wingPalette} from './wing-furnishings';
import {chainedFolioRow,chartCabinet,collectionMaterials,flatFolios,galleryArch,lectern} from './library-collections';

const floor=-4.787;
const ladderX=1.93;
const bindings=[
  ['#6e3339','#9a5c4e'],['#33445b','#637086'],['#805344','#a4775d'],
  ['#58374e','#815465'],['#785c45','#aa805d'],['#3d455b','#62637a']
];

function leather(c:Brush,shade:string,highlight:string,seed:number){
  const r=random(seed);
  c.fillStyle=shade;c.fillRect(0,0,96,128);
  const rounding=c.createLinearGradient(0,0,96,0);
  rounding.addColorStop(0,'rgba(25,18,26,.71)');rounding.addColorStop(.12,'rgba(33,19,21,.23)');
  rounding.addColorStop(.41,'rgba(245,193,149,.18)');rounding.addColorStop(.78,'rgba(55,28,38,.08)');rounding.addColorStop(1,'rgba(29,20,27,.60)');
  c.fillStyle=rounding;c.fillRect(0,0,96,128);
  for(let k=0;k<340;k++){c.fillStyle=k%3?'rgba(15,15,20,.15)':'rgba(245,207,170,.24)';c.fillRect(r()*96,r()*128,r()*1.4+.5,.85);}
  for(const y of [7,18,48,91,108,120]){
    c.fillStyle='#312630';c.fillRect(4,y,88,3);c.fillStyle=highlight;c.fillRect(6,y-2,84,2);
    if(y!==48){c.fillStyle='#bf9a68';c.fillRect(8,y+2,80,.85);}
  }
  c.fillStyle='#382c35';c.fillRect(14,26,68,14);
  c.strokeStyle='#b58e63';c.lineWidth=1.5;c.strokeRect(15,27,66,12);
  c.fillStyle='#b79972';for(const y of [30,32.8,35.7])c.fillRect(32+(y%2)*2,y,30-y%3*4,.8);
  c.strokeStyle='#bf9768';c.lineWidth=1.6;
  c.beginPath();c.moveTo(48,59);c.quadraticCurveTo(55,68,64,71);c.quadraticCurveTo(53,75,48,82);
  c.quadraticCurveTo(43,75,32,71);c.quadraticCurveTo(42,69,48,59);c.closePath();c.stroke();
  ellipse(c,48,71,2.7,2.7,'#c8a273');
}

function runner(c:Brush,w:number,h:number){
  const r=random(4391),ink='#46455a',rust='#a36f5d',cream='#c5aa85',claret='#754c54';
  c.fillStyle=ink;c.fillRect(0,0,w,h);
  for(const [margin,width,col] of [[3,6,claret],[9,3,cream],[15,5,'#6b6472'],[24,12,claret],[33,3,cream],[39,4,'#63586a']] as const){
    c.strokeStyle=col;c.lineWidth=width;c.strokeRect(margin,margin,w-2*margin,h-2*margin);
  }
  const ornament=(x:number,y:number,s:number)=>{
    c.save();c.translate(x,y);
    const shape=(v:number,col:string)=>patch(c,[[-v,0],[-v*.48,-v*.34],[-v*.43,-v*.63],[-v*.18,-v*.72],[0,-v*1.26],
      [v*.18,-v*.72],[v*.43,-v*.63],[v*.48,-v*.34],[v,0],[v*.48,v*.34],[v*.43,v*.63],[v*.18,v*.72],[0,v*1.26],[-v*.18,v*.72],[-v*.43,v*.63],[-v*.48,v*.34]],col);
    shape(s,cream);shape(s*.86,claret);shape(s*.66,rust);shape(s*.48,ink);shape(s*.16,cream);c.restore();
  };
  for(let y=67,row=0;y<h-54;y+=66,row++)for(let x=58+(row%2)*30;x<w-48;x+=60)ornament(x,y,10);
  for(let y=104;y<h-76;y+=132)ornament(w*.5,y,32);
  for(let y=22;y<h-17;y+=15){ornament(23,y,4.8);ornament(w-23,y,4.8);}
  for(let k=0;k<3500;k++){c.fillStyle=k%2?'rgba(231,194,143,.12)':'rgba(27,21,39,.17)';c.fillRect(r()*w,r()*h,2+r()*2,.8);}
}

export function librarySurfaces(a:Builder){
  wingPalette(a,true);
  collectionMaterials(a);
  for(let i=0;i<bindings.length;i++)a.canvasMat('library-calf-'+i,96,128,c=>leather(c,...bindings[i] as [string,string],1837+i*29),{roughness:.68});
  a.canvasMat('library-hessian',224,224,(c,w,h)=>{
    c.fillStyle='#675764';c.fillRect(0,0,w,h);
    for(let j=0;j<w;j+=3){c.fillStyle=j%2?'rgba(188,154,137,.16)':'rgba(56,39,58,.24)';c.fillRect(j,0,1,h);}
    for(let j=0;j<h;j+=4){c.fillStyle='rgba(191,163,141,.10)';c.fillRect(0,j,w,1);}
    for(let y=0;y<=h;y+=28)for(let x=0;x<=w;x+=28){
      c.strokeStyle='#8d7275';c.lineWidth=.7;c.beginPath();c.moveTo(x,y+3);c.lineTo(x+4,y+7);c.lineTo(x,y+12);c.lineTo(x-4,y+7);c.closePath();c.stroke();
    }
  },{roughness:.91});
  finish(a,'library-ceiling','#ac9786',.04,.83);
  finish(a,'library-bell','#e0b779',.19,.55,.18);
  a.canvasMat('library-runner',240,480,runner,{roughness:.98});
  roomPaint(a,'silk','library-hessian');roomPaint(a,'plaster','library-ceiling');
}

type ShelfStock='reference'|'oxblood'|'indigo'|'folios'|'chained'|'maps';
const bookSets={
  reference:{bindings:[2,4,0,1],thickness:.152,height:.57},
  oxblood:{bindings:[0,0,2,3],thickness:.153,height:.60},
  indigo:{bindings:[1,5,1,3],thickness:.124,height:.45}
} as const;

function bookRow(a:Builder,width:number,y:number,seed:number,worldU:number,stock:keyof typeof bookSets){
  const r=random(seed),set=bookSets[stock],limit=width*.5-.085;
  let x=-limit+r()*.045,volume=0,series=Math.floor(r()*set.bindings.length),runHeight=.90+.09*r();
  while(x<limit-.07){
    const w=set.thickness*(.72+.47*r()),h=set.height*runHeight*(.91+r()*.087),z=.171+r()*.048;
    if(x+w>limit)break;
    const midpoint=worldU+x+w*.5;
    if(!a.grid.onCut(midpoint,w*.5+.019)){
      a.box(x+w*.5,y+h*.5,z,w,h,.265,'library-calf-'+set.bindings[series]);
      if(!a.grid.onCut(floor+y+h,.022))a.box(x+w*.5,y+h+.005,z-.003,w*.77,.009,.238,'parchment');
    }
    x+=w+.013;volume++;
    if(volume%5===0||r()<.12){
      x+=.024+r()*.073;series=(series+1)%set.bindings.length;runHeight=.78+.22*r();
    }
  }
}

function shelves(a:Builder,width:number,rows:number[],bottom:number,top:number,seed:number,worldU:number,stock:ShelfStock='reference'){
  a.box(0,(bottom+top)*.5,-.070,width,top-bottom,.126,wing.shadow);
  for(const s of [-1,1]){
    const x=s*(width*.5-.046);
    a.box(x,(bottom+top)*.5,.12,.089,top-bottom,.42,wing.wood);
    a.box(x,(bottom+top)*.5,.339,.123,top-bottom,.066,wing.wood);
    a.box(x-.027,(bottom+top)*.5,.38,.016,top-bottom-.081,.017,wing.edge);
    a.box(x,bottom+.103,.325,.120,.196,.134,wing.dark);
    if(!a.grid.onCut(worldU+x,.084))a.box(x,top-.103,.336,.124,.084,.123,wing.wood);
  }
  for(const [i,base] of rows.entries()){
    a.box(0,base-.046,.125,width-.134,.089,.414,wing.wood);
    a.box(0,base-.078,.338,width-.101,.052,.045,wing.dark);
    if(stock==='folios')flatFolios(a,width-.09,base+.001,worldU,seed+i*43);
    else if(stock==='chained')chainedFolioRow(a,width-.09,base+.001,worldU,i);
    else if(stock!=='maps')bookRow(a,width-.09,base+.001,seed+i*79,worldU,stock);
  }
  for(const [y,w,h,d,mat] of [[top-.07,width-.028,.11,.51,wing.wood],[top+.008,width+.002,.064,.553,wing.dark],
    [top+.052,width+.018,.030,.568,wing.edge],[bottom+.081,width+.005,.152,.47,wing.wood]] as const)a.box(0,y,.14,w,h,d,mat);
  if(stock==='maps')chartCabinet(a,width,worldU);
}

function mezzanine(a:Builder){
  const y=-.74,ends=[-4.47,4.48],z=-3.62;
  a.box(.005,y,-4.102,8.95,.18,1.12,wing.wood);
  a.box(.005,y-.103,z+.046,8.98,.094,.154,wing.dark);
  a.box(.005,y-.137,z+.055,8.98,.036,.172,wing.edge);
  for(const [left,right] of [[ends[0],ladderX-.425],[ladderX+.425,ends[1]]]){
    const length=right-left,count=Math.ceil(length/.263),spacing=length/count;
    a.box((left+right)*.5,y+.84,z+.064,length,.103,.127,wing.wood);
    a.box((left+right)*.5,y+.768,z+.064,length,.035,.069,wing.edge);
    for(let i=0;i<=count;i++){
      const x=left+i*spacing;
      if(a.grid.onCut(x,.056))continue;
      const larger=i===0||i===count||i%7===0;
      if(larger)a.box(x,y+.435,z+.064,.087,.748,.09,wing.wood);
      else a.lathe(x,y+.088,z+.064,[[.039,0],[.041,.046],[.021,.103],[.023,.29],[.042,.376],[.032,.421],[.017,.48],[.02,.61],[.035,.66],[.034,.68]],wing.metal,7);
    }
  }
  for(const x of [-4.23,-2.88,1.10,3.91]){
    const outline:[number,number,number][]=[[x,y-.64,-4.59],[x,y-.53,-4.50],[x,y-.45,-4.26],[x,y-.29,-4.04],[x,y-.115,-3.61]];
    for(let i=1;i<outline.length;i++)a.rod(outline[i-1],outline[i],.067,wing.wood,.082,8);
  }
  a.rod([-4.38,y-.27,-3.47],[4.43,y-.27,-3.47],.035,wing.metal,.035,10);
}

function travellingLadder(a:Builder){
  const c=ladderX,bottomZ=-2.08,topZ=-3.47,h=4.00;
  for(const s of [-1,1]){
    const x=c+s*.263;
    a.rod([x,floor+.13,bottomZ],[x,floor+h+.26,topZ-.082],.060,wing.wood,.052,9);
    a.cyl(x,floor+.139,bottomZ,.104,.104,.076,wing.dark,14,0,0,Math.PI/2);
    a.cyl(x+s*.045,floor+.139,bottomZ,.041,.041,.015,wing.metal,12,0,0,Math.PI/2);
    a.cyl(x,floor+h-.125,topZ,.074,.074,.063,wing.metal,12,0,0,Math.PI/2);
  }
  for(let i=0;i<11;i++){
    const y=.38+i*.325,t=(y-.13)/(h+.13),z=bottomZ+(topZ-.082-bottomZ)*t;
    a.box(c,floor+y,z,.55,.049,.159,wing.wood,.03);
    if(i<4)a.box(c,floor+y+.029,z+.057,.489,.009,.019,wing.metal);
  }
}

function readingTable(a:Builder){
  a.lathe(0,.014,0,[[.30,0],[.31,.034],[.22,.087],[.105,.122],[.081,.221],[.097,.281],[.067,.342],[.065,.61],[.119,.683],[.171,.719],[.21,.75]],wing.wood,14);
  a.cyl(0,.79,0,.479,.454,.081,wing.wood,22);
  a.cyl(0,.837,0,.464,.464,.017,wing.metal,22);
  a.cyl(0,.852,0,.450,.45,.020,wing.wood,22);
}

function openVolume(a:Builder,x:number,y:number,z:number){
  a.box(x,y,z,.64,.029,.436,wing.dark);
  for(const sign of [-1,1]){
    const angle=sign*.095,px=x+sign*.145;
    a.box(px,y+.052,z,.282,.069,.393,'parchment',0,0,angle);
    for(let column=0;column<2;column++)for(let line=0;line<7;line++){
      const offset=sign*(.068-column*.102);
      a.box(px+offset,y+.091+offset*Math.sin(angle),z-.137+line*.041,column===1&&line%3===1?.051:.076,.004,.006,wing.wood,0,0,angle);
    }
  }
  a.box(x+.133,y+.026,z+.216,.021,.009,.119,'cordovan');
}

function readingNook(a:Builder){
  place(a,[.66,floor,4.01],-2.91,()=>upholsteredSeat(a,1.06));
  const tx=1.42,tz=3.18;
  place(a,[tx,floor,tz],0,()=>{
    readingTable(a);
    a.lathe(0,.866,0,[[.212,0],[.215,.029],[.147,.078],[.068,.122],[.068,.173],[.038,.218],[.038,.75],[.067,.785],[.047,.828]],wing.metal,14);
    const y=-2.82-floor;
    a.lathe(0,y-.05,0,[[.041,0],[.124,.015],[.262,.062],[.286,.098],[.253,.152],[.173,.199],[.081,.214],[.038,.228]],'library-bell',18);
    a.ball(0,y-.022,0,.094,.103,.092,'lampglass',10);
    a.cyl(0,y+.041,0,.283,.284,.023,wing.metal,18);
    a.rod([0,y+.14,0],[0,1.645,0],.022,wing.metal,.022,8);
  });
  place(a,[-.23,floor,3.24],-.23,()=>{
    a.box(0,.764,0,.79,.079,.556,wing.wood);
    for(const x of [-.31,.31])for(const z of [-.20,.20])a.rod([x,.73,z],[x*1.10,.036,z*1.12],.043,wing.wood,.024);
    openVolume(a,0,.828,-.012);
  });
}

function ceiling(a:Builder){
  for(const x of [-3.57,-1.24,1.12,3.48]){
    a.box(x,4.59,0,.128,.177,9.14,wing.wood);
    a.box(x,4.493,0,.077,.029,9.12,wing.edge);
  }
  for(const z of [-3.47,-1.21,1.17,3.46])a.box(0,4.61,z,9.10,.119,.093,wing.wood);
  for(const z of [-3.51,-1.18,1.16,3.52])for(const x of [-3.51,-1.18,1.16,3.52]){
    if((x<0)===(z<0)){
      a.cyl(x,4.578,z,.112,.117,.041,wing.wood,8);
      a.cyl(x,4.544,z,.065,.065,.030,wing.edge,8);
    }
  }
  overhead(a,[-.94,1.49,.87],3);
}

export function buildLibrary(a:Builder){
  const lower=[.62,1.41,2.53,3.23],upper=[4.96,5.69,6.47,7.34];
  for(const [x,width,seed,collection] of [[-3.86,1.23,4,'indigo'],[1.96,1.56,21,'folios'],[3.64,1.72,37,'oxblood']] as const){
    place(a,[x,floor,-4.59],0,()=>shelves(a,width,lower,.13,3.89,seed,x,collection));
  }
  const gallery=[
    [-3.41,'oxblood',8.04,.72,false,'sun'],
    [-1.15,'folios',8.37,.68,true,'seal'],
    [1.13,'indigo',8.22,.73,false,'fan'],
    [3.4,'reference',7.99,.47,true,undefined]
  ] as const;
  for(const [i,[x,collection,top,rise,pointed,crest]] of gallery.entries()){
    place(a,[x,floor,-4.59],0,()=>{
      shelves(a,2.225,upper,4.32,top,154+i*93,x,collection);
      galleryArch(a,2.225,top+.075,rise,pointed,crest);
    });
  }
  place(a,[-4.59,floor,-2.69],Math.PI/2,()=>shelves(a,2.55,[],.13,5.96,101,2.69,'maps'));
  place(a,[-4.59,floor,2.84],Math.PI/2,()=>{
    shelves(a,2.29,[.37,.91,1.51],.13,2.16,289,-2.84,'folios');
    lectern(a,2.29,2.22);
  });
  place(a,[-3.27,floor,4.58],Math.PI,()=>{
    shelves(a,1.87,[.38,1.30,2.53,3.47],.13,4.37,299,3.27,'chained');
    galleryArch(a,1.87,4.48,.45,false);
  });
  mezzanine(a);travellingLadder(a);readingNook(a);ceiling(a);
  a.mesh(new a.T.PlaneGeometry(2.59,5.28),'library-runner',-.84,floor+.008,-.89,-Math.PI/2);
  wallLamp(a,[-3.30,-1.78,-3.88]);
}
