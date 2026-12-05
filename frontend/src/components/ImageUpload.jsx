import { useState } from 'react';
import toast from 'react-hot-toast';
import { FaUpload } from 'react-icons/fa';
import api, { errMsg } from '../api.js';

// Paste an image URL or upload a file to the server. Calls onChange(url).
export default function ImageUpload({ value, onChange, placeholder = 'Paste image URL or upload' }) {
  const [busy, setBusy] = useState(false);

  const upload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('image', file);
    setBusy(true);
    try {
      const { data } = await api.post('/upload', fd);
      onChange(data.url);
      toast.success('Image uploaded');
    } catch (err) { toast.error(errMsg(err)); } finally { setBusy(false); e.target.value = ''; }
  };

  return (
    <div className="image-upload">
      {value && <img src={value} alt="" className="image-preview" />}
      <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} />
      <label className="btn btn-outline btn-sm upload-btn">
        <FaUpload /> {busy ? 'Uploading…' : 'Upload'}
        <input type="file" accept="image/*" onChange={upload} hidden disabled={busy} />
      </label>
    </div>
  );
}
