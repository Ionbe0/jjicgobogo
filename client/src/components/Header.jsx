import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate, useLocation } from 'react-router-dom';
import { logout } from '../store/userSlice';
import LoginBox from './LoginBox.jsx';
import loImage from '../assets/logo_ko.png';
import SearchBox from './SearchBox';

//import styles from '../styles/css/com.module.css';

function Header({ logoOnly = false }) {
  const userid = useSelector((state) => state.user.userid);
  const username = useSelector((state) => state.user.username);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation(); //현재 경로 확인용

  // 검색창 숨김 조건: logoOnly이거나, 경로가 /chat로 시작
  const isChatRoute = location.pathname.startsWith('/chat');
  const isMypageRoute = location.pathname.startsWith('/mypage');
  const isRegistrationRoute = location.pathname.startsWith('/registration');
  const hideSearch = logoOnly || isChatRoute || isMypageRoute || isRegistrationRoute;


  // 검색어를 useState로 관리 (로컬 상태)
  const [query, setQuery] = useState('');

  const handleLogout = () => {
    dispatch(logout());
    localStorage.removeItem('userid');
    navigate('/'); // 로그아웃 후 홈 이동
  };

  const goToSearchPage = () => {
    navigate('/');
  };

  const handleSearch = () => {
    if (query.trim() !== '') {
      navigate('/keywords', { state: { query } }); //results
    }
  };

  return (
    <header className='app-header'>
      <div className='logo' onClick={goToSearchPage}>
        <img src={loImage} alt='로고' />
        <LoginBox />
      </div>
      {!logoOnly && (
        <>
          {!hideSearch && (
            <div>
              <SearchBox className='search-box' query={query} setQuery={setQuery} onSearch={handleSearch} />
            </div>
          )}
        </>
      )}
    </header>
  );
}

export default Header;
