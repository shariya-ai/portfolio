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

/** Named tools from the skills and projects lists, for the marquee. */
export const tools = ['Python', 'SQL', 'Figma', 'React.js', 'OpenCV', 'HTML', 'CSS', 'MS Excel'] as const

export const spokenLanguages = [
  { name: 'English', level: 'C1' },
  { name: 'Hindi and Urdu', level: 'fluent' },
  { name: 'Kannada', level: 'conversational' },
  { name: 'French and Arabic', level: 'basic' },
] as const

export const projects = [
  {
    id: 'smart-energy',
    name: 'Smart Energy Monitoring System',
    date: 'Jan – Mar 2026',
    description: 'Monitors and optimises energy use with real-time data.',
    problem: 'Energy use needs to be monitored and optimised.',
    approach: 'A full-stack IoT system that works from real-time data, with computer vision built on Python and OpenCV.',
    tech: ['IoT', 'Full stack', 'Computer vision', 'Python', 'OpenCV', 'React.js'],
  },
  {
    id: 'campus-resources',
    name: 'Campus Resources',
    date: 'Feb 2026',
    description:
      '48-hour hackathon platform for sharing academic resources, with a real-time database and cloud deployment.',
    problem: 'Students need a place to share academic resources.',
    approach: 'A sharing platform built in a 48-hour hackathon on a real-time database, then deployed to the cloud.',
    tech: ['Real-time database', 'Cloud deployment'],
  },
  {
    id: 'pawsitive-life',
    name: 'Pawsitive Life',
    date: 'Mar 2025',
    description: 'Full-stack platform bringing pet-care responsibilities into one place.',
    problem: 'Pet care involves many separate responsibilities.',
    approach: 'One full-stack platform that holds all of them.',
    tech: ['Full stack'],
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
