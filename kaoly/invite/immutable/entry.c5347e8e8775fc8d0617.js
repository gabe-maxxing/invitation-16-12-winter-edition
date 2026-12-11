const root = document.documentElement;
const role = root.dataset.role;
if (role) {
  const cards = {
    organiser: {name:"Tom & Simon", label:"Co-founders · KAOLY", gif:"/invitation-16-12-winter-edition/kaoly/invite/immutable/organiser.460178c0ffdab871e14e.gif"},
    gtm: {name:"Gabe", label:"GTM · Just joined KAOLY", gif:"/invitation-16-12-winter-edition/kaoly/invite/immutable/gtm.dc6773c3e33b7372cc5c.gif"},
    approved: {name:"Votre équipe", label:"Équipe sélectionnée · KAOLY", gif:"/invitation-16-12-winter-edition/kaoly/invite/immutable/approved.15e2a9875537a8907e89.gif"}
  };
  const card = cards[role];
  const get = id => document.getElementById(id);
  const poster = get("poster"), canvas = get("rolePoster"), animation = get("animation");
  const description = card.name + " · " + card.label;
  poster.alt = animation.alt = description;
  canvas.setAttribute("aria-label", description);
  get("guest").textContent = card.name;
  get("team").textContent = description;
  get("team").hidden = false;

  async function showPoster() {
    if (root.dataset.package === "atlas") {
      try {
        const {paintRolePoster} = await import("/invitation-16-12-winter-edition/kaoly/invite/immutable/role-poster.1e085883851ac36df055.js");
        await paintRolePoster(canvas, role, root.dataset.atlas);
        return;
      } catch {
        root.dataset.package = "compact";
      }
    }
    poster.fetchPriority = "high";
    poster.src = root.dataset.single;
    poster.hidden = false;
    await poster.decode?.().catch(() => {});
  }

  const showing = showPoster();
  const {setShareFile} = await import("/invitation-16-12-winter-edition/kaoly/invite/immutable/share.682f7811e175928324c3.js");
  setShareFile(card.gif, null, role);
  await showing;
  performance.mark("art-drawn");

  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  function animate() {
    if (motion.matches || root.dataset.limited === "true") {
      animation.hidden = true;
      return;
    }
    if (!animation.src) animation.src = card.gif;
    animation.hidden = false;
  }
  animate();
  motion.addEventListener?.("change", animate);
  navigator.connection?.addEventListener?.("change", animate);
} else {
  await import("/invitation-16-12-winter-edition/kaoly/invite/immutable/view.b136c838ece4682f2b95.js");
}
