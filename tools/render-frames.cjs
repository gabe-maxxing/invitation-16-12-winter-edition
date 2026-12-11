// Render a source MP4 at exact frame centres; no recording clock or screenshot timing.
const fs=require("node:fs"),path=require("node:path"),http=require("node:http");
const {chromium}=require(process.env.PLAYWRIGHT_MODULE || "playwright");
const [src,dest]=process.argv.slice(2);
const size=fs.statSync(src).size;
const server=http.createServer((req,res)=>{
  if(req.url!=="/film.mp4"){res.setHeader('content-type','text/html; charset=utf-8');res.end('<!doctype html><video muted preload="auto" src="/film.mp4"></video><canvas></canvas>');return;}
  const range=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range || "");
  const start=range?Number(range[1]):0,end=range?.[2]?Math.min(Number(range[2]),size-1):size-1;
  if(start>end){res.writeHead(416);res.end();return;}
  res.writeHead(range?206:200,{"content-type":"video/mp4","accept-ranges":"bytes","content-length":end-start+1,...(range?{"content-range":'bytes '+start+'-'+end+'/'+size}:{})});
  const stream=fs.createReadStream(src,{start,end});res.on("close",()=>stream.destroy());stream.pipe(res);
});
(async()=>{
  let browser;
  try{
    await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
    browser=await chromium.launch({executablePath:process.env.CHROMIUM || undefined});
    const page=await browser.newPage();await page.goto("http://127.0.0.1:"+server.address().port);
    await page.waitForFunction(()=>document.querySelector("video").readyState>=2);
    const count=await page.evaluate(()=>{
      const video=document.querySelector("video"),canvas=document.querySelector("canvas");
      canvas.width=864;canvas.height=1080;
      return Math.round(video.duration*30);
    });
    fs.mkdirSync(dest,{recursive:true});
    for(let i=0;i<count;i++){
      const png=await page.evaluate(async t=>{
        const video=document.querySelector("video"),canvas=document.querySelector("canvas");
        await new Promise((ok,fail)=>{
          video.addEventListener("seeked",ok,{once:true});video.onerror=fail;
          video.currentTime=Math.min(t,video.duration-.00001);
        });
        canvas.getContext("2d").drawImage(video,0,0,canvas.width,canvas.height);
        return canvas.toDataURL("image/png").split(",")[1];
      },(i+.5)/30);
      fs.writeFileSync(path.join(dest,String(i+1).padStart(5,"0")+".png"),Buffer.from(png,"base64"));
    }
  }finally{await browser?.close();server.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
