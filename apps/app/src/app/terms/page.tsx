import { SOURCE_CODE_URL } from "@/constants/links";

export default function TermsPage() {
  return (
    <div className="prose prose-base lg:prose-xl mx-auto w-full max-w-3xl px-4 py-12">
      <h1>Terms of Service</h1>
      <p>
        <em>Last updated: December 30, 2026</em>
      </p>

      <p>
        These Terms of Service (&quot;Terms&quot;) govern your use of KeyDown, a web-based
        typing trainer available at keydown.io, operated by Eternity Cat, LLC
        (&quot;we&quot;, &quot;us&quot;, &quot;our&quot;), a Delaware limited liability
        company.
      </p>
      <p>
        By creating an account or using KeyDown, you agree to these Terms. If you do not
        agree, do not use the service.
      </p>

      <h2>1. The Service</h2>
      <p>
        KeyDown is an adaptive typing trainer that analyzes your typing patterns and
        generates practice text weighted toward your error-prone letter combinations. The
        service, including all statistics and analytics, is free of charge.
      </p>

      <h2>2. Accounts</h2>
      <p>
        You must create an account to save your progress. You can sign up using Google,
        GitHub, or email/password via Firebase Authentication.
      </p>
      <p>
        You are responsible for maintaining the security of your account credentials. You
        must not share your account or let others access it. You agree to provide accurate
        information when creating your account and to notify us promptly if you suspect
        unauthorized access.
      </p>
      <p>
        We reserve the right to suspend or terminate accounts that violate these Terms.
      </p>

      <h2>3. Acceptable Use</h2>
      <p>You agree not to:</p>
      <ul>
        <li>Use the service to harm, harass, or abuse others</li>
        <li>
          Use automated scripts, bots, or other tools to interact with the service in a
          way that degrades performance or manipulates data (e.g., leaderboard
          manipulation)
        </li>
        <li>Create multiple accounts to circumvent restrictions</li>
        <li>Interfere with or disrupt the service or its infrastructure</li>
        <li>Use the service for any unlawful purpose</li>
      </ul>
      <p>
        We reserve the right to suspend or terminate access for violations of these rules.
      </p>

      <h2>4. Intellectual Property</h2>
      <p>
        The KeyDown source code is open source and licensed under the{" "}
        <a
          href="https://www.gnu.org/licenses/agpl-3.0.html"
          target="_blank"
          rel="noopener noreferrer"
        >
          GNU Affero General Public License v3.0
        </a>
        . It is available at{" "}
        <a href={SOURCE_CODE_URL} target="_blank" rel="noopener noreferrer">
          {SOURCE_CODE_URL.replace("https://", "")}
        </a>
        , and your use of the code is governed by that license.
      </p>
      <p>
        The KeyDown name, logo, and other branding are owned by Eternity Cat, LLC and are
        not licensed under the AGPL. You may not use them in a way that suggests your
        product or service is KeyDown or is endorsed by us.
      </p>
      <p>
        Your typing data belongs to you. We use it only as described in our{" "}
        <a href="/privacy">Privacy Policy</a>.
      </p>

      <h2>5. Leaderboard and Public Data</h2>
      <p>
        You are not on the leaderboard unless you join it. If you do, your display name
        and typing performance metrics (improvement, speed, and number of sessions) are
        visible to anyone. You can leave at any time in your account settings.
      </p>

      <h2>6. Availability and Changes</h2>
      <p>
        We aim to keep KeyDown available at all times but do not guarantee uninterrupted
        service. We may modify, suspend, or discontinue features or the entire service at
        any time, with or without notice.
      </p>

      <h2>7. Disclaimer of Warranties</h2>
      <p>
        KeyDown is provided &quot;as is&quot; and &quot;as available&quot; without
        warranties of any kind, whether express or implied, including but not limited to
        implied warranties of merchantability, fitness for a particular purpose, and
        non-infringement.
      </p>
      <p>
        We do not warrant that the service will be error-free, secure, or uninterrupted,
        or that any defects will be corrected.
      </p>

      <h2>8. Limitation of Liability</h2>
      <p>
        To the maximum extent permitted by law, Eternity Cat, LLC shall not be liable for
        any indirect, incidental, special, consequential, or punitive damages, or any loss
        of data, profits, or revenue, arising out of or related to your use of the
        service.
      </p>
      <p>
        Our total liability for any claim related to the service is limited to the amount
        you paid us in the 12 months preceding the claim, or $50, whichever is greater.
      </p>

      <h2>9. Indemnification</h2>
      <p>
        You agree to indemnify and hold harmless Eternity Cat, LLC from any claims,
        damages, losses, or expenses (including reasonable legal fees) arising from your
        use of the service or your violation of these Terms.
      </p>

      <h2>10. Governing Law and Disputes</h2>
      <p>
        These Terms are governed by the laws of the State of Delaware, United States,
        without regard to conflict of law principles.
      </p>
      <p>
        Any disputes arising from these Terms or your use of the service shall be resolved
        through binding arbitration administered under the rules of the American
        Arbitration Association, conducted in English. You agree to waive your right to a
        jury trial and to participate in a class action.
      </p>
      <p>
        For EU users: nothing in this section limits your rights under mandatory consumer
        protection laws in your country of residence. You retain the right to bring claims
        in your local courts if required by applicable law.
      </p>

      <h2>11. Changes to These Terms</h2>
      <p>
        We may update these Terms from time to time. We will notify registered users of
        material changes via email at least 14 days before they take effect. Continued use
        of the service after changes take effect constitutes acceptance of the revised
        Terms.
      </p>

      <h2>12. Severability</h2>
      <p>
        If any provision of these Terms is found to be unenforceable, the remaining
        provisions remain in full force and effect.
      </p>

      <h2>13. Contact</h2>
      <p>For questions about these Terms:</p>
      <ul>
        <li>
          Email: <a href="mailto:support@keydown.io">support@keydown.io</a>
        </li>
        <li>Company: Eternity Cat, LLC</li>
        <li>Address: 16192 Coastal Hwy, Lewes, Delaware, 19958</li>
        <li>Phone: +1 (302) 490-3046</li>
      </ul>
    </div>
  );
}
