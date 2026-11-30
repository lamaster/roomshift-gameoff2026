import {clockHands} from './chapter-clock'
import {emboss,enamelIndices} from './insignia'

type Paint = CanvasRenderingContext2D
type Pigment = string | CanvasGradient
type Point = [number, number, number]

function randomSequence(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}

function linear(ctx: Paint, x1: number, y1: number, x2: number, y2: number, stops: [number, string][]) {
  const gradient = ctx.createLinearGradient(x1, y1, x2, y2)
  for (const [at, color] of stops) gradient.addColorStop(at, color)
  return gradient
}

function radial(ctx: Paint, x: number, y: number, r: number, stops: [number, string][]) {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, r)
  for (const [at, color] of stops) gradient.addColorStop(at, color)
  return gradient
}

function fill(ctx: Paint, path: string, pigment: Pigment) {
  ctx.fillStyle = pigment
  ctx.fill(new Path2D(path))
}

function stroke(ctx: Paint, path: string, pigment: Pigment, width: number) {
  ctx.strokeStyle = pigment
  ctx.lineWidth = width
  ctx.stroke(new Path2D(path))
}

function ellipse(ctx: Paint, x: number, y: number, rx: number, ry: number, pigment: Pigment, angle = 0) {
  ctx.fillStyle = pigment
  ctx.beginPath()
  ctx.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2)
  ctx.fill()
}

