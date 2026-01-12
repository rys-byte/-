import React, { useState } from 'react';
import { TrekEvent } from '../types';

interface EventCardProps {
  event: TrekEvent;
  isAttending: boolean;
  onToggleAttendance: (id: string) => void;
}

export const EventCard: React.FC<EventCardProps> = ({ event, isAttending, onToggleAttendance }) => {
  const [showDetails, setShowDetails] = useState(false);

  // Format date
  const eventDate = new Date(event.date);
  const dateStr = eventDate.toLocaleDateString('ko-KR', { month: 'long', day: 'numeric', weekday: 'short' });
  const timeStr = eventDate.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' });

  // Construct Naver Map URL
  // Using search query which places a pin on the result
  const naverMapUrl = `https://map.naver.com/p/search/${encodeURIComponent(event.meetingPoint.name)}`;

  return (
    <div className="bg-white rounded-xl shadow-md overflow-hidden mb-4 border border-earth-200">
      <div className="bg-green-600 p-4 text-white flex justify-between items-center">
        <div>
          <span className="text-xs font-semibold bg-green-800 px-2 py-0.5 rounded-full">{event.difficulty}</span>
          <h3 className="font-bold text-lg mt-1">{event.title}</h3>
        </div>
        <div className="text-center bg-white/20 rounded-lg p-2 backdrop-blur-sm">
          <div className="text-xs opacity-90">12월</div>
          <div className="text-xl font-bold leading-none">{eventDate.getDate()}</div>
        </div>
      </div>
      
      <div className="p-4">
        <div className="flex items-start gap-3 mb-3 text-gray-600">
          <i className="fa-regular fa-clock mt-1 text-green-600"></i>
          <div className="flex-1">
            <p className="font-medium text-gray-900">{dateStr} {timeStr}</p>
            <div className="flex items-center flex-wrap gap-2 mt-1">
                <span className="text-sm">집결: {event.meetingPoint.name}</span>
                <a 
                    href={naverMapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 bg-[#03C75A] text-white text-[10px] px-2 py-1 rounded hover:bg-[#02b350] transition-colors font-bold shadow-sm"
                    title="네이버 지도로 보기"
                >
                    <span className="font-serif font-black">N</span> 지도
                </a>
            </div>
          </div>
        </div>

        <div className="flex items-start gap-3 mb-4 text-gray-600">
          <i className="fa-solid fa-location-dot mt-1 text-green-600"></i>
          <p className="text-sm">{event.location}</p>
        </div>
        
        {event.weatherForecast && (
            <div className="flex items-center gap-2 mb-4 bg-blue-50 text-blue-800 px-3 py-2 rounded-lg text-sm">
                <i className="fa-solid fa-cloud-sun"></i>
                <span>예보: {event.weatherForecast}</span>
            </div>
        )}

        {showDetails && (
          <div className="mt-2 mb-4 pt-4 border-t border-gray-100 text-sm text-gray-700 animate-fade-in">
             <h4 className="font-semibold mb-1">상세 안내</h4>
             <p className="whitespace-pre-line">{event.description}</p>
             <div className="mt-3">
                <span className="font-semibold">참여 멤버 ({event.attendees.length}명)</span>
                <div className="flex -space-x-2 overflow-hidden mt-2">
                    {/* Mock avatars based on attendees count */}
                    {[...Array(Math.min(event.attendees.length, 5))].map((_, i) => (
                         <img key={i} className="inline-block h-8 w-8 rounded-full ring-2 ring-white" src={`https://picsum.photos/id/${60+i}/50/50`} alt=""/>
                    ))}
                    {event.attendees.length > 5 && (
                        <div className="h-8 w-8 rounded-full bg-gray-200 ring-2 ring-white flex items-center justify-center text-xs text-gray-500 font-medium">+{event.attendees.length - 5}</div>
                    )}
                </div>
             </div>
          </div>
        )}

        <div className="flex gap-2 mt-2">
            <button 
                onClick={() => setShowDetails(!showDetails)}
                className="flex-1 py-2 text-sm text-gray-600 font-medium bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
            >
                {showDetails ? '접기' : '더보기'}
            </button>
            <button 
                onClick={() => onToggleAttendance(event.id)}
                className={`flex-1 py-2 text-sm font-bold rounded-lg transition-colors shadow-sm ${
                    isAttending 
                    ? 'bg-red-50 text-red-600 border border-red-200' 
                    : 'bg-green-600 text-white hover:bg-green-700'
                }`}
            >
                {isAttending ? '참석 취소' : '참석하기'}
            </button>
        </div>
      </div>
    </div>
  );
};