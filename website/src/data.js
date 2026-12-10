export const features = [
  {
    number: "01",
    title: "Website Understanding",
    text: "Read the active page context and turn complex interfaces into clear, usable guidance.",
    icon: "◎"
  },
  {
    number: "02",
    title: "Smart Element Detection",
    text: "Identify visible buttons, links and form fields, then highlight them when you need help.",
    icon: "⌖"
  },
  {
    number: "03",
    title: "AI Chat & Task Planning",
    text: "Ask questions naturally or turn a goal into a practical step-by-step plan.",
    icon: "✦"
  },
  {
    number: "04",
    title: "Voice Assistant",
    text: "Speak in Hindi or English and hear UniAssist replies through voice output.",
    icon: "◖"
  },
  {
    number: "05",
    title: "Screenshot Understanding",
    text: "Capture a screen only with consent and receive clear visual context and guidance.",
    icon: "▣"
  },
  {
    number: "06",
    title: "Permission-Based Actions",
    text: "Sensitive actions remain approved and visible instead of happening silently.",
    icon: "◈"
  }
];

export const plugins = [
  {
    name: "Page Scanner",
    icon: "⌕",
    category: "Web Intelligence",
    description: "Detect page controls and explain what they do.",
    status: "Available",
    available: true,
    implementation: "Built into extension",
    requirements: "Chrome extension and local UniAssist assistant"
  },
  {
    name: "Voice Bridge",
    icon: "◖",
    category: "Accessibility",
    description: "Use Hindi or English voice input and response playback.",
    status: "Available",
    available: true,
    implementation: "Built into extension",
    requirements: "Microphone permission and browser speech support"
  },
  {
    name: "Screenshot Vision",
    icon: "▣",
    category: "Visual AI",
    description: "Understand a consent-approved browser capture.",
    status: "Available",
    available: true,
    implementation: "Built into extension",
    requirements: "Screen capture consent and local backend"
  },
  {
    name: "Workflow Assistant",
    icon: "↗",
    category: "Automation",
    description: "Prepare guided task plans for common website workflows.",
    status: "Planned",
    available: false,
    implementation: "Demo concept",
    requirements: "Future integration"
  },
  {
    name: "Cloud Sync",
    icon: "☁",
    category: "Account",
    description: "Synchronize preferences and conversations across devices.",
    status: "Planned",
    available: false,
    implementation: "Demo concept",
    requirements: "Authentication and cloud data"
  },
  {
    name: "Team Workspace",
    icon: "◎",
    category: "Collaboration",
    description: "Share approved workflows with a team workspace.",
    status: "Planned",
    available: false,
    implementation: "Demo concept",
    requirements: "Team accounts and permissions"
  }
];

export const docs = [
  {
    id: "install",
    category: "Getting started",
    title: "Install UniAssist",
    summary: "Load the developer build and open the assistant on a supported website.",
    content: [
      "Extract the UniAssist extension folder.",
      "Open chrome://extensions and enable Developer mode.",
      "Choose Load unpacked and select the extension folder.",
      "Keep the local UniAssist backend running before using AI requests."
    ]
  },
  {
    id: "chat",
    category: "Using UniAssist",
    title: "Chat and task planning",
    summary: "Ask website questions or request a step-by-step task plan.",
    content: [
      "Open UniAssist with the Chrome extension popup.",
      "Choose a suggested prompt or enter a question.",
      "Action-oriented requests can be sent to the task planner.",
      "Review plans before performing any website action."
    ]
  },
  {
    id: "voice",
    category: "Using UniAssist",
    title: "Voice input and output",
    summary: "Use browser speech recognition and voice playback.",
    content: [
      "Voice input requires browser speech support and microphone permission.",
      "Voice output can be enabled or replayed from the voice controls.",
      "Speech recognition is on demand and stops when the microphone is closed."
    ]
  },
  {
    id: "screenshot",
    category: "Privacy",
    title: "Screenshot understanding",
    summary: "Capture and analyze a screen only after explicit confirmation.",
    content: [
      "UniAssist asks for approval before capturing the visible tab.",
      "Avoid passwords and private information when using screenshot vision.",
      "The image is processed by the configured local backend."
    ]
  },
  {
    id: "permissions",
    category: "Privacy",
    title: "Permissions and page actions",
    summary: "Understand the permissions UniAssist requests and approval behavior.",
    content: [
      "The extension uses active tab and scripting access to add the assistant.",
      "Page scanning is read-only and highlights selected controls temporarily.",
      "Sensitive actions should remain approved by the user."
    ]
  },
  {
    id: "troubleshooting",
    category: "Support",
    title: "Troubleshooting connection issues",
    summary: "Check the local backend, browser context and supported pages.",
    content: [
      "Visit a regular http:// or https:// webpage.",
      "Start the local backend on port 3000.",
      "Reload the extension and website if the UI status remains offline.",
      "Browser internal pages such as chrome:// are not supported."
    ]
  }
];

export const faqs = [
  {
    category: "Product",
    question: "What is UniAssist?",
    answer: "UniAssist is a Chrome extension assistant that helps users understand websites, chat about page context, scan elements and receive guided AI help."
  },
  {
    category: "Installation",
    question: "Is UniAssist available in the Chrome Web Store?",
    answer: "Not yet. The website download center intentionally remains unavailable until a real extension package is published."
  },
  {
    category: "Privacy",
    question: "Does UniAssist send screenshots automatically?",
    answer: "No. Screenshot capture requires an explicit user confirmation and should not be used with passwords or private information visible."
  },
  {
    category: "Technical",
    question: "Does the extension work on every page?",
    answer: "It works on regular HTTP and HTTPS pages. Browser internal pages and restricted sites may not permit script injection."
  },
  {
    category: "Technical",
    question: "Why does the AI show offline?",
    answer: "The local UniAssist backend may not be running, the Groq API key may not be configured, or the page may block the localhost connection."
  },
  {
    category: "Accounts",
    question: "Are Login and Signup available?",
    answer: "Yes. Supabase login, signup and password reset are available when Supabase environment values are configured."
  },
  {
    category: "Plugins",
    question: "Are planned plugins active?",
    answer: "No. Planned plugin entries are clearly labelled demo concepts and do not imply a live integration."
  }
];
