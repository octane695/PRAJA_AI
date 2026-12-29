
import { useEffect, useRef, useState } from "react";
import CrystalizedBall from "./CrystalizedBall";
import Particles from "./Particles";
import SwarmCursor from "./SwarmCursor";
import AdminPanel from "./AdminPanel";
import LegalPage from "./LegalPage";
import "./App.css";

// In development Vite proxies /api to FastAPI. Set VITE_API_BASE_URL when
// the frontend and backend are deployed on separate origins.
const API = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/$/, "");
const ORB_CONFIGS = {
  receiving: {
    preset: "eclipse",
    color: "#72cfff",
    size: 0.7,
    crackle: 0.5,
    fill: 0.5,
    interactive: true,
    hoverStrength: 0.7,
    strands: 4,
    flares: 0.4,
    glow: 0.7,
    sparks: 0.35,
    particleCount: 14000,
    motion: "drift",
    depth: 0.7,
    haze: 0.5,
    dustSpeed: 0.8,
  },
  thinking: {
    preset: "frost",
    color: "#b59aff",
    size: 0.7,
    crackle: 0.3,
    fill: 0.6,
    interactive: true,
    hoverStrength: 0.7,
    strands: 3,
    flares: 0.3,
    glow: 0.6,
    sparks: 0.2,
    particleCount: 16000,
    motion: "fall",
    particleShape: "round",
    depth: 0.8,
    sway: 0.4,
    twinkle: 0.4,
    haze: 0.5,
    dustSpeed: 0.7,
  },
  answer: {
    preset: "aurora",
    color: "#72e2bd",
    size: 0.7,
    crackle: 0.6,
    fill: 0.5,
    interactive: true,
    hoverStrength: 0.7,
    strands: 5,
    flares: 0.5,
    glow: 0.8,
    sparks: 0.45,
  },
};

