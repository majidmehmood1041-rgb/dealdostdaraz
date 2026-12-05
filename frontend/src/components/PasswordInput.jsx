import { useState } from 'react';
import { FaEye, FaEyeSlash, FaCheckCircle, FaTimesCircle } from 'react-icons/fa';
import { passwordRules, strengthOf } from '../utils/password.js';

export default function PasswordInput({
  value, onChange, placeholder = 'Password', showRules = false, name = 'password', autoComplete = 'current-password',
}) {
  const [show, setShow] = useState(false);
  const strength = strengthOf(value);
  return (
    <div className="password-field">
      <div className="input-with-icon">
        <input
          type={show ? 'text' : 'password'}
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete={autoComplete}
          required
        />
        <button type="button" className="eye" onClick={() => setShow((s) => !s)} aria-label={show ? 'Hide password' : 'Show password'}>
          {show ? <FaEyeSlash /> : <FaEye />}
        </button>
      </div>
      {showRules && value && (
        <>
          <div className={`strength level-${strength.level}`}>
            <div className="strength-bar"><span /><span /><span /></div>
            <small>{strength.label}</small>
          </div>
          <ul className="pw-rules">
            {passwordRules.map((r) => {
              const ok = r.test(value);
              return <li key={r.id} className={ok ? 'ok' : ''}>{ok ? <FaCheckCircle /> : <FaTimesCircle />} {r.label}</li>;
            })}
          </ul>
        </>
      )}
    </div>
  );
}