export function paintVesperPortrait(ctx: Paint, width: number, height: number) {
  ctx.save()
  ctx.scale(width / 400, height / 520)
  const random = randomSequence(18411)
  ctx.lineJoin = 'round'
  ctx.lineCap = 'round'
  ctx.fillStyle = linear(ctx, 0, 0, 400, 520, [[0, '#6b5133'], [.19, '#423b2d'], [.5, '#343329'], [.8, '#211f1c'], [1, '#151617']])
  ctx.fillRect(0, 0, 400, 520)
  const backdrop = radial(ctx, 197, 154, 251, [[0, 'rgba(199,153,90,.52)'], [.76, 'rgba(77,67,40,.13)'], [1, 'rgba(0,0,0,0)']])
  ctx.fillStyle = backdrop
  ctx.fillRect(0, 0, 400, 520)

  ctx.save()
  ctx.strokeStyle = 'rgba(196,161,92,.19)'
  ctx.lineWidth = .95
  ctx.translate(385, 160)
  for (let r = 110; r < 235; r += 37) {
    ctx.beginPath()
    ctx.arc(0, 0, r, 1.75, 4.6)
    ctx.stroke()
  }
  for (let i = 0; i <= 50; i++) {
    const angle = 2.08 + i * .041
    const radius = i % 5 ? 180 : 174
    ctx.beginPath()
    ctx.moveTo(Math.cos(angle) * 188, Math.sin(angle) * 188)
    ctx.lineTo(Math.cos(angle) * radius, Math.sin(angle) * radius)
    ctx.stroke()
  }
  ctx.restore()
  for (let k = 0; k < 520; k++) {
    const x = random() * 408
    const y = random() * 520
    ctx.strokeStyle = random() < .58 ? 'rgba(211,165,97,.052)' : 'rgba(26,19,26,.075)'
    ctx.lineWidth = 1 + random() * 8
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.quadraticCurveTo(x - 7, y + 7, x - 6 - random() * 26, y + 11 + random() * 13)
    ctx.stroke()
  }
  const coat = 'M8 528 Q20 428 39 367 Q49 335 99 312 L142 293 Q151 281 150 270 L160 250 L245 247 L256 276 L292 298 Q351 306 376 347 Q392 382 414 526 Z'
  fill(ctx, coat, linear(ctx, 42, 291, 359, 483, [[0, '#485066'], [.23, '#272c3b'], [.55, '#222638'], [.8, '#191b28'], [1, '#333448']]))
  fill(ctx, 'M159 248 C181 241 216 239 239 236 L237 259 Q241 277 254 283 L227 325 L178 307 L153 276 Z', linear(ctx, 160, 253, 230, 297, [[0, '#403829'], [.36, '#805e41'], [.75, '#a77b50'], [1, '#5b4833']]))
  fill(ctx, 'M148 263 Q161 275 182 284 L206 299 L194 325 Q170 307 145 292 L138 277 Z', linear(ctx, 142, 266, 193, 323, [[0, '#f1dcb1'], [.4, '#baad8c'], [1, '#776f5b']]))
  fill(ctx, 'M236 263 L246 260 Q252 268 255 283 L238 317 L231 293 Z', linear(ctx, 239, 267, 247, 309, [[0, '#e4cfa4'], [1, '#81745d']]))
  fill(ctx, 'M174 283 Q183 280 204 289 Q224 287 238 281 L240 296 Q233 299 222 303 Q238 323 225 352 L202 339 Q207 319 205 309 Q189 310 179 304 Z', linear(ctx, 180, 282, 233, 343, [[0, '#594e43'], [.35, '#29292b'], [.56, '#463c37'], [.8, '#211f20'], [1, '#282825']]))
  fill(ctx, 'M144 275 Q150 294 177 320 L221 384 L202 400 Q152 353 106 331 L127 321 L113 313 Z', linear(ctx, 120, 283, 207, 389, [[0, '#51566a'], [.35, '#353c53'], [.66, '#262c3c'], [1, '#53576a']]))
  fill(ctx, 'M251 277 Q267 290 291 300 L310 318 L279 323 L288 335 Q257 353 221 389 L231 340 Z', linear(ctx, 253, 292, 273, 371, [[0, '#53586c'], [.57, '#30354a'], [1, '#232839']]))
  stroke(ctx, 'M144 280 Q158 310 181 336 L210 378 M252 284 Q247 331 230 354', '#77705a', 1.2)
  stroke(ctx, 'M285 408 Q317 395 342 390 M69 393 Q62 429 49 471', '#484a5a', 3.3)
  fill(ctx, 'M190 334 L213 349 L231 332 L223 381 Z', '#565762')
  for (let row = 0; row < 4; row++) {
    const y = 357 + row * 32
    ellipse(ctx, 214 - row * 2, y, 4.2, 3, '#282823', -.27)
    ellipse(ctx, 214 - row * 2 - 1, y - .8, 2.3, 1.3, '#a58a58', -.27)
  }
  stroke(ctx, 'M209 389 C227 419 261 430 293 396 M210 390 C234 423 260 427 291 398', '#9a8150', 1.15)

  ctx.save()
  ctx.clip(new Path2D(coat))
  ctx.fillStyle=radial(ctx,85,367,111,[[0,'rgba(137,139,157,.28)'],[.57,'rgba(107,113,133,.11)'],[1,'rgba(104,109,130,0)']])
  ctx.fillRect(0,275,227,238)
  fill(ctx,'M18 508 Q37 439 60 390 Q65 378 77 371 Q66 388 66 406 Q47 435 39 481 Z',linear(ctx,31,430,80,444,[[0,'rgba(29,32,44,.06)'],[.4,'rgba(124,129,147,.23)'],[.58,'rgba(66,72,95,.26)'],[1,'rgba(23,24,37,.10)']]))
  fill(ctx,'M297 314 Q350 321 369 351 Q384 380 388 418 Q374 382 365 375 Q353 363 337 354 Z',linear(ctx,323,324,381,385,[[0,'rgba(138,128,97,.23)'],[1,'rgba(212,185,127,0)']]))
  fill(ctx,'M93 462 Q113 452 140 440 Q119 458 112 475 L95 498 Q98 478 93 462 Z','rgba(75,80,101,.28)')
  stroke(ctx,'M252 360 Q256 355 259 352 M52 395 Q57 384 62 379 M310 410 Q320 406 329 404','rgba(171,152,113,.36)',1)
  ctx.restore()

  const head = 'M148 205 Q135 199 135 177 L140 158 Q140 122 153 102 C170 77 210 77 234 88 Q253 94 261 115 Q265 126 264 151 Q264 159 269 168 L272 175 L267 179 Q267 190 276 202 Q281 210 275 215 L265 218 Q266 225 263 230 Q261 240 256 243 Q255 254 245 260 Q225 273 204 266 Q177 258 164 243 Q154 233 152 219 Z'
  fill(ctx, head, linear(ctx, 146, 116, 273, 238, [[0, '#736046'], [.18, '#a8865d'], [.45, '#d6a36b'], [.69, '#c18d60'], [.84, '#906748'], [1, '#644d38']]))
  ctx.save()
  ctx.clip(new Path2D(head))
  ctx.fillStyle = radial(ctx, 199, 122, 78, [[0, '#e4c08b'], [.71, 'rgba(215,168,113,.28)'], [1, 'rgba(188,140,91,0)']])
  ctx.fillRect(120, 71, 176, 218)
  ctx.fillStyle = radial(ctx, 171, 204, 38, [[0, 'rgba(139,67,53,.6)'], [1, 'rgba(162,84,55,0)']])
  ctx.fillRect(127, 162, 109, 101)
  ctx.fillStyle = radial(ctx, 213, 202, 41, [[0, 'rgba(232,180,124,.72)'], [.7, 'rgba(189,111,67,.12)'], [1, 'rgba(189,111,67,0)']])
  ctx.fillRect(164, 157, 106, 104)
  fill(ctx, 'M164 150 C166 136 181 128 201 126 Q207 121 218 120 C199 136 184 137 173 157 L164 174 Z', 'rgba(132,105,70,.28)')
  fill(ctx, 'M169 189 Q185 174 205 176 L220 185 Q198 181 187 194 L175 207 Z', 'rgba(112,84,58,.31)')
  fill(ctx, 'M207 229 Q212 219 226 215 L243 214 L238 221 Q224 223 216 237 Z', 'rgba(135,84,56,.33)')
  fill(ctx, 'M245 150 Q258 151 266 156 L271 165 L265 175 Q258 164 247 165 Z', '#90714f')
  fill(ctx, 'M224 162 Q234 159 240 164 Q242 180 249 191 L259 205 Q256 210 244 209 L236 214 L231 212 Q238 198 234 187 Q230 176 224 162 Z', linear(ctx, 228, 178, 256, 200, [[0, '#98714c'], [.32, '#bf946a'], [.61, '#dcb485'], [.83, '#ddb080'], [1, '#b88961']]))
  fill(ctx, 'M240 211 Q244 205 249 205 Q254 203 259 206 L268 207 Q262 215 250 215 L247 212 L242 214 Z', '#805b40')
  stroke(ctx, 'M244 213 Q249 208 254 211', '#503e31', 1.6)
  fill(ctx, 'M184 163 Q193 151 210 151 Q224 150 230 157 L226 164 Q216 159 208 160 Q193 161 186 166 Z', linear(ctx, 186, 150, 221, 166, [[0, '#6a5a45'], [.51, '#736046'], [1, '#9e7b55']]))
  fill(ctx, 'M188 172 Q198 161 212 163 Q222 164 226 171 Q211 168 200 173 L193 176 Z', '#a7825c')
  fill(ctx, 'M195 173 Q205 164 219 171 Q209 176 196 174 Z', '#b9ae91')
  ellipse(ctx, 210, 170.9, 3.9, 3.55, '#505266')
  ellipse(ctx, 210.8, 170.8, 1.9, 2.65, '#2b2a34')
  ellipse(ctx, 209.3, 169.7, .86, .82, '#e6c797')
  stroke(ctx, 'M193 172 Q204 163 220 170 M219 170 L223 172', '#765c42', 1.4)
  stroke(ctx, 'M196 177 Q207 180 220 173', '#9d7956', 1.4)
  fill(ctx, 'M249 167 Q255 161 263 164 L267 169 L261 168 L254 171 Z', '#a48360')
  fill(ctx, 'M252 170 Q258 165 264 169 Q260 172 253 172 Z', '#bca98a')
  ellipse(ctx, 259.6, 169.1, 2.35, 2.7, '#4d5062')
  ellipse(ctx, 260, 169.4, 1.2, 1.9, '#2c2a38')
  stroke(ctx, 'M252 170 Q257 164 265 168', '#715640', 1.55)
  fill(ctx, 'M200 251 Q223 264 240 256 Q247 253 253 245 L250 256 Q241 268 223 270 Q205 269 195 260 Z', 'rgba(102,79,53,.50)')
  fill(ctx, 'M227 235 Q238 231 248 232 Q254 232 260 230 Q257 234 252 237 Q240 240 230 237 Z', '#96694e')
  stroke(ctx, 'M226 235 Q237 234 245 234 Q252 235 260 231', '#654b38', 1.5)
  stroke(ctx, 'M235 239 Q245 241 253 237', '#c09269', 1.5)
  stroke(ctx, 'M182 137 Q204 127 224 127 M189 142 Q205 135 221 135 M223 187 Q213 191 204 190', 'rgba(125,94,65,.45)', 1)
  stroke(ctx, 'M191 133 Q212 125 228 127 M234 181 L238 192 M207 181 Q213 180 220 176', 'rgba(247,201,144,.45)', 1.2)
  for (let k = 0; k < 2240; k++) {
    const x = 144 + random() * 136
    const y = 87 + random() * 186
    ctx.strokeStyle = random() < .52 ? 'rgba(248,212,160,.068)' : 'rgba(83,59,42,.065)'
    ctx.lineWidth = .34 + random() * 1.9
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.lineTo(x - .3 - random() * 3, y + random() * 2.2)
    ctx.stroke()
  }
  ctx.restore()
  fill(ctx, 'M166 112 Q190 89 212 91 Q232 88 249 102 Q244 88 221 77 Q195 70 170 83 Q148 88 134 104 Q123 118 124 132 Q114 144 118 158 Q111 174 121 191 Q120 207 139 218 L151 232 L159 225 L164 199 L158 170 Q155 150 165 134 L176 118 Z', linear(ctx, 136, 95, 174, 224, [[0, '#99927a'], [.23, '#716765'], [.48, '#55505a'], [.71, '#746e59'], [1, '#514c40']]))
  fill(ctx, 'M125 141 Q124 118 144 104 Q161 80 191 80 Q172 95 162 110 Q144 124 143 148 Q150 137 159 132 Q151 149 153 163 L145 174 L131 169 Z', 'rgba(177,163,134,.50)')
  fill(ctx, 'M144 165 C131 155 125 165 129 182 Q131 197 141 200 Q149 202 151 191 L151 173 Z', linear(ctx, 127, 169, 151, 194, [[0, '#d1a077'], [.39, '#a67a58'], [.73, '#895d46'], [1, '#b6875c']]))
  stroke(ctx, 'M132 174 Q133 164 140 172 L145 183 L141 183 Q140 180 136 181 Q137 185 141 190', '#805b45', 1.8)
  fill(ctx, 'M152 177 Q159 184 161 195 Q166 210 177 216 L183 228 Q170 226 160 217 L156 228 Q147 223 145 209 Z', linear(ctx, 151, 178, 171, 229, [[0, '#7a7662'], [.45, '#77705c'], [1, '#aaa185']]))
  ctx.save()
  ctx.clip(new Path2D('M166 112 Q190 89 212 91 Q232 88 249 102 Q244 88 221 77 Q195 70 170 83 Q148 88 134 104 Q123 118 124 132 Q114 144 118 158 Q111 174 121 191 Q120 207 139 218 L151 232 L159 225 L164 199 L158 170 Q155 150 165 134 L176 118 Z'))
  for (let k=0;k<2400;k++){
    const x=115+random()*141,y=72+random()*156
    if(x<150&&y>163&&y<201)continue
    const t=Math.max(0,Math.min(1,(y-83)/108))
    const dx=-9.8+Math.sin(t*2.4)*4.5+t*t*11.1+(random()-.5)*3
    const dy=1.9+t*7.1+(random()-.5)*2
    ctx.strokeStyle=random()<.53?'rgba(218,207,170,.26)':'rgba(51,46,48,.27)'
    ctx.lineWidth=.28+random()*1.22
    ctx.beginPath();ctx.moveTo(x,y)
    ctx.bezierCurveTo(x+dx*.24,y+dy*.65-1,x+dx*.73,y+dy*.44+1,x+dx,y+dy)
    ctx.stroke()
  }
  ctx.restore()
  for(let k=0;k<66;k++){
    const x=190+random()*37,y=155-.14*(x-197)+.006*(x-209)*(x-209)+random()*2.6
    stroke(ctx,'M'+x+' '+y+' q2 -2 6 -1',random()<.52?'rgba(196,173,136,.58)':'rgba(72,64,50,.62)',.5+random())
  }
  for(let k=0;k<25;k++){
    const x=249+random()*14,y=160+(x-253)*.12+random()*2.4
    stroke(ctx,'M'+x+' '+y+' q1 -1.5 3 -1',random()<.49?'rgba(193,165,128,.53)':'rgba(74,63,46,.49)',.65)
  }
  for (let k = 0; k < 64; k++) {
    const x = 147 + random() * 16
    const y = 190 + random() * 27
    stroke(ctx, 'M'+x+' '+y+' q1 8 7 12', random() < .58 ? 'rgba(199,187,153,.39)' : 'rgba(72,73,61,.36)', .5 + random())
  }
  fill(ctx, 'M219 221 Q230 216 242 217 L248 219 L251 216 Q260 215 264 216 Q266 219 261 221 Q257 225 250 224 Q244 224 239 222 Q231 223 219 226 L214 228 Z', linear(ctx, 222, 216, 260, 227, [[0, '#8d816c'], [.44, '#736b58'], [.68, '#655f51'], [1, '#a6987b']]))
  for (let k = 0; k < 64; k++) {
    const x = 221 + random() * 41
    const y = 218 + random() * 3 + Math.max(0, (239 - x) * .16)
    const dx = x > 249 ? 3.6 : -4.4
    stroke(ctx, 'M'+x+' '+y+' q'+dx+' 2 '+dx*1.4+' 3', random() < .6 ? 'rgba(220,200,159,.46)' : 'rgba(87,76,61,.40)', .68)
  }

  fill(ctx, 'M272 471 Q272 449 296 434 Q309 426 320 427 Q335 424 347 431 Q349 437 342 440 Q353 441 350 448 Q347 455 338 457 Q329 466 315 475 L293 483 Z', linear(ctx, 277, 439, 332, 474, [[0, '#6f543d'], [.37, '#af875a'], [.59, '#c09467'], [1, '#76573e']]))
  stroke(ctx, 'M307 439 Q323 431 341 433 M312 446 Q331 437 342 439 M317 452 Q333 446 345 445', '#846446', 1.4)
  fill(ctx, 'M110 518 L158 453 L276 440 L306 457 L248 520 Z', '#524631')
  fill(ctx, 'M113 518 L160 455 L276 443 L297 456 L245 520 Z', '#796949')
  stroke(ctx, 'M143 510 L172 465 L273 455 M201 459 L233 472 L249 458 L261 462', 'rgba(63,47,43,.7)', 1.3)
  ctx.strokeStyle = '#a9925c'
  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.arc(207, 477, 27, 0, Math.PI * 2)
  ctx.stroke()
  stroke(ctx, 'M194 499 L222 450 M187 472 L235 482', '#524039', 1.3)

  const varnish = ctx.createRadialGradient(205, 196, 80, 203, 260, 335)
  varnish.addColorStop(0, 'rgba(58,32,13,0)')
  varnish.addColorStop(.60, 'rgba(62,36,18,.06)')
  varnish.addColorStop(1, 'rgba(25,17,11,.54)')
  ctx.fillStyle = varnish
  ctx.fillRect(0, 0, 400, 520)
  for (let k = 0; k < 3800; k++) {
    const x = random() * 401, y = random() * 520
    ctx.fillStyle = random() < .53 ? 'rgba(223,199,154,.043)' : 'rgba(27,22,25,.065)'
    ctx.fillRect(x, y, .7 + random() * 2.8, .5 + random() * 1.4)
  }
  ctx.restore()
  const surface=ctx.getImageData(0,0,width,height)
  const buffer=surface.data
  const at=(x:number,y:number)=>4*(Math.min(height-1,Math.max(0,Math.round(y)))*width+Math.min(width-1,Math.max(0,Math.round(x))))
  const lum=(index:number)=>.30*buffer[index]+.51*buffer[index+1]+.19*buffer[index+2]
  const factor=width/400
  ctx.save()
  ctx.lineCap='round'
  for(const size of [5,2.4]){
    const radius=size*factor
    const count=Math.floor(width*height/(radius*radius)*.64)
    for(let i=0;i<count;i++){
      const x=random()*width,y=random()*height,index=at(x,y)
      const dx=lum(at(x+radius,y))-lum(at(x-radius,y))
      const dy=lum(at(x,y+radius))-lum(at(x,y-radius))
      const theta=Math.abs(dx)+Math.abs(dy)>3?Math.atan2(dy,dx)+Math.PI*.5:-.7
      const angle=theta+(random()-.5)*.89,reach=(.44+random()*.59)*radius
      const vx=Math.cos(angle)*reach,vy=Math.sin(angle)*reach
      const lift=(random()-.5)*15
      ctx.strokeStyle='rgba('+Math.round(buffer[index]+lift)+','+Math.round(buffer[index+1]+lift*.89)+','+Math.round(buffer[index+2]+lift*.73)+','+(size>3?.46:.54)+')'
      ctx.lineWidth=(.28+random()*.53)*radius
      ctx.beginPath();ctx.moveTo(x-vx,y-vy)
      ctx.quadraticCurveTo(x-vy*.17,y+vx*.17,x+vx,y+vy)
      ctx.stroke()
    }
  }
  ctx.restore()
}

