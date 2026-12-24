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
  line: 'I build websites and apps, teach small machines to see, and run student events.',
  intro: 'CSE student at SRM University AP. My work runs from WebGL and full stack web apps to TinyML, computer vision and quantum research.',
  // Three facts on the first screen.
  facts: ['Patent application published on pest detection, 2026', 'Student Executive Lead, Qiskit Fall Fest 2026', 'Oracle Certified Java SE 17 Developer'],
  portrait: { file: 'portrait.jpg', note: 'Portrait for the contact section, 4:5' },
  stats: [
    { value: '1021', label: 'AP EAPCET state rank' },
    { value: '6', label: 'certifications' },
    { value: '1', label: 'patent application published' },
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
  { group: 'Languages', items: ['Python', 'Java', 'JavaScript', 'TypeScript', 'Kotlin', 'C/C++'] },
  { group: 'AI / ML', items: ['PyTorch', 'TensorFlow', 'OpenCV', 'TinyML', 'Qiskit'] },
  { group: 'Web', items: ['React', 'WebGL', 'Tailwind CSS', 'Node.js', 'Express', 'FastAPI', 'Flask', 'Django'] },
  { group: 'Tools', items: ['MySQL', 'MongoDB', 'Git', 'Linux', 'Vercel'] },
];

// Milestones, newest first.
export const posts = [
  { date: '2026', kind: 'Leadership', text: 'Led Amaravati’s first IBM Quantum Qiskit Fall Fest as Student Executive Lead, part of IBM Quantum’s global student event series.' },
  { date: 'Sep 2026', kind: 'Patent', text: 'Patent application no. 202641108206 published on 18 September 2026: Embedded System and Method for Offline Multi-Class Agricultural Pest Detection.' },
  { date: 'Jul 2026', kind: 'Organising', text: 'Student organiser for NGIS 2026, a 5-day national workshop on Next Generation Intelligent Systems: 72 participants from 25 institutions. Ran logistics, branding and volunteers.' },
  { date: '2026', kind: 'Certification', text: 'Oracle Certified Professional: Java SE 17 Developer.', link: { label: 'Verify on Oracle', href: 'https://catalog-education.oracle.com/pls/certview/sharebadge?id=60D721FE65E8F50B8D0ADDB7BC490249B40AF680A7784170C266582BB4A00DED' } },
  { date: 'Aug 2025', kind: 'Research', text: 'Started an interdisciplinary project (IDP) on Automatic Number Plate Recognition: a computer vision system that reads plates from traffic video for automated e-challan enforcement.' },
  { date: 'Jul 2025', kind: 'Research', text: 'Finished my summer research internship on pest detection with TinyML. Led the invention disclosure and IP process under faculty supervision.' },
  { date: '2025', kind: 'Hackathon', text: 'Took part in the Amaravati Quantum Valley Hackathon 2025.' },
  { date: '2023', kind: 'Milestone', text: 'AP EAPCET 2023: state rank 1021 out of 3 lakh+ candidates. Started B.Tech in Computer Science at SRM University AP.' },
];

// The two big panels right after the intro. The picture for each one is in sections/Highlights.jsx.
export const highlights = [
  { id: 'work-job-desk', name: 'Job Desk', role: 'A desktop app I made for a careful job search',
    text: 'It puts the open source career-ops engine behind a normal desktop app, so finding, checking and applying to jobs takes a few clicks instead of terminal commands.',
    points: ['Scores how well each job fits and tracks it from saved to closed.',
             'Makes a resume for every job, with a LaTeX editor and live preview built in.',
             'Fills in the application form, then stops. You always press Submit yourself.'],
    stack: ['Tauri', 'Rust', 'React', 'TypeScript', 'Node.js'],
    caption: 'Drag the glass over the logo. It runs on Windows, Mac and Linux, with an Android companion app.',
    links: [{ label: 'Code and downloads', href: 'https://github.com/akashsaladi/JobDesk' }, { label: 'The career-ops engine', href: 'https://github.com/santifer/career-ops' }] },
  { id: 'fall-fest', name: 'Qiskit Fall Fest 2026', role: 'Student Executive Lead and co-organiser',
    text: 'SRM University AP ran the fest as an IBM Quantum Partner Plus Host, part of IBM Quantum’s global series of student-led quantum events.',
    points: ['Organised with faculty and a student team at SRM University AP.',
             'IBM gave me its 2026 Qiskit Fall Fest Mentor badge.'],
    caption: 'A Bell pair, the hello world of Qiskit. Run it: the two qubits always agree.',
    links: [{ label: 'My IBM badge', href: 'https://www.credly.com/badges/35b06d05-a87f-418d-bc8f-fb75124bbdeb/public_url' },
            { label: 'Event site', href: 'https://www.qffsrmap2026.com' }, { label: 'More about the event', href: '#events' }] },
];

