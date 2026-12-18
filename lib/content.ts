// Skills, projects, jobs and lists. Facts come from the CV. The story copy is in components/story.

export const site = {
  name: 'Waseem Nasir',
  title: 'Waseem Nasir, senior full-stack engineer in Lahore',
  description:
    'Five years of web, mobile and AI software: React, Next.js, React Native, Node.js, Python, Java, RAG and AI agents.',
  email: 'm.waseem.nasir1@gmail.com',
  phone: '+92 306 5502987',
  cv: '/Waseem-Nasir-CV.pdf', // in /public
  linkedin: 'https://www.linkedin.com/in/waseemnasir',
  github: 'https://github.com/waseemnasir',
}

export type Skill = {
  slug: string // its figure is in lib/dots/skills.ts
  name: string
  did: string
  tools: string[]
  used: string[] // slugs of projects, or plain text
}

export const skills: Skill[] = [
  {
    slug: 'frontend',
    name: 'Frontend',
    did: 'Interfaces for an insurance platform in Australia, a CRM in the US, a hiring tool, an online store and a chat platform.',
    tools: ['React', 'Next.js', 'Angular', 'TypeScript', 'JavaScript', 'Vite', 'Redux Toolkit', 'Redux Persist', 'React Query', 'React Hook Form', 'Formik', 'Tailwind CSS', 'Material UI', 'Jest'],
    used: ['upcover', 'corckcrm', 'smarthire', 'hm-motors', 'taql'],
  },
  {
    slug: 'mobile',
    name: 'Mobile',
    did: 'Shopping apps for Android and iOS from one codebase, with browsing, a cart and checkout.',
    tools: ['React Native', 'Android', 'iOS', 'Reusable components', 'REST APIs with Axios'],
    used: ['shopping apps at Softvalley'],
  },
  {
    slug: 'backend',
    name: 'Backend',
    did: 'APIs in JavaScript, Python and Java, for payments, sign-in, live chat and sensor data.',
    tools: ['Node.js', 'Express', 'Python', 'Flask', 'FastAPI', 'SQLAlchemy', 'Java', 'Spring Boot', 'Hibernate/JPA', 'JUnit', 'REST', 'GraphQL', 'Microservices', 'System design', 'JWT', 'WebSockets', 'Socket.io', 'Stripe'],
    used: ['upcover', 'twinit', 'hm-motors', 'spring-store'],
  },
  {
    slug: 'databases',
    name: 'Databases',
    did: 'Schemas, indexes and query tuning, in both relational and document databases.',
    tools: ['PostgreSQL', 'MySQL', 'MongoDB', 'Mongoose', 'Firestore', 'Redis', 'Schema design', 'Query optimization'],
    used: ['smarthire', 'twinit', 'hm-motors', 'spring-store'],
  },
  {
    slug: 'ai',
    name: 'Generative AI',
    did: 'Chatbots, live voice calls, and an MCP server that gives AI agents real data to work with. Claude Certified Architect since May 2026.',
    tools: ['Claude', 'Gemini', 'OpenAI', 'LangChain', 'AI agents', 'Tool calling', 'MCP', 'Prompt engineering', 'Structured output', 'Streaming', 'Voice assistants'],
    used: ['smarthire', 'ess'],
  },
  {
    slug: 'rag',
    name: 'RAG and search',
    did: 'Search that goes by meaning: it finds the nearest passages, then a second model checks their order.',
    tools: ['Document loaders', 'Chunking', 'Embeddings', 'Vector stores', 'Semantic search', 'Retrievers', 'Cosine similarity', 'LLM re-ranking', 'Evaluation', 'Guardrails'],
    used: ['smarthire', 'ess'],
  },
  {
    slug: 'cloud',
    name: 'Cloud and DevOps',
    did: 'Releases that run their tests, wait for approval, then move traffic to the new version.',
    tools: ['AWS', 'GCP', 'Firebase', 'Docker', 'Kubernetes', 'GitHub Actions', 'AWS CDK', 'CodePipeline', 'CodeDeploy', 'ECS Fargate', 'n8n'],
    used: ['blue-green', 'CI/CD at TMC'],
  },
  {
    slug: 'enterprise',
    name: 'Enterprise',
    did: 'Led a company’s move from QuickBooks to Odoo, and put five platforms behind one sign-on.',
    tools: ['Odoo ERP', 'Azure AD', 'Google sign-on', 'Two-factor authentication', 'Push notifications', 'Webhooks', 'Cron jobs', 'Git', 'Jira', 'Figma', 'Scrum', 'Cursor'],
    used: ['ess'],
  },
]

