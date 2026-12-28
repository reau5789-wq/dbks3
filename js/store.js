/* ================================================================
   자료 저장소 — 화면 코드는 두 저장소를 똑같이 씁니다.
   - DemoStore     : 체험 모드. 이 휴대폰(브라우저)에만 저장됩니다.
   - FirebaseStore : 실제 운영. 모두가 같은 자료를 봅니다.
   읽기는 로그인 없이, 글을 쓸 때만 기기에 익명 번호가 자동으로 생깁니다(회원 가입 없음).
   Firestore 경로: news/{id}, guides/{id}, rooms/{1|2|3|4|on}/posts/{id}, applies/{id}, admins/{email}, config/main
                   각 글 아래에 photos/{0..2}, comments/{id}
   ================================================================ */
{
  const C = window.APP_CONFIG;
  const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const now = () => new Date().toISOString();
  const byNew = (a, b) => (b.createdAt || '').localeCompare(a.createdAt || '');
  const byPin = (a, b) => ((b.pinned ? 1 : 0) - (a.pinned ? 1 : 0)) || byNew(a, b);
  const clone = x => JSON.parse(JSON.stringify(x));

  function DemoStore() {
    const KEY = 'dbks_demo_v1', ME = 'me';
    const d = (days, h = 10) => { const x = new Date(); x.setDate(x.getDate() + days); x.setHours(h, 0, 0, 0); return x.toISOString(); };
    const P = (id, kind, name, body, days, h, extra) => ({id, kind, name, body, uid: 'x' + id, photoCount: 0, commentCount: 0, amen: {}, like: {}, heart: {}, createdAt: d(days, h), ...extra});
    const amen = n => Object.fromEntries(Array.from({length: n}, (_, i) => ['a' + i, true]));
    const seed = () => ({
      admin: false, locked: false, admins: [], photos: {}, applies: [
        {id: 'ap1', name: '새가족 (예시)', role: '성도', phone: '010-0000-0000', prayer: '교회에 잘 적응하도록', done: false, createdAt: d(-1, 14)}
      ],
      lounges: {},
      news: [
        {id: 'n1', kind: '교회 광고', title: '이번 주 교회 소식 (예시)', body: '1. 예배 후 1층에서 따뜻한 차를 나눕니다. 편하게 들러 주세요.\n\n2. 라운지별 모임 시간은 각 라운지 게시판을 확인해 주세요.\n\n3. 새로 오신 분은 온(ON) 라운지에서 천천히 교회를 만나실 수 있습니다.', pinned: true, photoCount: 0, createdAt: d(-1, 9)},
        {id: 'n2', kind: '행사·모임', title: '성탄 감사예배 준비 모임 (예시)', body: '찬양과 안내로 섬겨 주실 분은 교회 사무실로 말씀해 주세요.\n\n시간과 장소는 실제 광고가 나오면 이 자리에 올라옵니다.', photoCount: 0, createdAt: d(-2, 18)},
        {id: 'n3', kind: '다음세대', title: '겨울 성경학교 교사를 찾습니다 (예시)', body: '아이들을 사랑하는 마음이면 충분합니다.', photoCount: 0, createdAt: d(-5, 11)}
      ],
      guides: [
        {id: 'g1', title: '땅에서는 평화로다 (예시)', passage: '누가복음 2:8-14', body: '가장 먼저 기쁜 소식을 들은 사람은 밤새 양을 지키던 목자들이었습니다. 하나님은 평범한 일터로 찾아오십니다.', questions: ['천사가 목자들에게 전한 ‘큰 기쁨의 좋은 소식’은 무엇이었나요?', '목자들은 그 소식을 듣고 어떻게 반응했나요?'], lifeQuestions: ['이번 한 주, 내 일상 속에서 하나님이 찾아오셨다고 느낀 순간이 있었나요?', '함께 기도할 제목을 한 가지씩 나눠 주세요.'], createdAt: d(-3, 12)}
      ],
      rooms: {
        'open': [P('pop1', 'free', '김집사', '성탄 예배 마치고 나오는데 하늘이 참 맑았습니다. 모두 메리 크리스마스! (예시)', 0, 13, {like: {a1: true, a2: true}, amen: {a1: true}, heart: {a3: true}})],
        '1': [P('p11', 'share', '김집사', '새벽에 가게 문을 열면서 “두려워하지 말라”는 말씀이 떠올랐습니다. 목자들처럼 제 자리에서 들은 말씀이라 더 감사했어요.', 0, 7, {amen: amen(6), commentCount: 1}), P('p12', 'meet', '박권사', '이번 주 모임은 주일 2부 예배 후 1층에서 있습니다. 귤 한 봉지씩 나눠 드려요.', -1, 20, {amen: amen(4)})],
        '2': [P('p21', 'prayer', '이권사', '손주가 이번 주에 시험을 봅니다. 떨지 않고 잘 치르도록 함께 기도해 주세요.', 0, 9, {amen: amen(9)})],
        '3': [P('p31', 'daily', '정집사', '퇴근길에 첫눈을 봤습니다. 다들 빙판길 조심하세요!', -1, 19, {amen: amen(5)})],
        '4': [P('p41', 'share', '한성도', '평화가 필요한 사람을 떠올리다가 오랜만에 친구에게 전화했습니다.', -2, 21, {amen: amen(3)})],
        'on': [
          P('po1', 'word', '온라운지 호스트', '오늘 하루 가장 먼저 떠오른 감사 한 가지는 무엇인가요? 대답하지 않으셔도 괜찮습니다. 마음속으로만 떠올려 보세요.', -1, 8, {host: true, amen: amen(7)}),
          P('po2', 'daily', '새가족', '주말에 아이들과 칼국수를 먹었습니다. 추운 날엔 역시 국물이네요.', 0, 8, {amen: amen(5)}),
          P('po3', 'notice', '온라운지 호스트', '주일 로비에서 따뜻한 차를 준비합니다. 눈인사만 하고 가셔도 좋아요.', -3, 10, {host: true, amen: amen(4)})
        ]
      },
      comments: {p11: [{id: 'c1', uid: 'xx', name: '박권사', body: '아멘, 저도 힘이 됩니다.', createdAt: d(0, 8)}]}
    });
    let db;
    try { db = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
    if (!db) db = seed();
    const save = () => { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) {} };
    const list = path => path === 'news' ? db.news : path === 'guides' ? db.guides : (db.rooms[path] = db.rooms[path] || []);
    const out = x => x ? clone(x) : null;
    const setPhotos = (id, a) => { if (a) db.photos[id] = a; };
    return {
      mode: 'demo',
      async init() {}, uid: () => ME, isAdmin: () => db.admin, isTop: () => db.admin, adminEmail: () => '체험 관리자',
      async adminLogin() { db.admin = true; save(); return true; },
      async adminLogout() { db.admin = false; save(); },
      async reset() { db = seed(); save(); },
      async getConfig() { return {locked: db.locked, lounges: clone(db.lounges)}; },
      async setConfig(p) { Object.assign(db, p); save(); },
      async list(path, n) { return clone(list(path)).sort(path === 'news' ? byPin : byNew).slice(0, n || 100); },
      async get(path, id) { return out(list(path).find(x => x.id === id)); },
      async add(path, x, photos) { const y = {...x, id: newId(), uid: ME, photoCount: (photos || []).length, createdAt: now()}; if (path !== 'news' && path !== 'guides') Object.assign(y, {amen: {}, like: {}, heart: {}, commentCount: 0}); list(path).unshift(y); setPhotos(y.id, photos); save(); return y.id; },
      async update(path, item, patch, photos) { const y = list(path).find(x => x.id === item.id); Object.assign(y, patch, {updatedAt: now()}); if (photos) { y.photoCount = photos.length; setPhotos(y.id, photos); } save(); },
      async remove(path, item) { const a = list(path), i = a.findIndex(x => x.id === item.id); if (i >= 0) a.splice(i, 1); delete db.photos[item.id]; delete db.comments[item.id]; save(); },
      async photos(path, item) { return (db.photos[item.id] || []).slice(); },
      async react(room, id, f, on) { const p = list(room).find(x => x.id === id); p[f] = p[f] || {}; if (on) p[f][ME] = true; else delete p[f][ME]; save(); },
      async comments(room, id) { return clone(db.comments[id] || []); },
      async addComment(room, id, c) { (db.comments[id] = db.comments[id] || []).push({...c, id: newId(), uid: ME, createdAt: now()}); list(room).find(x => x.id === id).commentCount++; save(); },
      async removeComment(room, id, cid) { db.comments[id] = db.comments[id].filter(c => c.id !== cid); list(room).find(x => x.id === id).commentCount--; save(); },
      async apply(x) { db.applies.unshift({...x, id: newId(), done: false, createdAt: now()}); save(); },
      async applies() { return clone(db.applies).sort(byNew); },
      async view(k) { db.views = db.views || {}; db.views[k] = (db.views[k] || 0) + 1; save(); },
      async views() { return clone(db.views || {}); },
      async setApply(id, patch) { Object.assign(db.applies.find(a => a.id === id), patch); save(); },
      async removeApply(id) { db.applies = db.applies.filter(a => a.id !== id); save(); },
      async admins() { return db.admins.slice(); },
      async addAdmin(email) { if (!db.admins.includes(email)) db.admins.push(email); save(); },
      async removeAdmin(email) { db.admins = db.admins.filter(e => e !== email); save(); },
      async exportAll() { return clone({news: db.news, guides: db.guides, rooms: db.rooms, comments: db.comments, photos: db.photos}); }
    };
  }

  function FirebaseStore() {
    let fs, auth, admin = false;
    const rows = async q => (await q.get()).docs.map(x => ({id: x.id, ...x.data()}));
    const col = path => (path === 'news' || path === 'guides') ? fs.collection(path) : fs.collection('rooms').doc(path).collection('posts');
    const FV = () => firebase.firestore.FieldValue;
    /* 글을 쓸 때만 기기에 익명 번호를 만듭니다 */
    const ensure = async () => { if (!auth.currentUser) await auth.signInAnonymously(); return auth.currentUser.uid; };
    const checkAdmin = async () => {
      const u = auth.currentUser; admin = false;
      if (!u || u.isAnonymous || !u.email || !u.emailVerified) return false;
      const e = u.email.toLowerCase();
      admin = e === C.ownerEmail.toLowerCase() || await fs.collection('admins').doc(e).get().then(s => s.exists, () => false);
      return admin;
    };
    const putPhotos = async (ref, uid, a) => { for (let i = 0; i < a.length; i++) await ref.collection('photos').doc(String(i)).set({uid, src: a[i]}); };
    const dropPhotos = async (ref, n) => { for (let i = 0; i < n; i++) await ref.collection('photos').doc(String(i)).delete(); };
    const cache = new Map();
    const memo = async (k, f) => { const h = cache.get(k); if (h && Date.now() - h.t < 60000) return clone(h.v); const v = await f(); cache.set(k, {t: Date.now(), v}); return clone(v); };
    const bust = f => async (...a) => { try { return await f(...a); } finally { cache.clear(); } };
    return {
      mode: 'live',
      async init() {
        firebase.initializeApp(C.firebase); fs = firebase.firestore(); auth = firebase.auth();
        await new Promise(r => { const off = auth.onAuthStateChanged(() => { off(); r(); }); });
        await checkAdmin();
      },
      uid: () => auth.currentUser ? auth.currentUser.uid : '', isAdmin: () => admin,
      isTop: () => admin && (auth.currentUser.email || '').toLowerCase() === C.ownerEmail.toLowerCase(), adminEmail: () => auth.currentUser ? auth.currentUser.email : '',
      adminLogin: bust(async () => {
        const p = new firebase.auth.GoogleAuthProvider(); p.setCustomParameters({prompt: 'select_account'});
        await auth.signInWithPopup(p);
        if (await checkAdmin()) return true;
        await auth.signOut(); return false;
      }),
      adminLogout: bust(async () => { await auth.signOut(); admin = false; }),
      async reset() {},
      getConfig: () => memo('config', async () => { const s = await fs.collection('config').doc('main').get(); return {locked: false, lounges: {}, ...(s.exists ? s.data() : {})}; }),
      setConfig: bust(p => fs.collection('config').doc('main').set(p, {merge: true})),
      list: (path, n) => memo('l' + path + (n || ''), async () => {
        const a = await rows(col(path).orderBy('createdAt', 'desc').limit(n || 100));
        if (path !== 'news') return a;
        const pin = await rows(col('news').where('pinned', '==', true)), has = new Set(a.map(x => x.id));
        return a.concat(pin.filter(x => !has.has(x.id))).sort(byPin);
      }),
      async get(path, id) { const s = await col(path).doc(id).get(); return s.exists ? {id: s.id, ...s.data()} : null; },
      add: bust(async (path, x, photos) => {
        const uid = await ensure(), ref = col(path).doc(), ph = photos || [];
        const y = {...x, uid, photoCount: ph.length, createdAt: now()};
        if (path !== 'news' && path !== 'guides') Object.assign(y, {amen: {}, like: {}, heart: {}, commentCount: 0});
        await ref.set(y); await putPhotos(ref, uid, ph); return ref.id;
      }),
      update: bust(async (path, item, patch, photos) => {
        const uid = await ensure(), ref = col(path).doc(item.id);
        if (photos) { await dropPhotos(ref, item.photoCount || 0); await putPhotos(ref, uid, photos); patch = {...patch, photoCount: photos.length}; }
        await ref.update({...patch, updatedAt: now()});
      }),
      remove: bust(async (path, item) => {
        const ref = col(path).doc(item.id);
        await dropPhotos(ref, item.photoCount || 0);
        if (item.commentCount) for (const c of await rows(ref.collection('comments'))) await ref.collection('comments').doc(c.id).delete();
        await ref.delete();
      }),
      async photos(path, item) { return item.photoCount ? (await rows(col(path).doc(item.id).collection('photos'))).sort((a, b) => a.id - b.id).map(x => x.src) : []; },
      react: bust(async (room, id, f, on) => { if (!['like', 'amen', 'heart'].includes(f)) return; const u = await ensure(); await col(room).doc(id).update({[f + '.' + u]: on ? true : FV().delete()}); }),
      async comments(room, id) { return rows(col(room).doc(id).collection('comments').orderBy('createdAt').limit(200)); },
      addComment: bust(async (room, id, c) => { const uid = await ensure(); await col(room).doc(id).collection('comments').add({...c, uid, createdAt: now()}); await col(room).doc(id).update({commentCount: FV().increment(1)}); }),
      removeComment: bust(async (room, id, cid) => { await col(room).doc(id).collection('comments').doc(cid).delete(); await col(room).doc(id).update({commentCount: FV().increment(-1)}); }),
      async apply(x) { const uid = await ensure(); await fs.collection('applies').add({...x, uid, done: false, createdAt: now()}); },
      applies: () => rows(fs.collection('applies').orderBy('createdAt', 'desc')),
      /* 조회수: 누구나 1씩만 올릴 수 있고, 숫자는 관리자만 읽습니다 */
      view: k => fs.collection('views').doc(k).set({n: FV().increment(1)}, {merge: true}),
      views: () => memo('views', async () => Object.fromEntries((await rows(fs.collection('views'))).map(x => [x.id, x.n || 0]))),
      setApply: (id, patch) => fs.collection('applies').doc(id).update(patch),
      removeApply: id => fs.collection('applies').doc(id).delete(),
      async admins() { return (await rows(fs.collection('admins'))).map(x => x.id); },
      addAdmin: e => fs.collection('admins').doc(e).set({createdAt: now()}),
      removeAdmin: e => fs.collection('admins').doc(e).delete(),
      async exportAll() {
        const o = {news: await rows(col('news')), guides: await rows(col('guides')), rooms: {}, comments: {}, photos: {}};
        const sub = async (path, a) => { for (const x of a) { if (x.photoCount) o.photos[x.id] = (await rows(col(path).doc(x.id).collection('photos'))).map(p => p.src); if (x.commentCount) o.comments[x.id] = await rows(col(path).doc(x.id).collection('comments')); } };
        await sub('news', o.news);
        for (const r of C.lounges.map(l => l.id).concat(C.legacyRooms || [], 'on')) { o.rooms[r] = await rows(col(r)); await sub(r, o.rooms[r]); }
        return o;
      }
    };
  }
  window.createStore = () => C.mode === 'live' && C.firebase.apiKey && window.firebase ? FirebaseStore() : DemoStore();
}
