import React, { useState } from 'react';
import Header from '../components/Header';
import UserEdit from '../components/UserEdit';
import UserDelete from '../components/UserDelete';
import UserProduct from '../components/UserProduct';
import WishList from '../components/WishList';

function MyPage() {
  const [activeComponent, setActiveComponent] = useState('myproduct');

  return (
    <div className='mypage'>
      <div className='mypage-inner'>
        <header className='mypage-header'>
          <h1 className='title'>마이페이지</h1>
          <p className='subtitle'>내 정보와 등록한 물건을 관리하세요</p>
        </header>

        <div className='mypage-layout'>
          {/* 좌측 탭(모바일에서는 상단 버튼 바) */}
          <nav className='tabs' role='tablist' aria-label='마이페이지 메뉴'>
            <button className={`tab ${activeComponent === 'myproduct' ? 'is-active' : ''}`} role='tab' aria-selected={activeComponent === 'myproduct'} onClick={() => setActiveComponent('myproduct')}>
              나의 물건
            </button>
            <button className={`tab ${activeComponent === 'wishList' ? 'is-active' : ''}`} role='tab' aria-selected={activeComponent === 'wishList'} onClick={() => setActiveComponent('wishList')}>
              찜한 물건
            </button>
            <button className={`tab ${activeComponent === 'edit' ? 'is-active' : ''}`} role='tab' aria-selected={activeComponent === 'edit'} onClick={() => setActiveComponent('edit')}>
              회원정보 수정
            </button>
            <button className={`tab ${activeComponent === 'delete' ? 'is-active' : ''}`} role='tab' aria-selected={activeComponent === 'delete'} onClick={() => setActiveComponent('delete')}>
              회원 탈퇴
            </button>
          </nav>
          {/* 우측 콘텐츠 */}
          <section className='panel' role='tabpanel'>
            {activeComponent === 'myproduct' && <UserProduct />}
            {activeComponent === 'wishList' && <WishList />}
            {activeComponent === 'edit' && <UserEdit />}
            {activeComponent === 'delete' && <UserDelete />}
          </section>
        </div>
      </div>
    </div>
  );
}

export default MyPage;
