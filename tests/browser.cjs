const assert=require("node:assert/strict");
const {chromium}=require("playwright");
const {pathToFileURL}=require("node:url");
const path=require("node:path");
(async()=>{
 const browser=await chromium.launch({headless:true});
 try{
 const page=await browser.newPage({viewport:{width:390,height:844}});const errors=[];page.on("pageerror",e=>errors.push(e.message));
 await page.goto(pathToFileURL(path.join(__dirname,"../index.html")).href);
 const cell=i=>page.locator(".cell").nth(i);
 await page.locator('input[value="local"]').check();
 await page.locator("#format").selectOption("best3");await page.locator(".primary").click();
 for(const i of [0,3,1,4,2])await cell(i).click();
 assert.match(await page.locator("#result-title").textContent(),/wins the round/);
 await page.locator("#restart").click();
 for(const i of [0,3,1,4,2])await cell(i).click();
 assert.match(await page.locator("#result-title").textContent(),/wins the match/);
 await page.locator("#restart").click();await cell(0).click();await page.locator("#undo").click();assert.equal(await cell(0).textContent(),"");
 await page.locator("#hint").click();assert.equal(await page.locator(".suggested").count(),1);
 await page.locator("#theme").selectOption("neon");assert.equal(await page.locator("html").getAttribute("data-theme"),"neon");
 await page.locator("#daily").click();const answer=await page.evaluate(()=>Arcade.puzzleFor(Arcade.dayKey()).answer);await cell(answer).click();assert.match(await page.locator("#result-title").textContent(),/Puzzle solved/);
 await page.reload();assert.equal(await page.locator("#xp").textContent(),"25 XP");assert.equal(await page.locator("#theme").inputValue(),"neon");
 await page.locator('input[value="ai"]').check();await page.locator("#mark").selectOption("O");await page.locator(".primary").click();await page.waitForFunction(()=>document.querySelectorAll(".cell.x").length===1);
 await page.locator("#reset").click();await page.waitForTimeout(450);assert.equal(await page.locator(".cell.x,.cell.o").count(),0);
 await page.locator("#mark").selectOption("X");await page.locator("#format").selectOption("blitz");await page.locator(".primary").click();assert.equal(await page.locator("#clock").isVisible(),true);assert.equal(await page.locator("#hint").isDisabled(),true);
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);assert.deepEqual(errors,[]);
 console.log("Browser smoke checks passed");
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
