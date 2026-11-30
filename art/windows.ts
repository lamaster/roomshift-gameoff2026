import type {Builder} from '../src/geometry';
import {glazing,type Opening} from '../src/window-design';
import type {RoomKey} from '../src/campaign';
import {glassX,windowHalfWidth,windowLow,windowHigh} from '../src/apertures'
type WindowPoint = [number, number, number]
type WindowSection = [number, number, number]
type WindowDrawing = CanvasRenderingContext2D

function windowRandom(seed: number) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    return seed / 4294967296
  }
}

function makeVelvet(ctx: WindowDrawing, width: number, height: number, valance: boolean, salon: boolean) {
  const random = windowRandom(valance ? 1207 : 84213)
  const base = ctx.createLinearGradient(0, 0, valance ? 0 : width, valance ? height : 0)
  const colors=salon?['#35405b','#687691','#4d5979','#292c46','#45506e']:['#6d2735','#903a46','#772a38','#57202c','#752d39']
  const bands = valance ? 4 : 6
  for (let band = 0; band < bands; band++) {
    base.addColorStop(band / bands, colors[0])
    base.addColorStop((band + .23) / bands, colors[1])
    base.addColorStop((band + .52) / bands, colors[2])
    base.addColorStop((band + .76) / bands, colors[3])
  }
  base.addColorStop(1, colors[4])
  ctx.fillStyle = base
  ctx.fillRect(0, 0, width, height)
  for (let i = 0; i < 1300; i++) {
    ctx.fillStyle = random() < .42 ? 'rgba(224,152,132,.09)' : 'rgba(65,14,30,.09)'
    ctx.fillRect(random() * width, random() * height, 1 + random() * 2, 1)
  }
  if (!valance) {
    for (const x of [width*.91, width*.95]) {
      ctx.fillStyle = '#9c6848'
      ctx.fillRect(x, 0, 1.6, height)
    }
    ctx.strokeStyle = '#a57553'
    ctx.lineWidth = 1
    for (let y = 3; y < height; y += 13) {
      const x = width * .935
      ctx.beginPath()
      ctx.moveTo(x,y)
      ctx.lineTo(x + 1.7,y + 4.7)
      ctx.lineTo(x,y + 9.2)
      ctx.lineTo(x - 1.7, y + 4.7)
      ctx.closePath()
      ctx.stroke()
    }
  }
}

function satinProfile(markers: WindowSection[], value: number): [number, number] {
  for (let i = 1; i < markers.length; i++) {
    const previous = markers[i-1]
    const next = markers[i]
    if (value > next[0]) continue
    const linear = (value - previous[0]) / (next[0] - previous[0])
    const t = linear * linear * (3 - 2 * linear)
    return [previous[1] + (next[1] - previous[1]) * t, previous[2] + (next[2] - previous[2]) * t]
  }
  const end = markers[markers.length - 1]
  return [end[1], end[2]]
}

function curtainSurface(a: any, columns: number, rows: number, point: (u: number, t: number)=>WindowPoint, mat: any, reverse = false) {
  const positions: number[] = []
  const uvs: number[] = []
  const indices: number[] = []
  for (let j = 0; j <= rows; j++) {
    const t = j / rows
    for (let i = 0; i <= columns; i++) {
      const u = i / columns
      positions.push(...point(u,t))
      uvs.push(u,1-t)
      if (i === columns || j === rows) continue
      const a0 = j * (columns + 1) + i
      const b = a0 + columns + 1
      if (reverse) indices.push(a0,a0+1,b, b,a0+1,b+1)
      else indices.push(a0,b,a0+1, b,b+1,a0+1)
    }
  }
  const geometry = new a.T.BufferGeometry()
  geometry.setAttribute('position', new a.T.Float32BufferAttribute(positions,3))
  geometry.setAttribute('uv', new a.T.Float32BufferAttribute(uvs,2))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  a.mesh(geometry, mat)
}

