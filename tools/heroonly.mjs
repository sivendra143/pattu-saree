import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--hide-scrollbars','--font-render-hinting=none']});
const p = await b.newPage();
await p.setViewport({width:1600,height:900,deviceScaleFactor:1});
await p.goto('http://localhost:8899/index.html?capture=1',{waitUntil:'networkidle2'});
await new Promise(r=>setTimeout(r,2600));
await p.screenshot({path:'/workspace/pattu/screens/leg-hero-1600x900.png'});
await b.close(); console.log('ok');
