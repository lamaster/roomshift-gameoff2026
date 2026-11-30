import {Matrix4} from 'three';
import type {Builder} from '../../src/geometry';
import type {Pose,XYZ} from '../../src/objects/types';
import {finish} from '../era-craft';

const head=6.42,tier=1.25,pitch=1.51,clothWidth=1.545,flyCentre=.45;
const velvet='theatreFestoonVelvet',braid='theatreFestoonBraid',darkBraid='theatreFestoonCord',rope='theatreLiftRope';
const gunmetal='lanternGunmetal',gold='lanternEdge',iron='lanternIron';
const colors=['#853046','#963649','#873147','#9a394b'];
const matrix=new Matrix4();
const back=(column:number)=>column%2===0?-1.26:-1.40;
const centre=(column:number)=>flyCentre+(column-1.5)*pitch;

export function dressFly(a:Builder){
  for(let i=0;i<colors.length;i++){
    const dye=a.canvasMat(velvet+i,128,160,(c,w,h)=>{
      c.fillStyle=colors[i];c.fillRect(0,0,w,h);
      for(let y=0;y<h;y+=2){c.fillStyle=y%6?'rgba(54,10,26,.09)':'rgba(255,180,140,.04)';c.fillRect(0,y,w,1);}
      for(let y=-20;y<h+32;y+=40)for(let x=-16+(y%80===20?0:16);x<w+16;x+=32){
        c.save();c.translate(x,y);c.strokeStyle='rgba(246,161,136,.13)';c.lineWidth=1.3;
        c.beginPath();c.moveTo(0,-10);c.bezierCurveTo(-8,-2,-7,0,0,5);c.bezierCurveTo(7,0,8,-2,0,-10);
        c.moveTo(0,10);c.bezierCurveTo(-13,2,-10,-5,-6,-4);c.moveTo(0,10);c.bezierCurveTo(13,2,10,-5,6,-4);c.stroke();c.restore();
      }
    },{roughness:.94,side:a.T.DoubleSide});
    dye.userData.glow=.17;
  }
  finish(a,braid,'#dfaa68',.34,.56,.33);finish(a,darkBraid,'#934658',.08,.85,.15);
  finish(a,rope,'#b9966e',.03,.90,.18);
}

function pleat(u:number,v:number){
  return Math.sin(2*Math.PI*(u*6+.25*Math.sin(Math.PI*v)*Math.sin(Math.PI*u)));
}
function clothPoint(column:number,row:number,u:number,v:number):XYZ{
  const arch=Math.sin(Math.PI*u);
  const fullness=pleat(u,v);
  const loop=Math.sin(Math.PI*v),drape=Math.sin(Math.PI*(v+.13*loop))*arch;
  const hemSag=(.095+.028*(column%2))*arch+.025*Math.cos(4*Math.PI*u);
  return [centre(column)+(u-.5)*clothWidth,
    head-(row+v)*tier-(row===3?v:loop)*hemSag,
    back(column)+.123*fullness+.126*drape+.065*Math.sin(2*Math.PI*v)*arch+.018*Math.cos(Math.PI*u)];
}

function ribbon(a:Builder,columns:number,rings:number,sample:(u:number,v:number)=>XYZ,material:string,pile=false){
  const vertices:number[]=[],uvs:number[]=[],tints:number[]=[],triangles:number[]=[];
  for(let y=0;y<=rings;y++)for(let x=0;x<=columns;x++){
    const u=x/columns,v=y/rings;vertices.push(...sample(u,v));uvs.push(u,1-v);
    if(pile){
      const crest=.5+.5*pleat(u,v),light=.46+.72*crest;
      tints.push(light,light*(.91+.09*crest),light*(1.07-.08*crest));
    }
    if(x<columns&&y<rings){const k=y*(columns+1)+x;triangles.push(k,k+columns+1,k+1,k+1,k+columns+1,k+columns+2);}
  }
  const g=new a.T.BufferGeometry();
  g.setAttribute('position',new a.T.Float32BufferAttribute(vertices,3));
  if(pile)g.setAttribute('color',new a.T.Float32BufferAttribute(tints,3));
  g.setAttribute('uv',new a.T.Float32BufferAttribute(uvs,2));g.setIndex(triangles);g.computeVertexNormals();
  a.mesh(g,material);
}

