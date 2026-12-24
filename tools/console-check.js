/*
 * 入試問題チェック 動作確認スクリプト（v18 用。サーバー（GAS）は v10）
 *
 * 使い方
 *   1. Chrome で入試問題チェックを開き、ログインする（教室長でも、テスト生徒 T01 でもよい）。
 *   2. キーボードの F12 を押す（Mac は ⌘ + ⌥ + I）。右か下に「開発者ツール」が出る。
 *   3. 開発者ツールの上のほうにある「Console（コンソール）」を押す。
 *   4. このファイルの中身を全部コピーして、コンソールの一番下の「>」の所に貼り、Enter を押す。
 *      （初めて貼るときは「allow pasting」と打つように言われることがあります。そのとおり打って Enter、もう一度貼る）
 *   5. 表が出る。「結果」がすべて OK なら大丈夫。NG の行があれば、その表を教室長（または Claude）に見せる。
 *
 * 何を確かめるか
 *   ・index.html とサーバー（GAS）の版がそろっているか。GAS が返した版とアプリ名
 *   ・この端末がログインを覚えているか
 *   ・教材（全国精選2027 ＞ 計算・一行問題）と、問題の数（47 都道府県・416 問）
 *   ・問題の一覧に、答えやドライブのファイルIDが入っていないか
 *   ・熊本県の問題用紙：1回の通信で全部の画像がとどくか、その時間。2回目は通信しないか
 *   ・答え合わせ：答え・AI解説・教材の解説がまとめてとどくか、その時間
 *   ・ログインしていない人には、画像も答えも返さないか
 *   ・（生徒）教室長の操作を使えないか。送れていない記録が端末に残っていないか
 *   ・（教室長）生徒に出る問題の数、AI解説の数、試作の行が残っていないか
 *   ・v4：本冊（241問・21単元・レベル ◎85 ○63 △44 ▲49・小問468）がそろっているか。1番の問題と答え・解説の画像がとどくか
 *   ・v6：全国精選2025 本冊・公立編（229問・21単元・レベル ◎65 ○76 △38 ▲50・小問451）がそろっているか。229番の画像がとどくか
 *   ・v5：本冊の1単元ぶん（26〜30番）の画像が、理由つきで全部とどくか（とどかない問題があれば、その理由を出す）
 *   ・v18：大予想模試2025 第2回（英進館。国語5・数学6・英語4・理科4・社会6 の大問、小問175。英語のリスニングなし）。難易度 A・B・C、満点（英語 38点、ほか 50点）、
 *         解答用紙（5教科 各1枚）、画像
 *   ・v17：大予想模試2025 第1回（英進館。国語5・数学6・英語4・社会6 の大問、小問130。理科なし・英語のリスニングなし）。
 *         小問ごとの難易度 A・B・C（小問レベル 1・2・3）、満点（国語・数学・社会 50点、英語 38点）、目標点の仕組み（TARGET_MATS・isTgt・tgtOn）、画像
 *   ・v16：県模試2025 第5回（国語5・数学6・英語5・理科8・社会6 の大問、小問190）。教科ごとの満点（50点。理科は小問の合計55で、5〜8から3題）、
 *         解答用紙（第4回とあわせて11枚）、英語のリスニングページと放送文、セクション名「第5回（1月11日）」
 *   ・v15：問題用紙を開く仕組み（openSet・startLoad・elapsed など）が画面にそろっているか（v14 で消えて、問題用紙が開かなかったため）
 *   ・v14：生徒番号の先頭の0（001234567 と 1234567）を同じ生徒として扱うか。この端末に送れていない記録（◯△☓・本番の点数）が、生徒番号ごとに何件あるか
 *   ・v13：県模試2025 第4回（国語5・数学6・英語5・理科7・社会6 の大問、小問198）。教科ごとの満点（50点。理科は小問の合計55で、5〜7から2題）、
 *         自分で判定する小問、解答用紙6枚、英語のリスニングページと放送文。国語の教科があるか。本番の記録（getResults の exams）が読めるか
 *   ・v12：社会 全国精選2025 本冊・公立編（135問・19単元・小問263・レベルなし）。1番と135番の問題・答えと解説の画像がとどくか。差しかえた画像（数学2025 195番・3β 45番）がとどくか
 *   ・v11：理科 全国精選2025 本冊・公立編（136問・14単元・小問394・レベルなし・A問題/B問題）。1番と136番の問題・答えと解説の画像がとどくか
 *   ・v10：講習テキスト 英語マスター3β（354問・24課・小問1446・10段階のレベル・ポイントと資料の画像20）。英語の並びが 3β → 全国精選2024 → 全国精選2023 か
 *   ・v9：英語 全国精選2023 本冊・公立編（110問・23単元・小問302・レベルなし・音声13）。1番の問題・答えと解説・台本がとどくか
 *   ・v8：GAS が setup を自動で実行したか（ping の setup が GAS の版と同じか）
 *   ・v7：教科（数学・英語）がそろっているか。英語 全国精選2024 本冊・公立編（107問・23単元・小問292・レベルなし・リスニングの音声14）。
 *         1番の問題・答えと解説・「放送される英語」（台本）の画像がとどくか。一覧に台本のファイルIDやマークが入っていないか
 *   ・v4：（生徒）選んだレベルを端末が覚えているか ／（教室長）生徒の様子が読めるか
 *   ・数式（KaTeX）が読みこめているか、画面を描きかえる速さ
 *   ※ 記録（学習記録シート）には何も書きこみません。
 */
