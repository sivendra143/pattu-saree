import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--hide-scrollbars','--font-render-hinting=none']});
const BASE=process.env.PATTU_URL || 'https://sivendra143.github.io/pattu-saree/?capture=1';
for (const vp of [{w:1600,h:900,n:'1600x900'},{w:390,h:844,n:'390x844'}]) {
  const p = await b.newPage();
  await p.setViewport({width:vp.w,height:vp.h,deviceScaleFactor:1,isMobile:vp.w<500,hasTouch:vp.w<500});
  await p.goto(BASE,{waitUntil:'networkidle2'});
  await new Promise(r=>setTimeout(r,2600));
  await p.screenshot({path:`/workspace/pattu/screens/final-hero-${vp.n}.png`});
  for (const [n,sel,off] of [['moods','#moods',0],['look','#look',0],['rack','#rack',0],['motion','#silk-in-motion',0],['bridal','#bridal',0],['house','#house',0]]) {
    await p.evaluate((s,o)=>{const el=document.querySelector(s);const top=el.getBoundingClientRect().top+window.scrollY;window.scrollTo({top:Math.max(0,top+window.innerHeight*o),behavior:'instant'});},sel,off);
    await new Promise(r=>setTimeout(r,1700));
    await p.screenshot({path:`/workspace/pattu/screens/final-${n}-${vp.n}.png`});
  }
  await p.close();
}
await b.close();
console.log('ok');
