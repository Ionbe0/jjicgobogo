// client/src/socket.js
import { io } from "socket.io-client";

// 환경변수에서 API URL 가져오기
const API_URL = process.env.REACT_APP_API_URL || "http://localhost:4000";

const socket = io(API_URL, {
  withCredentials: true, // 세션 쿠키 공유
});

export default socket;