// Filters above the project list.
export const kinds = [
  { id: 'all', label: 'All' },
  { id: 'web', label: 'Web' },
  { id: 'ai', label: 'AI and vision' },
  { id: 'quantum', label: 'Quantum' },
  { id: 'tools', label: 'Apps and tools' },
];

const GH = 'https://github.com/akashsaladi';

// `featured` projects get a large card with a picture; the rest are rows. `href` is left out
// when the code is not linked. Facts come from each project's README.
export const projects = [
  { name: 'Unibuddy', featured: true, kinds: ['web', 'ai'], tagline: 'Attendance dashboard for SRM AP students', stack: ['React', 'TypeScript', 'Node.js', 'FastAPI', 'PyTorch'],
    text: 'Live attendance, class status and schedule analytics. A React front end, an Express API and a separate Python service that runs a PyTorch model.',
    image: { file: 'unibuddy.jpg', note: 'Screenshot of the Unibuddy dashboard, 16:10' }, href: GH + '/unibuddy' },
  { name: 'saladi.dev', featured: true, kinds: ['web'], tagline: 'The site you are on', stack: ['WebGL', 'Canvas', 'React', 'Tailwind CSS'],
    text: 'The front page is a single WebGL shader with no framework, and its glass button is drawn in the same shader. This part is React.',
    image: { file: 'saladi-dev.jpg', note: 'Screenshot of the front page, 16:10' }, href: GH + '/saladi.dev' },
  { name: 'Magpie', kinds: ['tools'], tagline: 'Save anything from a link', stack: ['Python', 'Kotlin', 'yt-dlp', 'FFmpeg'],
    text: 'Copy a link, type mag, and the video, photos or file land in Downloads. There is an Android app too, so you can share a link to it from any app.', href: GH + '/magpie' },
  { name: 'Number plate reader', kinds: ['ai'], tagline: 'Plates from traffic video', stack: ['Python', 'YOLO', 'OpenCV', 'EasyOCR', 'Tesseract'],
    text: 'Picks the sharpest frames, finds vehicles with YOLO, reads the plate text with OCR and logs the result to a CSV file.', href: GH + '/ANPR' },
  { name: 'Quantum anomaly detection', kinds: ['quantum', 'ai'], tagline: 'Finding network attacks with 8 qubits', stack: ['Qiskit', 'Python', 'NSL-KDD'], team: 'UROP team project',
    text: 'Fusing a 32-parameter quantum autoencoder with a classical one lifts ROC-AUC from 0.896 to 0.948. The classical model alone still does best, at 0.961.' },
  { name: 'CARE-QSearch', kinds: ['quantum'], tagline: 'Grover search over clinical records', stack: ['Python', 'Qiskit'], team: 'With two co-authors',
    text: '119,040 simulated runs on two heart disease datasets. One of the search plans keeps success close to standard Grover and cuts mean cost by about 12%.', href: GH + '/CARE-QSearch' },
  { name: 'Sentiment analysis', kinds: ['ai'], tagline: 'Four recurrent networks compared', stack: ['Python', 'TensorFlow', 'Keras'], team: 'Course project, team of two',
    text: 'On IMDB reviews LSTM came first with 86.76% accuracy. GRU got within about a point, and BiLSTM took 1.8 times as long for no gain.',
    image: { file: 'sentiment.png', note: 'Accuracy, precision, recall and F1 for the four models' }, href: GH + '/Sentiment-Analysis-RNN-LSTM-GRU' },
  { name: 'Spam detector', kinds: ['ai', 'web'], tagline: 'Is this message spam?', stack: ['FastAPI', 'LSTM', 'Python'],
    text: 'An LSTM behind a FastAPI service, with a JSON API and a plain web form.', href: GH + '/Spam-detection-in-e-mail-sms' },
  { name: 'Phone Tidy', kinds: ['tools'], tagline: 'Frees up phone storage on its own', stack: ['PowerShell', 'Shell', 'adb'],
    text: 'Plug the phone into a Windows PC and it moves files to the memory card and clears junk. No root, and no app on the phone.', href: GH + '/phone-tidy' },
  { name: 'Invoice generator', kinds: ['tools'], tagline: 'GST bills as PDF', stack: ['Python', 'Tkinter', 'FPDF'], team: 'Team of two',
    text: 'Type in the items or load a CSV file and get an itemised GST invoice. Used in my father’s shop.', href: GH + '/Automatic-Invoice-Generator' },
];