function moroccoAtlas(ctx: Paint, width: number, height: number) {
  const random = randomSequence(189394)
  const shades = ['#6c2920','#55412b','#47405e','#3f3a49','#74432d','#3b4d6c','#6c5130','#4e2a32','#713e49','#89632e','#55362b','#523c2c','#463c48','#5a4d38','#823931','#38465a']
  const columns = 8, rows = 4, cellW = width / columns, cellH = (height - 32) / rows
  ctx.fillStyle = '#5f4a32'
  ctx.fillRect(0, 0, width, height)
  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < columns; column++) {
      const index = row * columns + column
      const x = column * cellW, y = row * cellH
      ctx.save()
      ctx.translate(x,y)
      ctx.fillStyle = shades[(index * 7 + Math.floor(index / 16)*3) % shades.length]
      ctx.fillRect(0,0,cellW,cellH)
      ctx.fillStyle = linear(ctx,0,0,cellW,0,[[0,'rgba(21,14,12,.65)'],[.11,'rgba(28,17,12,.28)'],[.30,'rgba(236,190,115,.11)'],[.57,'rgba(238,211,157,.04)'],[.86,'rgba(26,17,16,.25)'],[1,'rgba(24,15,11,.63)']])
      ctx.fillRect(0,0,cellW,cellH)
      for(let n=0;n<245;n++){
        ctx.fillStyle = random()>.48?'rgba(229,186,133,.08)':'rgba(22,17,16,.09)'
        ctx.fillRect(2+random()*(cellW-4), 1+random()*(cellH-2), .5+1.7*random(), .65+1.8*random())
      }
      const bands = index % 3 === 1 ? [.08,.26,.67,.9] : [.07,.16,.48,.76,.90]
      for(const portion of bands){
        const lineY = Math.round(portion*cellH)
        ctx.fillStyle = '#33291f'
        ctx.fillRect(2,lineY,cellW-4,3)
        ctx.fillStyle = index%5 ? '#ba9357':'#a68456'
        ctx.fillRect(4,lineY-1,cellW-8,1.4)
        ctx.fillStyle = '#806542'
        ctx.fillRect(5,lineY+3,cellW-10,1)
      }
      const crestY=cellH*(index%3===1?.39:.31)
      ctx.strokeStyle='#a78b56';ctx.lineWidth=1.1
      ctx.beginPath();ctx.ellipse(cellW*.5,crestY,cellW*.21,cellH*.061,0,0,Math.PI*2);ctx.stroke()
      emboss(ctx,index%4===0?'book':index%4===1?'star':index%4===2?'watch':'horseshoe',cellW*.5,crestY,cellH*.049,'#e5c690',1.8)
      const gy = cellH * .595, gx = cellW * .5
      ctx.strokeStyle='#ad8a52'
      ctx.lineWidth=1.3
      ctx.beginPath()
      ctx.moveTo(gx,gy-6)
      ctx.bezierCurveTo(gx+1,gy-1,gx+2,gy-2,gx+6,gy)
      ctx.bezierCurveTo(gx+2,gy+1,gx+1,gy+2,gx,gy+6)
      ctx.bezierCurveTo(gx-1,gy+2,gx-2,gy+1,gx-6,gy)
      ctx.bezierCurveTo(gx-2,gy-2,gx-1,gy-1,gx,gy-6)
      ctx.stroke()
      ellipse(ctx,gx,cellH*.855,1.8,1.3,'#c6a46c')
      ctx.restore()
    }
  }
  ctx.fillStyle=linear(ctx,0,height-32,0,height,[[0,'#ac966e'],[.3,'#c0a77d'],[.75,'#baa17c'],[1,'#876d50']])
  ctx.fillRect(0,height-32,width,32)
  for(let i=1;i<32;i+=2){
    ctx.fillStyle=i%3?'rgba(85,62,42,.29)':'rgba(245,219,156,.42)'
    ctx.fillRect(0,height-i,width,.7)
  }
}

