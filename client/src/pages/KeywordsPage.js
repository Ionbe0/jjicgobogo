import React, { useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Header from '../components/Header';

const THRESH = 0.8; // 화면에는 표시하지 않지만 필터에는 적용

function rgbToKoreanColorName(rgb = {}) {
  const r = Number(rgb.red || 0), g = Number(rgb.green || 0), b = Number(rgb.blue || 0);
  const dist = (R,G,B) => Math.hypot(r-R, g-G, b-B);
  const palette = [
    { name: '검정', rgb: [0,0,0] }, { name: '흰색', rgb: [255,255,255] }, { name: '회색', rgb: [128,128,128] },
    { name: '빨강', rgb: [220,20,60] }, { name: '주황', rgb: [255,140,0] }, { name: '노랑', rgb: [255,215,0] },
    { name: '초록', rgb: [34,139,34] }, { name: '파랑', rgb: [30,144,255] }, { name: '남색', rgb: [25,25,112] },
    { name: '보라', rgb: [148,0,211] }, { name: '분홍', rgb: [255,105,180] }, { name: '갈색', rgb: [139,69,19] },
  ];
  let best = palette[0], bestD = Infinity;
  for (const p of palette) {
    const d = dist(...p.rgb);
    if (d < bestD) { bestD = d; best = p; }
  }
  return best.name;
}

export default function KeywordsPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const data = location.state?.visionResult || {};
  const imageUrl = location.state?.image_url || '';
  const filename = location.state?.filename || '';

  const initLabels  = (data.labels  || []).map(l => ({ text: l.description || l, score: typeof l.score === 'number' ? l.score : null })).filter(k => k.text);
  const initObjects = (data.objects || []).map(o => ({ text: o.name || o,        score: typeof o.score === 'number' ? o.score : null })).filter(k => k.text);
  const initLogos   = (data.logos   || []).map(l => ({ text: l.description || l, score: typeof l.score === 'number' ? l.score : null }))
                        .concat(data.detected_logo ? [{ text: data.detected_logo, score: null }] : [])
                        .sort((a,b) => (b.score||0)-(a.score||0))
                        .filter((v,i,arr) => i===arr.findIndex(x=>x.text===v.text));
  const initTexts   = data.detected_text ? [ { text: data.detected_text.trim(), score: null } ] : [];
  const initColor   = (data.colors && data.colors[0]) || null;

  const [labels, setLabels]   = useState(initLabels);
  const [objects, setObjects] = useState(initObjects);
  const [logos, setLogos]     = useState(initLogos);
  const [texts, setTexts]     = useState(initTexts);
  const [color, setColor]     = useState(initColor);
  const [newLogo, setNewLogo] = useState('');
  const [newText, setNewText] = useState('');

  const colorName = useMemo(() => color ? rgbToKoreanColorName(color.color) : '', [color]);

  // 점수 없는 항목은 그대로, 있는 항목은 0.8 이상만 노출
  const visibleLabels  = labels .filter(k => k.score == null || k.score >= THRESH);
  const visibleObjects = objects.filter(k => k.score == null || k.score >= THRESH);
  const visibleLogos   = logos  .filter(k => k.score == null || k.score >= THRESH);

  const removeAt = (setter) => (idx) => setter(prev => prev.filter((_,i) => i !== idx));

  const addLogo = () => {
    const v = newLogo.trim(); if (!v) return;
    setLogos(prev => {
      const next = [...prev, { text: v, score: null }];
      return next.filter((x,i,a) => i === a.findIndex(y => y.text === x.text));
    });
    setNewLogo('');
  };
  const addText = () => {
    const v = newText.trim(); if (!v) return;
    setTexts(prev => {
      const next = [...prev, { text: v, score: null }];
      return next.filter((x,i,a) => i === a.findIndex(y => y.text === x.text));
    });
    setNewText('');
  };

  const handleSave = () => {
    const tokens = [];
    if (visibleObjects.length > 0) tokens.push(visibleObjects[0].text);
    if (visibleLogos.length   > 0) tokens.push(visibleLogos[0].text);
    if (colorName)                tokens.push(colorName);
    if (tokens.length === 0) {
      if (visibleLabels.length > 0) tokens.push(visibleLabels[0].text);
      else if (texts.length > 0)    tokens.push(texts[0].text);
    }
    const query = (tokens.join(' ') || ' ').trim();

    const updatedVision = {
      ...data,
      labels : labels .map(({text,score}) => ({ description: text, score })),
      objects: objects.map(({text,score}) => ({ name: text, score })),
      logos  : logos  .map(({text,score}) => ({ description: text, score })),
      detected_logo: (logos[0]?.text) || '',
      detected_text: (texts[0]?.text) || '',
      colors : color ? [color] : [],
    };

    navigate(`/list?title=${encodeURIComponent(query)}`, {
      state: { visionResult: updatedVision, image_url: imageUrl, filename },
    });
  };

  const chip = { display: 'inline-flex', alignItems: 'center', padding: '6px 10px', margin: '0 8px 8px 0',
                 border: '1px solid #d8d8d8', borderRadius: 18, background: '#fff', fontSize: 14, gap: 8 };
  const xbtn = { border: 'none', background: 'transparent', cursor: 'pointer', fontSize: 16, lineHeight: 1 };
  const Score = ({v}) => v == null ? null : <span style={{ opacity: .7 }}>· {v.toFixed(2)}</span>;

  return (
    <>
      <div style={{ padding: 20, maxWidth: 900, margin: '0 auto' }}>
        <h2>분석 결과 {filename ? `- ${filename}` : ''}</h2>

        {imageUrl && (
          <div style={{ marginBottom: 16 }}>
            <img src={imageUrl} alt="업로드 이미지" style={{ maxWidth: 320, height: 'auto', border: '1px solid #ddd' }} />
          </div>
        )}

        {/* 라벨 */}
        <section style={{ marginBottom: 24 }}>
          <h3>감지된 라벨 (Labels)</h3>
          <div>
            {visibleLabels.length > 0 ? visibleLabels.map((l, i) => (
              <span key={i} style={chip}>
                {l.text} <Score v={l.score} />
                <button style={xbtn} aria-label="라벨 삭제" onClick={() => removeAt(setLabels)(i)}>×</button>
              </span>
            )) : <span>표시할 라벨이 없습니다.</span>}
          </div>
        </section>

        {/* 텍스트 */}
        <section style={{ marginBottom: 24 }}>
          <h3>감지된 텍스트</h3>
          <div style={{ marginBottom: 8 }}>
            {texts.length > 0 ? texts.map((t, i) => (
              <span key={i} style={chip}>
                {t.text}
                <button style={xbtn} aria-label="텍스트 삭제" onClick={() => removeAt(setTexts)(i)}>×</button>
              </span>
            )) : <span>감지된 텍스트가 없습니다.</span>}
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <input type="text" placeholder="텍스트 키워드 추가"
              value={newText} onChange={(e) => setNewText(e.target.value)}
              style={{ flex: '0 0 260px', padding: 6, border: '1px solid #ccc', borderRadius: 6 }} />
            <button onClick={addText} style={{ padding: '6px 10px' }}>추가</button>
          </div>
        </section>

        {/* 로고 */}
        <section style={{ marginBottom: 24 }}>
          <h3>감지된 로고</h3>
          <div style={{ marginBottom: 8 }}>
            {visibleLogos.length > 0 ? visibleLogos.map((lg, i) => (
              <span key={i} style={chip}>
                {lg.text} <Score v={lg.score} />
                <button style={xbtn} aria-label="로고 삭제" onClick={() => removeAt(setLogos)(i)}>×</button>
              </span>
            )) : <span>표시할 로고가 없습니다.</span>}
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <input type="text" placeholder="로고 키워드 추가"
              value={newLogo} onChange={(e) => setNewLogo(e.target.value)}
              style={{ flex: '0 0 260px', padding: 6, border: '1px solid #ccc', borderRadius: 6 }} />
            <button onClick={addLogo} style={{ padding: '6px 10px' }}>추가</button>
          </div>
        </section>

        {/* 오브젝트 */}
        <section style={{ marginBottom: 24 }}>
          <h3>감지된 오브젝트</h3>
          <div>
            {visibleObjects.length > 0 ? visibleObjects.map((o, i) => (
              <span key={i} style={chip}>
                {o.text} <Score v={o.score} />
                <button style={xbtn} aria-label="오브젝트 삭제" onClick={() => removeAt(setObjects)(i)}>×</button>
              </span>
            )) : <span>표시할 오브젝트가 없습니다.</span>}
          </div>
        </section>

        {/* 주요 색상 Top1 */}
        <section style={{ marginBottom: 24 }}>
          <h3>주요 색상 (Top 1)</h3>
          <div>
            {color ? (
              <span style={chip}>
                <span
                  style={{
                    width: 18, height: 18, borderRadius: 4, border: '1px solid #ccc',
                    background: `rgb(${Math.round(color.color?.red||0)}, ${Math.round(color.color?.green||0)}, ${Math.round(color.color?.blue||0)})`
                  }}
                  title={colorName}
                />
                {colorName}
                <button style={xbtn} aria-label="색상 삭제" onClick={() => setColor(null)}>×</button>
              </span>
            ) : <span>색상 정보가 없습니다.</span>}
          </div>
        </section>

        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={() => navigate(-1)} style={{ padding: '6px 12px' }}>
            뒤로가기
          </button>
          <button onClick={handleSave} style={{ padding: '6px 12px', background: '#222', color: '#fff', borderRadius: 6 }}>
            변경사항 저장
          </button>
        </div>
      </div>
    </>
  );
}
