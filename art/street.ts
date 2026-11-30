export interface StreetLayer {
  depth: number
  width: number
  bottom: number
  top: number
  centerZ: number
  canvas: HTMLCanvasElement
}

type Brush = CanvasRenderingContext2D
type Ink = string | CanvasGradient
type StreetPoint = [number, number]

function dice(seed:number) {
  return () => {
    seed=(Math.imul(seed,1664525)+1013904223)>>>0
    return seed/4294967296
  }
}

function layer(depth:number,width:number,bottom:number,top:number,centerZ:number,w:number,h:number):StreetLayer {
  const canvas=document.createElement('canvas')
  canvas.width=w
  canvas.height=h
  return {depth,width,bottom,top,centerZ,canvas}
}

function painter(sheet:StreetLayer):Brush {
  const ctx=sheet.canvas.getContext('2d')!
  const scaleX=sheet.canvas.width/sheet.width
  const scaleY=sheet.canvas.height/(sheet.top-sheet.bottom)
  ctx.setTransform(scaleX,0,0,-scaleY,-(sheet.centerZ-sheet.width/2)*scaleX,sheet.top*scaleY)
  ctx.lineJoin='round'
  ctx.lineCap='round'
  return ctx
}



function fill(ctx:Brush,x:number,y:number,w:number,h:number,color:Ink){
  ctx.fillStyle=color
  ctx.fillRect(x,y,w,h)
}

function shape(ctx:Brush,vertices:StreetPoint[],color:Ink){
  ctx.fillStyle=color
  ctx.beginPath()
  ctx.moveTo(vertices[0][0],vertices[0][1])
  for(let i=1;i<vertices.length;i++)ctx.lineTo(vertices[i][0],vertices[i][1])
  ctx.closePath()
  ctx.fill()
}

function line(ctx:Brush,x:number,y:number,endX:number,endY:number,weight:number,color:Ink){
  ctx.strokeStyle=color
  ctx.lineWidth=weight
  ctx.beginPath()
  ctx.moveTo(x,y)
  ctx.lineTo(endX,endY)
  ctx.stroke()
}

function oval(ctx:Brush,x:number,y:number,rx:number,ry:number,color:Ink){
  ctx.fillStyle=color
  ctx.beginPath()
  ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2)
  ctx.fill()
}

function curved(ctx:Brush,x:number,y:number,cx:number,cy:number,endX:number,endY:number,weight:number,color:Ink){
  ctx.strokeStyle=color
  ctx.lineWidth=weight
  ctx.beginPath()
  ctx.moveTo(x,y)
  ctx.quadraticCurveTo(cx,cy,endX,endY)
  ctx.stroke()
}

function wrap(sheet:StreetLayer,z:number,r:number,paint:(center:number)=>void){
  paint(z)
  if(z-r<sheet.centerZ-sheet.width/2)paint(z+sheet.width)
  if(z+r>sheet.centerZ+sheet.width/2)paint(z-sheet.width)
}

function farHills(sheet:StreetLayer) {
  const c=painter(sheet),left=sheet.centerZ-sheet.width/2
  for(let ridge=0;ridge<3;ridge++){
    const points:StreetPoint[]=[[left,sheet.bottom]]
    for(let j=0;j<=320;j++){
      const p=Math.PI*2*j/320
      const y=-2-ridge*.67+Math.sin(p*3+.8*ridge)*1.15+Math.sin(p*7+.5*ridge)*.36+Math.sin(p*14+ridge)*.13
      points.push([left+sheet.width*j/320,y])
    }
    points.push([left+sheet.width,sheet.bottom])
    shape(c,points,['#bdaba9','#ab9da2','#9b939e'][ridge])
  }
}

