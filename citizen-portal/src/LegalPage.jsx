import { useEffect } from "react";
import "./LegalPage.css";

const titles = {
  privacy: "Privacy notice",
  terms: "Terms of use",
  cookies: "Cookie policy",
  refunds: "Refund policy",
};

export default function LegalPage({ page }) {
  useEffect(() => {
    document.title = `PRAJA AI | ${titles[page] || "Legal information"}`;
  }, [page]);

  return (
    <main className="legal-page">
      <header className="legal-topbar">
        <a href="/" className="legal-brand"><img src="/praja-logo.png" alt="PRAJA AI home" /></a>
        <nav aria-label="Legal pages">
          {Object.entries(titles).map(([key, title]) => <a href={`/${key}`} aria-current={key === page ? "page" : undefined} key={key}>{title}</a>)}
        </nav>
      </header>
      <article className="legal-content">
        <p className="legal-eyebrow">PRAJA AI · INFORMATION</p>
        <h1>{titles[page]}</h1>
        <p className="legal-updated">Draft for owner review · Updated 30 December 2026</p>
        <aside className="legal-draft" role="note">
          Owner review required before public launch: confirm the legal operator name, postal address, monitored privacy and grievance contact, data retention schedule, and provider account settings. This draft does not establish legal compliance.
        </aside>

        {page === "privacy" && <>
          <h2>Who operates this service</h2>
          <p>The site identifies its public-facing operator as Epoch Intelligence. Its registered legal name, address, and privacy contact have not been provided. PRAJA AI is independent citizen assistance. It is not a government website and does not file complaints with government departments.</p>
          <h2>Information handled</h2>
          <ul>
            <li>Messages you type or dictate, selected language, and recent conversation turns sent to answer follow-up questions.</li>
            <li>Locality and area type, when you provide them for guidance.</li>
            <li>If you choose “Save PRAJA AI record”: issue description, category, language, locality, area type, generated summary, department, tracking ID, status, and timestamps.</li>
            <li>For staff sign-in: email and password are sent to Supabase Auth. Its access token is held in browser session storage for the tab session.</li>
            <li>Service providers may process technical request data such as IP address, timestamps, and browser/network metadata in routine operations.</li>
          </ul>
          <h2>Purposes and service providers</h2>
          <p>When you ask for guidance, PRAJA AI’s backend sends your message or transcript, recent conversation context, language, and any locality/area type you provided to Groq to generate a response. The browser’s speech-recognition service may process microphone audio to create a transcript. This app sends the transcript to its backend; it does not directly upload a raw audio file in this flow. Do not include passwords, payment details, health details, or exact home addresses.</p>
          <p>Groq’s Trust Center states that inputs and outputs may be retained for 30 days by default unless an eligible zero-data-retention setting or contract applies. The PRAJA AI account’s setting has not been verified. Check <a href="https://trust.groq.com/faq" target="_blank" rel="noreferrer">Groq’s retention FAQ</a>.</p>
          <p>When Telugu spoken replies are enabled, the generated reply text is sent to Sarvam AI to synthesize audio. PRAJA AI uses Sarvam’s Bulbul text-to-speech API for that step; the Sarvam API key is kept on the backend and is not sent to the browser.</p>
          <p>Saved records, staff authentication, and database operations use Supabase. The project’s region and transfer configuration have not been confirmed. See <a href="https://supabase.com/docs/guides/platform/regions" target="_blank" rel="noreferrer">Supabase region information</a>.</p>
          <h2>Retention and requests</h2>
          <p>No fixed retention period or automatic deletion schedule is visible in this application. Records may remain until an authorized operator or hosting controls delete them. The owner must set a retention schedule and explain how to request access, correction, or deletion.</p>
          <p>Privacy and grievance contact: <strong>[add a monitored email before launch]</strong>. Keep your tracking ID private because it can be used to look up a record’s status.</p>
          <h2>Analytics, cookies, and embedded content</h2>
          <p>Source review found no site analytics or advertising tags, no cookie reads/writes, and no embedded third-party widgets. The admin token uses session storage, not cookies. Google Fonts requests were removed. Microphone speech recognition and links to external websites are third-party interactions; their providers have their own privacy practices.</p>
          <h2>Children and sensitive information</h2>
          <p>This service is not designed to request children’s personal information. If you are under 18, involve a parent or guardian and avoid identifying or sensitive details. The operator must review child-consent and other applicable requirements for the intended audience before launch.</p>
        </>}

        {page === "terms" && <>
          <h2>Service scope</h2>
          <p>PRAJA AI provides AI-generated explanations and can create a PRAJA AI tracking record. It does not submit a complaint to a government department, represent a public authority, or promise a result.</p>
          <h2>AI answers and official action</h2>
          <p>AI answers can be incomplete, outdated, or wrong. Verify important information with the relevant official department. Use that department’s official channel to file or escalate a complaint. This service is not emergency, legal, medical, or financial advice.</p>
          <h2>Responsible use</h2>
          <p>Use the site lawfully. Do not submit another person’s sensitive information, passwords, payment details, or exact home address. Keep staff credentials and tracking IDs private.</p>
          <h2>Third-party services and availability</h2>
          <p>AI generation, Telugu speech synthesis, optional speech recognition, staff authentication, and record storage rely on third-party services described in the Privacy Notice. The service may be unavailable or change. External links are provided for convenience and do not indicate endorsement.</p>
          <h2>Operator and applicable law</h2>
          <p>The public-facing operator is Epoch Intelligence; the legal entity and address remain unconfirmed. Applicable mandatory law continues to apply. A specific governing-law or liability clause needs review after the operator and launch locations are confirmed.</p>
        </>}

        {page === "cookies" && <>
          <h2>Current use</h2>
          <p>The reviewed frontend does not set or read cookies and contains no analytics or advertising tags. Staff access uses sessionStorage, which is browser storage and not a cookie.</p>
          <h2>Third-party services</h2>
          <p>If you choose microphone input, your browser may use its own speech-recognition service, which may have separate data practices. When enabled, Telugu speech synthesis sends the generated reply text to Sarvam AI. External links open the provider’s website. The app does not embed those sites.</p>
          <h2>Consent</h2>
          <p>No cookie banner is currently shown because the reviewed site code has no optional site cookies or trackers. Reassess before adding analytics, advertising, embedded media, or other storage, and for each launch jurisdiction. Browser or hosting infrastructure may have separate technical logging outside this frontend.</p>
        </>}

        {page === "refunds" && <>
          <h2>No paid service at present</h2>
          <p>The current site has no checkout, paid plan, subscription, or payment collection. It does not charge users, so there is currently no payment to refund.</p>
          <p>Before introducing paid features, publish accurate pricing, cancellation, refund, and grievance terms and review applicable consumer-protection requirements.</p>
        </>}

        <h2>Contact</h2>
        <p>Public-facing operator: Epoch Intelligence (legal identity to be confirmed). Privacy and grievance contact: <strong>[add monitored email]</strong>. Postal address: <strong>[add verified address]</strong>.</p>
        <a className="legal-back" href="/">Return to PRAJA AI</a>
      </article>
      <footer className="legal-footer">Independent citizen assistance · Not a government website</footer>
    </main>
  );
}
