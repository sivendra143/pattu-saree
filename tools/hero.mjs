import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--hide-scrollbars','--font-render-hinting=none']});
for (const vp of [{w:1600,h:900,n:'1600x900'},{w:390,h:844,n:'390x844'}]) {
  const p = await b.newPage();
  await p.setViewport({width:vp.w,height:vp.h,deviceScaleFactor:1,isMobile:vp.w<500,hasTouch:vp.w<500});
  await p.goto('http://localhost:8899/index.html?capture=1',{waitUntil:'networkidle2'});
  await new Promise(r=>setTimeout(r,2500));
  await p.screenshot({path:`/workspace/pattu/screens/f-hero-${vp.n}.png`});
  await p.close();
}
await b.close();