function windowCord(a: any, points: WindowPoint[], radius: number, mat: any, sides = 6, closed = false) {
  if (points.length < 2) return
  const positions: number[] = []
  const normals: number[] = []
  const uvs: number[] = []
  const indices: number[] = []
  for (let j = 0; j < points.length; j++) {
    const before = points[j===0&&closed?points.length-2:Math.max(0,j-1)]
    const after = points[j===points.length-1&&closed?1:Math.min(points.length-1,j+1)]
    const tangent = new a.T.Vector3(after[0]-before[0],after[1]-before[1],after[2]-before[2]).normalize()
    const basis = Math.abs(tangent.x) > .92 ? new a.T.Vector3(0,0,1) : new a.T.Vector3(1,0,0)
    const side = new a.T.Vector3().crossVectors(tangent,basis).normalize()
    const up = new a.T.Vector3().crossVectors(tangent,side).normalize()
    for (let i = 0; i <= sides; i++) {
      const angle = i/sides * Math.PI*2
      const nx = side.x * Math.cos(angle) + up.x*Math.sin(angle)
      const ny = side.y * Math.cos(angle) + up.y*Math.sin(angle)
      const nz = side.z * Math.cos(angle) + up.z*Math.sin(angle)
      const p = points[j]
      positions.push(p[0]+radius*nx,p[1]+radius*ny,p[2]+radius*nz)
      normals.push(nx,ny,nz)
      uvs.push(i/sides,j/(points.length-1))
      if (i === sides || j === points.length-1) continue
      const a0 = j*(sides+1)+i
      const b = a0 + sides+1
      indices.push(a0,a0+1,b,b,a0+1,b+1)
    }
  }
  const geometry = new a.T.BufferGeometry()
  geometry.setAttribute('position', new a.T.Float32BufferAttribute(positions,3))
  geometry.setAttribute('normal', new a.T.Float32BufferAttribute(normals,3))
  geometry.setAttribute('uv', new a.T.Float32BufferAttribute(uvs,2))
  geometry.setIndex(indices)
  a.mesh(geometry,mat)
}

