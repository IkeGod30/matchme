import type { FeatureKey, SelfFeatureKey } from './data/attributes'

export type Gender = 'woman' | 'man' | 'nonbinary'

/** The seeker's own bodily attributes. */
export type PhysicalProfile = { heightCm: number } & Record<SelfFeatureKey, string>

/** Bodily features desired in a partner. An empty list means "no preference". */
export type PhysicalPreferences = Record<FeatureKey, string[]>

/** What the seeker asks the matchmaker for. Empty lists mean "open to all". */
export interface PartnerRequest {
  message: string
  seeking: Gender[]
  ageMin: number
  ageMax: number
  locations: string[]
  races: string[]
  nationalities: string[]
  professions: string[]
  relationshipStatuses: string[]
  /** From RELIGION_PREFERENCES. May be missing on requests saved before it existed. */
  religions?: string[]
  physical: PhysicalPreferences
}

export interface PreferredContact {
  /** One of CONTACT_METHODS. */
  method: string
  /** Phone number or email address, depending on the method. */
  value: string
}

export interface Profile {
  id: string
  name: string
  age: number
  gender: Gender
  city: string
  country: string
  nationality: string
  race: string
  /** One of RELATIONSHIP_STATUSES. May be missing on profiles saved before it existed. */
  relationshipStatus: string
  /** One of RELIGIONS. Required for seekers; missing on sample members and on profiles saved before it existed. */
  religion?: string
  profession: string
  jobTitle: string
  bio: string
  /**
   * How the member wants their matchmaker to reach them. Required for seekers; only the member and
   * matchmakers ever see it. Missing on sample members and on profiles saved before it existed.
   */
  contact?: PreferredContact
  /** Image URL (uploaded data URL or bundled demo photo). Without one, an illustrated portrait is drawn from `physical`. */
  photo?: string
  /**
   * All of the member's photos in order (the first is `photo`). When saving, new ones are data URLs.
   * All of them appear on public cards when the member is featured; otherwise they're for the
   * member, matchmakers and matches.
   */
  photos?: string[]
  /** Sample member that is not a real person; labelled as such wherever shown. */
  isDemo?: boolean
  /**
   * Opt-in: show a limited public card on the Featured page. Off (private) by default —
   * otherwise only the member, their matchmaker and people they're matched with see the profile.
   */
  publicListing?: boolean
  /** Matchmakers only: a super user suspended this member, so they can't be proposed. */
  suspended?: boolean
  physical: PhysicalProfile
  request: PartnerRequest
}

export type ProposalResponse = 'pending' | 'accepted' | 'declined'

/** A candidate the matchmaker presents to a seeker. */
export interface Proposal {
  id: string
  candidateId: string
  /** Matchmaker's reason for suggesting this person. */
  note: string
  proposedAt: number
  response: ProposalResponse
  respondedAt?: number
  /** Seeker's optional comment when accepting or declining. */
  comment?: string
  /** The proposed person's answer, asked only after the seeker accepts. */
  candidateResponse?: CandidateResponse
  candidateRespondedAt?: number
  candidateComment?: string
  /** Set once the seeker pays for a mutual match. */
  paidAt?: number
  paymentRef?: string
  /** How the seeker is paying: by card, or (Nigerian members) by direct bank transfer. */
  paymentMethod?: PaymentMethod
  /** The fee charged, recorded when payment starts or is made. */
  amount?: number
  currency?: string
  /** Bank transfer: the reference the seeker puts in the transfer description. */
  transferRef?: string
  /** Bank transfer: when the seeker said they'd sent it (cleared if the matchmaker can't find it). */
  transferReportedAt?: number
  /** Bank transfer: when the matchmaker last said it hadn't arrived (cleared when it's reported again). */
  transferNotFoundAt?: number
}

export type PaymentMethod = 'card' | 'bank_transfer'

export type CandidateResponse = 'pending' | 'interested' | 'not_interested'

/** A matchmaker as seekers see them. */
export interface MatchmakerProfile {
  id: string
  displayName: string
  bio: string
  specialties: string[]
  languages: string[]
  photo?: string
}

/** A matchmaker as their teammates see them. */
export interface TeamMember extends MatchmakerProfile {
  email: string
}

/** Someone who applied to be a matchmaker and is waiting for approval. */
export interface Application {
  id: string
  displayName: string
  email: string
  experience: string
  languages: string[]
  appliedAt: number
}

/** A private note matchmakers keep on a request. */
export interface InternalNote {
  id: string
  authorId?: string
  text: string
  at: number
}

/** A pending invitation for a new matchmaker. */
export interface Invite {
  id: string
  email?: string
  createdBy?: string
  createdAt: number
  expiresAt: number
}

/** A seeker's request to be matched, handled by a matchmaker. */
export interface MatchRequest {
  id: string
  seekerId: string
  createdAt: number
  /** The matchmaker looking after this request; undefined while unassigned. */
  matchmakerId?: string
  assignedAt?: number
  /** Included for the seeker: who is looking after their request. */
  matchmaker?: MatchmakerProfile
  /** Included for matchmakers only. */
  internalNotes?: InternalNote[]
  /** Messages from the matchmaker to the seeker. */
  notes: { at: number; text: string }[]
  proposals: Proposal[]
  /** Featured members the seeker asked to be matched with by name, from the Featured page. */
  requestedMembers: { candidateId: string; at: number }[]
  /** Set when the seeker declined everything and asked for another round. */
  moreRequestedAt?: number
  closedAt?: number
}

/** An account as super users see it in /admin. */
export interface AccountSummary {
  id: string
  email: string
  createdAt: number
  suspendedAt?: number
  /** Seekers: the name on their profile; matchmakers: their display name. */
  name?: string
  /** Seekers: where they live, from their profile. */
  location?: string
  /** Seekers: their profile, once they've made one. */
  profileId?: string
  /** Seekers: requests that are still open. */
  openRequests?: number
  /** Matchmakers: whether they also have a super-user account. */
  isSuperUser?: boolean
  /** Super users: the matchmaker account they were promoted from. */
  promotedFrom?: string
}

/** Everything the /admin area shows. */
export interface AdminData {
  me: { id: string; email: string }
  seekers: AccountSummary[]
  matchmakers: AccountSummary[]
  admins: AccountSummary[]
  applications: Application[]
}
