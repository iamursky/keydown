export default function TermsPage() {
  return (
    <div className="prose prose-base lg:prose-xl mx-auto w-full max-w-3xl px-4 py-12">
      <h1>Privacy Policy</h1>
      <p>
        <em>Last updated: December 30, 2026</em>
      </p>

      <p>
        KeyDown (&quot;we&quot;, &quot;us&quot;, &quot;our&quot;) is a product of Eternity
        Cat, LLC. This Privacy Policy explains what data we collect, how we use it, and
        your rights regarding that data.
      </p>
      <p>By using KeyDown at keydown.io, you agree to the practices described below.</p>

      <h2>What We Collect</h2>

      <h3>Account Data</h3>
      <p>When you create an account, we collect:</p>
      <ul>
        <li>Email address</li>
        <li>Display name (if provided)</li>
        <li>
          Authentication data via Firebase Authentication (Google sign-in, GitHub sign-in,
          or email/password)
        </li>
      </ul>

      <h3>Typing Data</h3>
      <p>When you use the trainer, we collect:</p>
      <ul>
        <li>Keystroke timing and accuracy per character</li>
        <li>Words per minute (WPM) and accuracy metrics per session</li>
        <li>Error patterns and n-gram statistics used by the adaptive engine</li>
        <li>Session duration and word count</li>
      </ul>
      <p>
        We do <strong>not</strong> record the raw content of what you type outside of the
        trainer interface. Typing data is used solely to power the adaptive engine and
        generate your statistics.
      </p>

      <h3>Technical Data</h3>
      <p>We automatically collect:</p>
      <ul>
        <li>IP address</li>
        <li>Browser type and version</li>
        <li>Device type</li>
        <li>Pages visited and feature usage</li>
        <li>Cookies and similar identifiers</li>
        <li>
          App performance metrics (page load times, network latency) via Firebase
          Performance Monitoring
        </li>
        <li>
          Device attestation signals via Firebase App Check (used to protect our backend
          from abuse; no personal data is collected)
        </li>
      </ul>

      <h2>How We Use Your Data</h2>
      <p>We use collected data to:</p>
      <ul>
        <li>Provide and improve the typing trainer and adaptive engine</li>
        <li>Generate your personal typing statistics and progress charts</li>
        <li>Send transactional emails (account confirmation, password reset)</li>
        <li>Detect and prevent fraud and abuse</li>
        <li>Analyze aggregate, anonymized usage patterns to improve the product</li>
      </ul>
      <p>
        We do <strong>not</strong> sell your personal data to third parties.
      </p>

      <h2>Data Sharing</h2>
      <p>We share personal data only with:</p>
      <ul>
        <li>
          <strong>Google Cloud / Firebase</strong> — for hosting, authentication, database
          (Cloud Firestore), file storage (Cloud Storage), analytics (Google Analytics),
          performance monitoring, and app integrity verification (App Check).
        </li>
        <li>
          <strong>GitHub</strong> — if you sign in with GitHub, we receive your GitHub
          email address and profile information as part of the authentication flow. See{" "}
          <a
            href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement"
            target="_blank"
            rel="noopener noreferrer"
          >
            GitHub&apos;s Privacy Statement
          </a>
          .
        </li>
        <li>
          <strong>Visitors of the leaderboard</strong> — only if you join it: your display
          name, typing speed, improvement, and number of sessions this week.
        </li>
        <li>
          <strong>Law enforcement or legal authorities</strong> — if required by
          applicable law or legal process.
        </li>
      </ul>
      <p>
        We may publish anonymized, aggregate typing statistics (e.g., &quot;most common
        error patterns when switching keyboard layouts&quot;) on our blog or in marketing
        materials. This data cannot be traced back to individual users.
      </p>

      <h2>Cookies and Analytics</h2>
      <p>
        We use essential cookies for authentication and session management. We use Google
        Analytics (via Firebase) to collect anonymized usage data such as page views,
        session duration, and feature usage. This helps us understand how the product is
        used and where to focus improvements. Google Analytics may set its own cookies.
        You can opt out of Google Analytics by installing the{" "}
        <a
          href="https://tools.google.com/dlpage/gaoptout"
          target="_blank"
          rel="noopener noreferrer"
        >
          Google Analytics Opt-out Browser Add-on
        </a>
        . We do not use advertising or third-party tracking cookies.
      </p>

      <h2>Data Retention</h2>
      <p>
        - <strong>Account and typing data</strong> are retained for as long as your
        account is active.
        <br />- <strong>Payment records</strong> from past KeyDown Pro subscriptions
        (KeyDown is now free) are retained as required by tax and accounting regulations
        (typically 7–10 years).
        <br />- When you delete your account, your typing data and personal information
        are deleted. Payment records required by law are retained in anonymized form.
      </p>

      <h2>Your Rights</h2>
      <p>Depending on your location, you may have the right to:</p>
      <ul>
        <li>Access the personal data we hold about you</li>
        <li>Correct inaccurate data</li>
        <li>Delete your account and associated data</li>
        <li>Export your data</li>
        <li>Object to or restrict certain processing</li>
        <li>Withdraw consent where processing is based on consent</li>
      </ul>
      <p>
        To exercise any of these rights, contact us at{" "}
        <a href="mailto:privacy@keydown.io">privacy@keydown.io</a>.
      </p>
      <h3>For EU/EEA Users (GDPR)</h3>
      <p>Our legal bases for processing your data are:</p>
      <ul>
        <li>
          <strong>Contract performance</strong> — processing typing data and account
          information is necessary to provide the service you signed up for.
        </li>
        <li>
          <strong>Legal obligation</strong> — retaining records of past payments as
          required by tax regulations.
        </li>
        <li>
          <strong>Legitimate interest</strong> — fraud prevention, product improvement,
          and aggregate analytics.
        </li>
      </ul>
      <p>
        Your data may be transferred to the United States for processing by our service
        providers (Firebase/Google Cloud). These transfers are protected by Standard
        Contractual Clauses and the EU-US Data Privacy Framework.
      </p>

      <h3>For California Users (CCPA)</h3>
      <p>
        We do not sell or share your personal information as defined by the CCPA. You have
        the right to know what data we collect, request deletion, and opt out of any
        future sale of personal information.
      </p>

      <h2>Data Security</h2>
      <p>We protect your data using:</p>
      <ul>
        <li>HTTPS encryption for all data in transit</li>
        <li>Firebase Authentication for secure account management</li>
        <li>Access controls limiting who can access production data</li>
      </ul>

      <h2>Children</h2>
      <p>
        KeyDown is not directed at children under 16. We do not knowingly collect data
        from children under 16. If you believe a child has provided us with personal data,
        contact us and we will delete it.
      </p>

      <h2>Changes to This Policy</h2>
      <p>
        We may update this Privacy Policy from time to time. We will notify registered
        users of material changes via email. The &quot;Last updated&quot; date at the top
        reflects the most recent revision.
      </p>

      <h2>Contact</h2>
      <p>For privacy-related questions or requests:</p>
      <ul>
        <li>
          Email: <a href="mailto:privacy@keydown.io">privacy@keydown.io</a>
        </li>
        <li>Company: Eternity Cat, LLC</li>
        <li>Address: 16192 Coastal Hwy, Lewes, Delaware, 19958</li>
        <li>Phone: +1 (302) 490-3046</li>
      </ul>
    </div>
  );
}
