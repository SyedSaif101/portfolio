// Everything the page says about projects and certificates lives here.

export const tracks = [
  { id: "ai", label: "AI and LLMs" },
  { id: "astro", label: "Astrophysics" },
  { id: "security", label: "Cybersecurity" },
  { id: "automation", label: "Automation" },
];

export const projects = {
  ai: [
    {
      kind: "Transformer fine-tuning, in progress",
      title: "Predictive keyboard",
      description:
        "Fine-tunes DistilGPT2 on MASSIVE en-US (plus OASST1 and WikiText) through a config-driven pipeline, and benchmarks an n-gram baseline against the pretrained and fine-tuned models. A FastAPI endpoint returns predictions as JSON, with a Gradio demo. It runs on a laptop CPU.",
      tools: ["PyTorch", "Hugging Face", "FastAPI", "Gradio", "MLflow", "GitHub Actions"],
    },
    {
      kind: "n8n workflow, runs every 12 hours",
      title: "AI news posting for Telegram",
      description:
        "A scheduled trigger pulls trending stories from several sources in parallel, filters and merges them, then passes the result through a Gemini classifier and a copywriter agent before posting to the client’s Telegram channel.",
      tools: ["n8n", "Gemini API", "Telegram"],
      flow: ["3 news sources", "Filter and normalize", "Merge", "Gemini classify", "Brand-voice rewrite", "Telegram post"],
    },
    {
      kind: "Applied AI",
      title: "Gemini chatbot",
      description:
        "A conversational loop built from scratch. It captures the user’s message, sends it to the Gemini API with recent context, and returns the generated response.",
      tools: ["Python", "Gemini API", "REST"],
      flow: ["User message", "Assemble context", "Gemini API", "Generate response", "Deliver reply"],
    },
  ],
  astro: [
    {
      kind: "Research, SARL–NCGSA",
      title: "SDSS quasar spectra for deep-learning classification",
      description:
        "A pipeline that prepares SDSS DR18 quasar spectra for model training. It applies Savitzky–Golay smoothing, corrects wavelengths for redshift, and fits a power law to help separate clean spectra from noisy ones.",
      tools: ["Python", "Astropy", "NumPy", "SDSS DR18"],
      figures: [
        ["15,955", "spectra downloaded"],
        ["5,100+", "run through the pipeline"],
        ["1,500+", "labelled by hand"],
      ],
      href: "reports/Internship_SARL.pdf",
      linkLabel: "Research report (PDF)",
    },
    {
      kind: "IBM Quantum Hackathon",
      title: "Quantum radar",
      description:
        "A hybrid quantum-classical Battleship engine that finds ships without hitting them, using the Quantum Zeno Effect. The game logic is Python and the detection oracle is Qiskit, tested under ideal and noisy simulation.",
      tools: ["Qiskit", "Python"],
      chart: {
        title: "Ships found without a hit, ideal simulation",
        rows: [
          ["Basic Elitzur–Vaidman", 25.0],
          ["Quantum Zeno, 100 cycles", 99.5],
        ],
      },
      href: "reports/Hackathon_Report.pdf",
      linkLabel: "Hackathon report (PDF)",
    },
    {
      kind: "Literature review",
      title: "Dark matter and dark energy",
      description:
        "A report reviewing current theory and observational evidence on dark matter and dark energy, and their role in cosmic structure and expansion.",
      tools: ["Cosmology", "Astrophysics"],
    },
  ],
  security: [
    {
      kind: "Google Cloud KMS",
      title: "Signing and verifying files with RSA",
      description:
        "Generated an RSA key pair in Google Cloud KMS to sign files, then verified the signatures with the public key to show tamper detection.",
      tools: ["OpenSSL", "Google Cloud KMS", "RSA"],
      href: "reports/Asymmetric_Encryption_to_Sign_and_Verify_Data.pdf",
      linkLabel: "Report (PDF)",
    },
    {
      kind: "Design exercise",
      title: "Security infrastructure for an e-commerce company",
      description:
        "A security plan covering MFA, RBAC, VPN remote access, firewall rules, VLAN segmentation, endpoint protection and IDS, aligned with PCI DSS and GDPR.",
      tools: ["Network security", "PCI DSS", "GDPR"],
      href: "reports/Security_Infrastructure_Design.pdf",
      linkLabel: "Design report (PDF)",
    },
    {
      kind: "Hands-on lab",
      title: "OWASP Juice Shop penetration test",
      description:
        "Penetration testing against the intentionally vulnerable OWASP Juice Shop application, practising common web exploitation techniques in a controlled lab.",
      tools: ["Web application security", "OWASP"],
    },
    {
      kind: "Coursework",
      title: "Linux shell scripting and filesystem administration",
      description:
        "Wrote and debugged Bash scripts for system administration, and worked with Linux file permissions, directory structures, and symbolic and hard links.",
      tools: ["Bash", "Linux"],
      href: "reports/Linux_Shell_Scripting.pdf",
      linkLabel: "Coursework report (PDF)",
    },
  ],
  automation: [
    {
      kind: "n8n workflow",
      title: "Email replies that send themselves",
      description:
        "Watches an inbox, filters new messages by sender and subject, generates a templated response from the message content, and sends it.",
      tools: ["n8n"],
      flow: ["New email", "Filter sender and subject", "Generate reply", "Send", "Log result"],
    },
    {
      kind: "Make, template study",
      title: "One approved asset, posted to Instagram and Facebook",
      description:
        "A sheet-driven trigger pulls approved content, fetches the asset from storage, notifies the team, updates the status, then sends the same post to Instagram and Facebook in parallel.",
      tools: ["Make", "Google Sheets", "Cloud storage"],
      flow: ["Sheet update", "Repeat items", "Fetch asset", "Notify and update", "Instagram and Facebook"],
    },
    {
      kind: "Zapier, template study",
      title: "Lead routing with AI branching",
      description:
        "A webhook enriches a lead through Clearbit, then takes one of three paths based on profile and intent: a nurture sequence, a high-priority AI response, or a support ticket.",
      tools: ["Zapier", "Clearbit", "Zendesk"],
      flow: ["Webhook", "Enrich lead", "Evaluate intent", "Nurture, priority or support"],
    },
    {
      kind: "Leadership, GDG IST",
      title: "Team lead, Google Quantum AI",
      description:
        "Lead and coordinate the Quantum AI team: setting project milestones, mentoring members through quantum computing and AI fundamentals, and interviewing candidates.",
      tools: ["Quantum computing", "Mentoring"],
    },
    {
      kind: "Hardware",
      title: "Bluetooth-controlled RC car",
      description:
        "An Arduino car with an L298N motor driver and HC-05 Bluetooth module. Building it meant tracing and fixing TXD/RXD wiring faults.",
      tools: ["Arduino", "Electronics"],
    },
    {
      kind: "Database",
      title: "Census management system",
      description:
        "A MySQL database for a census: schema, more than 90 seed records and 20 queries, with documentation and a report.",
      tools: ["MySQL", "Database design"],
    },
  ],
};

