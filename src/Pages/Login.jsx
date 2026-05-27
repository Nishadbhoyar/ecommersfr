import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/api";

function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Forgot password popup state
  const [showPopup, setShowPopup] = useState(false);
  const [step, setStep] = useState(1);
  const [fpEmail, setFpEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [fpMessage, setFpMessage] = useState("");
  const [fpLoading, setFpLoading] = useState(false);

  // ─── Login ────────────────────────────────────────────────
  const handleLogin = async () => {
    if (!email || !password) {
      setError("Please enter email and password.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const res = await api.post("/user/api/login", { email, password });
      const data = res.data;

      if (data.message === "User not found" || data.message === "Invalid password") {
        setError(data.message);
        return;
      }

      localStorage.setItem("token", data.token);
      localStorage.setItem(
        "user",
        JSON.stringify({
          id: data.id,
          name: data.name,
          email: data.email,
          phone: data.phoneNumber,
          role: data.role,
        })
      );

      if (data.role === "ADMIN") navigate("/admin");
      else navigate("/user");
    } catch (err) {
      setError("Login failed. Check your credentials.");
    } finally {
      setLoading(false);
    }
  };

  // ─── Forgot Password: Step 1 – Send OTP ──────────────────
  const handleSendOtp = async () => {
    if (!fpEmail) { setFpMessage("Enter your email."); return; }
    setFpLoading(true);
    setFpMessage("");
    try {
      const res = await api.post(`/user/api/forgetPassword?email=${fpEmail}`);
      setFpMessage(typeof res.data === "string" ? res.data : "OTP sent to your email.");
      setStep(2);
    } catch {
      setFpMessage("Failed to send OTP. Check the email.");
    } finally {
      setFpLoading(false);
    }
  };

  // ─── Forgot Password: Step 2 – Verify OTP ────────────────
  const handleVerifyOtp = async () => {
    if (!otp) { setFpMessage("Enter the OTP."); return; }
    setFpLoading(true);
    setFpMessage("");
    try {
      const res = await api.get(`/user/api/verifyOtp?otp=${otp}&email=${fpEmail}`);
      setFpMessage(typeof res.data === "string" ? res.data : "OTP verified.");
      setStep(3);
    } catch {
      setFpMessage("Invalid or expired OTP.");
    } finally {
      setFpLoading(false);
    }
  };

  // ─── Forgot Password: Step 3 – Reset Password ────────────
  const handleResetPassword = async () => {
    if (!newPassword) { setFpMessage("Enter new password."); return; }
    setFpLoading(true);
    setFpMessage("");
    try {
      const res = await api.post(
        `/user/api/resetPassword?email=${fpEmail}&newPassword=${newPassword}`
      );
      setFpMessage(typeof res.data === "string" ? res.data : "Password reset successful.");
      setTimeout(() => {
        setShowPopup(false);
        setStep(1);
        setFpEmail("");
        setOtp("");
        setNewPassword("");
        setFpMessage("");
      }, 1500);
    } catch {
      setFpMessage("Failed to reset password.");
    } finally {
      setFpLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-container">

        {/* LEFT */}
        <div className="login-left">
          <h1>Welcome Back</h1>
          <p>Login to continue shopping and explore amazing products with the best offers.</p>
          <img src="https://cdn-icons-png.flaticon.com/512/891/891462.png" alt="shopping" />
        </div>

        {/* RIGHT */}
        <div className="login-right">
          <h2>Login Account</h2>

          {error && <div className="form-error">{error}</div>}

          <input
            type="email"
            placeholder="Enter Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <input
            type="password"
            placeholder="Enter Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleLogin()}
          />

          <div className="login-options">
            <label><input type="checkbox" /> Remember me</label>
            <span
              style={{ color: "#6c63ff", cursor: "pointer", fontWeight: 500 }}
              onClick={() => { setShowPopup(true); setStep(1); setFpMessage(""); }}
            >
              Forgot Password?
            </span>
          </div>

          <button onClick={handleLogin} disabled={loading}>
            {loading ? "Logging in..." : "Login"}
          </button>

          <p className="signup-text">
            Don't have an account? <Link to="/register">Sign Up</Link>
          </p>
        </div>
      </div>

      {/* ─── FORGOT PASSWORD POPUP ─────────────────────────── */}
      {showPopup && (
        <div className="popup-overlay">
          <div className="popup-box">
            <button className="close-btn" onClick={() => setShowPopup(false)}>✕</button>

            {/* Step indicators */}
            <div className="step-indicators">
              {[1,2,3].map(s => (
                <div key={s} className={`step-dot ${step >= s ? "active" : ""}`}>{s}</div>
              ))}
            </div>

            {fpMessage && (
              <div className={`fp-message ${fpMessage.toLowerCase().includes("fail") || fpMessage.toLowerCase().includes("invalid") ? "fp-error" : "fp-success"}`}>
                {fpMessage}
              </div>
            )}

            {step === 1 && (
              <>
                <h3>Forgot Password</h3>
                <p className="popup-desc">Enter your registered email to receive an OTP.</p>
                <input
                  type="email"
                  placeholder="Enter your email"
                  value={fpEmail}
                  onChange={(e) => setFpEmail(e.target.value)}
                />
                <button onClick={handleSendOtp} disabled={fpLoading}>
                  {fpLoading ? "Sending..." : "Send OTP"}
                </button>
              </>
            )}

            {step === 2 && (
              <>
                <h3>Verify OTP</h3>
                <p className="popup-desc">Enter the 6-digit OTP sent to {fpEmail}</p>
                <input
                  type="text"
                  placeholder="Enter OTP"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  maxLength={6}
                />
                <button onClick={handleVerifyOtp} disabled={fpLoading}>
                  {fpLoading ? "Verifying..." : "Verify OTP"}
                </button>
                <span className="back-link" onClick={() => setStep(1)}>← Back</span>
              </>
            )}

            {step === 3 && (
              <>
                <h3>Reset Password</h3>
                <p className="popup-desc">Enter your new password.</p>
                <input
                  type="password"
                  placeholder="New Password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />
                <button onClick={handleResetPassword} disabled={fpLoading}>
                  {fpLoading ? "Resetting..." : "Update Password"}
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default Login;
