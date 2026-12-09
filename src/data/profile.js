// Everything on the site comes from here. Facts are taken from the resume (public/resume.pdf).
// Images: put a file with the given name in public/images/ and it replaces the placeholder.

export const profile = {
  name: 'Akash Saladi',
  fullName: 'Harsha Siva Akash Saladi',
  handle: 'akashsaladi',
  role: 'B.Tech CSE student · SRM University AP',
  bio: 'I build things that see and think on small hardware: computer vision, TinyML and quantum machine learning, plus the web apps around them.',
  location: 'Amaravati, India',
  site: 'saladi.dev',
  email: 'akash@saladi.dev',
  joined: 'Started B.Tech in 2023',
  // The plain sentence under the name in the hero.
  intro: 'CSE student at SRM University AP. I build computer vision and TinyML systems that run offline on small hardware, and the web apps around them.',
  // Three facts on the first screen.
  facts: ['Patent filed for TinyML pest detection, 2025', 'AP EAPCET 2023 state rank 1021', 'Oracle Certified Java SE 17 Developer'],
  portrait: { file: 'portrait.jpg', note: 'Portrait for the contact section, 4:5' },
  stats: [
    { value: '1021', label: 'AP EAPCET state rank' },
    { value: '5', label: 'certifications' },
    { value: '1', label: 'patent filed' },
  ],
};

export const socials = [
  { label: 'GitHub', handle: '@akashsaladi', href: 'https://github.com/akashsaladi' },
  { label: 'LinkedIn', handle: 'in/akashsaladi', href: 'https://www.linkedin.com/in/akashsaladi' },
  { label: 'X', handle: '@akash_saladi', href: 'https://x.com/akash_saladi' },
  { label: 'Instagram', handle: '@akashsaladi', href: 'https://www.instagram.com/akashsaladi' },
];

// The "Now" line at the top of the hero uses the first entry.
export const now = [
  { tag: 'Research · now', title: 'Automatic Number Plate Recognition', text: 'Reading number plates from traffic video for automated e-challans.' },
  { tag: 'Leading · 2026', title: 'IBM Quantum Qiskit Fall Fest', text: 'Student Executive Lead for Amaravati’s first Fall Fest.' },
];

export const skills = [
  { group: 'Languages', items: ['Python', 'Java', 'JavaScript', 'TypeScript', 'C/C++'] },
  { group: 'AI / ML', items: ['PyTorch', 'TensorFlow', 'OpenCV', 'TinyML', 'Qiskit'] },
  { group: 'Web', items: ['React', 'Node.js', 'Express', 'FastAPI', 'Flask', 'Django'] },
  { group: 'Tools', items: ['MySQL', 'MongoDB', 'Git', 'Linux', 'Vercel'] },
];

// Milestones, newest first. Posts with an `image` also get a photo under the board.
export const posts = [
  { date: '2026', kind: 'Leadership', text: 'Led Amaravati’s first IBM Quantum Qiskit Fall Fest as Student Executive Lead, part of IBM Quantum’s global student event series.',
    image: { file: 'qiskit-fall-fest.jpg', note: 'Photo from the Qiskit Fall Fest, 4:3' } },
  { date: 'Jul 2026', kind: 'Organising', text: 'Student organiser for NGIS 2026, a 5-day national workshop on Next Generation Intelligent Systems: 72 participants from 25 institutions. Ran logistics, branding and volunteers.',
    image: { file: 'ngis-2026.jpg', note: 'Photo from the NGIS workshop, 4:3' } },
  { date: '2026', kind: 'Certification', text: 'Oracle Certified Professional: Java SE 17 Developer.', link: { label: 'Verify on Oracle', href: 'https://catalog-education.oracle.com/pls/certview/sharebadge?id=60D721FE65E8F50B8D0ADDB7BC490249B40AF680A7784170C266582BB4A00DED' } },
  { date: 'Aug 2025', kind: 'Research', text: 'Started a research internship on Automatic Number Plate Recognition: a computer vision system that reads plates from traffic video for automated e-challan enforcement.' },
  { date: 'Jul 2025', kind: 'Patent', text: 'Finished my summer research internship on pest detection with TinyML. Led the invention disclosure and IP process under faculty supervision, and the patent is filed.',
    image: { file: 'tinyml-prototype.jpg', note: 'The Arduino pest-detection prototype, 4:3' } },
  { date: '2025', kind: 'Hackathon', text: 'Took part in the Amaravati Quantum Valley Hackathon 2025.' },
  { date: '2023', kind: 'Milestone', text: 'AP EAPCET 2023: state rank 1021 out of 3 lakh+ candidates. Started B.Tech in Computer Science at SRM University AP.' },
];

