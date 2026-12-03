import api, { errMsg } from '../api/axios.js';
import toast from 'react-hot-toast';

// files behind authentication (PDF, .ics) must be fetched with the token, then saved from a blob
export async function downloadFile(url, filename) {
  try {
    const res = await api.get(url, { responseType: 'blob' });
    const href = URL.createObjectURL(res.data);
    const a = document.createElement('a');
    a.href = href;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(href);
  } catch (e) {
    // blob error bodies are not parsed automatically
    let msg = errMsg(e);
    try { msg = JSON.parse(await e.response.data.text()).message || msg; } catch { /* keep default */ }
    toast.error(msg);
  }
}
