const CONFIG = {
  toName: "Zen",
  fromName: "Kaloy",

  unlockDate: "2027-12-03",
  allowPeek: true,

  heroNote: "hey, zen. today we're not just letting this day go by. we're keeping it. write down what you want to remember, seal it, and open it again on december 3rd, 2027.",


  prompts: [
    "something i want to remember about today",
    "a song for this day",
    "how today feels",
    "what i hope for next december",
    "a small thing that made me smile"
  ],


  capsuleNote: "A year with you will be the best thing happened to me. I hope this little capsule reminds you of how much I like you, and how much I look forward to our next December 3rd together. 💙",


  remembrance: [
    "a year later, and the third of december is still with me.",
    "that december 3rd never faded. i can still see it clearly.",
    "i never forgot the third of december. it's right here, kept safe.",
    "twelve months on, and that day still feels close."
  ],

  finalGreeting: "happy december 3rd, zen.\n wag mo tapon yang sweater AHHAHAHA ",


  sweetMessages: [
    "Starting my December with you e noh",
    "i really love the way you smile at me, zen. it makes me feel like the luckiest person in the world. english yan",
    "cant wait to see you soonest gorgeous!"
  ],


  wearMessage: "i know this is just a virtual sweater, but i hope it reminds you that someone wishes you warmth, comfort, and happiness. kapekpekan ko lang to",
  wearSubMessage: "if i could, i'd give you a real one.",

  letter: "kahit ano man nangyare satin this past few days/weeks i will always be the kaloy na nakilala mo",

  openWhen: [
    { label: "you're tired", text: "mag rest lang you and dont get stressed out lagi ha? im here lang if u need me" },
    { label: "you feel sad", text: "everything will be fine and i will never let you na ihandle mag isa lahat ng mga yan" },
    { label: "you miss me", text: "tingin ka lang sa langit tas sabihin mo, ggs kaloy AHHAHAHAHA" },
    { label: "you can't sleep", text: "try to relax and if hindi talaga kaya tawagan mo lang ako okay?" }
  ],

  musicVolume: 0.35
};

const $ = id => document.getElementById(id);
const KEY = "dec3-memories-2026";
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const unlockAt = new Date(CONFIG.unlockDate + "T00:00:00");
let peeking = false;

let state = { memories: [], sealedAt: null, wishes: [], song: null, timeline: [] };
try { state = JSON.parse(localStorage.getItem(KEY)) || state; } catch (e) {}
state.wishes = state.wishes || []; state.song = state.song || null; state.timeline = state.timeline || [];
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); return true; }
  catch (e) { alert("This browser couldn't save that (the photo may be too big). Try a smaller photo."); return false; }
}
const esc = s => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const isUnlocked = () => peeking || new Date() >= unlockAt;

for (let i = 0; i < 60; i++) {
  const s = document.createElement("div"), z = Math.random() * 2.4 + 1;
  s.className = "star";
  s.style.cssText = `left:${Math.random()*100}%;top:${Math.random()*100}%;width:${z}px;height:${z}px;--d:${2+Math.random()*4}s;animation-delay:${Math.random()*4}s`;
  $("stars").appendChild(s);
}
for (let i = 0; i < 16; i++) {
  const b = document.createElement("i");
  b.style.cssText = `--y:${Math.abs(Math.sin(i / 16 * Math.PI)) * -0 + (i % 2) * 6};--d:${2+Math.random()*3}s;animation-delay:${Math.random()*3}s`;
  $("lights").appendChild(b);
}

(function fall() {
  const c = $("fall"), ctx = c.getContext("2d");
  let w, h; const items = [];
  const size = () => { w = c.width = innerWidth; h = c.height = innerHeight; };
  size(); addEventListener("resize", size);
  const n = reduce ? 15 : 70;
  for (let i = 0; i < n; i++) items.push({ x: Math.random() * 2000, y: Math.random() * 1500, r: Math.random() * 3 + 1, v: Math.random() * .7 + .3, p: Math.random() * 6, petal: i % 3 === 0 });
  (function draw() {
    ctx.clearRect(0, 0, w, h);
    items.forEach(f => {
      f.y += f.v; f.p += .015;
      if (f.y > h + 10) f.y = -10;
      const x = (f.x % w) + Math.sin(f.p) * 20;
      ctx.beginPath();
      if (f.petal) { ctx.fillStyle = "rgba(242,184,198,.8)"; ctx.ellipse(x, f.y, f.r * 2.4, f.r * 1.3, f.p, 0, 6.3); }
      else { ctx.fillStyle = document.body.dataset.theme === "light" ? "rgba(140,175,220,.9)" : "rgba(255,255,255,.8)"; ctx.arc(x, f.y, f.r * .8, 0, 6.3); }
      ctx.fill();
    });
    requestAnimationFrame(draw);
  })();
})();

