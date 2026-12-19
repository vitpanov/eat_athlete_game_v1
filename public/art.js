const paths={
 book:'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15',
 meal:'M5 3v18M2 3v6q3 3 6 0V3M18 21V3c-3 1-5 5-5 10h5',
 drop:'M12 2C10 6 5 10 5 15a7 7 0 0 0 14 0c0-5-5-9-7-13Z',
 coffee:'M3 5h14v8a7 7 0 0 1-14 0ZM17 7h3a3 3 0 0 1-3 6M2 21h20',
 cookie:'M20 11A9 9 0 1 1 13 3q-1 4 3 4 0 4 4 4ZM7 10h1m1 6h1m4-3h1',
 happy:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M8 14q4 5 8 0M9 9v1m6-1v1',
 heart:'M2 12h5l3-6 4 12 3-6h5',
 moon:'M21 14A9 9 0 0 1 10 3a9 9 0 1 0 11 11Z',
 shop:'M4 7h16l1 14H3L4 7ZM8 9V6a4 4 0 1 1 8 0v3',
 shirt:'M9 3Q12 8 15 3L22 7l-3 5-2-1v10H7V11l-2 1-3-5Z',
 rotate:'M4 16q-5-5 7-7t10 6q-3 4-10 3M5 9l-2 7 7-1',

 map:'M3 5.5 9 3l6 2.5L21 3v15.5L15 21l-6-2.5L3 21zM9 3v15.5M15 5.5V21',
 flag:'M5 21V4Q8 2 12 4T20 4v10q-4 2-8 0t-7 0',
 tent:'M2 20 14 3M22 20 10 3M3 20h18M8 20l4-6 4 6',
 cup:'M7 3h10v6a5 5 0 0 1-10 0zM7 5H3v2a5 5 0 0 0 5 5M17 5h4v2a5 5 0 0 1-5 5M12 14v4M8 21h8M9 21l1-3h4l1 3',
 sound:'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8M19 5q7 7 0 14',
 mute:'M3 9h4l5-5v16l-5-5H3zM17 10l5 5m0-5-5 5',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M9 9a3 3 0 1 1 4.5 2.6Q12 12 12 14M12 17v.1',
 users:'M14 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0M2 20v-1a6 5 0 0 1 6-5h4a6 5 0 0 1 6 5v1M17 4a4 4 0 0 1 0 8M19 15q3 1 3 5',
 check:'m4 12 5 5L20 6',
 save:'M6 17A5 5 0 0 1 6 7.1 7 7 0 0 1 19 9a4 4 0 0 1 0 8M8 16l3 3 6-6',
 lock:'M6 10h12q2 0 2 2v7q0 2-2 2H6q-2 0-2-2v-7q0-2 2-2M8 10V7a4 4 0 1 1 8 0v3M12 14v3',
 share:'M15 6l-7 5m0 2 7 5M9 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0M21 5a3 3 0 1 1-6 0 3 3 0 1 1 6 0M21 19a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 copy:'M9 9h12v12H9zM5 15H3V3h12v2',
 close:'M5 5l14 14m0-14L5 19',
 plus:'M4 12h16M12 4v16',minus:'M4 12h16',focus:'M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0M12 2v5m0 10v5M2 12h5m10 0h5',
 pause:'M8 5v14m8-14v14',play:'M6 4.7Q6 3 8 4l12 7q1.6 1 0 2L8 20q-2 1-2-.7z',
 clock:'M21 13a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 8v5l3 2M10 1h4',
 bolt:'M14 2 4 14h7l-1 8 10-12h-7z',
 user:'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21q0-7 8-7t8 7',
}
const sportArt={
 swim:'<circle cx="33" cy="21" r="4.6" fill="currentColor"/><path d="M5 31q4-3 9-1l10-8-7-6-8 3q-3 .3-2-3l10-5q1-1 3 0l11 9-4 5 5 4-5 2-6-2-7 3z" fill="currentColor"/><path d="M3 33q4 3 9 0t9 0t9 0t9 0t7 0M3 39q4 3 9 0t9 0t9 0t9 0t7 0" fill="none" stroke="currentColor" stroke-width="2.7" stroke-linecap="round"/>',
 bike:'<circle cx="32" cy="9" r="4.2" fill="currentColor"/><g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><circle cx="10" cy="33" r="8" stroke-width="2.8"/><circle cx="38" cy="33" r="8" stroke-width="2.8"/><path d="m22 34 1-8-8-5 9-9 6 7h6" stroke-width="4.4"/><path d="m10 33 7-11m21 11-5-13" stroke-width="2.3"/></g>',
 run:'<circle cx="33" cy="7" r="4.2" fill="currentColor"/><g stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round"><path stroke-width="4.2" d="m12 18 7-6 9 2 5 8 9-2M21 25l9 6-3 11M20 25l-6 9-10 1"/><path stroke-width="6.4" d="m27 15-7 10"/></g>'
}
export function icon(name,size=22){
 if(sportArt[name])return `<svg width="${size}" height="${size}" viewBox="0 0 48 48" aria-hidden="true">${sportArt[name]}</svg>`
 return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="${name==='play'?'currentColor':'none'}" stroke="currentColor" stroke-width="${name==='pause'?4:1.9}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name]}"/></svg>`
}
const flags=[
 '<path fill="#fff" d="M0 0h30v6H0z"/><path fill="#2056be" d="M0 6h30v6H0z"/><path fill="#f34147" d="M0 12h30v6H0z"/>',
 '<rect width="30" height="18" fill="#ed253e"/><path stroke="#ffcd1b" stroke-width="9" d="M0 9h30"/><path fill="#dc471d" d="M7 7h4v5H7z"/>',
 '<rect width="30" height="18" fill="#ed142c"/><circle cx="12" cy="9" r="5.6" fill="#fff"/><circle cx="13.8" cy="9" r="4.5" fill="#ed142c"/><path fill="white" d="M16 9l5-2-3 5V6l3 5z"/>',
 '<rect width="30" height="18" fill="#e52b43"/><path fill="white" d="M0 0h9l4 1.8-4 1.8 4 1.8-4 1.8 4 1.8-4 1.8 4 1.8-4 1.8 4 1.8L9 18H0z"/>',
 '<rect width="30" height="18" fill="#ed253e"/><path stroke="white" stroke-width="12" d="M0 9h30"/><path stroke="#27368a" stroke-width="6" d="M0 9h30"/>',
 '<rect width="30" height="18" fill="#fff"/><circle fill="#e82744" cx="15" cy="9" r="5.5"/>'
]
export const flag=i=>`<svg class="flag" aria-hidden="true" viewBox="0 0 30 18">${flags[i]}</svg>`
export const portrait=`<svg viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="30" fill="#185397"/><path fill="#53ccff" d="M0 3h55L5 48z"/><path fill="#121d35" d="M3 59q0-9 15-15l6-8 15 3-2 6 14 14z"/><path fill="#ec8853" d="m20 23 22-4 1 10 4 5-4 1-3 8-8-1-4 6-9-5 5-11z"/><path fill="#ffb675" d="m38 22 4 5 5 7-5 1-3 7-7-5 2-10z"/><path fill="#0b1630" d="M16 17q17-13 28 3l-2 8-14 4-7 6-6-11z"/><path fill="#ffbb29" d="M10 27Q16 3 37 10l8 9 9 3-22 3z"/><path fill="#f27f19" d="M10 27q1-7 11-13l9-3-7 12z"/><path fill="#041634" d="m26 27 21-4-1 7-12 3z"/><path fill="#40d5ff" d="m31 27 13-2-3 4-7 1z"/><path fill="#fbaa23" d="m6 60 6-13 10-4 9 7 3 10z"/></svg>`
export const styleCity=i=>`--col:${i%3};--row:${i>2?1:0}`
export function stars(){
 let s=327
 const rng=()=>((s=Math.imul(s,16807)>>>0)/4294967296)
 let dots=''
 for(let i=0;i<740;i++){
  const r=rng()**4
  dots+=`<circle cx="${(rng()*1800).toFixed(1)}" cy="${(rng()*1000).toFixed(1)}" r="${(.55+1.25*r).toFixed(2)}" opacity="${(.08+rng()*.52).toFixed(2)}"/>`
 }
 return `<svg class="stars" viewBox="0 0 1800 1000" preserveAspectRatio="xMidYMid slice" fill="#9dc9ff" aria-hidden="true">${dots}</svg>`
}
