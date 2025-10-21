// export default ProductPage;
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  getProductDetail,
  getWishlistStatus,
  addToWishlist,
  removeFromWishlist
} from '../api/productsApi';
import { createChatRoom } from '../api/chatApi';

import fallbackImg from '../assets/fallback.png';

function ProductPage() {
  const API_BASE = process.env.REACT_APP_API_URL;
  const { id: paramId } = useParams(); // URL에서 productId 가져오기
  const productId = paramId; // 명확히 productId 변수로
  const location = useLocation();
  const { id: userId } = useSelector((state) => state.user);
  const navigate = useNavigate();

  const [product, setProduct] = useState(location.state?.product || null);
  const [loading, setLoading] = useState(!product);
  const [isWished, setIsWished] = useState(false);

  // 상품 상세 조회
  useEffect(() => {
    if (!productId) return; // productId 없으면 요청 금지
    if (product) return;

    (async () => {
      try {
        setLoading(true);
        const res = await getProductDetail(productId);
        setProduct(res);
      } catch (err) {
        console.error('상품 상세 조회 실패:', err);
        alert('상품 정보를 불러오지 못했습니다.');
        navigate('/');
      } finally {
        setLoading(false);
      }
    })();
  }, [productId, product, navigate]);

  // 찜 상태 조회
  useEffect(() => {
    if (!userId || !productId) return;

    const fetchWishlistStatus = async () => {
      try {
        const res = await getWishlistStatus(productId);
        setIsWished(res.isWished);
      } catch (err) {
        console.error('찜 상태 조회 실패:', err);
      }
    };

    fetchWishlistStatus();
  }, [userId, productId]);

  // 찜 토글
  const handleWishlistToggle = async () => {
    if (!userId) return alert('로그인이 필요합니다.');
    if (!productId) return alert('상품 ID가 없습니다.');

    try {
      if (isWished) {
        await removeFromWishlist(productId);
        setIsWished(false);
      } else {
        await addToWishlist(productId);
        setIsWished(true);
      }
    } catch (err) {
      console.error('찜 토글 실패:', err);
      alert('찜 처리 중 오류가 발생했습니다.');
    }
  };

  // 판매자 클릭 → 채팅방 생성
  const handleSellerClick = async () => {
    if (!product) return;
    if (!userId) return alert('로그인이 필요합니다.');
    if (product.seller_id === userId) return alert('자신과는 채팅할 수 없습니다.');

    try {
      const res = await createChatRoom(userId, product.seller_id);
      if (res.success && res.roomId) {
        navigate(`/chat/${res.roomId}`, { state: { sellerName: product.seller_name } });
      } else {
        alert('채팅방 생성 실패');
      }
    } catch (err) {
      console.error('채팅방 생성 오류:', err);
      alert('채팅방 생성 실패');
    }
  };

  if (loading) return <p className='product-page loading'>상품 정보를 불러오는 중...</p>;
  if (!product) return <p className='product-page empty'>상품 정보를 찾을 수 없습니다.</p>;

  return (
    <div className='product-page'>
      <div className='product-hero'>
        <div className='product-media'>
          <img
            src={`${API_BASE}${product.image_url}`}
            alt={product.title}
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = fallbackImg;
            }}
          />
        </div>

        <div className='product-info'>
          <h2 className='title'>{product.title}</h2>

          <div className='price-row'>
            <span className='price'>{Number(product.price).toLocaleString()} 원</span>
            <span className='state'>{product.product_states}</span>
          </div>

          <ul className='meta'>
            <li>
              <strong>카테고리</strong>
              <span>{product.category_name || product.category}</span>
            </li>
            <li>
              <strong>판매자</strong>
              <button type='button' className='seller-link' onClick={handleSellerClick}>
                {product.seller_name || '알 수 없음'}
              </button>
            </li>
            <li>
              <strong>등록일</strong>
              <span>{new Date(product.created_at).toLocaleDateString()}</span>
            </li>
          </ul>

          <button
            onClick={handleWishlistToggle}
            style={{
              backgroundColor: isWished ? '#ff6961' : '#87ceeb',
              color: 'white',
              border: 'none',
              padding: '10px 16px',
              borderRadius: 6,
              cursor: 'pointer',
              marginTop: 10,
            }}>
            {isWished ? '찜 해제 💔' : '찜 하기 ❤️'}
          </button>

          {product.description && (
            <div className='desc'>
              <strong>설명</strong>
              <p>{product.description}</p>
            </div>
          )}

          <div className='actions'>
            <button type='button' className='btn outline' onClick={() => navigate(-1)}>
              뒤로가기
            </button>
            <button type='button' className='btn primary' onClick={handleSellerClick}>
              판매자와 채팅
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// export default ProductPage;
// import React, { useEffect, useState } from 'react';
// import { useParams, useNavigate, useLocation } from 'react-router-dom';
// import { useSelector } from 'react-redux';
// import axiosInstance from '../api/axiosInstance'; // axiosInstance 사용
// import { createChatRoom } from '../api/chatApi';
// import fallbackImg from '../assets/fallback.png';