function distantTower(c:Brush,x:number,base:number,scale:number,type:number,tone:string) {
  c.save()
  c.translate(x,base)
  c.scale(scale,scale)
  const highlight='#a29999',shadow='#6b7181'
  if(type===0){
    fill(c,-.48,0,.96,2.02,tone)
    fill(c,.22,0,.26,2.0,shadow)
    fill(c,-.57,1.83,1.13,.12,tone)
    fill(c,-.42,1.99,.83,.76,tone)
    for(const xx of [-.29,-.02,.24]){
      fill(c,xx,2.13,.115,.40,'#8d8d98')
      oval(c,xx+.057,2.5,.057,.075,'#8d8d98')
    }
    fill(c,-.56,2.73,1.11,.09,tone)
    for(const xx of [-.44,.44]){
      fill(c,xx-.048,2.73,.096,.29,tone)
      shape(c,[[xx-.075,2.98],[xx,3.31],[xx+.074,2.98]],tone)
    }
    shape(c,[[-.38,2.80],[-.19,3.27],[0,4.68],[.16,3.25],[.36,2.80]],tone)
    shape(c,[[-.33,2.80],[-.16,3.23],[-.01,4.43],[-.07,3.18]],highlight)
    oval(c,-.048,1.43,.245,.245,'#757b89')
    oval(c,-.048,1.43,.174,.174,'#c4b5a0')
    line(c,-.048,1.43,-.135,1.49,.026,shadow)
    line(c,-.048,1.43,-.011,1.55,.024,shadow)
    line(c,0,4.5,0,4.88,.031,tone)
    line(c,-.101,4.71,.101,4.71,.028,tone)
  }else{
    fill(c,-.79,0,1.58,1.14,tone)
    fill(c,.41,0,.38,1.14,shadow)
    fill(c,-.94,1.10,1.88,.12,tone)
    fill(c,-.71,1.2,1.42,.49,tone)
    for(let k=0;k<6;k++)fill(c,-.58+k*.207,1.3,.08,.31,'#92919c')
    c.beginPath();c.moveTo(-.88,1.70)
    c.bezierCurveTo(-.67,1.83,-.69,2.48,-.18,2.74)
    c.lineTo(-.09,2.87);c.lineTo(.09,2.87)
    c.bezierCurveTo(.54,2.65,.64,1.95,.90,1.70)
    c.closePath();c.fillStyle=tone;c.fill()
    curved(c,-.72,1.75,-.6,2.41,-.15,2.67,.051,highlight)
    fill(c,-.104,2.80,.208,.32,tone)
    shape(c,[[-.15,3.08],[0,3.3],[.15,3.08]],tone)
    line(c,0,3.23,0,3.51,.026,tone)
  }
  c.restore()
}

function skyline(sheet:StreetLayer) {
  const c=painter(sheet),left=sheet.centerZ-sheet.width/2
  for(let row=0;row<3;row++){
    const r=dice(691+row*32)
    const n=[76,54,37][row],step=sheet.width/n
    const colors=['#a8a1a7','#90909d','#777c8f']
    const walls=['#b2a7a6','#9f99a1','#888593']
    for(let i=0;i<n;i++){
      const z=left+i*step
      const base=[.18,-.40,-1.17][row]+Math.sin(2*Math.PI*i/n*3+.45*row)*.43
      const eave=base+.10+r()*(.54+row*.18)
      const rise=.19+r()*(.38+row*.13)
      const style=Math.floor(r()*4)
      const chimney=.19+r()*.44
      const lightChoice=r()
      wrap(sheet,z+step/2,step*.62,center=>{
        const x=center-step/2,w=step+.023
        fill(c,x,sheet.bottom,w,eave-sheet.bottom,walls[row])
        if(style===0){
          shape(c,[[x-.025,eave],[x+w*.51,eave+rise],[x+w+.03,eave]],colors[row])
        }else{
          shape(c,[[x-.03,eave],[x+w*.19,eave+rise],[x+w*.82,eave+rise],[x+w+.03,eave]],colors[row])
        }
        fill(c,x+w*.72,eave+rise*.8,.075+row*.016,chimney,colors[row])
        fill(c,x+w*.7-.007,eave+rise*.8+chimney-.023,.12+row*.019,.046,colors[row])
        if(row===2){
          line(c,x,eave-.025,x+w,eave-.025,.037,'#737889')
          for(let k=0;k<4;k++){
            const xx=x+.10+k*w*.224
            fill(c,xx,eave-.37,.082,.143,k===2&&lightChoice>.49?'#c7ac88':'#6f7687')
            fill(c,xx,eave-.75,.081,.14,k===1&&lightChoice>.76?'#bd9e7f':'#74798a')
          }
        }
      })
    }
    if(row===0){
      distantTower(c,-29,-.26,.85,1,'#9c99a3')
      distantTower(c,-10.3,-.23,.90,0,'#a09ca4')
      distantTower(c,12,-.24,1.13,1,'#9b98a1')
    }else if(row===1){
      distantTower(c,-23.1,-.46,1.78,0,'#616c80')
      distantTower(c,-11.7,-.46,2.08,1,'#74798b')
      distantTower(c,-7.40,-.55,1.79,1,'#737a8c')
      distantTower(c,7.10,-.53,1.54,0,'#737a8d')
      distantTower(c,21.9,-.5,1.15,0,'#818592')
    }
  }
  const r=dice(748)
  for(let i=0;i<24;i++){
    const z=left+.4+r()*(sheet.width-.8),y=.64+r()*1.7
    if(i%3===0){
      const span=.12+r()*.15
      curved(c,z-span,y,z-span*.4,y+.1,z,y,.022,'#7d7c88')
      curved(c,z,y,z+span*.36,y+.091,z+span,y+.025,.022,'#7d7c88')
    }
  }
}

export function paintStreet():StreetLayer[] {
  const hills=layer(45,160,-24,36,-12,1024,384)
  const distant=layer(18,72,-10,16,-4,1024,384)
  farHills(hills)
  skyline(distant)
  return [hills,distant]
}
