/** Every fact on the site lives here. Nothing in this file is invented. */

export const profile = {
  name: 'Syeda Shariya',
  roles: ['AI & ML Developer', 'Full-Stack Builder', 'Head of Product at Planigo'],
  summary:
    'BCA student with a strong foundation in software development, AI and machine learning, skilled in Python, UI/UX, CSS and SQL. Passionate about continuous learning and real-world problem solving.',
  email: 'shariya1103@gmail.com',
  linkedin: 'https://www.linkedin.com/in/shariya-syeda/',
  github: 'https://github.com/shariya-ai',
} as const

/** Files to swap in. Put images in `public/` and write their path here, e.g. '/photo.jpg'. */
export const media: {
  resume: string
  photo: string | null
  eventPhotos: { src: string; alt: string }[]
} = {
  resume: '/Syeda-Shariya-Resume.pdf',
  photo: null,
  eventPhotos: [],
}

export const skillGroups = [
  { name: 'Languages & Web', items: ['Python', 'SQL', 'HTML', 'CSS', 'Web Design', 'Full Stack'] },
  { name: 'AI & Data', items: ['AI', 'Machine Learning', 'NLP', 'Prompt Engineering', 'Data Analysis', 'MS Excel'] },
  { name: 'Design', items: ['Figma', 'UI/UX'] },
  { name: 'Cloud', items: ['Cloud Computing'] },
  {
    name: 'Soft Skills',
    items: ['Leadership', 'Public Speaking', 'Communication', 'Teamwork', 'Creativity', 'Time Management'],
  },
] as const

export const spokenLanguages = [
  { name: 'English', level: 'C1' },
  { name: 'Hindi and Urdu', level: 'fluent' },
  { name: 'Kannada', level: 'conversational' },
  { name: 'French and Arabic', level: 'basic' },
] as const

/** Every project on GitHub, in the order they stand along the street. */
export const projects = [
  {
    id: 'smart-energy',
    name: 'Smart Energy Monitoring System',
    date: 'Jan – Mar 2026',
    part: 'Contributor',
    description: 'A full-stack IoT system that monitors and optimises energy use with real-time data and computer vision.',
    tech: ['React.js', 'Python', 'OpenCV', 'IoT', 'Supabase'],
    code: 'https://github.com/dakshshah05/NSD',
    live: 'https://smart-energy-system-beta.vercel.app',
  },
  {
    id: 'sevasetu',
    name: 'SevaSetu',
    date: 'Jun – Jul 2026',
    part: 'Contributor',
    description:
      'Connects restaurants that have surplus food with nearby volunteers, coordinates community clean-up drives and helps NGOs manage resources.',
    tech: ['React.js', 'Firebase', 'Three.js'],
    code: 'https://github.com/dakshshah05/SevaSetu',
    live: 'https://seva-setu-pink.vercel.app',
  },
  {
    id: 'campus-resources',
    name: 'Campus Resources',
    date: 'Feb 2026',
    part: 'Contributor',
    description:
      '48-hour hackathon platform for sharing academic resources, with a real-time database and cloud deployment.',
    tech: ['React.js', 'Supabase', 'Tailwind CSS'],
    code: 'https://github.com/RahulModi28/AltF4Christ',
    live: 'https://alt-f4-christ-vtxx.vercel.app',
  },
  {
    id: 'budgettrail',
    name: 'BudgetTrail',
    date: 'Oct 2026',
    part: 'My repository',
    description:
      'Finds the most rewarding route through a set of places within a fixed time budget, and compares exact algorithms with a quick greedy one.',
    tech: ['React.js', 'Dynamic programming', 'Branch and bound', 'Chart.js'],
    code: 'https://github.com/shariya-ai/daa',
    live: 'https://daa-black.vercel.app',
  },
  {
    id: 'cs-data-portal',
    name: 'CS-BYC Data Portal',
    date: 'Aug – Nov 2026',
    part: 'Contributor',
    description:
      'Information system for the Department of Computer Science at CHRIST, Yeshwanthpur Campus: activities, faculty work, research and placements.',
    tech: ['React.js', 'Firebase', 'Tailwind CSS', 'Recharts'],
    code: 'https://github.com/iqaccsbyc/CSBYCDataPortal',
    live: null,
  },
  {
    id: 'campus-performance',
    name: 'Campus Performance Hub',
    date: 'Jul 2026',
    part: 'My repository',
    description: 'A dashboard of student marks and attendance, built to help faculty spot trends at a glance.',
    tech: ['Python', 'Streamlit', 'pandas', 'Matplotlib'],
    code: 'https://github.com/shariya-ai/CampusPerformance',
    live: null,
  },
  {
    id: 'pawsitive-life',
    name: 'Pawsitive Life',
    date: 'Mar 2025',
    part: 'My repository',
    description: 'Full-stack platform bringing pet-care responsibilities into one place.',
    tech: ['Full stack', 'HTML', 'CSS', 'JavaScript'],
    code: 'https://github.com/Shariya11/Shariya',
    live: 'https://shariya11.github.io/Shariya/',
  },
  {
    id: 'cs-department-portal',
    name: 'CS Department Portal',
    date: 'Aug 2025',
    part: 'Contributor',
    description: 'A department portal with room booking, faculty schedules and a media gallery.',
    tech: ['Python', 'Streamlit', 'SQLite'],
    code: 'https://github.com/dakshshah05/cs_department_portal',
    live: null,
  },
  {
    id: 'portfolio',
    name: 'This portfolio',
    date: 'Dec 2026',
    part: 'My repository',
    description: 'The little world you are walking through, modelled in code and kept in a snow globe.',
    tech: ['React.js', 'TypeScript', 'Three.js', 'GSAP'],
    code: 'https://github.com/shariya-ai/portfolio',
    live: null,
  },
] as const

