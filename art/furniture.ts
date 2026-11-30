type FurnPoint = [number, number, number]
type MapPoint = [number, number]
type Finish = any

export function buildFurniture(a: any) {
  const T = a.T
  const tau = Math.PI * 2
  const floor = -3.595
  const deskX = -1.55
  const deskZ = -1.05
  const leatherY = -2.324

  function seeded(seed: number) {
    return () => {
      seed = Math.imul(1664525, seed) + 1013904223 | 0
      return (seed >>> 0) / 4294967296
    }
  }

  const cobaltGlass = a.material('furniture-cobalt-glass', {color: 0x314970, roughness: .32})
  cobaltGlass.userData.spec = .6
  const warmGlass = a.material('furniture-opal-shade', {color: 0xffdb95, emissive: 0xe99a4d, emissiveIntensity: .5})
  const chimney = a.material('furniture-smoked-chimney', {color: 0xae8d6b, emissive: 0x442610, emissiveIntensity: .32})
  const wineBook = a.material('furniture-wine-binding', {color: 0x742f31})
  const blueBook = a.material('furniture-navy-binding', {color: 0x303f61})
  const wax = a.material('furniture-wax', {color: 0x893126})
  const plumage = a.material('furniture-plumage', {color: 0xcfb487})
  const pages = a.canvasMat('furniture-pageblock', 128, 64, (ctx: CanvasRenderingContext2D, w: number, h: number) => {
    const rand = seeded(8721)
    ctx.fillStyle = '#ceb991'
    ctx.fillRect(0, 0, w, h)
    for (let y = 0; y < h; y++) {
      ctx.fillStyle = rand() < .2 ? 'rgba(82,54,32,.46)' : 'rgba(100,74,47,' + rand() * .20 + ')'
      ctx.fillRect(0, y, w, 1)
    }
  })
  const deskHide = a.canvasMat('furniture-embossed-skiver', 512, 256, (ctx: CanvasRenderingContext2D, w: number, h: number) => {
    const rand = seeded(830)
    const light = ctx.createRadialGradient(w * .45, h * .38, 12, w * .53, h * .48, w * .6)
    light.addColorStop(0, '#81434b')
    light.addColorStop(.53, '#673345')
    light.addColorStop(1, '#402736')
    ctx.fillStyle = light
    ctx.fillRect(0, 0, w, h)
    for (let i = 0; i < 10500; i++) {
      const s = rand() * 1.4 + .2
      ctx.fillStyle = rand() < .6 ? 'rgba(41,17,31,.19)' : 'rgba(216,162,143,.17)'
      ctx.fillRect(rand() * w, rand() * h, s * 1.8, s)
    }
    ctx.strokeStyle = '#c4a469'
    ctx.lineWidth = 1.2
    ctx.strokeRect(4.5, 4.5, w - 9, h - 9)
    ctx.strokeRect(9, 9, w - 18, h - 18)
    ctx.strokeStyle = '#977e52'
    ctx.setLineDash([1, 4])
    ctx.strokeRect(6.4, 6.4, w - 12.8, h - 12.8)
    ctx.setLineDash([])
    for (let corner = 0; corner < 4; corner++) {
      ctx.save()
      ctx.translate(corner % 2 ? w : 0, corner > 1 ? h : 0)
      ctx.scale(corner % 2 ? -1 : 1, corner > 1 ? -1 : 1)
      ctx.translate(15, 15)
      ctx.strokeStyle = '#c8ac71'
      ctx.lineWidth = 1.1
      ctx.beginPath()
      ctx.moveTo(0, 36)
      ctx.bezierCurveTo(3, 27, 13, 29, 9, 21)
      ctx.bezierCurveTo(6, 15, 1, 23, 8, 24)
      ctx.moveTo(36, 0)
      ctx.bezierCurveTo(27, 3, 29, 13, 21, 9)
      ctx.bezierCurveTo(15, 6, 23, 1, 24, 8)
      ctx.moveTo(2, 2)
      ctx.bezierCurveTo(19, 8, 9, 13, 20, 20)
      ctx.bezierCurveTo(10, 17, 9, 10, 2, 2)
      ctx.stroke()
      ctx.beginPath()
      ctx.arc(1, 1, 2.5, 0, tau)
      ctx.fillStyle = '#bd9a5e'
      ctx.fill()
      ctx.restore()
    }
  })

  function roundedSlab(x: number, y: number, z: number, width: number, depth: number, height: number, radius: number, mat: Finish, rotation = 0) {
    const shape = new T.Shape()
    const w = width / 2, d = depth / 2
    shape.moveTo(-w + radius, -d)
    shape.lineTo(w - radius, -d)
    shape.quadraticCurveTo(w, -d, w, -d + radius)
    shape.lineTo(w, d - radius)
    shape.quadraticCurveTo(w, d, w - radius, d)
    shape.lineTo(-w + radius, d)
    shape.quadraticCurveTo(-w, d, -w, d - radius)
    shape.lineTo(-w, -d + radius)
    shape.quadraticCurveTo(-w, -d, -w + radius, -d)
    const geo = new T.ExtrudeGeometry(shape, {depth: height, bevelEnabled: false, curveSegments: 3})
    geo.rotateX(-Math.PI / 2)
    geo.translate(0, -height / 2, 0)
    a.mesh(geo, mat, x, y, z, 0, rotation, 0)
    const part = a.parts?.[a.parts.length - 1]
    if (part) part.convex = true
  }

  function taperedPath(points: FurnPoint[], radii: number[], mat: Finish, sides = 8) {
    const curve = new T.CatmullRomCurve3(points.map(p => new T.Vector3(...p)))
    const segments = Math.max(6, points.length * 3)
    const frames = curve.computeFrenetFrames(segments, false)
    const positions: number[] = [], normals: number[] = [], uvs: number[] = [], indices: number[] = []
    for (let i = 0; i <= segments; i++) {
      const t = i / segments
      const center = curve.getPointAt(t)
      const f = t * (radii.length - 1)
      const j = Math.min(Math.floor(f), radii.length - 2)
      const radius = radii[j] + (radii[j + 1] - radii[j]) * (f - j)
      for (let k = 0; k <= sides; k++) {
        const phi = -k / sides * tau
        const normal = frames.normals[i].clone().multiplyScalar(Math.cos(phi)).addScaledVector(frames.binormals[i], Math.sin(phi))
        const vertex = center.clone().addScaledVector(normal, radius)
        positions.push(vertex.x, vertex.y, vertex.z)
        normals.push(normal.x, normal.y, normal.z)
        uvs.push(t, k / sides)
        if (i && k) {
          const p = i * (sides + 1) + k
          indices.push(p - sides - 2, p - 1, p, p - sides - 2, p, p - sides - 1)
        }
      }
    }
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
    geo.setAttribute('normal', new T.Float32BufferAttribute(normals, 3))
    geo.setAttribute('uv', new T.Float32BufferAttribute(uvs, 2))
    geo.setIndex(indices)
    a.mesh(geo, mat)
  }

  const cutLongGrain = a.canvasMat('furniture-cut-long-grain', 192, 96, (ctx:CanvasRenderingContext2D,w:number,h:number) => {
    const rand=seeded(6124)
    ctx.fillStyle='#a17b53';ctx.fillRect(0,0,w,h)
    for(let i=-12;i<26;i++){
      const y=i*6.1
      ctx.beginPath();ctx.moveTo(-2,y)
      ctx.bezierCurveTo(w*.24,y+4+rand()*5,w*.64,y-8+rand()*4,w+2,y+2)
      ctx.strokeStyle=i%3?'rgba(83,55,35,.25)':'rgba(198,158,106,.62)'
      ctx.lineWidth=.65+rand()*.95;ctx.stroke()
    }
    for(let i=0;i<560;i++){
      ctx.fillStyle=i%3?'rgba(76,53,36,.14)':'rgba(214,176,125,.22)'
      ctx.fillRect(rand()*w,rand()*h,.6+rand()*.8,.5+rand()*.6)
    }
  }, {roughness:.90})
  const cutEndGrain=a.canvasMat('furniture-cut-end-grain',112,112,(ctx:CanvasRenderingContext2D,w:number,h:number)=>{
    const rand=seeded(438)
    ctx.fillStyle='#a1815a';ctx.fillRect(0,0,w,h)
    for(let r=8;r<190;r+=4+rand()*3){
      ctx.strokeStyle=rand()>.32?'rgba(88,61,41,.36)':'rgba(210,173,118,.50)'
      ctx.lineWidth=.6+rand()*1.15
      ctx.beginPath();ctx.ellipse(-17,h+8,r*1.32,r*.83,-.27,0,tau);ctx.stroke()
    }
    for(let i=0;i<370;i++){ctx.fillStyle='rgba(64,47,34,.19)';ctx.fillRect(rand()*w,rand()*h,.8+rand()*.8,.6)}
  },{roughness:.92})
  const brassCut=a.material('furniture-sawn-brass',{color:'#c6a16b',roughness:.46,metalness:.46})
  brassCut.userData.spec=.56
  const firstTimber=a.parts.length
  const timberNames=new Set(['woodgrain','panelwood','walnut','ebony','oak','wood'])
  function board(x0:number,x1:number,y0:number,y1:number,z0:number,z1:number,finish:Finish){
    a.box((x0+x1)*.5,(y0+y1)*.5,(z0+z1)*.5,x1-x0,y1-y0,z1-z0,finish)
  }

  roundedSlab(deskX, -2.436, deskZ, 2.68, 1.20, .028, .065, 'ebony')
  roundedSlab(deskX, -2.385, deskZ, 2.73, 1.25, .074, .082, 'walnut')
  roundedSlab(deskX, -2.340, deskZ, 2.76, 1.27, .016, .082, 'oak')
  a.box(deskX, leatherY, deskZ, 2.41, .016, .98, deskHide)

  const front=deskZ+.510, rear=deskZ-.507
  const railX=1.164,railWidth=.125,inside=railX-railWidth*.5
  const railTop=-2.450,railBottom=-2.759,sole=-3.602,legHeight=.773
  const apronZ = front+.004
  const ringSeeds=[
    {finish:'walnut',rows:[[0,.074],[.012,.096],[.030,.106],[.061,.103],[.082,.087],[.100,.060],[.133,.058],[.155,.077]]},
    {finish:'brass', rows:[[.155,.077],[.159,.082],[.171,.082],[.177,.076]]},
    {finish:'walnut',rows:[[.177,.076],[.19,.074],[.207,.047],[.252,.043],[.302,.045],[.35,.047],[.394,.052],[.425,.065],[.46,.077],[.502,.093],[.532,.089],[.562,.069],[.587,.055],[.600,.067],[.610,.082]]},
    {finish:'brass', rows:[[.610,.082],[.614,.087],[.623,.087],[.628,.082]]},
    {finish:'walnut',rows:[[.628,.082],[.646,.064],[.666,.071],[.696,.092],[.715,.105],[.741,.103],[.754,.087],[legHeight,.082]]}
  ]
  function turnedLeg(x:number,footZ:number,kneeZ:number){
    const sides=16
    const base=new T.Matrix4().makeTranslation(x,sole,footZ)
    const lean=(y:number)=>{
      const t=y/legHeight
      return (kneeZ-footZ)*t*t*(3-2*t)
    }
    function stock(finish:string,rows:number[][],bore=0){
      const pos:number[]=[],uv:number[]=[],idx:number[]=[]
      function ring(y:number,radius:number){
        const start=pos.length/3
        const cutWeight=y>.21&&y<.49?Math.sin(Math.PI*(y-.21)/.28)**2:0
        for(let i=0;i<sides;i++){
          const theta=i*tau/sides
          const r=radius-.0080*cutWeight*Math.max(0,Math.cos(theta*8))**2
          pos.push(Math.sin(theta)*r,y,lean(y)+Math.cos(theta)*r)
          uv.push(i/sides,y/legHeight)
        }
        return start
      }
      for(let j=0;j<rows.length;j++){
        const [y,r]=rows[j],start=ring(y,r)
        if(!j)continue
        for(let i=0;i<sides;i++){
          const k=(i+1)%sides,b=start-sides
          idx.push(b+i,b+k,start+i,b+k,start+k,start+i)
        }
      }
      if(bore){
        const lower=rows[0],upper=rows[rows.length-1],inner0=ring(lower[0],bore),inner1=ring(upper[0],bore)
        for(let i=0;i<sides;i++){
          const k=(i+1)%sides
          idx.push(inner0+i,inner1+i,inner0+k,inner0+k,inner1+i,inner1+k)
        }
        for(const j of [0,rows.length-1]){
          const [y,r]=rows[j],outer=ring(y,r),inner=ring(y,bore)
          for(let i=0;i<sides;i++){
            const k=(i+1)%sides
            if(j===0)idx.push(inner+i,outer+k,outer+i,inner+i,inner+k,outer+k)
            else idx.push(inner+i,outer+i,outer+k,inner+i,outer+k,inner+k)
          }
        }
      }else for(const j of [0,rows.length-1]){
        const [y,r]=rows[j],start=ring(y,r),center=pos.length/3
        pos.push(0,y,lean(y));uv.push(.5,.5)
        for(let i=0;i<sides;i++){
          const p=start+i,q=start+(i+1)%sides
          if(j===0)idx.push(center,q,p)
          else idx.push(center,p,q)
        }
      }
      const g=new T.BufferGeometry()
      g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
      g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
      g.setIndex(idx);g.computeVertexNormals()
      a.add(g,finish,base,true)
      a.parts.at(-1).grainAxis=1
    }
    for(const {finish,rows} of ringSeeds){
      if(finish==='brass'){
        const bore=Math.min(rows[0][1],rows[rows.length-1][1])-.009
        stock('walnut',[[rows[0][0],bore],[rows[rows.length-1][0],bore]])
        stock(finish,rows,bore)
      }else stock(finish,rows)
    }
    board(x-.1015,x+.1015,sole+legHeight,railBottom,kneeZ-.096,kneeZ+.096,'walnut')
    a.parts.at(-1).grainAxis=1
  }

  for(const side of [-1,1]){
    const x=deskX+side*railX
    board(x-railWidth*.5,x+railWidth*.5,railBottom,railTop,rear,front,'woodgrain')
    const outside=x+side*railWidth*.5
    board(Math.min(outside,outside+side*.015),Math.max(outside,outside+side*.015),-2.706,-2.680,rear+.035,front-.035,'oak')
    turnedLeg(x,deskZ-.368,deskZ-.283)
    turnedLeg(x,deskZ+.443,deskZ+.367)
  }
  board(deskX-inside,deskX+inside,railBottom,railTop,rear,rear+.073,'woodgrain')
  board(deskX-inside,deskX+inside,-2.488,railTop,front-.070,front,'woodgrain')
  board(deskX-inside,deskX+inside,railBottom,-2.706,front-.070,front,'woodgrain')
  for(const edge of [front,rear]){
    const outside=edge===front?1:-1
    board(deskX-1.227,deskX+1.227,-2.476,-2.462,Math.min(edge,edge+outside*.013),Math.max(edge,edge+outside*.013),'brass')
    board(deskX-1.219,deskX+1.219,-2.752,-2.726,Math.min(edge,edge+outside*.021),Math.max(edge,edge+outside*.021),'oak')
  }
  const drawerWidths = [.65, .91, .65]
  const drawerCenters = [deskX - .812, deskX, deskX + .812]
  for(const sign of [-1,1]){
    const x=deskX+sign*.4705
    board(x-.012,x+.012,-2.706,-2.488,front-.070,front,'walnut')
  }
  drawerCenters.forEach((x,index)=>{
    const w=drawerWidths[index],bodyW=w-.095,outerL=x-bodyW*.5,outerR=x+bodyW*.5
    const innerL=outerL+.019,innerR=outerR-.019
    const back=rear+.123
    board(outerL,innerL,-2.69,-2.505,back,front+.002,'oak')
    board(innerR,outerR,-2.69,-2.505,back,front+.002,'oak')
    board(innerL,innerR,-2.69,-2.505,back,back+.019,'oak')
    board(innerL,innerR,-2.69,-2.675,back+.019,front+.002,'oak')
    board(x-w*.5,x+w*.5,-2.703,-2.494,front+.002,front+.038,'ebony')
    board(x-(w-.031)*.5,x+(w-.031)*.5,-2.691,-2.506,front+.038,front+.059,'oak')
    board(x-(w-.090)*.5,x+(w-.090)*.5,-2.666,-2.534,front+.059,front+.077,'panelwood')
    for(const sign of [-1,1]){
      const px=x+sign*w*.305
      a.ball(px,-2.602,apronZ+.077,.032,.041,.012,'brass',9)
      a.rod([px,-2.601,apronZ+.075],[px,-2.604,apronZ+.099],.014,'gild')
    }
    taperedPath([[x-w*.302,-2.601,apronZ+.099],[x-w*.205,-2.640,apronZ+.127],[x,-2.65,apronZ+.132],[x+w*.205,-2.640,apronZ+.127],[x+w*.302,-2.601,apronZ+.099]],[.011,.013,.014,.013,.011],'brass')
  })
  a.ball(deskX,-2.642,apronZ+.084,.024,.034,.009,'gild',8)
  a.box(deskX,-2.644,apronZ+.094,.006,.017,.004,'iron')
  for(let i=firstTimber;i<a.parts.length;i++){
    const part=a.parts[i]
    if(timberNames.has(part.mat.name)){
      part.cutMaterial=cutLongGrain;part.crossCut=cutEndGrain
      if(part.grainAxis===undefined){
        if(!part.g.boundingBox)part.g.computeBoundingBox()
        const span=part.g.boundingBox.clone().applyMatrix4(part.m).getSize(new T.Vector3()).toArray()
        part.grainAxis=span.indexOf(Math.max(...span))
      }
    }else if(part.mat.name==='brass'||part.mat.name==='gild')part.cutMaterial=brassCut
  }

  function book(x: number, bottom: number, z: number, width: number, depth: number, height: number, yaw: number, cover: Finish) {
    const point = (u: number, v: number, y: number): FurnPoint => [x + u * Math.cos(yaw) + v * Math.sin(yaw), y, z - u * Math.sin(yaw) + v * Math.cos(yaw)]
    a.box(x, bottom + height / 2, z, width - .022, height - .024, depth - .024, pages, 0, yaw)
    for (const y of [bottom + .008, bottom + height - .007]) {
      a.box(x, y, z, width, .015, depth, cover, 0, yaw)
    }
    const front = point(0, depth / 2 - .006, bottom + height / 2)
    a.box(...front, width, height * .89, .029, cover, 0, yaw)
    for (const u of [-.34, -.27, .29, .34]) {
      const p = point(u * width, depth / 2 + .009, bottom + height / 2)
      a.box(...p, .009, height * .88, .005, 'brass', 0, yaw)
    }
    for (const s of [-1, 1]) {
      const p1 = point(s * (width / 2 - .032), 0, bottom + height + .002)
      a.box(...p1, .007, .0035, depth - .063, 'brass', 0, yaw)
      const p2 = point(0, s * (depth / 2 - .032), bottom + height + .002)
      a.box(...p2, width - .063, .0035, .006, 'brass', 0, yaw)
    }
    a.box(x, bottom + height + .003, z, width * .22, .0025, depth * .17, cover, 0, yaw + Math.PI * .25)
    a.torus(x, bottom + height + .005, z, .035, .0028, 'brass', -Math.PI / 2)
  }
  const tableTop = -2.316
  book(-2.35, tableTop, -.88, .58, .388, .105, -.065, 'cordovan')
  book(-2.362, tableTop + .107, -.91, .53, .35, .079, .102, wineBook)
  book(-2.32, tableTop + .19, -.89, .435, .285, .062, -.104, blueBook)

  const folio = a.canvasMat('furniture-writing-folio', 256, 160, (ctx: CanvasRenderingContext2D, w: number, h: number) => {
    const g = ctx.createLinearGradient(0, 0, w, h)
    g.addColorStop(0, '#b69b70')
    g.addColorStop(.35, '#e2cba2')
    g.addColorStop(.9, '#caaf83')
    g.addColorStop(1, '#ab8f64')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, w, h)
    ctx.strokeStyle = '#6d604b'
    ctx.lineWidth = 1
    ctx.strokeRect(8.5, 8.5, w - 17, h - 17)
    ctx.strokeRect(11.5, 11.5, w - 23, h - 23)
    ctx.translate(70, 79)
    for (const r of [22, 38, 44]) {
      ctx.beginPath()
      ctx.arc(0, 0, r, 0, tau)
      ctx.stroke()
    }
    for (let i = 0; i < 16; i++) {
      ctx.rotate(tau / 16)
      ctx.beginPath()
      ctx.moveTo(0, -42)
      ctx.lineTo(0, i % 4 ? -37 : -28)
      ctx.stroke()
    }
    for (let i = 0; i < 6; i++) {
      ctx.rotate(tau / 6)
      ctx.beginPath()
      ctx.moveTo(0, 0)
      ctx.lineTo(0, 21)
      ctx.lineTo(17.8, 31)
      ctx.stroke()
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.save()
    ctx.translate(177,79)
    ctx.strokeStyle='#65574a'
    for(const angle of [-.55,.55]){
      ctx.beginPath();ctx.ellipse(0,0,44,15,angle,0,tau);ctx.stroke()
    }
    for(const radius of [13,19,39]){
      ctx.beginPath();ctx.arc(0,0,radius,0,tau);ctx.stroke()
    }
    const platePoints=[[41,-5],[10,18],[-32,-22]]
    for(const [x,y] of platePoints){
      ctx.fillStyle='#8a6a4d';ctx.beginPath();ctx.arc(x,y,3.1,0,tau);ctx.fill()
    }
    ctx.restore()
  })
  a.box(-.89, tableTop + .008, -.963, .63, .009, .407, 'parchment', 0, -.19)
  a.box(-.88, tableTop + .019, -.978, .63, .009, .401, folio, 0, -.109)
  a.cyl(-.62, tableTop + .032, -.833, .049, .052, .011, wax, 12)
  a.torus(-.62, tableTop + .04, -.833, .032, .003, 'burgundy', -Math.PI / 2)
  const inkX = -.72, inkZ = -1.36
  roundedSlab(inkX, tableTop + .029, inkZ, .273, .202, .052, .027, 'walnut')
  roundedSlab(inkX, tableTop + .057, inkZ, .248, .177, .014, .024, 'brass')
  a.lathe(inkX, tableTop + .062, inkZ, [[0, 0], [.066, 0], [.083,.021], [.078,.088], [.045,.110], [.041,.138], [.052,.145], [.052,.157], [.040,.164], [.028,.155]], cobaltGlass, 8)
  a.torus(inkX, tableTop + .216, inkZ, .043, .008, 'brass', -Math.PI / 2)
  const featherBase: FurnPoint = [inkX, tableTop + .197, inkZ]
  const featherEnd: FurnPoint = [inkX + .20, tableTop + .612, inkZ - .049]
  a.rod(featherBase, featherEnd, .0042, 'gild', .0025)
  const featherPositions: number[] = [], featherUVs: number[] = [], featherIndices: number[] = []
  for (let i = 0; i <= 16; i++) {
    const t = i / 16
    const q = .24 + .76 * t
    const x = featherBase[0] * (1 - q) + featherEnd[0] * q
    const y = featherBase[1] * (1 - q) + featherEnd[1] * q
    const z = featherBase[2] * (1 - q) + featherEnd[2] * q
    const wid = Math.sin(t * Math.PI) ** .65 * .052
    const undercut = i === 4 || i === 11 || i === 13 ? .43 : 1
    featherPositions.push(x - wid * undercut, y + wid * .66, z - .006, x, y, z + .005, x + .70 * wid, y - .52 * wid, z - .003)
    featherUVs.push(0, t, .55, t, 1, t)
    if (i) {
      const p = i * 3
      featherIndices.push(p - 3, p - 2, p + 1, p - 3, p + 1, p, p - 2, p - 1, p + 2, p - 2, p + 2, p + 1)
    }
  }
  const featherGeo = new T.BufferGeometry()
  featherGeo.setAttribute('position', new T.Float32BufferAttribute(featherPositions, 3))
  featherGeo.setAttribute('uv', new T.Float32BufferAttribute(featherUVs, 2))
  featherGeo.setIndex(featherIndices)
  featherGeo.computeVertexNormals()
  a.mesh(featherGeo, plumage)

  const lampX = -1.47, lampZ = -1.43
  a.lathe(lampX, tableTop, lampZ, [[0,0], [.157,0], [.169,.014], [.169,.031], [.157,.044], [.149,.057], [.146,.076], [.119,.081], [.103,.106], [.083,.114], [.079,.124], [.079,.140], [.053,.150], [.051,.193], [.056,.201], [0,.204]], 'brass', 20)
  a.lathe(lampX, tableTop + .191, lampZ, [[.045,0], [.079,.013], [.099,.039], [.108,.079], [.103,.113], [.085,.146], [.057,.168], [.047,.188], [0,.188]], cobaltGlass, 18)
  a.lathe(lampX, tableTop + .364, lampZ, [[.040,0], [.063,.008], [.062,.026], [.037,.036], [.032,.101], [.047,.113], [.063,.127], [.060,.149], [.041,.157], [.034,.244], [0,.248]], 'brass', 16)
  for (let i = 0; i < 3; i++) {
    const angle = i * tau / 3 + .4
    const p = (r: number, h: number): FurnPoint => [lampX + Math.cos(angle) * r, tableTop + h, lampZ + Math.sin(angle) * r]
    taperedPath([p(.042,.474),p(.101,.465),p(.182,.493),p(.233,.549),p(.286,.584)], [.009,.009,.008,.007,.007], 'brass', 6)
  }
  const shadeProfile = [[.279,.584, .030], [.302,.599,.029], [.295,.626,.024], [.248,.666,.018], [.216,.718,.014], [.201,.760,.011], [.165,.814,.008], [.108,.842,.004], [.073,.846,0]]
  const shadeVertices: number[] = [], shadeUVs: number[] = [], shadeIndices: number[] = []
  const shadeSides = 48
  for (let i = 0; i < shadeProfile.length; i++) {
    const [radius, h, ridge] = shadeProfile[i]
    for (let j = 0; j <= shadeSides; j++) {
      const u = j / shadeSides
      const angle = u * tau
      const scallop = (.5 + .5 * Math.cos(12 * angle)) * ridge
      shadeVertices.push(Math.sin(angle) * (radius + scallop), h - (i < 2 ? scallop * .26 : 0), Math.cos(angle) * (radius + scallop))
      shadeUVs.push(u, i / (shadeProfile.length - 1))
      if (i && j) {
        const p = i * (shadeSides + 1) + j
        shadeIndices.push(p - shadeSides - 2, p - shadeSides - 1, p, p - shadeSides - 2, p, p - 1)
      }
    }
  }
  const shadeGeometry = new T.BufferGeometry()
  shadeGeometry.setAttribute('position', new T.Float32BufferAttribute(shadeVertices, 3))
  shadeGeometry.setAttribute('uv', new T.Float32BufferAttribute(shadeUVs, 2))
  shadeGeometry.setIndex(shadeIndices)
  shadeGeometry.computeVertexNormals()
  a.mesh(shadeGeometry, warmGlass, lampX, tableTop, lampZ)
  a.torus(lampX, tableTop + .595, lampZ, .308, .009, 'brass', -Math.PI / 2)
  a.torus(lampX, tableTop + .847, lampZ, .077, .008, 'brass', -Math.PI / 2)
  a.lathe(lampX, tableTop + .837, lampZ, [[.063,0], [.060,.036], [.047,.085], [.046,.176], [.050,.184], [.049,.192], [.041,.192]], chimney, 14)
  a.torus(lampX, tableTop + 1.029, lampZ, .046, .0038, 'brass', -Math.PI / 2)
  a.rod([lampX + .047, tableTop + .473, lampZ], [lampX + .128, tableTop + .474, lampZ], .007, 'brass')
  a.cyl(lampX + .128, tableTop + .474, lampZ, .026, .026, .011, 'ebony', 12, 0, 0, Math.PI / 2)

  const chart = a.canvasMat('furniture-celestial-globe', 768, 384, (ctx: CanvasRenderingContext2D, w: number, h: number) => {
    const rand = seeded(1863)
    const pos = (lon: number, lat: number): MapPoint => [(lon + 180) / 360 * w, (90 - lat) / 180 * h]
    ctx.fillStyle = '#75869e'
    ctx.fillRect(0, 0, w, h)
    const coast: MapPoint[][] = [
      [[-168,66],[-158,70],[-143,70],[-138,68],[-129,70],[-118,68],[-114,73],[-96,73],[-91,69],[-81,72],[-77,69],[-81,62],[-87,59],[-86,54],[-81,53],[-77,55],[-78,61],[-70,61],[-67,58],[-60,54],[-56,51],[-58,48],[-65,48],[-65,45],[-69,44],[-70,41],[-74,40],[-76,35],[-80,32],[-82,29],[-80,25],[-83,26],[-85,30],[-90,29],[-94,29],[-97,25],[-98,21],[-94,18],[-91,18],[-90,21],[-86,22],[-87,18],[-83,16],[-84,11],[-80,9],[-78,8],[-80,7],[-84,9],[-89,14],[-94,16],[-99,16],[-104,19],[-107,23],[-109,26],[-114,31],[-112,28],[-110,25],[-110,23],[-113,25],[-116,31],[-118,33],[-122,36],[-124,41],[-124,47],[-128,51],[-132,54],[-136,58],[-143,60],[-149,60],[-153,58],[-161,56],[-164,58],[-160,61],[-164,63]],
      [[-81,12],[-77,12],[-72,11],[-71,12],[-62,11],[-58,8],[-51,4],[-50,1],[-45,-2],[-37,-4],[-35,-7],[-37,-14],[-39,-19],[-41,-22],[-46,-25],[-49,-28],[-51,-32],[-56,-35],[-57,-38],[-61,-40],[-64,-41],[-65,-46],[-67,-49],[-68,-53],[-72,-54],[-74,-50],[-75,-43],[-73,-37],[-72,-32],[-71,-24],[-75,-16],[-78,-11],[-81,-5],[-80,0],[-78,4]],
      [[-53,60],[-48,64],[-43,65],[-39,70],[-29,73],[-23,77],[-19,81],[-31,83],[-52,83],[-62,81],[-68,77],[-64,72],[-58,69]],
      [[-11,36],[-9,42],[-2,44],[-5,48],[-1,49],[2,51],[7,53],[9,54],[9,58],[13,57],[12,55],[18,55],[21,59],[24,60],[25,66],[21,66],[18,62],[13,58],[7,58],[5,61],[7,65],[13,69],[23,71],[31,71],[36,68],[43,67],[47,68],[58,69],[67,68],[75,72],[84,73],[95,77],[107,76],[113,73],[125,73],[136,71],[149,71],[154,68],[165,69],[174,67],[178,65],[179,61],[172,59],[163,60],[162,54],[157,51],[155,54],[157,60],[150,60],[144,58],[137,54],[141,50],[141,46],[137,45],[135,41],[130,42],[129,38],[129,35],[126,35],[125,38],[120,39],[122,37],[120,34],[121,31],[119,26],[116,23],[110,21],[108,21],[106,16],[109,12],[105,9],[101,13],[100,7],[103,3],[102,1],[98,8],[97,14],[94,17],[92,21],[88,22],[84,19],[81,15],[78,8],[76,10],[73,17],[72,21],[68,24],[63,25],[58,25],[56,26],[55,24],[58,21],[54,17],[46,14],[43,12],[39,18],[36,23],[34,27],[32,30],[35,33],[35,36],[33,36],[31,36],[28,36],[26,39],[24,40],[24,37],[22,36],[20,40],[17,41],[15,45],[12,45],[16,40],[17,38],[15,37],[13,41],[10,43],[6,43],[4,43],[3,40],[-1,37],[-7,36]],
      [[-17,15],[-16,21],[-13,26],[-10,30],[-7,34],[-3,35],[1,36],[7,37],[11,36],[12,33],[19,30],[22,32],[28,31],[32,31],[33,27],[36,23],[41,15],[44,11],[50,12],[51,11],[49,6],[45,1],[42,-2],[39,-6],[40,-12],[37,-17],[35,-19],[35,-23],[32,-26],[29,-31],[25,-34],[20,-35],[17,-31],[15,-26],[14,-19],[12,-17],[13,-12],[12,-7],[9,-4],[9,3],[6,5],[2,6],[-2,5],[-6,5],[-9,5],[-12,8],[-14,10]],
      [[112,-22],[115,-20],[119,-20],[123,-16],[128,-14],[130,-12],[135,-12],[137,-16],[141,-17],[143,-11],[145,-14],[146,-19],[149,-21],[153,-27],[153,-31],[150,-36],[145,-39],[140,-38],[138,-35],[135,-35],[132,-32],[126,-33],[123,-34],[116,-35],[114,-31]],
      [[166,-45],[169,-44],[172,-40],[175,-37],[178,-38],[176,-42],[173,-43],[169,-47]],
      [[-9,50],[-5,50],[1,52],[-1,54],[-2,56],[-3,58],[-6,58],[-6,56],[-4,55],[-5,52]],
      [[-10,52],[-7,52],[-6,55],[-8,55]], [[-24,64],[-18,63],[-13,65],[-17,67],[-22,66]],
      [[46,-25],[49,-21],[50,-14],[48,-13],[45,-18],[44,-23]],
      [[131,34],[134,34],[136,36],[139,36],[141,41],[142,44],[145,44],[144,42],[141,39],[141,36],[138,34],[134,33]], 
      [[96,5],[104,-2],[105,-5],[101,-3]],[[108,-7],[114,-8],[115,-9],[108,-8]],[[109,1],[111,4],[115,6],[119,4],[117,0],[115,-3],[110,-2]],[[133,-4],[141,-4],[151,-10],[145,-9],[138,-6]],
      [[-83,22],[-78,22],[-74,20],[-79,20]], [[-73,19],[-68,18],[-70,20]],
      [[-126,73],[-120,76],[-109,75],[-114,72]], [[-94,74],[-84,78],[-78,77],[-84,73]], [[-81,73],[-75,76],[-66,70],[-64,65],[-68,63],[-72,68]]
    ]
    for (let i = 0; i < 14000; i++) {
      const x = rand() * w, y = rand() * h
      ctx.fillStyle = rand() < .55 ? 'rgba(40,43,65,.14)' : 'rgba(205,199,155,.19)'
      ctx.fillRect(x, y, .65 + rand() * 1.25, .7)
    }
    coast.forEach((outline, index) => {
      ctx.beginPath()
      outline.forEach(([lon, lat], j) => {
        const [x,y] = pos(lon, lat)
        if (j === 0) ctx.moveTo(x,y)
        else ctx.lineTo(x,y)
      })
      ctx.closePath()
      ctx.lineJoin = 'round'
      ctx.strokeStyle = '#4d6080'
      ctx.lineWidth = 5
      ctx.stroke()
      ctx.strokeStyle = '#c5bbad'
      ctx.lineWidth = 3.8
      ctx.stroke()
      ctx.fillStyle = ['#c9af74','#c6a16a','#d5c194','#cbac73','#c3a16e'][index % 5]
      ctx.fill()
      ctx.strokeStyle = '#796e50'
      ctx.lineWidth = .85
      ctx.stroke()
      ctx.save()
      ctx.clip()
      ctx.strokeStyle = 'rgba(112,92,58,.32)'
      ctx.lineWidth = .8
      const coords = outline.map(([lon,lat]) => pos(lon, lat))
      const xs = coords.map(p => p[0]), ys = coords.map(p => p[1])
      for (let i = 0; i < (index < 6 ? 220 : 16); i++) {
        const x = Math.min(...xs) + rand() * (Math.max(...xs) - Math.min(...xs))
        const y = Math.min(...ys) + rand() * (Math.max(...ys) - Math.min(...ys))
        ctx.beginPath()
        ctx.moveTo(x-2,y+1)
        ctx.lineTo(x, y-rand()*2-1)
        ctx.lineTo(x+2, y+1)
        ctx.stroke()
      }
      ctx.restore()
    })
    for (let lon = -180; lon <= 180; lon += 15) {
      const [x] = pos(lon, 0)
      ctx.strokeStyle = lon % 45 ? 'rgba(60,64,85,.30)' : 'rgba(54,55,75,.49)'
      ctx.lineWidth = lon % 45 ? .55 : .95
      ctx.beginPath()
      ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke()
    }
    for (let lat = -75; lat <= 75; lat += 15) {
      const y = pos(0,lat)[1]
      ctx.lineWidth = lat ? .65 : 1.8
      ctx.strokeStyle = lat ? 'rgba(77,72,53,.38)' : '#806844'
      ctx.beginPath()
      ctx.moveTo(0,y); ctx.lineTo(w,y); ctx.stroke()
    }
    const [roseX,roseY]=pos(-142,-29)
    ctx.save();ctx.translate(roseX,roseY)
    ctx.strokeStyle='#857451';ctx.lineWidth=.85
    ctx.beginPath();ctx.arc(0,0,11,0,tau);ctx.stroke()
    for(let i=0;i<8;i++){
      ctx.rotate(tau/8)
      ctx.fillStyle=i%2?'#ac925f':'#6a5c4a'
      ctx.beginPath();ctx.moveTo(0,i%2?-10:-16);ctx.lineTo(2.6,-1.3);ctx.lineTo(0,-3.4);ctx.lineTo(-2.6,-1.3);ctx.closePath();ctx.fill()
    }
    ctx.restore()
    for (let i = 0; i < 4200; i++) {
      ctx.fillStyle = rand() < .5 ? 'rgba(123,85,44,.11)' : 'rgba(237,214,169,.13)'
      ctx.fillRect(rand()*w,rand()*h, rand()*1.4+.4, rand()*1.4+.4)
    }
  })

  const gx = 1.92, gz = -1.93, globeY = -2.00, globeRadius = .438
  a.lathe(gx, floor + .028, gz, [[.09,0],[.125,.014],[.126,.049],[.103,.067],[.091,.100],[.098,.141],[.131,.165],[.142,.200],[.134,.235],[.070,.271],[.056,.311],[.060,.337],[.077,.360],[.077,.387],[.066,.401],[.062,.53],[.089,.574],[.092,.605],[.067,.638],[.055,.692],[.066,.76],[.122,.846],[.131,.883],[.117,.915],[.135,.951],[0,.963]], 'walnut', 16)
  for (const [height, radius] of [[.194,.14],[.386,.078],[.596,.094],[.903,.122]]) {
    a.cyl(gx, floor + .028 + height, gz, radius, radius, .015, 'brass', 16)
  }
  for (let i = 0; i < 3; i++) {
    const theta = i * tau / 3 + .53
    const p = (r: number, y: number): FurnPoint => [gx + Math.cos(theta) * r, floor + y, gz + Math.sin(theta) * r]
    taperedPath([p(.063,.225),p(.14,.185),p(.243,.162),p(.303,.057),p(.340,.038)], [.059,.052,.044,.030,.025], 'walnut', 10)
    a.ball(...p(.343,.039), .054, .034, .048, 'brass', 10)
    taperedPath([p(.093,.817),p(.191,.879),p(.338,1.014),p(.439,1.210),p(.496,1.411)], [.037,.039,.033,.024,.022], 'walnut', 9)
    a.ball(...p(.498,1.424), .031, .028, .032, 'gild', 9)
  }
  const sphere = new T.SphereGeometry(globeRadius, 32, 20)
  sphere.rotateY(-1.54)
  sphere.rotateZ(-.35)
  a.mesh(sphere, chart, gx, globeY, gz)
  const meridianYaw = .41
  a.torus(gx, globeY, gz, .468, .019, 'brass', 0, meridianYaw, -.32)
  a.torus(gx, globeY, gz, .48, .006, 'gild', 0, meridianYaw, -.32)
  a.torus(gx, globeY - .164, gz, .504, .027, 'walnut', -Math.PI / 2)
  a.torus(gx, globeY - .153, gz, .516, .007, 'brass', -Math.PI / 2)
  a.torus(gx, globeY - .145, gz, .486, .006, 'gild', -Math.PI / 2)
  for (let i = 0; i < 24; i++) {
    const angle = i * tau / 24
    const inner = i % 3 ? .491 : .482, outer = .516
    a.rod([gx + inner * Math.sin(angle), globeY - .139, gz + inner * Math.cos(angle)], [gx + outer * Math.sin(angle), globeY - .139, gz + outer * Math.cos(angle)], .0027, 'brass', .0027, 5)
  }
  const axis = new T.Vector3(Math.sin(.35), Math.cos(.35), 0)
  for (const sign of [-1,1]) {
    const start: FurnPoint = [gx + axis.x * .428 * sign, globeY + axis.y * .428 * sign, gz]
    const end: FurnPoint = [gx + axis.x * .504 * sign, globeY + axis.y * .504 * sign, gz]
    a.rod(start, end, .019, 'brass', .014)
    a.ball(...end, .025, .028, .025, 'gild', 10)
  }

  const oxblood = a.canvasMat('furniture-oxblood-hide', 256, 256, (ctx: CanvasRenderingContext2D, w: number, h: number) => {
    const rand = seeded(6514)
    const g = ctx.createRadialGradient(w*.47,h*.3,w*.05,w*.58,h*.59,w*.8)
    g.addColorStop(0, '#87493e')
    g.addColorStop(.57, '#773c36')
    g.addColorStop(1, '#4e282c')
    ctx.fillStyle = g
    ctx.fillRect(0,0,w,h)
    for (let i=0; i<16000; i++) {
      ctx.fillStyle = rand() < .38 ? 'rgba(209,153,109,.16)' : 'rgba(56,26,31,.20)'
      ctx.fillRect(rand()*w, rand()*h, rand()*1.6+.45, .75)
    }
  })
  const piping = a.material('furniture-worn-piping', {color: 0x885244})
  const buttonLeather = a.material('furniture-tuft-buttons', {color: 0x592c2b})
  const chairX = 1.96, chairZ = .20, chairYaw = -.50
  const cp = (x: number,y: number,z: number): FurnPoint => [chairX + x * Math.cos(chairYaw) + z * Math.sin(chairYaw),floor + y,chairZ - x * Math.sin(chairYaw) + z * Math.cos(chairYaw)]
  function chairPath(points: FurnPoint[], radii: number[], mat: Finish, sides=8) {
    taperedPath(points.map(p => cp(...p)), radii, mat, sides)
  }
  function chairSeat(y: number, width: number, depth: number, thick: number, mat: Finish) {
    const profile = [[.82,-.5],[.94,-.45],[.99,-.26],[1,.05],[.96,.33],[.89,.46],[.67,.5],[.15,.504],[.002,.505]]
    const segments=32, verts:number[]=[], uv:number[]=[], indices:number[]=[]
    for (let i=0; i<profile.length; i++) {
      for (let j=0; j<=segments; j++) {
        const angle = j / segments * tau
        const sn = Math.sin(angle), cs = Math.cos(angle)
        const x = Math.sign(sn) * Math.abs(sn) ** .43 * width / 2 * profile[i][0]
        const z = Math.sign(cs) * Math.abs(cs) ** .49 * depth / 2 * profile[i][0]
        verts.push(x, y + thick * profile[i][1], z+.035)
        uv.push(.5+x/width, .5+z/depth)
        if (i && j) {
          const p = i*(segments+1)+j
          indices.push(p-segments-2,p-segments-1,p,p-segments-2,p,p-1)
        }
      }
    }
    const geo = new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(verts,3))
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    geo.setIndex(indices)
    geo.computeVertexNormals()
    a.mesh(geo,mat,chairX,floor,chairZ,0,chairYaw)
  }
  chairSeat(.635, .952, .866, .179, oxblood)
  chairSeat(.505, .951, .872, .113, 'walnut')
  const buttons: MapPoint[] = []
  for (let row=0; row<4; row++) {
    const us = row % 2 ? [-.54,0,.54] : [-.73,-.27,.27,.73]
    for (const u of us) buttons.push([u,.26+row*.176])
  }
  const pleats: [MapPoint,MapPoint][] = []
  for (const lower of buttons) {
    for (const higher of buttons) {
      if (Math.abs(higher[1]-lower[1]-.176)<.0001 && Math.abs(higher[0]-lower[0])<.32) pleats.push([lower,higher])
    }
  }
  const tuftedLeather = a.canvasMat('furniture-diamond-tufts',384,384,(ctx: CanvasRenderingContext2D,w: number,h: number) => {
    ctx.drawImage(oxblood.map.image,0,0,w,h)
    function strokePleat(from: MapPoint,to: MapPoint,dy: number,width: number,color: string) {
      const [x1,y1]=[(from[0]+1)*w/2,(1-from[1])*h+dy]
      const [x2,y2]=[(to[0]+1)*w/2,(1-to[1])*h+dy]
      ctx.strokeStyle=color
      ctx.lineWidth=width
      ctx.beginPath()
      ctx.moveTo(x1,y1)
      ctx.bezierCurveTo(x1+(x2-x1)*.37,y1+(y2-y1)*.26,x1+(x2-x1)*.71,y1+(y2-y1)*.74,x2,y2)
      ctx.stroke()
    }
    ctx.lineCap='round'
    for (const [p,q] of pleats) {
      strokePleat(p,q,1.5,5.5,'rgba(63,26,28,.19)')
      strokePleat(p,q,1.0,2.0,'rgba(57,22,26,.43)')
      strokePleat(p,q,-1.4,1.2,'rgba(181,103,77,.43)')
    }
    for (const [u,t] of buttons) {
      const x=(u+1)*w/2,y=(1-t)*h
      const shade=ctx.createRadialGradient(x,y,0,x,y,14)
      shade.addColorStop(0,'rgba(41,17,22,.62)')
      shade.addColorStop(.5,'rgba(59,21,29,.26)')
      shade.addColorStop(1,'rgba(66,27,30,0)')
      ctx.fillStyle=shade
      ctx.fillRect(x-14,y-14,28,28)
    }
  })
  function back(u: number,t: number): FurnPoint {
    const width = .411 + .076*Math.sin(t*Math.PI*.91) - .038*t*t
    const x = u * width
    const y = .64 + t*(.905 + .093*(1-u*u)**2)
    const depth = .146*Math.pow(Math.max(0,1-u*u),.61)*(.72+.28*Math.sin(t*Math.PI)) + .039
    let z = -.310-.24*t + depth
    for (const [bu,bt] of buttons) {
      const du=(u-bu)*width, dt=(t-bt)*.91
      z -= .041 * Math.exp(-(du*du/.0040 + dt*dt/.0032))
    }
    for (const [lo,hi] of pleats) {
      const dx=(hi[0]-lo[0])*width, dy=(hi[1]-lo[1])*.94
      const px=(u-lo[0])*width, py=(t-lo[1])*.94
      const f=(px*dx+py*dy)/(dx*dx+dy*dy)
      if (f>0 && f<1) z-=.012*Math.exp(-((px-dx*f)**2+(py-dy*f)**2)/.00032)*Math.sin(Math.PI*f)
    }
    return [x,y,z]
  }
  const backPos:number[]=[], backUv:number[]=[], backIndices:number[]=[]
  const cols=30, rows=24
  for (let pass=0; pass<2; pass++) {
    const offset=backPos.length/3
    for (let i=0; i<=rows; i++) {
      for (let j=0; j<=cols; j++) {
        const u=j/cols*2-1, t=i/rows
        const p=back(u,t)
        if (pass) p[2] = -.355-.24*t-.025*(1-u*u)
        backPos.push(...p)
        backUv.push(j/cols,t)
        if (i && j) {
          const v = offset+i*(cols+1)+j
          if (pass) backIndices.push(v-cols-2,v,v-cols-1,v-cols-2,v-1,v)
          else backIndices.push(v-cols-2,v-cols-1,v,v-cols-2,v,v-1)
        }
      }
    }
  }
  const layer=(cols+1)*(rows+1)
  const border:number[]=[]
  for (let j=0;j<=cols;j++) border.push(j)
  for (let i=1;i<=rows;i++) border.push(i*(cols+1)+cols)
  for (let j=cols-1;j>=0;j--) border.push(rows*(cols+1)+j)
  for (let i=rows-1;i>0;i--) border.push(i*(cols+1))
  border.forEach((vi,i) => {
    const vj=border[(i+1)%border.length]
    backIndices.push(vi,vi+layer,vj+layer,vi,vj+layer,vj)
  })
  const chairBack = new T.BufferGeometry()
  chairBack.setAttribute('position',new T.Float32BufferAttribute(backPos,3))
  chairBack.setAttribute('uv',new T.Float32BufferAttribute(backUv,2))
  chairBack.setIndex(backIndices)
  chairBack.computeVertexNormals()
  a.mesh(chairBack,tuftedLeather,chairX,floor,chairZ,0,chairYaw)
  for (const sign of [-1,1]) {
    const edge: FurnPoint[] = [.02,.25,.52,.78,.99].map(t => {
      const p = back(sign,t)
      return [p[0]+.017*sign,p[1],p[2]-.009] as FurnPoint
    })
    chairPath(edge, [.043,.036,.042,.043,.034], 'walnut',10)
    const welt: FurnPoint[] = [.04,.24,.5,.78,.98].map(t => {
      const p = back(sign*.938,t)
      return [p[0],p[1],p[2]+.002] as FurnPoint
    })
    chairPath(welt,[.008,.008,.008,.008,.007],piping,6)
    for (let i=0;i<12;i++) {
      const p=back(sign*.964,.07+i*.077)
      a.ball(...cp(p[0],p[1],p[2]+.004),.009,.009,.007,'brass',7)
    }
  }
  const crest: FurnPoint[] = [-1,-.76,-.45,-.16,0,.16,.45,.76,1].map(u => {
    const p=back(u,.995)
    return [p[0],p[1]+.022+(1-u*u)**6*.018,p[2]-.028] as FurnPoint
  })
  chairPath(crest,[.035,.050,.039,.043,.052,.043,.039,.05,.035],'walnut',10)
  const upper: FurnPoint[] = [-.95,-.72,-.45,0,.45,.72,.95].map(u => {
    const p=back(u,.997)
    return [p[0],p[1]+.043+(1-u*u)**6*.014,p[2]-.001] as FurnPoint
  })
  chairPath(upper,[.008,.007,.008,.014,.008,.007,.008],'oak',7)
  for (const [u,t] of buttons) {
    const p=back(u,t)
    a.ball(...cp(p[0],p[1],p[2]+.006),.017,.015,.011,buttonLeather,8)
  }
  for (const sign of [-1,1]) {
    const s=sign
    chairPath([[.418*s,.71,-.224],[.477*s,.885,-.268],[.507*s,.963,-.144],[.518*s,.959,.040],[.521*s,.935,.238],[.506*s,.910,.339]], [.057,.088,.086,.078,.083,.068],oxblood,12)
    chairPath([[.410*s,.677,-.24],[.456*s,.832,-.194],[.488*s,.865,.03],[.486*s,.845,.266],[.483*s,.850,.335]], [.040,.038,.031,.032,.045],'walnut',9)
    chairPath([[.392*s,.480,.281],[.420*s,.616,.340],[.446*s,.719,.307],[.464*s,.818,.315],[.494*s,.881,.326]], [.045,.035,.033,.043,.037],'walnut',10)
    const p=cp(.512*s,.897,.356)
    a.ball(...p,.061,.064,.051,oxblood,12)
    for (let i=0;i<6;i++) {
      const w=cp(.517*s,.895+.016*Math.sin(i*.51),.270-i*.062)
      a.ball(...w,.008,.008,.008,'brass',7)
    }
    chairPath([[.368*s,.497,.353],[.391*s,.397,.371],[.374*s,.263,.333],[.352*s,.146,.317],[.380*s,.067,.359],[.404*s,.041,.388]], [.063,.065,.042,.030,.030,.033],'walnut',10)
    chairPath([[.358*s,.492,-.287],[.375*s,.377,-.291],[.366*s,.180,-.346],[.393*s,.046,-.396]], [.060,.057,.035,.031],'walnut',10)
    a.ball(...cp(.411*s,.034,.393),.055,.030,.047,'brass',9)
    a.ball(...cp(.395*s,.032,-.397),.039,.028,.038,'brass',9)
    chairPath([[.348*s,.477,.404],[.266*s,.452,.427],[.134*s,.466,.434],[0,.456,.435]], [.023,.020,.019,.018],'oak',7)
  }
}
