// What the wizard's choices turn into. Everything about a choice lives in one row of a table below:
//   - how it is drawn in the wizard (zh / en label),
//   - the short text the AI reads for it (p),
//   - the cutlist fields the code sets after the AI answers (cut), so the AI is never asked to write them.
// To add an option: add a row here; the wizard draws it and the prompt picks it up.
(function (root) {
  'use strict';
  const C = (id, zh, en, p, cut) => ({ id, zh, en, p: p || '', cut: cut || null });

  // ---------- choices shared by every structure ----------
  const OPTS = {
    platform: { zh: '发布到', en: 'Post to', def: '', key: '平台', choices: [
      C('', '不指定', 'Any'),
      C('douyin', '抖音', 'Douyin', '抖音（竖屏短视频）', { aspect: '9:16', target: 30 }),
      C('xhs', '小红书', 'Xiaohongshu', '小红书（竖屏，重画面质感）', { aspect: '9:16', target: 60 }),
      C('wechat', '视频号', 'WeChat Channels', '视频号', { aspect: '9:16', target: 60 }),
      C('bili', 'B 站', 'Bilibili', 'B站（横屏）', { aspect: '16:9', target: 90 }),
      C('yt', 'YouTube', 'YouTube', 'YouTube（横屏）', { aspect: '16:9', target: 90 }),
    ] },
    genre: { zh: '题材', en: 'Subject', def: 'auto', key: '题材', choices: [
      C('auto', '自动识别', 'Auto'), C('food', '美食', 'Food', '美食'), C('travel', '旅行', 'Travel', '旅行'), C('pet', '宠物', 'Pets', '宠物'),
      C('product', '产品数码', 'Products', '产品数码'), C('daily', '日常', 'Daily life', '日常生活'), C('event', '活动聚会', 'Events', '活动聚会'), C('sport', '运动', 'Sports', '运动'),
    ] },
    mood: { zh: '情绪（最多选 2 个）', en: 'Mood (up to 2)', multi: 2, key: '情绪', choices: [
      C('happy', '欢快', 'Happy', '欢快'), C('calm', '治愈', 'Calm', '治愈'), C('hype', '热血', 'Hype', '热血'),
      C('classy', '高级感', 'Classy', '高级感'), C('funny', '搞笑', 'Funny', '搞笑'), C('warm', '温情', 'Warm', '温情'),
    ] },
    pace: { zh: '节奏', en: 'Pace', def: 'mid', key: '节奏', choices: [
      C('slow', '舒缓', 'Slow', '舒缓，单镜头3–4秒'), C('mid', '适中', 'Medium', '适中，单镜头2–3秒'), C('fast', '快切', 'Fast', '快切，单镜头1–2秒'),
    ] },
    sound: { zh: '声音', en: 'Sound', key: '声音', choices: [
      C('both', '原声 + 配乐', 'Original + music', '保留原声并配低音量音乐'),
      C('music', '仅配乐', 'Music only', '静音原声，只放音乐', { clip_volume: 0, _musicVol: 0.8 }),
      C('orig', '仅原声', 'Original only', '只保留原声，不配乐', { clip_volume: 1, _music: false }),
    ] },
    hook: { zh: '开头', en: 'Opening', def: 'shot', key: '开头', choices: [
      C('shot', '最抓人的画面', 'Strongest shot', '前3秒用最抓人的画面'), C('point', '结论先行', 'Lead with the point', '前3秒先说结论'),
      C('ask', '提问', 'A question', '前3秒用提问开场'), C('title', '标题卡', 'Title card', '前2秒大标题卡'), C('none', '不特别处理', 'None'),
    ] },
    energy: { zh: '音乐能量', en: 'Music energy', def: 'auto', key: '音乐能量', choices: [
      C('auto', '自动', 'Auto'), C('low', '低', 'Low', '低'), C('mid', '中', 'Medium', '中'), C('high', '高', 'High', '高'),
    ] },
    // subtitles: the code writes and translates them, so these add nothing to the prompt
    subs: { zh: '字幕', en: 'Subtitles', key: '字幕', choices: [C('on', '开', 'On'), C('off', '关', 'Off')] },
    sublang: { zh: '字幕语言', en: 'Subtitle language', def: 'orig', key: '字幕语言', choices: [
      C('orig', '原文', 'As spoken'), C('zh', '仅中文', 'Chinese'), C('en', '仅英文', 'English'), C('bi', '中英双语', 'Chinese + English'),
    ] },
    speechlang: { zh: '说话语言', en: 'Spoken language', def: 'zh', key: '说话语言', choices: [C('zh', '中文', 'Chinese'), C('en', 'English', 'English'), C('auto', '自动识别', 'Auto')] },
  };

  // ---------- the five structures ----------
  // flags: speech = transcribe, visual = look at the footage, beat = cut on the music beats.
  // rules: the few lines of how-to-pick the AI reads. defaults: cutlist fields the code always writes for this structure.
  const STRUCT = {
    talk: {
      zh: '口播观点', en: 'Talking head', dzh: '开头放钩子，去口头禅和停顿，校对字幕。', den: 'Hook first, cut filler words and pauses, proofread captions.',
      flags: { speech: true, visual: false, beat: false }, sound: 'both',
      rules: ['先找一个核心观点，标题围绕它。', '结构：钩子 → 2～3 个要点 → 一句话总结。', '删：寒暄开场、口头禅、重复、说错重说的前一遍、跑题；留：论点、例子、数字、行动建议。', '每个片段内不切断半句话，可调整顺序。', '字幕要校对：专业名词、数字、人名用 subtitle_overrides 改正。', '内容撑不起目标时长就如实偏短，不要硬凑。'],
      defaults: { subtitles: true, clip_volume: 1, tighten: { enabled: true, gap: 0.35, pad: 0.08 }, subtitle_style: { size: 7, y: -0.55, color: [1, 1, 1], border: true, bold: true }, music: { volume: 0.12, fade_in: 1, fade_out: 2 } },
      sub: [
        { key: 'pause', zh: '去停顿', en: 'Trim pauses', def: 'mid', choices: [C('loose', '松', 'Light', '', { tighten: { gap: 0.5 } }), C('mid', '中', 'Medium'), C('tight', '紧', 'Tight', '', { tighten: { gap: 0.2 } })] },
        { key: 'cta', zh: '结尾', en: 'Ending', def: 'sum', choices: [C('sum', '一句话总结', 'One-line summary', '结尾一句话总结'), C('cta', '加行动号召', 'Call to action', '结尾加一句行动号召（关注/点赞）'), C('cut', '干净收尾', 'Clean cut', '结尾不加套话')] },
      ],
    },
    tutorial: {
      zh: '教程步骤', en: 'Tutorial', dzh: '成品一眼，再按步骤讲，每步一个短标题。', den: 'Show the result, then step by step with short titles.',
      flags: { speech: true, visual: true, beat: false }, sound: 'both',
      rules: ['结构：成品或结果一眼 → 步骤 1…N → 小结。', '每步只留关键操作和讲解，去掉重复、等待、失误。', '讲解的整句保留，用 lines 指定。'],
      defaults: { subtitles: true, clip_volume: 1, tighten: { enabled: true, gap: 0.4, pad: 0.1 }, subtitle_style: { size: 7, y: -0.55, border: true, bold: true }, music: { volume: 0.12, fade_in: 1, fade_out: 2 } },
      sub: [
        { key: 'steps', zh: '步骤标题', en: 'Step titles', def: 'on', choices: [C('on', '加编号标题', 'Numbered titles', '每一步用 texts 加编号短标题（≤8字，在该步开始前0.3秒出现）'), C('off', '不加', 'None', '不加步骤标题')] },
        { key: 'pause', zh: '去停顿', en: 'Trim pauses', def: 'mid', choices: [C('loose', '松', 'Light', '', { tighten: { gap: 0.5 } }), C('mid', '中', 'Medium'), C('tight', '紧', 'Tight', '', { tighten: { gap: 0.2 } })] },
      ],
    },
    review: {
      zh: '种草测评', en: 'Review', dzh: '场景引入，产品亮点，给出结论。', den: 'Set the scene, show the highlights, end with a verdict.',
      flags: { speech: true, visual: true, beat: false }, sound: 'both',
      rules: ['结构：痛点或场景 → 产品第一眼 → 2～3 个使用亮点 → 结论。', '优先产品特写、使用中的画面和有人声评价的片刻，评价整句保留。', '去掉夸张的硬广套话。'],
      defaults: { subtitles: true, clip_volume: 1, tighten: { enabled: true, gap: 0.35, pad: 0.08 }, subtitle_style: { size: 7, y: -0.55, border: true, bold: true }, music: { volume: 0.15, fade_in: 1, fade_out: 2 } },
      sub: [
        { key: 'cons', zh: '优缺点', en: 'Pros and cons', def: 'off', choices: [C('off', '不单独讲', 'No', ''), C('on', '各留一句', 'One each', '结论前各留一句优点和缺点')] },
        { key: 'cta', zh: '结尾', en: 'Ending', def: 'sum', choices: [C('sum', '给结论', 'Verdict', '结尾给一句明确结论'), C('cta', '加行动号召', 'Call to action', '结尾给结论后加一句行动号召')] },
      ],
    },
    story: {
      zh: '体验流程', en: 'Experience', dzh: '按过程讲一次经历，保留现场感。', den: 'Tell one experience in order, keep the live feel.',
      flags: { speech: true, visual: true, beat: false }, sound: 'both',
      rules: ['讲一个体验过程：出发或进入 → 第一眼 → 2～4 个亮点 → 高潮 → 收尾。', '优先：loud 高（现场惊叹）、画面有明显变化、有人声反应的片刻；避免 sharp 很低（糊/晃）、bright 很低（太黑）、连续相似的走路画面（最多留1～2秒）。', '单个片段 1.5～4 秒为主；人声反应要整句保留，用 lines 指定。'],
      defaults: { subtitles: true, clip_volume: 1, tighten: { enabled: false }, subtitle_style: { size: 6, y: -0.6, border: true }, music: { volume: 0.2, fade_in: 0.5, fade_out: 2 } },
      sub: [
        { key: 'order', zh: '讲法', en: 'Telling', def: 'seq', choices: [C('seq', '顺叙', 'In order', '按时间顺序'), C('clock', '时间线标签', 'Time labels', '按时间顺序，换段时用 texts 加时间或地点小标签'), C('twist', '悬念开头', 'Suspense open', '开头先放最强画面，再回到起点按顺序讲')] },
      ],
    },
    beat: {
      zh: '卡点混剪', en: 'Beat-sync', dzh: '按音乐节拍切画面，按题材和情绪选曲。', den: 'Cuts land on the music beats; music picked by subject and mood.',
      flags: { speech: false, visual: true, beat: true }, sound: 'music',
      rules: ['先选曲：欢快、旅行选 110～130 BPM、能量中高；治愈、日常选 80～100 BPM、能量低中；热血、运动选 ≥128 BPM、能量高；曲长 ≥ 成片。', 'clips 用 {"scene":"S12","beats":N}；准备的片段要比需要的多，超出的由程序截断。', '选最好看的片刻：构图好、清晰、亮度正常、有动作；同一场景不连续，颜色和景别要变化。'],
      defaults: { subtitles: false, clip_volume: 0, beat_sync: { every: 2, start: 'downbeat' }, music: { volume: 0.9, fade_out: 1.5 } },
      sub: [
        { key: 'every', zh: '切换密度', en: 'Cut every', def: '2', choices: [C('1', '每 1 拍', '1 beat', '', { beat_sync: { every: 1 } }), C('2', '每 2 拍', '2 beats'), C('4', '每 4 拍', '4 beats', '', { beat_sync: { every: 4 } })] },
        { key: 'open', zh: '开场', en: 'Opening', def: 'wide', choices: [C('wide', '大景开场', 'Wide shot', '开场放 1 个大景（beats 4）'), C('fast', '直接快切', 'Straight in', '开场直接快切')] },
        { key: 'close', zh: '结尾', en: 'Ending', def: 'slow', choices: [C('slow', '收尾镜头', 'Slow close', '结尾放 1 个 4～8 拍的收尾镜头'), C('hard', '强拍结束', 'Hard stop', '在强拍上直接结束')] },
        { key: 'curve', zh: '节奏曲线', en: 'Rhythm', def: 'flat', choices: [C('flat', '匀速', 'Even'), C('rise', '先慢后快', 'Build up', '节奏逐渐加快：前段每段4拍，中段2拍，后段1拍')] },
      ],
    },
  };
  // setups saved before the five structures keep working
  const LEGACY = { koubo: 'talk', pov: 'story', vlog: 'beat', other: 'story' };
  const sid = (s) => (STRUCT[s && s.style] ? s.style : LEGACY[s && s.style] || null);
  const find = (arr, id) => arr.find((c) => c.id === id);

  // ---------- reading a setup ----------
  // s.o holds the common choices, s.sub the structure's own ones; anything not chosen takes its default.
  function pick(s, key) {
    const o = OPTS[key], v = (s.o || {})[key];
    if (o.multi) return Array.isArray(v) ? v : [];
    if (v != null) return v;
    const d = STRUCT[sid(s)] || STRUCT.talk;
    return key === 'sound' ? d.sound : key === 'subs' ? (d.defaults.subtitles ? 'on' : 'off') : o.def;
  }
  function subPick(s, d) { const v = (s.sub || {})[d.key]; return find(d.choices, v) ? v : d.def; }
  // speech = the structure picks lines by what is said, or subtitles are wanted; either way the speech must be transcribed
function flags(s) {
  const t = STRUCT[sid(s)] || STRUCT.story, f = t.flags, subs = pick(s, 'subs') === 'on';
  return { speech: f.speech || subs, visual: f.visual, beat: f.beat, music: pick(s, 'sound') !== 'orig', subs, sublang: pick(s, 'sublang'), lang: pick(s, 'speechlang') };
}
  const nameOf = (s, lang) => (STRUCT[sid(s)] || STRUCT.story)[lang === 'en' ? 'en' : 'zh'];

  // ---------- the prompt ----------
  // Short "key=value" lines. Only choices that say something are written.
  function needLines(s, extra) {
    const x = extra || {}, t = STRUCT[sid(s)], out = [];
    if (!t) return out;
    const add = (k, v) => { if (v) out.push(k + '=' + v); };
    add('类型', t.zh);
    add('时长', '约' + (s.target || 60) + '秒（±30）');
    add('画幅', { '9:16': '竖屏9:16', '16:9': '横屏16:9' }[s.aspect] || '跟随素材');
    Object.keys(OPTS).forEach((k) => {
      const o = OPTS[k];
      if (k === 'platform' || (k === 'pace' && t.flags.beat) || (k === 'hook' && t.flags.beat) || (k === 'energy' && pick(s, 'sound') === 'orig')) return;
      if (o.multi) add(o.key, pick(s, k).map((id) => (find(o.choices, id) || {}).p).filter(Boolean).join('、'));
      else add(o.key, (find(o.choices, pick(s, k)) || {}).p);
    });
    add('平台', (find(OPTS.platform.choices, pick(s, 'platform')) || {}).p);
    t.sub.forEach((d) => { const p = find(d.choices, subPick(s, d)).p; if (p) out.push('要求=' + p); });
    add('参考视频', x.tplNote);
    // always last: what the user typed wins over everything above
    add('用户补充（最高优先，与上文冲突时以此为准）', s.note || (s.other && s.other.text));
    return out;
  }
  const rulesText = (s) => ((STRUCT[sid(s)] || STRUCT.story).rules).map((r) => '- ' + r).join('\n');

  // ---------- after the AI answers ----------
  const clone = (o) => JSON.parse(JSON.stringify(o));
  function patch(cut, p, st) { // one level of merge: {tighten:{gap}} changes gap only
    Object.keys(p).forEach((k) => {
      if (k === 'aspect' || k === 'target') return;
      if (k[0] === '_') st[k] = p[k];
      else if (p[k] && typeof p[k] === 'object' && cut[k] && typeof cut[k] === 'object') Object.assign(cut[k], p[k]);
      else cut[k] = p[k];
    });
  }
  function applyDefaults(cut, s) {
    const t = STRUCT[sid(s)] || STRUCT.story, d = t.defaults, st = {};
    cut.fill = true;
    cut.subtitles = pick(s, 'subs') === 'on';
    cut.clip_volume = d.clip_volume;
    ['tighten', 'subtitle_style', 'beat_sync'].forEach((k) => { if (d[k]) cut[k] = clone(d[k]); else delete cut[k]; });
    if (t.flags.beat) cut.max_duration = (s.target || 60) + 15; else delete cut.max_duration;
    const snd = find(OPTS.sound.choices, pick(s, 'sound'));
    if (snd && snd.cut) patch(cut, snd.cut, st);
    t.sub.forEach((dd) => { const c = find(dd.choices, subPick(s, dd)); if (c && c.cut) patch(cut, c.cut, st); });
    if (st._music === false) delete cut.music;
    (cut.music || []).forEach((m) => { Object.assign(m, d.music); if (st._musicVol && m.volume < st._musicVol) m.volume = st._musicVol; });
    return cut;
  }

  const api = { OPTS, STRUCT, LEGACY, sid, pick, subPick, flags, nameOf, needLines, rulesText, applyDefaults };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.PLAN = api;
})(typeof window !== 'undefined' ? window : this);