function sashWindows(a: any, room:RoomKey='study') {
  const paneWidth = windowHalfWidth * 2
  const paneLow = windowLow
  const paneHigh = windowHigh
  const velvet = a.canvasMat('windowClaretSilk',160,288,(ctx:WindowDrawing,w:number,h:number)=>makeVelvet(ctx,w,h,false,room==='salon'),{side:a.T.DoubleSide})
  const swag = a.canvasMat('windowClaretDamask',192,120,(ctx:WindowDrawing,w:number,h:number)=>makeVelvet(ctx,w,h,true,room==='salon'),{side:a.T.DoubleSide})
  velvet.side = a.T.DoubleSide
  swag.side = a.T.DoubleSide
  const rope = a.material('windowAntiqueSilk',{color:0xb68d53,side:a.T.DoubleSide})
  const timber = 'walnut'
  const frameRim = 'oak'
  const thinLead = a.material('windowLeadedCame',{color:0x534947})
  const glass = a.material('windowGlass', {color:0xffffff})
  glass.userData.windowGlass = true
  const centers=glazing(room).filter(({opening})=>opening.type==='east'&&!opening.columns).map(({opening})=>opening.center.z);
  for (const [index,center] of centers.entries()) {
    a.mesh(new a.T.PlaneGeometry(paneWidth,paneHigh-paneLow),glass,glassX,(paneHigh+paneLow)*.5,center,0,-Math.PI/2)
    for (const sign of [-1,1]) {
      const stile = center + sign*.927
      a.box(3.485,-.16,stile,.16,4.04,.128,timber)
      a.box(3.432,-.16,stile+sign*.037,.056,4.03,.044,frameRim)
      a.box(3.419,-.16,stile+sign*.064,.023,3.98,.021,'gild')
      a.box(3.506,-.16,center+sign*.856,.068,3.81,.043,'ebony')
      a.box(3.465,-.16,center+sign*.849,.026,3.78,.019,'brass')
    }
    for (const y of [paneLow,paneHigh]) {
      a.box(3.493,y,center,.13,.114,1.905,timber)
      a.box(3.432,y,center,.035,.046,1.924,frameRim)
      a.box(3.425,y+.014,center,.02,.011,1.914,'brass')
    }
    a.box(3.515,-.16,center,.065,3.76,.054,timber)
    a.box(3.482,-.16,center-.012,.012,3.742,.014,'brass')
    for (const y of [-.54,.64]) {
      a.box(3.504,y,center,.075,.067,paneWidth,'walnut')
      a.box(3.466,y+.015,center,.016,.011,paneWidth-.016,'brass')
    }
    for (const sign of [-1,1]) {
      const paneCenter = center + sign*.43
      const arch:WindowPoint[] = []
      for (let step=-12;step<=12;step++) {
        const reach=Math.abs(step)/12
        const horizontal=Math.sign(step)*.40*Math.pow(reach,.88)
        const vertical=.65+.92*(1-Math.pow(reach,1.77))
        arch.push([3.512,vertical,paneCenter+horizontal])
      }
      windowCord(a,arch,.016,thinLead)
      const leaf:WindowPoint[] = []
      for (let step=0;step<=18;step++) {
        const angle = step/18*Math.PI*2
        leaf.push([3.504,1.24+Math.cos(angle)*.185,paneCenter+Math.sin(angle)*.083])
      }
      windowCord(a,leaf,.011,'brass',6,true)
      for (const delta of [-1,1]) {
        a.rod([3.52,.64,paneCenter+delta*.34],[3.52,1.10,paneCenter],.0085,thinLead,.0085,5)
      }
    }
    a.box(3.395,-2.155,center,.338,.112,2.05,'oak')
    a.box(3.418,-2.235,center,.238,.052,1.968,'walnut')
    a.box(3.344,-2.205,center,.244,.019,2.034,'brass')
    for (const s of [-1,1]) {
      a.box(3.46,-2.305,center+s*.84,.188,.162,.092,'walnut')
      a.rod([3.42,-2.42,center+s*.84],[3.31,-2.22,center+s*.84],.049,'oak',.075,8)
    }
    a.box(3.432,-.444,center,.026,.11,.084,'brass')
    a.rod([3.412,-.437,center],[3.36,-.468,center+.096],.016,'gild',.026)
    a.ball(3.357,-.469,center+.096,.024,.025,.033,'brass',8)

    if(room!=='study'&&room!=='salon')continue
    const hardwareY = 2.20
    a.rod([3.215,hardwareY,center-1.28],[3.215,hardwareY,center+1.28],.037,'brass',.037,10)
    for (const sign of [-1,1]) {
      a.rod([3.21,hardwareY,center+sign*1.018],[3.54,hardwareY-.09,center+sign*1.018],.035,'walnut',.054,8)
      a.box(3.53,hardwareY-.085,center+sign*1.018,.068,.136,.103,'brass')
      a.ball(3.215,hardwareY,center+sign*1.29,.069,.069,.095,'gild',10)
      a.rod([3.215,hardwareY,center+sign*1.32],[3.215,hardwareY,center+sign*1.398],.045,'gild',.005,8)
    }
    const profile: WindowSection[] = [
      [0,.31,1.08],[.09,.43,1.10],[.23,.72,1.12],[.38,.93,1.145],
      [.51,1.006,1.146],[.57,.968,1.154],[.74,.84,1.17],[1,.69,1.23]
    ]
    for (const s of [-1,1]) {
      const bottom = -3.33+index*.018
      const top = 2.17
      for (let ring=0;ring<6;ring++) {
        const rz = center+s*(.36+ring*.133)
        a.torus(3.215,2.178,rz,.045,.0065,'brass')
      }
      const panelPoint = (u:number,t:number):WindowPoint => {
        const [inner,outer] = satinProfile(profile,t)
        const width = outer-inner
        const angle = (u*5.75+t*.18)*Math.PI*2
        const amplitude = .035+width*.155
        const fold = Math.cos(angle)
        const depth = amplitude*(.50+.48*fold)+.017*Math.cos(2*angle+.35)
        const slack = .035*Math.sin(t*Math.PI*1.9)
        const y = top+(bottom-top)*t + Math.pow(t,7)*(.035+.045*Math.cos(angle+.35))
        return [3.315-depth+slack,y,center+s*(outer-u*width)]
      }
      curtainSurface(a,38,26,panelPoint,velvet,s>0)
      const hem:WindowPoint[] = []
      for (let i=0;i<=39;i++) hem.push(panelPoint(i/39,.984))
      windowCord(a,hem,.009,rope,5)
      const tieY = top+(bottom-top)*.51
      const tieZ = center+s*1.068
      a.rod([3.35,tieY+.035,tieZ+s*.11],[3.56,tieY+.074,tieZ+s*.125],.017,'brass',.035)
      a.box(3.548,tieY+.072,tieZ+s*.12,.038,.099,.066,'brass')
      for (const offset of [-.032,.012]) {
        const belt:WindowPoint[] = []
        for (let step=0;step<=16;step++) {
          const angle=step/16*Math.PI*2
          belt.push([3.295+.062*Math.sin(angle),tieY+offset+.02*Math.cos(angle),tieZ+.091*Math.cos(angle)])
        }
        windowCord(a,belt,.0115,rope,6)
      }
      const tail:WindowPoint[]=[]
      for (let step=0;step<=12;step++) {
        const t=step/12
        tail.push([3.242-.036*Math.sin(t*Math.PI),tieY-.025-.245*t,tieZ+s*(.015-.137*t+.085*Math.sin(t*Math.PI))])
      }
      windowCord(a,tail,.012,rope,6)
      const end = tail[tail.length-1]
      a.lathe(end[0],end[1],end[2],[[.046,-.18],[.042,-.135],[.025,-.074],[.018,-.059],[.035,-.043],[.027,-.017],[.012,0]],rope,10)
    }
    const swagPoint=(u:number,t:number):WindowPoint=>{
      const along = Math.sin(Math.PI*u)
      const maxSag = Math.pow(Math.max(0,along),.72)
      const drop = .12+.49*maxSag
      const y = 2.125-t*drop + .028*Math.cos(12*Math.PI*u)*t*(1-maxSag*.65)
      const curve = t*(3.5 + .4*maxSag) + (1-maxSag)*.48
      const x = 3.152-.113*Math.sin(Math.PI*t)*maxSag+.034*Math.cos(curve*Math.PI*2)+.016*Math.cos(u*19*Math.PI)
      return [x,y,center+(u-.5)*2.184]
    }
    curtainSurface(a,38,14,swagPoint,swag)
    const lowerBraid:WindowPoint[]=[]
    for (let step=0;step<=38;step++) {
      const p=swagPoint(step/38,1)
      p[0]-=.009
      lowerBraid.push(p)
    }
    windowCord(a,lowerBraid,.014,rope)
    for (let fringe=0;fringe<=22;fringe++) {
      const p=swagPoint((fringe+.47)/23,1)
      const short = .037+.019*Math.sin(fringe*1.37)**2
      a.rod([p[0]-.003,p[1]-.009,p[2]],[p[0]-.012,p[1]-short,p[2]+.004],.009,rope,.0035,5)
    }
  }
}

