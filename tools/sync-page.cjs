/* Keep the deployable HTML and editable source files in sync. */
const fs=require("node:fs");
const path=require("node:path");
const root=path.join(__dirname,"..");
const read=name=>fs.readFileSync(path.join(root,name),"utf8");
const original=read("index.html");
const render=(source,style,scripts)=>source.replace(/<!-- GRID:STYLE:START -->[\s\S]*?<!-- GRID:STYLE:END -->/,'<!-- GRID:STYLE:START -->\n<style>\n'+style+'\n</style>\n<!-- GRID:STYLE:END -->').replace(/<!-- GRID:SCRIPTS:START -->[\s\S]*?<!-- GRID:SCRIPTS:END -->/,'<!-- GRID:SCRIPTS:START -->\n<script>\n'+scripts.join("\n;\n")+'\n</script>\n<!-- GRID:SCRIPTS:END -->');
const output=render(original,read("style.css"),["engine.js","arcade.js","script.js"].map(read));
if(process.argv.includes("--check")){if(original!==output){console.error("index.html is stale. Run node tools/sync-page.cjs");process.exitCode=1;}}
else fs.writeFileSync(path.join(root,"index.html"),output);
