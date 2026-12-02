import { useEffect, useState } from "react";

import "./AdminContactInfo.css";
import { apiRequest } from "../../utils/api";

export const CREDENTIALS_UPDATED_EVENT = "tec_admin_credentials_updated";

const DEFAULT_ADMIN_EMAIL = (
  import.meta.env.VITE_ADMIN_USER || "thomas@example.com"
).trim();

function AdminContactInfo() {
  const [formState, setFormState] = useState({
    email: DEFAULT_ADMIN_EMAIL,
    currentPassword: "",
    newPassword: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const loadCurrentAdmin = async () => {
      try {
        const data = await apiRequest("/auth/me");
        if (isMounted && data?.email) {
          setFormState((prev) => ({
            ...prev,
            email: data.email,
          }));
        }
      } catch {
        // Keep fallback email if session check fails
      }
    };

    loadCurrentAdmin();
    return () => {
      isMounted = false;
    };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const trimmedEmail = formState.email.trim();
    const enteredCurrentPassword = formState.currentPassword;
    const trimmedNewPassword = formState.newPassword.trim();

    if (!trimmedEmail) {
      alert("Please enter a valid login email.");
      return;
    }

    if (!enteredCurrentPassword) {
      alert("Please enter your current password.");
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        currentPassword: enteredCurrentPassword,
        newEmail: trimmedEmail,
      };
      if (trimmedNewPassword) {
        payload.newPassword = trimmedNewPassword;
      }

      const updated = await apiRequest("/auth/credentials", {
        method: "PUT",
        body: JSON.stringify(payload),
      });

      const nextEmail = updated?.email || trimmedEmail;

      window.dispatchEvent(
        new CustomEvent(CREDENTIALS_UPDATED_EVENT, {
          detail: { email: nextEmail },
        }),
      );

      setFormState({
        email: nextEmail,
        currentPassword: "",
        newPassword: "",
      });

      alert("Login credentials updated successfully!");
    } catch (err) {
      alert(err.message || "Unable to update credentials.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="contact-info-form">
      <h3>Change Contact Information</h3>
      <form onSubmit={handleSubmit} className="contact-info-form__body">
        <div className="contact-info-form__field">
          <label htmlFor="admin-email">Login Email</label>
          <input
            id="admin-email"
            type="email"
            placeholder="Enter email"
            value={formState.email}
            onChange={(e) =>
              setFormState({ ...formState, email: e.target.value })
            }
            required
          />
        </div>
        <div className="contact-info-form__field">
          <label htmlFor="current-password">Current Password</label>
          <input
            id="current-password"
            type="password"
            placeholder="••••••••"
            value={formState.currentPassword}
            onChange={(e) =>
              setFormState({
                ...formState,
                currentPassword: e.target.value,
              })
            }
            required
          />
        </div>
        <div className="contact-info-form__field">
          <label htmlFor="new-password">New Password (Optional)</label>
          <input
            id="new-password"
            type="password"
            placeholder="Leave blank to keep current"
            value={formState.newPassword}
            onChange={(e) =>
              setFormState({ ...formState, newPassword: e.target.value })
            }
          />
        </div>
        <button
          type="submit"
          className="contact-info-form__submit-btn"
          disabled={isSubmitting}
        >
          {isSubmitting ? "Saving..." : "Save Credentials"}
        </button>
      </form>
    </section>
  );
}

export default AdminContactInfo;