export function sewTier(a:Builder,row:number,column:number){
  ribbon(a,36,8,(u,v)=>clothPoint(column,row,u,v),velvet+column,true);
  const edge=row===3?.014:.009;
  ribbon(a,36,1,(u,v)=>{
    const [x,y,z]=clothPoint(column,row,u,.997-edge*(1-v));
    return [x,y,z+.009];
  },row===3?braid:darkBraid);
  for(const u of [.058,.942]){
    const x=centre(column)+(u-.5)*clothWidth,z=back(column)+.089;
    const top=head-row*tier,bottom=top-tier;
    a.rod([x,top,z],[x,bottom,z],.008,rope,.008,6);
    a.torus(x,bottom+.055,z,.025,.006,braid);
  }
  if(row===3)fringe(a,column);
}

function fringe(a:Builder,column:number){
  const width=1/56,points:number[]=[],uv:number[]=[],indices:number[]=[];
  for(let i=0;i<56;i++){
    const u=(i+.5)*width,left=clothPoint(column,3,u-width*.35,1),right=clothPoint(column,3,u+width*.35,1);
    const [x,y,z]=clothPoint(column,3,u,1),length=.045+.016*(1+Math.cos(i*.91))*.5;
    points.push(left[0],left[1]+.021,left[2]+.008,right[0],right[1]+.021,right[2]+.008,
      x+.005,y-length,z+.014,x-.006,y-length*.98,z+.012);
    uv.push(0,1,1,1,1,0,0,0);const n=i*4;indices.push(n,n+3,n+1,n+1,n+3,n+2);
  }
  const grain=new a.T.BufferGeometry();
  grain.setAttribute('position',new a.T.Float32BufferAttribute(points,3));grain.setAttribute('uv',new a.T.Float32BufferAttribute(uv,2));
  grain.setIndex(indices);grain.computeVertexNormals();a.mesh(grain,braid);
}

export function rigFly(a:Builder){
  a.rod([flyCentre-3.12,head+.095,-1.32],[flyCentre+3.12,head+.095,-1.32],.054,gunmetal,.054,10);
  for(let c=0;c<4;c++){
    const z=back(c);
    for(const side of [-1,1]){
      const x=centre(c)+side*.69;
      a.rod([x,head+.16,z-.10],[x,head+.70,z-.13],.025,iron,.026,7);
      a.rod([x,head+.67,z-.13],[x,head+.68,-2.94],.022,iron,.022,7);
      a.torus(x,head+.08,z,.075,.019,gold,0,Math.PI*.5);
    }
  }
  for(const side of [-1,1]){
    const x=flyCentre+side*3.15;
    a.rod([x,head+.09,-1.33],[x,1.29,-1.95],.012,rope,.012,6);
    a.rod([x-side*.077,1.32,-1.95],[x-side*.077,head+.06,-1.33],.012,rope,.012,6);
    a.rod([x-.07,1.32,-1.96],[x+.07,1.32,-1.96],.049,iron,.049,8);
  }
}

export function dressHem(a:Builder,column:number){
  for(const u of [.135,.5,.865]){
    const [x,y,z]=clothPoint(column,3,u,1);
    a.rod([x,y+.031,z+.010],[x,y-.10,z+.022],.012,braid,.012,6);
    a.ball(x,y-.104,z+.019,.030,.036,.027,gold,7);
    a.cyl(x,y-.168,z+.020,.018,.041,.094,braid,8);
  }
}

export function hangDrop(p:Pose,column:number,values:Float32Array){
  let top=head;
  for(let row=0;row<4;row++){
    const closed=values[row*4+column],open=1-closed;
    const ratio=.099+.901*closed,restTop=head-row*tier;
    matrix.makeScale(1,ratio,1).setPosition(0,top-ratio*restTop,0);
    p.matrix('festoon'+row+column,matrix);top-=tier*ratio;
    if(row===3)p.shift('hem'+column,0,top-(head-4*tier)+open*.085,0);
  }
}
