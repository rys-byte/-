import { Member, MemberRank, TrekEvent, Difficulty, MountainBadge, Photo } from './types';

export const CURRENT_USER: Member = {
  id: "user_01",
  name: "김철수", // 관리자 계정으로 설정
  avatar: "https://picsum.photos/id/64/100/100",
  rank: MemberRank.Leader, // 대장(관리자) 등급
  totalHikes: 12
};

export const MOCK_MEMBERS: Member[] = [
  CURRENT_USER,
  { id: "user_02", name: "박영희", avatar: "https://picsum.photos/id/65/100/100", rank: MemberRank.Expert, totalHikes: 45 },
  { id: "user_03", name: "이동호", avatar: "https://picsum.photos/id/66/100/100", rank: MemberRank.Leader, totalHikes: 102 },
];

export const MOCK_EVENTS: TrekEvent[] = [
  {
    id: "evt_001",
    title: "12월 한양도성길 순성",
    date: "2024-12-14T09:00:00",
    location: "서울 종로구",
    meetingPoint: { name: "혜화문 앞", lat: 37.5878, lng: 127.0039 },
    description: "겨울의 정취를 느끼며 걷는 한양도성길. 따뜻한 물과 아이젠 필수 지참.",
    difficulty: Difficulty.Medium,
    attendees: ["user_02", "user_03"], // Current user not attending initially for demo
    weatherForecast: "맑음, -2°C"
  },
  {
    id: "evt_002",
    title: "신년맞이 청계산 일출 산행",
    date: "2025-01-01T06:00:00",
    location: "청계산",
    meetingPoint: { name: "원터골 입구", lat: 37.4368, lng: 127.0547 },
    description: "2025년 첫 해를 함께 맞이합시다. 떡국 제공 예정!",
    difficulty: Difficulty.Medium,
    attendees: ["user_03"],
    weatherForecast: "흐림, -5°C"
  }
];

export const MOUNTAIN_BADGES: MountainBadge[] = [
  { id: "mt_01", name: "청계산", height: 618, location: "서울/경기", isConquered: true, conqueredDate: "2024-05-12", imageUrl: "https://picsum.photos/id/10/200/200" },
  { id: "mt_02", name: "북한산", height: 836, location: "서울", isConquered: true, conqueredDate: "2024-06-20", imageUrl: "https://picsum.photos/id/11/200/200" },
  { id: "mt_03", name: "관악산", height: 632, location: "서울", isConquered: false, imageUrl: "https://picsum.photos/id/12/200/200" },
  { id: "mt_04", name: "한라산", height: 1950, location: "제주", isConquered: false, imageUrl: "https://picsum.photos/id/13/200/200" },
  { id: "mt_05", name: "설악산", height: 1708, location: "강원", isConquered: false, imageUrl: "https://picsum.photos/id/14/200/200" },
  { id: "mt_06", name: "지리산", height: 1915, location: "경남", isConquered: false, imageUrl: "https://picsum.photos/id/15/200/200" },
];

export const MOCK_PHOTOS: Photo[] = [
  { id: "ph_01", url: "https://picsum.photos/id/1018/400/300", uploaderId: "user_02", eventId: "evt_000", likes: 15, date: "2024-11-10" },
  { id: "ph_02", url: "https://picsum.photos/id/1015/400/300", uploaderId: "user_03", eventId: "evt_000", likes: 24, date: "2024-11-10" },
  { id: "ph_03", url: "https://picsum.photos/id/1036/400/300", uploaderId: "user_01", eventId: "evt_000", likes: 8, date: "2024-11-10" },
];