const music = $("music");
music.volume = CONFIG.musicVolume;
const musicUI = on => { $("musicBtn").classList.toggle("playing", on); $("musicLabel").textContent = on ? "pause" : "play"; };
$("musicBtn").addEventListener("click", () => {
  if (music.paused) music.play().then(() => musicUI(true)).catch(() => alert("Add heather.mp3 to the same folder as index.html 💙"));
  else { music.pause(); musicUI(false); }
});

$("openBtn").addEventListener("click", () => {
  $("intro").classList.add("leaving");
  $("main").hidden = false; $("musicBtn").hidden = false;
  document.body.classList.remove("locked"); scrollTo(0, 0);
  music.play().then(() => musicUI(true)).catch(() => musicUI(false));
  setTimeout(() => $("intro").hidden = true, 1700);
});
$("heroNote").textContent = CONFIG.heroNote;

CONFIG.prompts.forEach(p => {
  const b = document.createElement("button");
  b.className = "chip"; b.textContent = p;
  b.addEventListener("click", () => {
    if (state.sealedAt) return;
    $("mTitle").value = p; $("mText").focus();
  });
  $("chips").appendChild(b);
});

let photoData = "";
$("mPhoto").addEventListener("change", e => {
  const file = e.target.files[0]; if (!file) return;
  $("photoName").textContent = file.name;
  const img = new Image(), url = URL.createObjectURL(file);
  img.onload = () => {
    const max = 640, k = Math.min(1, max / Math.max(img.width, img.height));
    const cv = document.createElement("canvas");
    cv.width = img.width * k; cv.height = img.height * k;
    cv.getContext("2d").drawImage(img, 0, 0, cv.width, cv.height);
    photoData = cv.toDataURL("image/jpeg", .72); URL.revokeObjectURL(url);
  };
  img.src = url;
});

let mood = "";
$("moods").addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return;
  const on = !b.classList.contains("on");
  document.querySelectorAll("#moods button").forEach(x => x.classList.remove("on"));
  b.classList.toggle("on", on); mood = on ? b.dataset.m : "";
});
document.addEventListener("click", e => {
  if (!e.target.matches(".mem img")) return;
  const lb = document.createElement("div"); lb.className = "lightbox";
  lb.innerHTML = `<img src="${e.target.src}" alt="">`;
  lb.addEventListener("click", () => lb.remove()); document.body.appendChild(lb);
});

function cardHTML(m, i, canDelete) {
  return `<article class="mem" style="--r:${(i % 2 ? 1 : -1) * (1 + i % 3)}deg;animation-delay:${i * .08}s">
    ${canDelete ? `<button class="del" data-i="${i}" aria-label="Delete memory">×</button>` : ""}
    ${m.photo ? `<img src="${m.photo}" alt="">` : ""}
    ${m.mood ? `<span class="mood">${m.mood}</span>` : ""}
    <h3>${esc(m.title || "untitled")}</h3><p>${esc(m.text)}</p><small>${esc(m.when)}</small></article>`;
}
function renderMemories() {
  const sealed = !!state.sealedAt, box = $("memories");
  $("count").textContent = state.memories.length + (state.memories.length === 1 ? " memory kept" : " memories kept");
  box.classList.toggle("locked-grid", sealed);
  box.innerHTML = state.memories.length
    ? state.memories.map((m, i) => cardHTML(m, i, !sealed)).join("")
    : `<p class="empty">nothing here yet. your first page is waiting above.</p>`;
  $("formWrap").style.opacity = sealed ? .45 : 1;
  $("formWrap").querySelectorAll("input,textarea,button").forEach(el => el.disabled = sealed);
}
$("saveMem").addEventListener("click", () => {
  const title = $("mTitle").value.trim(), text = $("mText").value.trim();
  if (!text) { $("mText").focus(); return; }
  const when = new Date().toLocaleString([], { dateStyle: "long", timeStyle: "short" });
  state.memories.push({ title, text, photo: photoData, when, mood });
  if (!save()) { state.memories.pop(); return; }
  $("mTitle").value = $("mText").value = $("photoName").textContent = ""; $("mPhoto").value = ""; photoData = ""; mood = ""; document.querySelectorAll("#moods button").forEach(b => b.classList.remove("on"));
  renderMemories(); renderWishes(); updateCapsule();
  $("memories").scrollIntoView({ behavior: "smooth", block: "center" });
});
$("memories").addEventListener("click", e => {
  const b = e.target.closest(".del"); if (!b || state.sealedAt) return;
  if (confirm("Remove this memory?")) { state.memories.splice(+b.dataset.i, 1); save(); renderMemories(); updateCapsule(); }
});