function marble(ctx: Paint, w: number, h: number) {
  const random = randomSequence(82377)
  ctx.fillStyle=linear(ctx,0,0,w*.72,h,[[0,'#35343f'],[.19,'#443c44'],[.30,'#504345'],[.47,'#34313b'],[.67,'#4d454c'],[.82,'#4a4249'],[1,'#31323e']])
  ctx.fillRect(0,0,w,h)
  for (let k=0;k<165;k++) {
    const x=random()*w, y=random()*h, r=w*(.03+.2*random())
    ctx.fillStyle=radial(ctx,x,y,r,[[0,random()>.5?'rgba(176,150,101,.115)':'rgba(34,33,49,.13)'],[1,'rgba(92,76,55,0)']])
    ctx.fillRect(x-r,y-r,r*2,r*2)
  }
  for (let k=0;k<36;k++) {
    let x=-w*.18+random()*w*1.2, y=-h*.1+random()*h*.9
    ctx.beginPath()
    ctx.moveTo(x,y)
    const dir=random()>.20?1:-1
    const n=3+Math.floor(random()*10)
    for(let j=0;j<n;j++){
      x+=dir*(2+random()*16)
      y+=3+random()*14
      ctx.quadraticCurveTo(x-3+random()*10,y-5,x,y)
    }
    ctx.strokeStyle=k%4?'rgba(178,155,113,.40)':'rgba(31,29,44,.65)'
    ctx.lineWidth=.48+random()*1.25
    ctx.stroke()
    if(k%3===0){
      ctx.strokeStyle='rgba(186,167,127,.13)'
      ctx.lineWidth=2.9
      ctx.stroke()
    }
  }
}

function furnace(ctx:Paint,width:number,height:number){
  const random=randomSequence(121)
  ctx.fillStyle='#291f1c'
  ctx.fillRect(0,0,width,height)
  const rows=10
  const hh=height/rows,ww=width/5
  for(let row=0;row<rows;row++)for(let column=-1;column<6;column++){
    const x=(column+(row%2)*.5)*ww,y=row*hh
    const warmth=22+random()*15+(row/rows)*22
    ctx.fillStyle='rgb('+Math.round(warmth*1.23)+','+Math.round(warmth*.78)+','+Math.round(warmth*.60)+')'
    ctx.fillRect(x+1,y+1,ww-2.5,hh-2.6)
    ctx.fillStyle='rgba(175,126,75,.15)'
    ctx.fillRect(x+2,y+1.2,ww-5,.85)
    for(let k=0;k<18;k++){
      ctx.fillStyle=k%2?'rgba(15,19,17,.18)':'rgba(169,117,78,.13)'
      ctx.fillRect(x+3+random()*(ww-5),y+3+random()*(hh-6),1+random()*3,1.1)
    }
  }
  ctx.fillStyle=radial(ctx,width*.50,height*.90,width*.67,[[0,'rgba(201,88,38,.39)'],[.52,'rgba(130,67,40,.12)'],[1,'rgba(10,14,15,.42)']])
  ctx.fillRect(0,0,width,height)
}

function clockFace(ctx:Paint,w:number,h:number) {
  const cx=w/2,cy=h/2
  ctx.fillStyle=radial(ctx,cx*.66,cy*.55,w*.68,[[0,'#eee0a9'],[.52,'#d7bd84'],[.9,'#938057'],[1,'#6c5636']])
  ctx.fillRect(0,0,w,h)
  for(let i=0;i<60;i++){
    const aa=Math.PI*2*i/60
    const r=w*(i%5 ? .432 : .414)
    ctx.strokeStyle='#554733'
    ctx.lineWidth=i%5 ? .6 : 1.5
    ctx.beginPath()
    ctx.moveTo(cx+Math.sin(aa)*r,cy-Math.cos(aa)*r)
    ctx.lineTo(cx+Math.sin(aa)*w*.447,cy-Math.cos(aa)*w*.447)
    ctx.stroke()
  }
  enamelIndices(ctx,cx,cy,w*.347,'#302d27')
  const hands=clockHands('study')
  for(const [angle,length,width] of [[hands.short,.242,.028],[hands.long,.36,.018]]){
    ctx.beginPath()
    ctx.moveTo(cx,cy)
    ctx.lineTo(cx+Math.sin(angle)*w*length,cy-Math.cos(angle)*h*length)
    ctx.lineWidth=w*width
    ctx.lineCap='round'
    ctx.strokeStyle='#231f1d'
    ctx.stroke()
  }
  ellipse(ctx,cx,cy,w*.034,w*.034,'#5e452a')
}

