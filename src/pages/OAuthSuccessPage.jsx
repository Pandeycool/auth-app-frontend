import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function OAuthSuccessPage() {
  const { restoreSession } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const finishOAuth = async () => {
      await restoreSession();
      navigate("/dashboard", { replace: true });
    };
    finishOAuth();
  }, []);

  return (
    <div className="auth-wrapper">
      <div className="card" style={{ textAlign: "center" }}>
        <h2>Completing Sign-In...</h2>
        <p className="subtitle">Exchanging secure session cookie</p>
      </div>
    </div>
  );
}
