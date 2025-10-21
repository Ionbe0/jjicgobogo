// MainPage.js
import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { getProducts, getCategories } from '../api/productsApi';
import { createChatRoom } from '../api/chatApi';
import Recommended from '../components/Recommended';
import Navigator from '../components/Navigator';
import NewProducts from '../components/NewProducts';

// function MainPage() {
//   const navigate = useNavigate();
//   const [query, setQuery] = useState('');

//   return (
//     <div className='main-page'>
//       <div>
//         <Recommended/>
//       </div>
//       <div>
//         <Navigator />
//       </div>
//     </div>
//   );
// }

function MainPage() {
  const { id: userId } = useSelector((state) => state.user);
  const navigate = useNavigate();

  // --------------------------- 상태
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(''); // '' = 전체
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState(null);
  // 🔹 검색어를 useState로 관리 (로컬 상태)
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
  // --------------------------- 카테고리 불러오기
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await getCategories();
        setCategories(res);
      } catch (e) {
        console.error('카테고리 불러오기 실패:', e);
      }
    };
    fetchCategories();
  }, []);

  // --------------------------- 상품 목록(카테고리 기준)
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setErr(null);
        // SearchPage와 동일한 시그니처(getProducts(query, categoryId))를 쓰되,
        // 메인페이지는 query 없이 카테고리만 사용
        const res = await getProducts('', selectedCategory);
        setProducts(res);
      } catch (e) {
        console.error('상품 조회 실패:', e);
        setErr(e?.message || '상품 조회 실패');
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [selectedCategory]);

  // --------------------------- 판매자 채팅
  const handleSellerClick = async (sellerId, sellerName) => {
    if (!userId) {
      alert('로그인 후 이용해주세요.');
      navigate('/login');
      return;
    }
    if (sellerId === userId) {
      alert('자신과는 채팅할 수 없습니다.');
      return;
    }
    try {
      const res = await createChatRoom(userId, sellerId);
      if (res.success && res.roomId) {
        navigate(`/chat/${res.roomId}`, { state: { sellerName } });
      } else {
        alert('채팅방 생성 실패');
      }
    } catch (e) {
      console.error('채팅방 생성 오류:', e);
      alert('채팅방 생성 실패');
    }
  };

  return (
    <div className='main-page'>

      <div>
        <Navigator />
      </div>

      <div>
        <h3 className='effect_font'>추천상품</h3>
        <Recommended/>
      </div>

      <div>
        <h3 className='effect_font'>NEW</h3>
        <NewProducts/>
      </div>
    </div>
  );
}

export default MainPage;