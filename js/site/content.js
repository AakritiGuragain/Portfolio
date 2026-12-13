/**
 * ✏️  EVERYTHING YOU'LL WANT TO EDIT LIVES HERE.
 * Projects and experiments come from github.com/AakritiGuragain.
 * Still to fill in: ABOUT.facts ('___') and the résumé link.
 */

/* the scrapbook (about) */
export const ABOUT = {
  hello: [
    "hi! I'm Aakriti.",
    "I'm an AI/ML engineer. I build things that see, read and remember: face checks that catch spoofs, tutors with long-term memory, chatbots that learn a whole website in seconds.",
    "I like taking a model apart (I once wrote a transformer by hand) and then building something useful with it.",
  ],
  facts: [
    ['based in', '___'],
    ['currently', '___'],
    ['obsessed with', 'RAG + computer vision'],
  ],
  // the stickers on the right-hand page: tools used across the projects
  toolbox: ['Python', 'PyTorch', 'TensorFlow', 'OpenCV', 'ONNX', 'scikit-learn', 'FastAPI', 'Streamlit', 'ChromaDB', 'pgvector', 'React', 'Docker', 'SQL'],
};

/* the laptop (work): each project is a folder on the little desktop */
export const PROJECTS = [
  {
    folder: 'identity_check',
    title: 'Identity Verification',
    blurb: 'A local, CPU-only identity check in three AI steps: find the face (YuNet), make sure it is a real person and not a photo of a phone screen (MiniFASNet anti-spoofing), then match it against a profile photo with 512-d AuraFace embeddings. Comes with a Streamlit app and a CLI.',
    stack: ['ONNX Runtime', 'OpenCV', 'Streamlit', 'Python'],
    links: [{ label: 'code', href: 'https://github.com/AakritiGuragain/Identity-Verification' }],
  },
  {
    folder: 'ai_tutor',
    title: 'Agentic AI Tutor',
    blurb: 'A tutor that remembers you. A FastAPI agent with long-term memory: past conversations are embedded and stored in pgvector, then retrieved (RAG) so lessons adapt to how you learn. React chat UI, works with Claude or local LLMs, and runs with Docker.',
    stack: ['FastAPI', 'pgvector', 'React', 'Docker'],
    links: [{ label: 'code', href: 'https://github.com/AakritiGuragain/ai_tutor' }],
  },
  {
    folder: 'chatbot_gen',
    title: 'Instant Website Chatbot',
    blurb: 'Paste any website URL and get a chatbot that answers questions about it. It scrapes the site, chunks and embeds it into ChromaDB, then answers with LLaMA 3.3 70B. Built with hexagonal architecture, so any part (LLM, vector DB, scraper) can be swapped out.',
    stack: ['RAG', 'ChromaDB', 'Ollama', 'Groq'],
    links: [{ label: 'code', href: 'https://github.com/AakritiGuragain/chatbot_generator' }],
  },
  {
    folder: 'reloop',
    title: 'ReLoop: waste into value',
    blurb: 'A platform for communities in the Kathmandu Valley: snap a photo of your waste, AI classifies it (plastic, metal, organic) and gives recycling tips. You earn points, share on a community feed, trade upcycled art in a marketplace and find drop-off points on a map.',
    stack: ['React', 'TypeScript', 'Django', 'Teachable Machine'],
    links: [{ label: 'live demo', href: 'https://medulla-orcin.vercel.app/' }, { label: 'code', href: 'https://github.com/AakritiGuragain/Medulla' }],
  },
  {
    folder: 'edu_navigator',
    title: 'Education Navigator',
    blurb: 'One place for students in Nepal to explore colleges and programs: search and filter, an interactive college map, a personal dashboard, and a built-in CV builder.',
    stack: ['Flask', 'SQLite', 'Leaflet.js'],
    links: [{ label: 'code', href: 'https://github.com/AakritiGuragain/Edu_Navigator' }],
  },
];

/* the airplane window (lab): smaller experiments, each one a destination */
export const EXPERIMENTS = [
  {
    title: 'a transformer, by hand',
    blurb: 'Sentiment classification with a Transformer encoder written from scratch in PyTorch: attention, positional encodings and all.',
    href: 'https://github.com/AakritiGuragain/Sentiment-Classification-Using-a-Custom-Transformer-Encoder-in-PyTorch',
    sky: ['#f9d9a7', '#f5b9c8'], hills: ['#9db37a', '#6f8f5a', '#4f6b45'], sun: '#fff3d0',
  },
];

/* the rotary phone (contact): one finger-hole per link */
export const LINKS = [
  { label: 'email', href: 'mailto:aakriti.guragain04@gmail.com' },
  { label: 'github', href: 'https://github.com/AakritiGuragain' },
  { label: 'linkedin', href: 'https://www.linkedin.com/in/aakriti-guragain--/' },
  { label: 'résumé', href: '#' },
];