export const certificates = [
  {
    field: "Cybersecurity",
    items: [
      ["Google Cybersecurity Professional Certificate", "Linux, SIEM, SQL, Python, incident response", "Jul 2025"],
      ["EC-Council Ethical Hacking Essentials (EHE)", "Threat detection", "Jun 2025"],
      ["IT Security: Defense Against the Digital Dark Arts", "Malware detection, SIEM", "Sep 2025"],
      ["Office of the CISO Institute: Cybersecurity Essentials", "Cloud security, authentication", "Sep 2025"],
      ["Automate Cybersecurity Tasks with Python", "Python, algorithms", "Jul 2025"],
      ["Sound the Alarm: Detection and Response", "SIEM", "Jul 2025"],
      ["Assets, Threats, and Vulnerabilities", "NIST 800-53, cryptography", "Jul 2025"],
      ["Tools of the Trade: Linux and SQL", "Linux, Bash", "Jun 2025"],
      ["Ethical Hacking Foundations, Packt", "Linux", "Jun 2025"],
      ["Connect and Protect: Networks and Network Security", "Network architecture", "May 2025"],
      ["Play It Safe: Manage Security Risks", "Security audits", "Apr 2025"],
      ["Foundations of Cybersecurity", "Cybersecurity fundamentals", "Mar 2025"],
    ],
  },
  {
    field: "Python and data",
    items: [
      ["Crash Course on Python", "Python, algorithms", "Sep 2025"],
      ["Python Data Structures, University of Michigan", "Data structures", "Jun 2025"],
      ["Programming for Everybody, University of Michigan", "Python", "Apr 2025"],
      ["Python for Data Science, AI & Development, IBM", "Python", "Mar 2025"],
    ],
  },
  {
    field: "AI and quantum computing",
    items: [
      ["Google Prompting Essentials", "AI, problem solving", "Aug 2025"],
      ["Hands-on Quantum Error Correction, Google Quantum AI", "Quantum computing", "Jun 2025"],
      ["Quantum Computing For Everyone, Fractal", "Quantum computing", "Mar 2025"],
      ["AI For Everyone, DeepLearning.AI", "Generative AI", "Mar 2025"],
    ],
  },
  {
    field: "Space science, research and office",
    items: [
      ["Rocket Science for Everyone, Yale University", "Rocket technology", "Mar 2025"],
      ["Work Smarter with MS Excel / PowerPoint, Microsoft", "MS Office", "Mar 2025"],
      ["How to Write a Research Paper, HEC", "Research skills", "Feb 2025"],
      ["Workshop on GR, Cosmology, Astrophysics & Particle Physics, SARL", "Astrophysics", "Dec 2024"],
    ],
  },
];
