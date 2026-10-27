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

const TermsOfUseModal = ({ isOpen, onClose }) => {

  return (
    <Modal isOpen={isOpen} onClose={onClose} labelledBy="terms-title" className="max-w-4xl">
        <div className="p-6 sm:p-8">
          <div className="mb-6 flex items-start justify-between gap-4">
            <h2 id="terms-title" className="text-3xl font-bold text-slate-900 dark:text-white">Terms of Use</h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close terms of use"
              className="rounded-md p-1 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
            >
              <X className="h-6 w-6" aria-hidden="true" />
            </button>
          </div>

          <div className="space-y-6 text-slate-600 dark:text-slate-300">
            <p className="text-sm text-slate-500 dark:text-slate-400">Last Updated: October 9, 2025</p>
            
            <section>
              <h3 className="mb-3 text-xl font-semibold text-slate-900 dark:text-white">1. Acceptance of Terms</h3>
              <p>By accessing and using the RISK Protocol platform, you accept and agree to be bound by the terms and provisions of this agreement. If you do not agree to these terms, please do not use our services.</p>
            </section>

            <section>
              <h3 className="mb-3 text-xl font-semibold text-slate-900 dark:text-white">2. Use of Service</h3>
              <p>RISK Protocol provides decentralized cryptocurrency risk assessment services. You agree to use the service only for lawful purposes and in accordance with these Terms of Use.</p>
              <ul className="list-disc list-inside mt-2 space-y-1 ml-4">
                <li>You must be at least 18 years old to use this service</li>
                <li>You are responsible for maintaining the confidentiality of your account</li>
                <li>You agree not to use the service for any illegal or unauthorized purpose</li>
              </ul>
            </section>

            <section>
              <h3 className="mb-3 text-xl font-semibold text-slate-900 dark:text-white">3. Risk Assessment Disclaimer</h3>
              <p>The risk assessments provided by RISK Protocol are for informational purposes only and should not be considered as financial advice. Cryptocurrency investments carry inherent risks, and past performance does not guarantee future results.</p>
            </section>

            <section>
              <h3 className="mb-3 text-xl font-semibold text-slate-900 dark:text-white">4. Validator Responsibilities</h3>
              <p>If you participate as a validator, you agree to:</p>
              <ul className="list-disc list-inside mt-2 space-y-1 ml-4">
                <li>Provide accurate and honest risk assessments</li>
                <li>Maintain the minimum required stake</li>
                <li>Comply with all validator requirements and protocols</li>
                <li>Accept the risk of slashing for poor performance</li>
              </ul>
            </section>

            <section>
              <h3 className="mb-3 text-xl font-semibold text-slate-900 dark:text-white">5. Intellectual Property</h3>
              <p>The RISK Protocol platform and its original content, features, and functionality are owned by RISK Protocol and are protected by international copyright, trademark, and other intellectual property laws.</p>
            </section>

            <section>
              <h3 className="mb-3 text-xl font-semibold text-slate-900 dark:text-white">6. Limitation of Liability</h3>
              <p>RISK Protocol shall not be liable for any indirect, incidental, special, consequential, or punitive damages resulting from your use or inability to use the service.</p>
            </section>

            <section>
              <h3 className="mb-3 text-xl font-semibold text-slate-900 dark:text-white">7. Changes to Terms</h3>
              <p>We reserve the right to modify these terms at any time. We will notify users of any material changes via email or through the platform. Continued use of the service after such modifications constitutes acceptance of the updated terms.</p>
            </section>

            <section>
              <h3 className="mb-3 text-xl font-semibold text-slate-900 dark:text-white">8. Governing Law</h3>
              <p>These Terms shall be governed by and construed in accordance with the laws of Switzerland, without regard to its conflict of law provisions.</p>
            </section>

            <section>
              <h3 className="mb-3 text-xl font-semibold text-slate-900 dark:text-white">9. Contact Information</h3>
              <p>For questions about these Terms of Use, please contact us at:</p>
              <p className="mt-2">Email: hello@surestack.tech</p>
            </section>
          </div>
        </div>
    </Modal>
  );
};

export default TermsOfUseModal;