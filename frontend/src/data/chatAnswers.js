// Local, deterministic chat answers built from portfolio.json only.
// The reference widget answers chip taps instantly from canned content;
// free-text questions still go to the /api/ask agent (keyword matches
// below are answered locally for reliability, like the reference).

export const INITIAL_CHIPS = [
  'Who is Ehsan?',
  'What are his skills?',
  'Projects',
  'Experience',
  'Achievements',
  'Contact',
  'Hire Me',
]

export const CHIP_TOPICS = {
  'Who is Ehsan?': 'who',
  'What are his skills?': 'skills',
  Skills: 'skills',
  Projects: 'projects',
  Experience: 'experience',
  Achievements: 'achievements',
  Contact: 'contact',
  'Hire Me': 'hire',
  'RAG systems': 'rag',
  'Agentic AI': 'agentic',
}

const p = (text) => ({ type: 'p', segments: [{ t: text }] })
const seg = (...segments) => ({ type: 'p', segments })
const bullets = (items) => ({ type: 'bullets', items: items.map((t) => (Array.isArray(t) ? t : [{ t }])) })
const link = (t, href) => ({ t, href })

function social(data, platform) {
  return data.socials.find((s) => s.platform === platform)
}

const BUILDERS = {
  who: (d) => ({
    blocks: [
      p(`Ehsan Ullah is an AI Engineer and BS Artificial Intelligence student in his 6th semester at the University of Haripur, with a CGPA of ${d.profile.cgpa.toFixed(2)} / 4.00.`),
      p('He works as a Freelance AI Engineer and has interned at Revnix and CodeAlpha, shipping projects like CareerCopilot AI and Social Media Auto-Poster for real users and clients.'),
      p('His focus is multi-agent systems, RAG pipelines and LLM applications with FastAPI backends. He is available for freelance and remote work.'),
    ],
    followUps: ['Skills', 'Projects', 'Experience', 'Contact'],
  }),

  skills: (d) => ({
    blocks: [
      p("Here are Ehsan's core skills:"),
      {
        type: 'lines',
        items: d.skillGroups.map((g) => ({ label: g.title, text: g.skills.join(', ') })),
      },
      p('Ask me about RAG systems, agentic AI, or his projects.'),
    ],
    followUps: ['RAG systems', 'Agentic AI', 'Projects'],
  }),

  rag: (d) => {
    const rag = d.expertise.find((e) => e.title === 'RAG Systems')
    return {
      blocks: [
        p(`RAG is one of Ehsan's core areas. ${rag.text}`),
        bullets([
          'Vector retrieval with FAISS and Chroma, plus vectorless approaches',
          'Retrieval inside CareerCopilot AI workflows',
          'Answers cited back to source documents inside CareerCopilot workflows',
        ]),
        p('Tap Projects to see where this shows up in shipped work.'),
      ],
      followUps: ['Projects', 'Agentic AI', 'Hire Me'],
    }
  },

  agentic: (d) => {
    const agents = d.expertise.find((e) => e.title === 'Multi-Agent Systems')
    return {
      blocks: [
        p(`Agentic AI is Ehsan's primary focus. ${agents.text}`),
        bullets([
          'LangGraph, LangChain and Google ADK for agent workflows',
          'Tool calling and structured outputs, validated before use',
          'Preview-before-publish gates in Auto-Poster; CI-gated deploys for CareerCopilot',
        ]),
        p('CareerCopilot AI and Social Media Auto-Poster both run on LangGraph workflows.'),
      ],
      followUps: ['Skills', 'Projects', 'Contact'],
    }
  },

  projects: (d) => ({
    blocks: [
      p('Featured projects by Ehsan:'),
      {
        type: 'numbered',
        items: d.projects.map((project) => {
          const summary = project.summary.split('. ')[0].replace(/\.$/, '')
          const segments = [{ t: `${project.name} — ${summary}.` }]
          for (const l of project.links ?? []) {
            segments.push({ t: ' (' }, link(l.label, l.href), { t: ')' })
          }
          if (project.credit) segments.push({ t: ` ${project.credit}` })
          const tags = [...(project.stack ? project.stack.split('·').map((t) => t.trim()) : [])]
          if (project.statusLabel) tags.push(project.statusLabel)
          else if ((project.links ?? []).some((l) => l.label === 'Live')) tags.push('Live')
          return { segments, tags: tags.slice(0, 3) }
        }),
      },
    ],
    followUps: ['Skills', 'Experience', 'Contact'],
  }),

  experience: (d) => ({
    blocks: [
      p("Ehsan's professional experience:"),
      bullets(d.experience.map((e) => `${e.role} — ${e.company} (${e.dates}). ${e.bullets[0]}`)),
    ],
    followUps: ['Projects', 'Skills', 'Hire Me'],
  }),

  achievements: (d) => ({
    blocks: [
      p("Ehsan's achievements:"),
      bullets(d.achievements.map((a) => `${a.title} — ${a.placement}. ${a.org}. ${a.text}`)),
    ],
    followUps: ['Projects', 'Contact'],
  }),

  contact: (d) => ({
    blocks: [
      seg({ t: 'The fastest way to reach Ehsan is email: ' }, link(d.contact.email, `mailto:${d.contact.email}`), { t: '.' }),
      bullets(
        ['LinkedIn', 'GitHub', 'Facebook', 'Instagram']
          .map((name) => social(d, name))
          .filter(Boolean)
          .map((s) => [link(s.platform, s.url), { t: ` — ${s.handle}` }]),
      ),
      p(`Based in ${d.profile.location}. ${d.profile.availability}`),
    ],
    followUps: ['Hire Me', 'Projects'],
    actions: ['email', 'copy', 'resume', 'projects'],
  }),

  hire: (d) => ({
    blocks: [
      p(`${d.profile.availability} He takes on:`),
      bullets(d.profile.services),
      seg(
        { t: 'Engagements are scoped around shipped systems — agents, retrieval and backends already running for real users. To start a conversation, email ' },
        link(d.contact.email, `mailto:${d.contact.email}`),
        { t: '.' },
      ),
    ],
    followUps: ['Contact', 'Skills', 'Projects'],
    actions: ['email', 'resume', 'projects'],
  }),

  help: () => ({
    blocks: [
      p('Available commands — type one below, with or without the $:'),
      {
        type: 'lines',
        items: [
          { label: '$ whoami', text: 'who Ehsan is' },
          { label: '$ skills', text: 'core skill groups' },
          { label: '$ projects', text: 'featured projects with links' },
          { label: '$ experience', text: 'roles and internships' },
          { label: '$ achievements', text: 'hack day and live production' },
          { label: '$ cgpa', text: 'education details' },
          { label: '$ hire', text: 'availability and services' },
          { label: '$ contact', text: 'email and socials' },
          { label: 'hidden', text: 'try: $ sudo hire-ehsan' },
        ],
      },
      p('Anything else goes to the live agent.'),
    ],
    followUps: ['Projects', 'Skills', 'Hire Me'],
  }),

  // Easter eggs — exact commands only, normal routing untouched.
  sudoHire: (d) => ({
    blocks: [
      {
        type: 'lines',
        items: [
          { label: '[sudo]', text: 'permission granted — no password needed here' },
          { label: '[ok]', text: 'loading availability… open_to_work' },
          { label: '[ok]', text: 'services: AI agents, RAG assistants, FastAPI backends' },
        ],
      },
      p(`Root access to Ehsan's calendar starts with one email: ${d.contact.email}. Pick a button below.`),
    ],
    followUps: ['Contact', 'Skills', 'Projects'],
    actions: ['email', 'resume', 'projects'],
  }),

  chai: () => ({
    blocks: [
      p('Chai first, code second — that is the Haripur way. One cup in, the agents start behaving.'),
      p('Back to business: want the projects, the skills, or the hire-me pitch?'),
    ],
    followUps: ['Projects', 'Skills', 'Hire Me'],
  }),

  secret: () => ({
    blocks: [
      p('You found the hidden drawer. Commands that do not show up in $ help:'),
      {
        type: 'lines',
        items: [
          { label: '$ sudo hire-ehsan', text: 'the fast lane' },
          { label: '$ chai', text: 'fuel check (coffee works too)' },
        ],
      },
    ],
    followUps: ['Hire Me', 'Projects'],
  }),

  education: (d) => ({
    blocks: [
      p('Education:'),
      bullets([
        'BS Artificial Intelligence',
        'University of Haripur',
        `Currently in ${d.profile.semester}`,
        `CGPA ${d.profile.cgpa.toFixed(2)} / 4.00`,
      ]),
      p('He studies AI while shipping production projects — agent workflows, retrieval systems and automation tools alongside the degree.'),
    ],
    followUps: [],
  }),
}

