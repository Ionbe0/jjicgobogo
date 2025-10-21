import { useEffect, useState } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import Header from '../components/Header';
import fallbackImg from '../assets/fallback.png';

function ListPage() {
  const [products, setProducts] = useState([]);
  const [usedKeywords, setUsedKeywords] = useState([]);
  const location = useLocation();
  const navigate = useNavigate();

  const queryParams = new URLSearchParams(location.search);
  const title = queryParams.get('title');

  const visionResult = location.state?.visionResult || null;
  const imageUrl = location.state?.image_url || '';

  const buildKeywordsFromVision = (vr) => {
    if (!vr) return [];
    const uniq = new Set();

    if (Array.isArray(vr.labels)) {
      vr.labels
        .filter((l) => l?.description)
        .slice(0, 5)
        .forEach((l) => uniq.add(l.description));
    }
    if (Array.isArray(vr.objects)) {
      vr.objects
        .filter((o) => o?.name)
        .slice(0, 5)
        .forEach((o) => uniq.add(o.name));
    }
    if (Array.isArray(vr.logos)) {
      vr.logos
        .filter((g) => g?.description)
        .slice(0, 5)
        .forEach((g) => uniq.add(g.description));
    }
    if (vr.detected_logo) uniq.add(vr.detected_logo);

    if (Array.isArray(vr.colors)) {
      vr.colors.slice(0, 5).forEach((c) => {
        if (typeof c === 'string') uniq.add(c);
        else if (c && typeof c.color === 'object') {
          const { red, green, blue } = c.color;
          const toHex = (x) =>
            Number(x ?? 0)
              .toString(16)
              .padStart(2, '0');
          uniq.add(`#${toHex(red)}${toHex(green)}${toHex(blue)}`);
        }
      });
    }

    if (vr.detected_text) {
      vr.detected_text
        .split(/[\s\n\r]+/)
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 5)
        .forEach((t) => uniq.add(t));
    }
    return Array.from(uniq).slice(0, 10);
  };

  useEffect(() => {
    async function fetchByTitle() {
      try {
        const res = await fetch(`http://${window.location.hostname}:4000/api/products?title=${encodeURIComponent(title || '')}`);
        const data = await res.json();
        setProducts(Array.isArray(data) ? data : []);
        setUsedKeywords([]);
      } catch (err) {
        console.error('상품 목록(제목) 불러오기 실패:', err);
        setProducts([]);
      }
    }

    async function fetchByImageKeywords(vr) {
      const kws = buildKeywordsFromVision(vr);
      if (kws.length === 0) return fetchByTitle();

      try {
        const qs = new URLSearchParams({ q: kws.join(','), minMatches: '1' }).toString();
        const res = await fetch(`http://${window.location.hostname}:4000/api/products/search-by-image?${qs}`);
        const data = await res.json();
        const items = Array.isArray(data?.items) ? data.items : [];
        setProducts(items);
        setUsedKeywords(kws);
      } catch (err) {
        console.error('상품 목록(이미지 키워드) 불러오기 실패:', err);
        setProducts([]);
        setUsedKeywords([]);
      }
    }

    if (visionResult) fetchByImageKeywords(visionResult);
    else if (title) fetchByTitle();
    else setProducts([]);
  }, [title, visionResult]);

  const goKeywordsPage = () => {
    navigate('/keywords', {
      state: {
        visionResult,
        image_url: imageUrl,
        filename: location.state?.filename,
      },
    });
  };

  const API_BASE = process.env.REACT_APP_API_URL;
  return (
    <div className='list-page' style={{ padding: '20px' }}>
      {/* 상단 결과 헤더 */}
      <div className='result-header'>
        <h2 className='result-title'>
          검색 결과: <span className='result-mode'>{visionResult ? '이미지 검색' : title || '전체'}</span>
        </h2>

        {visionResult && (
          <button className='vision-badge' onClick={goKeywordsPage} title='분석 결과 보기'>
            {imageUrl ? <img src={imageUrl} alt='분석 이미지' className='vision-thumb' /> : '분석 결과'}
          </button>
        )}
      </div>

      {/* 사용된 키워드(옵션) */}
      {usedKeywords.length > 0 && (
        <div className='keyword-chips'>
          {usedKeywords.map((kw) => (
            <span key={kw} className='chip'>
              {kw}
            </span>
          ))}
        </div>
      )}

      {/* 카드 리스트 */}
      {products.length === 0 ? (
        <div className='empty-state'>검색 결과가 없습니다.</div>
      ) : (
        <ul className='product-list' aria-live='polite'>
          {products.map((p) => (
            <li
              key={p.products_id}
              className='product-item'
              role='button'
              tabIndex={0}
              aria-label={`${p.title} 상세보기`}
              onClick={() => navigate(`/products/${p.products_id}`)}
              onKeyDown={(e) => e.key === 'Enter' && navigate(`/products/${p.products_id}`)}
            >
              <div className='item-thumb'>
                <img
                  src={`${API_BASE}${p.image_url}`}
                  alt={p.title}
                  loading='lazy'
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = fallbackImg;
                  }}
                />
              </div>

              <div className='item-body'>
                <div className='item-top'>
                  <span className='item-category'>{p.category ?? ''}</span>
                  <span className='item-seller'>{p.seller_name ?? p.seller_id ?? ''}</span>
                </div>

                <h4 className='item-title' title={p.title}>
                  {p.title}
                </h4>

                <div className='item-meta'>
                  <span className='item-price'>{Number(p.price || 0).toLocaleString()} 원</span>
                  <span className='item-date'>{p.created_at ? new Date(p.created_at).toLocaleDateString() : ''}</span>
                  <span className='item-state'>{p.product_states ?? '판매중'}</span>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default ListPage;
