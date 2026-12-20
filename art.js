const paths={
 book:'M12 6C8 3 5 4 2 4.5v15C6 19 9 19 12 21c3-2 6-2 10-1.5v-15C18 4 16 3 12 6v15',
 target:'M21 12a9 9 0 1 1-9-9 9 9 0 0 1 9 9ZM17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M13 12a1 1 0 1 1-2 0 1 1 0 1 1 2 0',
 trophy:'M6 3h12v5c0 4.5-2 7-6 7s-6-2.5-6-7V3ZM6 5H2v2c0 3 2 5 5 5M18 5h4v2c0 3-2 5-5 5M12 15v4m-4 2h8m-6-2h4',
 books:'M4 4v16M8 4v16M12 4v16m4-15 4 15M3 7h2m2 9h2',
 flag:'M6 21V4m0 1C10 0 13 8 20 4v10c-7 4-10-4-14 1',
 clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l3 2',
 tag:'M6 4q0-1 1-1h10q1 0 1 1v17l-6-4-6 4Z',
 list:'M8 6h13M8 12h13M8 18h13M3 6h.6M3 12h.6M3 18h.6',
 menu:'M3 5h18M3 12h18M3 19h18',
 close:'m6 6 12 12M6 18 18 6',down:'m6 9 6 6 6-6',back:'m15 6-6 6 6 6',next:'m9 6 6 6-6 6',
 prev:'M5 5v14m14-14L9 12l10 7Z',last:'M19 5v14M5 5l10 7-10 7Z',
 play:'M7 4.7a1 1 0 0 1 1.55-.83L20 11.15a1 1 0 0 1 0 1.7L8.55 20.13A1 1 0 0 1 7 19.3Z',
 pause:'M6.6 4.5h3v15h-3zm7.8 0h3v15h-3z',
 flip:'M3.5 10a8.8 8.8 0 0 1 15-4L21 9m0-5v5h-5M20.5 14a8.8 8.8 0 0 1-15 4L3 15m0 5v-5h5',
 sound:'M3 9h4l5-4v14l-5-4H3ZM16 8q4 4 0 8M19 5q7 7 0 14',
 silent:'M3 9h4l5-4v14l-5-4H3ZM16 10l5 5m-5 0 5-5',
 zoom:'M3 9V4h5m8 0h5v5M3 15v5h5m8 0h5v-5',
 branch:'M6 15V4M6 15a3 3 0 1 1 0 6 3 3 0 1 1 0-6M18 3a3 3 0 1 1 0 6 3 3 0 1 1 0-6M18 9q0 9-9 9',
 bulb:'M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9ZM10 21h4m-2-4v-6m-2-2 2 2 2-2',
 search:'M17.5 10.5a7 7 0 1 1-14 0 7 7 0 1 1 14 0M16 16l5 5',
 check:'m4 12 5 5L20 6',circle:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0m-15 0 3.5 3.5L17 9',
 note:'M13 4H5a2 2 0 0 0-2 2v13q0 2 2 2h13q2 0 2-2v-8M9 12l10-10 3 3-10 10-4 1Z',
 bar:'M4 20v-7m5 7V4m6 16V8m5 12V6',
 grid:'M3 3h18v18H3ZM3 9h18M3 15h18M9 3v18M15 3v18',
 more:'M5 12h.1M12 12h.1M19 12h.1',
 file:'M5 3h9l5 5v13H5Zm9 0v5h5M9 13h6m-6 4h4',
 box:'M3 5h18v14H3ZM10 9l5 3-5 3Z',
 info:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 11v5m0-9v.5',
 eye:'M2 12Q12-4 22 12 12 28 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 reset:'M3 11a9 9 0 1 1 3 8m-3-8V5m0 6h6'
};
function icon(name,size=20,filled=false){
 return '<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" stroke="currentColor" stroke-width="'+(name==='more'?3:1.85)+'" stroke-linecap="round" stroke-linejoin="round" fill="'+(filled?'currentColor':'none')+'"><path d="'+paths[name]+'"/></svg>'
}
const pieces={
 P:[
 'M15 42.5c0-4.7 3-7.7 7.2-9.4l1.4-6.2a9.9 9.9 0 1 1 12.8 0l1.4 6.2C42 34.8 45 37.8 45 42.5l2.2 3.4V50H12.8v-4.1Z',
 'M15 43H45M23.2 28h13.6','M15 43H45M23.2 28h13.6M23.5 17.5q1.6-4 5.4-4.4'],
 R:[
 'M11 9h8v7h7V9h8v7h7V9h8v13l-6.5 5v13l4 3v3l3 2v4h-39v-4l3-2v-3l4-3V27L11 22Z',
 'M12 22h36M17.5 27h25M17.5 40h25m-29 5h33','M12 22h36M17.5 27h25M17.5 40h25m-29 5h33M21 30v7'],
 N:[
 'M12 51c0-7.4 3.9-12.6 11.2-17.6 4.6-3.1 6.5-5 7.4-9.8l-6.2 6.2c-2.3 1.8-5.6 2.1-7.5 3.1l-3.8 4c-1.6 1.9-3.4 1.6-5.5.2-2.4-1.7-3-3.5-1.4-6.5l8.2-12 1.7-5.1 4.3-1.5L19 5.5q5.7 1 8.2 5C43 9.3 52.7 26 51.4 51Z',
 'M27 11Q47 18 45 47M9 32.5l1-1.3M18.6 20l3-2','M27 11Q47 18 45 47M9 32.5l1-1.3M18.6 20l3-2M30.5 24Q31 32 22 38q-4 3-5 7'],
 B:[
 'M9 48q6-5 12-4l1.8-5h-3.5v-4C7 27 19 17 27 12a4.4 4.4 0 1 1 6 0c8 5 20 15 7.7 23v4h-3.5l1.8 5q6-1 12 4v3q-12-2-21 1-9-3-21-1Z',
 'M19.5 35h21m-18 4h15M21 44q9-2 18 0M30 20v10m-4-5h8','M19.5 35h21m-18 4h15M21 44q9-2 18 0M30 20v10m-4-5h8M20 27q0-5 6-9'],
 Q:[
 'M7 17l12 12-2-16 9 15 4-18 4 18 9-15-2 16 12-12-7 22-2 5 4 4v4H12v-4l4-4-2-5Z',
 'M14 38q16-4 32 0m-30 6q14-4 28 0M13 48q17-3 34 0','M14 38q16-4 32 0m-30 6q14-4 28 0M13 48q17-3 34 0',
 '<circle cx="7" cy="16" r="3"/><circle cx="17" cy="12" r="3"/><circle cx="30" cy="9" r="3"/><circle cx="43" cy="12" r="3"/><circle cx="53" cy="16" r="3"/>'],
 K:[
 'M14 39C-4 20 14 10 25 22 20 10 40 10 35 22 46 10 64 20 46 39v10q-16 5-32 0Z',
 'M30 4v10M25 8h10M14 38q16-5 32 0M14 44q16-5 32 0M25 22l5 11 5-11','M14 38q16-5 32 0M14 44q16-5 32 0M14 24q6-6 13 8m19-8q-6-6-13 8M26 21q4-7 8 0',
 '<path d="M30 4v10M25 8h10" stroke-width="3.4"/>']
};
function figure(code){
 const p=code.toUpperCase(),dark=code!==p,[shape,detail,light,more='']=pieces[p];
 return '<svg class="piece" aria-hidden="true" viewBox="0 0 60 60" fill="'+(dark?'#202626':'#fffef8')+'" stroke="#151c1b" stroke-width="2.55" stroke-linejoin="round" stroke-linecap="round"><path d="'+shape+'"/>'+more+'<path d="'+(dark?light:detail)+'" fill="none" stroke="'+(dark?'#eceeea':'#151c1b')+'" stroke-width="'+(dark?1.6:2.05)+'"/></svg>'
}