export function buildChatAnswer(topic, data) {
  const build = BUILDERS[topic]
  return build ? build(data) : null
}

const KEYWORDS = [
  ['education', /cgpa|gpa|education|degree|university|semester|study|studying|college/i],
  ['hire', /hire|freelanc|available|availability|remote work|work with him|engag/i],
  ['contact', /contact|email|reach|message him|get in touch/i],
  ['achievements', /achievement|award|hackathon|won|prize/i],
  ['experience', /experience|intern|revnix|codealpha|job|career history/i],
  ['skills', /skill|stack|technolog|tools|languages/i],
  ['rag', /\brag\b|retrieval|vector|embedding/i],
  ['projects', /project|built|build|shipped|production|portfolio|work samples/i],
  ['agentic', /agent|langgraph|langchain|multi-agent|orchestrat/i],
  ['who', /who is|about ehsan|introduce|background/i],
]

const COMMANDS = {
  help: 'help', whoami: 'who', who: 'who', skills: 'skills', projects: 'projects',
  experience: 'experience', achievements: 'achievements', contact: 'contact',
  hire: 'hire', cgpa: 'education', education: 'education', rag: 'rag', agents: 'agentic',
  'sudo hire-ehsan': 'sudoHire', 'sudo hire ehsan': 'sudoHire',
  chai: 'chai', coffee: 'chai', secret: 'secret', 'easter egg': 'secret', 'easter eggs': 'secret',
}

export function matchKeywordTopic(text) {
  if (typeof text !== 'string') return null
  const command = text.trim().toLowerCase().replace(/^\$\s*/, '').replace(/[?.!]+$/, '')
  if (COMMANDS[command]) return COMMANDS[command]
  for (const [topic, pattern] of KEYWORDS) {
    if (pattern.test(text)) return topic
  }
  return null
}