export const experience = [
  {
    role: 'Head of Product',
    org: 'Planigo',
    place: 'Bengaluru',
    date: 'Aug 2025 – Present',
    points: [
      'Coordinated cross-functional teams to deliver features on schedule.',
      'Researched the market and user needs to improve product and UX.',
    ],
  },
  {
    role: 'Program Intern',
    org: 'Alcatel-Lucent Enterprise',
    place: 'Bengaluru',
    date: 'Apr – May 2025',
    points: ['Built Python scripts for text file management and Excel automation, reducing manual effort.'],
  },
] as const

export const certifications = [
  { name: 'Python Fundamentals', issuer: 'Coursera', date: 'Apr 2025' },
  { name: 'Data Structures and Algorithms', issuer: 'Infosys Springboard', date: 'Mar 2025' },
  { name: 'Business & Entrepreneurship', issuer: 'Coursera', date: 'Apr 2026' },
  { name: 'UI/UX using Figma', issuer: 'Udemy', date: 'May 2026' },
  { name: 'Python Advance', issuer: 'Udemy', date: 'May 2026' },
  { name: 'AI Fundamentals', issuer: 'Udemy', date: 'Aug 2026' },
  { name: 'AWS Cloud Fundamentals', issuer: 'AWS Academy', date: 'Aug 2026' },
] as const

export const awards = [
  { place: '1st', name: 'National Science Day', date: 'Mar 2026' },
  { place: '1st', name: 'Dezyra Debugging Challenge', date: 'Dec 2025' },
  { place: '1st', name: 'Inter & Intra College Badminton', date: 'Oct 2026' },
] as const

export const leadership = [
  {
    role: 'Student Representative, Entrepreneurship Cell',
    date: 'Jun 2025 – Present',
    detail: 'Led a 20-member team and organised inter and intra college events.',
  },
  { role: 'University badminton team player', date: 'May 2025 – Present', detail: '' },
] as const

export const education = [
  {
    school: 'CHRIST (Deemed to be University), Bengaluru',
    course: 'BCA',
    date: 'June 2024 – May 2027',
    results: [{ label: 'CGPA', value: '7.22/10' }],
  },
  {
    school: 'Presidency School Bangalore North',
    course: 'CBSE',
    date: '',
    results: [
      { label: 'Class XII (2024)', value: '89%' },
      { label: 'Class X (2022)', value: '84.6%' },
    ],
  },
] as const
