import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axiosInstance from '../api/axiosInstance';

function WishList() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();


  useEffect(() => {
    axiosInstance
      .get(`/api/products/wish-list`, { withCredentials: true })
      .then((res) => {
        console.log("API 응답:", res.data);
        if (Array.isArray(res.data)) {
          setProducts(res.data);
        } else {
          setProducts([]);
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error("찜 목록 조회 실패:", err);
        setLoading(false);
      });
  }, []);

  if (loading) return <p>상품을 불러오는 중...</p>;
  if (!products.length) return <p>찜한 상품이 없습니다.</p>;

  const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:4000';

  return (
    <div>
      <h2>찜한 상품 목록</h2>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "16px" }}>
        {products.map((product, index) => (
          <div key={product.products_id} 
          onClick={() => navigate(`/products/${product.products_id}`)}
          style={{ border: "1px solid #ddd", padding: "8px" }}>
            <img
              src={`${API_BASE}${product.image_url}`}
              alt={product.title}
              style={{ width: "100px", height: "100px", objectFit: "cover" }}
            />
            <h3>{product.title}</h3>
            <p>{product.price} 원</p>
            <p>카테고리: {product.category_name}</p>
            <p>상태: {product.product_states}</p>
            <p>수정일: {" "}
                {new Date(product.updated_at ?? product.created_at).toLocaleString()}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default WishList;