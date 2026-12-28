import { useState } from "react";
import "./ContentCard.css";

export default function ContentCard({
  title,
  description,
  mediaClass,
  link,
  imageUrl,
}) {
  const [failedUrl, setFailedUrl] = useState(null);

  const imgFailed = Boolean(imageUrl) && failedUrl === imageUrl;
  const showImage = Boolean(imageUrl) && !imgFailed;

  const cardContent = (
    <div className="content-card">
      {showImage ? (
        <div className={`card-media ${mediaClass || ""}`}>
          <img
            src={imageUrl}
            alt={title}
            className="card-media__img"
            onError={() => setFailedUrl(imageUrl)}
          />
        </div>
      ) : (
        <div className={`card-media ${mediaClass || ""}`}></div>
      )}
      <p className="content-card__title">{title}</p>
      <p className="content-card__description">{description}</p>
    </div>
  );

  if (link) {
    return (
      <a
        href={link}
        target="_blank"
        rel="noreferrer"
        className="content-card-link"
      >
        {cardContent}
      </a>
    );
  }

  return cardContent;
}