export type Project = {
  slug: string
  name: string
  line: string
  context: string
  role?: string
  stack: string[]
  results?: { value: string; label: string }[]
  body: { heading: string; text: string }[]
}

export const projects: Project[] = [
  {
    slug: 'smarthire',
    name: 'SmartHire',
    line: 'Applicant tracking that searches by meaning',
    context: 'Client project',
    stack: ['React 19', 'FastAPI', 'PostgreSQL', 'LangChain', 'RAG'],
    body: [
      {
        heading: 'Ranking',
        text: 'SmartHire compares each resume with the job description by meaning and puts the closest ones first.',
      },
      {
        heading: 'Search',
        text: 'Recruiters can also ask for a candidate in plain language. The question is matched against resume embeddings with LangChain, and the answer is built from the resumes it finds.',
      },
    ],
  },
  {
    slug: 'upcover',
    name: 'UPCOVER',
    line: 'Business insurance, bought online in Australia',
    context: 'Client product, Australia',
    stack: ['Next.js', 'TypeScript', 'Stripe', 'MUI'],
    results: [
      { value: '~40%', label: 'more transactions' },
      { value: '~30%', label: 'better user retention' },
      { value: '~40%', label: 'less admin work' },
      { value: '~25%', label: 'faster site' },
    ],
    body: [
      {
        heading: 'Payments',
        text: 'I built the Stripe integration end to end: card forms, monthly and yearly plans, coupons, and webhooks that keep customer, payment and policy records in sync.',
      },
      {
        heading: 'Applying for cover',
        text: 'I also built the customer dashboard and split the application into steps. User satisfaction went up by about 35%.',
      },
    ],
  },
  {
    slug: 'ess',
    name: 'ESS',
    line: 'The HR platform 1,000+ people use at TMC',
    context: 'TMC, in production',
    role: 'I build and own it',
    stack: ['React 19', 'TypeScript', 'Flask', 'MySQL', 'PostgreSQL', 'Odoo', 'Gemini', 'MCP'],
    results: [
      { value: '~70%', label: 'less manual HR work' },
      { value: '~50%', label: 'less time waiting for approvals' },
      { value: '1,000+', label: 'check-ins a day' },
      { value: '5', label: 'platforms behind one sign-on' },
    ],
    body: [
      {
        heading: 'Attendance',
        text: 'People check in with a QR code or their location. A scheduled job looks for missing punches, so nobody goes through a sheet by hand.',
      },
      {
        heading: 'Requests',
        text: 'Leave, missing punches, remote work, claims, business trips and resignations. Each kind has its own chain of approvers and moves from one to the next by itself.',
      },
      {
        heading: 'Joining and leaving',
        text: 'Onboarding covers IT equipment, letters and support tickets. Probation has its own evaluation, and a resignation collects clearance from five departments.',
      },
      {
        heading: 'Pay and benefits',
        text: 'Payslips, tax certificates, flexible benefit claims and ESOP sit behind two-factor authentication.',
      },
      {
        heading: 'From QuickBooks to Odoo',
        text: 'I led TMC’s move to Odoo ERP. Scheduled jobs bring Odoo data into ESS, so the two stay in step. The work won the TMC Excellence Award in 2026.',
      },
      {
        heading: 'Neo',
        text: 'Neo is TMC’s AI HR assistant. I built its web client, down to the live voice calls over WebSockets. It answers from an employee’s own records, writes HR letters and checks on tickets.',
      },
      {
        heading: 'More AI',
        text: 'Resume Assistant, AI scoring for certificates, sentiment analysis on surveys and live polls, and an MCP server that opens ESS data to AI agents.',
      },
    ],
  },
  {
    slug: 'twinit',
    name: 'Twinit',
    line: 'TMC’s digital-twin platform',
    context: 'TMC, in production',
    role: 'Full-stack',
    stack: ['Next.js', 'FastAPI', 'Python', 'PostgreSQL', 'IoT', 'Socket.io'],
    body: [
      {
        heading: 'From sensor to screen',
        text: 'I work on the whole path: taking in IoT sensor data, the REST APIs and microservices that carry it, and the dashboards that update in real time.',
      },
    ],
  },
  {
    slug: 'corckcrm',
    name: 'CorckCRM',
    line: 'A CRM for painting businesses in the US',
    context: 'Client product, USA',
    stack: ['Next.js', 'React', 'TypeScript', 'MUI'],
    results: [{ value: '~30%', label: 'less time spent managing client interactions' }],
    body: [
      {
        heading: 'What I shipped',
        text: 'Appointment scheduling, colour-palette customisation, and the dashboards that keep track of every client interaction.',
      },
    ],
  },
  {
    slug: 'hm-motors',
    name: 'HM-Motors',
    line: 'An online store with live chat',
    context: 'Built end to end',
    role: 'Full-stack',
    stack: ['React', 'Node.js', 'Express', 'MongoDB', 'Socket.io'],
    body: [
      {
        heading: 'The store',
        text: 'A React frontend, Node and Express APIs, and the MongoDB models behind them.',
      },
      {
        heading: 'Live parts',
        text: 'Support chat shows when a message is delivered and when it is read. Stock levels update as they change. Both run on Socket.io.',
      },
    ],
  },
  {
    slug: 'blue-green',
    name: 'Blue-green',
    line: 'A deployment pipeline on AWS',
    context: 'Personal project',
    stack: ['AWS CDK', 'CodePipeline', 'CodeDeploy', 'ECS Fargate', 'ECR', 'Docker'],
    body: [
      {
        heading: 'How a release goes out',
        text: 'CodePipeline runs the tests, builds the Docker image and waits for a person to approve. Then CodeDeploy moves traffic from the blue version to the green one on ECS Fargate. All of the infrastructure is written in AWS CDK.',
      },
    ],
  },
  {
    slug: 'dipidi',
    name: 'Dipidi',
    line: 'A group chat with AI in it',
    context: 'Client project, contributor',
    stack: ['Next.js', 'React', 'TypeScript'],
    body: [
      {
        heading: 'My part',
        text: 'Dipidi is a group chat that notices when people are making plans, and understands voice. I built its first Next.js app shell: layout, sidebar, top navigation, settings page and global styling.',
      },
    ],
  },
  {
    slug: 'taql',
    name: 'TAQL',
    line: 'Chat, surveys and documents in one place',
    context: 'TMC, contributor',
    stack: ['Angular 19', 'TypeScript', 'SCSS', 'Socket.io'],
    body: [
      {
        heading: 'My part',
        text: 'I redesigned the look of the chat in Angular and SCSS, and cleaned up interface code across the platform.',
      },
    ],
  },
  {
    slug: 'spring-store',
    name: 'Spring store',
    line: 'A complete shop in Java and React',
    context: 'Personal project',
    role: 'Full-stack',
    stack: ['Java', 'Spring Boot', 'Hibernate/JPA', 'MySQL', 'React', 'JUnit'],
    body: [
      {
        heading: 'What it covers',
        text: 'Sign-up and login, catalogue and search, cart, checkout and orders, and an admin panel. The APIs are Spring Boot with Hibernate and MySQL, tested with JUnit.',
      },
    ],
  },
]

