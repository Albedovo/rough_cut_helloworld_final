// What the wizard's choices turn into.
// 1) needLines(): the short "key=value" requirements the AI reads (kept compact to save tokens).
// 2) applyDefaults(): the settings that are the same every time (volumes, subtitle look, pause trimming, beat sync)
//    are written by this code after the AI answers, so the AI does not have to be told about them or write them.
// Add a wizard option = add one row to NEED (and, if it fixes a cutlist field, one entry to DEFAULTS).
(function (root) {
  'use strict';
  const STYLE_NAME = { koubo: '口播干货', pov: '第一人称体验', vlog: 'Vlog 卡点', other: '其他（按用户描述）' };
  const ASPECT_NAME = { '9:16': '竖屏9:16', '16:9': '横屏16:9' };

  // Each row: [key, (setup, extra) => value]; a row with an empty value is left out.
  const NEED = [
    ['类型', (s) => STYLE_NAME[s.style]],
    ['时长', (s) => '约' + (s.target || 60) + '秒（±30）'],
    ['画幅', (s) => ASPECT_NAME[s.aspect] || '跟随素材'],
    ['主题', (s) => (s.style === 'vlog' ? s.theme || '未填' : '')],
    ['音乐情绪', (s) => (s.style === 'vlog' ? (s.mood && s.mood !== 'auto' ? s.mood : '按主题选') : '')],
    ['参考视频', (s, x) => x.tplNote || ''],
    // always last: what the user typed wins over everything above
    ['用户补充（最高优先，与上文冲突时以此为准）', (s) => (s.other && s.other.text) || ''],
  ];
  function needLines(s, extra) {
    const x = extra || {};
    return NEED.map(([k, f]) => { const v = f(s, x); return v ? k + '=' + v : ''; }).filter(Boolean);
  }

  // Fixed cutlist fields per style (the values the three presets used to ask the AI to copy).
  const DEFAULTS = {
    koubo: { subtitles: true, clip_volume: 1, tighten: { enabled: true, gap: 0.35, pad: 0.08 }, subtitle_style: { size: 7, y: -0.55, color: [1, 1, 1], border: true, bold: true }, music: { volume: 0.12, fade_in: 1, fade_out: 2 } },
    pov: { subtitles: true, clip_volume: 1, tighten: { enabled: false }, subtitle_style: { size: 6, y: -0.6, border: true }, music: { volume: 0.2, fade_in: 0.5, fade_out: 2 } },
    vlog: { subtitles: false, clip_volume: 0, beat_sync: { every: 2, start: 'downbeat' }, music: { volume: 0.9, fade_out: 1.5 } },
    other: { subtitles: true, clip_volume: 1, tighten: { enabled: true, gap: 0.4, pad: 0.1 }, subtitle_style: { size: 7, y: -0.55, bold: true }, music: { volume: 0.2, fade_in: 1, fade_out: 2 } },
  };
  function applyDefaults(cut, s) {
    const d = DEFAULTS[s.style] || DEFAULTS.other;
    cut.fill = true;
    cut.subtitles = d.subtitles;
    cut.clip_volume = d.clip_volume;
    ['tighten', 'subtitle_style', 'beat_sync'].forEach((k) => { if (d[k]) cut[k] = JSON.parse(JSON.stringify(d[k])); else delete cut[k]; });
    if (s.style === 'vlog') cut.max_duration = (s.target || 60) + 15; else delete cut.max_duration;
    (cut.music || []).forEach((m) => Object.assign(m, d.music));
    return cut;
  }

  const api = { needLines, applyDefaults, STYLE_NAME, DEFAULTS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.PLAN = api;
})(typeof window !== 'undefined' ? window : this);
