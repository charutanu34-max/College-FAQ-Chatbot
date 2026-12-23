export type PageRoute =
  | "home"
  | "chatbot"
  | "courses"
  | "admissions"
  | "fees"
  | "exams"
  | "facilities"
  | "contact";

export interface CourseItem {
  id: string;
  code: string;
  title: string;
  level: "Undergraduate" | "Postgraduate" | "Diploma";
  department: string;
  duration: string;
  credits: number;
  intake: number;
  annualTuition: number;
  eligibility: string;
  overview: string;
  highlights: string[];
  careers: string[];
}

export interface AdmissionStep {
  number: string;
  title: string;
  description: string;
  timeline: string;
}

export interface ImportantDate {
  event: string;
  date: string;
  note: string;
}

export interface DocumentItem {
  id: string;
  label: string;
  required: boolean;
}

export interface FeeLine {
  item: string;
  amount: number;
  note: string;
}

export interface HousingOption {
  id: string;
  label: string;
  annualCost: number;
  description: string;
}

export interface ScholarshipOption {
  id: string;
  name: string;
  discountPct: number;
  criteria: string;
}

export interface ExamItem {
  id: string;
  date: string;
  displayDate: string;
  time: string;
  type: "Mid-Semester" | "End-Semester" | "Practical";
  subject: string;
  venue: string;
  batch: string;
}

export interface GradeScaleItem {
  grade: string;
  points: string;
  range: string;
  meaning: string;
}

export interface ExamRule {
  title: string;
  detail: string;
}

export interface FacilityItem {
  id: string;
  name: string;
  category: string;
  hours: string;
  capacity: string;
  imageKey: "library" | "lab" | "hostel" | "sports" | "auditorium" | null;
  description: string;
  features: string[];
}

export interface ContactOffice {
  office: string;
  email: string;
  phone: string;
  location: string;
  hours: string;
}

export interface QuickFaq {
  q: string;
  a: string;
}

export interface AnnouncementItem {
  id: string;
  category: "Admissions" | "Exams" | "Events";
  date: string;
  title: string;
  summary: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}