export const jobs = [
  {
    company: 'TMC',
    title: 'Senior software engineer',
    when: 'January 2025 to now',
    points: [
      'Build and own ESS, the HR platform for 1,000+ employees in Pakistan and Saudi Arabia.',
      'Led the move from QuickBooks to Odoo ERP.',
      'Put AI into daily use: a resume search, an MCP server, and the web client for Neo, an HR assistant with voice calls.',
      'Brought IoT sensor data into Twinit, TMC’s digital-twin platform, and automated work in n8n.',
      'Set up sign-on with Azure AD and Google, push notifications, and CI/CD with GitHub Actions and Docker.',
      'Review pull requests and mentor junior developers.',
    ],
  },
  {
    company: 'TechClan',
    title: 'Software engineer',
    when: 'December 2022 to January 2025',
    points: [
      'Owned features end to end on client products, with Next.js and React in front and Node.js APIs behind.',
      'Built Stripe payments, Firestore schemas and security rules, and email flows.',
      'Wrote unit and integration tests in Jest and reviewed pull requests.',
    ],
  },
  {
    company: 'Softvalley',
    title: 'Associate software engineer',
    when: 'January to December 2022',
    points: [
      'Built online stores on MongoDB, Express, React and Node.',
      'Built React Native shopping apps for Android and iOS from one codebase.',
    ],
  },
  {
    company: 'University of the Punjab',
    title: 'BS Computer Science',
    when: '2018 to 2022',
    points: [],
  },
]

