import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--hide-scrollbars']});
const p = await b.newPage();
await p.setViewport({width:390,height:844,deviceScaleFactor:1,isMobile:true,hasTouch:true});
await p.goto('https://sivendra143.github.io/pattu-saree/?capture=1',{waitUntil:'networkidle2'});
await new Promise(r=>setTimeout(r,2600));
await p.screenshot({path:'/workspace/pattu/screens/final2-hero-390x844.png'});
await b.close(); console.log('ok');
