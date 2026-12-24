const paths={
 play:'M7 4l13 8-13 8z',playcircle:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M10 8l6 4-6 4z',
 ball:'M3 16C3 8 10 3 17 3l4 .5.2 4C21 16 13 22 4 21zM7 7l10 10M10 10l4 4M9 13l4-4M5 12l7 7M12 5l7 7',
 pad:'M5 6Q2 7 2 17q0 4 4 1l3-3h6l3 3q4 3 4-1 0-10-3-11Q16 5 12 6 8 5 5 6M6 10.5h4M8 8.5v4M15 11h.1M18 9h.1',
 book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
 bars:'M4 20v-8h3v8zM11 20V4h3v16zM18 20V9h3v11z',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4.5 2.6Q12 12 12 14M12 17h.01',
 install:'M5 15v5h14v-5M12 3v12M7 10l5 5 5-5',
 warm:'M12 2C14 6 9 8 13 12c2-1 3-3 3-6 6 6 6 16-4 16S1 11 8 6q-1 4 1 5C8 7 11 6 12 2z',
 calendar:'M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2M7 3v4M17 3v4M3 10h18M8 15l3 3 5-5',
 target:'M21 12a9 9 0 1 1-9-9M16 12a4 4 0 1 1-4-4M12 12l9-9M16 8V4l3-2v3h3l-2 3z',
 expand:'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5',
 shrink:'M9 4v5H4m11-5v5h5M4 15h5v5m11-5h-5v5',
 share:'M4 10v10h16V10M12 15V3m-5 5 5-5 5 5',
 next:'M5 12h14m-6-6 6 6-6 6',
 chev:'M9 6l6 6-6 6', down:'M6 9l6 6 6-6',
 prev:'M19 12H5m6-6-6 6 6 6',left:'M18 18 6 6m0 10V6h10',right:'M6 18 18 6M8 6h10v10',
 bolt:'M14 2 4 14h7l-1 8 10-12h-7z',
 clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l4 2',
 flag:'M5 21V4c5-4 9 4 15 0v10c-6 4-10-4-15 0',
 trophy:'M6 3h12v5q0 7-6 7T6 8zM6 5H2q0 6 5 6M18 5h4q0 6-5 6M12 15v5M8 21h8',
 replay:'M3 4v6h6M3 10a9 9 0 1 1 1 7',
 save:'M12 21C5 16 2 13 2 8a5 5 0 0 1 10-1 5 5 0 0 1 10 1c0 5-3 8-10 13z',
 settings:'M4 7h5m4 0h7M4 17h10m4 0h2M13 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0M18 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
 pause:'M8 5v14M16 5v14',copy:'M9 9h11v12H9zM5 16H3V3h12v2',
 check:'M4 12l5 5L20 6',close:'M5 5L15 15M15 5L5 15',
 info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v6M12 7h.01',
 mail:'M3 5h18v14H3zM3 6l9 7 9-7',
 route:'M4 19h11a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h11M16 3l4 4-4 4',
 shield:'M12 2l9 4v6q0 6-9 10-9-4-9-10V6zM8 12l3 3 5-6',
 eye:'M2 12Q12-3 22 12 12 27 2 12M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 star:'M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z',
 trash:'M4 6h16M6 6l1 15h10l1-15M9 6V3h6v3M10 10v7m4-7v7'
}
export function icon(name){
 if(!paths[name])throw Error('Missing icon '+name)
 return '<svg class="i i-'+name+'" aria-hidden="true" width="20" height="20" viewBox="0 0 '+(name==='close'?'20 20':'24 24')+'" fill="'+(name==='play'?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.85" stroke-linejoin="round" stroke-linecap="round"><path d="'+paths[name]+'"/></svg>'
}
