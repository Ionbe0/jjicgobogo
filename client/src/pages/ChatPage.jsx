import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
//import io from 'socket.io-client';
import { socket } from '../lib/socket';

const API_BASE = process.env.REACT_APP_API_URL;

function ChatPage() {
  const formatTime = (ts) => {
    if (!ts) return '';
    const d = new Date(ts);

    const M = d.getMonth() + 1; // 달 1~12
    const D = d.getDate();
    const H = d.getHours();
    const m = String(d.getMinutes()).padStart(2, '0'); // 00~59 몇분

    return `${M}월 ${D}일 ${H}시 ${m}분`;
  };
  const { roomId } = useParams();
  const navigate = useNavigate();
  const { id: userId } = useSelector((state) => state.user);
  console.log(userId); // 로그로 확인

  const location = useLocation();

  // state에서 판매자 이름을 가져옴
  const { sellerName: stateSellerName } = location.state || {};
  const [sellerName, setSellerName] = useState(stateSellerName || '');

  console.log(sellerName);
  const [message, setMessage] = useState('');
  const [chatMessages, setChatMessages] = useState([]);
  const [isComposing, setIsComposing] = useState(false);
  const messageEndRef = useRef(null);

  useEffect(() => {
    if (!roomId) return;

    // state에 이름이 없으면 서버에서 받아서 보충
    if (!stateSellerName && userId) {
      fetch(`${API_BASE}/api/chat/room-info?roomId=${roomId}&userId=${userId}`)
        .then((res) => res.json())
        .then((data) => {
          if (data?.sellerName) setSellerName(data.sellerName);
        })
        .catch(console.error);
    }
    socket.emit('join_room', roomId);

    fetch(`${API_BASE}/api/chat/reopen`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ roomId, userId }),
    }).catch(console.error);

    fetch(`${API_BASE}/api/chat/messages?roomId=${roomId}`)
      .then((res) => res.json())
      .then((data) => {
        setChatMessages(data || []);
      })
      .catch((err) => console.error('💥 이전 메시지 로딩 실패:', err));

    const handleReceive = (data) => {
      setChatMessages((prev) => [...prev, data]);
    };

    socket.on('receive_message', handleReceive);

    return () => {
      socket.off('receive_message', handleReceive);
    };
  }, [roomId]);

  useEffect(() => {
    messageEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  const sendMessage = () => {
    if (!message.trim() || !userId) return;

    socket.emit('send_message', {
      roomId,
      senderId: userId,
      message,
    });

    setMessage('');
  };

  return (
    <div style={{ padding: 20 }}>
      <h2>💬 채팅방: {sellerName ? `${sellerName} 님과의 대화` : '대화 중'}</h2> {/* 판매자 이름 표시 */}
      <div className='Chat_btn' style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <button onClick={() => navigate(-1)}>← 돌아가기</button>
        {/* <button onClick={leaveRoom} style={{ marginLeft: 10 }}>
          🗑️{' '}
        </button> */}
      </div>
      <div
        style={{
          marginTop: 20,
          padding: 10,
          border: '1px solid #ccc',
          height: 400,
          overflowY: 'auto',
          background: '#f9f9f9',
          borderRadius: 8,
        }}
      >
        {chatMessages.map((msg, index) => {
          const myId = Number(userId);
          const senderId =
            typeof msg.senderId !== 'undefined'
              ? Number(msg.senderId)
              : typeof msg.sender !== 'undefined' // 혹시 남아있을 구형 데이터 대비
              ? Number(msg.sender)
              : NaN;
          console.log({ msg, senderId, senderName: msg.senderName });

          const isNotice = msg.senderName === '[안내]' || senderId === 0;
          const isMine = !isNotice && !isNaN(senderId) && senderId === myId;
          return (
            <div
              key={index}
              style={{
                textAlign: isNotice ? 'center' : isMine ? 'right' : 'left',
                marginBottom: 12,
              }}
            >
              <div
                style={{
                  display: 'inline-block',
                  background: isNotice ? '#eee' : isMine ? '#cfe9ff' : '#fff',
                  color: '#000',
                  padding: '8px 12px',
                  borderRadius: 16,
                  maxWidth: '60%',
                  wordBreak: 'break-word',
                }}
              >
                {msg.message}
              </div>
              <div style={{ fontSize: '0.75em', color: '#aaa' }}>{formatTime(msg.sent_at || msg.time)}</div>
            </div>
          );
        })}
        <div ref={messageEndRef} />
      </div>
      <div style={{ marginTop: 10, display: 'flex', gap: 10 }}>
        <input
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !isComposing) sendMessage();
          }}
          onCompositionStart={() => setIsComposing(true)}
          onCompositionEnd={() => setIsComposing(false)}
          placeholder='메시지 입력...'
          style={{ padding: 8, flex: 1 }}
        />
        <button onClick={sendMessage}>전송</button>
      </div>
    </div>
  );
}

export default ChatPage;
