import { useSiteNumbers } from '../../data/SiteNumbersContext';
import { useContext, useRef, useState } from 'react';
import { EditableElement, EditableText, PreviewContext } from '../../editor/PageComposer';
import { DeferredPhoto } from '../../components/DeferredPhoto';
import { pictureCredit, pictureProps, useSectionPictures } from '../../components/SitePictures';
import { Reveal } from '../../components/Reveal';
import './missionOverview.css';

const media = import.meta.env.BASE_URL + 'media/mission-overview.mp4';

/** The MP4 is only requested after a visitor deliberately starts playback. */
function OverviewPlayer() {
  const editing = useContext(PreviewContext);
  const pictureFor = useSectionPictures();
  const poster = pictureFor('mission-poster');
  const player = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);
  const [failed, setFailed] = useState(false);

  function play() {
    const video = player.current;
    if (!video || editing?.inspect) return;
    setStarted(true);
    setFailed(false);
    video.src = media;
    video.hidden = false;
    video.focus({ preventScroll: true });
    void video.play().catch(() => setFailed(true));
  }

  return (
    <figure className="mission-film">
      <div className="mission-screen">
        {(!started || failed) && (
          <button type="button" className="mission-play"
            onClick={play} tabIndex={editing?.inspect ? -1 : 0}>
            <DeferredPhoto {...pictureProps('mission-poster', 'Mission video poster', poster, 'mission-poster')}
              aria-hidden="true" width="1280" height="720" />
            <span className="mission-triangle" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="26" height="26"><path d="M6 4.5a1 1 0 0 1 1.5-.86l13 7.5a1 1 0 0 1 0 1.72l-13 7.5A1 1 0 0 1 6 19.5Z" fill="currentColor" /></svg>
            </span>
            <span className="visually-hidden">Play </span>
            <span className="mission-label"><EditableElement id="mission-play-label" as="span" keepDisplay>Our mission</EditableElement>{' '}<span>0:20</span></span>
            <span className="visually-hidden"> silent overview</span>
          </button>
        )}
        <video ref={player} hidden={!started || failed} controls playsInline preload="none"
          aria-label="Our mission, silent video with text" onError={() => setFailed(true)} />
      </div>
      {failed && <p role="status">The video couldn’t play. Try again or read the transcript below.</p>}
      <figcaption>
        <details>
          <summary><EditableElement as="span" id="mission-transcript" keepDisplay>Transcript and credits</EditableElement></summary>
          {poster && <p>Video poster · {pictureCredit(poster)}</p>}
          <p>Over photos of the Solomon Islands and the SR&amp;C team, the following words appear. There is no audio.</p>
          <p>Rising Together, Caring Forever.</p>
          <p>To uplift families in the Solomon Islands by bridging the gap between need and opportunity, empowering lives of dignity, faith, and self-reliance. Educational support from nursery to Form 7. Tanks, sinks, and sanitation for healthier living. Strong families are the foundation of strong communities. Sustainable change, one family at a time.</p>
          <p>Photos supplied by the SR&amp;C team. <a href={import.meta.env.BASE_URL + 'images/credits.txt'}>Photo sources and licenses</a></p>
        </details>
      </figcaption>
    </figure>
  );
}

/** Treat the text and video as two movable layers. Text inside remains editable. */
export function MissionOverview() {
  const facts = useSiteNumbers();
  return (
    <section className="intro-section section-space">
      <div className="mission-pair">
        <EditableElement id="mission-copy" as="div" kind="decoration" className="mission-copy" role="group" aria-label="Mission text group">
          <Reveal>
            <EditableElement id="intro-kicker" as="p" className="section-kicker"><span /> Our mission</EditableElement>
            <h2><EditableText field="title">Uplifting families in the Solomon Islands.</EditableText></h2>
            <p><EditableText field="body">Solomon Rise and Care Association bridges the gap between need and opportunity, so families can live with dignity, faith and self-reliance. We keep children in school, provide clean water, repair homes and create jobs for local people.</EditableText></p>
            <EditableElement id="intro-about-action" as="a" className="text-link" href="#/about">Get to know SR&amp;C <span aria-hidden="true">↗</span></EditableElement>
            <small className="content-note">Founded in {facts.founded} · Based in Honiara, Solomon Islands</small>
          </Reveal>
        </EditableElement>
        <EditableElement id="mission-video" as="div" kind="decoration" className="mission-video" role="group" aria-label="Mission video">
          <OverviewPlayer />
        </EditableElement>
      </div>
    </section>
  );
}
