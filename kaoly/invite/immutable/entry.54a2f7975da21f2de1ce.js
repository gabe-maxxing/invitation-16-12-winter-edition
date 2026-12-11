if(document.documentElement.classList.contains("organiser")){
  const $=id=>document.getElementById(id);
  const asset="/invitation-16-12-winter-edition/kaoly/invite/immutable/organisers.977e0ba38188f7a738e3.gif";
  const poster=$("poster");
  poster.fetchPriority="high";
  poster.src="/invitation-16-12-winter-edition/kaoly/invite/immutable/organisers-first.d3ec218d2851ab320fe4.webp";
  poster.hidden=false;
  $("guest").textContent="Tom";$("team").textContent="Équipe · kaoly";$("team").hidden=false;
  $("status").textContent="";
  const {setShareFile}=await import("/invitation-16-12-winter-edition/kaoly/invite/immutable/share.4aa101d25512e9e49dcf.js");
  setShareFile(asset);
  await poster.decode().catch(()=>{});
  performance.mark("art-drawn");
  const motion=matchMedia("(prefers-reduced-motion: reduce)");
  function animate(){
    if(motion.matches){$("animation").hidden=true;return;}
    $("animation").src=asset;$("animation").hidden=false;
  }
  animate();motion.addEventListener("change",animate);
  if(navigator.canShare)fetch(asset,{cache:"force-cache"}).then(r=>r.ok?r.blob():null)
    .then(blob=>{if(blob)setShareFile(asset,blob);}).catch(()=>{});
}else{
  await import("/invitation-16-12-winter-edition/kaoly/invite/immutable/view.c7d9289830639e35f6a5.js");
}
