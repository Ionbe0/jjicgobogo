import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Header from '../components/Header';
import axios from "axios";

function ProductEdit() {
  const API_BASE = process.env.REACT_APP_API_URL;
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [price, setPrice] = useState("");
  const [productStates, setProductStates] = useState("");
  const [imageFile, setImageFile] = useState(null);

  useEffect(() => {
    axios
      .get(`${API_BASE}/api/products/${id}/edit`, { withCredentials: true })
      .then((res) => {
        setProduct(res.data);
        setPrice(res.data.price);
        setProductStates(res.data.product_states);
      })
      .catch((err) => console.error(err));
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const formData = new FormData();
    formData.append("price", price);
    formData.append("product_states", productStates);
    if (imageFile) formData.append("image", imageFile);

    try {
      await axios.put(
        `${API_BASE}/api/products/${id}`,
        formData,
        { withCredentials: true, headers: { "Content-Type": "multipart/form-data" } }
      );
      alert("상품이 수정되었습니다.");
      navigate("/mypage");
    } catch (err) {
      console.error(err);
      alert("수정 실패");
    }
  };

  const handleDelete = async () => {
    const confirmDelete = window.confirm("물건을 삭제하겠습니까?");
    if (!confirmDelete) return;

    try {
      await axios.delete(`${API_BASE}/api/products/${id}`, { withCredentials: true });
      alert("상품이 삭제되었습니다.");
      navigate("/mypage");
    } catch (err) {
      console.error(err);
      alert("삭제 실패");
    }
  };

  const handleCancel = () => {
    navigate("/mypage"); // 돌아가기 버튼 클릭 시 마이페이지로 이동
  };

  if (!product) return <p>상품 정보를 불러오는 중...</p>;

  return (
    <>
    <Header />
    <div>
      <h2>상품 수정</h2>
      <form onSubmit={handleSubmit}>
        <div>
          <label>제목</label>
          <input type="text" value={product.title} readOnly />
        </div>
        <div>
          <label>카테고리</label>
          <input type="text" value={product.category_name} readOnly />
        </div>
        <div>
          <label>가격</label>
          <input type="text" value={price} onChange={(e) => setPrice(e.target.value)} />
        </div>
        <div>
          <label>상태</label>
          <select value={productStates} onChange={(e) => setProductStates(e.target.value)}>
            <option value="판매중">판매중</option>
            <option value="예약중">예약중</option>
            <option value="숨기기">숨기기</option>
            <option value="판매완료">판매완료</option>
          </select>
        </div>
        <div>
          <label>이미지</label>
          <input type="file" onChange={(e) => setImageFile(e.target.files[0])} />
          {product.image_url && (
            <img src={`${API_BASE}${product.image_url}`} alt={product.title} style={{ width: "100px", height: "100px", objectFit: "cover" }} />
          )}
        </div>
        
        <button type="submit">수정 완료</button>
        <button type="button" onClick={handleCancel} style={{ marginLeft: "8px" }}>
          돌아가기
        </button>
        <button
            onClick={handleDelete}
            style={{ marginTop: "20px", backgroundColor: "red", color: "white", padding: "8px 16px", border: "none", cursor: "pointer" }}>
            상품 삭제
        </button>
      </form>
    </div>
    </>
  );
}

export default ProductEdit;
