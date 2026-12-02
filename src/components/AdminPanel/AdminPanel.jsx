import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import "./AdminPanel.css";
import AdminHeader from "../AdminHeader/AdminHeader";
import AdminSideBar from "../AdminSideBar/AdminSideBar";
import AdminMenuOverlay from "../AdminMenuOverlay/AdminMenuOverlay";
import AdminFooter from "../AdminFooter/AdminFooter";
import AdminContactModal from "../AdminContactModal/AdminContactModal";
import AdminAccount from "../AdminAccount/AdminAccount";
import AdminPosts from "../AdminPosts/AdminPosts";
import AdminSettings from "../AdminSettings/AdminSettings";
import { CREDENTIALS_UPDATED_EVENT } from "../AdminContactInfo/AdminContactInfo";
import { apiRequest } from "../../utils/api";

const DEFAULT_ADMIN_EMAIL = (
  import.meta.env.VITE_ADMIN_USER || "thomas@example.com"
).trim();

function AdminPanel() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isCheckingSession, setIsCheckingSession] = useState(true);
  const [isSubmittingLogin, setIsSubmittingLogin] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [activeEmail, setActiveEmail] = useState(DEFAULT_ADMIN_EMAIL);

  const [activeSection, setActiveSection] = useState("account");
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isContactOpen, setIsContactOpen] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    let isMounted = true;

    const verifySession = async () => {
      try {
        const data = await apiRequest("/auth/me");
        if (!isMounted) return;
        setIsAuthenticated(true);
        if (data?.email) {
          setActiveEmail(data.email);
        }
      } catch {
        if (!isMounted) return;
        setIsAuthenticated(false);
      } finally {
        if (isMounted) {
          setIsCheckingSession(false);
        }
      }
    };

    verifySession();
    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    const handleCredentialsUpdated = (event) => {
      const nextEmail = event?.detail?.email;
      if (typeof nextEmail === "string" && nextEmail.trim()) {
        setActiveEmail(nextEmail.trim());
      }
    };

    window.addEventListener(
      CREDENTIALS_UPDATED_EVENT,
      handleCredentialsUpdated,
    );
    return () => {
      window.removeEventListener(
        CREDENTIALS_UPDATED_EVENT,
        handleCredentialsUpdated,
      );
    };
  }, []);

  const handleCloseAdmin = () => {
    navigate("/");
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    const trimmedEmail = email.trim();
    const trimmedPassword = password.trim();

    if (!trimmedEmail || !trimmedPassword) {
      setAuthError("Please enter both your email and password.");
      return;
    }

    setIsSubmittingLogin(true);
    setAuthError("");

    try {
      const data = await apiRequest("/auth/login", {
        method: "POST",
        body: JSON.stringify({
          email: trimmedEmail,
          password: trimmedPassword,
        }),
      });

      setActiveEmail(data?.email || trimmedEmail);
      setPassword("");
      setIsAuthenticated(true);
    } catch (err) {
      setAuthError(err.message || "Invalid email or password.");
    } finally {
      setIsSubmittingLogin(false);
    }
  };

  const handleLogout = async () => {
    try {
      await apiRequest("/auth/logout", { method: "POST" });
    } catch {
      // Clear client state even if the request encounters an error
    }
    setIsAuthenticated(false);
    setPassword("");
    setActiveSection("account");
  };

  if (isCheckingSession) {
    return (
      <div className="admin-panel admin-panel--login">
        <div className="admin-login-card">
          <p className="admin-login-card__eyebrow">ADMIN PANEL</p>
          <p className="admin-login-card__subtitle">Checking session...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="admin-panel admin-panel--login">
        <div className="admin-login-card">
          <p className="admin-login-card__eyebrow">ADMIN PANEL</p>
          <h1 className="admin-login-card__title">Admin Sign In</h1>
          <p className="admin-login-card__subtitle">
            Sign in to manage account details, posts, and site settings.
          </p>

          <form onSubmit={handleLoginSubmit} className="admin-login-form">
            <div className="admin-login-form__field">
              <label htmlFor="admin-email">Email</label>
              <input
                id="admin-email"
                type="email"
                autoComplete="email"
                placeholder="Enter email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="admin-login-form__field">
              <label htmlFor="admin-password">Password</label>
              <input
                id="admin-password"
                type="password"
                autoComplete="current-password"
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            {authError && (
              <p className="admin-login-form__error" role="alert">
                {authError}
              </p>
            )}

            <div className="admin-login-form__actions">
              <button
                type="submit"
                className="admin-login-form__submit"
                disabled={isSubmittingLogin}
              >
                {isSubmittingLogin ? "Logging In..." : "Log In"}
              </button>
              <button
                type="button"
                className="admin-login-form__back"
                onClick={handleCloseAdmin}
              >
                Back to Site
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-panel">
      <AdminHeader
        onOpenMenu={() => setIsMenuOpen(true)}
        onClose={handleCloseAdmin}
      />

      <AdminMenuOverlay
        isOpen={isMenuOpen}
        onClose={() => setIsMenuOpen(false)}
        activeSection={activeSection}
        onSelectSection={setActiveSection}
      />

      <div className="admin-panel__body">
        <AdminSideBar
          activeSection={activeSection}
          onSelectSection={setActiveSection}
        />

        <main className="admin-panel__workspace">
          <div className="admin-panel__session-bar">
            <span className="admin-panel__session-status">
              Signed in as {activeEmail}
            </span>
            <button
              type="button"
              className="admin-panel__logout-btn"
              onClick={handleLogout}
            >
              Log Out
            </button>
          </div>

          {activeSection === "account" && <AdminAccount />}
          {activeSection === "posts" && <AdminPosts />}
          {activeSection === "settings" && <AdminSettings />}
        </main>
      </div>

      <AdminFooter onOpenContact={() => setIsContactOpen(true)} />

      <AdminContactModal
        isOpen={isContactOpen}
        onClose={() => setIsContactOpen(false)}
      />
    </div>
  );
}

export default AdminPanel;
