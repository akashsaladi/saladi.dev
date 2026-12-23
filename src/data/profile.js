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
  line: 'I build websites and apps, teach small machines to see, and run student events. I study computer science at SRM University AP.',
  portrait: { file: 'portrait.jpg', note: 'Portrait for the contact section, 4:5' },
};

export const socials = [
  { label: 'GitHub', handle: '@akashsaladi', href: 'https://github.com/akashsaladi' },
  { label: 'LinkedIn', handle: 'in/akashsaladi', href: 'https://www.linkedin.com/in/akashsaladi' },
  { label: 'X', handle: '@akash_saladi', href: 'https://x.com/akash_saladi' },
  { label: 'Instagram', handle: '@akashsaladi', href: 'https://www.instagram.com/akashsaladi' },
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
  { date: 'Jul 2026', kind: 'Organising', text: 'Student organiser for NGIS 2026, a 5-day national workshop on Next Generation Intelligent Systems: 72 participants from 25 institutions. Ran logistics, branding and volunteers.' },
  { date: '2026', kind: 'Certification', text: 'Oracle Certified Professional: Java SE 17 Developer.', link: { label: 'Verify on Oracle', href: 'https://catalog-education.oracle.com/pls/certview/sharebadge?id=60D721FE65E8F50B8D0ADDB7BC490249B40AF680A7784170C266582BB4A00DED' } },
  { date: 'Aug 2025', kind: 'Research', text: 'Started a research internship on Automatic Number Plate Recognition: a computer vision system that reads plates from traffic video for automated e-challan enforcement.' },
  { date: 'Jul 2025', kind: 'Patent', text: 'Finished my summer research internship on pest detection with TinyML. Led the invention disclosure and IP process under faculty supervision, and the patent is filed.' },
  { date: '2025', kind: 'Hackathon', text: 'Took part in the Amaravati Quantum Valley Hackathon 2025.' },
  { date: '2023', kind: 'Milestone', text: 'AP EAPCET 2023: state rank 1021 out of 3 lakh+ candidates. Started B.Tech in Computer Science at SRM University AP.' },
];

// The first piece of work on the page.
export const jobDesk = {
  name: 'Job Desk', role: 'It fills in the application, then stops. You always press Submit yourself.',
  text: 'A Windows app I made for a careful job search. Finding, checking and applying to jobs takes a few clicks instead of terminal commands.',
  more: 'It scores how well each job fits, tracks it from saved to closed, and makes a resume for every one, with a LaTeX editor and live preview built in.',
  stack: ['Tauri', 'Rust', 'React', 'TypeScript', 'Node.js'],
  engine: 'https://github.com/santifer/career-ops',
};

// Filters above the project list.
export const kinds = [
  { id: 'all', label: 'All' },
  { id: 'web', label: 'Web' },
  { id: 'ai', label: 'AI and vision' },
  { id: 'quantum', label: 'Quantum' },
  { id: 'tools', label: 'Apps and tools' },
];

const GH = 'https://github.com/akashsaladi';

// `above` marks projects told in full higher up the page; the index only points back to them.
// `href` is left out when the code is not linked. Facts come from each project's README.
export const projects = [
  { name: 'Job Desk', kinds: ['tools', 'ai'], tagline: 'A Windows app for a careful job search', stack: ['Tauri', 'Rust', 'React', 'TypeScript', 'Node.js'], above: '#work-job-desk' },
  { name: 'Pest detector', kinds: ['ai'], tagline: 'Finds pests on a chip, with no internet', stack: ['TinyML', 'Arduino'], above: '#research-pest-detection-using-tinyml' },
  { name: 'Unibuddy', kinds: ['web', 'ai'], tagline: 'Attendance dashboard for SRM AP students', stack: ['React', 'TypeScript', 'Node.js', 'FastAPI', 'PyTorch'],
    text: 'Live attendance, class status and schedule analytics. A React front end, an Express API and a separate Python service that runs a PyTorch model.',
    image: { file: 'unibuddy.jpg', note: 'The Unibuddy dashboard', what: 'the dashboard' }, href: GH + '/unibuddy' },
  { name: 'saladi.dev', kinds: ['web'], tagline: 'The site you are on', stack: ['WebGL', 'Canvas', 'React', 'Tailwind CSS'],
    text: 'The front page is a single WebGL shader with no framework, and its glass button is drawn in the same shader. This part is React.',
    image: { file: 'saladi-dev.jpg', note: 'The front page of saladi.dev', what: 'the front page' }, href: GH + '/saladi.dev' },
  { name: 'Magpie', kinds: ['tools'], tagline: 'Save anything from a link', stack: ['Python', 'Kotlin', 'yt-dlp', 'FFmpeg'],
    text: 'Copy a link, type mag, and the video, photos or file land in Downloads. There is an Android app too, so you can share a link to it from any app.', href: GH + '/magpie' },
  { name: 'Number plate reader', kinds: ['ai'], tagline: 'Plates from traffic video', stack: ['Python', 'YOLO', 'OpenCV', 'EasyOCR', 'Tesseract'],
    above: '#research-automatic-number-plate-recognition' },
  { name: 'Quantum anomaly detection', kinds: ['quantum', 'ai'], tagline: 'Finding network attacks with 8 qubits', stack: ['Qiskit', 'Python', 'NSL-KDD'], team: 'UROP team project',
    above: '#research-quantum-anomaly-detection' },
  { name: 'CARE-QSearch', kinds: ['quantum'], tagline: 'Grover search over clinical records', stack: ['Python', 'Qiskit'], team: 'With two co-authors',
    text: '119,040 simulated runs on two heart disease datasets. One of the search plans keeps success close to standard Grover and cuts mean cost by about 12%.', href: GH + '/CARE-QSearch' },
  { name: 'Sentiment analysis', kinds: ['ai'], tagline: 'Four recurrent networks compared', stack: ['Python', 'TensorFlow', 'Keras'], team: 'Course project, team of two',
    text: 'On IMDB reviews LSTM came first with 86.76% accuracy. GRU got within about a point, and BiLSTM took 1.8 times as long for no gain.',
    image: { file: 'sentiment.png', note: 'Accuracy, precision, recall and F1 for the four models', what: 'the chart' }, href: GH + '/Sentiment-Analysis-RNN-LSTM-GRU' },
  { name: 'Spam detector', kinds: ['ai', 'web'], tagline: 'Is this message spam?', stack: ['FastAPI', 'LSTM', 'Python'],
    text: 'An LSTM behind a FastAPI service, with a JSON API and a plain web form.', href: GH + '/Spam-detection-in-e-mail-sms' },
  { name: 'Phone Tidy', kinds: ['tools'], tagline: 'Frees up phone storage on its own', stack: ['PowerShell', 'Shell', 'adb'],
    text: 'Plug the phone into a Windows PC and it moves files to the memory card and clears junk. No root, and no app on the phone.', href: GH + '/phone-tidy' },
  { name: 'Invoice generator', kinds: ['tools'], tagline: 'GST bills as PDF', stack: ['Python', 'Tkinter', 'FPDF'], team: 'Team of two',
    text: 'Type in the items or load a CSV file and get an itemised GST invoice. Used in my father’s shop.', href: GH + '/Automatic-Invoice-Generator' },
];