export function buildWindows(a:Builder,room:RoomKey='study'){
  const apertures=glazing(room).filter(({opening})=>!opening.bare);
  if(!apertures.length)return;
  if(!apertures[0].opening.columns)a.anchored(1,-1,0,()=>sashWindows(a,room));
  for(const {opening} of apertures)if(opening.columns)architecturalGlazing(a,opening,room);
}

function architecturalGlazing(a:Builder,opening:Opening,room:RoomKey){
  const roof=opening.type==='roof',woodFrame=room==='anatomy'||room==='nursery';
  const u=new a.T.Vector3(0,0,1),v=opening.vertical,n=new a.T.Vector3().crossVectors(u,v);
  const {center,halfW,halfH,columns,rows}=opening;
  const metal=woodFrame?'walnut':'iron';
  const trim=woodFrame?'oak':'brass';
  const base=new a.T.Matrix4().makeBasis(u,v,n);
  function place(x:number,y:number,depth:number){
    return base.clone().setPosition(center.clone().addScaledVector(u,x).addScaledVector(v,y).addScaledVector(n,depth));
  }
  function bar(x:number,y:number,depth:number,w:number,h:number,thickness:number,material:string){
    a.add(new a.T.BoxGeometry(w,h,thickness),material,place(x,y,depth),true);
  }
  const glass=a.material(roof?'roofSkyPortal':'windowGlass',{color:0xffffff});
  glass.userData.windowGlass=true;
  if(roof)glass.userData.roofGlazing=true;
  a.cast=0;a.add(new a.T.PlaneGeometry(2*halfW,2*halfH),glass,place(0,0,0));a.cast=1;
  for(const sign of [-1,1]){
    bar(sign*(halfW+.046),0,.044,.15,2*halfH+.22,.16,metal);
    bar(sign*(halfW+.104),0,.105,.048,2*halfH+.29,.10,trim);
    bar(0,sign*(halfH+.043),.047,2*halfW+.34,.14,.17,metal);
    bar(0,sign*(halfH+.093),.096,2*halfW+.33,.035,.08,trim);
    bar(0,sign*(halfH-.012),.086,2*halfW+.08,.017,.019,'brass');
  }
  for(let j=1;j<columns;j++){
    const x=halfW*(2*j/columns-1),major=!roof&&j%2===0;
    bar(x,0,.045,major?.104:.053,2*halfH,.084,metal);
    bar(x-.012,0,.092,major?.025:.013,2*halfH-.016,.017,trim);
    if(major){
      bar(x,-halfH+.102,.108,.214,.19,.19,metal);
      bar(x,halfH-.085,.094,.202,.14,.174,trim);
      const seamDistance=Math.min(...a.grid.cuts.map(cut=>Math.abs(center.z+x-cut)));
      const collarWidth=Math.min(.168,2*(seamDistance-.008));
      if(collarWidth>=.104)bar(x,halfH-.154,.102,collarWidth,.035,.166,'brass');
    }
  }
  for(let j=1;j<rows;j++){
    const y=halfH*(2*j/rows-1);
    bar(0,y,.038,2*halfW,.055,.074,metal);
    bar(0,y+.012,.080,2*halfW-.016,.013,.018,trim);
  }
  if(!roof){
    bar(0,-halfH-.14,.14,2*halfW+.42,.106,.41,trim);
    bar(0,-halfH-.193,.115,2*halfW+.35,.052,.29,metal);
    for(let j=0;j<=columns;j+=2){
      const x=halfW*(2*j/columns-1);
      bar(x,-halfH-.29,.095,.106,.182,.19,metal);
      bar(x,-halfH-.205,.174,.128,.071,.21,'brass');
    }
  }
}
