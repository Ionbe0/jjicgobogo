// /pages/SignupPage.js
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

import Header from '../components/Header';

const SignupPage = () => {
  const API_BASE = process.env.REACT_APP_API_URL;
  const navigate = useNavigate(); // 추가

  const [form, setForm] = useState({
    username: '',
    userid: '',
    password: '',
    confirmPassword: '',
    phone: '',
    email: ''
  });

  const [emailCode, setEmailCode] = useState('');
  const [sentCode, setSentCode] = useState(false);
  const [emailVerified, setEmailVerified] = useState(false);

  const handleChange = e => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const sendAuthCode = async () => {
    if (!form.email) {
      alert('이메일을 입력하세요.');
      return;
    }

    try {
      const res = await axios.post(`${API_BASE}/api/auth/send-auth-code`, {
        email: form.email
      });
      alert(res.data.message);
      setSentCode(true);
    } catch (err) {
      alert(err.response?.data?.message || '인증 코드 전송 실패');
    }
  };

  const verifyAuthCode = async () => {
    try {
      const res = await axios.post(`${API_BASE}/api/auth/verify-auth-code`, {
        email: form.email,
        code: emailCode
      });
      alert(res.data.message);
      setEmailVerified(true);
    } catch (err) {
      alert(err.response?.data?.message || '인증 실패');
    }
  };

  const handleSubmit = async e => {
    e.preventDefault();

    if (!emailVerified) {
      alert('이메일 인증을 완료하세요.');
      return;
    }

    if (form.password !== form.confirmPassword) {
      alert('비밀번호가 일치하지 않습니다.');
      return;
    }

    try {
      const response = await axios.post(`${API_BASE}/api/signup`, form);
      alert(response.data.message);
      navigate('/');
    } catch (err) {
      alert(err.response?.data?.message || '회원가입 실패');
    }
  };

  return (
  <>
    <Header logoOnly /> {/* 로고만표시 */}
      <div className='signup-page'>
        <div className='signup-card'>
          <h2 className='title'>회원가입</h2>

          <form className='signup-form' onSubmit={handleSubmit}>
            <div className='field'>
              <label htmlFor='username'>이름</label>
              <input id='username' name='username' onChange={handleChange} required />
            </div>

            <div className='field'>
              <label htmlFor='userid'>아이디</label>
              <input id='userid' name='userid' onChange={handleChange} required />
            </div>

            <div className='field'>
              <label htmlFor='password'>비밀번호</label>
              <input id='password' name='password' type='password' onChange={handleChange} required />
            </div>

            <div className='field'>
              <label htmlFor='confirmPassword'>비밀번호 확인</label>
              <input id='confirmPassword' name='confirmPassword' type='password' onChange={handleChange} required />
            </div>

            <div className='field'>
              <label htmlFor='phone'>전화번호</label>
              <input id='phone' name='phone' onChange={handleChange} />
            </div>

            <div className='field field-email'>
              <label htmlFor='email'>이메일</label>
              <div className='email-row'>
                <input id='email' name='email' onChange={handleChange} required disabled={emailVerified} placeholder='you@example.com' />
                <button type='button' className='btn secondary' onClick={sendAuthCode} disabled={emailVerified}>
                  인증 코드 보내기
                </button>
              </div>
            </div>

            {sentCode && !emailVerified && (
              <div className='field field-code'>
                <label htmlFor='emailCode'>인증 코드</label>
                <div className='code-row'>
                  <input id='emailCode' value={emailCode} onChange={(e) => setEmailCode(e.target.value)} placeholder='6자리 코드' />
                  <button type='button' className='btn primary' onClick={verifyAuthCode}>
                    인증 확인
                  </button>
                </div>
              </div>
            )}

            {emailVerified && <p className='verified'>이메일 인증 완료 ✅</p>}

            <div className='actions'>
              <button type='submit' className='btn submit' disabled={!emailVerified}>
                가입하기
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
};

export default SignupPage;