(async () => {
  const R = [];
  const add = (項目, ok, 内容) => R.push({ 項目, 結果: ok === null ? '—' : ok ? 'OK' : 'NG', 内容 });
  const t0 = () => performance.now();
  const ms = t => Math.round(performance.now() - t);
  const raw = async (body) => { const r = await fetch(API_URL, { method: 'POST', body: JSON.stringify(body) }); return r.json(); };
  try {
    if (typeof S === 'undefined' || typeof api !== 'function') { console.error('入試問題チェックの画面で実行してください。'); return; }
    if (!S.auth) { console.error('先にログインしてください。'); return; }
    const role = S.auth.role;
    add('画面の版', VERSION === 17, `index.html v${VERSION}（GAS v${SERVER_VERSION} 用）／ ${role === 'admin' ? '教室長' : '生徒 ' + S.auth.studentId} でログイン中`);
    const saved = lsGet(LOGIN_KEY) || {};
    add('ログインを覚えている', !!(saved.auth && saved.auth.token && saved.classCode), saved.auth && saved.auth.token ? '次から自動で入ります' : 'この端末には覚えていません');

    let t = t0();
    const ping = await raw({ action: 'ping' });
    add('サーバーの版', ping.version === SERVER_VERSION, `GAS が返した内容：版 v${ping.version}／アプリ ${ping.app || '（なし）'}（${ms(t)} ms）`);
    add('setup（自動）', ping.setup === ping.version && !ping.setupError, `setup v${ping.setup ?? '（なし）'}${ping.setupError ? '／エラー ' + ping.setupError : ''}`);

    t = t0();
    const list = await api('getProblemList');
    const listMs = ms(t);
    const k = list.problems.filter(p => p.mat === 'ZS27' && p.sec === 'K');
    const prefs = new Set(k.map(p => p.pref));
    add('教材', list.materials.some(m => m.mat === 'ZS27' && m.sec === 'K'), list.materials.map(m => `${m.matName} ＞ ${m.secName}`).join('、') || '（教材シートが空です）');
    add('問題の数', k.length === 416 && prefs.size === 47, `${prefs.size} 都道府県・${k.length} 問（生徒に出るもの。416 問・47 都道府県なら全部そろっています）（${listMs} ms）`);
    const leak = /latex|画像ID|kaisetsu|fileId|\\frac|\\sqrt|AI/i.test(JSON.stringify(list.problems));
    add('一覧に答えが入っていない', !leak, leak ? '答えかファイルIDが入っています' : '答え・ファイルIDなし');

    const h = list.problems.filter(p => p.mat === 'ZS27' && p.sec === 'H');
    const lc = l => h.filter(p => p.level === l).length;
    const units = new Set(h.map(p => p.unit));
    add('本冊・公立編', h.length === 241 && units.size === 21, `${h.length} 問・${units.size} 単元・小問 ${h.reduce((a, p) => a + (p.sub || 1), 0)}（241問・21単元・小問468ならそろっています）`);
    add('本冊のレベル', lc('◎') === 85 && lc('○') === 63 && lc('△') === 44 && lc('▲') === 49, `◎${lc('◎')} ○${lc('○')} △${lc('△')} ▲${lc('▲')}（◎85 ○63 △44 ▲49）`);
    if (h.length) {
      const id = h[0].id;
      t = t0();
      try {
        await loadImages([id]); const a = await api('getAnswers', { ids: [id] });
        add('本冊の問題と答え・解説', !!IMG.get(id) && !!a.answers[0].kaisetsu, `${id}：${ms(t)} ms／答えと解説の画像 ${a.answers[0].kaisetsu ? 'あり' : 'なし'}`);
      } catch (e) { add('本冊の問題と答え・解説', false, e.message); }
    }

    const h25 = list.problems.filter(p => p.mat === 'ZS25' && p.sec === 'H');
    const l25 = l => h25.filter(p => p.level === l).length;
    add('全国精選2025 本冊', h25.length === 229 && new Set(h25.map(p => p.unit)).size === 21 && h25.reduce((a, p) => a + (p.sub || 1), 0) === 451,
      `${h25.length} 問・${new Set(h25.map(p => p.unit)).size} 単元・小問 ${h25.reduce((a, p) => a + (p.sub || 1), 0)}（229問・21単元・小問451ならそろっています）`);
    add('全国精選2025 のレベル', l25('◎') === 65 && l25('○') === 76 && l25('△') === 38 && l25('▲') === 50, `◎${l25('◎')} ○${l25('○')} △${l25('△')} ▲${l25('▲')}（◎65 ○76 △38 ▲50）`);
    const last25 = h25.find(p => p.no === 229);
    if (last25) {
      t = t0();
      try { IMGERR.delete(last25.id); await loadImages([last25.id]); add('全国精選2025 229番の画像', !!IMG.get(last25.id), IMG.get(last25.id) ? `とどきました（${ms(t)} ms）` : (IMGERR.get(last25.id) || '理由不明')); }
      catch (e) { add('全国精選2025 229番の画像', false, e.message); }
    }

    /* v7：教科と英語 */
    const subj = [...new Set(list.materials.map(m => m.subject || '数学'))];
    add('教科', ['数学', '英語', '理科', '社会', '国語'].every(x => subj.includes(x)), `${subj.join('・')}（数学・英語・理科・社会・国語があれば OK）`);
    const en = list.problems.filter(p => p.mat === 'ZE24' && p.sec === 'H');
    const enSub = en.reduce((a, p) => a + (p.sub || 1), 0), enLv = en.filter(p => p.level).length, enAu = en.filter(p => p.audio).length;
    add('英語 全国精選2024 本冊', en.length === 107 && new Set(en.map(p => p.unit)).size === 23 && enSub === 292 && enLv === 0 && enAu === 14,
      `${en.length} 問・${new Set(en.map(p => p.unit)).size} 単元・小問 ${enSub}・レベル ${enLv ? enLv + '問に入っています' : 'なし'}・音声 ${enAu}（107問・23単元・小問292・レベルなし・音声14ならそろっています）`);
    add('一覧に台本・マークが入っていない', !/daihon|台本|mark|マーク/i.test(JSON.stringify(en)), '台本のファイルID・マークは一覧に入れない（台本は答え合わせのときだけ）');
    const e1 = en.find(p => p.no === 1);
    if (e1) {
      t = t0();
      try {
        IMGERR.delete(e1.id); await loadImages([e1.id]); const a = await api('getAnswers', { ids: [e1.id] });
        const x = a.answers[0] || {};
        add('英語 1番（リスニング）', !!IMG.get(e1.id) && !!x.kaisetsu && !!x.daihon, `問題 ${IMG.get(e1.id) ? 'あり' : 'なし（' + (IMGERR.get(e1.id) || '') + '）'}／答えと解説 ${x.kaisetsu ? 'あり' : 'なし'}／放送される英語 ${x.daihon ? 'あり' : 'なし ' + (x.daihonError || '')}（${ms(t)} ms）／音声ページ ${e1.audio || 'なし'}`);
      } catch (e) { add('英語 1番（リスニング）', false, e.message); }
    }

    /* v9：英語 全国精選2023 */
    const e3 = list.problems.filter(p => p.mat === 'ZE23' && p.sec === 'H');
    const e3Sub = e3.reduce((a, p) => a + (p.sub || 1), 0);
    add('英語 全国精選2023 本冊', e3.length === 110 && new Set(e3.map(p => p.unit)).size === 23 && e3Sub === 302 && !e3.some(p => p.level) && e3.filter(p => p.audio).length === 13,
      `${e3.length} 問・${new Set(e3.map(p => p.unit)).size} 単元・小問 ${e3Sub}・レベル ${e3.some(p => p.level) ? 'あり' : 'なし'}・音声 ${e3.filter(p => p.audio).length}（110問・23単元・小問302・レベルなし・音声13ならそろっています）`);
    const m23 = list.materials.find(m => m.mat === 'ZE23'), m24 = list.materials.find(m => m.mat === 'ZE24');
    add('英語2023 の並び・出典', !!m23 && m23.subject === '英語' && (!m24 || m23.order > m24.order), m23 ? `教科 ${m23.subject}・並び順 ${m23.order}（全国精選2024 は ${m24 ? m24.order : '—'}）・${m23.source}` : '教材シートにありません');
    const f3 = e3.find(p => p.no === 1);
    if (f3) {
      t = t0();
      try {
        IMGERR.delete(f3.id); await loadImages([f3.id]); const a = await api('getAnswers', { ids: [f3.id] });
        const x = a.answers[0] || {};
        add('英語2023 1番（リスニング）', !!IMG.get(f3.id) && !!x.kaisetsu && !!x.daihon, `問題 ${IMG.get(f3.id) ? 'あり' : 'なし（' + (IMGERR.get(f3.id) || '') + '）'}／答えと解説 ${x.kaisetsu ? 'あり' : 'なし'}／放送される英語 ${x.daihon ? 'あり' : 'なし ' + (x.daihonError || '')}（${ms(t)} ms）／音声ページ ${f3.audio || 'なし'}`);
      } catch (e) { add('英語2023 1番（リスニング）', false, e.message); }
    }

    /* v10：講習テキスト 英語マスター3β */
    const b3 = list.problems.filter(p => p.mat === 'ZE3B' && p.sec === 'H');
    const b3Sub = b3.reduce((a, p) => a + (p.sub || 1), 0), b3Lv = b3.filter(p => Array.isArray(p.subLv) && p.subLv.length === p.sub).length;
    add('3β 本冊', b3.length === 354 && new Set(b3.map(p => p.unit)).size === 24 && b3Sub === 1446 && b3Lv === 354,
      `${b3.length} 問・${new Set(b3.map(p => p.unit)).size} 課・小問 ${b3Sub}・小問レベルあり ${b3Lv}（354問・24課・小問1446ならそろっています）`);
    const mi = (list.matImages || []).filter(x => x.mat === 'ZE3B');
    add('3β のポイント・資料', mi.length === 20, `ポイント ${mi.filter(x => x.kind === 'ポイント').length}・資料 ${mi.filter(x => x.kind === '資料').length}（16・4）`);
    const enOrd = list.materials.filter(m => m.subject === '英語').sort((a, b) => a.order - b.order).map(m => m.mat);
    add('英語の並び順', enOrd.slice(0, 3).join(',') === 'ZE3B,ZE24,ZE23', enOrd.join(' → '));
    if (b3.length) {
      t = t0();
      try { const j = await api('getMatImage', { mat: 'ZE3B', sec: 'H', kind: 'ポイント', no: 1 }); add('3β 1課のポイント', !!j.image, `とどきました（${ms(t)} ms）`); }
      catch (e) { add('3β 1課のポイント', false, e.message); }
    }

    /* v11：理科 全国精選2025 */
    const r5 = list.problems.filter(p => p.mat === 'ZR25' && p.sec === 'H');
    const r5Sub = r5.reduce((a, p) => a + (p.sub || 1), 0);
    const r5B = r5.filter(p => typeof abOf === 'function' && abOf(p) === 'B問題').length;
    add('理科 全国精選2025 本冊', r5.length === 136 && new Set(r5.map(p => p.unit)).size === 14 && r5Sub === 394 && !r5.some(p => p.level),
      `${r5.length} 問・${new Set(r5.map(p => p.unit)).size} 単元・小問 ${r5Sub}・レベル ${r5.some(p => p.level) ? 'あり' : 'なし'}・B問題 ${r5B}（136問・14単元・小問394・レベルなし ならそろっています）`);
    const mr = list.materials.find(m => m.mat === 'ZR25');
    add('理科の教材', !!mr && mr.subject === '理科', mr ? `教科 ${mr.subject}・${mr.matName} ＞ ${mr.secName}・${mr.source}` : '教材シートにありません');
    const rIds = r5.filter(p => p.no === 1 || p.no === 136).map(p => p.id);
    if (rIds.length) {
      t = t0();
      try {
        rIds.forEach(id => { if (!IMG.get(id)) IMGERR.delete(id); });
        await loadImages(rIds); const a = await api('getAnswers', { ids: rIds });
        const ok = rIds.every(id => IMG.get(id)) && a.answers.length === rIds.length && a.answers.every(x => x.kaisetsu);
        add('理科 1番・136番の画像', ok, rIds.map(id => `${id}：問題 ${IMG.get(id) ? 'あり' : 'なし（' + (IMGERR.get(id) || '') + '）'}・答えと解説 ${(a.answers.find(x => x.id === id) || {}).kaisetsu ? 'あり' : 'なし'}`).join(' ／ ') + `（${ms(t)} ms）`);
      } catch (e) { add('理科 1番・136番の画像', false, e.message); }
    }

    /* v12：社会 全国精選2025 */
    const c5 = list.problems.filter(p => p.mat === 'ZC25' && p.sec === 'H');
    const c5Sub = c5.reduce((a, p) => a + (p.sub || 1), 0);
    add('社会 全国精選2025 本冊', c5.length === 135 && new Set(c5.map(p => p.unit)).size === 19 && c5Sub === 263 && !c5.some(p => p.level),
      `${c5.length} 問・${new Set(c5.map(p => p.unit)).size} 単元・小問 ${c5Sub}・レベル ${c5.some(p => p.level) ? 'あり' : 'なし'}（135問・19単元・小問263・レベルなし ならそろっています）`);
    const mc = list.materials.find(m => m.mat === 'ZC25');
    add('社会の教材', !!mc && mc.subject === '社会', mc ? `教科 ${mc.subject}・${mc.matName} ＞ ${mc.secName}・${mc.source}` : '教材シートにありません');
    const cIds = c5.filter(p => p.no === 1 || p.no === 135).map(p => p.id).concat(list.problems.filter(p => p.id === 'ZS25-H-195' || p.id === 'ZE3B-H-045').map(p => p.id));
    if (cIds.length) {
      t = t0();
      try {
        cIds.forEach(id => { if (!IMG.get(id)) IMGERR.delete(id); });
        await loadImages(cIds); const a = await api('getAnswers', { ids: cIds });
        const ok = cIds.every(id => IMG.get(id)) && a.answers.length === cIds.length && a.answers.every(x => x.kaisetsu);
        add('社会 1番・135番と差しかえた画像', ok, cIds.map(id => `${id}：問題 ${IMG.get(id) ? 'あり' : 'なし（' + (IMGERR.get(id) || '') + '）'}・答えと解説 ${(a.answers.find(x => x.id === id) || {}).kaisetsu ? 'あり' : 'なし'}`).join(' ／ ') + `（${ms(t)} ms）`);
      } catch (e) { add('社会 1番・135番と差しかえた画像', false, e.message); }
    }

    /* v13：県模試2025 第4回 */
    const km = list.problems.filter(p => p.mat === 'KM25');
    const kmSec = k => km.filter(p => p.sec === '4' + k), kmPts = k => kmSec(k).reduce((a, p) => a + (p.subPts || []).reduce((x, y) => x + y, 0), 0);
    const kmWant = { K: [5, 34, 50], S: [6, 32, 50], E: [5, 31, 50], R: [7, 55, 55], C: [6, 46, 50] };
    add('県模試2025 第4回', Object.keys(kmWant).every(k => kmSec(k).length === kmWant[k][0] && kmSec(k).reduce((a, p) => a + p.sub, 0) === kmWant[k][1] && kmPts(k) === kmWant[k][2]) && km.filter(p => p.sec.charAt(0) === '4' && p.sel).length === 3,
      Object.keys(kmWant).map(k => `${k} ${kmSec(k).length}問・小問${kmSec(k).reduce((a, p) => a + p.sub, 0)}・${kmPts(k)}点`).join(' ／ ') + `・選択 ${km.filter(p => p.sec.charAt(0) === '4' && p.sel).length}（理科は 5〜7 から2題で50点）`);
    const kmMats = list.materials.filter(m => m.mat === 'KM25');
    add('県模試の教科', [...new Set(kmMats.map(m => m.subject))].sort().join() === ['国語', '数学', '英語', '理科', '社会'].sort().join(), kmMats.map(m => `${m.sec}:${m.subject}`).join(' ') + `・${kmMats[0] ? kmMats[0].secName + '・' + kmMats[0].source : ''}`);
    const ks = (list.matImages || []).filter(x => x.mat === 'KM25' && x.kind === '解答用紙');
    add('県模試の解答用紙', ks.length === 11, `${ks.length} 枚（第4回 国語・数学・英語・社会 各1、理科 2 で 6 ＋ 第5回 5教科 各1 で 5 ＝ 11）`);
    /* v16：県模試2025 第5回 */
    const k5 = k => km.filter(p => p.sec === '5' + k), k5Pts = k => k5(k).reduce((a, p) => a + (p.subPts || []).reduce((x, y) => x + y, 0), 0);
    const k5Want = { K: [5, 36, 50], S: [6, 32, 50], E: [5, 31, 50], R: [8, 47, 55], C: [6, 44, 50] };
    const k5Sel = km.filter(p => p.sec === '5R' && p.sel);
    const k5Mat = list.materials.find(m => m.mat === 'KM25' && m.sec === '5K');
    add('県模試2025 第5回', Object.keys(k5Want).every(k => k5(k).length === k5Want[k][0] && k5(k).reduce((a, p) => a + p.sub, 0) === k5Want[k][1] && k5Pts(k) === k5Want[k][2]) && k5Sel.length === 4 && k5Sel.every(p => /3\s*題/.test(p.sel)) && !!k5Mat && k5Mat.secName === '第5回（1月11日）',
      Object.keys(k5Want).map(k => `${k} ${k5(k).length}問・小問${k5(k).reduce((a, p) => a + p.sub, 0)}・${k5Pts(k)}点`).join(' ／ ') + `・理科の選択 ${k5Sel.length}問「${k5Sel[0] ? k5Sel[0].sel : 'なし'}」（5〜8 から3題で50点）・${k5Mat ? k5Mat.secName : 'セクションなし'}`);
    /* v17：大予想模試2025 第1回（目標点で解き直しを選ぶ） */
    const dy = list.problems.filter(p => p.mat === 'DY25'), dyS = k => dy.filter(p => p.sec === '1' + k);
    const dyWant = { K: [5, 35, 50, '18,14,3'], S: [6, 28, 50, '15,10,3'], E: [4, 20, 38, '1,13,6'], C: [6, 47, 50, '17,29,1'] };
    const dyLv = k => [1, 2, 3].map(n => dyS(k).reduce((a, p) => a + (p.subLv || []).filter(v => v === n).length, 0)).join(',');
    const dyPts = k => dyS(k).reduce((a, p) => a + (p.subPts || []).reduce((x, y) => x + y, 0), 0);
    const dyMat = list.materials.find(m => m.mat === 'DY25' && m.sec === '1K');
    add('大予想模試2025 第1回', Object.keys(dyWant).every(k => dyS(k).length === dyWant[k][0] && dyS(k).reduce((a, p) => a + p.sub, 0) === dyWant[k][1] && dyPts(k) === dyWant[k][2] && dyLv(k) === dyWant[k][3]) && !dy.some(p => p.subPos) && !!dyMat && dyMat.secName === '第1回',
      Object.keys(dyWant).map(k => `${k} ${dyS(k).length}問・小問${dyS(k).reduce((a, p) => a + p.sub, 0)}・${dyPts(k)}点・A,B,C=${dyLv(k)}`).join(' ／ ') + `（国語 5問35・数学 6問28・英語 4問20（38点）・社会 6問47、A,B,C は ${Object.values(dyWant).map(x => x[3]).join(' / ')}）・${dyMat ? dyMat.matName + ' ' + dyMat.secName : 'セクションなし'}`);
    { const need = ['isTgt', 'tgtOn', 'myTgt', 'tgtButtons', 'vTgtPick', 'tgtLabel'];
      const miss = need.filter(n => { try { return typeof eval(n) !== 'function'; } catch (e) { return true; } });
      let ok = miss.length === 0 && typeof TARGET_MATS !== 'undefined' && TARGET_MATS.includes('DY25');
      add('目標点の仕組み', ok, ok ? `${need.length} 個そろっています（目標 20点＝A・30点＝A,B・40点＝A,B,C）` : 'ありません：' + (miss.join('・') || 'TARGET_MATS')); }
    if (dy.length) {
      t = t0();
      try {
        const ids = ['DY25-1K-003', 'DY25-1S-002', 'DY25-1E-002', 'DY25-1C-006'];
        ids.forEach(id => { if (!IMG.get(id)) IMGERR.delete(id); });
        await loadImages(ids); const a = await api('getAnswers', { ids });
        add('大予想模試の画像', ids.every(id => IMG.get(id)) && a.answers.every(x => x.kaisetsu), `国語3・数学2・英語2・社会6 の問題 ${ids.filter(id => IMG.get(id)).length}/4・答えと解説 ${a.answers.filter(x => x.kaisetsu).length}/4（${ms(t)} ms）`);
      } catch (e) { add('大予想模試の画像', false, e.message); }
    }
    /* v18：大予想模試2025 第2回 */
    { const d2 = k => dy.filter(p => p.sec === '2' + k), sum = (a, f) => a.reduce((x, p) => x + f(p), 0);
      const w2 = { K: [5, 36, 50, '16,16,4'], S: [6, 31, 50, '14,13,4'], E: [4, 19, 38, '8,7,4'], R: [4, 42, 50, '21,16,5'], C: [6, 47, 50, '18,21,8'] };
      const lv2 = k => [1, 2, 3].map(n => sum(d2(k), p => (p.subLv || []).filter(v => v === n).length)).join(','), pt2 = k => sum(d2(k), p => (p.subPts || []).reduce((x, y) => x + y, 0));
      const m2 = list.materials.filter(m => m.mat === 'DY25' && /^2/.test(m.sec)), s2 = (list.matImages || []).filter(x => x.mat === 'DY25' && /^2/.test(x.sec) && x.kind === '解答用紙');
      add('大予想模試2025 第2回', Object.keys(w2).every(k => d2(k).length === w2[k][0] && sum(d2(k), p => p.sub) === w2[k][1] && pt2(k) === w2[k][2] && lv2(k) === w2[k][3]) && m2.length === 5 && m2.every(m => m.secName === '第2回') && s2.length === 5,
        Object.keys(w2).map(k => `${k} ${d2(k).length}問・小問${sum(d2(k), p => p.sub)}・${pt2(k)}点・A,B,C=${lv2(k)}`).join(' ／ ') + `（正しい A,B,C は ${Object.values(w2).map(x => x[3]).join(' / ')}）・教科 ${m2.length}/5・解答用紙 ${s2.length}/5`);
      if (d2('K').length) {
        t = t0();
        try {
          const ids = ['DY25-2K-003', 'DY25-2S-002', 'DY25-2E-004', 'DY25-2R-001', 'DY25-2C-006'];
          ids.forEach(id => { if (!IMG.get(id)) IMGERR.delete(id); });
          await loadImages(ids); const a = await api('getAnswers', { ids }), j = await api('getMatImage', { mat: 'DY25', sec: '2R', kind: '解答用紙', no: 1 });
          add('大予想模試 第2回の画像', ids.every(id => IMG.get(id)) && a.answers.length === 5 && a.answers.every(x => x.kaisetsu) && !!j.image, `5教科の問題 ${ids.filter(id => IMG.get(id)).length}/5・答えと解説 ${a.answers.filter(x => x.kaisetsu).length}/5・理科の解答用紙 ${j.image ? 'あり' : 'なし'}（${ms(t)} ms）`);
        } catch (e) { add('大予想模試 第2回の画像', false, e.message); }
      } }
    const ke = km.find(p => p.id === 'KM25-4E-001'), ke5 = km.find(p => p.id === 'KM25-5E-001');
    add('県模試 英語のリスニング', !!ke && ke.audio === 'https://www.kumazemi.jp/kenmoshi/' && !!ke5 && ke5.audio === 'https://www.kumazemi.jp/kenmoshi/', `第4回 ${ke ? ke.audio || 'ページなし' : '問題がありません'}／第5回 ${ke5 ? ke5.audio || 'ページなし' : '問題がありません'}`);
    if (km.length) {
      t = t0();
      try {
        const ids = ['KM25-4K-002', 'KM25-4E-001', 'KM25-5S-002', 'KM25-5E-001'];
        ids.forEach(id => { if (!IMG.get(id)) IMGERR.delete(id); });
        await loadImages(ids); const a = await api('getAnswers', { ids });
        const j = await api('getMatImage', { mat: 'KM25', sec: '4R', kind: '解答用紙', no: 2 });
        const e1 = a.answers.find(x => x.id === 'KM25-4E-001') || {}, e5 = a.answers.find(x => x.id === 'KM25-5E-001') || {};
        const j5 = await api('getMatImage', { mat: 'KM25', sec: '5R', kind: '解答用紙', no: 1 });
        add('県模試の画像', ids.every(id => IMG.get(id)) && a.answers.every(x => x.kaisetsu) && !!e1.daihon && !!e5.daihon && !!j.image && !!j5.image, `第4回 国語2・英語1／第5回 数学2・英語1 の問題 ${ids.filter(id => IMG.get(id)).length}/4・答え ${a.answers.filter(x => x.kaisetsu).length}/4・放送文 第4回 ${e1.daihon ? 'あり' : 'なし'}・第5回 ${e5.daihon ? 'あり' : 'なし'}・理科の解答用紙 第4回2 ${j.image ? 'あり' : 'なし'}・第5回 ${j5.image ? 'あり' : 'なし'}（${ms(t)} ms）`);
      } catch (e) { add('県模試の画像', false, e.message); }
    }
    if (role === 'student') {
      try { const r = await api('getResults'); add('本番の記録', Array.isArray(r.exams), `この生徒の本番の記録 ${Array.isArray(r.exams) ? r.exams.length + ' 回' : '返ってきません（GAS が v10 か確かめてください）'}`); } catch (e) { add('本番の記録', false, e.message); }
    }

    const u3 = h.filter(p => p.no >= 26 && p.no <= 30).map(p => p.id);
    if (u3.length) {
      u3.forEach(id => { if (!IMG.get(id)) IMGERR.delete(id); });
      t = t0();
      await loadImages(u3);
      const bad = u3.filter(id => !IMG.get(id));
      add('本冊 26〜30番の画像', !bad.length, bad.length ? bad.map(id => `${id}：${IMGERR.get(id) || '理由不明'}`).join(' ／ ') : `${u3.length} 問とどきました（${ms(t)} ms）`);
    }

    const ids = k.filter(p => p.pref === 43).map(p => p.id);
    if (ids.length) {
      const had = ids.filter(id => IMG.has(id)).length;
      t = t0();
      try {
        await loadImages(ids);
        add('熊本県の問題用紙（1回目）', true, `${ids.length} 問の画像：${ms(t)} ms${had ? `（${had} 問はすでに置き場にありました）` : ''}`);
        t = t0(); await loadImages(ids); const m2 = ms(t);
        add('問題用紙（2回目・通信なし）', m2 < 50, `${m2} ms`);
      } catch (e) { add('熊本県の問題用紙', false, e.message); }
      t = t0();
      try {
        const a = await api('getAnswers', { ids });
        const ai = a.answers.filter(x => x.ai).length, kai = a.answers.filter(x => x.kaisetsu).length;
        add('答え合わせ（答え・解説）', a.answers.length === ids.length && a.answers.every(x => x.latex), `${a.answers.length} 問：答え ${a.answers.filter(x => x.latex).length}・AI解説 ${ai}・教材の解説 ${kai}（${ms(t)} ms）`);
      } catch (e) { add('答え合わせ（答え・解説）', false, e.message); }
      const n1 = await raw({ action: 'getAnswers', classCode: S.classCode, ids: [ids[0]] });
      add('ログインなしでは答えを返さない', n1.status !== 'ok', n1.message || '返してしまいました');
      const n2 = await raw({ action: 'getProblems', classCode: S.classCode, ids: [ids[0]] });
      add('ログインなしでは画像を返さない', n2.status !== 'ok', n2.message || '返してしまいました');
    } else add('熊本県の問題', false, '熊本県の問題が見つかりません（画像か答えがまだ？）');

    // v15：問題用紙を開く・読みこむ・時間をはかる仕組みがそろっているか（1つでもないと、押しても問題用紙が開かない）
    { const need = ['openSet', 'startLoad', 'elapsed', 'tick', 'loadImages', 'loadAnswers', 'leaveSet', 'checkAnswers', 'saveSet', 'flush', 'render', 'vSet'];
      const miss = need.filter(n => { try { return typeof eval(n) !== 'function'; } catch (e) { return true; } });
      add('問題用紙を開く仕組み', miss.length === 0, miss.length ? 'ありません：' + miss.join('・') : need.length + ' 個そろっています'); }
    // v14：生徒番号の先頭の0をそろえる決まり（画面の sidKey）と、この端末に残っている記録（ほかの生徒の分も。番号は下3けただけ）
    add('生徒番号の先頭の0', typeof sidKey === 'function' && sidKey('001234567') === sidKey('1234567') && sidKey('1234567') !== sidKey('12345670'),
      typeof sidKey === 'function' ? '001234567 と 1234567 を同じ生徒として扱います' : 'sidKey がありません（index.html が v14 か確かめてください）');
    if (typeof unsent === 'function') {
      const u = unsent(), ks = Object.keys(u);
      add('この端末に残っている記録（全員）', null, ks.length ? ks.map(k => `生徒番号 …${String(u[k].sid).slice(-3)}：◯△☓ ${u[k].judge}件・本番 ${u[k].exam}件`).join('、') + '（その生徒番号でログインすると送られます）' : 'なし');
    }

    if (role === 'student') {
      t = t0();
      const r = await api('getResults');
      add('自分の記録', true, `${Object.keys(r.results).length} 問の記録（${ms(t)} ms）`);
      const adm = await raw({ action: 'adminProblems', classCode: S.classCode, token: S.auth.token });
      add('生徒は教室長の操作を使えない', adm.status !== 'ok', adm.message || '使えてしまいました');
      const lv = lsGet(LEVELS_KEY + ':' + S.auth.studentId) || {};
      add('選んだレベル（この端末）', null, Object.keys(lv).length ? Object.entries(lv).map(([k, v]) => `${k}：${v || 'なし'}`).join('、') : 'まだ選んでいません（本冊を開くと選ぶ画面が出ます）');
      // v14：先頭の0がちがう番号も、自分の記録として数える
      const mine = r0 => typeof sidKey === 'function' ? sidKey(r0.sid) === sidKey(S.auth.studentId) : r0.sid === S.auth.studentId;
      const pj = (lsGet(PENDING_KEY) || []).filter(mine).length, pe = (lsGet(EXAM_KEY) || []).filter(mine).length;
      add('送れていない記録（自分）', pj + pe === 0, pj + pe ? `◯△☓ ${pj} 件・本番の点数 ${pe} 件が端末に残っています（画面の「今すぐ送る」で送れます。ブラウザのデータは消さないでください）` : 'なし');
    } else {
      t = t0();
      const a = await api('adminProblems');
      const c = f => a.problems.filter(f).length;
      add('教室長の問題一覧', c(p => p.ready) === 416 + 241 + 229 + 107 + 110 + 354 + 136 + 135 + 29 + 30 + 21 + 25, `（これまでの 1808 ＋ 大予想模試 第2回 25 ＝ 1833 なら全部）登録 ${a.problems.length}／生徒に出る ${c(p => p.ready)}／問題画像 ${c(p => p.hasImage)}／教材の解説 ${c(p => p.hasKaisetsu)}／AI解説 ${c(p => p.hasAI)}（${ms(t)} ms）`);
      add('英語の台本・マーク', c(p => p.hasDaihon) === 29 && c(p => p.mat === 'ZE24' && p.mark) === 43 && c(p => p.mat === 'ZE23' && p.mark) === 66, `台本の画像 ${c(p => p.hasDaihon)}（14 + 13 + 県模試 第4回 1 + 第5回 1 = 29）／マークのある問題 2024 ${c(p => p.mat === 'ZE24' && p.mark)}（43）・2023 ${c(p => p.mat === 'ZE23' && p.mark)}（66）`);
      try { t = t0(); const st = await api('adminStudents'); add('生徒の様子', true, `${st.students.length} 人（${ms(t)} ms）`); } catch (e) { add('生徒の様子', false, e.message); }
      add('試作の行', !a.oldRows, a.oldRows ? `${a.oldRows} 行残っています（resetTrial を実行してください）` : '残っていません');
      const notReady = a.problems.filter(p => !p.ready).map(p => p.id);
      add('生徒に出ない問題', null, notReady.length ? notReady.slice(0, 15).join('、') + (notReady.length > 15 ? ` ほか ${notReady.length - 15} 問` : '') : 'なし');
    }

    add('数式（KaTeX）', !!window.katex, window.katex ? `v${katex.version}` : '読みこめていません（cdnjs につながらない？）');
    t = t0();
    for (let i = 0; i < 10; i++) render();
    const rm = ms(t) / 10;
    add('画面の描きかえ', rm < 80, `1回 ${rm.toFixed(1)} ms`);
  } catch (e) {
    add('スクリプト', false, e.message);
  }
  console.table(R);
  const ng = R.filter(r => r.結果 === 'NG').length;
  console.log(ng ? `NG が ${ng} 件あります。表を教室長に見せてください。` : 'すべて OK です。');
})();
