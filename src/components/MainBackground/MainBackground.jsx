import { useEffect, useState } from "react";
import "./MainBackground.css";
import { settingsApi } from "../../data/settingsData";
import { SETTINGS_UPDATED_EVENT } from "../AdminSettings/AdminSettings";

function getYouTubeId(url) {
  if (!url) return null;
  const regExp =
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/;
  const match = url.match(regExp);
  return match ? match[1] : null;
}

function getVimeoId(url) {
  if (!url) return null;
  const regExp =
    /(?:vimeo\.com\/(?:channels\/(?:\w+)\/|groups\/[^/]+\/videos\/|album\/[^/]+\/video\/|video\/|manage\/videos\/)?|player\.vimeo\.com\/video\/)([0-9]+)/;
  const match = url.match(regExp);
  if (match && match[1]) return match[1];
  const fallback = url.match(/([0-9]{6,})/);
  return fallback ? fallback[1] : null;
}

function buildYouTubeEmbedUrl(youtubeId) {
  const params = new URLSearchParams({
    autoplay: "1",
    mute: "1",
    loop: "1",
    playlist: youtubeId,
    controls: "0",
    disablekb: "1",
    fs: "0",
    modestbranding: "1",
    rel: "0",
    iv_load_policy: "3",
    cc_load_policy: "0",
    playsinline: "1",
  });
  return `https://www.youtube-nocookie.com/embed/${youtubeId}?${params.toString()}`;
}

export default function MainBackground({ activeIndex }) {
  const [customVideos, setCustomVideos] = useState({});

  const loadVideos = () => {
    settingsApi.getSettings().then((data) => {
      setCustomVideos({
        0: data.writingVideoUrl,
        1: data.voiceVideoUrl,
        2: data.filmVideoUrl,
        3: data.musicVideoUrl,
        4: data.galleryVideoUrl,
      });
    });
  };

  useEffect(() => {
    loadVideos();
    window.addEventListener(SETTINGS_UPDATED_EVENT, loadVideos);
    window.addEventListener("storage", loadVideos);
    return () => {
      window.removeEventListener(SETTINGS_UPDATED_EVENT, loadVideos);
      window.removeEventListener("storage", loadVideos);
    };
  }, []);

  const currentIndex =
    typeof activeIndex === "number" && activeIndex >= 0 && activeIndex <= 4
      ? activeIndex
      : 0;
  const url = customVideos[currentIndex] || "";
  const youtubeId = getYouTubeId(url);
  const vimeoId = getVimeoId(url);

  return (
    <div className="main-background">
      <div
        key={`${currentIndex}-${url}`}
        className="main-background__layer is-active"
      >
        {youtubeId ? (
          <div className="main-background__iframe-wrapper">
            <iframe
              className="main-background__youtube"
              src={buildYouTubeEmbedUrl(youtubeId)}
              title={`Background ${currentIndex}`}
              allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
              tabIndex="-1"
              frameBorder="0"
            />
            <div className="main-background__interaction-barrier" />
          </div>
        ) : vimeoId ? (
          <div className="main-background__iframe-wrapper">
            <iframe
              className="main-background__youtube"
              src={`https://player.vimeo.com/video/${vimeoId}?autoplay=1&autopause=0&muted=1&loop=1&background=1&transparent=0`}
              title={`Background ${currentIndex}`}
              allow="autoplay; fullscreen; picture-in-picture"
              tabIndex="-1"
              frameBorder="0"
            />
            <div className="main-background__interaction-barrier" />
          </div>
        ) : url ? (
          <video
            className="main-background__video"
            src={url}
            autoPlay
            loop
            muted
            playsInline
            preload="auto"
          />
        ) : (
          <div className="main-background__fallback" />
        )}
      </div>
      <div className="main-background__overlay" />
    </div>
  );
}
