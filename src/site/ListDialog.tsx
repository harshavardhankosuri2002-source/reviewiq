import React, { useEffect, useRef, useState } from 'react';
import { UserProfile } from '../types';
import { getCurrentUser, listKnownProfiles, loginUser, logoutUser, saveUserSession } from '../utils/auth';

/** Named lists for people sharing a browser. Nothing leaves the device, so it doesn't pretend to be a login. */
export const ListDialog: React.FC<{ open: boolean; onClose: () => void; onChange: (u: UserProfile) => void }> = ({ open, onClose, onChange }) => {
  const ref = useRef<HTMLDialogElement>(null);
  const [name, setName] = useState('');
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  const current = getCurrentUser();
  const use = (u: UserProfile) => {
    onChange(u);
    setName('');
    onClose();
  };

  return (
    <dialog ref={ref} className="sheet" aria-labelledby="lists-title" onClose={onClose} onClick={e => e.target === ref.current && onClose()}>
      <h2 className="h2" id="lists-title">Whose list?</h2>
      <p>Sharing this computer? Give each person a list. Lists stay in this browser, with no password.</p>
      <ul>
        <li><button type="button" aria-current={current.isGuest || undefined} onClick={() => use(logoutUser())}>Guest</button></li>
        {listKnownProfiles().map(p => (
          <li key={p.id}>
            <button type="button" aria-current={p.id === current.id || undefined} onClick={() => { saveUserSession(p); use(p); }}>{p.name}</button>
          </li>
        ))}
      </ul>
      <form
        onSubmit={e => {
          e.preventDefault();
          const n = name.trim();
          if (n) use(loginUser(`${n.toLowerCase().replace(/\s+/g, '-')}@this-device`, n));
        }}
      >
        <div>
          <label htmlFor="list-name">New list</label>
          <input id="list-name" value={name} onChange={e => setName(e.target.value)} placeholder="Name" autoComplete="off" maxLength={40} />
        </div>
        <button type="submit" className="btn green">Create</button>
      </form>
      <button type="button" className="linkish close" onClick={onClose}>Close</button>
    </dialog>
  );
};
