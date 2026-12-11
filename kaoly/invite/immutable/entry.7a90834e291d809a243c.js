if(document.documentElement.classList.contains("role-card")){
  const $=id=>document.getElementById(id);
  const judge=document.documentElement.classList.contains("judge");
  const basename=judge?"judge":"organiser";
  const asset=judge?"/invitation-16-12-winter-edition/kaoly/invite/immutable/judge.47ef7f17a9e9915ea5e9.gif":"/invitation-16-12-winter-edition/kaoly/invite/immutable/organisers.977e0ba38188f7a738e3.gif";
  const poster=$("poster");
  poster.fetchPriority="high";
  poster.src=judge?"/invitation-16-12-winter-edition/kaoly/invite/immutable/judge-first.8110b6f6a72f51a54071.webp":"/invitation-16-12-winter-edition/kaoly/invite/immutable/organisers-first.d3ec218d2851ab320fe4.webp";
  if(judge){
    poster.alt="Membre du jury · KAOLY Hackathon #001";
    $("animation").alt=poster.alt;
  }
  poster.hidden=false;
  $("guest").textContent=judge?"Membre du jury":"Tom";$("team").textContent=judge?"Jury · KAOLY #001":"Équipe · kaoly";$("team").hidden=false;
  $("status").textContent="";
  const {setShareFile}=await import("/invitation-16-12-winter-edition/kaoly/invite/immutable/share.903e8c0a80d228e8ca39.js");
  setShareFile(asset,null,basename);
  await poster.decode().catch(()=>{});
  performance.mark("art-drawn");
  const motion=matchMedia("(prefers-reduced-motion: reduce)");
  function animate(){
    if(motion.matches){$("animation").hidden=true;return;}
    $("animation").src=asset;$("animation").hidden=false;
  }
  animate();motion.addEventListener("change",animate);
  if(navigator.canShare)fetch(asset,{cache:"force-cache"}).then(r=>r.ok?r.blob():null)
    .then(blob=>{if(blob)setShareFile(asset,blob,basename);}).catch(()=>{});
}else{
  await import("/invitation-16-12-winter-edition/kaoly/invite/immutable/view.2d034114adfa870c1fcd.js");
}
