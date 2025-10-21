import React, { useState, useMemo, useEffect } from 'react';
import axios from 'axios';
import { useSelector } from 'react-redux';

export default function RegistrationPage() {
  const isLoggedIn = useSelector((state) => state.user.isLoggedIn);
  const sellerId = useSelector((state) => state.user.id);
  const API_BASE = process.env.REACT_APP_API_URL;
  
  const [title, setTitle] = useState('');
  const [categoryId, setCategoryId] = useState(''); // 선택된 카테고리 id (string)
  const [categories, setCategories] = useState([]); // 옵션 목록
  const [price, setPrice] = useState('');
  const [file, setFile] = useState(null);

  const [previewUrl, setPreviewUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState('');
  const [result, setResult] = useState(null);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await axios.get(`${API_BASE}/api/products/categories`, {
          withCredentials: true,
        });
        setCategories(Array.isArray(res.data) ? res.data : []);
      } catch (err) {
        console.error('카테고리 불러오기 실패:', err);
        setCategories([]);
      }
    };
    fetchCategories();
  }, []);

  const disabled = useMemo(() => submitting || !title || !price || !file || !sellerId, [submitting, title, price, file, sellerId]);

  const onFileChange = (e) => {
    const f = e.target.files?.[0];
    setFile(f || null);
    setPreviewUrl(f ? URL.createObjectURL(f) : '');
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setMsg('');
    setResult(null);

    if (!file) return setMsg('이미지를 선택하세요.');
    if (!sellerId) return setMsg('로그인이 필요합니다.');
    if (!categoryId) return setMsg('카테고리를 선택하세요.');

    setSubmitting(true);

    try {
      const form = new FormData();
      form.append('title', title);
      form.append('category_id', String(categoryId)); // ✅ 셀렉트 값 전송
      form.append('price', price);
      form.append('seller_id', String(sellerId));
      form.append('image', file);

      const res = await fetch(`${API_BASE}/api/products/with-analysis`, {
        method: 'POST',
        body: form,
        credentials: 'include',
      });
      const data = await res.json();

            if (!res.ok || !data.success) {
        throw new Error(data.message || '등록 실패');
      }

      setResult(data);
      setMsg(`등록 완료! products_id = ${data.products_id}`);

      // 초기화
      setTitle('');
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
    <div className='registration-page'>
      <div className='reg-inner'>
        <div className='reg-header'>
          <h2 className='title'>상품 등록</h2>
          {!isLoggedIn && <p className='need-login'>※ 로그인이 필요합니다.</p>}
        </div>

        <form className='reg-form' onSubmit={onSubmit} encType='multipart/form-data'>
          <div className='field'>
            <label>상품명</label>
            <input type='text' value={title} placeholder='예) 스타벅스 텀블러' onChange={(e) => setTitle(e.target.value)} />
        </div>
          <div className='field'>
            <label>카테고리</label>
            {/* 카테고리 클래스 줬음,  옵션 높이 조절하기 */}
            <select className='categories' value={categoryId} onChange={(e) => setCategoryId(e.target.value)} required>
              <option value=''>카테고리 선택</option>
              {categories.map((cat) => (
                <option key={cat.category_id} value={cat.category_id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div className='field'>
            <label>가격</label>
            <input type='text' value={price} placeholder='예) 25000' onChange={(e) => setPrice(e.target.value)} />
          </div>

          <div className='field file-field'>
            <label>이미지</label>
            <input className='btn' type='file' accept='image/*' onChange={onFileChange} />
            {previewUrl && (
              <div className='preview'>
                <div>이미지 미리보기</div>
                <img src={previewUrl} alt='preview' />
              </div>
            )}
          </div>

          <div className='actions'>
            <button type='submit' className='btn_wide' disabled={disabled}>
              {submitting ? '등록 중…' : '등록'}
            </button>
          </div>
        </form>

        {msg && <p className='message'>{msg}</p>}

        {result && (
          <div className='result card'>
            <div className='title-sm'>분석 결과 저장됨</div>
            <div>products_id: {result.products_id}</div>
            <div>image_url: {result.image_url}</div>
            <div className='keywords'>
              <div>
                <b>objects</b>: {result.keywords.objects.join(', ') || '(없음)'}
              </div>
              <div>
                <b>logos</b>: {result.keywords.logos.join(', ') || '(없음)'}
              </div>
              <div>
                <b>color</b>: {result.keywords.colors.join(', ') || '(없음)'}
              </div>
              <div className='text'>
                <b>text</b>: {result.keywords.text || '(없음)'}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}