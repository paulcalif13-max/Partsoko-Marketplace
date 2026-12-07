import Link from 'next/link';
import type { Metadata } from 'next';
import { PRIVACY_CONFIG as C, PRIVACY_POLICY_VERSION, POLICY_LAST_UPDATED } from '@/lib/privacy';

export const metadata: Metadata = {
  title: 'Privacy Policy | PARTSOKO',
  description: 'How PARTSOKO collects, uses, shares, protects and retains your personal data under the Kenya Data Protection Act, 2019.',
};

const H2 = 'text-lg font-bold text-brandDark mt-10 mb-3';
const P = 'mb-3';
const UL = 'list-disc pl-5 space-y-1.5 mb-3';
const TH = 'text-left bg-gray-100 px-3 py-2 font-semibold text-gray-800 border border-gray-200';
const TD = 'px-3 py-2 align-top border border-gray-200';

function Table({ head, rows }: { head: string[]; rows: string[][] }) {
  return (
    <div className="overflow-x-auto mb-4">
      <table className="w-full text-[13px] border-collapse">
        <thead><tr>{head.map(h => <th key={h} className={TH}>{h}</th>)}</tr></thead>
        <tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j} className={TD}>{c}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}

export default function PrivacyPage() {
  return (
    <div className="bg-surface min-h-[80vh] py-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <article className="bg-white rounded-3xl p-8 md:p-12 shadow-soft border border-gray-100 text-sm text-gray-700 leading-relaxed">
          <h1 className="text-3xl font-extrabold text-brandDark mb-2">Privacy Policy</h1>
          <p className="text-xs text-gray-400 mb-6">
            Version {PRIVACY_POLICY_VERSION} · Last updated {POLICY_LAST_UPDATED} · Prepared under the Data Protection Act, 2019 (Kenya) and its Regulations
          </p>

          <p className={P}>
            This policy explains what personal data {C.brand} collects when you use our website and services, why we
            collect it, who we share it with, how long we keep it, how we protect it, and the rights you have. We
            have written it in plain language. If anything is unclear, contact us using the details in section 14.
          </p>

          <h2 className={H2}>1. Who we are</h2>
          <p className={P}>
            {C.legalName}{C.tradingName ? ` (also trading as ${C.tradingName})` : ''}, {C.address}, is the data
            controller for the personal data described in this policy. We run an online marketplace for vehicle spare
            parts and related services in Kenya: parts sales, import sourcing, towing, mechanic and valuer bookings,
            vehicle financing and insurance connections.
          </p>
          {C.odpcRegistrationNo && (
            <p className={P}>We are registered with the Office of the Data Protection Commissioner (ODPC) under registration number <strong>{C.odpcRegistrationNo}</strong>.</p>
          )}
          <p className={P}>
            Where a seller, mechanic, towing operator, valuer, lender or insurer receives your data to serve you,
            they use it for that purpose and are responsible for their own handling of it (see section 5).
          </p>

          <h2 className={H2}>2. Personal data we collect</h2>
          <Table
            head={['When you…', 'What we collect']}
            rows={[
              ['Create an account', 'Name, email address, phone number, password (stored only as a one-way hash), account type (buyer, seller, mechanic or valuer), the date and policy version you consented to.'],
              ['Sign up as a seller, mechanic or valuer', 'Business and verification details and any documents you upload so we can verify you before activating your account.'],
              ['Buy parts', 'Order contents, delivery address, M-Pesa phone number and transaction receipt number, order status. We never see or store your M-Pesa PIN or full card number.'],
              ['Apply for financing', 'Name, phone, email, vehicle registration, make/model/year, employment status, approximate monthly income, the amount and term requested. This is financial information, so we treat it with extra care and share it only as described in section 5.'],
              ['Request an import quote', 'Name, contact details, the product link, vehicle make/model/year and your notes.'],
              ['Book towing', 'Name, phone, email, pickup location and destination, vehicle registration, the provider you choose.'],
              ['Book a valuation or inspection', 'Name, contact details, vehicle registration, make/model/year, VIN/chassis number, vehicle location and purpose of the valuation.'],
              ['Book a mechanic or request insurance quotes', 'Contact details, vehicle details, service notes and the details needed to compare or issue quotes.'],
              ['Contact us or report a bug', 'Your message, contact details if you give them, the page you were on and basic browser information.'],
              ['Use the part scanner', 'The vehicle you select. A "saved vehicle" is kept only on your own device (see section 11).'],
              ['Visit the site', 'Technical data such as IP address and request logs held by our hosting provider for security and reliability.'],
            ]}
          />
          <p className={P}>
            We do not intentionally collect sensitive data such as health, religion, race, biometric or genetic
            data. Please do not put such information in free-text fields.
          </p>

          <h2 className={H2}>3. Why we use your data and our lawful basis</h2>
          <Table
            head={['Purpose', 'Lawful basis']}
            rows={[
              ['Create and secure your account; process and deliver orders; take payment; arrange towing, valuations, bookings and import sourcing', 'Performing our contract with you, or steps you ask us to take before a contract'],
              ['Passing financing or insurance enquiries to partner lenders and insurers', 'Your consent (given on the form)'],
              ['Verifying sellers, mechanics and valuers; preventing fraud and abuse; keeping the platform secure', 'Our legitimate interests in running a safe marketplace, balanced against your rights'],
              ['Keeping tax, accounting and transaction records; responding to lawful requests from authorities', 'Legal obligation'],
              ['Responding to your messages, bug reports and privacy requests', 'Legitimate interests and, for privacy requests, legal obligation'],
              ['Marketing messages (if we ever send them)', 'Your opt-in consent only, which you can withdraw at any time'],
            ]}
          />

          <h2 className={H2}>4. Consent</h2>
          <p className={P}>
            Where we rely on consent, we ask for it with an unticked box that explains what the data will be used
            for. Consent is optional, specific to that purpose, and you can withdraw it at any time through{' '}
            <Link href="/privacy/request" className="underline font-semibold">Privacy requests</Link>. Withdrawing does not
            affect processing that happened before withdrawal. If you withdraw consent that a service needs
            (for example, a financing application), we may no longer be able to provide that service. We keep a
            record of when you consented and which version of this policy you accepted.
          </p>

          <h2 className={H2}>5. Who we share your data with</h2>
          <ul className={UL}>
            <li><strong>Sellers, mechanics, towing operators and valuers</strong> – only the details needed to fulfil your order or booking (for example, your name, phone number and delivery location).</li>
            <li><strong>Partner lenders and insurers</strong> – only when you submit a financing or insurance request and consent to it. They then handle your data under their own privacy notices.</li>
            <li><strong>Payment providers</strong> – Safaricom (M-Pesa) and any card payment provider process your payment details.</li>
            <li><strong>Service providers (data processors)</strong> – hosting, database, email delivery and messaging providers that process data on our instructions and must protect it.</li>
            <li><strong>WhatsApp</strong> – if you choose to continue a conversation with us on WhatsApp, that exchange is also subject to WhatsApp's own terms and privacy policy.</li>
            <li><strong>Authorities</strong> – where the law requires it, or to establish, exercise or defend legal claims.</li>
          </ul>
          <p className={P}><strong>We do not sell your personal data.</strong></p>

          <h2 className={H2}>6. Transfers outside Kenya</h2>
          <p className={P}>
            Some of our service providers (for example cloud hosting and email delivery) may store or process data
            outside Kenya. We transfer personal data abroad only where the Data Protection Act allows it, such as to
            recipients with appropriate safeguards or with your consent, and we require providers to protect your data to a comparable standard.
          </p>

          <h2 className={H2}>7. How long we keep your data</h2>
          <Table
            head={['Data', 'We keep it for up to']}
            rows={[
              ['Account details', 'While your account is open, then up to 24 months after closure unless you ask for earlier deletion'],
              ['Orders, receipts and payment records', 'At least 5 years, because tax and accounting rules require it'],
              ['Financing applications that are declined, withdrawn or inactive', '12 months'],
              ['Import, towing, valuation and booking requests', '24 months'],
              ['Verification documents of sellers, mechanics and valuers', 'While the account is active, then 12 months'],
              ['Contact messages and bug reports', '12 months'],
              ['Server and security logs', '90 days'],
              ['Privacy request and consent records', '3 years, so we can show we handled your request properly'],
            ]}
          />
          <p className={P}>When the period ends we delete the data or irreversibly anonymise it.</p>

          <h2 className={H2}>8. How we protect your data</h2>
          <ul className={UL}>
            <li>Connections to our site use HTTPS encryption.</li>
            <li>Passwords are stored using a one-way hash and are never visible to staff.</li>
            <li>Access to administrative tools requires a verified administrator account, and staff see only the data their role needs.</li>
            <li>Sign-in and registration are rate-limited to resist password-guessing attacks.</li>
            <li>We review and update our security measures regularly.</li>
          </ul>
          <p className={P}>
            No system is completely secure. If a breach is likely to put your rights at risk, we will notify the ODPC
            within 72 hours of becoming aware of it and tell you without unreasonable delay, explaining what happened and what you can do.
          </p>

          <h2 className={H2}>9. Your rights</h2>
          <p className={P}>Under the Data Protection Act, 2019 you have the right to:</p>
          <Table
            head={['Right', 'We will respond within']}
            rows={[
              ['Be told what data we hold and get a copy (access)', '7 days'],
              ['Have inaccurate or incomplete data corrected', '14 days'],
              ['Have your data erased', '14 days'],
              ['Object to, or ask us to restrict, how we use your data', '14 days'],
              ['Receive your data in a portable format and have it sent to another provider', '30 days'],
              ['Withdraw consent at any time', 'Promptly, and within 14 days'],
            ]}
          />
          <p className={P}>
            We may refuse or limit a request only where the law allows (for example, we cannot delete tax records
            we must keep) and will tell you why. We may ask you to confirm your identity so that your data is not
            disclosed to someone else. There is no charge for ordinary requests. We do not make decisions about you
            based solely on automated processing; our calculators and comparison tools give estimates, and if a
            partner lender or insurer uses automated decisions they must tell you.
          </p>
          <p className={P}>
            To use these rights, complete the{' '}
            <Link href="/privacy/request" className="underline font-semibold">Privacy requests form</Link> or email {C.privacyEmail}.
          </p>

          <h2 className={H2}>10. Children</h2>
          <p className={P}>
            Our services are for adults. We do not knowingly collect data from anyone under 18. If you believe a
            child has given us personal data, contact us and we will delete it.
          </p>

          <h2 className={H2}>11. Cookies and local storage</h2>
          <p className={P}>
            We do not use advertising or cross-site tracking cookies. To work, the site stores some information in
            your browser's local storage: your sign-in session, your shopping cart, and (if you choose to save it) a
            vehicle for faster part searches. These stay on your device and you can clear them in your browser
            settings. If we add analytics or marketing tools in future, we will update this policy and ask for your
            consent first where required.
          </p>

          <h2 className={H2}>12. Links to other sites</h2>
          <p className={P}>Our site links to services such as WhatsApp and to third-party seller or product pages. We are not responsible for their privacy practices.</p>

          <h2 className={H2}>13. Complaints</h2>
          <p className={P}>
            Please tell us first so we can put things right. You also have the right to lodge a complaint with the
            Office of the Data Protection Commissioner (ODPC) at{' '}
            <a href="https://www.odpc.go.ke" className="underline font-semibold" target="_blank" rel="noreferrer">www.odpc.go.ke</a>.
          </p>

          <h2 className={H2}>14. Contact us</h2>
          <p className={P}>
            Privacy contact: {C.privacyEmail} · {C.phone} · {C.address}
          </p>

          <h2 className={H2}>15. Changes to this policy</h2>
          <p className={P}>
            We will update this page when our practices change and show the new version number and date. For
            material changes we will notify you and, where needed, ask for your consent again.
          </p>
        </article>
      </div>
    </div>
  );
}
