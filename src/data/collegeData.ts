import rawData from "./collegeData.json";
import type {
  AdmissionStep,
  AnnouncementItem,
  ContactOffice,
  CourseItem,
  DocumentItem,
  ExamItem,
  ExamRule,
  FacilityItem,
  FeeLine,
  GradeScaleItem,
  HousingOption,
  ImportantDate,
  QuickFaq,
  ScholarshipOption,
} from "../types/college";

export const CAMPUS_IMAGES = {
  logo: "/src/assets/images/aec_college_emblem_1797950824732.jpg",
  hero: "/src/assets/images/hero_campus_named_1797946758267.jpg",
  library: "/src/assets/images/alderbrook_library_new_1797948019690.jpg",
  lab: "/src/assets/images/computing_electrical_lab_1797948202753.jpg",
  hostel: "/src/assets/images/hostel_four_beds_facing_1797947266727.jpg",
  sports: "/src/assets/images/facility_sports_1797936676146.jpg",
  auditorium: "/src/assets/images/facility_auditorium_1797936678959.jpg",
} as const;

export const collegeData = {
  college: rawData.college,
  courses: rawData.courses as CourseItem[],
  admissions: {
    cycle: rawData.admissions.cycle,
    applicationFee: rawData.admissions.applicationFee,
    status: rawData.admissions.status,
    steps: rawData.admissions.steps as AdmissionStep[],
    importantDates: rawData.admissions.importantDates as ImportantDate[],
    documents: rawData.admissions.documents as DocumentItem[],
  },
  fees: {
    currency: rawData.fees.currency,
    paymentSchedule: rawData.fees.paymentSchedule,
    refundPolicy: rawData.fees.refundPolicy,
    oneTimeFees: rawData.fees.oneTimeFees as FeeLine[],
    annualMandatoryFees: rawData.fees.annualMandatoryFees as FeeLine[],
    housingOptions: rawData.fees.housingOptions as HousingOption[],
    transportAnnual: rawData.fees.transportAnnual,
    scholarships: rawData.fees.scholarships as ScholarshipOption[],
  },
  exams: {
    currentTerm: rawData.exams.currentTerm,
    gradingNote: rawData.exams.gradingNote,
    attendanceRule: rawData.exams.attendanceRule,
    schedule: rawData.exams.schedule as ExamItem[],
    gradingScale: rawData.exams.gradingScale as GradeScaleItem[],
    rules: rawData.exams.rules as ExamRule[],
  },
  facilities: rawData.facilities as FacilityItem[],
  contacts: rawData.contacts as ContactOffice[],
  suggestedQuestions: rawData.suggestedQuestions as string[],
  quickFaqs: rawData.quickFaqs as QuickFaq[],
  announcements: rawData.announcements as AnnouncementItem[],
};

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}
