// Moteur du jeu. Les cartes viennent de data/cards.js, le design de css/theme.css.
(() => {
  const R = window.RULES;
  const $ = (id) => document.getElementById(id);
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  let uidSeq = 0;
  let S; // état de la partie

  // ---------- Création ----------
  function buildDeck() {
    const deck = [];
    for (const c of window.CARDS) {
      const n = c.copies ?? 2;
      for (let i = 0; i < n; i++) deck.push({ ...c, uid: ++uidSeq });
    }
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    return deck;
  }
  function newPlayer(key) {
    return { key, hp: R.heroHp, deck: buildDeck(), hand: [], board: [], energy: 0, maxEnergy: 0, fatigue: 0 };
  }
  const other = (p) => (p === S.me ? S.ai : S.me);
  const hasKw = (c, k) => (c.keywords || []).includes(k);

  // ---------- Actions de base ----------
  function draw(p, n = 1) {
    for (let i = 0; i < n; i++) {
      if (!p.deck.length) {
        p.fatigue++;
        damageHero(p, p.fatigue);
        log(`${name(p)} n'a plus de cartes : ${p.fatigue} dégât(s) de fatigue.`);
        continue;
      }
      const c = p.deck.pop();
      if (p.hand.length >= R.maxHand) log(`${name(p)} a la main pleine : ${c.name} est brûlée.`);
      else p.hand.push(c);
    }
  }
  function damageHero(p, n) {
    p.hp -= n;
    floatAt(`hero-${p.key}`, `-${n}`);
  }
  function healHero(p, n) {
    p.hp = Math.min(R.heroHp, p.hp + n);
    floatAt(`hero-${p.key}`, `+${n}`, true);
  }
  function damageUnit(u, n) {
    u.hp -= n;
    floatAt(`u${u.uid}`, `-${n}`);
    const el = $(`u${u.uid}`);
    if (el) { el.classList.remove("hit"); void el.offsetWidth; el.classList.add("hit"); }
  }

  function runEffect(p, e, source) {
    const opp = other(p);
    const v = e.value ?? 0;
    switch (e.do) {
      case "degats_heros": damageHero(opp, v); break;
      case "degats_cible": {
        if (opp.board.length) damageUnit(opp.board[Math.floor(Math.random() * opp.board.length)], v);
        break;
      }
      case "degats_tous": opp.board.forEach((u) => damageUnit(u, v)); break;
      case "soin_heros": healHero(p, v); break;
      case "piocher": draw(p, v); break;
      case "buff_allies":
        p.board.forEach((u) => { if (u !== source) { u.atk += v; u.hp += v; u.maxHp += v; } });
        break;
      case "energie": p.energy += v; break;
      default: console.warn("Effet inconnu :", e.do);
    }
  }
  function trigger(p, card, when, unit) {
    for (const e of card.effects || []) if (e.when === when) runEffect(p, e, unit);
  }

  function cleanup() {
    let again = true;
    while (again) {
      again = false;
      for (const p of [S.me, S.ai]) {
        const dead = p.board.filter((u) => u.hp <= 0);
        if (!dead.length) continue;
        p.board = p.board.filter((u) => u.hp > 0);
        for (const u of dead) {
          log(`${u.card.name} est détruit.`);
          if ((u.card.effects || []).some((e) => e.when === "mort")) { trigger(p, u.card, "mort", u); again = true; }
        }
      }
    }
    if (S.me.hp <= 0 || S.ai.hp <= 0) endGame();
  }

  function canPlay(p, c) {
    if (S.over || c.cost > p.energy) return false;
    if (c.type === "creature" && p.board.length >= R.maxBoard) return false;
    return true;
  }
  function playCard(p, c) {
    if (!canPlay(p, c)) return false;
    p.energy -= c.cost;
    p.hand = p.hand.filter((x) => x !== c);
    log(`${name(p)} joue ${c.name}.`);
    if (c.type === "creature") {
      const u = { uid: c.uid, card: c, atk: c.atk, hp: c.hp, maxHp: c.hp, sleeping: !hasKw(c, "charge"), attacked: false };
      p.board.push(u);
      render();
      trigger(p, c, "jouee", u);
    } else {
      trigger(p, c, "jouee", null);
    }
    cleanup();
    render();
    return true;
  }

  const guards = (p) => p.board.filter((u) => hasKw(u.card, "gardien"));
  const canAttack = (u) => !u.sleeping && !u.attacked && u.atk > 0;
  function validTargets(p) {
    const opp = other(p);
    const g = guards(opp);
    if (g.length) return { units: g, hero: false };
    return { units: opp.board, hero: true };
  }
  function attack(p, u, target) {
    // target: une unité adverse ou "hero"
    if (S.over || !canAttack(u)) return;
    const opp = other(p);
    u.attacked = true;
    if (target === "hero") {
      log(`${u.card.name} attaque ${name(opp)} (${u.atk}).`);
      damageHero(opp, u.atk);
      if (hasKw(u.card, "vol_de_vie")) healHero(p, u.atk);
    } else {
      log(`${u.card.name} attaque ${target.card.name}.`);
      const dealt = u.atk;
      damageUnit(target, u.atk);
      damageUnit(u, target.atk);
      if (hasKw(u.card, "vol_de_vie")) healHero(p, dealt);
      if (hasKw(target.card, "vol_de_vie")) healHero(opp, target.atk);
    }
    cleanup();
    render();
  }

  // ---------- Tours ----------
  function startTurn(p) {
    S.current = p;
    p.maxEnergy = Math.min(R.maxEnergy, p.maxEnergy + 1);
    p.energy = p.maxEnergy;
    p.board.forEach((u) => { u.sleeping = false; u.attacked = false; });
    draw(p);
    p.board.slice().forEach((u) => trigger(p, u.card, "debut_tour", u));
    cleanup();
    S.selected = null;
    render();
    if (p === S.ai && !S.over) aiTurn();
  }
  function endTurn() {
    if (S.over) return;
    startTurn(other(S.current));
  }

  // ---------- IA ----------
  async function aiTurn() {
    const ai = S.ai;
    await sleep(700);
    // Joue les cartes les plus chères possibles
    let played = true;
    while (played && !S.over) {
      played = false;
      const options = ai.hand.filter((c) => canPlay(ai, c)).sort((a, b) => b.cost - a.cost);
      for (const c of options) {
        // Évite les sorts de dégâts sur créatures si le plateau adverse est vide
        if (c.type === "sort" && (c.effects || []).some((e) => ["degats_cible", "degats_tous"].includes(e.do)) && !S.me.board.length) continue;
        playCard(ai, c);
        played = true;
        await sleep(650);
        break;
      }
    }
    // Attaques
    for (const u of ai.board.slice()) {
      if (S.over) return;
      if (!ai.board.includes(u) || !canAttack(u)) continue;
      const t = validTargets(ai);
      let target = null;
      // Échange favorable : tue une créature sans mourir
      const good = t.units.filter((e) => e.hp <= u.atk && e.atk < u.hp).sort((a, b) => b.atk - a.atk)[0];
      if (good) target = good;
      else if (t.hero) target = "hero";
      else target = t.units.sort((a, b) => a.hp - b.hp)[0];
      if (target) { attack(ai, u, target); await sleep(600); }
    }
    if (!S.over) { await sleep(400); endTurn(); }
  }

  // ---------- Interface ----------
  const name = (p) => (p === S.me ? "Toi" : "L'adversaire");
  function log(msg) {
    const el = $("log");
    el.insertAdjacentHTML("afterbegin", `<div>${escapeHtml(msg)}</div>`);
  }
  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }
  function floatAt(id, text, heal = false) {
    const el = $(id);
    if (!el) return;
    const r = el.getBoundingClientRect();
    const f = document.createElement("div");
    f.className = "float" + (heal ? " heal" : "");
    f.textContent = text;
    f.style.left = r.left + r.width / 2 - 10 + "px";
    f.style.top = r.top + r.height / 3 + "px";
    document.body.appendChild(f);
    setTimeout(() => f.remove(), 900);
  }

  function cardHtml(c, unit) {
    const cls = `card el-${c.element || "none"} r-${c.rarity || "commune"}`;
    const art = c.image ? `style="background-image:url('${encodeURI(c.image)}')"` : "";
    let stats = "";
    if (c.type === "creature") {
      const atk = unit ? unit.atk : c.atk;
      const hp = unit ? unit.hp : c.hp;
      const atkCls = unit && unit.atk > c.atk ? " buffed" : "";
      const hpCls = unit ? (unit.hp < unit.maxHp ? " hurt" : unit.maxHp > c.hp ? " buffed" : "") : "";
      stats = `<div class="atk${atkCls}">${atk}</div><div class="hpc${hpCls}">${hp}</div>`;
    }
    return { cls, inner: `<div class="cost">${c.cost}</div><div class="art" ${art}></div>
      <div class="name">${escapeHtml(c.name)}</div>
      <div class="type">${c.type === "creature" ? "Créature" : "Sort"}</div>
      <div class="text">${escapeHtml(c.text || "")}</div>${stats}` };
  }
  function makeCard(c, unit) {
    const d = document.createElement("div");
    const { cls, inner } = cardHtml(c, unit);
    d.className = cls;
    d.innerHTML = inner;
    d.title = `${c.name}\n${c.text || ""}`;
    return d;
  }

  function render() {
    const me = S.me, ai = S.ai, myTurn = S.current === me && !S.over;
    for (const p of [me, ai]) {
      $(`hp-${p.key}`).textContent = p.hp;
      $(`en-${p.key}`).textContent = `${p.energy}/${p.maxEnergy}`;
      $(`deck-${p.key}`).textContent = p.deck.length;
    }
    // Main adverse (dos de cartes)
    const ha = $("hand-ai"); ha.innerHTML = "";
    ai.hand.forEach(() => { const d = document.createElement("div"); d.className = "card back"; ha.appendChild(d); });

    // Main du joueur
    const hm = $("hand-me"); hm.innerHTML = "";
    me.hand.forEach((c) => {
      const d = makeCard(c);
      if (myTurn && canPlay(me, c)) { d.classList.add("playable"); d.onclick = () => { S.selected = null; playCard(me, c); }; }
      hm.appendChild(d);
    });

    const sel = S.selected && me.board.includes(S.selected) ? S.selected : null;
    const targets = sel ? validTargets(me) : null;

    // Plateaux
    for (const p of [ai, me]) {
      const b = $(`board-${p.key}`); b.innerHTML = "";
      p.board.forEach((u) => {
        const d = makeCard(u.card, u);
        d.id = `u${u.uid}`;
        if (hasKw(u.card, "gardien")) d.classList.add("guard");
        if (p === me) {
          if (u.sleeping) d.classList.add("sleeping");
          if (myTurn && canAttack(u)) {
            d.classList.add("can-attack");
            d.onclick = () => { S.selected = S.selected === u ? null : u; render(); };
          }
          if (u === sel) d.classList.add("selected");
        } else if (targets && targets.units.includes(u)) {
          d.classList.add("targetable");
          d.onclick = () => { S.selected = null; attack(me, sel, u); };
        }
        b.appendChild(d);
      });
    }
    const heroAi = $("hero-ai");
    heroAi.classList.toggle("targetable", !!(targets && targets.hero));
    heroAi.onclick = targets && targets.hero ? () => { S.selected = null; attack(me, sel, "hero"); } : null;

    $("end-turn").disabled = !myTurn;
  }

  function endGame() {
    if (S.over) return;
    S.over = true;
    const win = S.ai.hp <= 0 && S.me.hp > 0;
    const draw_ = S.ai.hp <= 0 && S.me.hp <= 0;
    $("ov-title").textContent = draw_ ? "Égalité" : win ? "Victoire !" : "Défaite";
    $("ov-text").textContent = win ? "Tu as vaincu l'adversaire." : draw_ ? "Les deux héros sont tombés." : "Ton héros est tombé.";
    $("overlay").classList.add("show");
    render();
  }

  function newGame() {
    $("overlay").classList.remove("show");
    $("log").innerHTML = "";
    S = { me: newPlayer("me"), ai: newPlayer("ai"), current: null, selected: null, over: false };
    const first = Math.random() < 0.5 ? S.me : S.ai;
    draw(first, R.startingHand);
    draw(other(first), R.startingHand + 1);
    log(`${name(first)} commence.`);
    startTurn(first);
  }

  $("end-turn").onclick = () => { if (S.current === S.me) endTurn(); };
  $("ov-btn").onclick = newGame;
  newGame();
})();