function buildBooks(a:any, placements: { x:number, y:number, z:number, width:number, height:number, depth:number, angle:number, index:number }[], material: any) {
  const positions:number[]=[],uvs:number[]=[]
  const identity=new a.T.Matrix4()
  const triangles=(p:Point[],uv:number[][])=>{
    for(const point of p)positions.push(...point)
    for(const uvPoint of uv)uvs.push(...uvPoint)
  }
  const quad=(p:Point[],uv:number[][])=>{
    triangles([p[0],p[1],p[2]],[uv[0],uv[1],uv[2]])
    triangles([p[0],p[2],p[3]],[uv[0],uv[2],uv[3]])
  }
  for(const book of placements){
    const {x,y,z,width:w,height:h,depth:d,angle,index}=book
    const col=index%8,row=Math.floor(index/8)%4
    const u=(f:number)=>(col+(2/64)+(60/64)*f)/8
    const v=(f:number)=>1-(row*120+2+(1-f)*116)/512
    const section=[[-.5*w,0],[.5*w,0],[.5*w,d-.020],[.43*w,d-.003],[0,d+.007],[-.43*w,d-.003],[-.5*w,d-.02]]
    const transform=(xx:number,yy:number,zz:number):Point => [x+xx*Math.cos(angle)-yy*Math.sin(angle),y+xx*Math.sin(angle)+yy*Math.cos(angle),z+zz]
    for(let i=0;i<section.length;i++){
      const [x0,z0]=section[i],[x1,z1]=section[(i+1)%section.length]
      const isSpine = i>=2&&i<=5
      const worldPoints=[transform(x0,0,z0),transform(x0,h,z0),transform(x1,h,z1),transform(x1,0,z1)]
      const uvLo=isSpine?u(x0/w+.5):u(.07),uvHi=isSpine?u(x1/w+.5):u(.13)
      quad(worldPoints,[[uvLo,v(0)],[uvLo,v(1)],[uvHi,v(1)],[uvHi,v(0)]])
    }
    for(let i=1;i<section.length-1;i++){
      const flatPoint=(index:number,yOffset:number):Point=>transform(section[index][0],yOffset,section[index][1])
      const paper=(index:number)=>[.35+section[index][0]/w*.15,.015+.032*section[index][1]/d]
      triangles([flatPoint(0,h),flatPoint(i+1,h),flatPoint(i,h)],[paper(0),paper(i+1),paper(i)])
      triangles([flatPoint(0,0),flatPoint(i,0),flatPoint(i+1,0)],[paper(0),paper(i),paper(i+1)])
    }
    const geometry=new a.T.BufferGeometry()
    geometry.setAttribute('position',new a.T.Float32BufferAttribute(positions,3))
    geometry.setAttribute('uv',new a.T.Float32BufferAttribute(uvs,2))
    geometry.computeVertexNormals()
    a.add(geometry,material,identity,true)
    positions.length=0
    uvs.length=0
  }
}

function bookcase(a:any,cx:number,caseW:number,right:boolean,books:any[],random:()=>number){
  const left=cx-caseW*.5,rightEdge=cx+caseW*.5
  const floor=-3.595,top=2.27
  const box=(x:number,y:number,z:number,w:number,h:number,d:number,mat:any)=>a.box(x,y,z,w,h,d,mat)
  box(cx,(floor+top)/2,-3.493,caseW,top-floor,.108,'panelwood')
  box(cx,-3.47,-3.32,caseW+.10,.18,.48,'ebony')
  box(cx,-3.351,-3.32,caseW+.07,.072,.464,'oak')
  box(cx,-2.928,-3.393,caseW,.84,.36,'wood')
  for(let door=0;door<2;door++){
    const doorW=(caseW-.20)/2,px=left+.1+doorW*(door+.5)
    box(px,-2.954,-3.176,doorW-.042,.68,.074,'walnut')
    box(px,-2.954,-3.129,doorW-.149,.51,.032,'ebony')
    box(px,-2.954,-3.107,doorW-.197,.46,.024,'oak')
    box(px,-2.954,-3.090,doorW-.264,.37,.014,'panelwood')
    const knobX=px+(door ? -.32 : .32)*doorW
    a.ball(knobX,-2.82,-3.047,.033,.033,.029,'brass',9)
  }
  for (const sign of [-1,1]){
    const px=cx+sign*(caseW*.5-.064)
    box(px,-.595,-3.335,.112,5.56,.38,'walnut')
    box(px,-.538,-3.118,.085,5.43,.065,'oak')
    for(const k of [-1,1])box(px+k*.025,-.48,-3.075,.012,5.08,.016,'wood')
    for(const yy of [-2.41,.05,2.10]){
      box(px,yy,-3.125,.174,.094,.12,'oak')
      box(px,yy+.070,-3.121,.146,.036,.12,'walnut')
    }
  }
  const start=-2.43, rowH=.647
  for(let row=0;row<7;row++){
    const shelfY=start+rowH*row
    box(cx,shelfY,-3.342,caseW-.076,.07,.385,'walnut')
    box(cx,shelfY-.014,-3.120,caseW-.022,.077,.070,'woodgrain')
    box(cx,shelfY+.018,-3.076,caseW-.039,.018,.020,'wood')
    let cursor=left+.13
    const end=rightEdge-.125
    const stacked=(right&&row===2)||(!right&&row===4)||(right&&row===5)
    if(stacked){
      for(let j=0;j<3;j++) {
        const w=.075+random()*.023,h=.32+random()*.13
        books.push({x:cursor+h*.04,y:shelfY+.053+.098*j+w*.51,z:-3.464,width:w,height:h,depth:.25+random()*.03,angle:-Math.PI/2,index:Math.floor(random()*32)})
      }
      cursor+=.53
    }
    const series = Math.floor(random()*31)
    let sequenceLength=2+Math.floor(random()*5),family=series,familyHeight=.37+random()*.17
    let n=0
    while(cursor+.089<end&&n++<25){
      if(sequenceLength<=0){
        sequenceLength=2+Math.floor(random()*5)
        family=Math.floor(random()*32)
        familyHeight=.33+random()*.22
        if(random()<.28)cursor+=.026+random()*.05
      }
      const w=Math.min(end-cursor,.075+random()*.085)
      const leaning=sequenceLength===1&&random()<.48
      const h=Math.min(.555,familyHeight+.037*(random()-.5))
      const angle=leaning?-.05-random()*.15:(random()-.5)*.022
      const tiltGap=Math.max(0,-Math.sin(angle)*h)
      if(tiltGap+w+cursor>end)break
      const index=random()>.25?family:(family+8)%32
      books.push({x:cursor+w*.5,y:shelfY+.041+Math.abs(Math.sin(angle))*w*.5,z:-3.47,width:w,height:h,depth:.211+random()*.083,angle,index})
      cursor+=w+.006+tiltGap
      sequenceLength--
    }
  }
  for(const data of [[2.05,.100,.40],[2.125,.055,.45],[2.187,.075,.49],[2.260,.08,.54],[2.33,.060,.56]]){
    const [yy,hh,dd]=data
    box(cx,yy,-3.48+dd*.38,caseW+(yy-2.05)*.51,hh,dd,yy>2.2?'walnut':'oak')
  }
  for(let j=0;j<12;j++){
    const dx=(j+.5)/12*caseW-caseW*.5
    box(cx+dx,2.11,-3.023,.036,.092,.055,'wood')
  }
}

