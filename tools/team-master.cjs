// Invoke the authoritative Codex B clip contract on its own origin.
const fs=require("node:fs");
const {chromium}=require(process.env.PLAYWRIGHT_MODULE || "playwright");
const [manifest,id,destination]=process.argv.slice(2);
(async()=>{
  const team=JSON.parse(fs.readFileSync(manifest,"utf8")).find(t=>"team-"+t.tn===id);
  if(!team)throw new Error("Missing team "+id);
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM || undefined});
  try{
    const page=await browser.newPage();await page.goto(process.env.TEAM_CLIP_URL);
    await page.waitForFunction(()=>typeof window.KaolyClip?.make==="function");
    const bytes=await page.evaluate(async team=>{
      const blob=await window.KaolyClip.make(team,{format:"mp4",lang:"fr"});
      return await new Promise((ok,fail)=>{const reader=new FileReader();reader.onload=()=>ok(reader.result.split(",")[1]);reader.onerror=fail;reader.readAsDataURL(blob);});
    },team);
    fs.writeFileSync(destination,Buffer.from(bytes,"base64"));
  }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
