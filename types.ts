export enum MemberRank {
  Newbie = "등산새싹",
  Hiker = "산다람쥐",
  Expert = "산신령",
  Leader = "대장"
}

export interface Member {
  id: string;
  name: string;
  avatar: string;
  rank: MemberRank;
  totalHikes: number;
}

export enum Difficulty {
  Easy = "초급",
  Medium = "중급",
  Hard = "상급"
}

export interface TrekEvent {
  id: string;
  title: string;
  date: string; // ISO string
  location: string;
  meetingPoint: {
    name: string;
    lat: number;
    lng: number;
  };
  description: string;
  difficulty: Difficulty;
  attendees: string[]; // Member IDs
  weatherForecast?: string;
  isCanceled?: boolean;
}

export interface Photo {
  id: string;
  url: string;
  uploaderId: string;
  eventId: string;
  likes: number;
  date: string;
}

export interface MountainBadge {
  id: string;
  name: string;
  height: number;
  location: string;
  isConquered: boolean;
  conqueredDate?: string;
  imageUrl: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}

// New Types for Tracking
export interface GeoPoint {
  lat: number;
  lng: number;
  alt: number | null;
  timestamp: number;
}

export interface TrackingStats {
  startTime: number;
  endTime: number;
  distanceKm: number;
  steps: number;
  startAlt: number;
  endAlt: number;
  elevationGain: number;
  route: GeoPoint[];
}