function engraving(ctx:Paint,w:number,h:number,frieze:boolean){
  ctx.save()
  ctx.scale(w/512,h/44)
  ctx.fillStyle=linear(ctx,0,0,0,44,[[0,frieze?'#4b3228':'#886039'],[.23,frieze?'#6e4b35':'#b99354'],[.60,frieze?'#594132':'#a8844e'],[.86,frieze?'#604531':'#936c3e'],[1,frieze?'#392c27':'#624c36']])
  ctx.fillRect(0,0,512,44)
  ctx.lineJoin='round'
  ctx.lineCap='round'
  for(const y of [2,5,39,42]){
    ctx.fillStyle=y%2?'#c0a169':'#775e40'
    ctx.fillRect(0,y,512,.9)
  }
  const step=frieze?52:25.6
  for(let i=-1;i<=Math.ceil(512/step);i++){
    const x=(i+.5)*step
    ctx.save()
    ctx.translate(x,22)
    if(frieze){
      for(const flip of [-1,1]){
        ctx.save();ctx.scale(flip,1)
        stroke(ctx,'M0 8 C10 6 12 -8 20 -6 C25 -4 24 2 20 2 C17 2 16 -2 19 -2','#392d26',2.9)
        stroke(ctx,'M0 7 C10 5 12 -9 20 -7 C24 -5 24 1 20 1 C17 1 17 -2 19 -2','#be9c65',1.38)
        fill(ctx,'M4 1 Q1 -1 2 -6 Q7 -4 8 1 Q10 -2 15 -2 Q13 2 8 3 Z','#a98756')
        ctx.restore()
      }
      fill(ctx,'M0 -12 Q3 -9 3 -6 Q2 -3 0 0 Q-3 -4 -3 -6 Q-3 -9 0 -12 Z','#d3ae70')
      ellipse(ctx,0,7,2.3,2.1,'#bd985e')
    }else{
      stroke(ctx,'M-9 -11 C-6 -6 -7 3 0 9 C7 3 6 -6 9 -11','#685135',2.1)
      stroke(ctx,'M-9 -12 C-5 -7 -6 2 0 7 C6 2 5 -7 9 -12','#d3b171',1.95)
      fill(ctx,'M0 -10 C-7 -11 -6 2 0 6 C6 2 7 -11 0 -10 Z',linear(ctx,-5,-7,4,4,[[0,'#dbc087'],[.40,'#bd9a61'],[1,'#987a4a']]))
      fill(ctx,'M11 -8 L12 6 L14 10 L16 6 L17 -8 L14 -3 Z','#876a40')
    }
    ctx.restore()
  }
  ctx.restore()
}

export function buildPortraitMoulding(a:any,cx:number,cy:number,w:number,h:number,z:number){
  const T=a.T
  const ring=(inner:number,outer:number,innerZ:number,outerZ:number,material:any)=>{
    const vertices:number[]=[],uvs:number[]=[]
    const sides=[[-1,-1],[1,-1],[1,1],[-1,1]]
    for(let i=0;i<4;i++){
      const s0=sides[i],s1=sides[(i+1)%4]
      const ip0=[s0[0]*(w*.5+inner),s0[1]*(h*.5+inner),innerZ]
      const ip1=[s1[0]*(w*.5+inner),s1[1]*(h*.5+inner),innerZ]
      const op0=[s0[0]*(w*.5+outer),s0[1]*(h*.5+outer),outerZ]
      const op1=[s1[0]*(w*.5+outer),s1[1]*(h*.5+outer),outerZ]
      vertices.push(...op0,...op1,...ip1,...op0,...ip1,...ip0)
      uvs.push(0,0,1,0,1,1,0,0,1,1,0,1)
    }
    const geometry=new T.BufferGeometry()
    geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
    geometry.setAttribute('uv',new T.Float32BufferAttribute(uvs,2))
    geometry.computeVertexNormals()
    a.mesh(geometry,material,cx,cy,z)
  }
  ring(-.013,.014,.007,.033,'gild')
  ring(.014,.034,.033,.015,'brass')
  ring(.034,.077,.015,.049,'gild')
  ring(.077,.087,.049,.068,'brass')
  ring(.087,.101,.068,.067,'gild')
  const molding=a.canvasMat('carved-gilt-egg-and-dart',512,44,(ctx:Paint,w:number,h:number)=>engraving(ctx,w,h,false),{roughness:.66,metalness:.15})
  ring(.101,.133,.067,.045,molding)
  ring(.133,.151,.045,.075,'gild')
  ring(.151,.171,.075,.035,'brass')
  for(const k of [-1,1]){
    for(const j of [-1,1]) {
      const x=cx+k*(w*.5+.088),y=cy+j*(h*.5+.089)
      a.ball(x,y,z+.070,.086,.065,.033,'brass',9)
      a.ball(x,y,z+.096,.034,.033,.019,'gild',9)
      a.rod([x-k*.012,y-j*.032,z+.071],[x-k*.16,y-j*.063,z+.071],.017,'gild',.005,6)
      a.rod([x-k*.032,y-j*.012,z+.071],[x-k*.063,y-j*.16,z+.071],.017,'gild',.005,6)
    }
  }
  for(const sx of [-1,1]){
    for(let k=0;k<6;k++){
      const x=cx+sx*(.035+k*.077),y=cy+h*.5+.149+Math.sin((1-k/6)*Math.PI*.51)*.081
      a.ball(x,y,z+.040,.056,.081-k*.007,.029,k%3?'brass':'gild',9)
    }
  }
  for(let k=-2;k<=2;k++){
    const ang=k*.32,baseY=cy+h*.5+.212
    a.rod([cx,baseY-.021,z+.057],[cx+Math.sin(ang)*.15,baseY+Math.cos(ang)*.137,z+.043],.019,'gild',.010,7)
  }
}

function archTrim(a:any,x:number,y:number,z:number,innerW:number,innerH:number,outerW:number,outerH:number,leg:number,depth:number,mat:any){
  const positions:number[]=[],uvs:number[]=[]
  const seg=22
  const inner: number[][]=[[-innerW,-leg]],outer:number[][]=[[-outerW,-leg]]
  for(let i=0;i<=seg;i++){
    const angle=Math.PI-i/seg*Math.PI
    inner.push([Math.cos(angle)*innerW,Math.sin(angle)*innerH])
    outer.push([Math.cos(angle)*outerW,Math.sin(angle)*outerH])
  }
  inner.push([innerW,-leg])
  outer.push([outerW,-leg])
  const face=(points:number[][])=>{
    for(const i of [0,1,2,0,2,3]){positions.push(...points[i]);uvs.push((points[i][0]+1)*.5,(points[i][1]+1)*.5)}
  }
  for(let i=0;i<inner.length-1;i++){
    const i0=inner[i],i1=inner[i+1],o0=outer[i],o1=outer[i+1]
    face([[...o0,depth],[...i0,depth],[...i1,depth],[...o1,depth]])
    face([[...i0,depth],[...i0,0],[...i1,0],[...i1,depth]])
    face([[...o0,0],[...o0,depth],[...o1,depth],[...o1,0]])
  }
  const geometry=new a.T.BufferGeometry()
  geometry.setAttribute('position',new a.T.Float32BufferAttribute(positions,3))
  geometry.setAttribute('uv',new a.T.Float32BufferAttribute(uvs,2))
  geometry.computeVertexNormals()
  a.mesh(geometry,mat,x,y,z)
}

type Flame = {
  x:number
  y:number
  z:number
  width:number
  height:number
  curl:number
  lean:number
  phase:number
  heat:number
}

