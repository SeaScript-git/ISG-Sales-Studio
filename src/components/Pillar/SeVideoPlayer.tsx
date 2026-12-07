import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { PillarData, VideoChapter } from '../../types/isg';

interface SeVideoPlayerProps {
  pillar: PillarData;
  autoFocusVideo?: boolean;
}

function formatTime(totalSeconds: number): string {
  const sec = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function SeVideoPlayer({ pillar, autoFocusVideo = false }: SeVideoPlayerProps) {
  const [currentTime, setCurrentTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackRate, setPlaybackRate] = useState<1 | 1.25 | 1.5>(1);
  const [voiceEnabled, setVoiceEnabled] = useState(false);

  const chapters = pillar.videoChapters;

  // Reset playback state when switching to another pillar page
  useEffect(() => {
    setCurrentTime(0);
    setIsPlaying(false);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }, [pillar.id]);

  // Smooth playback timer
  useEffect(() => {
    if (!isPlaying) return;
    const interval = window.setInterval(() => {
      setCurrentTime((prev) => {
        const next = prev + 0.25 * playbackRate;
        if (next >= pillar.videoDurationSec) {
          setIsPlaying(false);
          return pillar.videoDurationSec;
        }
        return next;
      });
    }, 250);
    return () => window.clearInterval(interval);
  }, [isPlaying, playbackRate, pillar.videoDurationSec]);

  const activeChapterIndex = useMemo(() => {
    const idx = chapters.findIndex(
      (ch) => currentTime >= ch.startSec && currentTime < ch.endSec,
    );
    return idx >= 0 ? idx : chapters.length - 1;
  }, [chapters, currentTime]);

  const activeChapter: VideoChapter = chapters[activeChapterIndex];

  // Optional English Speech Synthesis synchronized to chapter transitions
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    window.speechSynthesis.cancel();
    if (isPlaying && voiceEnabled) {
      const utterance = new SpeechSynthesisUtterance(activeChapter.script);
      utterance.lang = 'en-US';
      utterance.rate = playbackRate;
      window.speechSynthesis.speak(utterance);
    }

    return () => {
      window.speechSynthesis.cancel();
    };
  }, [isPlaying, voiceEnabled, activeChapter.id, activeChapter.script, playbackRate]);

  // If navigated directly with focusVideo=true, scroll video section into view
  useEffect(() => {
    if (!autoFocusVideo) return;
    const el = document.getElementById('video');
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [autoFocusVideo, pillar.id]);

  const jumpToChapter = (chapter: VideoChapter, startPlaying = true) => {
    setCurrentTime(chapter.startSec);
    if (startPlaying) {
      setIsPlaying(true);
    }
  };

  const togglePlay = () => {
    if (currentTime >= pillar.videoDurationSec) {
      setCurrentTime(0);
      setIsPlaying(true);
      return;
    }
    setIsPlaying((prev) => !prev);
  };

  const cycleSpeed = () => {
    setPlaybackRate((prev) => (prev === 1 ? 1.25 : prev === 1.25 ? 1.5 : 1));
  };

  const speechSupported =
    typeof window !== 'undefined' && 'speechSynthesis' in window;

  return (
    <section id="video" className="section-block" aria-labelledby="video-heading">
      <span className="kind">SE Explainer Video &amp; Live Script</span>
      <h2 id="video-heading" className="section-title">
        {pillar.videoTitle}
      </h2>

      <div className="video-layout">
        <div className="paper-card">
          {/* Animated Studio Presentation Stage */}
          <div className="video-stage" aria-live="off">
            <div className="stage-top">
              <span className="stage-badge">{activeChapter.badge}</span>
              <span style={{ fontFamily: 'var(--mono)', opacity: 0.85 }}>
                Chapter {activeChapterIndex + 1}/{chapters.length} · {formatTime(currentTime)} /{' '}
                {formatTime(pillar.videoDurationSec)}
              </span>
            </div>

            <div className="stage-body">
              <div className="se-presenter-card">
                <div className={`se-presenter-ring ${isPlaying ? 'speaking' : ''}`}>SE</div>
                <strong style={{ display: 'block', fontSize: '0.84rem' }}>Solutions Engineer</strong>
                <span style={{ fontSize: '0.72rem', opacity: 0.8 }}>
                  {isPlaying ? 'Presenting live...' : 'Ready'}
                </span>
              </div>

              <div className="stage-slide">
                <h3>{activeChapter.title}</h3>
                <div className="stage-nodes">
                  {activeChapter.diagramNodes.map((node, index) => (
                    <span key={node} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                      <span className="stage-node">{node}</span>
                      {index < activeChapter.diagramNodes.length - 1 && (
                        <span aria-hidden="true" style={{ opacity: 0.7 }}>
                          →
                        </span>
                      )}
                    </span>
                  ))}
                </div>
                <ul className="stage-bullets">
                  {activeChapter.visualBullets.map((bullet) => (
                    <li key={bullet}>{bullet}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="stage-caption" aria-label="Captions">
              <strong>SE Captions:</strong> {activeChapter.script}
            </div>
          </div>

          {/* Video Controls */}
          <div className="player-controls">
            <div className="scrubber-wrap">
              <label htmlFor={`scrubber-${pillar.id}`} className="kind" style={{ marginBottom: 0 }}>
                Video Timeline &amp; Chapter Markers
              </label>
              <input
                id={`scrubber-${pillar.id}`}
                type="range"
                className="scrubber"
                min={0}
                max={pillar.videoDurationSec}
                step={1}
                value={Math.floor(currentTime)}
                onChange={(e) => setCurrentTime(Number(e.target.value))}
                aria-label="Playback position in SE explainer video"
              />
            </div>

            <div className="controls-row">
              <button type="button" className="btn primary sm" onClick={togglePlay}>
                {isPlaying ? <Pause size={15} aria-hidden="true" /> : <Play size={15} aria-hidden="true" />}
                {isPlaying
                  ? 'Pause'
                  : currentTime >= pillar.videoDurationSec
                    ? 'Replay'
                    : 'Play'}
              </button>

              <button
                type="button"
                className="btn sm"
                disabled={activeChapterIndex === 0}
                onClick={() => jumpToChapter(chapters[Math.max(0, activeChapterIndex - 1)], isPlaying)}
                aria-label="Previous chapter"
              >
                <SkipBack size={14} aria-hidden="true" />
                Back
              </button>

              <button
                type="button"
                className="btn sm"
                disabled={activeChapterIndex === chapters.length - 1}
                onClick={() =>
                  jumpToChapter(
                    chapters[Math.min(chapters.length - 1, activeChapterIndex + 1)],
                    isPlaying,
                  )
                }
                aria-label="Next chapter"
              >
                Next
                <SkipForward size={14} aria-hidden="true" />
              </button>

              <button type="button" className="btn sm" onClick={cycleSpeed}>
                Speed: {playbackRate}x
              </button>

              {speechSupported && (
                <button
                  type="button"
                  className={`btn sm ${voiceEnabled ? 'navy' : ''}`}
                  onClick={() => setVoiceEnabled((prev) => !prev)}
                  aria-pressed={voiceEnabled}
                >
                  {voiceEnabled ? <Volume2 size={14} aria-hidden="true" /> : <VolumeX size={14} aria-hidden="true" />}
                  {voiceEnabled ? 'SE Voice On' : 'SE Voice Off'}
                </button>
              )}

              <span className="time-label">
                {formatTime(currentTime)} / {formatTime(pillar.videoDurationSec)}
              </span>
            </div>

            {/* Chapter Markers */}
            <div className="chapter-markers-bar" role="group" aria-label="Chapter markers">
              {chapters.map((chapter, idx) => {
                const isActive = idx === activeChapterIndex;
                const isSolutionChapter = chapter.visualType === 'case-solution';
                return (
                  <button
                    key={chapter.id}
                    type="button"
                    className={`chapter-chip ${isActive ? 'active' : ''} ${
                      isSolutionChapter ? 'highlight-solution' : ''
                    }`}
                    onClick={() => jumpToChapter(chapter, true)}
                  >
                    <span style={{ display: 'block', fontFamily: 'var(--mono)', fontSize: '0.68rem', color: 'var(--mu)' }}>
                      {formatTime(chapter.startSec)}
                      {isSolutionChapter ? ' · Case Solution' : ''}
                    </span>
                    <span>{chapter.title}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Full SE Script */}
        <div className="paper-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <div>
              <span className="kind">Full SE Script</span>
              <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 800 }}>
                Interactive Chapter Transcript
              </h3>
            </div>
            <CheckCircle2 size={18} style={{ color: 'var(--ok)' }} aria-hidden="true" />
          </div>

          <div className="script-panel">
            {chapters.map((chapter, idx) => {
              const isActive = idx === activeChapterIndex;
              return (
                <button
                  key={chapter.id}
                  type="button"
                  className={`script-segment ${isActive ? 'active' : ''}`}
                  onClick={() => jumpToChapter(chapter, true)}
                >
                  <div className="script-segment-head">
                    <span>{chapter.title}</span>
                    <span style={{ fontFamily: 'var(--mono)', color: 'var(--mu)' }}>
                      {formatTime(chapter.startSec)} – {formatTime(chapter.endSec)}
                    </span>
                  </div>
                  <p>{chapter.script}</p>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