let timer;
function updateCapsule() {
  const sealed = !!state.sealedAt, cap = $("capsule");
  cap.classList.toggle("sealed", sealed);
  $("sealBtn").hidden = sealed;
  $("sealBtn").disabled = !state.memories.length;
  $("peekBtn").hidden = !(CONFIG.allowPeek && sealed && !isUnlocked());
  $("openCapBtn").hidden = !(sealed && isUnlocked());
  clearInterval(timer);
  if (!sealed) {
    $("capsuleText").textContent = state.memories.length
      ? "when you're ready, seal your pages inside. they'll stay closed until december 3rd, 2027."
      : "add at least one memory above, then seal it away for next year.";
    $("countdown").textContent = "";
  } else if (isUnlocked()) {
    $("capsuleText").textContent = "it's time. the capsule is ready to open.";
    $("countdown").textContent = "♥";
  } else {
    $("capsuleText").textContent = `sealed with ${state.memories.length} ${state.memories.length === 1 ? "memory" : "memories"}. it opens on december 3rd, 2027.`;
    const tick = () => {
      const d = unlockAt - new Date();
      if (d <= 0) return updateCapsule();
      const days = Math.floor(d / 864e5), hrs = Math.floor(d / 36e5) % 24, min = Math.floor(d / 6e4) % 60;
      $("countdown").textContent = `${days} days, ${hrs} hours, ${min} minutes`;
    };
    tick(); timer = setInterval(tick, 30000);
  }
}
$("sealBtn").addEventListener("click", () => {
  if (!confirm("Seal the capsule? You won't be able to add or remove memories until it opens.")) return;
  state.sealedAt = new Date().toISOString(); save(); renderMemories(); updateCapsule();
});
$("peekBtn").addEventListener("click", () => { peeking = true; updateCapsule(); });
$("openCapBtn").addEventListener("click", () => {
  const lines = CONFIG.remembrance;
  $("revealLine").textContent = lines[Math.floor(Math.random() * lines.length)];
  $("revealNote").textContent = CONFIG.capsuleNote;
  $("revealList").innerHTML = state.memories.map((m, i) => cardHTML(m, i, false)).join("");
  renderRevealExtras();
  $("reveal").hidden = false; $("memories").classList.remove("locked-grid");
  $("reveal").scrollIntoView({ behavior: "smooth" });
});

(function buildCalendar(){
  const cal = $("calendar"), year = 2026, month = 11;
  const first = new Date(year, month, 1).getDay();
  const days = new Date(year, month + 1, 0).getDate();
  let html = `<div class="cal-title">December 2026</div><div class="cal-grid">`;
  "SMTWTFS".split("").forEach(d => html += `<span class="dow">${d}</span>`);
  for (let i = 0; i < first; i++) html += "<span></span>";
  for (let d = 1; d <= days; d++) html += `<span class="day${d === 3 ? " today" : ""}">${d}</span>`;
  cal.innerHTML = html + "</div>";
  const three = cal.querySelector(".today");
  three.addEventListener("click", () => {
    three.classList.remove("pop"); void three.offsetWidth; three.classList.add("pop");
    $("calHint").textContent = "thursday, third of december ";
  });
})();

const gift = $("gift"), sweater = $("sweaterWrap"), wearMsg = $("wearMsg");
let typer;

function sparkle(count) {
  const stage = $("stage");
  for (let i = 0; i < count; i++) {
    const s = document.createElement("span");
    s.className = "spark"; s.textContent = Math.random() > .5 ? "✦" : "·";
    s.style.cssText = `left:50%;top:50%;font-size:${10 + Math.random() * 16}px;--x:${(Math.random() - .5) * 340}px;--y:${(Math.random() - .7) * 320}px`;
    stage.appendChild(s); setTimeout(() => s.remove(), 1700);
  }
}
function typeText(el, text, done) {
  clearInterval(typer); el.textContent = ""; let i = 0;
  typer = setInterval(() => {
    el.textContent += text[i++];
    if (i >= text.length) { clearInterval(typer); done && done(); }
  }, 38);
}

