import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  id: null, //pk (users.id)
  userid: null, //로그인ID
  username: null, //닉네임
  email: null,
  phone: null,
  isLoggedIn: false,
};

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    login: (state, action) => {
      const { id, userid, username } = action.payload;
      state.id = id;
      state.userid = userid;
      state.username = username;
      state.isLoggedIn = true;
      // localStorage에 사용자 정보 저장
      localStorage.setItem('userid', userid);
      localStorage.setItem('username', username);
    },
    logout: (state) => {
      Object.assign(state, initialState);
      // localStorage에서 사용자 정보 삭제
      localStorage.removeItem('userid');
      localStorage.removeItem('username');
    },
    updateUsername: (state, action) => {
      state.username = action.payload; // 닉네임 변경할경우
    },
    setUser: (state, action) => {
      const { id, userid, username, email, phone } = action.payload;
      state.id = id;
      state.userid = userid;
      state.username = username;
      state.email = email;
      state.phone = phone;
      state.isLoggedIn = true;
    },
  },
});

export const { login, logout, updateUsername, setUser } = userSlice.actions;
export default userSlice.reducer;