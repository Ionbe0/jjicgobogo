import React from 'react';

function Navigator() {
  return (
    <div
      style={{
        opacity: '0.9',
        position: 'fixed',
        top: '90%',
        left: '20px',
        transform: 'translateY(-50%)',
        backgroundColor: 'none',
        borderRadius: '6px',

        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
        boxShadow: '0 4px 10px rgba(0,0,0,0.3)',
        zIndex: 1000,
      }}
    >
      <a
        href='/'
        style={{
          display: 'none',
          backgroundColor: '#f5696e',
          color: '#fff',
          padding: '10px 15px',
          borderRadius: '8px',
          textAlign: 'center',
          textDecoration: 'none',
          fontWeight: 'bold',
          transition: 'background 0.2s',
        }}
      >
        메인 페이지
      </a>
      <a
        href='/research'
        style={{
          backgroundColor: '#f5696e',
          color: '#fff',
          padding: '10px 10px',
          borderRadius: '8px',
          textAlign: 'center',
          textDecoration: 'none',
          fontWeight: 'bold',
          transition: 'background 0.2s',
        }}
      >
        데이터 분석
      </a>
    </div>
  );
}

export default Navigator;
