import React, { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { LoginContext } from '../store/LoginContext';

const LoginBox = () => {
  const { user, logout } = useContext(LoginContext);
  const navigate = useNavigate();
  const stop = (e) => e.stopPropagation();

  if (user) {
    return (
      <div className='login-box' onClick={stop}>
        <p>{user.userid}님</p>
        <button onClick={() => navigate('/mypage')}>마이페이지</button>
        <button onClick={logout}>로그아웃</button>
        <button onClick={() => navigate('/registration')}>상품등록</button>
      </div>
    );
  }

  return (
    <div className='login-box' onClick={stop}>
      <button onClick={() => navigate('/login')}>로그인</button>
      <button onClick={() => navigate('/signup')} style={{ marginLeft: '10px' }}>
        회원가입
      </button>
    </div>
  );
};

export default LoginBox;
