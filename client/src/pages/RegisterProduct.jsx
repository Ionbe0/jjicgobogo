import React, { useState, useMemo } from 'react';
import { useSelector } from 'react-redux';

export default function RegistrationPage() {
  const API_BASE = process.env.REACT_APP_API_URL;
  const isLoggedIn = useSelector((state) => state.user.isLoggedIn);
  const [name, setName] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [price, setPrice] = useState('');
  const [file, setFile] = useState(null);

  const [previewUrl, setPreviewUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState('');
  const [result, setResult] = useState(null);

  const disabled = useMemo(() => {
    return submitting || !name || !price || !file;
  }, [submitting, name, price, file]);

  const onFileChange = (e) => {
    const f = e.target.files?.[0];
    setFile(f || null);
    setPreviewUrl(f ? URL.createObjectURL(f) : '');
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setMsg('');
    setResult(null);

    if (!file) {
      setMsg('이미지를 선택하세요.');
      return;
    }
    setSubmitting(true);
    try {
      const form = new FormData();
      form.append('name', name);
      form.append('category_id', categoryId); // 빈값 가능
      form.append('price', price);
      form.append('image', file);

      const res = await fetch(`${API_BASE}/api/products/with-analysis`, {
        method: 'POST',
        body: form,
        credentials: 'include', // 세션 사용 중이므로 포함
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || '등록 실패');
      }

      setResult(data);
      setMsg(`등록 완료! products_id = ${data.products_id}`);
      // 폼 초기화
      setName('');
      setCategoryId('');
      setPrice('');
      setFile(null);
      setPreviewUrl('');
    } catch (err) {
      console.error(err);
      setMsg('업로드/분석 오류: ' + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ maxWidth: 720, margin: '0 auto', padding: '24px' }}>
      {!isLoggedIn && <p style={{ color: '#d00', marginBottom: 12 }}>※ 로그인이 필요합니다.</p>}

      <form onSubmit={onSubmit} encType='multipart/form-data'>
        <div style={{ marginBottom: 12 }}>
          <label style={{ display: 'block', fontWeight: 600 }}>상품명</label>
          <input type='text' value={name} placeholder='예) 스타벅스 텀블러' onChange={(e) => setName(e.target.value)} style={{ width: '100%', padding: 8 }} />
        </div>

        <div style={{ marginBottom: 12 }}>
          <label style={{ display: 'block', fontWeight: 600 }}>카테고리 ID (선택)</label>
          <input type='text' value={categoryId} placeholder='예) 1' onChange={(e) => setCategoryId(e.target.value)} style={{ width: '100%', padding: 8 }} />
        </div>

        <div style={{ marginBottom: 12 }}>
          <label style={{ display: 'block', fontWeight: 600 }}>가격</label>
          <input type='number' value={price} placeholder='예) 25000' onChange={(e) => setPrice(e.target.value)} style={{ width: '100%', padding: 8 }} />
        </div>

        <div style={{ marginBottom: 12 }}>
          <label style={{ display: 'block', fontWeight: 600 }}>이미지</label>
          <input type='file' accept='image/*' onChange={onFileChange} />
          {previewUrl && (
            <div style={{ marginTop: 8 }}>
              <div style={{ fontSize: 12, color: '#666' }}>이미지 미리보기:</div>
              <img src={previewUrl} alt='preview' style={{ height: 140 }} />
            </div>
          )}
        </div>

        <button type='submit' disabled={disabled} style={{ padding: '10px 16px' }}>
          {submitting ? '등록 중…' : '등록'}
        </button>
      </form>

      {msg && <p style={{ marginTop: 12 }}>{msg}</p>}

      {result && (
        <div style={{ marginTop: 16, padding: 12, border: '1px solid #ddd' }}>
          <div style={{ fontWeight: 600, marginBottom: 8 }}>분석 결과 저장됨</div>
          <div>products_id: {result.products_id}</div>
          <div>image_url: {result.image_url}</div>
          <div style={{ marginTop: 8 }}>
            <div><b>objects</b>: {result.keywords.objects.join(', ') || '(없음)'}</div>
            <div><b>logos</b>: {result.keywords.logos.join(', ') || '(없음)'}</div>
            <div><b>color</b>: {result.keywords.colors.join(', ') || '(없음)'}</div>
            <div style={{ whiteSpace: 'pre-wrap' }}><b>text</b>: {result.keywords.text || '(없음)'}</div>
          </div>
        </div>
      )}
    </div>
  );
}
