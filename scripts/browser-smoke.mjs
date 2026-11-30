import { chromium } from 'playwright';
import assert from 'node:assert/strict';
const base = 'http://127.0.0.1:3000';
for(let attempt=0;;attempt++){
  try { const r = await fetch(base+'/api/health',{signal:AbortSignal.timeout(2000)}); if(r.ok) break; }
  catch {}
  if(attempt>=60) throw new Error('Offline application did not start');
  await new Promise(r=>setTimeout(r,500));
}
const browser = await chromium.launch({headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
let passed=0;
try {
  for(const viewport of [{width:1440,height:900},{width:390,height:844}]){
    const context=await browser.newContext({viewport,serviceWorkers:'block',reducedMotion:'reduce'});
    const errors=[];
    // Network namespace has no external network; additionally refuse all external browser requests.
    await context.route('**/*',route=>new URL(route.request().url()).origin===base?route.continue():route.abort());
    const page=await context.newPage();
    page.on('pageerror',()=>errors.push('uncaught browser exception'));
    page.on('console',m=>{if(m.type()==='error'&&/\[ErrorBoundary\]|maximum update depth|too many re-renders|minified react error/i.test(m.text()))errors.push('React rendering error');});
    async function healthy(){
      assert.equal(await page.getByText('Dashboard View Recovery',{exact:true}).count(),0);
      assert.equal(await page.getByText(/UNRESOLVED_STARTUP_PROFILE/).count(),0);
      assert.equal(errors.length,0,errors.join('; '));
    }
    async function check(name,fn){await fn();await healthy();passed++;console.log('PASS browser:',viewport.width,name);}
    await check('public homepage',async()=>{
      await page.goto(base+'/',{waitUntil:'domcontentloaded'});
      await page.getByTestId('public-home-page').waitFor({state:'visible',timeout:30000});
      await page.getByRole('heading',{level:1}).first().waitFor({state:'visible'});
      await page.getByTestId('app-navbar').getByTestId('forge-brand-mark').waitFor({state:'visible'});
    });
    await check('login navigation',async()=>{
      await page.getByTestId('public-login-cta').click();
      await page.getByRole('heading',{name:'Sign In to Signal Forge'}).waitFor({timeout:30000});
      assert.equal(new URL(page.url()).pathname,'/login');
    });
    await check('guest protected console redirect',async()=>{
      await page.goto(base+'/test-console',{waitUntil:'domcontentloaded'});
      await page.waitForURL(base+'/',{timeout:30000});
      await page.getByTestId('public-home-page').waitFor({timeout:30000});
    });
    await check('guest trading desk and research endpoint denied',async()=>{
      await page.goto(base+'/trading-desk',{waitUntil:'domcontentloaded'});
      await page.waitForURL(base+'/login',{timeout:30000});
      await page.getByRole('heading',{name:'Sign In to Signal Forge'}).waitFor({timeout:30000});
      const response=await context.request.get(base+'/api/research/scalp-watch?symbol=BTCUSDT&interval=1m');
      assert.ok([401,403].includes(response.status()),'Anonymous research request must be denied');
      assert.equal(await page.getByTestId('trading-style-desk').count(),0);
    });
    await check('Sentinel artwork and public footer',async()=>{
      await page.goto(base+'/welcome',{waitUntil:'domcontentloaded'});
      const hero=page.getByTestId('sentinel-hero');
      await hero.waitFor({state:'visible',timeout:30000});
      const artwork=hero.locator('img');
      await artwork.evaluate(async img=>{await img.decode();});
      assert.ok(await artwork.evaluate(img=>img.complete&&img.naturalWidth>0&&img.naturalHeight>0),'Sentinel image must decode');
      const inlays=hero.getByTestId('sentinel-brand-inlays');
      await inlays.waitFor({state:'visible'});
      const headerMark=page.getByTestId('forge-brand-mark');
      const geometry=await headerMark.locator('path').evaluateAll(paths=>paths.map(p=>p.getAttribute('d')));
      for(const key of ['sentinel-laptop-brand','sentinel-chest-brand']){
        assert.deepEqual(await hero.getByTestId(key).locator('path').evaluateAll(paths=>paths.map(p=>p.getAttribute('d'))),geometry,'Artwork brand must use exact header geometry');
      }
      const imageBounds=await artwork.boundingBox(),overlayBounds=await inlays.boundingBox();
      assert.ok(imageBounds&&overlayBounds);
      for(const k of ['x','y','width','height'])assert.ok(Math.abs(imageBounds[k]-overlayBounds[k])<1,'Brand inlay must align to artwork');

      const asset=await context.request.get(base+'/signal-forge-sentinel.webp');
      assert.equal(asset.status(),200);
      assert.match(asset.headers()['content-type'],/image\/webp/i);
      assert.ok((await asset.body()).length>1000);
      const footer=page.getByTestId('footer-social-preview');
      assert.equal(await footer.locator('li').count(),6);
      assert.equal(await footer.locator('a').count(),0);
      assert.equal(await page.locator('footer').getByText(/Built with assistance from ChatGPT|Co-developed with Gemini/).count(),0);
      assert.equal(await hero.locator('.forge-sentinel-light').evaluate(el=>getComputedStyle(el).animationName),'none');
      for(const theme of ['Dark Forge','Light Forge']){
        await page.getByRole('button',{name:theme,exact:true}).click();
        assert.ok(await artwork.isVisible());
        const ratios=await page.locator('#guide').evaluate(guide=>{
          const lum=color=>{const rgb=color.match(/[\d.]+/g).slice(0,3).map(Number).map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4;});return .2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2];};
          const ratio=(selector,bgSelector)=>{const el=guide.querySelector(selector);const bg=bgSelector?guide.querySelector(bgSelector):guide.closest('.neo-page');const a=lum(getComputedStyle(el).color),b=lum(getComputedStyle(bg).backgroundColor);return (Math.max(a,b)+.05)/(Math.min(a,b)+.05);};
          return [ratio('h2'),ratio('.neo-guide-label'),ratio('p'),ratio('.neo-guide-title','.neo-guide-card'),ratio('.neo-guide-answer p','.neo-guide-answer'),ratio('button[aria-pressed="true"]','button[aria-pressed="true"]'),ratio('button[aria-pressed="false"]','button[aria-pressed="false"]')];
        });
        assert.ok(ratios.every(r=>r>=4.5),'Guide text contrast must be >=4.5:1: '+ratios.join(', '));
        assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),'Welcome page must fit viewport');
      }
    });
    await check('shared market expansion roadmap',async()=>{
      for(const route of ['/','/welcome']){
        await page.goto(base+route,{waitUntil:'domcontentloaded'});
        const roadmap=page.getByTestId('market-expansion-roadmap');
        await roadmap.waitFor({state:'visible',timeout:30000});
        const verify=async()=>{
          assert.deepEqual(await roadmap.locator('h3').allTextContents(),['Cryptocurrency','Forex','Options & Binary Options']);
          assert.deepEqual(await roadmap.locator('[data-market]').evaluateAll(nodes=>nodes.map(n=>n.dataset.release)),['IN_DEVELOPMENT','NOT_RELEASED','NOT_RELEASED']);
          assert.equal(await roadmap.locator('a,button').count(),0);
          const cards=await roadmap.locator('.sf-roadmap-card').evaluateAll(nodes=>nodes.map(n=>({left:n.getBoundingClientRect().left,right:n.getBoundingClientRect().right})));
          assert.ok(cards.every(c=>c.left>=-1&&c.right<=viewport.width+1),'Roadmap fits viewport');
        };
        await verify();
        if(route==='/welcome')for(const theme of ['Dark Forge','Light Forge']){
          await page.getByRole('button',{name:theme,exact:true}).click();
          await verify();
        }
      }
    });
    await check('news scenario lab works on both public views',async()=>{
      for(const route of ['/','/welcome']){
        await page.goto(base+route,{waitUntil:'domcontentloaded'});
        const lab=page.getByTestId('news-intelligence-preview');
        await lab.waitFor({state:'visible',timeout:30000});
        const verify=async()=>{
          const response=lab.getByTestId('news-scenario-response');
          for(const [label,heading] of [['Above forecast','Potential USD strength'],['Below forecast','Potential USD weakness'],['In line','No directional edge']]){
            await lab.getByRole('button',{name:label,exact:true}).click();
            assert.equal(await lab.getByRole('button',{name:label,exact:true}).getAttribute('aria-pressed'),'true');
            assert.equal(await response.getByRole('heading').textContent(),heading);
          }
          assert.equal(await lab.getByText(/Hypothetical education only/).count(),1);
          assert.ok(await lab.evaluate(el=>el.getBoundingClientRect().right<=window.innerWidth+1),'News preview fits viewport');
          const inside=await lab.locator('.sf-news-panel').evaluate(el=>el.scrollWidth<=el.clientWidth+1);
          assert.ok(inside,'News preview panel must not overflow');
        };
        await verify();
        if(route==='/welcome')for(const theme of ['Dark Forge','Light Forge']){
          await page.getByRole('button',{name:theme,exact:true}).click();
          await verify();
        }
      }
    });
    await check('pricing route',async()=>{
      await page.goto(base+'/welcome',{waitUntil:'domcontentloaded'});
      const mark=page.getByTestId('forge-brand-mark');
      await mark.waitFor({state:'visible'});
      await page.getByRole('button',{name:'Dark Forge',exact:true}).click();
      const readPalette=()=>mark.evaluate(el=>['.forge-abstract-outer','.forge-abstract-core'].map(s=>getComputedStyle(el.querySelector(s)).fill));
      const dark=await readPalette();
      await page.getByRole('button',{name:'Light Forge',exact:true}).click();
      const light=await readPalette();
      assert.deepEqual(dark,['rgb(246, 241, 233)','rgb(210, 166, 106)']);
      assert.deepEqual(light,['rgb(38, 40, 42)','rgb(131, 89, 46)']);
      await page.goto(base+'/pricing',{waitUntil:'domcontentloaded'});
      await page.getByTestId('forge-brand-mark').waitFor({state:'visible'});
      await page.getByRole('heading',{name:'A workspace that grows with you.'}).waitFor({timeout:30000});
    });
    await check('unknown route recovery',async()=>{
      await page.goto(base+'/offline-browser-test-unknown',{waitUntil:'domcontentloaded'});
      await page.waitForURL(base+'/',{timeout:30000});
      await page.getByTestId('public-home-page').waitFor({timeout:30000});
    });
    await context.close();
  }
  console.log('BROWSER_SMOKE_VERIFIED_CHECKS='+passed);
}finally{await browser.close();}
