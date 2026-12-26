/* ===== CUSTOMIZE HERE ===== */
const CONFIG = {
  music: "assets/music/birthday-song.mp3",
  photos: [ // [file, caption] — add or remove lines freely
    ["assets/photos/photo-01.jpg", "us, basically"],
    ["assets/photos/photo-02.jpg", "no notes"],
    ["assets/photos/photo-03.jpg", ""],
    ["assets/photos/photo-04.jpg", ""],
    ["assets/photos/photo-05.jpg", "iconic"],
    ["assets/photos/photo-06.jpg", "core memory"],
    ["assets/photos/photo-07.jpg", "pure chaos"],
  ],
  letter: `زين افندي
كيفك 
شو اخبارك
ما بعرف ما في كتير حكي ينقال
بس صراحة انا مبسوط انو عرفتك من المركز 
كنتو تكرهو دفعتنا فكان من الكويس اني نفدت من هيك حكم
حبيت طريقة محبتك الي وعملتني من دفعتكم بحب هيك شي واني دائما محاط بفعاليتك وكذا بحب بحب
بحب فيك انك انت لو شو ما كان انت يعني انت ما بتتغير عن انت فخليك انت
وهيك عرفت كيف
كل عام وانت بخير يا مانك مراهق عقبال الختيرة 
وسيو ليتر `,
  awards: [
    ["🏆","CEO of Infinite energy","Your never-ending stories"],
    ["🥇","Most Iconic Human to Ever Exist","The judges didn't even discuss it."],
    ["🏅","Most Likely to Turn Anything Into a Taylor Swift Reference","Even your grocery list has eras."],
    ["🏆","Main Character of the Universe","The rest of us are grateful extras."],
    ],
  loading: ["Preparing your main character moment...","Checking if you're ready for another Taylor Swift era...","Downloading birthday slay energy...","Loading 100% iconic behavior...","Consulting the Department of Birthday Drama...","Making sure the cake is emotionally prepared..."]
};
/* ========================== */
const $ = s => document.querySelector(s);
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const pick = a => a[Math.floor(Math.random() * a.length)];
const el = (tag, cls, html, parent) => {
  const e = document.createElement(tag);
  e.className = cls; e.innerHTML = html;
  if (tag === "button") e.type = "button";
  parent?.append(e); return e;
};
let toastTimer;
function toast(text) {
  $("#toast").textContent = text; $("#toast").classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $("#toast").classList.remove("show"), 3500);
}
function confetti(n = 40, parent = document.body) {
  if (calm) return;
  for (let i = 0; i < n; i++) {
    const c = el("span", "confetti", "", parent);
    c.style.cssText = `left:${Math.random()*100}%;background:${pick(["#ff5fa2","#cdb4ff","#7fcbff","#ffe35c","#ffab7a"])};--x:${Math.random()*200-100}px;animation-delay:${Math.random()*.7}s`;
    setTimeout(() => c.remove(), 4000);
  }
}

/* Cards */
CONFIG.awards.forEach(([icon, title, text]) => el("article", "award", `<span>${icon}</span><h3>${title}</h3><p>${text}</p>`, $("#awards")));
/* Letter */
let typer;
$("#full").textContent = CONFIG.letter;
$("#envelope").onclick = () => {
  $("#envelope").hidden = true; $("#letter").hidden = false;
  const chars = [...CONFIG.letter];
  let i = calm ? chars.length : 0;
  $("#typed").textContent = chars.slice(0, i).join("");
  typer = setInterval(() => {
    if (i >= chars.length) return clearInterval(typer);
    $("#typed").textContent += chars[i++];
  }, 25);
  confetti(20);
};

