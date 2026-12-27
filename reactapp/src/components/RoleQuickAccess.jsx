import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { login } from "../api";
import { ROLES } from "../utils/roles";

function RoleQuickAccess() {
  const [isOpen, setIsOpen] = useState(false);
  const [error, setError] = useState("");
  const box = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const close = (e) => {
      if (e.key === "Escape" || (e.type === "mousedown" && !box.current?.contains(e.target))) setIsOpen(false);
    };
    window.addEventListener("keydown", close);
    window.addEventListener("mousedown", close);
    return () => {
      window.removeEventListener("keydown", close);
      window.removeEventListener("mousedown", close);
    };
  }, []);

  const switchTo = async (key) => {
    setError("");
    try {
      const { email, password, path } = ROLES[key];
      const response = await login({ email, password });
      localStorage.setItem("token", response.data.token);
      localStorage.setItem("user", JSON.stringify(response.data));
      setIsOpen(false);
      navigate(path);
    } catch (err) {
      setError(err.response?.data?.message || "Could not switch role.");
    }
  };

  return (
    <div className="position-relative" ref={box}>
      <button type="button" className="vault-icon-button vault-roles-button" onClick={() => setIsOpen(!isOpen)} aria-expanded={isOpen}>
        <i className="fas fa-users-gear" aria-hidden="true"></i>Roles
      </button>
      {isOpen && (
        <div className="position-absolute top-100 end-0 mt-2 professional-card p-2" style={{ width: "260px", maxHeight: "70vh", overflowY: "auto", zIndex: 1050 }}>
          {error && <div role="alert" className="alert-professional-danger mb-2">{error}</div>}
          {Object.entries(ROLES).map(([key, r]) => (
            <button key={key} type="button" className="vault-nav-link w-100 border-0 bg-transparent" onClick={() => switchTo(key)}>
              <i className={`fas ${r.icon}`} aria-hidden="true"></i>{r.name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default RoleQuickAccess;
