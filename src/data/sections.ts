import {
  BadgeCheck,
  Briefcase,
  CircuitBoard,
  GraduationCap,
  House,
  Plug,
  Trophy,
  UserRound,
  Wrench,
  type LucideIcon,
} from 'lucide-react'

export interface SectionMeta {
  id: string
  label: string
  icon: LucideIcon
  /** Extra words the command palette matches on. */
  keywords: string
}

export const sections: SectionMeta[] = [
  { id: 'home', label: 'Home', icon: House, keywords: 'hero top start' },
  { id: 'about', label: 'About', icon: UserRound, keywords: 'bio summary who' },
  { id: 'skills', label: 'Skills', icon: Wrench, keywords: 'tools python sql figma languages' },
  { id: 'projects', label: 'Projects', icon: CircuitBoard, keywords: 'work smart energy campus pawsitive' },
  { id: 'experience', label: 'Experience', icon: Briefcase, keywords: 'jobs planigo alcatel intern' },
  { id: 'certifications', label: 'Certifications', icon: BadgeCheck, keywords: 'courses aws udemy coursera' },
  { id: 'achievements', label: 'Achievements', icon: Trophy, keywords: 'awards leadership badminton' },
  { id: 'education', label: 'Education', icon: GraduationCap, keywords: 'christ university school cgpa' },
  { id: 'contact', label: 'Contact', icon: Plug, keywords: 'email hire message linkedin github' },
]