// Events I helped run. Photos show up once the files are in public/images/.
export const events = [
  { id: 'qiskit-fall-fest', name: 'Qiskit Fall Fest 2026', when: 'October 2026', role: 'I was its Student Executive Lead and a co-organiser',
    headline: 'I led Amaravati’s first Qiskit Fall Fest',
    text: 'SRM University AP hosted it as an IBM Quantum Partner Plus Host, in IBM Quantum’s global series of student-led events.',
    links: [{ label: 'Event site', href: 'https://www.qffsrmap2026.com' },
            { label: 'SRM AP announcement', href: 'https://www.srmap.edu.in/news/srm-university-ap-hosts-srmap-qiskit-fall-fest-2026-as-exclusive-ibm-quantum-partner-plus-host-in-amaravati/' },
            { label: 'My IBM mentor badge', href: 'https://www.credly.com/badges/35b06d05-a87f-418d-bc8f-fb75124bbdeb/public_url' }] },
  { id: 'ngis-2026', name: 'NGIS 2026', when: '6 to 10 July 2026', role: 'Student organiser',
    text: 'I was a student organiser for this national workshop on Next Generation Intelligent Systems, 6 to 10 July 2026. I looked after logistics, branding and volunteers.',
    stats: [{ value: '72', label: 'participants' }, { value: '25', label: 'institutions' }] },
];
export const eventPhotos = [
  { file: 'fest-session.jpg', note: 'A Fall Fest session with students' },
  { file: 'fest-stage.jpg', note: 'Akash on stage at the Fall Fest' },
  { file: 'fest-team.jpg', note: 'The Fall Fest organising team' },
  { file: 'ngis-group.jpg', note: 'NGIS 2026 group photo' },
  { file: 'ngis-work.jpg', note: 'Akash at work during NGIS 2026' },
];

// The three research stories on the page.
export const pest = {
  headline: 'Teaching a chip to spot pests',
  role: 'Summer Research Intern, May to July 2025',
  text: 'A tiny OV7675 camera looks at a leaf. A TinyML model on an Arduino Nano 33 BLE decides what it sees, right there in the field. If it finds a pest it raises the alert, with no internet needed.',
  patent: 'I led the invention disclosure and IP process under faculty supervision, and the patent is filed.',
};
export const plates = {
  name: 'Reading number plates', role: 'Research Intern, August 2025 to now', href: GH + '/ANPR',
  text: 'A computer vision system that reads plates from traffic video for automated e-challans. It picks the sharpest frames, finds the plate with YOLO, reads it with OCR and logs the result to a CSV file.',
};
export const quantum = {
  name: 'Quantum helped. Classical still won.', role: 'Undergraduate research team project (UROP)',
  text: 'We looked for network attacks with a quantum autoencoder of 8 qubits and 32 parameters. Joining its score with a classical model’s made it much better, and the classical model alone still did best.',
  scores: [{ label: 'Before joining', value: 0.896 }, { label: 'Joined with classical', value: 0.948 }, { label: 'Classical alone', value: 0.961, best: true }],
};

// Used by the search box to find each story.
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
