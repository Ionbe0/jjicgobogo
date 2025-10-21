import React, { useState, useContext } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { setUser } from '../store/userSlice';
import { LoginContext } from '../store/LoginContext';
import '../styles/css/reset.min.css';
import '../styles/css/layout.css';
import Header from '../components/Header';
const API_BASE = process.env.REACT_APP_API_URL;

const LoginPage = () => {
  const [form, setForm] = useState({ userid: '', password: '' });
  const { login } = useContext(LoginContext);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [message, setMessage] = useState('');

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post(`${API_BASE}/api/login`, form,
        { withCredentials: true }
      );

      const userData = {
        id: res.data.id,
        userid: res.data.userid,
        username: res.data.username,
      };

      login(userData);
      dispatch(setUser(userData));

      localStorage.setItem('user', JSON.stringify(userData));

      console.log('로그인된 유저:', userData);
      navigate('/');
    } catch (err) {
      setMessage(err.response?.data?.message || '로그인 실패');
    }
  };

  return (
    <>
      <Header logoOnly />
      <div className='login-page'>
        <div className='login-card'>
          <h2 className='title'>로그인</h2>

          <form className='login-form' onSubmit={handleLogin}>
            <div className='field'>
              <label htmlFor='userid'>아이디</label>
              <input id='userid' name='userid' placeholder='로그인 아이디' value={form.userid} onChange={handleChange} required />
            </div>

            <div className='field'>
              <label htmlFor='password'>비밀번호</label>
              <input id='password' type='password' name='password' placeholder='••••••••' value={form.password} onChange={handleChange} required />
            </div>

            {message && <p className='error'>{message}</p>}

            <div className='actions'>
              <button type='submit' className='btn submit'>
                로그인
              </button>
            </div>
          </form>

          <div className='meta'>
            <span>계정이 없나요?</span>
            <Link to='/signup' className='link'>
              회원가입
            </Link>
          </div>
        </div>
      </div>
    </>
  );
};

export default LoginPage;
