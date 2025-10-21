import { io } from 'socket.io-client';
const API_BASE = process.env.REACT_APP_API_URL;

// 서버 CORS에 맞춰 withCredentials, 그리고 웹소켓 우선 권장
export const socket = io(API_BASE, {
  withCredentials: true,
  transports: ['websocket', 'polling'],
});

// 소켓 따로 뺀 이유 : 컴포넌트마다 io() 부르면 연결이 여러 개 생겨서 이벤트가 중복 수신/메모리 er . 공용 소켓 모듈로 통일!
