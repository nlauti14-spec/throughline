// "Suggest a feature" button and page.
// The same file is used in every app. The <script> tag that loads it says which app it is:
//   <script src="ideas.js" data-app="Clueboard" data-repo="owner/name"
//           data-accent="var(--gold)" data-on-accent="var(--bg)"></script>
// Add data-place="top" to put the button in the top right corner instead of at the end of the page.
//
// Ideas are kept on the device (localStorage) and work offline. "Submit" opens a filled-in
// GitHub issue for the app's repo, so no password or token is ever stored in the app.
(() => {
  "use strict";
  const cfg = document.currentScript.dataset;
  const KEY = "feature-ideas:" + cfg.repo;
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

  // Always re-read before a change, so two open tabs don't overwrite each other.
  const read = () => {
    try {
      const v = JSON.parse(localStorage.getItem(KEY) || "[]");
      return Array.isArray(v) ? v.filter(i => i && typeof i.title === "string") : [];
    } catch (e) { return []; }
  };
  const write = list => {
    try { localStorage.setItem(KEY, JSON.stringify(list)); return true; } catch (e) { return false; }
  };

  const issueUrl = i => "https://github.com/" + cfg.repo + "/issues/new?" + new URLSearchParams({
    title: "Feature idea: " + i.title,
    body: (i.details ? i.details + "\n\n" : "") + "_Suggested from inside " + cfg.app + "._",
    labels: "enhancement"
  });

  const host = document.createElement("div");
  host.id = "feature-ideas";
  const root = host.attachShadow({ mode: "open" });
  root.innerHTML = `
<style>
  :host { all: initial; display: block; color-scheme: inherit;
    --i-bg: var(--bg, #fff); --i-ink: var(--ink, #1c1c1c);
    --i-card: var(--surface, var(--card, var(--bg, #fff)));
    --i-mute: var(--muted, var(--mute, #666)); --i-line: var(--line, #ccc); }
  :host(.top) { position: absolute; top: calc(env(safe-area-inset-top, 0px) + 14px); right: 12px; z-index: 2; }
  * { box-sizing: border-box; -webkit-tap-highlight-color: transparent; }
  .open, dialog { font: 16px/1.5 var(--body, Inter), system-ui, sans-serif; color: var(--i-ink); }
  button { font: inherit; color: inherit; cursor: pointer; }
  button:focus-visible, input:focus-visible, textarea:focus-visible { outline: 3px solid var(--i-accent); outline-offset: 2px; }
  svg { width: 20px; height: 20px; flex: none; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
  .open { display: flex; align-items: center; gap: 8px; margin: 20px auto; min-height: 44px; padding: 0 18px;
    border: 1px solid var(--i-line); border-radius: 22px; background: transparent; font-size: 15px; font-weight: 500; }
  :host(.top) .open { margin: 0; padding: 0; width: 44px; justify-content: center; }
  :host(.top) .open span { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
  dialog { width: 100%; height: 100%; max-width: none; max-height: none; margin: 0; padding: 0; border: 0;
    background: var(--i-bg); overflow-y: auto; overscroll-behavior: contain; }
  .page { max-width: 560px; margin: 0 auto;
    padding: calc(env(safe-area-inset-top, 0px) + 16px) 16px calc(env(safe-area-inset-bottom, 0px) + 40px); }
  .head { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
  h1, h2 { margin: 0; line-height: 1.2; }
  h1 { font-size: 24px; } h2 { font-size: 18px; margin: 36px 0 10px; }
  p { margin: 6px 0 0; color: var(--i-mute); font-size: 14px; }
  label { display: block; margin-top: 18px; font-weight: 600; }
  label small { font-weight: 400; font-size: 14px; color: var(--i-mute); }
  input, textarea { display: block; width: 100%; margin-top: 6px; padding: 12px; font: inherit; font-weight: 400;
    color: var(--i-ink); background: var(--i-card); border: 1px solid var(--i-line); border-radius: 10px; }
  textarea { min-height: 120px; resize: vertical; }
  .row { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 14px; }
  .b { min-height: 44px; padding: 0 16px; border: 1px solid var(--i-line); border-radius: 10px; background: transparent; font-weight: 600; }
  .go { flex: 1; background: var(--i-accent); border-color: var(--i-accent); color: var(--i-on-accent); }
  .msg { min-height: 21px; color: var(--i-ink); }
  ul { list-style: none; margin: 0; padding: 0; }
  li { padding: 14px 0; border-top: 1px solid var(--i-line); }
  li b, li div { overflow-wrap: anywhere; } li div { white-space: pre-wrap; font-size: 15px; }
  li .row { margin-top: 8px; } li .b { font-size: 14px; padding: 0 14px; }
</style>
<button class="open" type="button" title="Suggest a feature">
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18h6M10 21h4M8.5 15c0-2-2.5-3-2.5-6.5a6 6 0 0 1 12 0c0 3.5-2.5 4.5-2.5 6.5z"/></svg><span>Suggest a feature</span>
</button>
<dialog aria-labelledby="h">
  <div class="page">
    <div class="head"><h1 id="h">Suggest a feature</h1><button class="b" type="button" id="close">Close</button></div>
    <p id="intro"></p>
    <form>
      <label>What should it do?<input id="title" maxlength="120" required autocomplete="off"></label>
      <label>Details <small>(optional)</small><textarea id="details" maxlength="1500"></textarea></label>
      <div class="row">
        <button class="b go" type="submit">Submit on GitHub</button>
        <button class="b" type="button" id="later">Save for later</button>
      </div>
      <p>Submitting opens GitHub with your idea filled in; tap Create there to finish. Ideas on GitHub are public, so leave out anything private.</p>
      <p class="msg" role="status"></p>
    </form>
    <section hidden><h2>Your ideas</h2><ul></ul>
      <div class="row"><button class="b" type="button" id="copy">Copy all</button></div></section>
  </div>
</dialog>`;
  host.style.setProperty("--i-accent", cfg.accent);
  host.style.setProperty("--i-on-accent", cfg.onAccent);
  if (cfg.place === "top") host.classList.add("top");

  const $ = s => root.querySelector(s);
  const dlg = $("dialog"), title = $("#title"), details = $("#details");
  $("#intro").textContent = "Something you'd like " + cfg.app + " to do? Write it down here.";
  const say = t => { $(".msg").textContent = t; };

  function render() {
    const list = read();
    $("section").hidden = !list.length;
    $("ul").replaceChildren(...list.map(i => {
      const li = document.createElement("li");
      const b = document.createElement("b"); b.textContent = i.title; li.append(b);
      if (i.details) { const d = document.createElement("div"); d.textContent = i.details; li.append(d); }
      const p = document.createElement("p");
      p.textContent = new Date(i.at).toLocaleDateString() + " · " + (i.opened ? "Opened on GitHub" : "Saved on this device");
      const row = document.createElement("div"); row.className = "row";
      const btn = (text, fn) => {
        const x = document.createElement("button"); x.type = "button"; x.className = "b";
        x.textContent = text; x.setAttribute("aria-label", text + ": " + i.title); x.onclick = fn; row.append(x);
      };
      btn(i.opened ? "Open again" : "Submit", () => submit(i));
      btn("Delete", () => {
        if (!confirm("Delete this idea from this device?")) return;
        say(write(read().filter(x => x.id !== i.id)) ? "Deleted." : "Couldn't delete it on this device.");
        render();
      });
      li.append(p, row);
      return li;
    }));
  }

  function submit(i) {
    if (!navigator.onLine) { say("You're offline. Your idea is saved here; submit it when you're back online."); return; }
    window.open(issueUrl(i), "_blank", "noopener");
    write(read().map(x => x.id === i.id ? { ...x, opened: true } : x));
    say("Opened on GitHub. Tap Create there to finish.");
    render();
  }

  function add() {
    title.value = title.value.trim();
    if (!$("form").reportValidity()) return null;
    const i = { id: uid(), at: Date.now(), title: title.value, details: details.value.trim(), opened: false };
    if (!write([i, ...read()])) { say("Couldn't save on this device. Your text is still here, so copy it before closing."); return null; }
    $("form").reset();
    say("Saved on this device.");
    render();
    return i;
  }

  $(".open").onclick = () => { say(""); render(); dlg.showModal(); };
  $("#close").onclick = () => dlg.close();
  $("form").onsubmit = e => { e.preventDefault(); const i = add(); if (i) submit(i); };
  $("#later").onclick = add;
  $("#copy").onclick = async () => {
    const text = cfg.app + " feature ideas\n\n" + read().map(i => "- " + i.title + (i.details ? "\n  " + i.details.replace(/\n/g, "\n  ") : "")).join("\n");
    try { await navigator.clipboard.writeText(text); say("Copied."); } catch (e) { say("Couldn't copy on this device."); }
    $(".msg").scrollIntoView({ block: "center" });
  };
  // Typing here must not trigger the app's own keyboard shortcuts.
  for (const t of ["keydown", "keyup", "keypress"]) host.addEventListener(t, e => e.stopPropagation());

  document.body.append(host);
})();
