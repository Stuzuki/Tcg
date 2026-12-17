{
// ================= Données des cartes =================
const S = window.SETTINGS, RAR = window.RARITIES, CATS = window.CATEGORIES;
const ORDER = ["C", "U", "R", "E", "L", "M", "S"];
const rank = (r) => ORDER.indexOf(r);
const slug = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const hash = (s) => { let h = 2166136261; for (const ch of s) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
const RANGE = { C: [1000, 2500], U: [2000, 3500], R: [3000, 4800], E: [4500, 6500], L: [6000, 8000], M: [7800, 9300], S: [9200, 10000] };
const CARDS = window.CARD_LIST.map(([name, cat, r, desc, image]) => {
  const id = slug(name), h = hash(id), [a, b] = RANGE[r] || RANGE.C;
  return { id, name, cat, r, desc: desc || "", image: image || "", pui: a + (h % (b - a)), res: a + ((h >>> 9) % (b - a)) };
});
const BY = Object.fromEntries(CARDS.map((c) => [c.id, c]));
const fmt = (n) => Math.round(n).toLocaleString("fr-FR");
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const $ = (id) => document.getElementById(id);
const AV = "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" fill="#2e1f47"/><circle cx="20" cy="16" r="7" fill="#a99bc4"/><path d="M6 38c2-9 26-9 28 0" fill="#a99bc4"/></svg>');

function initials(name) {
  const w = name.split(/[\s'-]+/).filter((x) => x.length > 2 && !["des", "les", "del", "aux"].includes(x.toLowerCase()));
  return (w.slice(0, 2).map((x) => x[0]).join("") || name[0]).toUpperCase();
}
function art(c) {
  if (c.image) return `<img src="${esc(c.image)}" alt="" loading="lazy">`;
  const cat = CATS[c.cat] || { color: "#666", motif: "cercles" };
  let h = hash(c.id) || 1;
  const rnd = () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; h >>>= 0; return (h % 1000) / 1000; };
  let s = "";
  for (let i = 0; i < 14; i++) {
    const x = (rnd() * 100).toFixed(1), y = (rnd() * 80).toFixed(1), z = 6 + rnd() * 16, o = (0.1 + rnd() * 0.22).toFixed(2), rot = (rnd() * 360) | 0;
    const X = +x, Y = +y;
    switch (cat.motif) {
      case "feuilles": s += `<ellipse cx="${x}" cy="${y}" rx="${z.toFixed(1)}" ry="${(z / 2.6).toFixed(1)}" transform="rotate(${rot} ${x} ${y})" fill="#fff" opacity="${o}"/>`; break;
      case "triangles": s += `<polygon points="${X},${(Y - z).toFixed(1)} ${(X + z).toFixed(1)},${(Y + z * 0.8).toFixed(1)} ${(X - z).toFixed(1)},${(Y + z * 0.8).toFixed(1)}" fill="#fff" opacity="${o}"/>`; break;
      case "hexagones": {
        const p = [];
        for (let k = 0; k < 6; k++) { const a = (Math.PI / 3) * k; p.push((X + z * Math.cos(a)).toFixed(1) + "," + (Y + z * Math.sin(a)).toFixed(1)); }
        s += `<polygon points="${p.join(" ")}" fill="none" stroke="#fff" stroke-width="2" opacity="${(o * 2).toFixed(2)}"/>`; break;
      }
      case "etoiles": s += `<circle cx="${x}" cy="${y}" r="${(z / 8).toFixed(1)}" fill="#fff" opacity="${Math.min(1, o * 3).toFixed(2)}"/>` + (i % 4 === 0 ? `<circle cx="${x}" cy="${y}" r="${z.toFixed(1)}" fill="#fff" opacity="${(o / 2).toFixed(2)}"/>` : ""); break;
      case "vagues": s += `<path d="M-10 ${y} q15 -${(z / 2).toFixed(1)} 30 0 t30 0 t30 0 t30 0" fill="none" stroke="#fff" stroke-width="${(2 + z / 5).toFixed(1)}" opacity="${o}"/>`; break;
      default: s += `<circle cx="${x}" cy="${y}" r="${z.toFixed(1)}" fill="none" stroke="#fff" stroke-width="${(1 + z / 6).toFixed(1)}" opacity="${o}"/>`;
    }
  }
  const ini = initials(c.name);
  return `<svg viewBox="0 0 100 80" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="100" height="80" fill="${cat.color}"/>${s}<rect y="48" width="100" height="32" fill="#000" opacity=".14"/><text x="50" y="53" text-anchor="middle" font-family="Unbounded, Arial Black, sans-serif" font-weight="800" font-size="${ini.length > 1 ? 30 : 38}" fill="#12091c" opacity=".6">${esc(ini)}</text></svg>`;
}
function cardHTML(c, o = {}) {
  if (o.missing && c.r === "S") c = { ...c, name: "???", desc: "Carte secrète : trouve-la pour la découvrir.", image: "", pui: 0, res: 0, hidden: true };
  const tag = o.tag || "div", q = o.qty || 0;
  const badge = o.isNew ? '<span class="new">Nouveau</span>' : q > 1 ? `<span class="qty">×${q}</span>` : "";
  return `<${tag} class="card r-${c.r}${o.missing ? " missing" : ""}${o.cls ? " " + o.cls : ""}" ${o.attrs || ""} style="--cat:${(CATS[c.cat] || {}).color || "#666"}">
    <div class="art">${c.hidden ? '<svg viewBox="0 0 100 80"><rect width="100" height="80" fill="#111"/><text x="50" y="55" text-anchor="middle" font-family="Unbounded, sans-serif" font-weight="800" font-size="34" fill="#fff" opacity=".5">?</text></svg>' : art(c)}<span class="rar">${RAR[c.r].label}</span>${badge}</div>
    <div class="body"><div class="nm">${esc(c.name)}</div><div class="cat">${esc((CATS[c.cat] || {}).label || c.cat)}</div>
    <div class="ds">${esc(c.desc)}</div>
    <div class="st"><span><small>PUI</small>${c.hidden ? "?" : fmt(c.pui)}</span><span><small>RÉS</small>${c.hidden ? "?" : fmt(c.res)}</span></div></div>
    ${o.star ? '<span class="star">★</span>' : ""}</${tag}>`;
}
const backHTML = () => `<div class="card back"><span>C</span></div>`;

// ================= État du joueur =================
let st = null, db = null, user = null, uid = null, online = false;
const LOCAL = "cartotheque-v1";
const REGEN = S.minutesPerFreePack * 60000;
const fresh = () => ({ v: 1, coins: S.startCoins, packs: S.maxFreePacks, packTs: Date.now(), cards: {}, favs: [], showcase: [], opened: 0, since: Date.now() });
const qty = (id) => st.cards[id] || 0;
const totalCards = () => Object.values(st.cards).reduce((a, b) => a + b, 0);
const uniqueCards = () => Object.keys(st.cards).filter((k) => st.cards[k] > 0 && BY[k]).length;
const scoreOf = (owned) => Object.entries(owned || {}).reduce((a, [k, n]) => a + (BY[k] ? RAR[BY[k].r].sell * n : 0), 0);

function addCard(id, n = 1) { st.cards[id] = (st.cards[id] || 0) + n; }
function removeCard(id, n = 1) {
  st.cards[id] = (st.cards[id] || 0) - n;
  if (st.cards[id] <= 0) { delete st.cards[id]; st.showcase = st.showcase.filter((x) => x !== id); }
}

let saveTimer = null, saving = false, saveAgain = false;
function save() { clearTimeout(saveTimer); saveTimer = setTimeout(flush, 500); renderHeader(); }
async function flush() {
  if (!st) return;
  if (!online) { try { localStorage.setItem(LOCAL, JSON.stringify(st)); } catch (e) {} return; }
  if (saving) { saveAgain = true; return; }
  saving = true;
  try { await db.doc(`data/users/${uid}/save`).set(JSON.parse(JSON.stringify(st))); }
  catch (e) { toast(e && e.code === "invalid_argument" ? "Ta progression ne peut pas être enregistrée avec ton accès actuel." : "Sauvegarde impossible pour le moment."); }
  saving = false;
  if (saveAgain) { saveAgain = false; flush(); }
  publishPlayer();
}
let lastPub = "", pubTimer = null;
function publishPlayer() {
  if (!online) return;
  clearTimeout(pubTimer);
  pubTimer = setTimeout(async () => {
    const owned = {};
    for (const [k, n] of Object.entries(st.cards)) if (n > 0 && BY[k]) owned[k] = n;
    const d = { total: totalCards(), unique: uniqueCards(), score: scoreOf(owned), owned, showcase: st.showcase, since: st.since, opened: st.opened };
    const key = JSON.stringify(d);
    if (key === lastPub) return;
    try { await db.doc(`players/${uid}`).set({ ...d, updated: Date.now() }); lastPub = key; } catch (e) {}
  }, 1500);
}

function regen() {
  if (st.packs >= S.maxFreePacks) { st.packTs = Date.now(); return false; }
  const g = Math.floor((Date.now() - st.packTs) / REGEN);
  if (g <= 0) return false;
  st.packs = Math.min(S.maxFreePacks, st.packs + g);
  st.packTs = st.packs >= S.maxFreePacks ? Date.now() : st.packTs + g * REGEN;
  return true;
}

// ================= Interface générale =================
let toastT;
function toast(msg) { const t = $("toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("show"), 2600); }
function openModal(html) { $("sheet").innerHTML = `<button class="x" data-close aria-label="Fermer">×</button>` + html; $("modal").hidden = false; }
function closeModal() { $("modal").hidden = true; $("sheet").innerHTML = ""; }
$("modal").addEventListener("click", (e) => { if (e.target.id === "modal" || e.target.closest("[data-close]")) closeModal(); });
addEventListener("keydown", (e) => { if (e.key === "Escape" && !$("modal").hidden) closeModal(); });

const names = {};
async function resolveNames(ids) {
  ids = [...new Set(ids.filter(Boolean))];
  if (!user || !ids.length) return;
  try { const ps = await user.profiles(ids); for (const id of ids) names[id] = ps[id]; } catch (e) {}
}
const nameOf = (id) => (id === uid ? "Toi" : (names[id] && names[id].name) || "Joueur");
const avOf = (id) => (names[id] && names[id].avatarUrl) || AV;

let view = "paquets";
const VIEWS = ["paquets", "collection", "marche", "echanges", "joueurs", "profil"];
function route() {
  const h = location.hash.slice(1);
  view = VIEWS.includes(h) ? h : "paquets";
  for (const v of VIEWS) $("v-" + v).classList.toggle("on", v === view);
  document.querySelectorAll("nav a").forEach((a) => a.classList.toggle("on", a.dataset.v === view));
  render();
  scrollTo(0, 0);
}
addEventListener("hashchange", route);
$("logo").onclick = () => (location.hash = "paquets");
$("me-btn").onclick = () => (location.hash = "profil");

function renderHeader() { if (st) $("coin-n").textContent = fmt(st.coins); }
function render() {
  if (!st) return;
  renderHeader();
  ({ paquets: renderPacks, collection: renderCollection, marche: renderMarket, echanges: renderTrades, joueurs: renderBoard, profil: renderProfile })[view]();
}
const offlineNote = () => `<div class="note">Mode solo : ta collection est gardée sur cet appareil. Ouvre le jeu depuis son lien claude.ai, connecté, pour le marché, les échanges et le classement.</div>`;

// ================= Paquets =================
$("odds").innerHTML = ORDER.slice().reverse().map((r) => {
  const tot = ORDER.reduce((a, k) => a + RAR[k].weight, 0);
  return `<div style="--c:var(--r-${r})"><b>${RAR[r].label}</b>${((RAR[r].weight / tot) * 100).toLocaleString("fr-FR", { maximumFractionDigits: 1 })} %</div>`;
}).join("");
$("pack-cpp").textContent = `${S.cardsPerPack} cartes`;

function renderPacks() {
  $("pack-sub").textContent = `${S.cardsPerPack} cartes par paquet, dont au moins une rare. ${CARDS.length} cartes à collectionner.`;
  $("packs-n").textContent = `${st.packs} / ${S.maxFreePacks}`;
  $("open-free").disabled = st.packs <= 0;
  $("open-buy").innerHTML = `Acheter un paquet · ${fmt(S.packPrice)} ${esc(S.currency)}`;
  $("open-buy").disabled = st.coins < S.packPrice;
  tick();
}
function tick() {
  if (!st) return;
  if (regen()) { save(); if (view === "paquets") renderPacks(); return; }
  if (view !== "paquets") return;
  if (st.packs >= S.maxFreePacks) { $("packs-timer").textContent = "paquets gratuits, réserve pleine"; return; }
  const left = Math.max(0, REGEN - (Date.now() - st.packTs));
  const m = Math.floor(left / 60000), s = Math.floor((left % 60000) / 1000);
  $("packs-timer").textContent = `paquets gratuits · prochain dans ${m} min ${String(s).padStart(2, "0")} s`;
}
setInterval(tick, 1000);

function rollRarity(minRare) {
  const pool = ORDER.filter((r) => !(minRare && (r === "C" || r === "U")) && CARDS.some((c) => c.r === r));
  const tot = pool.reduce((a, r) => a + RAR[r].weight, 0);
  let x = Math.random() * tot;
  for (const r of pool) { x -= RAR[r].weight; if (x <= 0) return r; }
  return pool[0];
}
function openPack(paid) {
  if (!st) return;
  if (paid) { if (st.coins < S.packPrice) return toast(`Il te faut ${S.packPrice} ${S.currency}.`); st.coins -= S.packPrice; }
  else { regen(); if (st.packs <= 0) return toast("Plus de paquet gratuit pour l'instant."); if (st.packs >= S.maxFreePacks) st.packTs = Date.now(); st.packs--; }
  const pulls = [];
  for (let i = 0; i < S.cardsPerPack; i++) {
    const r = rollRarity(i === S.cardsPerPack - 1);
    const pool = CARDS.filter((c) => c.r === r);
    const c = pool[Math.floor(Math.random() * pool.length)];
    pulls.push({ c, isNew: !qty(c.id) });
    addCard(c.id);
  }
  pulls.sort((a, b) => rank(a.c.r) - rank(b.c.r));
  st.opened++;
  save();
  showOpening(pulls);
}
$("open-free").onclick = () => openPack(false);
$("pack").onclick = () => (st && st.packs > 0 ? openPack(false) : openPack(true));
$("open-buy").onclick = () => openPack(true);

let opIdx = 0, opPulls = [];
function showOpening(pulls) {
  opPulls = pulls; opIdx = -1;
  const ov = $("opening");
  ov.hidden = false; ov.style.setProperty("--glow", "#3d2b5c");
  $("op-step").textContent = "Ouverture…";
  $("op-hint").textContent = "";
  $("op-bar").innerHTML = "";
  $("op-stage").innerHTML = `<div class="pack tear" style="pointer-events:none">${$("pack").innerHTML}</div>`;
  setTimeout(nextCard, 1500);
}
function nextCard() {
  opIdx++;
  if (opIdx >= opPulls.length) return summary();
  const { c } = opPulls[opIdx];
  $("opening").style.setProperty("--glow", "#3d2b5c");
  $("op-step").textContent = `Carte ${opIdx + 1} / ${opPulls.length}`;
  $("op-hint").textContent = "Touche la carte pour la retourner";
  $("op-stage").innerHTML = `<button class="flip in" id="flip" aria-label="Retourner la carte">${backHTML()}${cardHTML(c, { isNew: opPulls[opIdx].isNew })}</button>`;
  $("op-bar").innerHTML = `<button class="btn ghost" id="op-skip">Tout passer</button>`;
  $("op-skip").onclick = summary;
  $("flip").onclick = flip;
}
function flip() {
  const f = $("flip");
  if (!f.classList.contains("shown")) {
    const p = opPulls[opIdx];
    f.classList.add("shown");
    $("opening").style.setProperty("--glow", `color-mix(in srgb, var(--r-${p.c.r}) ${rank(p.c.r) < 2 ? 25 : 60}%, var(--bg))`);
    $("op-hint").textContent = `${RAR[p.c.r].label} · ${p.isNew ? "nouvelle carte !" : `doublon (tu en as ${qty(p.c.id)})`} — touche pour continuer`;
  } else nextCard();
}
function summary() {
  opIdx = opPulls.length;
  $("opening").style.setProperty("--glow", "#3d2b5c");
  $("op-step").textContent = `${opPulls.length} cartes tirées`;
  $("op-hint").textContent = "";
  const best = opPulls[opPulls.length - 1].c.r;
  const tally = ORDER.slice().reverse().map((r) => { const n = opPulls.filter((p) => p.c.r === r).length; return n ? `<span style="color:var(--r-${r})">${n} ${esc(RAR[r].label.toLowerCase())}</span>` : ""; }).join("");
  const nNew = opPulls.filter((p) => p.isNew).length;
  $("op-stage").innerHTML = `<div class="summary"><h2>${nNew ? `${nNew} nouvelle${nNew > 1 ? "s" : ""} carte${nNew > 1 ? "s" : ""} !` : "Que des doublons"}</h2>
    <div class="tally">${tally}</div>
    <div class="grid">${opPulls.slice().reverse().map((p) => cardHTML(p.c, { isNew: p.isNew })).join("")}</div></div>`;
  $("opening").style.setProperty("--glow", `color-mix(in srgb, var(--r-${best}) 30%, var(--bg))`);
  const again = st.packs > 0 ? `Encore un · ${st.packs} gratuit${st.packs > 1 ? "s" : ""}` : `Encore un · ${fmt(S.packPrice)} ${esc(S.currency)}`;
  $("op-bar").innerHTML = `<button class="btn ghost" id="op-col">Ma collection</button><button class="btn primary" id="op-again" ${st.packs <= 0 && st.coins < S.packPrice ? "disabled" : ""}>${again}</button>`;
  $("op-col").onclick = () => { closeOpening(); location.hash = "collection"; };
  $("op-again").onclick = () => openPack(st.packs <= 0);
}
function closeOpening() { $("opening").hidden = true; render(); }
$("op-close").onclick = () => (opIdx < opPulls.length ? summary() : closeOpening());

// ================= Collection =================
const colF = { q: "", cat: "", sort: "rar", rar: "", missing: false };
$("col-cat").innerHTML = `<option value="">Toutes les catégories</option>` + Object.entries(CATS).map(([k, v]) => `<option value="${esc(k)}">${esc(v.label)}</option>`).join("");
$("col-rar").innerHTML = `<button class="chip on" data-r="">Toutes</button>` + ORDER.slice().reverse().map((r) => `<button class="chip" data-r="${r}" style="--c:var(--r-${r})">${esc(RAR[r].label)}</button>`).join("");
$("col-q").oninput = (e) => { colF.q = e.target.value; renderCollection(); };
$("col-cat").onchange = (e) => { colF.cat = e.target.value; renderCollection(); };
$("col-sort").onchange = (e) => { colF.sort = e.target.value; renderCollection(); };
$("col-missing").onchange = (e) => { colF.missing = e.target.checked; renderCollection(); };
$("col-rar").onclick = (e) => {
  const b = e.target.closest(".chip"); if (!b) return;
  colF.rar = b.dataset.r;
  $("col-rar").querySelectorAll(".chip").forEach((x) => x.classList.toggle("on", x === b));
  renderCollection();
};
function filterCards(list, f) {
  const q = slug(f.q || "");
  return list.filter((c) => (!f.cat || c.cat === f.cat) && (!f.rar || c.r === f.rar) && (!q || slug(c.name + " " + (CATS[c.cat] || {}).label).includes(q)));
}
function renderCollection() {
  const u = uniqueCards();
  $("col-prog").textContent = `${u} / ${CARDS.length} cartes · ${fmt(totalCards())} au total`;
  $("col-bar").style.width = (u / CARDS.length) * 100 + "%";
  let list = filterCards(CARDS, colF).filter((c) => colF.missing || qty(c.id));
  const sorts = { rar: (a, b) => rank(b.r) - rank(a.r) || a.name.localeCompare(b.name), name: (a, b) => a.name.localeCompare(b.name), qty: (a, b) => qty(b.id) - qty(a.id), pui: (a, b) => b.pui - a.pui };
  list.sort((a, b) => (st.favs.includes(b.id) - st.favs.includes(a.id)) || sorts[colF.sort](a, b));
  $("col-grid").innerHTML = list.length
    ? list.map((c) => cardHTML(c, { tag: "button", qty: qty(c.id), missing: !qty(c.id), star: st.favs.includes(c.id), attrs: `data-id="${c.id}"` })).join("")
    : `<div class="empty" style="grid-column:1/-1">${totalCards() ? "Aucune carte ne correspond." : "Ta collection est vide. Ouvre ton premier paquet !"}</div>`;
}
$("col-grid").onclick = (e) => { const b = e.target.closest("[data-id]"); if (b) showDetail(b.dataset.id); };

function showDetail(id) {
  const c = BY[id]; if (!c) return;
  const n = qty(id), fav = st.favs.includes(id), inShow = st.showcase.includes(id);
  const sell = RAR[c.r].sell;
  const myListings = [...mkMine.values()].filter((d) => d.status === "open").length;
  openModal(`<div class="detail">${cardHTML(c, { qty: n, missing: !n })}
    <div><h2>${esc(c.name)}</h2>
    <div class="sub">${esc((CATS[c.cat] || {}).label || "")} · <b style="color:var(--r-${c.r})">${RAR[c.r].label}</b></div>
    <p>${esc(c.desc)}</p>
    <p>${n ? `Tu en possèdes <b>${n}</b>.` : "Tu ne possèdes pas encore cette carte."}</p>
    ${n ? `<div class="acts">
      <button class="btn" id="d-fav">${fav ? "★ Retirer des favoris" : "☆ Ajouter aux favoris"}</button>
      <button class="btn" id="d-show" ${!inShow && st.showcase.length >= 3 ? "disabled" : ""}>${inShow ? "Retirer de la vitrine" : st.showcase.length >= 3 ? "Vitrine pleine (3/3)" : "Mettre en vitrine"}</button>
      <button class="btn ghost" id="d-sell">Revendre 1 exemplaire · +${fmt(sell)} ${esc(S.currency)}</button>
      ${online ? `<div class="line"><input type="number" id="d-price" min="1" max="1000000" value="${sell * 3}" aria-label="Prix de vente"><button class="btn primary" id="d-list" ${myListings >= S.maxListings ? "disabled" : ""}>Vendre au marché</button></div>
      <small class="sub">${myListings}/${S.maxListings} ventes en cours</small>` : ""}
    </div>` : ""}</div></div>`);
  if (!n) return;
  $("d-fav").onclick = () => { st.favs = fav ? st.favs.filter((x) => x !== id) : [...st.favs, id]; save(); render(); showDetail(id); };
  $("d-show").onclick = () => { st.showcase = inShow ? st.showcase.filter((x) => x !== id) : [...st.showcase, id].slice(0, 3); save(); render(); showDetail(id); };
  $("d-sell").onclick = () => {
    if (n === 1 && !$("d-sell").dataset.ok) { $("d-sell").dataset.ok = 1; $("d-sell").textContent = "C'est ton dernier exemplaire : confirmer ?"; return; }
    removeCard(id); st.coins += sell; save(); toast(`+${fmt(sell)} ${S.currency}`); render(); qty(id) ? showDetail(id) : closeModal();
  };
  if (online) $("d-list").onclick = () => listCard(id, Math.floor(+$("d-price").value));
}

// ================= Marché =================
const mkOpen = new Map(), mkMine = new Map();
let mkTab = "browse";
const mkF = { q: "", sort: "new" };
$("mk-tabs").onclick = (e) => { const b = e.target.closest("button"); if (!b) return; mkTab = b.dataset.t; $("mk-tabs").querySelectorAll("button").forEach((x) => x.classList.toggle("on", x === b)); renderMarket(); };
$("mk-q").oninput = (e) => { mkF.q = e.target.value; renderMarket(); };
$("mk-sort").onchange = (e) => { mkF.sort = e.target.value; renderMarket(); };

async function renderMarket() {
  $("mk-filters").style.display = online && mkTab === "browse" ? "" : "none";
  if (!online) { $("mk-grid").innerHTML = `<div style="grid-column:1/-1">${offlineNote()}</div>`; return; }
  let items = mkTab === "browse" ? [...mkOpen.values()] : [...mkMine.values()];
  items = items.filter((d) => BY[d.card]);
  if (mkTab === "browse") {
    const q = slug(mkF.q);
    items = items.filter((d) => !q || slug(BY[d.card].name).includes(q));
    const s = { new: (a, b) => b.created - a.created, cheap: (a, b) => a.price - b.price, dear: (a, b) => b.price - a.price };
    items.sort(s[mkF.sort]);
  } else items.sort((a, b) => b.created - a.created);
  await resolveNames(items.map((d) => d.seller));
  $("mk-grid").innerHTML = items.length ? items.map((d) => {
    const c = BY[d.card], mine = d.seller === uid;
    const btn = mine ? (d.status === "open" ? `<button class="btn bad sm" data-cancel="${esc(d.id)}">Retirer</button>` : `<span class="st-done">Vendue</span>`)
      : `<button class="btn primary sm" data-buy="${esc(d.id)}" ${st.coins < d.price ? "disabled" : ""}>Acheter</button>`;
    return `<div class="mk-item">${cardHTML(c, { isNew: !qty(c.id) && !mine })}
      <div class="price"><span>${fmt(d.price)} ${esc(S.currency)}</span>${btn}</div>
      <div class="seller">${mine ? "Ta vente" : "Vendu par " + esc(nameOf(d.seller))}</div></div>`;
  }).join("") : `<div class="empty" style="grid-column:1/-1">${mkTab === "browse" ? "Aucune carte en vente pour l'instant." : "Tu n'as rien en vente. Ouvre une carte de ta collection pour la vendre."}</div>`;
}
$("mk-grid").onclick = (e) => {
  const b = e.target.closest("[data-buy]"), c = e.target.closest("[data-cancel]");
  if (b) buy(b.dataset.buy); else if (c) cancelListing(c.dataset.cancel);
};
const lease = (ref) => ref.acquire({ holder: uid + ":" + Math.random().toString(36).slice(2), ttlMs: 8000 });

async function listCard(id, price) {
  if (!(price >= 1 && price <= 1000000)) return toast("Choisis un prix entre 1 et 1 000 000.");
  if (!qty(id)) return;
  if ([...mkMine.values()].filter((d) => d.status === "open").length >= S.maxListings) return toast("Tu as atteint le nombre maximum de ventes.");
  removeCard(id); save();
  try {
    await db.collection("market").add({ seller: uid, card: id, price, status: "open", created: Date.now() });
    toast("Carte mise en vente."); closeModal(); render();
  } catch (e) { addCard(id); save(); toast("Mise en vente impossible."); }
}
async function buy(lid) {
  const ref = db.doc("market/" + lid);
  try {
    const l = await lease(ref);
    if (!l.acquired) return toast("Quelqu'un est en train de l'acheter.");
    const s = await ref.get(), d = s.exists && s.data();
    if (!d || d.status !== "open") return toast("Cette carte vient d'être vendue.");
    const price = Number(d.price);
    if (!BY[d.card] || !(price > 0)) return toast("Vente invalide.");
    if (st.coins < price) return toast(`Pas assez d'${S.currency}.`);
    await ref.update({ status: "sold", buyer: uid, soldAt: Date.now() });
    st.coins -= price; addCard(d.card); save();
    toast(`${BY[d.card].name} ajoutée à ta collection !`); render();
  } catch (e) { toast("Achat impossible pour le moment."); }
}
async function cancelListing(lid) {
  const ref = db.doc("market/" + lid);
  try {
    const l = await lease(ref);
    if (!l.acquired) return toast("Vente en cours, réessaie.");
    const s = await ref.get(), d = s.exists && s.data();
    if (!d || d.status !== "open" || d.seller !== uid) return;
    await ref.delete();
    addCard(d.card); save(); toast("Carte retirée de la vente."); render();
  } catch (e) { toast("Impossible de retirer la vente."); }
}
const claiming = new Set();
async function claimSale(lid) {
  if (claiming.has(lid)) return; claiming.add(lid);
  const ref = db.doc("market/" + lid);
  try {
    const l = await lease(ref); if (!l.acquired) { claiming.delete(lid); return; }
    const s = await ref.get(), d = s.exists && s.data();
    if (!d || d.status !== "sold" || d.seller !== uid) return;
    await ref.delete();
    const price = Number(d.price) || 0;
    st.coins += price; save();
    toast(`${BY[d.card] ? BY[d.card].name : "Carte"} vendue : +${fmt(price)} ${S.currency}`);
  } catch (e) { claiming.delete(lid); }
}

// ================= Échanges =================
const trIn = new Map(), trOut = new Map();
let trTab = "in";
$("tr-tabs").onclick = (e) => { const b = e.target.closest("button"); if (!b) return; trTab = b.dataset.t; $("tr-tabs").querySelectorAll("button").forEach((x) => x.classList.toggle("on", x === b)); renderTrades(); };
const STATUS = { pending: "En attente", accepted: "Accepté", done: "Accepté", refused: "Refusé", closed: "Refusé", cancelled: "Annulé" };
const pills = (ids) => `<div class="pill-list">${(ids || []).filter((i) => BY[i]).map((i) => `<span class="pill" style="--c:var(--r-${BY[i].r})">${esc(BY[i].name)}</span>`).join("") || '<span class="sub">rien</span>'}</div>`;
const dateFr = (t) => new Date(t).toLocaleDateString("fr-FR", { day: "numeric", month: "short" });

async function renderTrades() {
  if (!online) { $("tr-list").innerHTML = offlineNote(); $("tr-new").disabled = true; return; }
  $("tr-new").disabled = false;
  let items;
  if (trTab === "in") items = [...trIn.values()].filter((t) => t.status === "pending");
  else if (trTab === "out") items = [...trOut.values()].filter((t) => t.status === "pending" || t.status === "accepted");
  else items = [...trIn.values(), ...trOut.values()].filter((t) => t.status !== "pending");
  items.sort((a, b) => (b.updated || b.created) - (a.updated || a.created));
  if (trTab === "hist") items = items.slice(0, 40);
  await resolveNames(items.flatMap((t) => [t.from, t.to]));
  $("tr-list").innerHTML = items.length ? items.map((t) => {
    const mine = t.from === uid, other = mine ? t.to : t.from;
    let acts = "";
    if (t.status === "pending" && !mine) acts = `<div class="acts"><button class="btn good" data-acc="${esc(t.id)}">Accepter</button><button class="btn bad" data-ref="${esc(t.id)}">Refuser</button></div>`;
    if (t.status === "pending" && mine) acts = `<div class="acts"><button class="btn bad" data-can="${esc(t.id)}">Annuler l'offre</button></div>`;
    return `<div class="trade"><div class="hd"><b>${mine ? "À" : "De"} ${esc(nameOf(other))} <span class="st-${esc(t.status)}">· ${esc(STATUS[t.status] || t.status)}</span></b><span class="sub" style="margin:0">${dateFr(t.updated || t.created)}</span></div>
      <div class="lbl">${mine ? "Tu offres" : esc(nameOf(other)) + " offre"}</div>${pills(t.give)}
      <div class="lbl">${mine ? "Tu demandes" : "En échange de"}</div>${pills(t.want)}${acts}</div>`;
  }).join("") : `<div class="empty">${{ in: "Aucune offre reçue en attente.", out: "Aucune offre envoyée en attente.", hist: "Pas encore d'échange terminé." }[trTab]}</div>`;
}
$("tr-list").onclick = (e) => {
  const a = e.target.closest("[data-acc]"), r = e.target.closest("[data-ref]"), c = e.target.closest("[data-can]");
  if (a) acceptTrade(a.dataset.acc); else if (r) refuseTrade(r.dataset.ref); else if (c) cancelTrade(c.dataset.can);
};
function countNeed(ids) { const m = {}; for (const i of ids) m[i] = (m[i] || 0) + 1; return m; }
async function acceptTrade(tid) {
  const ref = db.doc("trades/" + tid);
  try {
    const l = await lease(ref); if (!l.acquired) return toast("Réessaie dans un instant.");
    const s = await ref.get(), t = s.exists && s.data();
    if (!t || t.status !== "pending" || t.to !== uid) return toast("Cette offre n'est plus disponible.");
    const need = countNeed(t.want || []);
    for (const [k, n] of Object.entries(need)) if (qty(k) < n) return toast(`Il te manque ${BY[k] ? BY[k].name : k}.`);
    await ref.update({ status: "accepted", updated: Date.now() });
    for (const k of t.want || []) removeCard(k);
    for (const k of t.give || []) if (BY[k]) addCard(k);
    save(); toast("Échange accepté !"); render();
  } catch (e) { toast("Échange impossible pour le moment."); }
}
async function refuseTrade(tid) {
  try { await db.doc("trades/" + tid).update({ status: "refused", updated: Date.now() }); toast("Offre refusée."); } catch (e) { toast("Action impossible."); }
}
async function cancelTrade(tid) {
  const ref = db.doc("trades/" + tid);
  try {
    const l = await lease(ref); if (!l.acquired) return toast("Réessaie dans un instant.");
    const s = await ref.get(), t = s.exists && s.data();
    if (!t || t.status !== "pending" || t.from !== uid) return toast("Cette offre a déjà reçu une réponse.");
    await ref.update({ status: "cancelled", updated: Date.now() });
    for (const k of t.give || []) if (BY[k]) addCard(k);
    save(); toast("Offre annulée, tes cartes sont revenues."); render();
  } catch (e) { toast("Action impossible."); }
}
const settling = new Set();
async function settleOut(t) {
  if (!(t.status === "accepted" || t.status === "refused") || settling.has(t.id)) return;
  settling.add(t.id);
  const ref = db.doc("trades/" + t.id);
  try {
    const l = await lease(ref); if (!l.acquired) { settling.delete(t.id); return; }
    const s = await ref.get(), d = s.exists && s.data();
    if (!d || d.from !== uid) return;
    if (d.status === "accepted") {
      await ref.update({ status: "done", updated: Date.now() });
      for (const k of d.want || []) if (BY[k]) addCard(k);
      save(); toast(`${nameOf(d.to)} a accepté ton échange !`);
    } else if (d.status === "refused") {
      await ref.update({ status: "closed", updated: Date.now() });
      for (const k of d.give || []) if (BY[k]) addCard(k);
      save(); toast("Une offre a été refusée, tes cartes sont revenues.");
    }
  } catch (e) { settling.delete(t.id); }
}

// Nouvelle offre
let draft = null;
$("tr-new").onclick = () => newTrade();
async function newTrade(to) {
  if (!online) return;
  draft = { to: to || null, give: [], want: [] };
  if (!draft.to) {
    const others = [...players.values()].filter((p) => p.id !== uid);
    await resolveNames(others.map((p) => p.id));
    openModal(`<h2 style="font-family:var(--title);margin:0 40px 12px 0">Avec qui échanger ?</h2>
      <div class="list">${others.length ? others.map((p) => `<button class="row" data-pick="${esc(p.id)}" style="text-align:left;color:inherit"><img src="${esc(avOf(p.id))}" alt=""><span class="nm">${esc(nameOf(p.id))}</span><span class="val">${fmt(p.unique || 0)} cartes différentes</span></button>`).join("")
        : `<div class="empty">Personne d'autre n'a encore joué. Partage le lien du jeu à tes amis !</div>`}</div>`);
    $("sheet").querySelectorAll("[data-pick]").forEach((b) => (b.onclick = () => newTrade(b.dataset.pick)));
    return;
  }
  drawDraft();
}
function drawDraft() {
  const p = players.get(draft.to) || { owned: {} };
  const mineList = CARDS.filter((c) => qty(c.id) > 0).sort((a, b) => rank(b.r) - rank(a.r));
  const theirList = CARDS.filter((c) => (p.owned || {})[c.id] > 0).sort((a, b) => rank(b.r) - rank(a.r));
  const grid = (list, side) => list.length ? `<div class="pick-grid">${list.map((c) => cardHTML(c, { tag: "button", cls: draft[side].includes(c.id) ? "sel" : "", attrs: `data-side="${side}" data-id="${c.id}"`, qty: side === "give" ? qty(c.id) : (p.owned || {})[c.id] })).join("")}</div>` : `<div class="empty">Aucune carte.</div>`;
  openModal(`<h2 style="font-family:var(--title);margin:0 40px 4px 0">Échange avec ${esc(nameOf(draft.to))}</h2>
    <p class="sub">Choisis au moins une carte d'un côté. Tes cartes offertes sont mises de côté jusqu'à la réponse.</p>
    <h3>Tu offres (${draft.give.length})</h3>${grid(mineList, "give")}
    <h3>Tu demandes (${draft.want.length})</h3>${grid(theirList, "want")}
    <div class="acts" style="display:flex;gap:8px;margin-top:16px;justify-content:flex-end"><button class="btn ghost" data-close>Annuler</button><button class="btn primary" id="tr-send" ${draft.give.length + draft.want.length ? "" : "disabled"}>Envoyer l'offre</button></div>`);
  $("sheet").querySelectorAll("[data-side]").forEach((b) => (b.onclick = () => {
    const arr = draft[b.dataset.side], i = arr.indexOf(b.dataset.id);
    if (i >= 0) arr.splice(i, 1); else if (arr.length < 10) arr.push(b.dataset.id);
    const top = $("sheet").scrollTop; drawDraft(); $("sheet").scrollTop = top;
  }));
  $("tr-send").onclick = sendTrade;
}
async function sendTrade() {
  const d = draft; if (!d || !(d.give.length + d.want.length)) return;
  if (d.give.some((k) => !qty(k))) return toast("Tu ne possèdes plus une des cartes offertes.");
  $("tr-send").disabled = true;
  for (const k of d.give) removeCard(k);
  save();
  try {
    await db.collection("trades").add({ from: uid, to: d.to, give: d.give, want: d.want, status: "pending", created: Date.now(), updated: Date.now() });
    closeModal(); toast("Offre envoyée !"); trTab = "out";
    $("tr-tabs").querySelectorAll("button").forEach((x) => x.classList.toggle("on", x.dataset.t === "out"));
    location.hash = "echanges"; render();
  } catch (e) { for (const k of d.give) addCard(k); save(); toast("Envoi impossible."); $("tr-send").disabled = false; }
}

// ================= Classement et profils =================
const players = new Map();
let lbTab = "total";
$("lb-tabs").onclick = (e) => { const b = e.target.closest("button"); if (!b) return; lbTab = b.dataset.t; $("lb-tabs").querySelectorAll("button").forEach((x) => x.classList.toggle("on", x === b)); renderBoard(); };
async function renderBoard() {
  if (!online) { $("lb-list").innerHTML = offlineNote(); return; }
  const list = [...players.values()].sort((a, b) => (b[lbTab] || 0) - (a[lbTab] || 0)).slice(0, 100);
  await resolveNames(list.map((p) => p.id));
  const unit = { total: "cartes", unique: `/ ${CARDS.length}`, score: "pts" }[lbTab];
  $("lb-list").innerHTML = list.length ? list.map((p, i) => `<button class="row${p.id === uid ? " me" : ""}" data-p="${esc(p.id)}" style="text-align:left;color:inherit">
      <span class="rk">${i + 1}</span><img src="${esc(avOf(p.id))}" alt=""><span class="nm">${esc(nameOf(p.id))}</span><span class="val">${fmt(p[lbTab] || 0)} ${unit}</span></button>`).join("")
    : `<div class="empty">Le classement est vide. Ouvre un paquet pour y apparaître !</div>`;
}
$("lb-list").onclick = (e) => { const b = e.target.closest("[data-p]"); if (!b) return; b.dataset.p === uid ? (location.hash = "profil") : showPlayer(b.dataset.p); };

function profileHTML(p, isMe) {
  const owned = p.owned || {};
  const showcase = (p.showcase || []).filter((k) => BY[k]);
  const slots = [0, 1, 2].map((i) => showcase[i] ? cardHTML(BY[showcase[i]]) : `<div class="slot">${isMe ? "Ouvre une carte de ta collection et choisis « Mettre en vitrine »" : "Emplacement vide"}</div>`).join("");
  const byCat = Object.entries(CATS).map(([k, v]) => {
    const all = CARDS.filter((c) => c.cat === k), have = all.filter((c) => owned[c.id] > 0).length;
    return `<div><span>${esc(v.label)}</span><div class="bar"><i style="width:${all.length ? (have / all.length) * 100 : 0}%;background:${v.color}"></i></div><span>${have}/${all.length}</span></div>`;
  }).join("");
  const byRar = ORDER.slice().reverse().map((r) => { const all = CARDS.filter((c) => c.r === r), have = all.filter((c) => owned[c.id] > 0).length; return `<span class="pill" style="--c:var(--r-${r})">${RAR[r].label} ${have}/${all.length}</span>`; }).join("");
  const unique = Object.keys(owned).filter((k) => BY[k] && owned[k] > 0).length;
  return `<div class="prof-hero"><img src="${esc(isMe ? myAvatar : avOf(p.id))}" alt=""><div><h2>${esc(isMe ? myName || "Mon profil" : nameOf(p.id))}</h2>
      <div class="sub" style="margin:4px 0 0">Collectionneur depuis ${p.since ? new Date(p.since).toLocaleDateString("fr-FR", { month: "long", year: "numeric" }) : "peu"}</div></div></div>
    <div class="stats"><div><b>${fmt(Object.values(owned).reduce((a, b) => a + b, 0))}</b>cartes</div><div><b>${unique}/${CARDS.length}</b>différentes</div><div><b>${fmt(scoreOf(owned))}</b>score</div><div><b>${fmt(p.opened || 0)}</b>paquets ouverts</div></div>
    <h3>Vitrine</h3><div class="vitrine">${slots}</div>
    <h3>Progression</h3><div class="pill-list" style="margin-bottom:12px">${byRar}</div><div class="cat-prog">${byCat}</div>`;
}
let myName = "", myAvatar = AV;
function renderProfile() {
  const owned = {}; for (const [k, n] of Object.entries(st.cards)) if (n > 0) owned[k] = n;
  $("v-profil").innerHTML = profileHTML({ owned, showcase: st.showcase, since: st.since, opened: st.opened }, true) + (online ? "" : `<div style="margin-top:16px">${offlineNote()}</div>`);
}
async function showPlayer(id) {
  const p = players.get(id); if (!p) return;
  await resolveNames([id]);
  openModal(profileHTML(p, false) + `<div style="display:flex;justify-content:flex-end;margin-top:16px"><button class="btn primary" id="pl-trade">Proposer un échange</button></div>`);
  $("pl-trade").onclick = () => newTrade(id);
}

// ================= Démarrage =================
function cleanDoc(s) { const d = s.data(); return d ? { ...JSON.parse(JSON.stringify(d)), id: s.id } : null; }
function listen() {
  db.collection("players").limit(1000).onSnapshot((q) => {
    players.clear();
    for (const s of q.docs) { const d = cleanDoc(s); if (d) players.set(s.id, d); }
    if (view === "joueurs") renderBoard();
  }, () => {});
  db.collection("market").where("status", "==", "open").limit(500).onSnapshot((q) => {
    mkOpen.clear();
    for (const s of q.docs) { const d = cleanDoc(s); if (d && d.seller !== uid) mkOpen.set(s.id, d); }
    if (view === "marche") renderMarket();
  }, () => {});
  db.collection("market").where("seller", "==", uid).onSnapshot((q) => {
    mkMine.clear();
    for (const s of q.docs) { const d = cleanDoc(s); if (!d) continue; mkMine.set(s.id, d); if (d.status === "sold" && !q.metadata.fromCache) claimSale(s.id); }
    if (view === "marche") renderMarket();
  }, () => {});
  const onTrades = (map, out) => (q) => {
    map.clear();
    for (const s of q.docs) { const d = cleanDoc(s); if (!d) continue; map.set(s.id, d); if (out && !q.metadata.fromCache) settleOut(d); }
    $("tr-dot").classList.toggle("show", [...trIn.values()].some((t) => t.status === "pending"));
    if (view === "echanges") renderTrades();
  };
  db.collection("trades").where("to", "==", uid).limit(300).onSnapshot(onTrades(trIn, false), () => {});
  db.collection("trades").where("from", "==", uid).limit(300).onSnapshot(onTrades(trOut, true), () => {});
}

async function loadOnline() {
  const ref = db.doc(`data/users/${uid}/save`);
  for (let i = 0; i < 4; i++) {
    try {
      const s = await ref.get();
      if (s.exists) return { ...fresh(), ...JSON.parse(JSON.stringify(s.data())) };
      if (!s.metadata.fromCache) return null; // nouveau joueur
    } catch (e) { if (e && e.code === "invalid_argument") throw e; }
    await new Promise((r) => setTimeout(r, 1500));
  }
  throw new Error("indisponible");
}
function startOffline() {
  online = false;
  try { st = JSON.parse(localStorage.getItem(LOCAL)); } catch (e) { st = null; }
  st = st ? { ...fresh(), ...st } : fresh();
  regen(); route();
}
async function boot() {
  $("me-av").src = AV;
  const timeout = (ms) => new Promise((r) => setTimeout(() => r(null), ms));
  const c = window.claude;
  if (!c || !c.use) return startOffline();
  [db, user] = await Promise.race([Promise.all([c.use("db"), c.use("user")]), timeout(12000).then(() => [null, null])]);
  if (user) {
    try { const me = await user.me(); uid = me.id; myName = me.name; myAvatar = me.avatarUrl || AV; $("me-av").src = myAvatar; } catch (e) {}
  }
  if (!db || !uid) return startOffline();
  try {
    const saved = await loadOnline();
    online = true;
    st = saved || fresh();
    if (!saved) { toast(`Bienvenue ! Tu as ${S.maxFreePacks} paquets gratuits pour commencer.`); flush(); }
    regen(); listen(); publishPlayer(); route();
  } catch (e) {
    startOffline();
    toast("Sauvegarde en ligne indisponible : mode solo sur cet appareil.");
  }
}
document.querySelectorAll(".view").forEach((v) => v.classList.remove("on"));
$("v-paquets").classList.add("on");
$("pack-sub").textContent = "Chargement de ta collection…";
boot();
}
