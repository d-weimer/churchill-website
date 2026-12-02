import { useEffect, useState } from "react";

import "./AdminSocialLinks.css";
import { postsApi } from "../../data/postsData";
import { settingsApi } from "../../data/settingsData";
import { SOCIALS_UPDATED_EVENT } from "../../data/socialLinks";

const INITIAL_SOCIALS = {
  instagram: "",
  youtube: "",
  bandcamp: "",
  soundcloud: "",
  spotify: "",
};

function AdminSocialLinks() {
  const [socials, setSocials] = useState(INITIAL_SOCIALS);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const loadSocials = async () => {
      try {
        const settings = await settingsApi.getSettings();
        if (!isMounted) return;
        setSocials({
          ...INITIAL_SOCIALS,
          ...(settings?.socials && typeof settings.socials === "object"
            ? settings.socials
            : {}),
        });
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    loadSocials();
    return () => {
      isMounted = false;
    };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const normalized = {
      instagram: (socials.instagram || "").trim(),
      youtube: (socials.youtube || "").trim(),
      bandcamp: (socials.bandcamp || "").trim(),
      soundcloud: (socials.soundcloud || "").trim(),
      spotify: (socials.spotify || "").trim(),
    };

    setIsSaving(true);
    try {
      const currentSettings = await settingsApi.getSettings();
      await settingsApi.saveSettings({
        ...currentSettings,
        socials: normalized,
      });

      window.dispatchEvent(
        new CustomEvent(SOCIALS_UPDATED_EVENT, { detail: normalized }),
      );
      setSocials(normalized);

      await postsApi.syncFromSocialLinks(normalized);
      alert("Social links updated successfully!");
    } catch (err) {
      alert(err.message || "Failed to save social links.");
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <section className="social-links-form">
        <h3>Link Socials</h3>
        <p>Loading social links...</p>
      </section>
    );
  }

  return (
    <section className="social-links-form">
      <h3>Link Socials</h3>
      <form onSubmit={handleSubmit} className="social-links-form__body">
        <div className="social-links-form__field">
          <label htmlFor="social-instagram">Instagram URL</label>
          <input
            id="social-instagram"
            type="url"
            placeholder="https://www.instagram.com/..."
            value={socials.instagram}
            onChange={(e) =>
              setSocials({ ...socials, instagram: e.target.value })
            }
          />
        </div>
        <div className="social-links-form__field">
          <label htmlFor="social-youtube">YouTube URL</label>
          <input
            id="social-youtube"
            type="url"
            placeholder="https://www.youtube.com/..."
            value={socials.youtube}
            onChange={(e) =>
              setSocials({ ...socials, youtube: e.target.value })
            }
          />
        </div>
        <div className="social-links-form__field">
          <label htmlFor="social-bandcamp">Bandcamp URL</label>
          <input
            id="social-bandcamp"
            type="url"
            placeholder="https://yourband.bandcamp.com"
            value={socials.bandcamp}
            onChange={(e) =>
              setSocials({ ...socials, bandcamp: e.target.value })
            }
          />
        </div>
        <div className="social-links-form__field">
          <label htmlFor="social-soundcloud">SoundCloud URL</label>
          <input
            id="social-soundcloud"
            type="url"
            placeholder="https://soundcloud.com/..."
            value={socials.soundcloud}
            onChange={(e) =>
              setSocials({ ...socials, soundcloud: e.target.value })
            }
          />
        </div>
        <div className="social-links-form__field">
          <label htmlFor="social-spotify">Spotify URL</label>
          <input
            id="social-spotify"
            type="url"
            placeholder="https://open.spotify.com/..."
            value={socials.spotify}
            onChange={(e) =>
              setSocials({ ...socials, spotify: e.target.value })
            }
          />
        </div>
        <button
          type="submit"
          className="social-links-form__submit-btn"
          disabled={isSaving}
        >
          {isSaving ? "Saving..." : "Save Social Links"}
        </button>
      </form>
    </section>
  );
}

export default AdminSocialLinks;
