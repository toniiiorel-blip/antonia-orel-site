/* Mini Toni: a guided chat that diagnoses brand/design pain points and books a call with Toni.
   Bookings are emailed to Toni (FormSubmit) with the subject "[Portfolio] Call request", which her assistant watches. */
(function(){
  if (window.__miniToni) return; window.__miniToni = true;

  const ENDPOINT = 'https://formsubmit.co/ajax/ginnntonnyyy@gmail.com';
  const MAIL = 'ginnntonnyyy@gmail.com';
  /* Mini Toni's AI brain (Cloudflare Worker, see worker/mini-toni.js). Empty = guided mode only. */
  const AI = (document.querySelector('meta[name="mini-toni-ai"]') || {}).content || '';
  const BASE = (document.currentScript && document.currentScript.src || '').replace(/chat\.js.*$/, '');
  const IMG = BASE + '../img/chat/';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

  const I = {
    x:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    min:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 9l6 6 6-6"/></svg>',
    redo:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12a8 8 0 1 0 2.3-5.6L4 8.7"/><path d="M4 4v4.7h4.7"/></svg>',
    send:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M6 11l6-6 6 6"/></svg>'
  };

  /* ---------- DOM ---------- */
  const root = document.createElement('div');
  root.className = 'mt';
  root.innerHTML = `
    <div class="mt-tease" role="status">
      <b>Hi, I'm Mini Toni</b><span>Something feel off with your brand? Let's find it together.</span>
      <button class="mt-tease-x" type="button" aria-label="Dismiss">${I.x}</button>
    </div>
    <div class="mt-panel" role="dialog" aria-modal="false" aria-label="Chat with Mini Toni">
      <div class="mt-head">
        <div class="mt-stage" aria-hidden="true">
          <img src="${IMG}toni-avatar.webp" alt="">
          <video data-k="hello" muted playsinline preload="none" src="${IMG}hello.mp4"></video>
          <video data-k="think" muted playsinline loop preload="none" src="${IMG}think.mp4"></video>
        </div>
        <div class="mt-who">
          <div class="mt-name">Mini Toni</div>
          <div class="mt-sub"><i></i>Toni's design sidekick</div>
        </div>
        <div class="mt-tools">
          <button type="button" class="mt-restart" aria-label="Start over" data-label="Start over">${I.redo}</button>
          <button type="button" class="mt-close" aria-label="Close chat" data-label="Close">${I.min}</button>
        </div>
      </div>
      <div class="mt-log" aria-live="polite"></div>
      <form class="mt-form" autocomplete="on">
        <textarea rows="1" placeholder="Type a message" aria-label="Message"></textarea>
        <button class="mt-send" type="submit" aria-label="Send" disabled>${I.send}</button>
      </form>
      <div class="mt-note">Your details go only to Toni.</div>
    </div>
    <button class="mt-launch" type="button" aria-label="Chat with Mini Toni" aria-expanded="false" data-label="Say hi">
      <span class="mt-face"><img src="${IMG}toni-avatar.webp" alt=""><video muted playsinline preload="none" src="${IMG}hello.mp4"></video></span>
      <span class="mt-x">${I.x}</span><span class="mt-dot"></span>
    </button>`;
  document.body.appendChild(root);

  const $ = s => root.querySelector(s);
  const launch = $('.mt-launch'), face = $('.mt-face'), faceVid = face.querySelector('video');
  const tease = $('.mt-tease'), log = $('.mt-log'), form = $('.mt-form'), ta = form.querySelector('textarea'), sendBtn = $('.mt-send');
  const vHello = $('video[data-k=hello]'), vThink = $('video[data-k=think]');

  /* ---------- Avatar motion ---------- */
  const play = (v, onEnd) => { if (reduce) return; v.preload = 'auto'; v.currentTime = 0; const p = v.play(); if (p) p.catch(()=>{}); if (onEnd) v.onended = onEnd; };
  function waveLauncher(){ if (reduce || root.classList.contains('open')) return; face.classList.add('playing'); play(faceVid, () => face.classList.remove('playing')); }
  function stage(k){
    if (reduce) return;
    vHello.classList.toggle('on', k === 'hello'); vThink.classList.toggle('on', k === 'think');
    if (k === 'hello') { vThink.pause(); play(vHello, () => vHello.classList.remove('on')); }
    else if (k === 'think') { vHello.pause(); if (vThink.paused) play(vThink); }
    else { vThink.pause(); }
  }
  launch.addEventListener('mouseenter', waveLauncher);

  /* ---------- Open / close ---------- */
  let started = false;
  function open(){
    root.classList.add('open'); launch.setAttribute('aria-expanded','true'); launch.setAttribute('aria-label','Close chat');
    hideTease(true);
    if (!started) { started = true; start().catch(()=>{}); } else stage('hello');
    setTimeout(() => { if (matchMedia('(hover:hover)').matches) ta.focus({preventScroll:true}); }, 250);
  }
  function close(){
    root.classList.remove('open'); launch.setAttribute('aria-expanded','false'); launch.setAttribute('aria-label','Chat with Mini Toni');
    stage(null);
  }
  launch.addEventListener('click', () => root.classList.contains('open') ? close() : open());
  $('.mt-close').addEventListener('click', () => { close(); launch.focus(); });
  $('.mt-restart').addEventListener('click', () => { flow++; log.innerHTML = ''; S = fresh(); waiting = null; start().catch(()=>{}); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && root.classList.contains('open')) { close(); launch.focus(); } });
  window.openMiniToni = open;

  /* Step up and out of the way of the hero's spray toolbar */
  const bar = document.querySelector('.h-spray .pal');
  let liftQ = 0;
  function lift(){
    liftQ = 0; if (!bar) return;
    const b = bar.getBoundingClientRect(), l = launch.getBoundingClientRect();
    const base = l.bottom - (parseFloat(root.style.getPropertyValue('--mt-lift')) || 0);
    const top = base - l.height;
    const hit = b.width && b.right > l.left - 8 && b.left < l.right + 8 && b.bottom > top - 8 && b.top < base + 8;
    root.style.setProperty('--mt-lift', hit ? (b.top - 12 - base) + 'px' : '0px');
  }
  if (bar) { addEventListener('scroll', () => { if (!liftQ) liftQ = requestAnimationFrame(lift); }, {passive:true}); addEventListener('resize', lift); setTimeout(lift, 300); }

  /* Teaser, once per visit */
  function hideTease(forever){ tease.classList.remove('show'); if (forever) try{ sessionStorage.setItem('mt-tease','1'); }catch(e){} }
  tease.querySelector('.mt-tease-x').addEventListener('click', e => { e.stopPropagation(); hideTease(true); });
  tease.addEventListener('click', open);
  let seen = false; try{ seen = !!sessionStorage.getItem('mt-tease'); }catch(e){}
  setTimeout(() => {
    waveLauncher();
    if (!seen && !root.classList.contains('open')) { tease.classList.add('show'); setTimeout(() => hideTease(false), 12000); }
  }, 5000);

  /* ---------- Conversation primitives ---------- */
  const fresh = () => ({ name:'', email:'', brand:'', when:'', time:'', notes:'', area:'', issue:'', link:'', transcript:[] });
  let S = fresh(), flow = 0, waiting = null;

  const scroll = () => log.scrollTo({ top: log.scrollHeight, behavior: reduce ? 'auto' : 'smooth' });
  const wait = ms => new Promise(r => setTimeout(r, reduce ? Math.min(ms, 150) : ms));

  async function say(html, plain){
    const my = flow;
    const t = document.createElement('div'); t.className = 'mt-typing'; t.innerHTML = '<i></i><i></i><i></i>';
    log.appendChild(t); scroll(); stage('think');
    const len = (plain || html.replace(/<[^>]+>/g,'')).length;
    await wait(Math.min(450 + len * 9, 1500));
    t.remove(); if (my !== flow) throw 'stale';
    const m = document.createElement('div'); m.className = 'mt-msg bot'; m.innerHTML = html;
    log.appendChild(m); scroll(); stage(null);
    S.transcript.push('Mini Toni: ' + (plain || m.textContent));
    return m;
  }
  function me(text){
    const m = document.createElement('div'); m.className = 'mt-msg me'; m.textContent = text;
    log.appendChild(m); scroll(); S.transcript.push('Visitor: ' + text);
  }
  function chips(list){
    return new Promise(res => {
      const box = document.createElement('div'); box.className = 'mt-chips';
      list.forEach((c, i) => {
        const o = typeof c === 'string' ? { label:c } : c;
        const b = document.createElement('button'); b.type = 'button'; b.className = 'mt-chip' + (o.solid ? ' solid' : '');
        b.textContent = o.label; b.style.animationDelay = (i * 45) + 'ms';
        b.addEventListener('click', () => { box.remove(); waiting = null; me(o.label); res(o.value ?? o.label); });
        box.appendChild(b);
      });
      log.appendChild(box); scroll();
      waiting = { chips: box, res, free: list.freeText };
    });
  }
  function ask(opts = {}){            // free-text answer, optional chips (e.g. Skip)
    return new Promise(res => {
      let box = null;
      if (opts.chips) {
        box = document.createElement('div'); box.className = 'mt-chips';
        opts.chips.forEach((c, i) => {
          const b = document.createElement('button'); b.type = 'button'; b.className = 'mt-chip'; b.textContent = c; b.style.animationDelay = (i*45)+'ms';
          b.addEventListener('click', () => { box.remove(); waiting = null; ta.placeholder = 'Type a message'; me(c); res(''); });
          box.appendChild(b);
        });
        log.appendChild(box); scroll();
      }
      waiting = { text: true, chips: box, res, validate: opts.validate };
      ta.placeholder = opts.placeholder || 'Type a message';
      if (matchMedia('(hover:hover)').matches) ta.focus({preventScroll:true});
    });
  }

  /* Composer */
  const grow = () => { ta.style.height = 'auto'; ta.style.height = Math.min(ta.scrollHeight, 120) + 'px'; sendBtn.disabled = !ta.value.trim(); };
  ta.addEventListener('input', grow);
  ta.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); form.requestSubmit(); } });
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const text = ta.value.trim(); if (!text) return;
    ta.value = ''; grow(); ta.placeholder = 'Type a message';
    const w = waiting;
    if (w && w.text) {
      if (w.validate && !w.validate(text)) { me(text); await say(w.validate.msg || "Hmm, that doesn't look right. Try again?"); return; }
      if (w.chips) w.chips.remove(); waiting = null; me(text); w.res(text); return;
    }
    if (w && w.chips) w.chips.remove(); waiting = null;
    me(text); flow++; route(text).catch(()=>{});
  });

  /* ---------- Knowledge ---------- */
  const AREAS = {
    identity:{ label:'Logo and identity', issues:['same','dated','drift','consistency','off'] },
    website:{ label:'Website', issues:['convert','dated','usability','same','off'] },
    social:{ label:'Social and marketing', issues:['attention','consistency','same','convert','off'] },
    product:{ label:'Product or app', issues:['usability','dated','same','convert','off'] }
  };
  const ISSUES = {
    same:{ label:'Looks like everyone else', title:'You blend into your category.',
      why:['You are probably using the same colours, stock imagery and safe fonts as your competitors.','People remember a feeling before a logo. Without one ownable element, like a colour, a shape or a voice, there is nothing to hold on to.'],
      win:'List three competitors and circle what you all share. That is the first thing to break.' },
    dated:{ label:'Feels outdated', title:'It is usually the type and spacing, not the logo.',
      why:['Tight layouts and tired typefaces age a brand faster than anything else.','Older brands often carry too many elements that were added over time and never removed.'],
      win:'Refresh the typography and give everything more breathing room before you touch the logo.' },
    drift:{ label:"Doesn't feel like us anymore", title:'Your business grew, your brand did not.',
      why:['The brand still speaks to the audience you had when it was made.','That gap makes people hesitate, even when they love the product.'],
      win:'Write three words you want people to feel. Then ask five customers for the three words they actually feel.' },
    consistency:{ label:'Inconsistent everywhere', title:'There is no simple system behind it.',
      why:['When every channel looks a little different, trust drops quietly.','Most teams need a few clear rules for colour, type and imagery that anyone can follow, not a 90-page guide.'],
      win:'Put your last ten posts or pages side by side. Pick the three that feel most like you and make them the rule.' },
    convert:{ label:'Not converting', title:'Pretty is not the same as clear.',
      why:['If people cannot tell what you do in five seconds, they leave.','Too many messages compete, so the one action you want is not the loudest thing on the page.'],
      win:'Rewrite your headline so a stranger knows what you offer and for whom. Then make one button the hero.' },
    usability:{ label:'Hard to use or read', title:'People are working too hard.',
      why:['Low contrast, small text and crowded screens make every step feel heavy.','When everything is emphasised, nothing is.'],
      win:'Set body text to at least 16px, check your contrast, and remove one element from every screen.' },
    attention:{ label:'Not getting attention', title:'Nothing stops the thumb.',
      why:['Feeds move fast. A post has about half a second to be noticed.','Strong brands repeat a visual signature, so people know it is them before they read a word.'],
      win:'Pick one signature element, like a colour block, a frame or a character, and use it on every post for a month.' },
    off:{ label:"Not sure, it just feels off", title:'That gut feeling is real data.',
      why:['It usually means a mismatch: the brand says one thing while the business has become another.','Small inconsistencies add up until the whole thing feels slightly wrong.'],
      win:'Show your brand to someone who does not know you and ask what kind of company they think it is. The gap is your brief.' }
  };

  /* ---------- Flows ---------- */
  async function start(){
    flow++;
    stage('hello');
    await say("Hi, I'm Mini Toni 👋");
    await say(AI ? "I'm Antonia's design sidekick. Ask me anything about your brand or design, or book a call with the real Toni." : "I'm Antonia's design sidekick. I can help you spot what's holding your brand back, or book a call with the real Toni.");
    return menu();
  }
  async function menu(){
    const v = await chips([{label:'Check my design', value:'diag'},{label:'Book a call with Toni', value:'book', solid:true},{label:'What does Toni do?', value:'about'}]);
    return go(v);
  }
  function go(v){ flow++; return ({diag, book, about}[v] || menu)().catch(()=>{}); }

  async function about(){
    await say("Toni is a senior brand and marketing designer with seven years of building brands people fall in love with.");
    await say("Brand identities, campaigns, websites, 3D and motion. She has worked with teams like Wix and Port, and loves turning a brand into a whole world.");
    const v = await chips([{label:'See her work', value:'work'},{label:'Book a call', value:'book', solid:true},{label:'Check my design', value:'diag'}]);
    if (v === 'work') { close(); const w = document.getElementById('work'); if (w) w.scrollIntoView({behavior: reduce ? 'auto' : 'smooth'}); else location.href = BASE + '../index.html#work'; return; }
    return go(v);
  }

  async function diag(){
    await say("Let's find it. What should we look at?");
    const area = await chips(Object.entries(AREAS).map(([k,a]) => ({label:a.label, value:k})));
    S.area = AREAS[area].label;
    await say("What's bugging you the most?");
    const issue = await chips(AREAS[area].issues.map(k => ({label:ISSUES[k].label, value:k})));
    S.issue = ISSUES[issue].label;
    await say("Got a link Toni can peek at? Totally optional.");
    const link = await ask({ chips:['Skip'], placeholder:'Paste a link' });
    S.link = link;
    const d = ISSUES[issue];
    await say(`<b>${esc(d.title)}</b><ul>${d.why.map(w => `<li>${esc(w)}</li>`).join('')}</ul><span class="win"><b>Quick win.</b> ${esc(d.win)}</span>`,
      d.title + ' ' + d.why.join(' ') + ' Quick win: ' + d.win);
    await say("Toni can walk through this with you properly on a free 20-minute call.");
    const v = await chips([{label:'Book a free call', value:'book', solid:true},{label:'Maybe later', value:'later'}]);
    if (v === 'later') { await say("No problem. I'm right here if you change your mind."); return menu(); }
    return go('book');
  }

  const isEmail = s => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s);
  async function book(){
    await say("Lovely. Toni does a free 20-minute intro call. I'll set it up and pass everything to her.");
    if (!S.name) { await say("What's your name?"); S.name = await ask({ placeholder:'Your name' }); }
    if (!S.email) {
      await say(`Nice to meet you, ${esc(S.name.split(' ')[0])}. What's the best email to reach you?`);
      const v = (t => isEmail(t)); v.msg = "That email doesn't look quite right. Could you check it?";
      S.email = await ask({ placeholder:'you@company.com', validate:v });
    }
    await say("Which brand or company is this for?");
    S.brand = await ask({ chips:['Skip'], placeholder:'Brand or company' });
    await say("When would suit you?");
    S.when = await chips(['This week','Next week','Whenever works']);
    await say("And what time of day? Toni is in Israel (GMT+2).");
    S.time = await chips(['Morning','Afternoon','Evening']);
    await say("Anything Toni should know before the call?");
    S.notes = await ask({ chips:['Skip'], placeholder:'A few words about the project' });
    return confirm();
  }
  async function confirm(){
    await say("Here's what I'll send to Toni:");
    const rows = [['Name',S.name],['Email',S.email],['Brand',S.brand],['When',S.when + ', ' + S.time.toLowerCase()],['Topic',[S.area,S.issue].filter(Boolean).join(': ')],['Link',S.link],['Notes',S.notes]].filter(r => r[1]);
    const card = document.createElement('div'); card.className = 'mt-card';
    card.innerHTML = '<dl>' + rows.map(([k,v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join('') + '</dl>';
    log.appendChild(card); scroll();
    const v = await chips([{label:'Send to Toni', value:'send', solid:true},{label:'Change something', value:'edit'}]);
    if (v === 'edit') { S.name = ''; S.email = ''; return book(); }
    return send();
  }
  async function send(){
    const t = document.createElement('div'); t.className = 'mt-typing'; t.innerHTML = '<i></i><i></i><i></i>'; log.appendChild(t); scroll(); stage('think');
    let ok = false;
    try {
      const W3 = (document.querySelector('meta[name="web3forms-key"]') || {}).content || '';
      const r = await fetch(W3 ? 'https://api.web3forms.com/submit' : ENDPOINT, { method:'POST', signal: AbortSignal.timeout(12000), headers:{'Content-Type':'application/json', Accept:'application/json'},
        body: JSON.stringify({
          ...(W3 ? { access_key: W3, subject: `[Portfolio] Call request from ${S.name}${S.brand ? ' (' + S.brand + ')' : ''}`, from_name: 'Mini Toni', replyto: S.email }
                 : { _subject: `[Portfolio] Call request from ${S.name}${S.brand ? ' (' + S.brand + ')' : ''}`, _replyto: S.email, _template:'table', _captcha:'false' }),
          source:'Mini Toni chat',
          name:S.name, email:S.email, brand:S.brand || '-', preferred_time:`${S.when}, ${S.time}`,
          topic:[S.area,S.issue].filter(Boolean).join(': ') || '-', link:S.link || '-', notes:S.notes || '-',
          page:location.href, transcript:S.transcript.join('\n')
        }) });
      const j = await r.json().catch(() => ({}));
      ok = r.ok && j.success !== 'false' && j.success !== false;
    } catch (e) {}
    t.remove(); stage(null);
    if (ok) {
      stage('hello');
      await say(`Done! Toni has it. She'll email you at <b>${esc(S.email)}</b> with a time that works, usually within a day.`, 'Done! Toni has it.');
      await say("While you wait, her work is just a scroll away.");
      const v = await chips([{label:'See her work', value:'work'},{label:'Start over', value:'menu'}]);
      if (v === 'work') { close(); const w = document.getElementById('work'); if (w) w.scrollIntoView({behavior: reduce ? 'auto' : 'smooth'}); return; }
      return menu();
    }
    const sub = encodeURIComponent(`Call request from ${S.name}${S.brand ? ' (' + S.brand + ')' : ''}`);
    const body = encodeURIComponent(`Hi Toni,\n\nI'd love to book a call.\n\nName: ${S.name}\nBrand: ${S.brand || '-'}\nWhen: ${S.when}, ${S.time}\nTopic: ${[S.area,S.issue].filter(Boolean).join(': ') || '-'}\nLink: ${S.link || '-'}\n\n${S.notes || ''}`);
    await say(`That didn't go through on my side. <a href="mailto:${MAIL}?subject=${sub}&body=${body}"><b>Send it by email instead</b></a>, everything is already filled in.`, 'Send failed, email fallback offered.');
    const v = await chips([{label:'Try again', value:'retry', solid:true},{label:'Back to start', value:'menu'}]);
    return v === 'retry' ? send() : menu();
  }

  /* AI answers in Toni's voice; falls back to the guided replies if it's unavailable */
  function history(){
    return S.transcript.slice(-14).map(l => l.startsWith('Visitor: ') ? {role:'user', content:l.slice(9)} : {role:'assistant', content:l.replace(/^Mini Toni: /,'')});
  }
  async function askAI(){
    if (!AI) return null;
    const my = flow;
    const t = document.createElement('div'); t.className = 'mt-typing'; t.innerHTML = '<i></i><i></i><i></i>'; log.appendChild(t); scroll(); stage('think');
    let out = null;
    try {
      const ctl = new AbortController(); const to = setTimeout(() => ctl.abort(), 15000);
      const r = await fetch(AI, { method:'POST', headers:{'Content-Type':'application/json'}, signal:ctl.signal,
        body: JSON.stringify({ messages: history(), context: [S.area, S.issue, S.brand].filter(Boolean).join(', ') }) });
      clearTimeout(to);
      if (r.ok) { const j = await r.json(); if (j.reply) out = j; }
    } catch (e) {}
    t.remove(); stage(null);
    if (my !== flow) throw 'stale';
    if (!out) return null;
    const m = document.createElement('div'); m.className = 'mt-msg bot'; m.textContent = out.reply;
    log.appendChild(m); scroll(); S.transcript.push('Mini Toni: ' + out.reply);
    return out;
  }

  /* Free text outside a question */
  async function route(text){
    const ai = await askAI();
    if (ai) {
      if (ai.action === 'book') { const v = await chips([{label:'Book a free call', value:'book', solid:true},{label:'Keep chatting', value:'chat'}]); if (v === 'chat') { ta.focus(); return; } return go('book'); }
      return;
    }
    const t = text.toLowerCase();
    if (/(book|call|meet|schedule|zoom|talk|hire|work with|פגישה|שיחה|לקבוע)/.test(t)) return book();
    if (/(price|cost|budget|rate|how much|quote|מחיר|עלות|תקציב)/.test(t)) {
      await say("Every project is different, so Toni shapes a quote after a short call. That way you only pay for what you actually need.");
      const v = await chips([{label:'Book a free call', value:'book', solid:true},{label:'Check my design', value:'diag'}]); return go(v);
    }
    if (/(logo|identity|brand|website|site|landing|social|instagram|app|product|ui|ux|design|עיצוב|מיתוג|לוגו|אתר)/.test(t)) return diag();
    if (/^(hi|hey|hello|yo|היי|שלום|הי)\b/.test(t)) { await say("Hey! 👋 How can I help?"); return menu(); }
    if (/(who|what).*(toni|you|she)|about/.test(t)) return about();
    S.notes = (S.notes ? S.notes + '\n' : '') + text;
    await say("Good question for the real Toni. Want me to pass it on with a call request?");
    const v = await chips([{label:'Yes, book a call', value:'book', solid:true},{label:'Check my design', value:'diag'}]); return go(v);
  }
})();
