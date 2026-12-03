import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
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
    await check('compact header ticker and exact cross-market selection',async()=>{
      const header=page.getByTestId('app-navbar');
      assert.equal(await header.getByTestId('live-price-strip').count(),1);
      assert.equal(await header.getByRole('navigation',{name:'Primary Navigation'}).count(),0);
      const ticker=header.getByTestId('live-price-strip');
      await ticker.getByRole('button',{name:'Pause market ticker'}).click();
      assert.equal(await ticker.getByRole('button',{name:'Resume market ticker'}).getAttribute('aria-pressed'),'true');
      await ticker.getByRole('button',{name:'Open EUR/USD chart (provider unavailable)',exact:true}).first().click();
      await page.locator('#non-crypto-market-chart').getByRole('heading',{name:'EUR/USD',exact:true}).waitFor();
      assert.equal(await page.locator('#non-crypto-market-chart').getByText('Market data unavailable',{exact:true}).count(),1);
      assert.equal(await page.getByTestId('public-live-market-overview').count(),0);
      await page.locator('#non-crypto-market-chart').getByRole('button',{name:'Back to crypto chart'}).click();
      await page.getByTestId('public-live-market-overview').waitFor();
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),'Compact header must fit viewport');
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
      await page.goto(base+'/welcome',{waitUntil:'domcontentloaded'});
      const deskLink=page.getByTestId('landing-trading-desk');
      await deskLink.waitFor({state:'visible',timeout:30000});
      assert.equal(await deskLink.getAttribute('href'),'/trading-desk');
      await deskLink.click();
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
      assert.equal(await hero.locator('.forge-hero-hologram svg').count(),1,'Decorative globe must render alongside unchanged robot artwork');
      const asset=await context.request.get(base+'/Neon%20Signal%20Forge%20Trading%20Robot.png');
      assert.equal(asset.status(),200);
      assert.match(asset.headers()['content-type'],/image\/png/i);
      assert.equal(createHash('sha256').update(await asset.body()).digest('hex'),'9f57635fe4c67205f14bd3ec9c2b04a394b6cdfec6c3f00d99e5c7546d68fd7a','Exact approved integrated artwork required');
      const footer=page.getByTestId('footer-social-preview');
      assert.equal(await footer.locator('li').count(),6);
      assert.equal(await footer.locator('a').count(),0);
      assert.equal(await page.locator('footer').getByText(/Built with assistance from ChatGPT|Co-developed with Gemini/).count(),0);
      assert.equal(await hero.locator('.forge-globe-land').evaluate(el=>getComputedStyle(el).animationName),'none','Reduced-motion preference must stop globe motion');
      await hero.getByRole('button',{name:'Pause motion'}).click();
      assert.equal(await hero.getAttribute('data-motion'),'paused');
      await hero.getByRole('button',{name:'Resume motion'}).click();
      assert.equal(await hero.getAttribute('data-motion'),'running');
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
      assert.deepEqual(dark,['rgb(233, 237, 241)','rgb(243, 155, 36)']);
      assert.deepEqual(light,['rgb(34, 39, 45)','rgb(185, 99, 12)']);
      await page.goto(base+'/pricing',{waitUntil:'domcontentloaded'});
      await page.getByTestId('forge-brand-mark').waitFor({state:'visible'});
      await page.getByRole('heading',{name:'A workspace that grows with you.'}).waitFor({timeout:30000});
    });
    await check('shared Forge appearance survives public, auth and settings navigation',async()=>{
      await page.goto(base+'/welcome',{waitUntil:'domcontentloaded'});
      await page.getByRole('button',{name:'Light Forge',exact:true}).click();
      await page.goto(base+'/login',{waitUntil:'domcontentloaded'});
      const shell=page.getByTestId('forge-app-shell');
      await shell.waitFor({state:'visible',timeout:30000});
      await page.getByRole('heading',{name:'Sign In to Signal Forge'}).waitFor();
      assert.equal(await shell.getAttribute('data-forge-theme'),'light');
      assert.equal(await shell.evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(244, 245, 247)');
      const authCard=page.locator('.forge-auth-card');
      assert.equal(await authCard.evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(255, 255, 255)');
      assert.equal(await authCard.locator('h1').evaluate(el=>getComputedStyle(el).color),'rgb(34, 39, 45)');
      await page.getByTestId('global-forge-theme-switch').click();
      assert.equal(await shell.getAttribute('data-forge-theme'),'dark');
      await page.goto(base+'/pricing',{waitUntil:'domcontentloaded'});
      await page.getByRole('heading',{name:'A workspace that grows with you.'}).waitFor();
      assert.equal(await page.locator('.neo-page').getAttribute('data-neo-theme'),'dark');
      await page.goto(base+'/settings?section=exchanges',{waitUntil:'domcontentloaded'});
      const diagnostics=page.getByTestId('provider-diagnostics');
      await diagnostics.waitFor({state:'visible',timeout:30000});
      assert.equal(await shell.getAttribute('data-forge-theme'),'dark');
      assert.equal(await diagnostics.count(),1);
      assert.equal(await page.getByTestId('research-stream-watch-btn').count(),0);
      await diagnostics.getByRole('button',{name:'Data provider diagnostics · Show'}).click();
      assert.equal(await page.getByTestId('research-stream-watch-btn').count(),1);
      assert.ok(await page.getByTestId('research-stream-watch-btn').isDisabled());
      assert.ok(await page.getByTestId('public-spot-probe-btn').isDisabled());
      await diagnostics.getByRole('button',{name:'Data provider diagnostics · Hide'}).click();
      assert.equal(await page.getByTestId('research-stream-watch-btn').count(),0);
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
