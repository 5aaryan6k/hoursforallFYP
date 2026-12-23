export type SkillDirection = "OFFERED" | "WANTED";
export type ProficiencyLevel = "BEGINNER" | "INTERMEDIATE" | "ADVANCED" | "EXPERT";
export type ServiceStatus = "DRAFT" | "PUBLISHED" | "ARCHIVED";
export type BookingStatus = "PENDING" | "ACCEPTED" | "REJECTED" | "CANCELLED" | "COMPLETED" | "DISPUTED";

export interface UserSkill {
  id: string;
  name: string;
  direction: SkillDirection;
  proficiency: ProficiencyLevel;
  experience: string | null;
}

export interface FullProfile {
  id: string;
  email: string;
  emailVerified: boolean;
  profile: {
    displayName: string;
    bio: string | null;
    location: string | null;
    interests: string | null;
    avatarUrl: string | null;
  } | null;
  skills: UserSkill[];
}

export interface ServiceCategory {
  id: string;
  slug: string;
  name: string;
  description: string | null;
}

export interface ServiceItem {
  id: string;
  providerId: string;
  categoryId: string;
  title: string;
  description: string;
  requirements: string | null;
  creditValue: number;
  durationMinutes: number;
  availability: string | null;
  status: ServiceStatus;
  category: ServiceCategory;
  provider?: {
    id: string;
    emailVerified: boolean;
    profile: {
      displayName: string;
      location: string | null;
      avatarUrl: string | null;
    } | null;
  };
}

export interface CreditTransaction {
  id: string;
  type: "INITIAL_ALLOCATION" | "LOCK" | "RELEASE" | "REFUND" | "ADJUSTMENT";
  amount: number;
  balanceAfter: number;
  lockedAfter: number;
  note: string | null;
  createdAt: string;
}

export interface CreditWallet {
  id: string;
  availableCredits: number;
  lockedCredits: number;
  totalEarned: number;
  totalSpent: number;
  transactions: CreditTransaction[];
}

export interface BookingItem {
  id: string;
  serviceId: string;
  requesterId: string;
  providerId: string;
  agreedCredits: number;
  scheduledFor: string | null;
  message: string | null;
  status: BookingStatus;
  createdAt: string;
  service: {
    id: string;
    title: string;
    creditValue: number;
    durationMinutes: number;
  };
  requester: {
    id: string;
    profile: { displayName: string; avatarUrl: string | null } | null;
  };
  provider: {
    id: string;
    profile: { displayName: string; avatarUrl: string | null } | null;
  };
  reviews: Array<{
    id: string;
    reviewerId: string;
    rating: number;
    comment: string | null;
  }>;
}