// function ProductPage() {
//   const { id: paramId } = useParams();
//   const productId = paramId;
//   const location = useLocation();
//   const { id: userId } = useSelector((state) => state.user);
//   const navigate = useNavigate();

//   const [product, setProduct] = useState(location.state?.product || null);
//   const [loading, setLoading] = useState(!product);
//   const [isWished, setIsWished] = useState(false);

//   // 상품 상세 조회
//   useEffect(() => {
//     if (!productId || product) return;

//     (async () => {
//       try {
//         setLoading(true);
//         const res = await axiosInstance.get(`/api/products/${productId}`);
//         setProduct(res.data);
//       } catch (err) {
//         console.error('상품 상세 조회 실패:', err);
//         alert('상품 정보를 불러오지 못했습니다.');
//         navigate('/');
//       } finally {
//         setLoading(false);
//       }
//     })();
//   }, [productId, product, navigate]);

//   // 찜 상태 조회
//   useEffect(() => {
//     if (!userId || !productId) return;

//     (async () => {
//       try {
//         const res = await axiosInstance.get(`/api/products/wishlist/${productId}`);
//         setIsWished(res.data.isWished);
//       } catch (err) {
//         console.error('찜 상태 조회 실패:', err);
//       }
//     })();
//   }, [userId, productId]);

//   // 찜 토글
//   const handleWishlistToggle = async () => {
//     if (!userId) return alert('로그인이 필요합니다.');
//     if (!productId) return alert('상품 ID가 없습니다.');

//     try {
//       if (isWished) {
//         await axiosInstance.delete(`/api/products/wishlist/${productId}`);
//         setIsWished(false);
//       } else {
//         await axiosInstance.post(`/api/products/wishlist`, { productId });
//         setIsWished(true);
//       }
//     } catch (err) {
//       console.error('찜 토글 실패:', err);
//       alert('찜 처리 중 오류가 발생했습니다.');
//     }
//   };

//   // 판매자 클릭 → 채팅방 생성
//   const handleSellerClick = async () => {
//     if (!product) return;
//     if (!userId) return alert('로그인이 필요합니다.');
//     if (product.seller_id === userId) return alert('자신과는 채팅할 수 없습니다.');

//     try {
//       const res = await createChatRoom(userId, product.seller_id);
//       if (res.success && res.roomId) {
//         navigate(`/chat/${res.roomId}`, { state: { sellerName: product.seller_name } });
//       } else {
//         alert('채팅방 생성 실패');
//       }
//     } catch (err) {
//       console.error('채팅방 생성 오류:', err);
//       alert('채팅방 생성 실패');
//     }
//   };

//   if (loading) return <p className='product-page loading'>상품 정보를 불러오는 중...</p>;
//   if (!product) return <p className='product-page empty'>상품 정보를 찾을 수 없습니다.</p>;

//   return (
//     <div className='product-page'>
//       <div className='product-hero'>
//         <div className='product-media'>
//           <img
//             src={product.image_url ? `${product.image_url}` : fallbackImg}
//             alt={product.title}
//             onError={(e) => {
//               e.currentTarget.onerror = null;
//               e.currentTarget.src = fallbackImg;
//             }}
//           />
//         </div>

//         <div className='product-info'>
//           <h2 className='title'>{product.title}</h2>

//           <div className='price-row'>
//             <span className='price'>{Number(product.price).toLocaleString()} 원</span>
//             <span className='state'>{product.product_states}</span>
//           </div>

//           <ul className='meta'>
//             <li>
//               <strong>카테고리</strong>
//               <span>{product.category_name || product.category}</span>
//             </li>
//             <li>
//               <strong>판매자</strong>
//               <button type='button' className='seller-link' onClick={handleSellerClick}>
//                 {product.seller_name || '알 수 없음'}
//               </button>
//             </li>
//             <li>
//               <strong>등록일</strong>
//               <span>{new Date(product.created_at).toLocaleDateString()}</span>
//             </li>
//           </ul>

//           <button
//             onClick={handleWishlistToggle}
//             style={{
//               backgroundColor: isWished ? '#ff6961' : '#87ceeb',
//               color: 'white',
//               border: 'none',
//               padding: '10px 16px',
//               borderRadius: 6,
//               cursor: 'pointer',
//               marginTop: 10,
//             }}>
//             {isWished ? '찜 해제 💔' : '찜 하기 ❤️'}
//           </button>

//           {product.description && (
//             <div className='desc'>
//               <strong>설명</strong>
//               <p>{product.description}</p>
//             </div>
//           )}

//           <div className='actions'>
//             <button type='button' className='btn outline' onClick={() => navigate(-1)}>
//               뒤로가기
//             </button>
//             <button type='button' className='btn primary' onClick={handleSellerClick}>
//               판매자와 채팅
//             </button>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }

export default ProductPage;
