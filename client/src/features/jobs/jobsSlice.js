import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import api, { errMsg } from '../../api/axios.js';

// holds the candidate's saved job ids so every JobCard can show the right heart
export const fetchSavedIds = createAsyncThunk('jobs/savedIds', async () => (await api.get('/saved-jobs/ids')).data.data);

export const toggleSave = createAsyncThunk('jobs/toggleSave', async ({ jobId, saved }, { rejectWithValue }) => {
  try {
    if (saved) await api.delete(`/saved-jobs/${jobId}`);
    else await api.post(`/saved-jobs/${jobId}`);
    return { jobId, saved: !saved };
  } catch (e) {
    return rejectWithValue(errMsg(e));
  }
});

const slice = createSlice({
  name: 'jobs',
  initialState: { savedIds: [] },
  reducers: { clearSaved: (s) => { s.savedIds = []; } },
  extraReducers: (b) => {
    b.addCase(fetchSavedIds.fulfilled, (s, { payload }) => { s.savedIds = payload; });
    b.addCase(toggleSave.fulfilled, (s, { payload }) => {
      s.savedIds = payload.saved ? [...new Set([...s.savedIds, payload.jobId])] : s.savedIds.filter((id) => id !== payload.jobId);
    });
  },
});

export const { clearSaved } = slice.actions;
export default slice.reducer;
