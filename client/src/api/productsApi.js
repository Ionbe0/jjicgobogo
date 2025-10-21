// import axios from 'axios';

// const BASE_URL = 'http://localhost:4000/api/products';

// // 카테고리 목록 가져오기
// export const getCategories = async () => {
//   const response = await axios.get(`${BASE_URL}/categories`);
//   return response.data;
// };

// // 상품 등록
// export const createProduct = async (productData) => {
//   const response = await axios.post(BASE_URL, productData);
//   return response.data;
// };

// // 상품 리스트 가져오기
// export const getProducts = async (query, category) => {
//   let url = `${BASE_URL}?`;

//   // query가 있을 경우에만 title 파라미터 추가
//   if (query) {
//     url += `title=${query}&`;
//   }

//   // selectedCategory가 있을 경우 카테고리 필터 추가
//   if (category) {
//     url += `category=${category}`;
//   }

//   const response = await axios.get(url);
//   return response.data;
// };

// // 상품 상세 조회
// export const getProductDetail = async (productId) => {
//   const response = await axios.get(`${BASE_URL}/${productId}`);
//   return response.data;
// };

// // ------------------- 찜 상태 확인
// export const getWishlistStatus = async (productId) => {
//   const response = await axios.get(`${BASE_URL}/wishlist/${productId}`, {
//     withCredentials: true,
//   });
//   return response.data; // { isWished: true/false }
// };

// // ------------------- 찜 추가
// export const addToWishlist = async (productId) => {
//   const response = await axios.post(
//     `${BASE_URL}/wishlist`,
//     { productId },
//     { withCredentials: true }
//   );
//   return response.data; // { success: true }
// };

// // ------------------- 찜 삭제
// export const removeFromWishlist = async (productId) => {
//   const response = await axios.delete(`${BASE_URL}/wishlist/${productId}`, {
//     withCredentials: true,
//   });
//   return response.data; // { success: true }
// };

import axiosInstance from './axiosInstance';

const BASE_URL = '/api/products'; // axiosInstance가 이미 baseURL 포함

// 카테고리 목록 가져오기
export const getCategories = async () => {
  const response = await axiosInstance.get(`${BASE_URL}/categories`);
  return response.data;
};

// 상품 등록
export const createProduct = async (productData) => {
  const response = await axiosInstance.post(BASE_URL, productData);
  return response.data;
};

// 상품 리스트 가져오기
export const getProducts = async (query, category) => {
  let url = `${BASE_URL}?`;
  if (query) url += `title=${query}&`;
  if (category) url += `category=${category}`;
  const response = await axiosInstance.get(url);
  return response.data;
};

// 상품 상세 조회
export const getProductDetail = async (productId) => {
  const response = await axiosInstance.get(`${BASE_URL}/${productId}`);
  return response.data;
};

// ------------------- 찜 상태 확인
export const getWishlistStatus = async (productId) => {
  const response = await axiosInstance.get(`${BASE_URL}/wishlist/${productId}`);
  return response.data; // { isWished: true/false }
};

// ------------------- 찜 추가
export const addToWishlist = async (productId) => {
  const response = await axiosInstance.post(`${BASE_URL}/wishlist`, { productId });
  return response.data; // { success: true }
};

// ------------------- 찜 삭제
export const removeFromWishlist = async (productId) => {
  const response = await axiosInstance.delete(`${BASE_URL}/wishlist/${productId}`);
  return response.data; // { success: true }
};
