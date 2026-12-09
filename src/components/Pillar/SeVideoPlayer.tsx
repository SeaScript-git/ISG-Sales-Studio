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

const NOVELTY_VOICE_NAMES = new Set([
  'albert',
  'bad news',
  'bahh',
  'bells',
  'boing',
  'bubbles',
  'cellos',
  'fred',
  'good news',
  'jester',
  'junior',
  'organ',
  'ralph',
  'superstar',
  'trinoids',
  'whisper',
  'wobble',
  'zarvox',
  'eddy',
  'flo',
  'grandma',
  'grandpa',
  'reed',
  'rocko',
  'sandy',
  'shelley',
]);

const PREFERRED_MALE_VOICES: string[] = [
  'andrew',
  'brian',
  'guy',
  'christopher',
  'ryan',
  'eric',
  'steffan',
  'roger',
  'google uk english male',
  'alex',
  'daniel',
  'evan',
  'nathan',
  'aaron',
  'arthur',
  'oliver',
  'tom',
  'lee',
  'gordon',
  'rishi',
  'james',
  'david',
  'mark',
  'george',
];

function getCleanEnglishVoices(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice[] {
  return voices.filter((voice) => {
    if (!voice.lang.toLowerCase().startsWith('en')) return false;
    const baseName = voice.name.split('(')[0].trim().toLowerCase();
    return !NOVELTY_VOICE_NAMES.has(baseName);
  });
}

function pickBestAlexVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | undefined {
  const clean = getCleanEnglishVoices(voices);
  if (clean.length === 0) return voices.find((v) => v.lang.toLowerCase().startsWith('en'));

  const scoreVoice = (voice: SpeechSynthesisVoice): number => {
    const lower = voice.name.toLowerCase();
    let score = 0;
    if (lower.includes('natural') || lower.includes('online') || lower.includes('neural')) {
      score += 120;
    }
    if (lower.includes('male')) score += 60;
    const idx = PREFERRED_MALE_VOICES.findIndex((candidate) => lower.includes(candidate));
    if (idx >= 0) {
      score += 200 - idx * 5;
    }
    if (voice.lang.toLowerCase() === 'en-us') score += 8;
    return score;
  };

  return [...clean].sort((a, b) => scoreVoice(b) - scoreVoice(a))[0];
}

function normalizeForSpeech(text: string): string {
  return text
    .replace(/w\/PAIS\*?/gi, 'with Private AI Services')
    .replace(/PAIS\*?/g, 'P A I S')
    .replace(/z\/OS/gi, 'Z O S')
    .replace(/\bVCF\b/g, 'V C F')
    .replace(/\bVLR\b/g, 'V L R')
    .replace(/\bZTNA\b/g, 'Z T N A')
    .replace(/\bDLP\b/g, 'D L P')
    .replace(/\bCBX\b/g, 'C B X')
    .replace(/\bATP\b/g, 'A T P')
    .replace(/\bPAM\b/g, 'P A M')
    .replace(/\bSWG\b/g, 'S W G')
    .replace(/\bXDR\b/g, 'X D R')
    .replace(/\bANS\b/g, 'A N S')
    .replace(/\bAOD\b/g, 'A O D')
    .replace(/\bTNZ\b/g, 'T N Z')
    .replace(/\bIMS\b/g, 'I M S')
    .replace(/\bESG\b/g, 'E S G')
    .replace(/\bGSLB\b/g, 'G S L B')
    .replace(/\bWAF\b/g, 'W A F')
    .replace(/\bSGOS\b/g, 'S G O S')
    .replace(/\bCICS\b/g, 'C I C S')
    .replace(/\bJCL\b/g, 'J C L')
    .replace(/\bMCP\b/g, 'M C P')
    .replace(/\bOAuth\b/gi, 'O Auth')
    .replace(/\bOIDC\b/g, 'O I D C')
    .replace(/\bDORA\b/g, 'D O R A')
    .replace(/\bNIS2\b/g, 'N I S 2')
    .replace(/\bRBAC\b/g, 'R B A C')
    .replace(/\bCI\/CD\b/gi, 'C I C D')
    .replace(/\bSaaS\b/gi, 'Software as a Service')
    .replace(/\bAPIs\b/g, 'A P Is')
    .replace(/\bAPI\b/g, 'A P I')
    .replace(/\bLLMs\b/g, 'L L Ms')
    .replace(/\bLLM\b/g, 'L L M')
    .replace(/\bGPUs\b/g, 'G P Us')
    .replace(/\bGPU\b/g, 'G P U')
    .replace(/\bXPUs\b/g, 'X P Us')
    .replace(/\bXPU\b/g, 'X P U')
    .replace(/\bTCO\b/g, 'T C O')
    .replace(/\bROI\b/g, 'R O I')
    .replace(/\bSLAs\b/g, 'S L As')
    .replace(/\bSLA\b/g, 'S L A')
    .replace(/\bSLSA-3\b/gi, 'S L S A 3')
    .replace(/\bK8s\b/gi, 'Kubernetes')
    .replace(/\bESX\b/g, 'E S X')
    .replace(/\bMSD\b/g, 'M S D')
    .replace(/\bDb2\b/gi, 'D B 2')
    .replace(/\s*—\s*/g, ', ');
}

export function SeVideoPlayer({ pillar, autoFocusVideo = false }: SeVideoPlayerProps) {
  const [currentTime, setCurrentTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackRate, setPlaybackRate] = useState<1 | 1.25 | 1.5>(1);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoiceUri, setSelectedVoiceUri] = useState('');

  const chapters = pillar.videoChapters;

  // Load clean English voices reactively and auto-select best male SE Alex voice
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const synth = window.speechSynthesis;

    const refreshVoices = () => {
      const clean = getCleanEnglishVoices(synth.getVoices());
      setAvailableVoices(clean);
      setSelectedVoiceUri((prev) => {
        if (prev && clean.some((v) => v.voiceURI === prev)) return prev;
        return pickBestAlexVoice(clean)?.voiceURI ?? '';
      });
    };

    refreshVoices();
    synth.addEventListener?.('voiceschanged', refreshVoices);
    return () => {
      synth.removeEventListener?.('voiceschanged', refreshVoices);
    };
  }, []);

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

  // Natural male "SE Alex" speech synthesis queued sentence-by-sentence per chapter
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    const synth = window.speechSynthesis;
    synth.cancel();

    if (isPlaying && voiceEnabled) {
      const chosenVoice =
        availableVoices.find((v) => v.voiceURI === selectedVoiceUri) ??
        pickBestAlexVoice(availableVoices);
      const sentences = normalizeForSpeech(activeChapter.script)
        .split(/(?<=[.!?])\s+/)
        .map((s) => s.trim())
        .filter(Boolean);

      for (const sentence of sentences) {
        const utterance = new SpeechSynthesisUtterance(sentence);
        if (chosenVoice) {
          utterance.voice = chosenVoice;
        }
        utterance.lang = chosenVoice?.lang || 'en-US';
        utterance.pitch = 0.92;
        utterance.rate = Math.min(1.5, playbackRate * 0.95);
        utterance.volume = 1;
        synth.speak(utterance);
      }
    }

    return () => {
      synth.cancel();
    };
  }, [
    isPlaying,
    voiceEnabled,
    activeChapter.id,
    activeChapter.script,
    playbackRate,
    availableVoices,
    selectedVoiceUri,
  ]);

  // If navigated directly with focusVideo=true, scroll video section into view
  useEffect(() => {
    if (!autoFocusVideo) return;
    const timer = window.setTimeout(() => {
      const el = document.getElementById('video');
      el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 90);
    return () => window.clearTimeout(timer);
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
                <strong style={{ display: 'block', fontSize: '0.84rem' }}>SE Alex</strong>
                <span style={{ fontSize: '0.72rem', opacity: 0.8 }}>
                  {isPlaying ? 'Speaking live...' : 'Solutions Engineer'}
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
              <strong>SE Alex:</strong> {activeChapter.script}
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
                <>
                  <button
                    type="button"
                    className={`btn sm ${voiceEnabled ? 'navy' : ''}`}
                    onClick={() => setVoiceEnabled((prev) => !prev)}
                    aria-pressed={voiceEnabled}
                  >
                    {voiceEnabled ? <Volume2 size={14} aria-hidden="true" /> : <VolumeX size={14} aria-hidden="true" />}
                    {voiceEnabled ? 'Alex Voice On' : 'Alex Voice Off'}
                  </button>
                  {voiceEnabled && availableVoices.length > 0 && (
                    <select
                      className="voice-select"
                      aria-label="Select SE Alex voice"
                      value={selectedVoiceUri}
                      onChange={(e) => setSelectedVoiceUri(e.target.value)}
                    >
                      {availableVoices.map((voice) => (
                        <option key={voice.voiceURI} value={voice.voiceURI}>
                          {voice.name}
                        </option>
                      ))}
                    </select>
                  )}
                </>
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
