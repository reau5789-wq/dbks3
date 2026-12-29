/* ================================================================
   동부광성생명샘교회 앱 — 화면 코드
   홈 · 교회 소식 · 오픈 라운지 · 온(ON) 라운지 · 더보기 / 관리자
   회원 가입 없이 링크만으로 들어옵니다. 주소 끝에 #lounge-1, #on 을 붙이면 그 화면이 바로 열립니다.
   ================================================================ */
{
  const C = window.APP_CONFIG, S = window.createStore(), $app = document.getElementById('app');
  const DEMO = S.mode === 'demo';
  /* 휴대폰 바탕화면에 앱 놓기: 휴대폰이 허락하면 버튼 한 번으로 설치 창을 띄우고, 아니면 짧은 설치 안내로 갑니다 */
  const STANDALONE = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  let installEvt = null;
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; });
  addEventListener('appinstalled', () => { installEvt = null; toast('바탕화면에 앱을 놓았습니다. 바탕화면의 교회 아이콘을 눌러 여세요.'); });
  const mem = {};
  const ls = {
    get(k, d) { try { const v = JSON.parse(localStorage.getItem('dbks_' + k)); return v == null ? (k in mem ? mem[k] : d) : v; } catch (e) { return k in mem ? mem[k] : d; } },
    set(k, v) { mem[k] = v; try { localStorage.setItem('dbks_' + k, JSON.stringify(v)); } catch (e) {} },
    del(k) { delete mem[k]; try { localStorage.removeItem('dbks_' + k); } catch (e) {} }
  };
  let conf = {locked: false, lounges: {}}, run = 0, lastHash = null;

  /* ---------- 도구 ---------- */
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const DOW = '일월화수목금토';
  const day = s => { const d = new Date(s); return `${d.getMonth() + 1}월 ${d.getDate()}일 (${DOW[d.getDay()]})`; };
  const ago = s => { const m = (Date.now() - new Date(s)) / 6e4; return m < 1 ? '방금' : m < 60 ? Math.floor(m) + '분 전' : m < 1440 ? Math.floor(m / 60) + '시간 전' : m < 10080 ? Math.floor(m / 1440) + '일 전' : day(s); };
  const fresh = s => s && Date.now() - new Date(s) < 2 * 864e5;
  const I = {
    home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>', news: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 7h8M8 11h8M8 15h5"/>',
    door: '<path d="M5 21V10a7 7 0 0 1 14 0v11M3 21h18"/><circle cx="15" cy="14" r=".8"/>', cup: '<path d="M4 9h13v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM17 11h1.5a2.5 2.5 0 0 1 0 5H17M8 3v3M12.5 3v3"/>',
    more: '<path d="M4 7h16M4 12h16M4 17h16"/>', back: '<path d="M15 5l-7 7 7 7"/>', chev: '<path d="M9 5l7 7-7 7"/>', pen: '<path d="M4 20h4L19 9l-4-4L4 16z"/>', share: '<circle cx="6" cy="12" r="2.6"/><circle cx="18" cy="6" r="2.6"/><circle cx="18" cy="18" r="2.6"/><path d="m8.3 10.8 7.4-3.6M8.3 13.2l7.4 3.6"/>',
    text: '<path d="M3 19 8 6l5 13M4.8 15h6.4M15 19l3-8 3 8M16 16.5h4"/>', hand: '<path d="M12 21V9.5C12 7 10.5 4 9.5 3 8.600 4.500 8.500 8 8 10l-3 5v6zM12 21V9.500C12 7 13.500 4 14.500 3c.9 1.500 1 5 1.500 7l3 5v6z"/>',
    cam: '<path d="M4 8h3l2-3h6l2 3h3v12H4z"/><circle cx="12" cy="13.500" r="3.500"/>', clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', map: '<path d="M12 21s-7-6.200-7-11.500a7 7 0 0 1 14 0C19 14.800 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.500"/>',
    play: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m10 9 5 3-5 3z"/>', chat: '<path d="M21 12a8 8 0 0 1-11.600 7.100L4 20.500l1.400-4.800A8 8 0 1 1 21 12z"/>', lock: '<rect x="5" y="10.500" width="14" height="10" rx="2"/><path d="M8 10.500V8a4 4 0 0 1 8 0v2.500"/>', book: '<path d="M12 6c-2-1.500-5-2-8-2v14c3 0 6 .5 8 2 2-1.500 5-2 8-2V4c-3 0-6 .5-8 2zM12 6v14"/>', phone: '<rect x="7" y="2.500" width="10" height="19" rx="2"/><path d="M11 18.500h2"/>'
  };
  const ic = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;
  const ROOMS = C.lounges.map(l => l.id), OPEN = ROOMS[0], LEGACY = C.legacyRooms || [];
  const isRoom = r => r === 'on' || ROOMS.includes(r) || LEGACY.includes(r);
  const room = id => id === 'on' ? {id, name: '온(ON) 라운지'} : {...C.lounges[0], ...((conf.lounges || {})[OPEN] || {})};
  const tone = id => id === 'on' ? 'ton' : 't1';
  const kind = id => ({word: '주중 묵상', notice: '교회 광고'})[id] || '';
  const tagOf = p => kind(p.kind) ? `<span class="tag ${p.host ? 'host' : ''}">${kind(p.kind)}</span>` : '';
  const canEdit = x => S.isAdmin() || (S.uid() && x.uid === S.uid());
  const go = h => { if (location.hash === '#' + h) render(); else location.hash = h; };
  const roomHash = id => id === 'on' ? 'on' : 'open';
  const tabOf = r => r === 'on' ? 'on' : 'open';

  /* 라운지 문지기 — 나중에 로그인을 넣을 자리입니다.
     라운지의 access 가 'member' 이고 아직 로그인하지 않았으면 들어가기 전에 안내 화면을 보여 줍니다. */
  const gate = id => { const r = room(id); return id === 'on' || (r.access || 'open') === 'open' || S.isAdmin(); };

  let toastT;
  const toast = t => { document.querySelector('.toast')?.remove(); const e = document.createElement('div'); e.className = 'toast'; e.setAttribute('role', 'status'); e.textContent = t; document.body.append(e); clearTimeout(toastT); toastT = setTimeout(() => e.remove(), 3200); };
  const ask = (msg, yes) => new Promise(res => {
    const d = document.createElement('dialog');
    d.innerHTML = `<p class="body">${esc(msg)}</p><div class="foot"><button class="btn line" value="n">취소</button><button class="btn" value="y">${esc(yes)}</button></div>`;
    document.body.append(d); d.showModal();
    d.onclick = e => { if (e.target.value) d.close(e.target.value); };
    d.onclose = () => { d.remove(); res(d.returnValue === 'y'); };
  });
  const share = async (title, text, hash) => {
    const url = (DEMO ? C.appUrl : location.href.split('#')[0]) + (hash ? '#' + hash : '');
    if (navigator.share && !DEMO) { try { await navigator.share({title, text, url}); return; } catch (e) { if (e.name === 'AbortError') return; } }
    try { await navigator.clipboard.writeText([title, text, url].filter(Boolean).join('\n')); toast('복사했습니다. 카카오톡에 붙여 넣으세요.'); } catch (e) { toast('복사하지 못했습니다. 다시 눌러 주세요.'); }
  };
  /* 사진은 휴대폰에서 작게 줄여 저장합니다 */
  const shrink = file => new Promise((res, rej) => {
    const u = URL.createObjectURL(file), im = new Image();
    im.onload = () => {
      const k = Math.min(1, C.photo.size / Math.max(im.width, im.height)), c = document.createElement('canvas');
      c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u);
      let q = C.photo.quality, s = c.toDataURL('image/jpeg', q); while (s.length > 680000 && q > .25) s = c.toDataURL('image/jpeg', q -= .12);
      s.length > 680000 ? rej(new Error('big')) : res(s);
    };
    im.onerror = () => { URL.revokeObjectURL(u); rej(new Error('bad')); }; im.src = u;
  });

  /* ---------- 틀 ---------- */
  const TABS = [['home', 'home', '홈'], ['news', 'news', '교회소식'], ['open', 'door', '오픈라운지'], ['on', 'cup', '온라운지'], ['more', 'more', '더보기']];
  const page = (o) => {
    $app.innerHTML = (o.hero || `<header class="top ${o.tone || ''}"><div>${o.back ? `<button data-act="back" data-to="${o.back}" aria-label="뒤로">${ic('back')}</button>` : ''}<h1>${esc(o.title)}</h1>${o.share ? `<button data-act="share-page" aria-label="이 화면 공유">${ic('share')}</button>` : ''}<button data-act="size" aria-label="글자 크기 바꾸기">${ic('text')}</button></div></header>`)
      + (DEMO ? '<div class="demo">체험판 · 예시 글입니다. 쓰신 글은 이 기기에만 남습니다.</div>' : '')
      + `<main class="${o.narrow === false ? '' : 'narrow'} ${o.tone || ''}">${o.html}</main>${o.fab || ''}`
      + `<nav class="tabs" aria-label="주 메뉴"><div>${TABS.map(([h, i, n]) => `<a href="#${h}" class="${h === 'on' ? 'ont' : ''}" ${o.tab === h ? 'aria-current="page"' : ''}>${ic(i)}${n}</a>`).join('')}</div></nav>`;
    document.title = o.title ? `${o.title} · ${C.appName}` : C.appName;
    page.share = o.share;
  };
  const empty = t => `<p class="empty">${t}</p>`;
  const lockNote = () => conf.locked ? '<p class="note">지금은 글쓰기를 잠시 쉬고 있습니다. 읽기는 그대로 하실 수 있습니다.</p>' : '';
  const canWrite = () => !conf.locked || S.isAdmin();
  /* 홈 화면에서는 소식 날짜를 보이지 않습니다(showDay = false). 교회 소식 목록과 본문에는 날짜가 나옵니다. */
  /* 조회수: 관리자에게만 보입니다 (숫자는 그린 뒤 채웁니다) */
  const vb = key => S.isAdmin() ? `<span class="vw" data-v="${key}" title="조회수(관리자만 보임)"></span>` : '';
  const newsItem = (n, showDay) => {
    const meta = `${n.pinned ? '<span class="tag pin">꼭 보세요</span>' : ''}${showDay ? day(n.createdAt) : ''}${fresh(n.createdAt) ? '<span class="tag new">새 글</span>' : ''}${vb('news_' + n.id)}`;
    return `<a class="item" href="#news-${n.id}">${meta ? `<span class="meta">${meta}</span>` : ''}<b>${esc(n.title)}</b><span class="clamp">${esc(n.body)}</span></a>`;
  };
  const postItem = (r, p) => `<article class="card"><a href="#post-${r}-${p.id}" style="color:inherit;text-decoration:none;display:block"><span class="meta">${tagOf(p)}<strong>${esc(p.name)}</strong>${ago(p.createdAt)}${vb(r + '_' + p.id)}</span><span class="clamp body" style="display:-webkit-box;-webkit-line-clamp:5;-webkit-box-orient:vertical;overflow:hidden">${esc(p.body)}</span></a><div class="foot pfoot">${reacts(r, p)}<a class="btn line small" href="#post-${r}-${p.id}">${ic('chat')}댓글 ${p.commentCount || 0}</a>${p.photoCount ? `<a class="btn line small" href="#post-${r}-${p.id}">${ic('cam')}사진 ${p.photoCount}장</a>` : ''}</div></article>`;
  /* 마음 표현 버튼: 👍 좋아요 · 🙏 아멘 · ❤️ 사랑해요 — 한 사람이 버튼마다 한 번씩 누르고, 다시 누르면 취소됩니다 */
  const reacts = (r, p) => C.reactions.map(([f, e, n]) => { const a = p[f] || {}, on = !!(S.uid() && a[S.uid()]); return `<button class="btn line small react" data-act="react" data-f="${f}" data-r="${r}" data-id="${p.id}" aria-pressed="${on}" aria-label="${n}"><i aria-hidden="true">${e}</i><span>${Object.keys(a).length}</span></button>`; }).join('');
  const doors = last => `<div class="doors">${C.lounges.map(({id}) => { const r = room(id), l = last && last[id]; return `<a class="door t${id} ${ls.get('my') === id ? 'my' : ''}" href="#lounge-${id}">${l && fresh(l.createdAt) ? '<em>새 글</em>' : ''}<i>${id}</i><hr><b>${esc(r.name)}</b><span>${ls.get('my') === id ? '내 라운지' : r.host ? '섬김이 ' + esc(r.host) : l ? ago(l.createdAt) + ' 나눔' : '들어가기'}</span></a>`; }).join('')}</div>`;
  const guideCard = (g, full) => `<span class="ref">${esc(g.passage)}</span><h3>${esc(g.title)}</h3><p class="${full ? 'body' : ''}">${esc(g.body)}</p>${full ? qList('내용 이해 질문', g.questions) + qList('삶의 나눔 질문', g.lifeQuestions) : ''}`;
  /* 홈의 소그룹 나눔: 제목만 보이고 누르면 펼쳐집니다 */
  const guideFold = g => `<details class="guide fold"><summary><span class="ref">${esc(g.passage)}</span><h3>${esc(g.title)}</h3><span class="more">눌러서 펼치기</span></summary>${guideCard(g, true).replace(/^<span class="ref">.*?<\/span><h3>.*?<\/h3>/, '')}<a class="go" href="#write-${OPEN}">오픈 라운지에 나눔 남기기</a></details>`;
  const openList = async n => { const all = await Promise.all([OPEN, ...LEGACY].map(r => S.list(r, n).then(a => a.map(p => ({...p, room: r}))).catch(() => []))); return all.flat().sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || '')).slice(0, n || 200); };
  const links2 = () => `<div class="two"><a class="btn line" href="${C.church.homepageNow}" target="_blank" rel="noopener">${ic('map')}교회 홈페이지</a>${C.church.instagram ? `<a class="btn line insta" href="${esc(C.church.instagram)}" target="_blank" rel="noopener"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.3" cy="6.7" r=".6"/></svg>인스타그램</a>` : ''}</div>`;
  const qList = (t, a) => a && a.length ? `<h4>${t}</h4><ol>${a.map(q => `<li>${esc(q)}</li>`).join('')}</ol>` : '';
  /* 예배 영상 상자: 채널 ID(UC…)의 앞 두 글자를 UULV로 바꾸면 그 채널의 '실시간 예배' 목록이 됩니다.
     (UU로 바꾸면 쇼츠까지 섞인 전체 목록) claude.ai 체험판은 유튜브 재생을 막으므로 같은 크기의 상자를 누르면 유튜브가 열립니다. */
  const LIVE = C.church.youtubeChannelId.replace(/^UC/, 'UULV');
  const EMBED = !DEMO || /(^|\.)github\.io$|^localhost$/.test(location.hostname);
  const video = () => EMBED
    ? `<iframe class="video" src="https://www.youtube-nocookie.com/embed/videoseries?list=${LIVE}&rel=0&playsinline=1" title="최근 예배 영상" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`
    : `<a class="video cover" href="https://www.youtube.com/playlist?list=${LIVE}" target="_blank" rel="noopener"><svg viewBox="0 0 68 48" aria-hidden="true"><rect width="68" height="48" rx="13" fill="#e02020"/><path d="M27 14v20l18-10z" fill="#fff"/></svg><b>최근 예배 영상</b><span>체험판에서는 누르면 유튜브가 열립니다</span></a>`;

  /* ---------- 화면 ---------- */
  const V = {};
  V.home = async () => {
    const [news, guides, last] = await Promise.all([S.list('news', 20), S.list('guides', 1), gate(OPEN) ? openList(1) : []]);
    const g = guides[0], l = last[0], r = room(OPEN);
    return {tab: 'home', title: '',
      hero: `<header class="hero"><button class="size" data-act="size" aria-label="글자 크기 바꾸기">${ic('text')}</button><div><img src="img/logo.png" alt="동부광성생명샘교회" width="1100" height="162"><p>살아있는 교회<br>살아나는 교회<br>살려내는 교회</p></div></header>`,
      html: `<div class="home"><section class="welcome"><b>새로 등록하신 여러분을 진심으로 환영합니다.</b><p>교회에 등록한 직후 기존 소그룹에 바로 들어가기엔 조금 어색하고 부담스러우셨죠? 온(ON) 라운지는 편안한 대기실이자 휴식 공간입니다. 깊은 사생활 공유나 정기 모임의 부담 없이, 각자의 속도대로 교회에 천천히 스며들 수 있도록 돕습니다.</p><a href="#on">온(ON) 라운지 들어가기 ${ic('chev')}</a></section>
        <section><a class="openbar jbar" href="#journey"><span class="dr" aria-hidden="true">${ic('book')}</span><span><b>${esc(J.title)}</b><small>교회에 처음 오신 분들을 위한 안내서</small></span>${ic('chev')}</a></section>
        <section><div class="sec"><h2>교회 소식</h2><a href="#news">모두 보기</a></div><div class="stack">${news.slice(0, 3).map(n => newsItem(n, false)).join('') || empty('아직 올라온 소식이 없습니다.')}</div></section>
        <section><div class="sec"><h2>이번 주 소그룹 나눔</h2><a href="#guides">지난 나눔</a></div>${g ? guideFold(g) : empty('이번 주 나눔을 준비하고 있습니다.')}</section>
        <section><a class="openbar" href="#open"><span class="dr" aria-hidden="true">${ic('door')}</span><span><b>${esc(r.name)}</b><small>${l ? `${ago(l.createdAt)} ${esc(l.name)}님이 글을 남겼습니다` : '누구나 자유롭게 글을 남기는 곳'}</small></span>${l && fresh(l.createdAt) ? '<em>새 글</em>' : ''}${ic('chev')}</a></section>
        <section><div class="sec"><h2>예배 영상</h2><a href="#video">크게 보기</a></div>${video()}${links2()}</section>
        <section><div class="sec"><h2>예배 시간</h2><a href="#worship">전체 안내</a></div><div class="card">${table(C.worship[0].rows)}</div></section></div>${foot()}`};
  };
  const table = rows => `<table>${rows.map(r => `<tr><th>${r[0]}</th><td>${r[1]}<br>${r[2]}</td></tr>`).join('')}</table>`;
  const foot = () => `<p class="fine">${C.appName}<br>${C.church.address}<br>${C.copyright}</p>`;

  V.news = async () => {
    const a = await S.list('news');
    return {tab: 'news', title: '교회 소식', share: ['교회 소식', '', 'news'], html: `${S.isAdmin() ? `<a class="btn full" href="#news-new">${ic('pen')}소식 올리기</a><br><br>` : ''}<div class="stack">${a.map(n => newsItem(n, true)).join('') || empty('아직 올라온 소식이 없습니다.')}</div>`};
  };
  const pics = a => a.length ? `<div class="pics">${a.map((s, i) => `<img src="${esc(s)}" alt="첨부 사진 ${i + 1}">`).join('')}</div>` : '';
  const gone = (tab, back) => ({tab, title: '글을 찾을 수 없습니다', back, html: empty('지워졌거나 주소가 바뀐 글입니다.')});
  V.newsView = async id => {
    const n = await S.get('news', id); if (!n) return gone('news', 'news');
    return {tab: 'news', title: '교회 소식', back: 'news', share: [n.title, n.body.slice(0, 120), 'news-' + id], html: `<article class="card"><p class="meta">${day(n.createdAt)}${vb('news_' + id)}</p><h2>${esc(n.title)}</h2><br><p class="body">${esc(n.body)}</p>${pics(await S.photos('news', n))}<div class="foot"><button class="btn" data-act="share-page">${ic('share')}카카오톡으로 보내기</button>${S.isAdmin() ? `<a class="btn line" href="#newsedit-${id}">수정</a><button class="btn bad" data-act="del" data-path="news" data-id="${id}" data-to="news">삭제</button>` : ''}</div></article>`};
  };

  V.guides = async () => {
    const a = await S.list('guides');
    return {tab: 'home', title: '소그룹 나눔', back: 'home', html: `${S.isAdmin() ? `<a class="btn full" href="#guide-new">${ic('pen')}이번 주 나눔 올리기</a><br><br>` : ''}<div class="stack">${a.map(g => `<a class="item" href="#guide-${g.id}"><span class="meta">${day(g.createdAt)}<span class="tag">${esc(g.passage)}</span>${vb('guides_' + g.id)}</span><b>${esc(g.title)}</b></a>`).join('') || empty('아직 올라온 나눔이 없습니다.')}</div>`};
  };
  V.guideView = async id => {
    const g = await S.get('guides', id); if (!g) return gone('home', 'guides');
    return {tab: 'home', title: '소그룹 나눔', back: 'guides', share: ['소그룹 나눔 · ' + g.title, g.passage, 'guide-' + id], html: `${S.isAdmin() ? `<p class="meta">${vb('guides_' + id)}</p>` : ''}<article class="guide">${guideCard(g, true)}</article><br><a class="btn full" href="#write-${OPEN}">${ic('pen')}오픈 라운지에 나눔 남기기</a><div class="foot"><button class="btn line" data-act="share-page">${ic('share')}카카오톡으로 보내기</button>${S.isAdmin() ? `<a class="btn line" href="#guideedit-${id}">수정</a><button class="btn bad" data-act="del" data-path="guides" data-id="${id}" data-to="guides">삭제</button>` : ''}</div>`};
  };

  V.open = async () => {
    const r = room(OPEN);
    if (!gate(OPEN)) return {tab: 'open', title: r.name, html: `<div class="empty"><b>${esc(r.name)}는 성도님들의 공간입니다</b><br>로그인 후 들어오실 수 있습니다.</div>`};
    const a = await openList(200);
    return {tab: 'open', title: r.name, tone: 't1', share: [`동부광성생명샘교회 ${r.name}`, '아래 주소를 누르면 바로 들어옵니다.', 'open'],
      fab: canWrite() ? `<button class="btn write t1" data-act="go" data-to="write-${OPEN}">${ic('pen')}글쓰기</button>` : '',
      html: `${r.intro ? `<div class="card"><p class="body">${esc(r.intro)}</p>${r.host ? `<p class="meta">섬김이 <strong>${esc(r.host)}</strong></p>` : ''}</div><br>` : ''}${lockNote()}<div class="stack">${a.map(p => postItem(p.room, p)).join('') || empty('아직 글이 없습니다.<br>첫 글을 남겨 주세요.')}</div>`};
  };
  V.lounges = V.open; V.lounge = () => V.open();

  const ASKS = ['주말에 먹은 맛있는 음식은', '요즘 자주 듣는 찬양은', '설교 중 기억에 남는 한 문장은'];
  V.on = async () => {
    const a = await S.list('on');
    const host = a.filter(p => p.host);
    return {tab: 'on', title: '온(ON) 라운지', tone: 'ton', share: ['동부광성생명샘교회 온(ON) 라운지', '새가족을 위한 따뜻한 쉼터입니다. 읽기만 하셔도 괜찮습니다.', 'on'],
      html: `<section class="onband head"><span class="sun"></span><b>온라인의 따뜻함이<br>머무는 라운지입니다.</b><p>의무감 없이 느슨하게 연결되는 우리 교회 첫걸음입니다.<br>편하게 머물다 가세요.</p><a class="go" href="#apply">카카오톡 온라운지 신청하기</a></section>
        ${S.isAdmin() ? `<a class="btn full" href="#write-on-host">${ic('pen')}주중 묵상 올리기</a><br><br>` : ''}<div class="stack">${host.slice(0, 5).map(p => postItem('on', p)).join('') || empty('곧 첫 소식을 전해 드리겠습니다.')}</div>
        <br><section class="rules"><h2>온(ON) 라운지의 3가지 약속</h2><ol><li><strong>약속 1</strong><b>대답하지 않아도 괜찮습니다</b>일주일에 2~3회 주중 묵상을 올려 드립니다. 읽기만 하셔도 충분합니다. 숙제도, 출석 체크도 없습니다.</li><li><strong>약속 2</strong><b>무거운 나눔 대신, 가벼운 일상을 나눕니다</b>깊은 신앙 고백이나 사생활 질문은 하지 않습니다. 10초면 충분한 마음 표현과 짧은 댓글로 안부를 나눕니다.</li><li><strong>약속 3</strong><b>기간 제한 없이, 내 속도에 맞춰 이동합니다</b>소그룹(사랑방)에 함께하고 싶은 마음이 드실 때 호스트에게 말씀해 주세요. 잘 맞는 모임으로 연결해 드립니다.</li></ol></section>
        <br><p class="fine">“주일 로비에서 스치듯 반갑게 눈인사 나눌 날을 기대하며, 편하게 머물다 가세요!”</p>`};
  };

  V.post = async (r, id) => {
    if (!isRoom(r)) return gone('open', 'open');
    if (!gate(r === 'on' ? 'on' : OPEN)) return V.open();
    const p = await S.get(r, id), b = roomHash(r); if (!p) return gone(tabOf(r), b);
    const [ph, cs] = await Promise.all([S.photos(r, p), S.comments(r, id)]);
    return {tab: tabOf(r), title: room(r).name, back: b, tone: tone(r), html: `<article class="card"><p class="meta">${tagOf(p)}<strong>${esc(p.name)}</strong>${ago(p.createdAt)}${p.updatedAt ? ' · 고침' : ''}${vb(r + '_' + id)}</p><p class="body">${esc(p.body)}</p>${pics(ph)}<div class="foot">${reacts(r, p)}${canEdit(p) ? `${p.uid === S.uid() ? `<a class="btn line small" href="#edit-${r}-${id}">수정</a>` : ''}<button class="btn bad small" data-act="del" data-path="${r}" data-id="${id}" data-to="${b}">삭제</button>` : ''}</div></article>
      <br><div class="sec"><h2>댓글 ${cs.length}</h2></div>${cs.length ? `<div class="card">${cs.map(c => `<div class="cmt"><p class="meta"><strong>${esc(c.name)}</strong>${ago(c.createdAt)}${canEdit(c) ? `<button class="btn line small" data-act="delc" data-r="${r}" data-id="${id}" data-c="${c.id}">삭제</button>` : ''}</p><p style="white-space:pre-wrap">${esc(c.body)}</p></div>`).join('')}</div><br>` : ''}
      ${canWrite() ? `<form class="card" data-form="comment" data-r="${r}" data-id="${id}" data-draft><label>이름<input id="c-name" name="name" maxlength="20" required value="${esc(ls.get('name', ''))}" placeholder="예) 김집사"></label><label>댓글<textarea id="c-body" class="s" name="body" maxlength="1000" required placeholder="짧은 한마디도 힘이 됩니다."></textarea></label><button class="btn full">댓글 남기기</button></form>` : lockNote()}`};
  };

  const photoField = () => `<div><span class="lab">사진 <small>(${C.photo.max}장까지)</small></span><br><div class="thumbs" id="thumbs"></div><label class="btn line" style="margin-top:12px;display:inline-flex">${ic('cam')}사진 고르기<input type="file" id="f-file" accept="image/*" multiple hidden></label></div>`;
  let shots = [];
  const drawShots = () => { const t = document.getElementById('thumbs'); if (t) t.innerHTML = shots.map((s, i) => `<div><img src="${esc(s)}" alt="고른 사진 ${i + 1}"><button type="button" data-act="unshot" data-i="${i}" aria-label="사진 ${i + 1} 빼기">×</button></div>`).join(''); };

  V.write = async (r, opt, item) => {
    const on = r === 'on'; if (!isRoom(r)) return gone('open', 'open');
    if (!gate(on ? 'on' : OPEN)) return V.open();
    if (!canWrite()) return {tab: tabOf(r), title: '글쓰기', back: roomHash(r), html: lockNote()};
    const host = item ? !!item.host : on && opt === 'host'; if (host && !S.isAdmin()) return V.admin();
    shots = item ? await S.photos(r, item) : [];
    const kinds = host ? [{id: 'word', name: '주중 묵상'}] : [], cur = item ? item.kind : kinds[0] && kinds[0].id, qi = +opt;
    return {tab: tabOf(r), title: item ? '글 고치기' : room(r).name + ' 글쓰기', back: item ? `post-${r}-${item.id}` : roomHash(r), tone: tone(r),
      html: `<form data-form="post" data-r="${r}" data-id="${item ? item.id : ''}" data-host="${host ? 1 : ''}" data-draft>${kinds.length === 1 ? `<input type="hidden" id="f-kind" name="kind" value="${cur}">` : kinds.length ? `<div role="group" aria-label="분류"><span class="lab">어떤 글인가요?</span><div class="seg" style="margin:8px 0 0">${kinds.map(k => `<button type="button" data-act="kind" data-v="${k.id}" data-h="${k.hint || ''}" aria-pressed="${k.id === cur}">${k.name}</button>`).join('')}</div><input type="hidden" id="f-kind" name="kind" value="${cur}"></div>` : ''}
        <label>이름<input id="f-name" name="name" maxlength="20" required value="${esc(item ? item.name : host ? '' : ls.get('name', ''))}" placeholder="예) 김집사 · 별명도 괜찮습니다"></label>
        <label>내용<textarea id="f-body" name="body" maxlength="5000" required placeholder="${kinds[0] && kinds[0].hint || '짧은 한 줄도 좋습니다.'}">${esc(item ? item.body : on && qi ? ASKS[qi - 1] + ' ' : '')}</textarea></label>${photoField()}
        <p class="note">링크가 있는 분은 누구나 볼 수 있는 글입니다. 전화번호, 병명, 다른 분의 사정처럼 조심스러운 내용은 적지 말아 주세요.</p><button class="btn full">${item ? '고친 내용 저장' : '올리기'}</button></form>`, after: drawShots};
  };
  V.edit = async (r, id) => { if (!isRoom(r)) return gone('open', 'open'); const p = await S.get(r, id); return p && canEdit(p) ? V.write(r, '', p) : gone('open', roomHash(r)); };

  V.apply = async () => ({tab: 'on', title: '온(ON) 라운지 신청', back: 'on', tone: 'ton', html: `<p class="body">카카오톡 채팅방으로 운영되는 편안한 쉼터입니다. 적어 주신 연락처로 초대 링크를 보내 드립니다.</p><br>${DEMO ? '<p class="note">체험판에서는 신청서가 교회로 가지 않습니다. 실제 연락처는 적지 말아 주세요.</p><br>' : ''}<form data-form="apply"><label>이름<input id="a-name" name="name" maxlength="30" required autocomplete="name"></label><label>직분 <small>(없으면 비워 두세요)</small><input id="a-role" name="role" maxlength="30" placeholder="예) 성도, 집사"></label><label>연락처<input id="a-phone" name="phone" type="tel" inputmode="tel" maxlength="30" required placeholder="010-0000-0000"></label><label>기도제목 <small>(안 적으셔도 됩니다)</small><textarea id="a-prayer" class="s" name="prayer" maxlength="1000"></textarea></label><label class="check"><input type="checkbox" id="a-ok" required><span>초대 링크를 보내기 위해 이름·직분·연락처·기도제목을 교회가 받아 보는 것에 동의합니다. 관리자만 볼 수 있고, 안내가 끝나면 지웁니다. <a href="privacy.html" target="_blank">자세히 보기</a></span></label><button class="btn full">신청하기</button></form>`});

  /* ---------- 새가족 안내서 「믿음의 여정」 (글은 js/journey.js) ----------
     #journey = 표지와 차례, #journey-3 = 3장, #journey-3-2 = 3장의 두 번째 제목으로 바로 가기 */
  const J = window.JOURNEY;
  const jHeads = c => c.text.split('\n').filter(l => l.startsWith('# ')).map(l => l.slice(2));
  const jBody = text => {
    let out = '', n = 0, box = '', buf = [];
    const end = () => { if (box === '>') out += `<blockquote>${buf.map(x => `<p>${esc(x)}</p>`).join('')}</blockquote>`; if (box === '|') out += table(buf.map(x => x.split('|').map(y => esc(y.trim())))); box = ''; buf = []; };
    text.trim().split('\n').forEach(l => {
      const [, m, t] = l.match(/^(#{1,3}|>|\|)?\s*(.*)$/);
      if (m !== box) end();
      if (m === '>' || m === '|') { box = m; buf.push(t); }
      else if (m === '#') out += `${n ? '</section>' : ''}<section class="card jr" id="j${++n}"><h2>${esc(t)}</h2>`;
      else out += m ? `<h${m.length + 1}>${esc(t)}</h${m.length + 1}>` : `<p>${esc(t)}</p>`;
    });
    end(); return out + '</section>';
  };
  V.journey = async (c, s) => {
    const i = +c - 1, ch = J.chapters[i];
    if (!ch) return {tab: 'home', title: J.title, back: 'home', share: [`동부광성생명샘교회 새가족 안내서 「${J.title}」`, J.sub, 'journey'],
      html: `<section class="jcover"><p>${esc(J.top)}</p><h2>${esc(J.title)}</h2><img src="img/journey.jpg" alt="동부광성생명샘교회 전경 그림" width="1000" height="667"><p>${esc(J.sub)}</p><small>${esc(J.motto)}</small></section>
        <a class="btn full" href="#journey-1">${ic('book')}처음부터 읽기</a><br><br><div class="sec"><h2>차례</h2></div>
        <div class="stack">${J.chapters.map((x, k) => `<section class="card jtoc"><a class="jch" href="#journey-${k + 1}"><small>${k + 1}장</small><b>${esc(x.title)}</b></a><ul>${jHeads(x).map((h, m) => `<li><a href="#journey-${k + 1}-${m + 1}">${esc(h)}</a></li>`).join('')}</ul></section>`).join('')}</div>
        <br><button class="btn line full" data-act="share-page">${ic('share')}카카오톡으로 보내기</button>`};
    const prev = J.chapters[i - 1], next = J.chapters[i + 1];
    return {tab: 'home', title: `${J.title} ${i + 1}장`, back: 'journey', share: [`「${J.title}」 ${i + 1}장 · ${ch.title}`, ch.sub, 'journey-' + (i + 1)],
      html: `<p class="jnow">${i + 1}장 <b>${esc(ch.title)}</b></p><div class="stack">${jBody(ch.text)}</div><br>
        ${next ? `<a class="btn full jnext" href="#journey-${i + 2}"><span><small>다음 ${i + 2}장</small>${esc(next.title)}</span>${ic('chev')}</a>` : `<a class="btn full" href="#on" style="--tone:var(--on)">${ic('cup')}온(ON) 라운지 들어가기</a>`}
        <div class="two">${prev ? `<a class="btn line" href="#journey-${i}">이전 ${i}장</a>` : ''}<a class="btn line" href="#journey">차례 보기</a></div>`,
      after: s ? () => requestAnimationFrame(() => document.getElementById('j' + s)?.scrollIntoView()) : null};
  };

  V.video = async () => ({tab: 'more', title: '예배 영상', back: 'more', share: ['동부광성생명샘교회 예배 영상', '', 'video'], html: `${video()}<br><p class="body">가장 최근 예배부터 나옵니다. 영상이 끝나면 그 전 예배로 이어집니다.</p><div class="foot"><a class="btn line" href="https://www.youtube.com/playlist?list=${LIVE}" target="_blank" rel="noopener">지난 예배 골라 보기</a><a class="btn line" href="${C.church.youtube}" target="_blank" rel="noopener">유튜브 채널</a></div>`});
  V.worship = async () => ({tab: 'more', title: '예배 안내 · 오시는 길', back: 'more', html: `${C.worship.map(g => `<div class="sec"><h2>${g.group}</h2></div><div class="card">${table(g.rows)}</div><br>`).join('')}<div class="sec"><h2>오시는 길</h2></div><div class="card"><p class="body"><strong>${C.church.address}</strong>\n${C.church.near}\n주차는 교회 주차장과 마석고등학교 주차장을 이용하실 수 있습니다.</p><div class="foot"><a class="btn" target="_blank" rel="noopener" href="https://map.kakao.com/link/search/${encodeURIComponent(C.appName)}">카카오맵</a><a class="btn line" target="_blank" rel="noopener" href="https://map.naver.com/v5/search/${encodeURIComponent(C.appName)}">네이버지도</a></div></div>`});
  const link = (h, i, t, s, ext) => `<a href="${ext ? h : '#' + h}" ${ext ? 'target="_blank" rel="noopener"' : ''}>${ic(i)}<span>${t}${s ? `<small>${s}</small>` : ''}</span>${ic('chev')}</a>`;
  V.more = async () => ({tab: 'more', title: '더보기', html: `<div class="links">${link('journey', 'book', '믿음의 여정', '교회에 처음 오신 분들을 위한 안내서')}${link('worship', 'clock', '예배 안내 · 오시는 길')}<button data-act="kakao">${ic('chat')}<span>카카오채널로 문의하기<small>카카오톡 앱으로 바로 열립니다</small></span>${ic('chev')}</button>${STANDALONE ? '' : `<button data-act="install">${ic('phone')}<span>앱 설치</span>${ic('chev')}</button>`}<button data-act="size">${ic('text')}<span>글자 크기 바꾸기<small>지금: ${SIZES[ls.get('fs', 0)][1]}</small></span></button><button data-act="share-app">${ic('share')}<span>앱 공유</span></button>${link('admin', 'lock', S.isAdmin() ? (S.isTop() ? '최고관리자 화면' : '운영자 관리화면') : '관리자 로그인')}${link('privacy.html', 'news', '개인정보 안내', '', 1)}</div>${foot()}`});

  /* ---------- 관리자 ---------- */
  /* 권한 두 단계: 최고관리자(앱을 만든 분) = 모든 권한 / 운영자 = 소식·나눔·온라운지 글 올리기, 신청서 처리, 글 관리 */
  const need = f => async (...a) => S.isAdmin() ? f(...a) : V.admin();
  const needTop = f => async (...a) => S.isTop() ? f(...a) : V.admin();
  const role = () => S.isTop() ? '최고관리자' : '운영자';
  V.admin = async () => {
    if (!S.isAdmin()) return {tab: 'more', title: '관리자', back: 'more', html: `<div class="card"><p class="body">소식을 올리고 라운지를 돌보는 분들을 위한 화면입니다. 읽거나 나눔을 쓰실 때는 로그인이 필요 없습니다.</p><br><button class="btn full" data-act="login">${DEMO ? '관리자 화면 체험하기' : '구글 계정으로 로그인'}</button></div>`};
    const ap = (await S.applies()).filter(a => !a.done).length, top = S.isTop();
    return {tab: 'more', title: S.isTop() ? '최고관리자 화면' : '운영자 관리화면', back: 'more', html: `<div class="links">${link('news-new', 'news', '교회 소식 올리기', '주보를 사진으로 찍어 올려도 됩니다')}${link('guide-new', 'book', '이번 주 소그룹 나눔 올리기')}${top ? `${link('applies', 'pen', '온라운지 신청서', ap ? `새 신청 ${ap}건` : '새 신청이 없습니다')}${link('loungeinfo', 'door', '오픈 라운지 정보', '이름, 섬김이, 소개 글')}${link('admins', 'lock', '운영자 지정·해제')}<button data-act="lock">${ic('lock')}<span>${conf.locked ? '글쓰기 다시 열기' : '글쓰기 잠그기'}<small>${conf.locked ? '지금은 관리자만 쓸 수 있습니다' : '장난 글이 올라올 때 잠시 막아 둡니다'}</small></span></button><button data-act="backup">${ic('news')}<span>전체 자료 백업<small>한 달에 한 번 권합니다. 신청서는 들어가지 않습니다</small></span></button>` : ''}</div><br><p class="fine">${esc(S.adminEmail())}</p><button class="btn line full" data-act="logout">${role()} 로그아웃</button>${DEMO ? '<br><br><button class="btn line full" data-act="reset">체험 자료 처음으로 되돌리기</button>' : ''}`};
  };
  V.newsForm = need(async id => {
    const n = id ? await S.get('news', id) : null; shots = n ? await S.photos('news', n) : [];
    return {tab: 'news', title: n ? '소식 고치기' : '소식 올리기', back: n ? 'news-' + id : 'news', after: drawShots, html: `<form data-form="news" data-id="${id || ''}" data-draft><label>제목<input id="n-title" name="title" maxlength="80" required value="${esc(n ? n.title : '')}"></label><label>내용<textarea id="n-body" name="body" maxlength="8000" required>${esc(n ? n.body : '')}</textarea></label>${photoField()}<label class="check"><input type="checkbox" id="n-pin" name="pinned" ${n && n.pinned ? 'checked' : ''}><span>‘꼭 보세요’로 맨 위에 두기</span></label><button class="btn full">${n ? '고친 내용 저장' : '올리기'}</button></form>`};
  });
  V.guideForm = need(async id => {
    const g = id ? await S.get('guides', id) : null;
    return {tab: 'home', title: g ? '나눔 고치기' : '이번 주 나눔 올리기', back: g ? 'guide-' + id : 'guides', html: `<form data-form="guide" data-id="${id || ''}" data-draft><label>제목<input id="g-title" name="title" maxlength="80" required value="${esc(g ? g.title : '')}"></label><label>성경 본문<input id="g-pass" name="passage" maxlength="60" required placeholder="예) 누가복음 2:8-14" value="${esc(g ? g.passage : '')}"></label><label>말씀 요약<textarea id="g-body" name="body" maxlength="5000" required>${esc(g ? g.body : '')}</textarea></label><label>내용 이해 질문 <small>(한 줄에 하나씩)</small><textarea id="g-q" class="s" name="questions" maxlength="2000">${esc(g ? (g.questions || []).join('\n') : '')}</textarea></label><label>삶의 나눔 질문 <small>(한 줄에 하나씩)</small><textarea id="g-life" class="s" name="lifeQuestions" maxlength="2000">${esc(g ? (g.lifeQuestions || []).join('\n') : '')}</textarea></label><button class="btn full">${g ? '고친 내용 저장' : '올리기'}</button></form>`};
  });
  V.applies = needTop(async () => {
    const a = await S.applies();
    return {tab: 'more', title: '온라운지 신청서', back: 'admin', html: `<p class="note">초대 링크를 보낸 뒤 ‘안내 완료’를 누르고, 더 필요 없으면 지워 주세요.</p><br><div class="stack">${a.map(x => `<div class="card"><p class="meta"><span class="tag ${x.done ? '' : 'new'}">${x.done ? '안내 완료' : '새 신청'}</span>${day(x.createdAt)}</p><h3>${esc(x.name)} ${esc(x.role)}</h3><p>${esc(x.phone)}</p>${x.prayer ? `<p class="body">${esc(x.prayer)}</p>` : ''}<div class="foot"><a class="btn small line" href="tel:${x.phone.replace(/[^\d+]/g, '')}">전화</a><a class="btn small line" href="sms:${x.phone.replace(/[^\d+]/g, '')}">문자</a>${x.done ? '' : `<button class="btn small" data-act="apdone" data-id="${x.id}">안내 완료</button>`}<button class="btn small bad" data-act="apdel" data-id="${x.id}">지우기</button></div></div>`).join('') || empty('들어온 신청서가 없습니다.')}</div>`};
  });
  V.loungeinfo = needTop(async () => ({tab: 'more', title: '라운지 정보', back: 'admin', html: `<form data-form="lounges">${C.lounges.map(({id}) => { const r = room(id); return `<fieldset class="card" style="border:0;margin:0;display:grid;gap:14px"><h2>${esc(r.name)}</h2><label>이름<input id="l-n${id}" name="name${id}" maxlength="20" required value="${esc(r.name)}"></label><label>섬김이<input id="l-h${id}" name="host${id}" maxlength="30" value="${esc(r.host || '')}" placeholder="예) 김집사"></label><label>소개 글<textarea id="l-i${id}" class="s" name="intro${id}" maxlength="300" placeholder="예) 매주 주일 2부 예배 후 모입니다.">${esc(r.intro || '')}</textarea></label></fieldset>`; }).join('')}<button class="btn full">저장</button></form>`}));
  V.admins = needTop(async () => {
    const owner = true, a = await S.admins();
    return {tab: 'more', title: '운영자 지정·해제', back: 'admin', html: `<p class="note">담임목사님, 라운지 섬김이, 온라운지 호스트의 구글 계정(지메일)을 넣으면 그분이 운영자로 로그인할 수 있습니다. 운영자는 교회 소식·소그룹 나눔·온라운지 글을 올리고 고치며, 신청서 처리와 부적절한 글 삭제를 합니다. 라운지 정보, 글쓰기 잠금, 백업, 운영자 지정은 최고관리자만 합니다.</p><br><div class="card"><div class="cmt"><strong>최고관리자 · ${esc(DEMO ? '앱 설정에 등록된 계정' : C.ownerEmail)}</strong></div>${a.map(e => `<div class="cmt"><p class="meta"><strong>${esc(e)}</strong>${owner ? `<button class="btn small bad" data-act="admdel" data-e="${esc(e)}">해제</button>` : ''}</p></div>`).join('')}</div><br>${owner ? '<form data-form="admin"><label>운영자로 지정할 구글 계정<input id="ad-e" name="email" type="email" required placeholder="name@gmail.com"></label><button class="btn full">운영자로 지정</button></form>' : '<p class="note">관리자 추가와 해제는 첫 관리자만 할 수 있습니다.</p>'}`};
  });

  /* ---------- 길 안내 ---------- */
  const route = h => {
    const [a, b, c] = h.split('-');
    switch (a) {
      case 'news': return b === 'new' ? V.newsForm() : b ? V.newsView(b) : V.news();
      case 'newsedit': return V.newsForm(b);
      case 'guide': return b === 'new' ? V.guideForm() : V.guideView(b);
      case 'guideedit': return V.guideForm(b);
      case 'lounge': case 'open': return V.open();
      case 'journey': return V.journey(b, c);
      case 'post': return V.post(b, c);
      case 'write': return V.write(b, c);
      case 'edit': return V.edit(b, c);
      case 'guides': case 'lounges': case 'on': case 'apply': case 'worship': case 'video': case 'more': case 'admin': case 'applies': case 'loungeinfo': case 'admins': return V[a]();
      default: return V.home();
    }
  };
  const draftKey = () => 'draft_' + location.hash.slice(1);
  /* 글을 열면 기기마다 한 번만 조회수를 1 올립니다 (관리자가 연 것은 세지 않습니다) */
  const countView = h => {
    let m = h.match(/^news-([\w-]+)$/), key = m && !['new'].includes(m[1]) ? 'news_' + m[1] : null;
    if (!key && (m = h.match(/^guide-([\w-]+)$/)) && m[1] !== 'new') key = 'guides_' + m[1];
    if (!key && (m = h.match(/^post-([\w]+)-([\w-]+)$/))) key = m[1] + '_' + m[2];
    if (!key || S.isAdmin()) return;
    const seen = ls.get('seen', {}); if (seen[key]) return;
    seen[key] = 1; ls.set('seen', seen); S.view(key).catch(() => {});
  };
  const fillViews = async () => {
    const els = document.querySelectorAll('[data-v]'); if (!els.length || !S.isAdmin()) return;
    try { const v = await S.views(); els.forEach(e => { e.textContent = '조회 ' + (v[e.dataset.v] || 0); }); } catch (e) { console.error(e); }
  };
  const render = async () => {
    const n = ++run, h = location.hash.slice(1), same = h === lastHash, y = scrollY;
    try {
      conf = await S.getConfig();
      const o = await route(h); if (n !== run) return;
      page(o); lastHash = h; o.after && o.after(); countView(h); fillViews();
      const f = document.querySelector('[data-draft]'), dr = f && ls.get(draftKey());
      if (dr) for (const [k, v] of Object.entries(dr)) { const e = f.elements[k]; if (!e || !v) continue; if (k === 'kind' && e.type === 'hidden') pick(v); else if (e.type === 'checkbox') e.checked = v === 'on'; else e.value = v; }
      scrollTo(0, same ? y : 0);
    } catch (e) {
      console.error(e); if (n !== run) return;
      page({tab: '', title: C.appName, html: `<div class="empty">자료를 불러오지 못했습니다.<br>인터넷 연결을 확인해 주세요.<br><br><button class="btn" data-act="again">다시 불러오기</button></div>`});
    }
  };
  const pick = v => { document.querySelectorAll('[data-act=kind]').forEach(b => { const on = b.dataset.v === v; b.setAttribute('aria-pressed', on); if (on && b.dataset.h) document.getElementById('f-body').placeholder = b.dataset.h; }); document.getElementById('f-kind').value = v; };

  const SIZES = [['', '보통'], ['fs-l', '크게'], ['fs-xl', '아주 크게']];
  const setSize = () => { document.documentElement.className = SIZES[ls.get('fs', 0)][0]; };

  /* ---------- 누르기 ---------- */
  const A = {
    install: async () => { if (!installEvt) { location.href = 'install.html'; return; } installEvt.prompt(); await installEvt.userChoice; installEvt = null; },
    back: d => go(d.to), go: d => go(d.to), again: render,
    seg: d => { ls.set(d.k, d.v); render(); }, kind: d => { pick(d.v); saveDraft(); },
    size: () => { ls.set('fs', (ls.get('fs', 0) + 1) % 3); setSize(); toast('글자 크기: ' + SIZES[ls.get('fs', 0)][1]); if (location.hash === '#more') render(); },
    kakao: () => {
      const id = C.church.kakao.split('/').pop(), web = C.church.kakao + '/chat', ua = navigator.userAgent;
      if (/Android/i.test(ua)) { location.href = 'intent://plusfriend/chat/' + id + '#Intent;scheme=kakaoplus;package=com.kakao.talk;S.browser_fallback_url=' + encodeURIComponent(web) + ';end'; return; }
      /* 아이폰: 카카오가 안내하는 연결 화면(…/chat)을 열면 카카오톡 앱 대화창으로 넘어갑니다 */
      if (/iPhone|iPad|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) { window.open(web, '_blank'); return; }
      window.open(web, '_blank', 'noopener');
    },
    'share-page': () => share(...page.share), 'share-app': () => share(C.appName + ' 앱', '가입 없이 주소만 누르면 열립니다.', ''),
    my: d => { const on = ls.get('my') === d.id; on ? ls.del('my') : ls.set('my', d.id); toast(on ? '내 라운지를 해제했습니다.' : '홈 화면에 내 라운지로 표시합니다.'); render(); },
    react: async (d, b) => { const on = b.getAttribute('aria-pressed') !== 'true', s = b.querySelector('span'); b.disabled = true; try { await S.react(d.r, d.id, d.f, on); b.setAttribute('aria-pressed', on); s.textContent = +s.textContent + (on ? 1 : -1); } finally { b.disabled = false; } },
    unshot: d => { shots.splice(+d.i, 1); drawShots(); },
    del: async d => { if (!await ask('이 글을 지울까요?\n지우면 되돌릴 수 없습니다.', '지우기')) return; const x = await S.get(d.path, d.id); if (x) await S.remove(d.path, x); toast('지웠습니다.'); go(d.to); },
    delc: async d => { if (!await ask('이 댓글을 지울까요?', '지우기')) return; await S.removeComment(d.r, d.id, d.c); render(); },
    login: async () => { try { if (await S.adminLogin()) { toast(role() + '로 들어왔습니다.'); render(); } else toast('운영자로 등록되지 않은 계정입니다.'); } catch (e) { console.error(e); toast(/iPhone|iPad|iPod/i.test(navigator.userAgent) && (navigator.standalone || matchMedia('(display-mode: standalone)').matches) ? '아이폰 바탕화면 앱에서는 구글 로그인이 막힐 수 있습니다. Safari에서 앱 주소를 열어 로그인해 주세요.' : '로그인하지 못했습니다. 카카오톡 안이라면 크롬이나 사파리로 열어 주세요.'); } },
    logout: async () => { await S.adminLogout(); toast('로그아웃했습니다.'); go('more'); },
    lock: async () => { if (!S.isTop()) return; if (!conf.locked && !await ask('글쓰기를 잠글까요?\n관리자 말고는 글과 댓글을 쓸 수 없게 됩니다.', '잠그기')) return; await S.setConfig({locked: !conf.locked}); render(); },
    reset: async () => { if (!await ask('체험하며 쓴 글을 모두 지우고 처음 상태로 되돌릴까요?', '되돌리기')) return; await S.reset(); go('home'); },
    apdone: async d => { await S.setApply(d.id, {done: true}); render(); },
    apdel: async d => { if (!await ask('이 신청서를 지울까요?\n지우면 되돌릴 수 없습니다.', '지우기')) return; await S.removeApply(d.id); render(); },
    admdel: async d => { if (!await ask(d.e + '\n운영자에서 해제할까요?', '해제')) return; await S.removeAdmin(d.e); render(); },
    backup: async () => { if (!S.isTop()) return;
      if (DEMO) return toast('실제 운영을 시작하면 쓸 수 있습니다.');
      toast('자료를 모으고 있습니다…'); const b = new Blob([JSON.stringify(await S.exportAll(), null, 1)], {type: 'application/json'}), a = document.createElement('a');
      a.href = URL.createObjectURL(b); a.download = `dbks-backup-${new Date().toLocaleDateString('sv')}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 9999);
    }
  };
  const fail = e => { console.error(e); toast(e && e.code === 'permission-denied' ? '권한이 없거나 글쓰기가 잠겨 있습니다.' : '저장하지 못했습니다. 잠시 뒤 다시 해 주세요.'); };
  document.addEventListener('click', async e => { const b = e.target.closest('[data-act]'); if (!b) return; try { await A[b.dataset.act](b.dataset, b); } catch (x) { fail(x); } });

  /* ---------- 올리기 ---------- */
  const F = {
    async post(v, d) {
      ls.set('name', d.host ? ls.get('name', '') : v.name);
      const x = {kind: v.kind || 'free', name: v.name, body: v.body};
      if (d.id) { await S.update(d.r, await S.get(d.r, d.id), x, shots); return [`post-${d.r}-${d.id}`, '고쳤습니다.']; }
      if (d.host) x.host = true;
      await S.add(d.r, x, shots); return [roomHash(d.r), '올렸습니다.'];
    },
    async comment(v, d) { ls.set('name', v.name); await S.addComment(d.r, d.id, {name: v.name, body: v.body}); return [`post-${d.r}-${d.id}`, '댓글을 남겼습니다.']; },
    async news(v, d) { const x = {title: v.title, body: v.body, pinned: v.pinned === 'on'}; if (d.id) await S.update('news', await S.get('news', d.id), x, shots); else { await S.add('news', x, shots); ls.set('nk', ''); } return [d.id ? 'news-' + d.id : 'news', d.id ? '고쳤습니다.' : '올렸습니다.']; },
    async guide(v, d) { const x = {title: v.title, passage: v.passage, body: v.body, questions: lines(v.questions), lifeQuestions: lines(v.lifeQuestions)}; if (d.id) await S.update('guides', {id: d.id}, x); else await S.add('guides', x); return [d.id ? 'guide-' + d.id : 'guides', d.id ? '고쳤습니다.' : '올렸습니다.']; },
    async apply(v) { await S.apply({name: v.name, role: v.role, phone: v.phone, prayer: v.prayer}); return ['on', DEMO ? '체험 신청이 저장되었습니다.' : '신청을 받았습니다. 초대 링크를 보내 드리겠습니다.']; },
    async lounges(v) { const o = {}; ROOMS.forEach(i => o[i] = {name: v['name' + i], host: v['host' + i], intro: v['intro' + i]}); await S.setConfig({lounges: o}); return ['loungeinfo', '저장했습니다.']; },
    async admin(v) { await S.addAdmin(v.email.toLowerCase()); return ['admins', '운영자로 지정했습니다.']; }
  };
  const lines = t => (t || '').split('\n').map(s => s.trim()).filter(Boolean);
  const values = f => Object.fromEntries([...new FormData(f)].filter(([, v]) => typeof v === 'string').map(([k, v]) => [k, v.trim()]));
  document.addEventListener('submit', async e => {
    e.preventDefault(); const f = e.target, b = f.querySelector('button.full'); if (b.disabled) return;
    const v = values(f), miss = [...f.elements].find(x => x.required && x.type !== 'checkbox' && !x.value.trim()); if (miss) { miss.focus(); return toast('빈칸을 채워 주세요.'); }
    const t = b.textContent, k = draftKey(); b.disabled = true; b.textContent = '저장하고 있습니다…';
    try { const [to, msg] = await F[f.dataset.form](v, f.dataset); ls.del(k); toast(msg); go(to); } catch (x) { fail(x); b.disabled = false; b.textContent = t; }
  });
  const saveDraft = () => { const f = document.querySelector('[data-draft]'); if (f) ls.set(draftKey(), values(f)); };
  document.addEventListener('input', e => { if (e.target.closest('[data-draft]') && e.target.type !== 'file') saveDraft(); });
  document.addEventListener('change', async e => {
    if (e.target.id !== 'f-file') return;
    const files = [...e.target.files]; e.target.value = '';
    for (const f of files) { if (shots.length >= C.photo.max) { toast(`사진은 ${C.photo.max}장까지 올릴 수 있습니다.`); break; } try { shots.push(await shrink(f)); } catch (x) { toast('이 사진은 열 수 없습니다. 다른 사진을 골라 주세요.'); } }
    drawShots();
  });

  setSize();
  addEventListener('hashchange', render);
  S.init().catch(console.error).then(render);
  if (!DEMO && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
}