export const certificates = [
  { what: 'Claude Certified Architect, Foundations', who: 'Anthropic, May 2026' },
  { what: 'Building with the Claude API', who: 'Anthropic, May 2026' },
  { what: 'Introduction to Model Context Protocol', who: 'Anthropic, May 2026' },
  { what: 'Claude Code in Action', who: 'Anthropic, May 2026' },
  { what: 'Introduction to Agent Skills', who: 'Anthropic, May 2026' },
  { what: 'Yellow Belt Mastery, Project Matrix', who: 'TMC’s AI enablement program, July 2026' },
]

export const awards = [
  { what: 'TMC Excellence Award', who: 'For the move to Odoo and the ESS platform, 2026' },
  { what: 'SAP Global Partner Award, Customer Transformation: Corporate', who: 'As part of TMC’s team, 2026' },
  { what: 'New Emerging Talent', who: 'TMC, 2025' },
  { what: 'Certificate of Appreciation for mentoring', who: 'TMC' },
  { what: 'AI Champ', who: 'TMC’s Claude Certified Architect cohort' },
]

// The Resume Assistant walkthrough. The people in it are made up.
export const queries = [
  {
    ask: 'A React developer who has worked on payments',
    short: 'React, payments',
    people: ['React, no payments yet', 'Built a card checkout in React', 'React, worked on invoicing', 'Angular, banking portal', 'React Native, wallet app'],
    judged: [4, 0, 1, 3, 2],
    answer: 'Start with the one who built a card checkout in React. Two more have worked near money.',
  },
  {
    ask: 'A Python engineer who is good with data',
    short: 'Python, data',
    people: ['Python, web scraping', 'Data analyst, some Python', 'Python, built data pipelines', 'Python and Airflow, 3 years', 'SQL reporting'],
    judged: [2, 3, 0, 1, 4],
    answer: 'The pipeline builder fits best. The Airflow engineer is close behind.',
  },
  {
    ask: 'Someone who can lead an SAP rollout',
    short: 'SAP lead',
    people: ['SAP support desk', 'SAP trainer', 'Led two SAP rollouts', 'SAP finance consultant', 'ERP project manager'],
    judged: [3, 4, 0, 2, 1],
    answer: 'One person has led two rollouts. The ERP project manager is worth a call too.',
  },
]