function flameSurface(a:any,material:any,columns:Flame[]){
  const positions:number[]=[],colors:number[]=[],uv:number[]=[]
  const sides=10
  const levels=[0,.09,.21,.37,.53,.68,.82,.92,1]
  const radialProfile=[.56,.91,1,.87,.68,.51,.30,.14,.012]
  const heatColors=[0xac331b,0xd5491b,0xfa7221,0xff9428,0xffb53c,0xffd66b,0xffe6a0,0xfff0bc].map(hex=>new a.T.Color(hex))
  for(const f of columns){
    const rings:{p:Point,color:Point}[][]=[]
    for(let j=0;j<levels.length;j++){
      const t=levels[j],wave=Math.sin(Math.PI*t)
      const xx=f.x+f.lean*t+f.curl*Math.sin(t*Math.PI*2.15)*Math.sin(t*Math.PI*.77)
      const zz=f.z+f.width*(.39*Math.sin(t*6+f.phase)*wave+.28*t)
      const ring:{p:Point,color:Point}[]=[]
      for(let k=0;k<sides;k++){
        const angle=k/sides*Math.PI*2+f.phase*.39
        const rib=1+.13*Math.cos(angle*3+f.phase+t*3.6)
        const r=f.width*radialProfile[j]*rib
        const hotFace=.5+.5*Math.sin(angle+.30*Math.sin(t*7+f.phase))
        const fuelBand=Math.exp(-Math.pow((t-.32)/.31,2))
        const temp=Math.max(0,Math.min(.999, f.heat-.40*t+.24*hotFace+.07*fuelBand-.29*Math.pow(Math.abs(Math.cos(angle+f.phase*.3)),.80)))
        const band=temp*(heatColors.length-1),lower=Math.floor(band)
        const shade=heatColors[lower].clone().lerp(heatColors[lower+1],band-lower)
        ring.push({p:[xx+Math.cos(angle)*r, f.y+t*f.height+Math.sin(angle*2+t*4+f.phase)*wave*r*.15, zz+Math.sin(angle)*r*(.58+.10*Math.sin(t*4+f.phase))],color:[shade.r,shade.g,shade.b]})
      }
      rings.push(ring)
    }
    for(let j=0;j<rings.length-1;j++)for(let k=0;k<sides;k++){
      const next=(k+1)%sides
      for(const vertex of [rings[j][k],rings[j+1][next],rings[j][next],rings[j][k],rings[j+1][k],rings[j+1][next]]){
        positions.push(...vertex.p);colors.push(...vertex.color);uv.push(0,0)
      }
    }
  }
  const g=new a.T.BufferGeometry()
  g.setAttribute('position',new a.T.Float32BufferAttribute(positions,3))
  g.setAttribute('color',new a.T.Float32BufferAttribute(colors,3))
  g.setAttribute('uv',new a.T.Float32BufferAttribute(uv,2))
  g.computeVertexNormals()
  a.mesh(g,material)
}

function burningBark(ctx:Paint,w:number,h:number){
  const random=randomSequence(486)
  ctx.fillStyle=linear(ctx,0,0,w,0,[[0,'#252421'],[.16,'#40342c'],[.32,'#292b29'],[.51,'#514338'],[.72,'#302b27'],[1,'#292521']])
  ctx.fillRect(0,0,w,h)
  ctx.lineJoin='round'
  for(let j=0;j<110;j++){
    const x=random()*w,y=random()*h,wide=1+random()*7,tall=4+random()*19
    ctx.fillStyle=j%3?'rgba(21,22,20,.32)':'rgba(155,144,123,.36)'
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+wide*.79,y+tall*.12)
    ctx.lineTo(x+wide,y+tall*.74);ctx.lineTo(x+wide*.22,y+tall);ctx.lineTo(x-wide*.28,y+tall*.49);ctx.fill()
  }
  for(let k=0;k<29;k++){
    const x=random()*w,y=random()*h, length=5+random()*h*.39
    ctx.beginPath();ctx.moveTo(x,y)
    for(let j=1;j<=4;j++)ctx.lineTo(x+Math.sin(k+j)*2.5+(random()-.5)*2,y+j/4*length)
    ctx.strokeStyle='#5f322b';ctx.lineWidth=3+random()*2;ctx.stroke()
    ctx.strokeStyle=k%4?'#c44f28':'#f09a43';ctx.lineWidth=.95+random()*1.20;ctx.stroke()
  }
}

function buildFire(a:any,cx:number){
  const flames=a.material('hearth-fire-surface',{color:0xffffff,emissive:0xfff3e0,emissiveIntensity:2.5,roughness:1})
  flames.userData.fire=true
  const ember=a.material('hearth-coal-cracks',{color:0xfd7630,emissive:0xf65a17,emissiveIntensity:1.65})
  const cinder=a.material('hearth-dark-cinders',{color:0x44342b})
  const bark=a.canvasMat('hearth-charred-bark',192,128,burningBark,{emissive:0xad6d43,emissiveIntensity:.83,roughness:.97})
  const logs:{from:Point,to:Point,r:number}[]=[
    {from:[cx-.46,-3.345,-3.29],to:[cx+.41,-3.345,-3.39],r:.079},
    {from:[cx-.41,-3.318,-3.34],to:[cx+.37,-3.255,-3.085],r:.071},
    {from:[cx-.43,-3.29,-3.09],to:[cx+.33,-3.199,-3.32],r:.076},
    {from:[cx-.27,-3.343,-3.055],to:[cx+.46,-3.315,-3.153],r:.058}
  ]
  for(const [index,log] of logs.entries()){
    a.rod(log.from,log.to,log.r,bark,log.r*.82,10)
    const d=log.to.map((v,i)=>v-log.from[i])
    for(let j=0;j<4;j++){
      const t=.13+j*.19
      const point=(t:number,phase:number):Point=>[log.from[0]+d[0]*t,log.from[1]+d[1]*t+log.r*(.71+Math.sin(phase)*.09),log.from[2]+d[2]*t+log.r*(.53+Math.cos(phase)*.14)]
      a.rod(point(t,index+j),point(t+.075+.04*(j%2),index+j+.7),.0065,ember,.0036,5)
    }
  }
  const random=randomSequence(648)
  for(let i=0;i<18;i++){
    const r=.023+random()*.026,xx=cx-.48+random()*.96,zz=-3.364+random()*.25
    a.ball(xx,-3.392+r*.4,zz,r*1.2,r*.62,r*.89,i%4===0?ember:cinder,6)
  }
  const columns:Flame[]=[]
  const back=[
    [-.439,.33,.069,.025,-.012,.52],[-.333,.48,.102,-.049,.052,.66],[-.217,.37,.081,.032,.025,.58],
    [-.115,.69,.120,.070,-.076,.70],[.028,.44,.079,-.040,.073,.65],[.161,.61,.104,-.083,.055,.71],
    [.295,.43,.089,.055,-.037,.61],[.425,.33,.074,-.036,.039,.56]
  ]
  for(const [i,b] of back.entries()){
    const [dx,height,width,curl,lean,heat]=b
    columns.push({x:cx+dx,y:-3.286+.016*Math.sin(i*2),z:-3.318+.019*Math.cos(i*2.7),width,height,curl,lean,phase:random()*6.28,heat})
  }
  const front=[
    [-.382,.23,.077,.031,-.012,.63],[-.256,.32,.087,-.037,.018,.80],[-.113,.34,.082,.034,.037,.73],
    [.030,.49,.095,-.052,-.049,.88],[.164,.29,.090,.024,.044,.78],[.296,.37,.079,-.038,-.041,.75],[.400,.18,.062,.017,.028,.65]
  ]
  for(const [i,b] of front.entries()){
    const [dx,height,width,curl,lean,heat]=b
    columns.push({x:cx+dx,y:-3.259+.011*Math.sin(i*2),z:-3.168+.012*Math.sin(i*2),width,height,curl,lean,phase:random()*6.28,heat})
  }
  flameSurface(a,flames,columns)
  for(const [dx,dy,dz,r] of [[-.20,-2.66,-3.30,.008],[.31,-2.68,-3.27,.006],[.08,-2.52,-3.28,.005]]){
    a.ball(cx+dx,dy,dz,r,r*1.85,r,ember,6)
  }
}

