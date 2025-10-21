import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { setRooms } from '../store/chatSlice';
import { socket } from '../lib/socket';
import axiosInstance from '../api/axiosInstance';

function ChatList({ userId, isOpen }) {
  const [rooms, setRoomsState] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const fetchRooms = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    setError(null);
    try {
      const res = await axiosInstance.get(`/api/chat/rooms?user=${userId}`);
      const data = res.data;
      
      const uniqueRooms = data.filter((room, index, self) => index === self.findIndex((r) => r.room_id === room.room_id));

      setRoomsState(uniqueRooms);
      dispatch(setRooms(uniqueRooms));

      // 디버깅 로그
      console.log('[ChatList] fetched rooms:', uniqueRooms);
    } catch (err) {
      console.error('채팅방 목록 조회 실패:', err);
      setError(err.message || '방 목록 조회 실패');
    } finally {
      setLoading(false);
    }
  }, [userId, dispatch]);

  useEffect(() => {
    if (isOpen) fetchRooms();
  }, [isOpen, fetchRooms]);

  useEffect(() => {
    fetchRooms();
  }, [fetchRooms]);

  // 내 소켓을 유저 채널에 등록
  useEffect(() => {
    if (!userId) return;
    socket.emit('register_user', userId);
  }, [userId]);

  // 서버에서 "rooms_updated" 오면 즉시 재조회
  useEffect(() => {
    const onRoomsUpdated = () => {
      // 패널이 열려있는 동안만 갱신하고 싶으면 여기서 조건 추가
      //fetchRooms();
      if (isOpen) fetchRooms();
    };
    socket.on('rooms_updated', onRoomsUpdated);
    return () => socket.off('rooms_updated', onRoomsUpdated);
  }, [fetchRooms, isOpen]);

  if (!userId) {
    return <div>로그인 후 채팅방을 이용할 수 있습니다.</div>;
  }

  const leaveRoom = async (roomId) => {
    if (!roomId || !userId) {
      console.error('Room ID or User ID is missing');
      return;
    }
    try {
      const res = await axiosInstance.post('/api/chat/exit', { roomId, userId });
      const data = res.data;

      if (!data.success) {
        console.error('💥 방 나가기 실패:', data);
        return;
      }

      setRoomsState((prev) => {
        const next = prev.filter((r) => r.room_id !== roomId);
        dispatch(setRooms(next)); // prev 기반으로 동기화
        return next;
      });

      // 서버 기준으로 다시 동기화
      fetchRooms();
    } catch (err) {
      console.error('💥 방 나가기 실패:', err);
      setError(err.message || '방 나가기 실패');
    }
  };

  if (loading) return <div style={{ color: '#666', fontSize: 14 }}>불러오는 중...</div>;
  if (error) return <div style={{ color: '#c00', fontSize: 14 }}>에러: {error}</div>;

  return (
    <ul style={{ listStyle: 'none', padding: 0 }}>
      {rooms.length === 0 ? (
        <li>대화 중인 채팅방이 없습니다</li>
      ) : (
        rooms.map((room) => (
          <li key={room.room_id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
            {/* 💬 채팅방 들어가기 버튼 */}
            <button
              onClick={() =>
                navigate(`/chat/${room.room_id}`, {
                  state: { seller_name: room.seller_name },
                })
              }
              style={{ flex: 1, textAlign: 'left' }}
            >
              💬 {room.seller_name} 님과의 대화
            </button>

            <button onClick={() => leaveRoom(room.room_id)} style={{ marginLeft: 10 }}>
              🗑️
            </button>
          </li>
        ))
      )}
    </ul>
  );
}

export default ChatList;