/* Music */
const song = $("#song");
const noSong = () => toast("No song yet! Add assets/music/birthday-song.mp3");
const play = () => song.play().catch(() => song.error && noSong());
const sync = () => {
  $("#play").textContent = song.paused ? "▶️" : "⏸️";
  $("#player").classList.toggle("playing", !song.paused);
};
song.onplay = song.onpause = sync;
$("#play").onclick = () => song.paused ? play() : song.pause();
$("#mute").onclick = () => { song.muted = !song.muted; $("#mute").textContent = song.muted ? "🔇" : "🔊"; };
song.ontimeupdate = () => {
  const t = Math.floor(song.currentTime);
  $("#time").textContent = `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
  if (song.duration) $("#seek").value = song.currentTime / song.duration * 100;
};
$("#seek").oninput = e => { if (song.duration) song.currentTime = e.target.value / 100 * song.duration; };

/* Preloading: real count of finished assets; a stalled one is skipped after 8s */
let done = 0, failed = 0;
const total = Math.min(CONFIG.photos.length, 7) + 1;
function track(label, start) {
  return new Promise(resolve => {
    let settled = false;
    const finish = ok => {
      if (settled) return;
      settled = true; done++; if (!ok) failed++;
      const pct = Math.round(done / total * 100);
      $("#bar").value = pct; $("#pct").textContent = pct + "%";
      $("#asset").textContent = `${ok ? "Loaded" : "Skipped"}: ${label} (${done}/${total})`;
      resolve();
    };
    $("#asset").textContent = `Loading: ${label}`;
    setTimeout(() => finish(false), 8000);
    start(finish);
  });
}
/* Photo carousel */
const cards = [];
let now = 0;
function show(i) {
  const n = cards.length;
  if (!n) return;
  now = (i + n) % n;
  cards.forEach((card, k) => {
    let d = (k - now + n) % n;           // shortest way around the circle
    if (d > n / 2) d -= n;
    const a = Math.abs(d);
    card.style.transform = `translateX(calc(-50% + ${d * 58}%)) scale(${1 - a * .17}) rotate(${d * 7}deg)`;
    card.style.zIndex = 10 - a;
    card.style.opacity = a > 2 ? 0 : 1;
    card.style.pointerEvents = a > 2 ? "none" : "auto";
    card.classList.toggle("front", !d);
    card.setAttribute("aria-hidden", !!d);
    card.tabIndex = d ? -1 : 0;
  });
  $("#count").textContent = `${now + 1} / ${n}`;
}
const move = step => { show(now + step); confetti(10); };
const jobs = CONFIG.photos.slice(0, 7).map(([src, cap]) => {
  const card = el("button", "shot", "", $("#stage"));
  const img = new Image(); img.alt = cap; img.draggable = false;
  card.append(img, el("span", "", cap));
  cards.push(card);
  card.onclick = () => {
    const k = cards.indexOf(card);
    if (k === now) move(1); else { show(k); confetti(10); }
  };
  return track(src.split("/").pop(), finish => {
    img.onload = () => finish(true);
    img.onerror = () => { cards.splice(cards.indexOf(card), 1); card.remove(); show(0); finish(false); };
    img.src = src;
  });
});
show(0);
$("#prev").onclick = () => move(-1);
$("#next").onclick = () => move(1);
$("#stage").onkeydown = e => {
  if (e.key === "ArrowLeft") move(-1);
  if (e.key === "ArrowRight") move(1);
};
let startX = null, swiped = false;
$("#stage").onpointerdown = e => { startX = e.clientX; swiped = false; };
$("#stage").onpointerup = e => {
  if (startX !== null && Math.abs(e.clientX - startX) > 40) { swiped = true; move(e.clientX < startX ? 1 : -1); }
  startX = null;
};
$("#stage").addEventListener("click", e => { if (swiped) { e.stopPropagation(); swiped = false; } }, true);
jobs.push(track("birthday-song.mp3", finish => {
  song.addEventListener("canplaythrough", () => finish(true), { once: true });
  song.addEventListener("error", () => finish(false), { once: true });
  song.preload = "auto"; song.src = CONFIG.music; song.load();
}));
$("#funny").textContent = pick(CONFIG.loading);
const chatter = setInterval(() => $("#funny").textContent = pick(CONFIG.loading), 1500);
Promise.all(jobs).then(() => {
  clearInterval(chatter);
  $("#funny").textContent = failed ? "Some things missed soundcheck, but the show goes on!" : "Your era is ready.";
  $("#enter").hidden = false;
});

/* Entry, navigation, eggs, finale */
$("#enter").onclick = () => {
  play();
  $("#loader").classList.add("gone");
  document.body.classList.remove("locked");
  $("#main").inert = false; $("#player").hidden = false;
  toast("Welcome, birthday VIP! 🎉 Psst: some decorations have secrets.");
  confetti(60);
};
document.querySelectorAll("[data-go]").forEach(b => b.onclick = () => $(b.dataset.go).scrollIntoView());
const found = new Set();
const eggs = document.querySelectorAll(".egg");
eggs.forEach(e => e.onclick = () => {
  found.add(e);
  toast(`${e.dataset.egg} (Secret ${found.size}/${eggs.length})`);
  confetti(25);
});
$(".hero .cake").onclick = () => toast("Bonus secret: the cake says it's honored to be destroyed by you. 🎂");
addEventListener("scroll", () => $("#up").hidden = scrollY < 600 || $("#main").inert);
$("#up").onclick = () => scrollTo({ top: 0 });
addEventListener("click", e => {
  if (calm || e.target.closest("button,input,dialog,article,figure,#player,#loader")) return;
  const h = el("span", "", "💖", document.body);
  h.style.cssText = `position:fixed;left:${e.clientX}px;top:${e.clientY}px;pointer-events:none;z-index:40`;
  h.animate([{}, { transform: "translateY(-80px) scale(2)", opacity: 0 }], 900).onfinish = () => h.remove();
});
if (!calm) for (let i = 0; i < 18; i++) {
  const s = el("span", "", pick(["💖","⭐","✨","🦋","🤍"]), $("#floaties"));
  s.style.cssText = `left:${Math.random()*100}%;animation-duration:${10+Math.random()*12}s;animation-delay:-${Math.random()*20}s`;
}
$("#blow").onclick = () => {
  $("#blow").disabled = true;
  $("#bigCake").classList.add("out");
  setTimeout(() => { $("#party").showModal(); confetti(150, $("#party")); }, 1200);
};
$("#party").addEventListener("close", () => { $("#blow").disabled = false; $("#bigCake").classList.remove("out"); });
$("#replay").onclick = () => {
  $("#party").close();
  clearInterval(typer);
  $("#letter").hidden = true; $("#envelope").hidden = false;
  show(0);
  found.clear();
  scrollTo({ top: 0 });
  song.currentTime = 0; play();
};
