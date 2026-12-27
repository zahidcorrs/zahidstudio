/* Shown in a project's media box until it has real media. */

/* Ready = a video, an image, gallery pictures, or a reel with something to play. */
export function hasMedia(p) {
  return Boolean(
    p.video || p.image
    || p.reel?.video || p.reel?.vimeo
    || p.caseStudy?.gallery?.length
  );
}

export default function ComingSoon() {
  return (
    <div className="coming-soon">
      <i className="cs-dot" aria-hidden="true" />
      <p className="cs-main">More work coming soon</p>
      <p className="cs-sub">This project is being added to the reel.</p>
    </div>
  );
}