export const projects = [
  { name: 'Unibuddy', tagline: 'Automated academic dashboard', stack: ['React', 'Node.js', 'FastAPI', 'PyTorch'],
    points: ['Microservices web app with REST APIs for portal automation and real-time attendance analytics.',
             'Serves a custom PyTorch/ONNX CAPTCHA model through FastAPI, with encrypted caching and unit-tested crypto, deployed via Vercel CI/CD.'],
    image: { file: 'unibuddy.jpg', note: 'Screenshot of the Unibuddy dashboard, 16:10' }, href: 'https://github.com/akashsaladi' },
  { name: 'saladi.dev', tagline: 'This website', stack: ['JavaScript', 'WebGL', 'Canvas', 'React'],
    points: ['The first version hand-wrote a WebGL lens shader over canvas-drawn cards, with light and dark themes and no frameworks.',
             'This version is a React rebuild with Rewamp-UI components.'],
    image: { file: 'saladi-dev.jpg', note: 'Screenshot of the first saladi.dev, 16:10' }, href: 'https://github.com/akashsaladi/saladi.dev' },
  { name: 'Sentiment analysis', tagline: 'RNN vs LSTM vs GRU', stack: ['Python', 'TensorFlow', 'Keras'],
    points: ['Compared SimpleRNN, LSTM, GRU and BiLSTM on IMDB reviews, benchmarking accuracy, training time and parameter count.'],
    image: { file: 'sentiment.jpg', note: 'Chart comparing the four models, 16:10' }, href: 'https://github.com/akashsaladi' },
  { name: 'Invoice generator', tagline: 'Desktop billing app', stack: ['Python', 'Tkinter'],
    points: ['Generates itemised GST invoices. Built for, and used in, my father’s shop.'],
    image: { file: 'invoice.jpg', note: 'Screenshot of the invoice app, 16:10' }, href: 'https://github.com/akashsaladi' },
];

// The patented pest detector, drawn as a pipeline in the Research section.
export const pipeline = [
  { step: 'Camera', detail: 'OV7675 image sensor' },
  { step: 'Classifier', detail: 'TinyML model on an Arduino Nano 33 BLE' },
  { step: 'Alert', detail: 'Pest found, no internet needed' },
];

export const research = [
  { title: 'Pest detection using TinyML', role: 'Summer Research Intern', when: 'May to Jul 2025', where: 'SRM University AP',
    points: ['Low-power TinyML image classifiers on an Arduino Nano 33 BLE for real-time, offline pest detection.',
             'Integrated the OV7675 camera and IoT sensors into an edge-inference prototype for smart farming.',
             'Led the invention disclosure and IP process under faculty supervision; patent filed.'],
    tags: ['TinyML', 'Edge AI', 'Arduino'] },
  { title: 'Automatic Number Plate Recognition', role: 'Research Intern', when: 'Aug 2025 to now', where: 'SRM University AP',
    points: ['Computer vision system that reads number plates from traffic video for automated e-challan enforcement.'],
    tags: ['Computer vision', 'OpenCV'] },
  { title: 'Quantum anomaly detection', role: 'Undergraduate Research (UROP)', when: null, where: 'SRM University AP',
    points: ['8-qubit quantum autoencoder with quantum-classical score fusion for intrusion detection on NSL-KDD.'],
    tags: ['Quantum ML', 'Qiskit'] },
];

export const certifications = [
  { title: 'Oracle Certified Professional: Java SE 17 Developer', issuer: 'Oracle', year: '2026', mono: 'Java SE 17', tone: 'oracle',
    href: 'https://catalog-education.oracle.com/pls/certview/sharebadge?id=60D721FE65E8F50B8D0ADDB7BC490249B40AF680A7784170C266582BB4A00DED', cta: 'Verify on Oracle' },
  { title: 'Inspect Rich Documents with Gemini Multimodality and Multimodal RAG', issuer: 'Google Cloud', year: '2026', mono: 'Gemini', tone: 'google',
    href: 'https://www.credly.com/badges/2e063292-fadc-46a3-8f32-69a664c71c38/public_url', cta: 'Verify on Credly' },
  { title: 'Prompt Design in Vertex AI', issuer: 'Google Cloud', year: '2026', mono: 'Vertex AI', tone: 'google',
    href: 'https://www.credly.com/badges/be9c84f6-bc3a-46bc-9558-e5d3c7a4d918/public_url', cta: 'Verify on Credly' },
  { title: 'Quantum Fundamentals Program', issuer: 'WISER · Qubitech · Amaravati Quantum Valley', year: '2026',
    thumb: '/certifications/thumbs/wiser-quantum-fundamentals.jpg', note: '4-week program, 1 academic credit. ID BF93C5F0.',
    href: '/certifications/wiser-quantum-fundamentals.jpg', cta: 'View certificate' },
  { title: 'Hands-on Workshop: Quantum Qubit Design using Keysight QuantumPro', issuer: 'Infinipoint Technologies · SRM University AP', year: '2026',
    thumb: '/certifications/thumbs/keysight-quantumpro-workshop.jpg', note: 'Two-day workshop, 4 and 5 August 2026.',
    href: '/certifications/keysight-quantumpro-workshop.pdf', cta: 'View certificate' },
];

export const education = [
  { title: 'B.Tech, Computer Science and Engineering', where: 'SRM University AP', when: '2023 to now' },
  { title: 'Intermediate (+2), APBIE', where: '96.1%', when: '2021 to 2023' },
  { title: 'Class X, SSC', where: '100%', when: '2020 to 2021' },
];