$("unwrapBtn").addEventListener("click", () => {
  $("unwrapBtn").hidden = true;
  gift.classList.add("opened");
  sparkle(24);
  setTimeout(() => { sweater.classList.add("show"); sparkle(30); }, 700);
  setTimeout(() => { $("wearBtn").hidden = false; }, 2400);
});

$("wearBtn").addEventListener("click", () => {
  $("wearBtn").hidden = true;
  sweater.classList.add("worn"); sparkle(36);
  wearMsg.hidden = false;
  $("wearLine2").textContent = CONFIG.wearSubMessage;
  typeText($("wearLine1"), CONFIG.wearMessage, () => {
    $("wearLine2").classList.add("show");
    $("replayBtn").hidden = false;
  });
  wearMsg.scrollIntoView({ behavior: "smooth", block: "center" });
});

$("replayBtn").addEventListener("click", () => {
  clearInterval(typer);
  sweater.classList.remove("show", "worn");
  wearMsg.hidden = true; $("wearLine2").classList.remove("show"); $("wearLine1").textContent = "";
  $("replayBtn").hidden = true; $("wearBtn").hidden = true;
  gift.classList.remove("opened");
  $("unwrapBtn").hidden = false;
  $("sweaterSection").scrollIntoView({ behavior: "smooth", block: "center" });
});

function renderWishes() {
  const sealed = !!state.sealedAt;
  $("wishList").innerHTML = state.wishes.map((w, i) => `<li><span>${esc(w.text)}</span>${sealed ? "" : `<button data-i="${i}" aria-label="Remove wish">×</button>`}</li>`).join("");
  $("wishInput").disabled = $("addWish").disabled = sealed;
}
$("addWish").addEventListener("click", () => {
  const t = $("wishInput").value.trim(); if (!t) return;
  state.wishes.push({ text: t, done: false }); save(); $("wishInput").value = ""; renderWishes();
});
$("wishInput").addEventListener("keydown", e => { if (e.key === "Enter") $("addWish").click(); });
$("wishList").addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return;
  state.wishes.splice(+b.dataset.i, 1); save(); renderWishes();
});

if (state.song) { $("songTitle").value = state.song.title; $("songWhy").value = state.song.why; }
$("saveSong").addEventListener("click", () => {
  const title = $("songTitle").value.trim(); if (!title) { $("songTitle").focus(); return; }
  state.song = { title, why: $("songWhy").value.trim() }; save();
  $("saveSong").textContent = "kept ♥"; setTimeout(() => $("saveSong").textContent = "keep our song", 1600);
});

let lastSweet = -1;
$("sweetBtn").addEventListener("click", () => {
  const list = CONFIG.sweetMessages, el = $("sweetMsg"); let i;
  do { i = Math.floor(Math.random() * list.length); } while (list.length > 1 && i === lastSweet);
  lastSweet = i; el.classList.add("swap");
  setTimeout(() => { el.textContent = list[i]; el.classList.remove("swap"); }, 400);
});

function renderRevealExtras() {
  $("revealSong").innerHTML = state.song ? `<div class="song-reveal"><div class="vinyl"></div><div><h3>${esc(state.song.title)}</h3><p>${esc(state.song.why)}</p></div></div>` : "";
  $("revealTimeline").innerHTML = timelineHTML(false);
  $("revealTimeline").hidden = !state.timeline.length;
  $("revealWishes").hidden = !state.wishes.length;
  $("revealWishes").innerHTML = state.wishes.map((w, i) => `<li class="${w.done ? "done" : ""}"><button class="tick" data-i="${i}" aria-label="Mark as came true">${w.done ? "✓" : ""}</button><span>${esc(w.text)}</span></li>`).join("");
}
$("revealWishes").addEventListener("click", e => {
  const b = e.target.closest(".tick"); if (!b) return;
  state.wishes[+b.dataset.i].done = !state.wishes[+b.dataset.i].done; save(); renderRevealExtras();
});

(function () {
  const now = new Date(); let t = new Date(now.getFullYear(), 11, 3);
  if (now.getMonth() === 11 && now.getDate() === 3) { $("daysLeft").textContent = "today is the day ♥"; return; }
  if (t < now) t = new Date(now.getFullYear() + 1, 11, 3);
  $("daysLeft").textContent = Math.ceil((t - now) / 864e5) + " days until the next third of december";
})();

