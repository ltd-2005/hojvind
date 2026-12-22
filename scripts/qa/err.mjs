import { chromium } from 'playwright-core'; import { globSync } from 'node:fs';
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || globSync('/opt/pw-browsers/chromium-*/chrome-linux*/chrome')[0] }); const p = await b.newPage();
p.on('pageerror', (e) => console.log(e.stack.split('\n').slice(0, 5).join('\n'))); await p.goto(process.argv[2]); await p.waitForTimeout(1500); await b.close();
