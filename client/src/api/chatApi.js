import axios from 'axios';

const BASE_URL = `${process.env.REACT_APP_API_URL}/api/chat`;

// ✅ 채팅방 생성
export const createChatRoom = async (userId, sellerId) => {
  const roomData = {
    user1: userId,
    user2: sellerId,
    roomId: `${userId}_${sellerId}`,
  };

  const response = await axios.post(`${BASE_URL}/create`, roomData);
  return response.data;
};

// ✅ 채팅방 목록 조회
export const getRooms = async (userId) => {
  const response = await axios.get(`${BASE_URL}/rooms`, {
    params: { user: userId },
  });
  return response.data;
};

// ✅ 메시지 보내기
export const sendMessage = async (messageData) => {
  const response = await axios.post(`${BASE_URL}/messages`, messageData);
  return response.data;
};

// ✅ 특정 방 메시지 불러오기
export const getMessages = async (roomId) => {
  const response = await axios.get(`${BASE_URL}/messages`, {
    params: { roomId },
  });
  return response.data;
};

// ✅ 방 나가기
export const exitRoom = async (roomId, userId) => {
  const response = await axios.post(`${BASE_URL}/exit`, { roomId, userId });
  return response.data;
};

// ✅ 방 정보 조회
export const getRoomInfo = async (roomId) => {
  const response = await axios.get(`${BASE_URL}/room-info`, {
    params: { roomId },
  });
  return response.data;
};