function download(name, text, type) {
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; a.click();
}
$("saveCopy").addEventListener("click", () => download("our-december-3-backup.json", JSON.stringify(state), "application/json"));
$("saveText").addEventListener("click", () => download("our-december-3-memories.txt",
  state.memories.map(m => `${m.title || "untitled"} (${m.when})\n${m.text}`).join("\n\n— — —\n\n") || "(no memories yet)", "text/plain"));
$("restore").addEventListener("change", e => {
  const f = e.target.files[0]; if (!f) return;
  const r = new FileReader();
  r.onload = () => {
    try {
      const d = JSON.parse(r.result); if (!Array.isArray(d.memories)) throw 0;
      state = { memories: d.memories, sealedAt: d.sealedAt || null, wishes: d.wishes || [], song: d.song || null, timeline: d.timeline || [] };
      save(); location.reload();
    } catch (err) { alert("That doesn't look like a backup file from this site."); }
  };
  r.readAsText(f);
});

const themeBtn = $("themeBtn");
function applyTheme(t) {
  document.body.dataset.theme = t;
  themeBtn.textContent = t === "light" ? "☾ dark" : "☀ light";
  themeBtn.setAttribute("aria-label", t === "light" ? "Switch to dark mode" : "Switch to light mode");
  try { localStorage.setItem("dec3-theme", t); } catch (e) {}
}
let savedTheme = "dark";
try { savedTheme = localStorage.getItem("dec3-theme") || "dark"; } catch (e) {}
applyTheme(savedTheme);
themeBtn.addEventListener("click", () => applyTheme(document.body.dataset.theme === "light" ? "dark" : "light"));

$("letterText").textContent = CONFIG.letter;
$("envelope").addEventListener("click", e => {
  const env = e.currentTarget, open = env.classList.toggle("open");
  env.setAttribute("aria-expanded", open);
  $("envHint").textContent = open ? "tap to close" : "tap to open";
});

const fmtTime = t => { const [h, m] = t.split(":").map(Number); return (h % 12 || 12) + ":" + String(m).padStart(2, "0") + (h < 12 ? " am" : " pm"); };
function timelineHTML(editable) {
  return [...state.timeline].sort((a, b) => a.time.localeCompare(b.time)).map(m =>
    `<li><time>${fmtTime(m.time)}</time><span>${esc(m.text)}</span>${editable ? `<button data-id="${m.id}" aria-label="Remove moment">×</button>` : ""}</li>`).join("");
}
function renderTimeline() {
  const sealed = !!state.sealedAt;
  $("tlList").innerHTML = timelineHTML(!sealed);
  $("tlTime").disabled = $("tlText").disabled = $("addMoment").disabled = sealed;
}
$("addMoment").addEventListener("click", () => {
  const text = $("tlText").value.trim(); if (!text) { $("tlText").focus(); return; }
  const time = $("tlTime").value || new Date().toTimeString().slice(0, 5);
  state.timeline.push({ id: Date.now(), time, text }); save();
  $("tlText").value = ""; $("tlTime").value = ""; renderTimeline();
});
$("tlText").addEventListener("keydown", e => { if (e.key === "Enter") $("addMoment").click(); });
$("tlList").addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return;
  state.timeline = state.timeline.filter(m => String(m.id) !== b.dataset.id); save(); renderTimeline();
});

CONFIG.openWhen.forEach(o => {
  const b = document.createElement("button");
  b.className = "chip"; b.textContent = "open when " + o.label;
  b.addEventListener("click", () => {
    document.querySelectorAll("#whenChips .chip").forEach(x => x.classList.remove("on"));
    b.classList.add("on");
    const card = $("whenCard"); card.hidden = false;
    card.innerHTML = `<h3>open when ${esc(o.label)}</h3><p>${esc(o.text)}</p>`;
    card.style.animation = "none"; void card.offsetWidth; card.style.animation = "";
  });
  $("whenChips").appendChild(b);
});

$("startOver").addEventListener("click", () => {
  if (!confirm("Start over? This erases every memory, wish, moment and the sealed capsule on this device. Save a backup first if you might want them.")) return;
  if (!confirm("Really erase everything and start fresh?")) return;
  try { localStorage.removeItem(KEY); } catch (e) {}
  location.reload();
});

$("finalText").textContent = CONFIG.finalGreeting;
renderMemories(); updateCapsule();

renderWishes();
renderTimeline();