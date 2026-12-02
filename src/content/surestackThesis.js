// Canonical copy of the SureStack thesis, rendered at /thesis.
// Source document: docs/SureStack-Thesis.docx — keep both in sync when edited.

export const THESIS = {
  eyebrow: 'SureStack Thesis',
  title: 'Trust in the Era of Continuous and Programmable Risk Intelligence',
  intro: [
    'In a digital asset and tokenized economy where value moves 24/7, across borders, and within seconds, trust can no longer be managed through periodic checks or slow, manual processes.',
    'Many risk and trust mechanisms across legacy finance and enterprise workflows still rely on static reports, manual reviews, fragmented data sources, and high intermediation costs. While blockchains and digital assets have fundamentally transformed transaction speed, global reach, and composability, keeping risk and trust management stuck in legacy workflows has become one of the biggest structural bottlenecks.',
  ],
  pullQuote:
    "For digital assets and tokenized finance to generate durable value at institutional and mass scale, risk intelligence must evolve from a one-time check into a continuous, real-time, and programmable infrastructure layer.",
  sections: [
    {
      id: 'legacy-trust-model',
      number: 'I',
      title: 'Limits of the Legacy Trust Model',
      paragraphs: ["Traditional approaches to risk and trust fall short of today's speed for three core reasons:"],
      points: [
        {
          label: 'Static and backward-looking',
          text: 'One-off audits or periodic reviews struggle to capture rapidly shifting market conditions, contract behaviors, and on-chain dynamics.',
        },
        {
          label: 'Fragmented and context-poor data',
          text: 'Risk signals are scattered across disconnected sources, making it harder for decision-makers to access a unified intelligence layer they can act on quickly.',
        },
        {
          label: 'High friction and cost of trust',
          text: 'Layered intermediation and manual workflows drive up costs while eroding speed advantages.',
        },
      ],
    },
    {
      id: 'new-reality',
      number: 'II',
      title: 'The New Reality: Intersection of Two Mechanisms',
      paragraphs: ['Structures creating durable, scalable value across the digital asset ecosystem combine two core effects:'],
      points: [
        {
          label: 'Compressing the cost of trust intermediation',
          text: 'Automating and standardizing risk analysis, monitoring, and early warning to reduce the time, operational overhead, and intermediation costs institutions and individuals pay to establish trust.',
        },
        {
          label: 'Enabling new trust capabilities',
          text: 'Making real-time risk visibility and proactive protection possible — things legacy systems structurally cannot deliver at 24/7 speed or multi-layered scale.',
        },
      ],
      closing:
        'Trust is no longer just an "approval gate" — it is a dynamic intelligence layer embedded directly into the network, protocol, and transaction flow.',
    },
    {
      id: 'surestack-approach',
      number: 'III',
      title: 'The SureStack Approach: Building Risk as an Infrastructure Layer',
      paragraphs: [
        'Rather than treating risk intelligence as a fragmented toolkit, SureStack is building an end-to-end decision and protection layer for both institutions (B2B Risk-as-a-Service) and individuals:',
      ],
      points: [
        {
          label: 'AI-powered risk intelligence',
          text: 'Turning complex, high-volume signals into clear, measurable, and actionable risk scores and insights.',
        },
        {
          label: 'Two-sided value creation',
          text: 'Delivering scalable risk infrastructure to institutional, wallet, financial, and ecosystem partners on the B2B side, while supporting informed decision-making across user tiers (Prime, Alpha, Atlas) on the B2C side.',
        },
        {
          label: 'Balancing trust and velocity',
          text: 'Growing the ecosystem by making flows safer and more predictable without slowing down innovation or execution.',
        },
      ],
    },
    {
      id: 'looking-ahead',
      number: 'IV',
      title: 'Looking Ahead: Why Now',
      paragraphs: [
        'As tokenized assets, institutional participation, and on-chain financial products expand, attack surfaces and risk scenarios are growing both more diverse and faster-moving.',
        'For institutions, risk management is shifting from a compliance checkbox to a competitive and resilience advantage.',
        'For individuals and investors, access to noise-filtered, reliable risk signals is becoming essential for survival and better positioning.',
        "What we are building isn't just a dashboard reporting today's risks — it's the trust infrastructure that will carry the next wave of the digital economy.",
      ],
    },
  ],
};

export default THESIS;