// What the tooltips say. A word is explained wherever it appears in the text, in
// capitals or not.
export const glossary: Record<string, string> = {
  MUI: 'Ready-made React components.',
  FastAPI: 'A Python framework for building APIs.',
  Flask: 'A small Python web framework.',
  'Hibernate/JPA': 'Maps Java objects to database tables.',
  JUnit: 'Tests for Java code.',
  GraphQL: 'An API where the client asks for exactly the fields it needs.',
  microservices: 'Small services that can be changed and released on their own.',
  WebSockets: 'A connection that stays open, so both sides can talk at any time.',
  'Socket.io': 'Keeps a connection open, so updates arrive at once.',
  Stripe: 'Online card payments.',
  Redis: 'A very fast in-memory store, often used as a cache.',
  IoT: 'Internet of things: devices that send readings.',
  LangChain: 'A library for building apps around language models.',
  Gemini: 'Google’s family of AI models.',
  'tool calling': 'The model asks for a function to be run, then works with the result.',
  'MCP server': 'Model Context Protocol: a standard way to give AI agents tools and data.',
  MCP: 'Model Context Protocol: a standard way to give AI agents tools and data.',
  'structured output': 'Answers in a fixed format, such as JSON, that code can use.',
  RAG: 'Retrieval-augmented generation. The model looks documents up first, then answers from them.',
  chunking: 'Cutting documents into passages short enough to search.',
  embeddings: 'Lists of numbers that stand for what a text means.',
  'point in space': 'Called an embedding: a list of numbers that stands for what a text means.',
  'vector stores': 'Databases that look embeddings up by closeness.',
  'semantic search': 'Finds what you mean, even when the words differ.',
  retrievers: 'The part that fetches the passages worth reading.',
  'cosine similarity': 'A score for how alike two texts are, worked out from their embeddings.',
  'LLM re-ranking': 'A second model reads the results and puts the best ones first.',
  guardrails: 'Checks that keep a model’s answers safe and on topic.',
  'CI/CD': 'Tests and releases code automatically.',
  Docker: 'Packs an app with everything it needs to run.',
  Kubernetes: 'Runs and scales containers across many machines.',
  'AWS CDK': 'Describes cloud infrastructure in code.',
  CodePipeline: 'Runs the steps of a release in order.',
  CodeDeploy: 'Moves a new version into production.',
  'ECS Fargate': 'Runs containers without servers to look after.',
  ECR: 'Stores Docker images.',
  n8n: 'Automates work between apps.',
  ESS: 'Employee Self-Service: one app for attendance, leave, requests and pay.',
  'Odoo ERP': 'An open-source ERP: one system for finance, HR and stock.',
  Odoo: 'An open-source ERP: one system for finance, HR and stock.',
  'Azure AD': 'Microsoft’s sign-on for companies.',
  'two-factor authentication': 'A second code on top of the password.',
  webhooks: 'Messages one system sends another the moment something happens.',
  'cron jobs': 'Tasks that run by themselves at set times.',
  ESOP: 'Employee stock ownership plan.',
}

// Explained in the tool lists of the CV only. In running text they would be a
// tooltip too many.
export const basics: Record<string, string> = {
  Angular: 'Google’s framework for large web apps.',
  React: 'A library for building interfaces out of small parts.',
  'Next.js': 'React with pages, routing and server rendering built in.',
  TypeScript: 'JavaScript that checks the types of data before it runs.',
  Vite: 'Builds web apps, and reloads them in an instant while you work.',
  'Redux Toolkit': 'Keeps the state of a large app in one place.',
  'Redux Persist': 'Keeps that state when the page is closed.',
  'React Query': 'Fetches data from an API and keeps it fresh.',
  'React Hook Form': 'Fast forms with validation.',
  Formik: 'Forms with validation.',
  'Tailwind CSS': 'Styling written right in the markup.',
  'Material UI': 'Ready-made React components.',
  Jest: 'Tests for JavaScript code.',
  'React Native': 'One codebase, real apps for Android and iOS.',
  Axios: 'Sends requests to an API.',
  'Node.js': 'JavaScript on the server.',
  Express: 'A small web framework for Node.js.',
  SQLAlchemy: 'Lets Python talk to a database through objects.',
  'Spring Boot': 'The usual way to build servers in Java.',
  JWT: 'A signed token that proves who is asking.',
  Mongoose: 'Gives MongoDB data a fixed shape.',
  Firestore: 'Google’s database that keeps every screen in sync.',
  'AI agents': 'Models that work through a task by using tools.',
  'GitHub Actions': 'Runs tests and releases whenever code changes.',
  Cursor: 'A code editor with AI built in. I have used it for two years.',
}
