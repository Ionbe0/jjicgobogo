import React, { useEffect } from 'react';
import './styles/css/reset.min.css';
import './styles/css/layout.css';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { LoginProvider } from './store/LoginContext';
import { useSelector, useDispatch } from 'react-redux';
import socket from './socket';

// Redux action import
import { login } from './store/userSlice';

// 공통 컴포
import Header from './components/Header';
import ChatToggleButton from './components/ChatToggleButton';

// 페이지
import MainPage from './pages/MainPage';
import KeywordsPage from './pages/KeywordsPage';
import MyPage from './pages/MyPage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import ListPage from './pages/ListPage';
import ProductPage from './pages/ProductPage';
import RegistrationPage from './pages/RegistrationPage';
import ProductEdit from './pages/ProductEdit';
import ResearchPage from './pages/ResearchPage';
import ChatPage from './pages/ChatPage';
import SearchPage from './pages/SearchPage';
import ResultPage from './pages/ResultPage';
/*
  ResultPageWrapper:
  - location.state로 전달된 이미지 분석 결과 데이터를
    ResultPage 컴포넌트에 props로 전달
  - location.state가 없으면 빈 값으로 초기화
*/
function ResultPageWrapper() {
  const location = useLocation();
  const { labels = [], detected_text = '', detected_logo = '', filename = '', image_url = '', matched_products = [] } = location.state || {};

  return <ResultPage labels={labels} detected_text={detected_text} detected_logo={detected_logo} filename={filename} image_url={image_url} matched_products={matched_products} />;
}

function AppInner() {
  const dispatch = useDispatch();
  const isLoggedIn = useSelector((state) => state.user.isLoggedIn);
  const location = useLocation();

  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      try {
        dispatch(login(JSON.parse(savedUser))); // 문자열 -> 객체
      } catch {
        // 혹시 JSON이 아니면 일단 원문 전달 (slice가 문자열 처리한다면)
        dispatch(login(savedUser));
      }
    }
  }, [dispatch]);

  useEffect(() => {
    socket.on("connect", () => {
      console.log("Socket.IO 연결 성공:", socket.id);
    });
    socket.on("disconnect", () => {
      console.log("Socket.IO 연결 끊김");
    });
    return () => socket.disconnect();
  }, []);
  
  const hideHeaderOnPaths = ['/signup', '/login'];
  const showHeader = !hideHeaderOnPaths.includes(location.pathname);

  return (
    <LoginProvider>
      {/* <Header /> */}
      {showHeader && <Header />}
      {isLoggedIn && <ChatToggleButton />}
      <Routes>

        {/* 홈: 검색 페이지 (로그인 여부와 상관없이 접근 허용) */}
        <Route path='/' element={<MainPage />} />

        {/* 검색 경로 별칭 */}
        <Route path='/search' element={<SearchPage />} />

        {/* 회원/로그인 */}
        <Route path='/signup' element={isLoggedIn ? <Navigate to='/' replace /> : <SignupPage />} />
        <Route path='/login' element={isLoggedIn ? <Navigate to='/' replace /> : <LoginPage />} />

        {/* 채팅: 로그인 필수 */}
        <Route path='/chat/:roomId' element={isLoggedIn ? <ChatPage /> : <Navigate to='/login' replace />} />

        {/* 상품 상세: 두 경로 모두 지원 */}
        <Route path='/product/:id' element={<ProductPage />} />
        <Route path='/products/:id' element={<ProductPage />} />

        {/* 상품 수정: 로그인 필수 */}
        <Route path='/products/edit/:id' element={isLoggedIn ? <ProductEdit /> : <Navigate to='/login' replace />} />

        {/* 상품 등록: 다양한 경로 지원 + 로그인 필수 */}
        <Route path='/registration' element={isLoggedIn ? <RegistrationPage /> : <Navigate to='/login' replace />} />
        <Route path='/register-product' element={isLoggedIn ? <RegistrationPage /> : <Navigate to='/login' replace />} />

        {/* 마이페이지/리스트/키워드 */}
        <Route path='/mypage' element={isLoggedIn ? <MyPage /> : <Navigate to='/login' replace />} />
        <Route path='/list' element={<ListPage />} />
        <Route path='/keywords' element={<KeywordsPage />} />

        {/* 이미지 분석 결과 페이지: 로그인 필수로 가정 */}
        <Route path='/result' element={isLoggedIn ? <ResultPageWrapper /> : <Navigate to='/login' replace />} />

        {/* 리서치 (중첩 라우팅 사용 시) */}
        <Route path='/research/*' element={<ResearchPage />} />

        {/* 없는 경로는 홈으로 */}
        <Route path='*' element={<Navigate to='/' replace />} />
      </Routes>
    </LoginProvider>
  );
}

//npm run build
//cd C:\Users\kwons\image_search\server
//node server.js

//서버 실행 -> npm run dev
//클라이언트 실행 -> npm start

export default function App() {
  return (
    <BrowserRouter>
      <AppInner />
    </BrowserRouter>
  );
}