// Events I helped run. Photos show up once the files are in public/images/.
export const events = [
  { id: 'qiskit-fall-fest', name: 'Qiskit Fall Fest 2026', when: 'October 2026', role: 'Student Executive Lead and co-organiser',
    text: 'SRM University AP hosted the fest as an IBM Quantum Partner Plus Host. It is part of IBM Quantum’s global series of student-led quantum events.',
    links: [{ label: 'Event site', href: 'https://www.qffsrmap2026.com' },
            { label: 'SRM AP announcement', href: 'https://www.srmap.edu.in/news/srm-university-ap-hosts-srmap-qiskit-fall-fest-2026-as-exclusive-ibm-quantum-partner-plus-host-in-amaravati/' },
            { label: 'My IBM mentor badge', href: 'https://www.credly.com/badges/35b06d05-a87f-418d-bc8f-fb75124bbdeb/public_url' }] },
  { id: 'ngis-2026', name: 'NGIS 2026', when: '6 to 10 July 2026', role: 'Student organiser',
    text: 'A five-day national workshop on Next Generation Intelligent Systems. I looked after logistics, branding and volunteers.',
    stats: [{ value: '72', label: 'participants' }, { value: '25', label: 'institutions' }] },
];
export const eventPhotos = [
  { file: 'fest-session.jpg', note: 'A Fall Fest session with students' },
  { file: 'fest-stage.jpg', note: 'Akash on stage at the Fall Fest' },
  { file: 'fest-team.jpg', note: 'The Fall Fest organising team' },
  { file: 'ngis-group.jpg', note: 'NGIS 2026 group photo' },
  { file: 'ngis-work.jpg', note: 'Akash at work during NGIS 2026' },
];

// The pest detector, drawn as a pipeline in the Research section.
export const pipeline = [
  { step: 'Camera', detail: 'OV7675 image sensor' },
  { step: 'Classifier', detail: 'TinyML model on an Arduino Nano 33 BLE' },
  { step: 'Alert', detail: 'Pest found, no internet needed' },
];

// Shown under the pest detector in the Research section.
export const patent = {
  title: 'Embedded System and Method for Offline Multi-Class Agricultural Pest Detection',
  number: '202641108206', published: '18 September 2026',
};

export const research = [
  { title: 'Pest detection using TinyML', role: 'Summer Research Intern', when: 'May to Jul 2025', where: 'SRM University AP',
    points: ['Low-power TinyML image classifiers on an Arduino Nano 33 BLE for real-time, offline pest detection.',
             'Integrated the OV7675 camera and IoT sensors into an edge-inference prototype for smart farming.',
             'Led the invention disclosure and IP process under faculty supervision.'],
    tags: ['TinyML', 'Edge AI', 'Arduino'] },
  { title: 'Automatic Number Plate Recognition', role: 'Interdisciplinary Project (IDP)', when: 'Aug 2025 to now', where: 'SRM University AP',
    points: ['Computer vision system that reads number plates from traffic video for automated e-challan enforcement.'],
    tags: ['Computer vision', 'OpenCV'] },
  { title: 'Quantum anomaly detection', role: 'Undergraduate Research (UROP)', when: null, where: 'SRM University AP',
    points: ['8-qubit quantum autoencoder with quantum-classical score fusion for intrusion detection on NSL-KDD.'],
    tags: ['Quantum ML', 'Qiskit'] },
];

export const certifications = [
  { title: '2026 Qiskit Fall Fest Mentor', issuer: 'IBM', year: '2026', mono: 'Fall Fest Mentor', tone: 'ibm',
    href: 'https://www.credly.com/badges/35b06d05-a87f-418d-bc8f-fb75124bbdeb/public_url', cta: 'Verify on Credly' },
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