function fireplace(a:any,marbleMat:any,brickMat:any,faceMat:any){
  const x=.14,springY=-2.705,behind=-3.516
  const ash=a.material('hearth-ash',{color:0x37302a})
  a.box(x,-2.59,behind,2.09,1.86,.056,'ebony')
  a.mesh(new a.T.PlaneGeometry(1.65,1.37),brickMat,x,-2.91,-3.478)
  for (const s of [-1,1]) {
    a.box(x+s*.758,-2.998,-3.324,.085,.89,.30,brickMat)
    a.box(x+s*.970,-2.62,-3.315,.39,1.60,.44,marbleMat)
    a.box(x+s*.955,-3.34,-3.213,.43,.36,.41,'walnut')
    a.box(x+s*.955,-3.195,-3.175,.42,.11,.41,marbleMat)
    a.box(x+s*.955,-3.121,-3.167,.38,.039,.43,'brass')
    a.box(x+s*.955,-2.615,-3.176,.29,.965,.27,'wood')
    for (const fx of [-.070,0,.070]){
      a.cyl(x+s*.955+fx,-2.597,-3.031,.019,.024,.847,'oak',7)
    }
    a.box(x+s*.955,-2.138,-3.129,.36,.094,.35,marbleMat)
    a.box(x+s*.955,-2.062,-3.119,.418,.076,.385,'walnut')
    a.box(x+s*.955,-2.003,-3.133,.469,.039,.43,'oak')
    a.ball(x+s*.955,-1.887,-3.090,.108,.086,.055,'brass',10)
    for(let i=0;i<7;i++){
      const t=i/7*Math.PI*2
      a.ball(x+s*.955+Math.cos(t)*.06,-1.886+Math.sin(t)*.05,-3.042,.027,.028,.021,'gild',7)
    }
  }
  const shell=new a.T.Shape()
  shell.moveTo(-1.026,-.73);shell.lineTo(-.744,-.73);shell.lineTo(-.744,0)
  shell.absellipse(0,0,.744,.48,Math.PI,0,true,0)
  shell.lineTo(.744,-.73);shell.lineTo(1.026,-.73);shell.lineTo(1.026,.77);shell.lineTo(-1.026,.77);shell.closePath()
  a.mesh(new a.T.ExtrudeGeometry(shell,{depth:.12,bevelEnabled:false,curveSegments:18}),marbleMat,x,springY,-3.335)
  archTrim(a,x,springY,-3.229,.710,.458,.765,.495,.773,.045,'iron')
  archTrim(a,x,springY,-3.199,.747,.478,.786,.534,.773,.043,'brass')
  archTrim(a,x,springY,-3.179,.786,.534,.809,.558,.773,.025,marbleMat)
  a.box(x,-1.915,-3.292,2.325,.26,.338,'walnut')
  a.box(x,-1.888,-3.102,1.46,.145,.052,'wood')
  a.box(x,-1.944,-3.064,1.49,.021,.024,'brass')
  for(let j=0;j<17;j++){
    const xx=x+(j-8)*.117
    a.box(xx,-1.713,-3.132,.047,.080,.10,'oak')
  }
  const courses: [number,number,number,number,any][] = [
    [-1.752,2.32,.073,.418,'walnut'],
    [-1.657,2.40,.089,.475,'oak'],
    [-1.592,2.43,.045,.514,'walnut'],
    [-1.535,2.52,.06,.589,marbleMat],
    [-1.482,2.54,.047,.598,'oak']
  ]
  const engraved=a.canvasMat('hearth-bronze-acanthus',512,44,(ctx:Paint,w:number,h:number)=>engraving(ctx,w,h,true),{roughness:.70,metalness:.11})
  a.mesh(new a.T.PlaneGeometry(1.43,.113),engraved,x,-1.884,-3.071)
  for (const [yy,w,h,d,mat] of courses) a.box(x,yy,-3.51+d*.40,w,h,d,mat)
  a.box(x,-3.526,-3.152,2.60,.109,.76,marbleMat)
  a.box(x,-3.565,-3.121,2.67,.066,.86,'ebony')
  a.box(x,-3.443,-3.281,1.425,.055,.42,ash)
  for(const side of [-1,1]){
    a.lathe(x+side*.526,-3.456,-3.053,[[.084,0],[.083,.04],[.053,.066],[.046,.088],[.032,.129],[.035,.207],[.054,.242],[.048,.262],[.031,.28]],'brass',11)
    a.ball(x+side*.526,-3.149,-3.053,.076,.079,.064,'brass',11)
    a.ball(x+side*.526,-3.072,-3.053,.025,.030,.024,'gild',8)
    a.rod([x+side*.526,-3.275,-3.085],[x+side*.542,-3.327,-3.421],.024,'iron')
  }
  for(let i=-3;i<=3;i++){
    const px=x+i*.133
    a.rod([px,-3.368,-3.268],[px,-3.126+Math.abs(i)*.010,-3.046],.017,'iron')
  }
  a.rod([x-.54,-3.218,-3.097],[x+.54,-3.218,-3.097],.021,'iron')
  a.rod([x-.57,-3.149,-3.067],[x+.57,-3.149,-3.067],.016,'iron')
  buildFire(a,x)
  for (const s of [-1,1]){
    const px=x+s*.95
    a.lathe(px,-1.458,-3.325,[[.099,0],[.10,.024],[.066,.045],[.052,.063],[.031,.092],[.022,.204],[.048,.222],[.055,.248],[.038,.269]],'brass',12)
    a.cyl(px,-1.093,-3.325,.023,.028,.204,'parchment',12)
    a.cyl(px,-.986,-3.325,.004,.005,.025,'iron',6)
  }
  a.box(x,-1.423,-3.304,.447,.060,.198,'ebony')
  a.box(x,-1.371,-3.312,.389,.054,.182,'brass')
  a.cyl(x,-1.257,-3.328,.173,.187,.095,'walnut',28,Math.PI/2)
  a.cyl(x,-1.257,-3.26,.147,.155,.055,'brass',28,Math.PI/2)
  a.mesh(new a.T.CircleGeometry(.138,32),faceMat,x,-1.257,-3.226)
  a.torus(x,-1.257,-3.222,.141,.008,'gild')
  a.ball(x,-1.062,-3.333,.033,.048,.028,'brass',9)
}

export function buildBackwall(a:any){
  const leather=a.canvasMat('tooled-leather-bindings',512,512,moroccoAtlas,{roughness:.87})
  const darkMarble=a.canvasMat('chimney-variegated-marble',256,256,marble,{roughness:.56,metalness:.08})
  const liner=a.canvasMat('refractory-firebrick',256,256,furnace,{roughness:.99})
  const dial=a.canvasMat('enameled-clock-dial',128,128,clockFace,{roughness:.66})
  const books:any[]=[]
  const random=randomSequence(129184)
  bookcase(a,-2.35,2.00,false,books,random)
  bookcase(a,2.46,1.73,true,books,random)
  buildBooks(a,books,leather)
  fireplace(a,darkMarble,liner,dial)
}
