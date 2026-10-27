import React, { useState } from "react";
import { FileText, Loader2, CheckCircle, AlertCircle } from "lucide-react";
import useLanguageStore from "../../stores/useLanguageStore";

// Same Xano base URL used by the existing Contact form.
const XANO_REPORT_ENDPOINT = "https://x8ki-letl-twmt.n7.xano.io/api:N0B3sNMv/message/send_report";

const ReportForm = () => {
  const { t } = useLanguageStore();

  // Falls back to English if a locale file hasn't been updated yet.
  const text = (key, fallback) => {
    const translated = t(key);
    return translated === key ? fallback : translated;
  };

  const [formData, setFormData] = useState({
    name: "",
    email: "",
  });

  // Status: 'idle' | 'submitting' | 'success' | 'error'
  const [status, setStatus] = useState("idle");

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus("submitting");

    try {
      const response = await fetch(XANO_REPORT_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        throw new Error("Network response was not ok");
      }

      setStatus("success");
      setFormData({ name: "", email: "" });
      setTimeout(() => setStatus("idle"), 5000);
    } catch (error) {
      console.error("Error requesting industry report:", error);
      setStatus("error");
    }
  };

  return (
    <div className="panel p-6 sm:p-8">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label
            htmlFor="report-name"
            className="form-label mb-2 block text-slate-900 dark:text-white"
          >
            {text("report.name", "Name")}
          </label>
          <input
            id="report-name"
            type="text"
            name="name"
            autoComplete="name"
            value={formData.name}
            onChange={handleChange}
            className="field"
            placeholder={text("report.name_placeholder", "Enter your name")}
            required
          />
        </div>

        <div>
          <label
            htmlFor="report-email"
            className="form-label mb-2 block text-slate-900 dark:text-white"
          >
            {text("report.email", "Work Email")}
          </label>
          <input
            id="report-email"
            type="email"
            name="email"
            autoComplete="email"
            value={formData.email}
            onChange={handleChange}
            className="field"
            placeholder="your@email.com"
            required
          />
        </div>

        {/* Announced to screen readers without stealing focus. */}
        <div aria-live="polite" className="space-y-3">
          {status === "success" && (
            <div className="flex items-center gap-2 rounded border border-green-600/60 bg-green-500/15 p-3 text-green-800 dark:border-green-500 dark:text-green-300">
              <CheckCircle size={18} aria-hidden="true" />
              <span>
                {text(
                  "report.success",
                  "Your report is on its way! Check your inbox.",
                )}
              </span>
            </div>
          )}

          {status === "error" && (
            <div className="flex items-center gap-2 rounded border border-red-600/60 bg-red-500/15 p-3 text-red-800 dark:border-red-500 dark:text-red-300">
              <AlertCircle size={18} aria-hidden="true" />
              <span>
                {text(
                  "report.failure",
                  "Something went wrong. Please try again.",
                )}
              </span>
            </div>
          )}
        </div>

        <button
          type="submit"
          disabled={status === "submitting"}
          className="btn-primary w-full"
        >
          {status === "submitting" ? (
            <>
              <Loader2 className="animate-spin" size={20} aria-hidden="true" />
              {text("report.sending", "Sending...")}
            </>
          ) : (
            <>
              <FileText size={20} aria-hidden="true" />
              {text("report.button", "Send Me the Report")}
            </>
          )}
        </button>
      </form>
    </div>
  );
};

const IndustryReport = () => {
  const { t } = useLanguageStore();

  const text = (key, fallback) => {
    const translated = t(key);
    return translated === key ? fallback : translated;
  };

  return (
    <section id="industry-report" className="py-20">
      <div className="glass-card mx-auto max-w-7xl p-6 sm:p-8 lg:p-10">
        <div className="mb-10 text-center">
          <h2 className="text-3xl font-bold text-slate-900 sm:text-4xl dark:text-white">
            {text("report.heading", "Get the Free Industry Report")}
          </h2>
        </div>

        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2">
          <div>
            <p className="mb-8 text-lg text-slate-600 dark:text-slate-300">
              {text(
                "report.sub",
                "Enter your details here and we'll email you our latest crypto risk analysis report.",
              )}
            </p>
            <p className="mb-8 text-lg text-slate-600 dark:text-slate-300">
              {text(
                "report.summary",
                "This report highlights emerging Web3 security threats, focusing on wallet compromise, code vulnerabilities, and social engineering, and proposes continuous risk intelligence solutions.",
              )}
            </p>
            <ul className="space-y-4">
              {[
                text("report.bullet1", "Our key findings"),
                text("report.bullet2", "Security challenges and Gaps"),
                text("report.bullet3", "Is there a solution"),
              ].map((bullet) => (
                <li key={bullet} className="flex items-center gap-3">
                  <CheckCircle
                    className="shrink-0 text-cyan-700 dark:text-cyan-400"
                    size={20}
                    aria-hidden="true"
                  />
                  <span className="text-slate-600 dark:text-slate-300">{bullet}</span>
                </li>
              ))}
            </ul>
          </div>

          <ReportForm />
        </div>
      </div>
    </section>
  );
};

export default IndustryReport;
