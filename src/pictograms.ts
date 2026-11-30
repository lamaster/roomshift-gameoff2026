const objectMarks:Record<string,string>={
  portrait:'portrait',dispatch:'post',geartrain:'gear',starchart:'stars',dollhouse:'dollhouse',lantern:'stage',shelflift:'books',tableautomaton:'gamepiece'
};

export function icon(name:string){
  return `<svg class="ico" aria-hidden="true" focusable="false"><use href="#i-${name}"/></svg>`;
}

export function objectIcon(id:string){return objectMarks[id]??'objects';}

const gestureParts={
  curtain:'<path d="M8 8h30v30H8zM18 8v30m10-30v30M8 18h30M8 28h30"/><path class="gesture-path" d="M11 23h23M23 11v23"/><circle cx="23" cy="23" r="3.2" fill="currentColor"/><path d="M46 11h22m-21 0v26m20-26v26"/><g class="gesture-piece drape"><path d="M49 13v17q4 5 8 1 5 4 8-1V13m-11 1v14m6-14v14"/></g>',
  shelf:'<path d="M10 25h51M10 42h51M12 8v34m47-34v34M17 13h5v11h-5zM24 12h5v12h-5zM17 30h5v11h-5z"/><path d="M36 18h11v16H29" class="gesture-path"/><path class="gesture-path" d="m31 31-4 3 4 3"/><g class="gesture-piece book"><path d="M31 12h5v12h-5z" fill="currentColor"/></g>',
  turn:'<use href="#i-elbow" x="18" y="8" width="31" height="31" class="gesture-piece turn"/><path class="gesture-path" d="M45 10q13 2 14 15m-5-3 5 4 3-5"/>',
  ring:'<circle cx="35" cy="23" r="17"/><circle cx="35" cy="23" r="10"/><circle cx="35" cy="23" r="3"/><path d="m35 3-2-3h4z"/><g class="gesture-piece rim"><path class="gesture-path" d="M21 20a15 15 0 0 1 21-10"/><path d="m39 6 4 4-6 1"/><circle cx="30" cy="10" r="2" fill="currentColor"/></g>',
  tile:'<rect x="15" y="7" width="45" height="30" rx="2"/><path d="M15 22h45M30 7v15m15-15v15"/><path d="M18 25h9v9h-9z"/><g class="gesture-piece tile"><rect x="33" y="25" width="9" height="9" fill="currentColor" rx="1"/></g><path class="gesture-path" d="m47 30 6 0m-2-3 3 3-3 3"/>',
  trace:'<path d="M10 34h18V16h27v9h10M10 39h23V21h17v9h15"/><circle cx="61" cy="27" r="3"/><circle class="gesture-piece stud" cx="22" cy="36.5" r="3" fill="currentColor"/>',
  draught:'<path d="m15 14 32-7 15 23-32 7zM22 25l31-7M31 11l15 22"/><path class="gesture-path" d="m29 30 15-14m-5 1 6-2-1 6"/><ellipse class="gesture-piece man" cx="29" cy="29" rx="6" ry="3" fill="currentColor"/>',
  gear:'<circle cx="55" cy="22" r="10" class="gesture-path"/><circle cx="55" cy="22" r="2"/><use href="#i-gear" x="17" y="10" width="24" height="24" class="gesture-piece carry"/>',
  slide:'<path d="M11 12h53v20H11zM16 22h43"/><g class="gesture-piece shift"><path d="M19 17h18v10H19z"/><circle cx="28" cy="22" r="1.7"/></g><path class="gesture-path" d="M43 22h11m-3-3 4 3-4 3"/>',
  roomslice:'<path d="m12 22 17 9 17-9v12l-17 9-17-9zM29 31v12m-9-16v11m17-12v12"/><g class="gesture-piece slice"><path d="m12 16 17-9 17 9-17 9zM12 16v6l17 9 17-9v-6m-17 9v6m-8.5-19.5 17 9m0-9-17 9"/></g><path class="gesture-path" d="M43 10q11 0 15 7m-5-1 6 2v-5"/>',
  lookMouse:'<rect x="16" y="9" width="22" height="33" rx="10"/><path d="M27 9v14h11M27 10a9 9 0 0 1 10 9v3h-10Z" fill="currentColor" fill-opacity=".62"/><path class="gesture-path" d="M43 24h20m-4-4 5 4-5 4"/>',
  pan:'<path d="M17 15q10-5 20 0m-4-4 5 4-5 3M13 26q-3-10 1-16m-4 2 4-4 3 5"/><g class="gesture-piece shift"><use href="#i-finger" x="20" y="15" width="21" height="25"/><use href="#i-finger" x="32" y="17" width="21" height="25"/></g>'
};

export function showGesture(parent:HTMLElement,part:keyof typeof gestureParts,description:string){
  const plate=document.createElement('div');
  plate.className='gesture-plate';
  plate.setAttribute('role','img');plate.setAttribute('aria-label',description);
  const finger=part==='pan'||part==='lookMouse'||part==='trace'||part==='draught'||part==='shelf'||part==='curtain'?'':`<use href="#i-finger" x="32" y="27" width="18" height="21" class="gesture-finger ${part}"/>`;
  plate.innerHTML=`<svg viewBox="0 0 78 52" aria-hidden="true">${gestureParts[part]}${finger}</svg>`;
  parent.append(plate);
}

const mechanismGestures:Record<string,keyof typeof gestureParts>={
  portrait:'tile',dollhouse:'trace',shelflift:'shelf',dispatch:'turn',
  geartrain:'gear',starchart:'ring',lantern:'curtain',tableautomaton:'draught'
};

export function mechanismGesture(id:string):keyof typeof gestureParts{
  return mechanismGestures[id]??'slide';
}
