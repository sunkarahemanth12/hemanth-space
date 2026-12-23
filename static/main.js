const $ = q => document.querySelector(q);
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const sky = $("#sky"), g = sky.getContext("2d"), panel = $("#panel");
const planets = [...document.querySelectorAll("#planets button")];
const colors = ["#6fe3d6", "#ffb454", "#8fa8ff", "#ff7a7a", "#b7e36f", "#d79cff"];
let stars = [], t = 0, warp = 0, paused = false, W, H;

planets.forEach((p, i) => {
  p.style.setProperty("--c", colors[i]);
  p.style.setProperty("--z", 30 + (i % 3) * 9 + "px");
  p.onclick = () => open(p.dataset.s);
  p.onpointerenter = p.onfocus = () => paused = true;
  p.onpointerleave = p.onblur = () => paused = false;
});

function open(id) {
  document.querySelectorAll("section").forEach(s => s.classList.toggle("on", s.id === id));
  panel.classList.add("open"); panel.scrollTop = 0; warp = calm ? 0 : 1;
}
const shut = () => panel.classList.remove("open");
$("#close").onclick = shut;
addEventListener("keydown", e => e.key === "Escape" && shut());

function resize() {
  W = sky.width = innerWidth; H = sky.height = innerHeight;
  stars = Array.from({length: 180}, () => [Math.random() - .5, Math.random() - .5, Math.random()]);
}
addEventListener("resize", resize); resize();

function frame() {
  if (!paused && !calm) t += .0025;
  warp *= .95;
  g.clearRect(0, 0, W, H);
  const cx = W / 2, cy = H * .56;
  g.strokeStyle = g.fillStyle = "#9fb4dd";
  for (const s of stars) {
    const x = cx + s[0] * W, y = cy + s[1] * H;
    g.globalAlpha = .3 + s[2] * .7;
    g.fillRect(x, y, 1.5, 1.5);
    if (warp > .03) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + s[0]*warp*260, y + s[1]*warp*260); g.stroke(); }
  }
  g.globalAlpha = 1;
  planets.forEach((p, i) => {
    const k = .55 + .45 * (i + 1) / planets.length;
    const rx = Math.max(110, W * .43) * k, ry = H * .3 * k;
    const a = t * (1.6 - k) + i * 6.283 / planets.length;
    const x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
    g.strokeStyle = "#263a66"; g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, 6.283); g.stroke();
    // signal pulse from the chip to each planet
    const f = (t * 60 / 10 + i * .17) % 1;
    g.fillStyle = colors[i]; g.fillRect(cx + (x - cx) * f - 2, cy + (y - cy) * f - 2, 4, 4);
    const px = Math.min(W - p.offsetWidth - 4, Math.max(4, x - p.offsetWidth / 2));
    p.style.transform = `translate(${px}px, ${y - 28}px)`;
  });
  requestAnimationFrame(frame);
}
frame();

const out = $("#out"), cmd = $("#cmd");
cmd.addEventListener("keydown", e => {
  if (e.key !== "Enter") return;
  const c = cmd.value.trim().toLowerCase(); cmd.value = "";
  const target = planets.find(p => p.dataset.s === c);
  if (target) { open(c); out.textContent = "docking at " + c; }
  else if (c === "launch") { warp = calm ? 0 : 1.6; out.textContent = "3... 2... 1... liftoff"; }
  else out.textContent = "commands: " + planets.map(p => p.dataset.s).join(", ") + ", launch";
});

const boot = $("#boot"), lines = ["> powering ground station", "> checking circuits ... ok", "> loading python and c ... ok", "> signal locked. welcome."];
const done = () => boot.remove();
boot.onclick = done;
if (calm) done();
else lines.forEach((l, i) => setTimeout(() => boot.querySelector("pre").textContent += l + "\n", i * 450));
setTimeout(done, 2400);
