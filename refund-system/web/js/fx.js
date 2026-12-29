// Page effects: cursor glow, scroll progress, scroll reveal and 3D card tilt.
(() => {
  const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const add = id => document.body.appendChild(Object.assign(document.createElement("div"), { id }));
  const glow = add("glow"), bar = add("progress");
  addEventListener("scroll", () => {
    bar.style.width = 100 * scrollY / Math.max(1, document.body.scrollHeight - innerHeight) + "%";
  }, { passive: true });
  if (calm) return;
  let tilted;
  addEventListener("pointermove", e => {
    glow.style.transform = `translate(${e.clientX}px,${e.clientY}px)`;
    const el = e.target.closest?.(".grid .card,.tile");
    if (tilted && tilted !== el) tilted.style.transform = "";
    tilted = el;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    el.style.transform = `perspective(700px) rotateY(${x * 9}deg) rotateX(${-y * 9}deg)`;
  });
  const seen = new IntersectionObserver(list => list.forEach(x => {
    if (x.isIntersecting) { x.target.classList.add("seen"); seen.unobserve(x.target); }
  }));
  const scan = () => document.querySelectorAll(".tile:not(.reveal),.story:not(.reveal),main>.card:not(.reveal)")
    .forEach(el => { el.classList.add("reveal"); seen.observe(el); });
  new MutationObserver(scan).observe(document.getElementById("root"), { childList: true, subtree: true });
  scan();
})();
