import React, { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';

const API_BASE = process.env.REACT_APP_API_BASE || `${window.location.protocol}//${window.location.hostname}:4000`;

// 간단한 한국어 색상명 매핑 (Top1 색상에만 적용)
function rgbToKoreanColorName(rgb = {}) {
  const r = Number(rgb.red || 0),
    g = Number(rgb.green || 0),
    b = Number(rgb.blue || 0);
  const dist = (R, G, B) => Math.hypot(r - R, g - G, b - B);
  const palette = [
    { name: '검정', rgb: [0, 0, 0] },
    { name: '흰색', rgb: [255, 255, 255] },
    { name: '회색', rgb: [128, 128, 128] },
    { name: '빨강', rgb: [220, 20, 60] },
    { name: '주황', rgb: [255, 140, 0] },
    { name: '노랑', rgb: [255, 215, 0] },
    { name: '초록', rgb: [34, 139, 34] },
    { name: '파랑', rgb: [30, 144, 255] },
    { name: '남색', rgb: [25, 25, 112] },
    { name: '보라', rgb: [148, 0, 211] },
    { name: '분홍', rgb: [255, 105, 180] },
    { name: '갈색', rgb: [139, 69, 19] },
  ];
  let best = palette[0],
    bestD = Infinity;
  for (const p of palette) {
    const d = dist(...p.rgb);
    if (d < bestD) {
      bestD = d;
      best = p;
    }
  }
  return best.name;
}

function SearchBox() {
  const galleryInputRef = useRef(null);
  const cameraInputRef = useRef(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [imageUrl, setImageUrl] = useState(null);
  const [file, setFile] = useState(null);
  const [searchText, setSearchText] = useState('');
  const navigate = useNavigate();

  const openGallery = () => galleryInputRef.current?.click();
  const openCamera = () => cameraInputRef.current?.click();

  // 파일 선택 후 처리
  const onFileChange = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setFile(f);
    const preview = URL.createObjectURL(f);
    setPreviewUrl(preview);
    setImageUrl(preview);
  };

  // Vision 결과를 이용해 "오브젝트 > 로고 > 라벨 > 텍스트" 우선순위 + (오브젝트/로고가 있으면 색상 Top1을 함께)
  const buildQueryFromVision = (d) => {
    const obj = d?.objects?.[0]?.name?.trim() || '';
    const logo = (d?.detected_logo || '').trim();
    const topColor = d?.colors?.[0]?.color || null; // 서버가 Top1만 내려줌
    const colorName = topColor ? rgbToKoreanColorName(topColor) : '';

    // 우선 오브젝트/로고가 하나라도 있으면 색상까지 조합해서 쿼리 작성
    const tokens = [];
    if (obj) tokens.push(obj);
    if (logo) tokens.push(logo);
    if (obj || logo) {
      if (colorName) tokens.push(colorName);
    }

    // 둘 다 없으면 라벨 → 텍스트 폴백
    if (tokens.length === 0) {
      const label = d?.labels?.[0]?.description?.trim();
      if (label) tokens.push(label);
      else {
        const text = (d?.detected_text || '').trim().split(/\s+/)[0] || '';
        if (text) tokens.push(text);
      }
    }

    return tokens.join(' ').trim();
  };

  const handleSearch = async () => {
    if (searchText.trim() !== '') {
      navigate(`/list?title=${encodeURIComponent(searchText)}`);
      return;
    }

    if (!file) {
      alert('검색어를 입력하거나 이미지를 선택/촬영하세요.');
      return;
    }

    const form = new FormData();
    form.append('image', file);

    try {
      const res = await fetch(`${API_BASE}/upload`, { method: 'POST', body: form });

      if (!res.ok) {
        const txt = await res.text();
        console.error('Upload failed:', res.status, txt);
        alert(`업로드 실패 (${res.status})`);
        return;
      }

      const data = await res.json();
      const query = buildQueryFromVision(data) || ' ';

      navigate(`/list?title=${encodeURIComponent(query)}`, {
        state: {
          visionResult: data,
          image_url: data.image_url || previewUrl || '',
          filename: data.filename || file.name || '',
        },
      });
    } catch (err) {
      alert('업로드 및 분석 중 오류가 발생했습니다.');
      console.error(err);
    }
  };

  return (
    <>
      <div className='search-box'>
        <input
          type='text'
          placeholder='검색을 통해 원하는 물건을 찾아보세요'
          className='search-input'
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
        />
        <button className='icon-button' aria-label='검색' onClick={handleSearch}>
          🔍
        </button>
        <button type='button' className='icon-button' onClick={openGallery} aria-label='갤러리에서 선택'>
          🖼️
        </button>
        <button type='button' className='icon-button' onClick={openCamera} aria-label='카메라 촬영'>
          📷
        </button>

        {/* 갤러리 */}
        <input ref={galleryInputRef} type='file' accept='image/*' style={{ display: 'none' }} onChange={onFileChange} />
        {/* 카메라(모바일) */}
        <input ref={cameraInputRef} type='file' accept='image/*' capture='environment' style={{ display: 'none' }} onChange={onFileChange} />
      </div>

      {imageUrl && (
        <div style={{ marginTop: 10, padding: 10, backgroundColor: '#eee', borderRadius: 4 }}>
          <img src={imageUrl} alt='선택한 이미지' style={{ maxWidth: '100%', maxHeight: 200, objectFit: 'contain' }} />
        </div>
      )}
    </>
  );
}

export default SearchBox;
