import { useEffect, useState } from "react";
import "./ContentCard.css";

export default function ContentCard({
  title,
  description,
  mediaClass,
  link,
  imageUrl,
}) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [imageUrl]);

  const showImage = Boolean(imageUrl) && !imgFailed;

  const cardContent = (
    <div className="content-card">
      {showImage ? (
        <div className={`card-media ${mediaClass || ""}`}>
          <img
            src={imageUrl}
            alt={title}
            className="card-media__img"
            onError={() => setImgFailed(true)}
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
