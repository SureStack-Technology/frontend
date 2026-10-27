import React from 'react';
import { X, Play } from 'lucide-react';
import Modal from './Modal';


const PortableText = ({ blocks }) => {
  return blocks.map((block, i) => (
    <p key={i} className="leading-relaxed text-slate-600 dark:text-slate-300">
      {block.children.map((child, j) => (
        <span key={j}><Play size={12} className='inline'/> {child.text}</span>
      ))}
    </p>
  ));
};

const PrivacyPolicyModal = ({ isOpen, onClose }) => {

  return (
    <Modal isOpen={isOpen} onClose={onClose} labelledBy="privacy-title" className="max-w-4xl">
        <div className="p-6 sm:p-8">
          <div className="mb-6 flex items-start justify-between gap-4">
            <h2 id="privacy-title" className="text-3xl font-bold text-slate-900 dark:text-white">Privacy Policy</h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close privacy policy"
              className="rounded-md p-1 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
            >
              <X className="h-6 w-6" aria-hidden="true" />
            </button>
          </div>

          <div className="space-y-6 text-slate-600 dark:text-slate-300">
            <p className="text-sm text-slate-500 dark:text-slate-400">Last Updated: October 9, 2025</p>
            
            <section>
              <h3 className="mb-3 text-xl font-semibold text-slate-900 dark:text-white">1. Information We Collect</h3>
              <p>RISK Protocol collects information to provide and improve our services:</p>
              <ul className="list-disc list-inside mt-2 space-y-1 ml-4">
                <li><strong>Account Information:</strong> Email address, username, and authentication credentials</li>
                <li><strong>Transaction Data:</strong> Blockchain addresses and transaction history for risk assessment</li>
                <li><strong>Usage Data:</strong> How you interact with our platform, including API calls and feature usage</li>
                <li><strong>Device Information:</strong> Browser type, IP address, and device identifiers</li>
              </ul>
            </section>

            <section>
              <h3 className="mb-3 text-xl font-semibold text-slate-900 dark:text-white">2. How We Use Your Information</h3>
              <p>We use the collected information for:</p>
              <ul className="list-disc list-inside mt-2 space-y-1 ml-4">
                <li>Providing risk assessment services</li>
                <li>Improving and personalizing user experience</li>
                <li>Communicating with you about service updates and changes</li>
                <li>Detecting and preventing fraud and abuse</li>
                <li>Complying with legal obligations and regulatory requirements</li>
              </ul>
            </section>

            <section>
              <h3 className="mb-3 text-xl font-semibold text-slate-900 dark:text-white">3. Data Security</h3>
              <p>We implement industry-standard security measures to protect your data:</p>
              <ul className="list-disc list-inside mt-2 space-y-1 ml-4">
                <li>End-to-end encryption for sensitive data</li>
                <li>Secure storage with regular backups</li>
                <li>Multi-factor authentication options</li>
                <li>Regular security audits and penetration testing</li>
              </ul>
            </section>

            <section>
              <h3 className="mb-3 text-xl font-semibold text-slate-900 dark:text-white">4. Data Sharing and Disclosure</h3>
              <p>We do not sell your personal information. We may share your data only in the following circumstances:</p>
              <ul className="list-disc list-inside mt-2 space-y-1 ml-4">
                <li><strong>Service Providers:</strong> Third-party services that help us operate our platform</li>
                <li><strong>Legal Requirements:</strong> When required by law or to protect our rights</li>
                <li><strong>Business Transfers:</strong> In connection with mergers, acquisitions, or asset sales</li>
                <li><strong>With Consent:</strong> When you explicitly authorize us to share your information</li>
              </ul>
            </section>

            <section>
              <h3 className="mb-3 text-xl font-semibold text-slate-900 dark:text-white">5. Blockchain Transparency</h3>
              <p>Please note that blockchain transactions are public by nature. While we protect your account information, on-chain activities may be visible to anyone on the blockchain network.</p>
            </section>

            <section>
              <h3 className="mb-3 text-xl font-semibold text-slate-900 dark:text-white">6. Your Rights</h3>
              <p>You have the right to:</p>
              <ul className="list-disc list-inside mt-2 space-y-1 ml-4">
                <li>Access your personal information</li>
                <li>Request correction of inaccurate data</li>
                <li>Request deletion of your data (subject to legal requirements)</li>
                <li>Object to processing of your personal information</li>
                <li>Export your data in a portable format</li>
              </ul>
            </section>

            <section>
              <h3 className="mb-3 text-xl font-semibold text-slate-900 dark:text-white">7. Cookies and Tracking</h3>
              <p>We use cookies and similar tracking technologies to enhance your experience. You can control cookie preferences through your browser settings, though this may affect functionality.</p>
            </section>

            <section>
              <h3 className="mb-3 text-xl font-semibold text-slate-900 dark:text-white">8. International Data Transfers</h3>
              <p>Your data may be transferred to and processed in countries other than your own. We ensure appropriate safeguards are in place to protect your data in accordance with this Privacy Policy.</p>
            </section>

            <section>
              <h3 className="mb-3 text-xl font-semibold text-slate-900 dark:text-white">9. Data Retention</h3>
              <p>We retain your personal information only as long as necessary to provide our services and comply with legal obligations. Blockchain data is permanent and cannot be deleted.</p>
            </section>

            <section>
              <h3 className="mb-3 text-xl font-semibold text-slate-900 dark:text-white">10. Children's Privacy</h3>
              <p>Our service is not intended for users under 18 years of age. We do not knowingly collect information from children.</p>
            </section>

            <section>
              <h3 className="mb-3 text-xl font-semibold text-slate-900 dark:text-white">11. Changes to Privacy Policy</h3>
              <p>We may update this Privacy Policy from time to time. We will notify you of any material changes by posting the new policy on this page and updating the "Last Updated" date.</p>
            </section>

            <section>
              <h3 className="mb-3 text-xl font-semibold text-slate-900 dark:text-white">12. Contact Us</h3>
              <p>For questions about this Privacy Policy or to exercise your rights, please contact us at:</p>
              <p className="mt-2">Email: hello@surestack.tech</p>
              <p>Address: RISK Protocol Foundation, Zug, Switzerland</p>
            </section>
          </div>
        </div>
    </Modal>
  );
};

export default PrivacyPolicyModal;