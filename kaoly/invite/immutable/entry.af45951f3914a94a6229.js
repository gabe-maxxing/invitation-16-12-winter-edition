if(document.documentElement.classList.contains("organiser")){
  const $=id=>document.getElementById(id);
  const asset="/invitation-16-12-winter-edition/kaoly/invite/immutable/organisers.977e0ba38188f7a738e3.gif";
  const poster=$("poster");
  poster.fetchPriority="high";
  poster.src="/invitation-16-12-winter-edition/kaoly/invite/immutable/organisers-first.d3ec218d2851ab320fe4.webp";
  poster.hidden=false;
  $("guest").textContent="Tom";$("team").textContent="Équipe · kaoly";$("team").hidden=false;
  $("status").textContent="";
  const {setShareFile}=await import("/invitation-16-12-winter-edition/kaoly/invite/immutable/share.903e8c0a80d228e8ca39.js");
  setShareFile(asset,null,"organiser");
  await poster.decode().catch(()=>{});
  performance.mark("art-drawn");
  const motion=matchMedia("(prefers-reduced-motion: reduce)");
  function animate(){
    if(motion.matches){$("animation").hidden=true;return;}
    $("animation").src=asset;$("animation").hidden=false;
  }
  animate();motion.addEventListener("change",animate);
  if(navigator.canShare)fetch(asset,{cache:"force-cache"}).then(r=>r.ok?r.blob():null)
    .then(blob=>{if(blob)setShareFile(asset,blob,"organiser");}).catch(()=>{});
}else{
  await import("/invitation-16-12-winter-edition/kaoly/invite/immutable/view.2d034114adfa870c1fcd.js");
}