export default function App() {
  const [adminOpen, setAdminOpen] = useState(false);
  const [aiConsent, setAiConsent] = useState(false);
  const [termsChecked, setTermsChecked] = useState(false);
  const [consentOpen, setConsentOpen] = useState(true);
  const [consentClosing, setConsentClosing] = useState(false);
  const consentButtonRef = useRef(null);
  const [recordConsent, setRecordConsent] = useState(false);
  const [language, setLanguage] = useState("te-IN");
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [typedQuestion, setTypedQuestion] = useState("");
  const [error, setError] = useState("");
  const [recognition, setRecognition] = useState(null);
  const [conversationHistory, setConversationHistory] = useState([]);
  const speechUtteranceRef = useRef(null);
  const sarvamAudioRef = useRef(null);
  const speechErrorRef = useRef(false);

  const [locality, setLocality] = useState("");
  const [areaType, setAreaType] = useState("Rural");

  const [analysis, setAnalysis] = useState(null);
  const [contacts, setContacts] = useState([]);
  const [trackingId, setTrackingId] = useState("");
  const [trackingInput, setTrackingInput] = useState("");
  const [trackingResult, setTrackingResult] = useState(null);

  const [loading, setLoading] = useState(false);
  const [trackingLoading, setTrackingLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [message, setMessage] = useState("");

  const selectedLanguage =
    language === "te-IN" ? "Telugu" : "English";
  const canSpeak =
    typeof window !== "undefined" &&
    "speechSynthesis" in window &&
    "SpeechSynthesisUtterance" in window;
  const orbState = loading && !speaking
    ? "thinking"
    : analysis || speaking
    ? "answer"
    : "receiving";

  useEffect(() => {
    if (consentOpen) consentButtonRef.current?.focus();
  }, [consentOpen]);

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  function stopSpeaking() {
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }

    speechUtteranceRef.current = null;
    if (sarvamAudioRef.current) {
      sarvamAudioRef.current.pause();
      sarvamAudioRef.current.currentTime = 0;
      sarvamAudioRef.current = null;
    }
    setSpeaking(false);
  }

  function speakReply(text) {
    if (language === "te-IN") {
      speakSarvamReply(text);
      return;
    }
    speakBrowserReply(text);
  }

  async function speakSarvamReply(text) {
    window.speechSynthesis?.cancel();
    speechUtteranceRef.current = null;
    if (sarvamAudioRef.current) {
      sarvamAudioRef.current.pause();
      sarvamAudioRef.current.currentTime = 0;
    }
    setError("");
    setSpeaking(true);

    try {
      const result = await apiRequest("/api/voice", {
        method: "POST",
        body: JSON.stringify({ text }),
      });
      const audio = new window.Audio(`data:${result.content_type};base64,${result.audio_base64}`);
      sarvamAudioRef.current = audio;
      audio.onended = () => {
        if (sarvamAudioRef.current === audio) {
          sarvamAudioRef.current = null;
          setSpeaking(false);
        }
      };
      audio.onerror = () => {
        if (sarvamAudioRef.current === audio) {
          sarvamAudioRef.current = null;
          setSpeaking(false);
          setError("Sarvam returned audio that this browser could not play.");
        }
      };
      await audio.play();
    } catch (error) {
      if (sarvamAudioRef.current) sarvamAudioRef.current = null;
      setSpeaking(false);
      setError(error.message || "Sarvam Telugu voice is unavailable. The written reply is still below.");
    }
  }

  function speakBrowserReply(text, languageOverride = language) {
    if (!canSpeak) {
      setError("Audio playback is not supported in this browser.");
      return;
    }

    const utterance = new window.SpeechSynthesisUtterance(text);
    utterance.lang = languageOverride;

    const voices = window.speechSynthesis.getVoices();
    const preferredLanguage = languageOverride.toLowerCase();
    const languageVoice =
      voices.find((candidate) => candidate.lang.toLowerCase() === preferredLanguage) ||
      voices.find((candidate) => candidate.lang.toLowerCase().startsWith(preferredLanguage.split("-")[0]));

    const voice = languageVoice ||
      voices.find((candidate) => candidate.lang.toLowerCase() === "en-in") ||
      voices.find((candidate) => candidate.lang.toLowerCase().startsWith("en-"));

    if (voice) utterance.voice = voice;

    utterance.onstart = () => {
      if (speechUtteranceRef.current === utterance) setSpeaking(true);
    };
    utterance.onend = () => {
      if (speechUtteranceRef.current === utterance) {
        speechUtteranceRef.current = null;
        setSpeaking(false);
      }
    };
    utterance.onerror = (event) => {
      if (speechUtteranceRef.current !== utterance) return;

      speechUtteranceRef.current = null;
      setSpeaking(false);
      if (event.error !== "canceled" && event.error !== "interrupted") {
        setError("Could not play the spoken reply. Please try again.");
      }
    };

    window.speechSynthesis.cancel();
    speechUtteranceRef.current = utterance;
    setSpeaking(true);
    window.speechSynthesis.resume();
    try {
      window.speechSynthesis.speak(utterance);
    } catch {
      speechUtteranceRef.current = null;
      setSpeaking(false);
      setError("The browser could not start Telugu audio. Your written reply is still available below.");
    }
  }

  // ======================================
  // MICROPHONE
  // ======================================

  function startListening() {
    if (!aiConsent) {
      setError("Please read and accept the AI and microphone processing notice before speaking.");
      return;
    }

    const SpeechRecognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setError(
        "Speech recognition is not supported in this browser. You can type your question below."
      );
      return;
    }

    stopSpeaking();
    setError("");
    setMessage("");
    setTranscript("");
    setAnalysis(null);
    setContacts([]);
    setRecordConsent(false);

    const speech = new SpeechRecognition();

    speech.lang = language;
    speech.continuous = false;
    speech.interimResults = true;
    let recognizedText = "";
    speechErrorRef.current = false;

    speech.onstart = () => {
      setListening(true);
    };

    speech.onresult = (event) => {
      let words = "";

      for (let i = 0; i < event.results.length; i++) {
        words += event.results[i][0].transcript;
      }

      recognizedText = words.trim();
      setTranscript(words);
    };

    speech.onerror = (event) => {
      const recognitionErrors = {
        network:
          "Speech recognition could not reach the browser's voice service. Check your connection, or type your question below.",
        "not-allowed":
          "Microphone access is blocked. Allow it in your browser settings, or type your question below.",
        "service-not-allowed":
          "The browser's speech recognition service is blocked or unavailable. Try again in Chrome or Edge.",
        "audio-capture":
          "No microphone was detected. Connect or select a microphone and try again.",
        "no-speech":
          "No speech was detected. Try again or type your question below.",
      };

      if (event.error !== "aborted") {
        speechErrorRef.current = true;
        setError(
          recognitionErrors[event.error] ||
            `Speech recognition failed (${event.error || "unknown error"}). Please try again.`
        );
      }

      setListening(false);
      setRecognition(null);
    };

    speech.onend = () => {
      setListening(false);
      setRecognition(null);
      if (!speechErrorRef.current && recognizedText) {
        analyzeComplaint(recognizedText);
      } else if (!speechErrorRef.current) {
        setError("I didn’t catch that. Tap the orb and try again, or type your question below.");
      }
    };

    setRecognition(speech);

    try {
      speech.start();
    } catch {
      setError("Could not start microphone. Please try again.");
      setListening(false);
      setRecognition(null);
    }
  }

  function toggleMicrophone() {
    if (listening && recognition) {
      recognition.stop();
      return;
    }

    startListening();
  }

  function resetConversation() {
    if (listening && recognition) recognition.stop();
    stopSpeaking();
    setConversationHistory([]);
    setTranscript("");
    setTypedQuestion("");
    setAnalysis(null);
    setContacts([]);
    setLocality("");
    setTrackingId("");
    setRecordConsent(false);
    setMessage("");
    setError("");
  }

  // ======================================
  // API ERROR HANDLING
  // ======================================

  async function apiRequest(path, options = {}) {
    let response;
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 60000);
    try {
      response = await fetch(`${API}${path}`, {
        ...options,
        signal: controller.signal,
        headers: {
          "Content-Type": "application/json",
          ...options.headers,
        },
      });
    } catch (error) {
      if (error.name === "AbortError") {
        throw new Error("The AI request took too long. Please try again.");
      }
      throw new Error(
        "Could not reach the PRAJA AI server. Start the FastAPI backend and try again."
      );
    } finally {
      window.clearTimeout(timeoutId);
    }

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(
        data.detail || "Something went wrong."
      );
    }

    return data;
  }

  // ======================================
  // ANALYZE COMPLAINT
  // ======================================

  async function analyzeComplaint(message = transcript) {
    if (!aiConsent) {
      setError("Please accept the AI processing notice before sending a question.");
      return false;
    }
    const complaint = message.trim();

    if (!complaint) {
      setError("Please speak or type your problem first.");
      return false;
    }

    setTranscript(complaint);
    setLoading(true);
    setError("");
    setMessage("");
    setAnalysis(null);
    setContacts([]);
    setTrackingId("");
    setRecordConsent(false);

    try {
      const data = await apiRequest("/api/analyze", {
        method: "POST",
        body: JSON.stringify({
          description: complaint,
          language: selectedLanguage,
          locality,
          area_type: areaType,
          history: conversationHistory,
        }),
      });

      const result = data.analysis;
      if (!result || typeof result !== "object") {
        throw new Error("The AI service returned an empty reply. Please try again.");
      }
      if (!result.reply?.trim() && result.summary?.trim()) {
        result.reply = result.summary.trim();
      }

      setAnalysis(result);
      setConversationHistory((history) =>
        [
          ...history,
          { role: "user", content: complaint },
          { role: "assistant", content: result.reply },
        ].slice(-6)
      );
      if (typeof result.locality === "string" && result.locality.trim()) {
        setLocality(result.locality.trim());
      }
      const spokenReply = result.reply?.trim() || result.summary?.trim();
      if (spokenReply) speakReply(spokenReply);
      else setError("The AI service didn’t include a spoken reply. Please try again.");

      // Fetch matching directory contacts.
      try {
        const directory = await apiRequest(
          `/api/contacts?category=${encodeURIComponent(
            result.category
          )}&area_type=${encodeURIComponent(areaType)}`
        );

        setContacts(directory.contacts || []);
      } catch {
        setMessage(
          "AI analysis completed, but the contact directory is temporarily unavailable."
        );
      }
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    } finally {
      setLoading(false);
    }
  }

  async function submitTypedQuestion(event) {
    event.preventDefault();
    if (await analyzeComplaint(typedQuestion)) {
      setTypedQuestion("");
    }
  }

  // ======================================
  // CREATE PRAJA AI RECORD
  // ======================================

  async function submitComplaint() {
    if (!analysis) return;
    if (!recordConsent) {
      setError("Please accept the complaint-record storage notice before saving.");
      return;
    }

    setSubmitting(true);
    setError("");
    setMessage("");

    try {
      const data = await apiRequest("/api/complaints", {
        method: "POST",
        body: JSON.stringify({
          category: analysis.category,
          description: transcript,
          language: selectedLanguage,
          locality,
          area_type: areaType,
          ai_summary: analysis.summary || "",
          department: analysis.department || "",
        }),
      });

      setTrackingId(data.tracking_id);
      setTrackingInput(data.tracking_id);

      setMessage(
        "Your PRAJA AI record has been created successfully. Save your tracking ID."
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  // ======================================
  // TRACK COMPLAINT
  // ======================================

  async function checkTracking() {
    if (!trackingInput.trim()) {
      setError("Please enter your tracking ID.");
      return;
    }

    setTrackingLoading(true);
    setError("");
    setTrackingResult(null);

    try {
      const data = await apiRequest(
        `/api/complaints/${encodeURIComponent(
          trackingInput.trim()
        )}`
      );

      setTrackingResult(data.complaint);
    } catch (err) {
      setError(err.message);
    } finally {
      setTrackingLoading(false);
    }
  }

  // ======================================
  // UI
  // ======================================

  const legalPages = {
    "/privacy": "privacy",
    "/terms": "terms",
    "/cookies": "cookies",
    "/refunds": "refunds",
  };
  const currentPath = window.location.pathname.replace(/\/$/, "") || "/";
  if (legalPages[currentPath]) return <LegalPage page={legalPages[currentPath]} />;
  if (adminOpen) return <AdminPanel onBack={() => setAdminOpen(false)} />;

  function acceptTerms() {
    setAiConsent(true);
    setConsentClosing(true);
    window.setTimeout(() => setConsentOpen(false), 220);
  }

  return (
    <>
      <Particles
        className="app-particles"
        particleCount={180}
        particleSpread={16}
        speed={0.08}
        particleColors={["#d8ecf8", "#98c0ef", "#b6d9fc"]}
        particleBaseSize={72}
        sizeRandomness={0.7}
        shape="sparkle"
        glow={0.45}
        twinkle={0.35}
        depthOfField={0.15}
        drift="forward"
        driftSpeed={0.3}
        moveParticlesOnHover={false}
        clickBurst={false}
      />

      <SwarmCursor
        className="app-swarm-overlay"
        count={340}
        size={1.6}
        color="#9da7ba"
        accentColor="#d1e4fa"
        spread={64}
        speed={0.65}
        swirl={0.42}
        tail={0.32}
        trail={0.35}
        wander={0.3}
        depth={0.55}
        targets="a, button, input, select, [data-swarm-target]"
        fadeZone="[data-swarm-fade-zone]"
        idle="hide"
        clickEffect="burst"
        hideCursor
      />

      <main className={`app orb-${orbState}${speaking ? " orb-speaking" : ""}`} id="top" inert={consentOpen}>
        <a className="skip-link" href="#voice">Skip to main content</a>
        <header className="topbar">
          <a className="wordmark" href="#top" aria-label="PRAJA AI home">
            <img src="/praja-logo.png" alt="PRAJA AI" />
          </a>
          <div className="availability">
            <span className="status-dot" aria-hidden="true"></span>
            <span>Assistant available</span>
          </div>
        </header>

        <section className="hero" id="voice" aria-labelledby="hero-title">
          <div className="hero-copy">
            <p className="eyebrow">PRAJA AI <span>/</span> CITIZEN ASSISTANCE</p>
            <h1 id="hero-title" lang="te">{"\u0c2e\u0c40 \u0c38\u0c2e\u0c38\u0c4d\u0c2f \u0c0f\u0c2e\u0c3f\u0c1f\u0c3f?"}</h1>

            <p className="hero-description">
              Speak or type in Telugu script, Romanized Telugu, or English.
              PRAJA AI responds aloud in natural Andhra Tenglish.
            </p>

          </div>

          <div className="voice-panel" aria-label="Voice interaction">
            <div className={`orb-transition-box orb-box-${orbState}`}>
              <div className="mic-stage" data-swarm-fade-zone>
                <div className="crystal-ball-layer" aria-hidden="true">
                  <CrystalizedBall
                    {...ORB_CONFIGS[orbState]}
                    className="voice-crystal-ball"
                  />
                </div>
                <button
                  className="mic-button"
                  onClick={toggleMicrophone}
                  aria-label={
                    listening
                      ? "Stop listening"
                      : speaking
                      ? "Interrupt reply and speak"
                      : "Start speaking"
                  }
                  aria-describedby="voice-instruction"
                  aria-pressed={listening}
                  disabled={loading && !analysis}
                  type="button"
                />
              </div>
            </div>

            <p className="mic-instruction" id="voice-instruction" role="status" aria-live="polite">
              {loading
                ? "Sending your question and preparing a reply…"
                : listening
                ? "Listening to your voice"
                : speaking
                ? "PRAJA AI is speaking · tap to respond"
                : conversationHistory.length > 0
                ? "Tap the orb to continue your conversation"
                : "Tap the orb, speak, and PRAJA AI will answer aloud"}
            </p>
            {error && <p className="voice-error" role="alert">{error}</p>}

            <div className="language-picker" role="group" aria-label="Speech language">
              <button
                className={language === "te-IN" ? "active" : ""}
                onClick={() => setLanguage("te-IN")}
                aria-pressed={language === "te-IN"}
                disabled={listening || loading}
                type="button"
              >
                తెలుగు
              </button>
              <button
                className={language === "en-IN" ? "active" : ""}
                onClick={() => setLanguage("en-IN")}
                aria-pressed={language === "en-IN"}
                disabled={listening || loading}
                type="button"
              >
                English
              </button>
            </div>
            <form className="voice-text-form" onSubmit={submitTypedQuestion}>
              <label htmlFor="typed-question">Or type your question</label>
              <textarea
                id="typed-question"
                rows="3"
                maxLength={5000}
                placeholder="Telugu, Romanized Telugu, or English"
                value={typedQuestion}
                onChange={(event) => setTypedQuestion(event.target.value)}
                disabled={loading}
              />
              <button
                className="action-button"
                disabled={loading || !typedQuestion.trim()}
                type="submit"
              >
                {loading ? "Thinking…" : "Ask PRAJA AI"}
              </button>
            </form>
            {conversationHistory.length > 0 && (
              <button
                className="conversation-reset"
                onClick={resetConversation}
                disabled={loading || listening || submitting}
                type="button"
              >
                Start a new conversation
              </button>
            )}
          </div>
        </section>

        <div className="content-area">
          {(transcript || analysis) && (
            <section className="report-section" aria-labelledby="report-title">
              <div className="section-heading">
                <p className="eyebrow">YOUR REPORT</p>
                <h2 id="report-title">Review and continue</h2>
              </div>

              {transcript && (
                <div className="transcript-card">
                  <span className="field-label">TRANSCRIPTION</span>
                  <p>{transcript}</p>
                </div>
              )}

              {transcript && (
                <div className="citizen-details">
                  <div className="field-grid">
                    <div className="field">
                      <label htmlFor="locality">Your locality <span>(optional)</span></label>
                      <input
                        id="locality"
                        type="text"
                        placeholder="Village, colony or area"
                        value={locality}
                        onChange={(e) => setLocality(e.target.value)}
                      />
                    </div>

                    <div className="field">
                      <label htmlFor="areaType">Area type</label>
                      <select
                        id="areaType"
                        value={areaType}
                        onChange={(e) => setAreaType(e.target.value)}
                      >
                        <option value="Rural">Rural</option>
                        <option value="Urban">Urban</option>
                      </select>
                    </div>
                  </div>

                  <button
                    className="action-button"
                    onClick={analyzeComplaint}
                    disabled={loading || listening}
                    type="button"
                  >
                    {loading ? "Reviewing your issue…" : "Get guidance"}
                  </button>
                  {loading && (
                    <p className="inline-status" role="status">
                      Reviewing your description…
                    </p>
                  )}
                </div>
              )}

              {analysis && (
                <section className="result-card" aria-labelledby="analysis-title">
                  <div className="result-heading">
                    <div>
                      <p className="eyebrow">PRAJA AI GUIDANCE</p>
                      <h2 id="analysis-title">{analysis.summary}</h2>
                    </div>
                    <span className="category-label">{analysis.category}</span>
                  </div>

                  {analysis.reply && (
                    <div className="spoken-reply" aria-live="polite">
                      <div>
                        <span className="field-label">SPOKEN REPLY</span>
                        <p>{analysis.reply}</p>
                      </div>
                      {canSpeak ? (
                        <button
                          className="speech-control"
                          onClick={
                            speaking
                              ? stopSpeaking
                              : () => speakReply(analysis.reply)
                          }
                          type="button"
                        >
                          {speaking ? "Stop speaking" : "Hear reply"}
                        </button>
                      ) : (
                        <p className="inline-status">
                          Audio playback is unavailable in this browser.
                        </p>
                      )}
                    </div>
                  )}

                  {analysis.explanation && <p>{analysis.explanation}</p>}

                  {analysis.priority && (
                    <p className="result-meta">
                      Suggested priority: <strong>{analysis.priority}</strong>
                    </p>
                  )}

                  {analysis.steps?.length > 0 && (
                    <div className="result-block">
                      <h3>What you can do next</h3>
                      <ol>
                        {analysis.steps.map((step, index) => (
                          <li key={index}>{step}</li>
                        ))}
                      </ol>
                    </div>
                  )}

                  {analysis.documents?.length > 0 && (
                    <div className="result-block">
                      <h3>Documents that may help</h3>
                      <ul>
                        {analysis.documents.map((doc, index) => (
                          <li key={index}>{doc}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {analysis.clarification && (
                    <p className="clarification">
                      <strong>A little more information may help:</strong>{" "}
                      {analysis.clarification}
                    </p>
                  )}

                  {analysis.department && (
                    <p className="result-meta">
                      Relevant department: <strong>{analysis.department}</strong>
                    </p>
                  )}

                  <div className="result-block contacts-block">
                    <h3>Relevant official contacts</h3>
                    {contacts.length === 0 ? (
                      <p>
                        No matching verified contact is available right now.
                        Please check the relevant official source.
                      </p>
                    ) : (
                      <div className="contact-list">
                        {contacts.map((contact, index) => (
                          <div className="contact-item" key={contact.id || index}>
                            <strong>
                              {contact.office_name ||
                                contact.department ||
                                "Government office"}
                            </strong>
                            {contact.designation && <p>{contact.designation}</p>}
                            {contact.phone && <p>Phone: {contact.phone}</p>}
                            {contact.email && <p>Email: {contact.email}</p>}
                            {contact.address && <p>{contact.address}</p>}
                            {contact.official_source?.url && (
                              <a
                                href={contact.official_source.url}
                                target="_blank"
                                rel="noreferrer"
                              >
                                View official source
                              </a>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="record-actions">
                    <label className="consent-check record-consent">
                      <input
                        type="checkbox"
                        checked={recordConsent}
                        onChange={(event) => setRecordConsent(event.target.checked)}
                      />
                      <span>
                        I agree to save this issue, locality, language, AI summary, and tracking details in PRAJA AI’s Supabase-hosted database so I can check its status later. <a href="/privacy">Privacy notice</a>
                      </span>
                    </label>
                    <button
                      className="action-button"
                      onClick={submitComplaint}
                      disabled={submitting || Boolean(trackingId) || !recordConsent}
                      type="button"
                    >
                      {submitting
                        ? "Creating record…"
                        : trackingId
                        ? "Record created"
                        : "Save PRAJA AI record"}
                    </button>
                    <p>
                      Saving creates a PRAJA AI record; it does not submit a
                      complaint to a government department.
                    </p>
                  </div>
                </section>
              )}

              {trackingId && (
                <div className="tracking-confirmation" role="status">
                  <div>
                    <span className="field-label">YOUR TRACKING ID</span>
                    <strong>{trackingId}</strong>
                  </div>
                  <p>Keep this ID to check your PRAJA AI record later.</p>
                </div>
              )}
            </section>
          )}

          <section className="tracking-section" id="tracking" aria-labelledby="tracking-title">
            <div className="tracking-intro">
              <p className="eyebrow">FOLLOW UP</p>
              <h2 id="tracking-title">Already have a record?</h2>
              <p>Enter your tracking ID to see the latest status saved in PRAJA AI.</p>
            </div>

            <div className="tracking-controls">
              <label htmlFor="tracking-id">Tracking ID</label>
              <div className="tracking-form">
                <input
                  id="tracking-id"
                  type="text"
                  placeholder="Paste your tracking ID"
                  value={trackingInput}
                  onChange={(e) => setTrackingInput(e.target.value)}
                  autoComplete="off"
                />
                <button
                  className="action-button"
                  onClick={checkTracking}
                  disabled={trackingLoading}
                  type="button"
                >
                  {trackingLoading ? "Checking…" : "Check status"}
                </button>
              </div>

              {trackingResult && (
                <div className="tracking-result" aria-live="polite">
                  <div className="tracking-result-heading">
                    <h3>Record status</h3>
                    <span className="category-label">{trackingResult.status}</span>
                  </div>
                  <dl>
                    <div>
                      <dt>Category</dt>
                      <dd>{trackingResult.category}</dd>
                    </div>
                    <div>
                      <dt>Locality</dt>
                      <dd>{trackingResult.locality || "Not provided"}</dd>
                    </div>
                    <div>
                      <dt>Department</dt>
                      <dd>{trackingResult.department || "Not specified"}</dd>
                    </div>
                    <div>
                      <dt>Created</dt>
                      <dd>
                        {trackingResult.created_at
                          ? new Date(trackingResult.created_at).toLocaleString()
                          : "Unavailable"}
                      </dd>
                    </div>
                  </dl>
                  <p className="tracking-note">
                    This shows the status recorded in PRAJA AI; it does not
                    independently confirm government action.
                  </p>
                </div>
              )}
            </div>
          </section>

          {message && <div className="notice notice-success" role="status">{message}</div>}
        </div>

        <footer className="footer">
          <a className="wordmark footer-wordmark" href="#top" aria-label="PRAJA AI home"><img src="/praja-logo.png" alt="" /></a>
          <span>Independent citizen assistance by EPOCH INTELLIGENCE · Not a government website</span>
          <button className="admin-nav-button" type="button" onClick={() => setAdminOpen(true)}>Officer portal</button>
          <nav className="legal-links" aria-label="Legal and privacy information">
            <a href="/privacy">Privacy</a>
            <a href="/terms">Terms</a>
            <a href="/cookies">Cookies</a>
            <a href="/refunds">Refunds</a>
          </nav>
        </footer>
      </main>
      {consentOpen && (
        <div className={`consent-modal-backdrop${consentClosing ? " is-closing" : ""}`}>
          <section className="consent-modal" role="dialog" aria-modal="true" aria-labelledby="consent-title" aria-describedby="consent-description">
            <p className="eyebrow">BEFORE YOU BEGIN</p>
            <h2 id="consent-title">A quick agreement</h2>
            <p id="consent-description">PRAJA AI sends your message and recent conversation to Groq to create a reply. For Telugu spoken replies, Sarvam receives the generated reply text to create audio. If you choose the microphone, your browser may use a speech service to make a transcript. Your question is not filed with a government office.</p>
            <label className="consent-check consent-modal-check">
              <input ref={consentButtonRef} type="checkbox" checked={termsChecked} onChange={(event) => setTermsChecked(event.target.checked)} />
              <span>I agree to the <a href="/terms" target="_blank" rel="noreferrer">Terms and Conditions</a> and have read the <a href="/privacy" target="_blank" rel="noreferrer">Privacy Notice</a>.</span>
            </label>
            <button className="action-button consent-accept" type="button" disabled={!termsChecked} onClick={acceptTerms}>Agree and continue</button>
          </section>
        </div>
      )}
    </>
  );
}
