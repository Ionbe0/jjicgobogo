// export default Recommended;
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axiosInstance from '../api/axiosInstance';

function Recommended() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    axiosInstance
      .get('/api/products/recommended')
      .then((res) => setProducts(res.data))
      .catch((error) => setErr(error.message))
      .finally(() => setLoading(false));
  }, []);

  const handleSellerClick = (id, name, e) => {
    e.stopPropagation();
    navigate(`/seller/${id}`, { state: { sellerName: name } });
  };

  if (loading) return <div>불러오는 중...</div>;
  if (err) return <div style={{ color: "#c00" }}>에러: {err}</div>;
  if (products.length === 0) return <p>추천 상품이 없습니다.</p>;

  const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:4000';

  return (
    <ul className="product-list" aria-live="polite">
      {products.map((p) => (
        <li
          key={p.products_id}
          className="product-item"
          role="button"
          tabIndex={0}
          aria-label={`${p.title} 상세보기`}
          onClick={() => navigate(`/product/${p.products_id}`, { state: { product: p } })}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              navigate(`/product/${p.products_id}`, { state: { product: p } });
            }
          }}
        >
          <div className="item-thumb">
            <img
              src={`${API_URL}${p.image_url}`}
              alt={p.title}
              loading="lazy"
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = require("../assets/fallback.png");
              }}
            />
          </div>

          <div className="item-body">
            <div className="item-top">
              <span className="item-category">{p.category_name || "알수없음"}</span>
              <span
                className="item-seller"
                role="link"
                tabIndex={0}
                onClick={(e) => handleSellerClick(p.seller_id, p.seller_name, e)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleSellerClick(p.seller_id, p.seller_name, e);
                }}
              >
                {p.seller_name || "알수없음"}
              </span>
            </div>

            <h4 className="item-title" title={p.title}>
              {p.title}
            </h4>

            <div className="item-meta">
              <span className="item-price">{Number(p.price).toLocaleString()} 원</span>
              <span className="item-date">
                {new Date(p.created_at).toLocaleDateString()}
              </span>
              <span className="item-state">{p.product_states}</span>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}

export default Recommended;
