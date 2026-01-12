import React, { useState } from 'react';
import { MOCK_EVENTS, MOCK_MEMBERS, MOUNTAIN_BADGES, MOCK_PHOTOS, CURRENT_USER } from './constants';
import { Member, TrekEvent, MountainBadge, MemberRank } from './types';
import { EventCard } from './components/EventCard';
import { MapComponent } from './components/MapComponent';
import { CheckInButton } from './components/CheckInButton';
import { AIGuide } from './components/AIGuide';
import { Tracker } from './components/Tracker';
import { EventForm } from './components/EventForm';
import { generatePoemForMountain } from './services/geminiService';

enum Tab {
  HOME = 'home',
  SCHEDULE = 'schedule',
  MAP = 'map',
  GALLERY = 'gallery',
  AI = 'ai'
}

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>(Tab.HOME);
  const [events, setEvents] = useState<TrekEvent[]>(MOCK_EVENTS);
  const [badges, setBadges] = useState<MountainBadge[]>(MOUNTAIN_BADGES);
  const [selectedBadge, setSelectedBadge] = useState<MountainBadge | null>(null);
  const [poem, setPoem] = useState<string>('');
  const [isGeneratingPoem, setIsGeneratingPoem] = useState(false);
  const [showTracker, setShowTracker] = useState(false);
  const [showEventForm, setShowEventForm] = useState(false);

  const isAdmin = CURRENT_USER.rank === MemberRank.Leader;

  // Toggle attendance logic
  const handleToggleAttendance = (eventId: string) => {
    setEvents(events.map(ev => {
      if (ev.id === eventId) {
        const isAttending = ev.attendees.includes(CURRENT_USER.id);
        const newAttendees = isAttending 
          ? ev.attendees.filter(id => id !== CURRENT_USER.id)
          : [...ev.attendees, CURRENT_USER.id];
        return { ...ev, attendees: newAttendees };
      }
      return ev;
    }));
  };

  const handleAddEvent = (newEvent: TrekEvent) => {
      setEvents([newEvent, ...events]);
  };

  // Badge click handler - Gemini Poem generation
  const handleBadgeClick = async (badge: MountainBadge) => {
    setSelectedBadge(badge);
    setPoem('');
    if (badge.isConquered) {
        setIsGeneratingPoem(true);
        const generatedPoem = await generatePoemForMountain(badge.name);
        setPoem(generatedPoem);
        setIsGeneratingPoem(false);
    }
  };

  const renderContent = () => {
    switch (activeTab) {
      case Tab.HOME:
        const nextEvent = events.length > 0 ? events[0] : null;
        return (
          <div className="p-4 space-y-6 pb-24">
            {/* Header / Intro */}
            <div className="bg-green-700 rounded-3xl p-6 text-white shadow-xl relative overflow-hidden">
               <div className="absolute top-0 right-0 w-32 h-32 bg-white opacity-10 rounded-full -mr-10 -mt-10"></div>
               <div className="relative z-10">
                   <h1 className="text-2xl font-bold mb-1">안녕하세요, {CURRENT_USER.name}님!</h1>
                   <p className="text-green-100 text-sm mb-4">오늘도 <span className="font-bold">그린로드</span>와 함께 건강한 하루 되세요.</p>
                   <div className="flex items-center gap-3">
                        <div className="bg-white/20 p-2 rounded-lg backdrop-blur-sm">
                            <span className="block text-xs text-green-100">나의 등급</span>
                            <span className="font-bold flex items-center gap-1">
                                {CURRENT_USER.rank === MemberRank.Leader && <i className="fa-solid fa-crown text-yellow-300"></i>}
                                {CURRENT_USER.rank}
                            </span>
                        </div>
                        <div className="bg-white/20 p-2 rounded-lg backdrop-blur-sm">
                            <span className="block text-xs text-green-100">누적 산행</span>
                            <span className="font-bold">{CURRENT_USER.totalHikes}회</span>
                        </div>
                   </div>
               </div>
            </div>
            
            {/* Start Trekking Button */}
            <div 
                onClick={() => setShowTracker(true)}
                className="bg-white border border-green-100 rounded-2xl p-5 shadow-sm flex items-center justify-between cursor-pointer hover:bg-green-50 transition-colors group"
            >
                <div>
                    <h3 className="text-lg font-bold text-gray-800 group-hover:text-green-700">오늘의 산행 시작하기</h3>
                    <p className="text-sm text-gray-500">GPS로 경로와 활동량을 기록합니다.</p>
                </div>
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center text-green-600 group-hover:scale-110 transition-transform">
                    <i className="fa-solid fa-person-hiking text-xl"></i>
                </div>
            </div>

            {/* Check-in Section */}
            {nextEvent && (
              <div>
                <h2 className="font-bold text-lg mb-3 flex items-center gap-2">
                    <i className="fa-solid fa-stopwatch text-green-600"></i> 다음 산행 체크인
                </h2>
                <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                    <p className="font-medium text-gray-800 mb-1">{nextEvent.title}</p>
                    <p className="text-sm text-gray-500 mb-4">{nextEvent.meetingPoint.name}</p>
                    <CheckInButton 
                        targetEvent={nextEvent} 
                        onCheckInSuccess={() => alert("출석이 완료되었습니다! 관리자에게 자동 전송됩니다.")} 
                    />
                </div>
              </div>
            )}
            
            {/* Notice / Story */}
            <div className="bg-earth-100 p-5 rounded-xl">
                 <h3 className="font-bold text-earth-800 mb-2">🌿 그린로드 스토리</h3>
                 <p className="text-sm text-gray-600 leading-relaxed">
                    2025년 5월, 청계산의 푸르름과 함께 시작된 우리의 여정. 
                    함께 걷는 즐거움과 초록빛 발자취를 기록하며 
                    단순한 산행을 넘어 서로의 삶을 응원하는 커뮤니티로 성장하고 있습니다.
                 </p>
            </div>
          </div>
        );

      case Tab.SCHEDULE:
        return (
          <div className="p-4 pb-24 relative h-full">
            <div className="flex justify-between items-center mb-4 px-1">
                <h2 className="text-xl font-bold">산행 일정</h2>
                {isAdmin && (
                    <button 
                        onClick={() => setShowEventForm(true)}
                        className="bg-green-600 text-white px-3 py-1.5 rounded-lg text-sm font-bold flex items-center gap-1 hover:bg-green-700 transition-colors"
                    >
                        <i className="fa-solid fa-plus"></i> 일정 추가
                    </button>
                )}
            </div>
            
            {events.map(event => (
              <EventCard 
                key={event.id}
                event={event}
                isAttending={event.attendees.includes(CURRENT_USER.id)}
                onToggleAttendance={handleToggleAttendance}
              />
            ))}
            <div className="text-center mt-8 text-gray-400 text-sm">
                <p>더 많은 일정이 준비 중입니다.</p>
            </div>
          </div>
        );

      case Tab.MAP:
        return (
          <div className="p-4 pb-24 h-full">
            <MapComponent badges={badges} onBadgeClick={handleBadgeClick} />
            
            {/* Badge Detail Modal */}
            {selectedBadge && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setSelectedBadge(null)}>
                    <div className="bg-white rounded-2xl max-w-sm w-full overflow-hidden" onClick={e => e.stopPropagation()}>
                        <div className="h-48 relative">
                             <img src={selectedBadge.imageUrl} className="w-full h-full object-cover" alt="" />
                             <div className="absolute top-2 right-2">
                                <button onClick={() => setSelectedBadge(null)} className="bg-black/50 text-white w-8 h-8 rounded-full">
                                    <i className="fa-solid fa-times"></i>
                                </button>
                             </div>
                        </div>
                        <div className="p-6">
                             <h3 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                                {selectedBadge.name}
                                {selectedBadge.isConquered && <i className="fa-solid fa-medal text-yellow-500"></i>}
                             </h3>
                             <p className="text-gray-500 mb-4">{selectedBadge.location} · {selectedBadge.height}m</p>
                             
                             {selectedBadge.isConquered ? (
                                 <div className="bg-green-50 rounded-xl p-4 border border-green-100">
                                     <p className="text-green-800 text-sm font-semibold mb-2">🎉 정복 완료 ({selectedBadge.conqueredDate})</p>
                                     <div className="text-sm text-gray-700 italic">
                                         {isGeneratingPoem ? (
                                             <div className="flex items-center gap-2 text-gray-400">
                                                 <i className="fa-solid fa-pen-nib fa-spin"></i> AI가 기념 시를 짓고 있습니다...
                                             </div>
                                         ) : (
                                             poem ? `"${poem}"` : <button onClick={() => handleBadgeClick(selectedBadge)} className="text-green-600 underline">AI 기념 시 생성하기</button>
                                         )}
                                     </div>
                                 </div>
                             ) : (
                                 <div className="bg-gray-100 rounded-xl p-4 text-center text-gray-500 text-sm">
                                     아직 정복하지 못한 산입니다.<br/>다음 산행 목표로 설정해보세요!
                                 </div>
                             )}
                        </div>
                    </div>
                </div>
            )}
          </div>
        );

      case Tab.GALLERY:
        return (
            <div className="p-4 pb-24">
                <h2 className="text-xl font-bold mb-4 px-1">활동 갤러리</h2>
                <div className="grid grid-cols-2 gap-3">
                    {MOCK_PHOTOS.map(photo => (
                        <div key={photo.id} className="relative aspect-[4/3] rounded-lg overflow-hidden group">
                            <img src={photo.url} alt="Gallery" className="w-full h-full object-cover" />
                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4 text-white">
                                <span className="flex items-center gap-1"><i className="fa-solid fa-heart"></i> {photo.likes}</span>
                            </div>
                        </div>
                    ))}
                    <div className="aspect-[4/3] rounded-lg bg-gray-100 flex flex-col items-center justify-center text-gray-400 border-2 border-dashed border-gray-300 cursor-pointer hover:bg-gray-200 transition-colors">
                        <i className="fa-solid fa-camera text-2xl mb-2"></i>
                        <span className="text-xs">사진 업로드</span>
                    </div>
                </div>
            </div>
        );

      case Tab.AI:
        return (
            <div className="h-full pb-20">
                <div className="bg-white border-b border-gray-100 p-4">
                    <h2 className="text-lg font-bold flex items-center gap-2">
                        <span className="bg-green-100 text-green-700 w-8 h-8 rounded-full flex items-center justify-center text-sm">
                            <i className="fa-solid fa-robot"></i>
                        </span>
                        AI 등산 가이드
                    </h2>
                </div>
                <AIGuide />
            </div>
        );
    }
  };

  return (
    <div className="bg-gray-50 min-h-screen w-full max-w-md mx-auto relative shadow-2xl overflow-hidden flex flex-col">
      {/* Top Status Bar Mock */}
      <div className="h-2 w-full bg-green-700"></div>
      
      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto no-scrollbar bg-white">
        {renderContent()}
      </main>

      {/* Track Overlay */}
      {showTracker && (
          <Tracker onClose={() => setShowTracker(false)} />
      )}

      {/* Admin Event Form Overlay */}
      {showEventForm && (
          <EventForm onClose={() => setShowEventForm(false)} onSubmit={handleAddEvent} />
      )}

      {/* Bottom Navigation */}
      <nav className="absolute bottom-0 w-full bg-white border-t border-gray-200 flex justify-around items-center h-16 pb-safe z-40">
        <button 
            onClick={() => setActiveTab(Tab.HOME)}
            className={`flex flex-col items-center gap-1 w-1/5 ${activeTab === Tab.HOME ? 'text-green-600' : 'text-gray-400'}`}
        >
            <i className="fa-solid fa-house text-xl"></i>
            <span className="text-[10px] font-medium">홈</span>
        </button>
        <button 
            onClick={() => setActiveTab(Tab.SCHEDULE)}
            className={`flex flex-col items-center gap-1 w-1/5 ${activeTab === Tab.SCHEDULE ? 'text-green-600' : 'text-gray-400'}`}
        >
            <i className="fa-regular fa-calendar-check text-xl"></i>
            <span className="text-[10px] font-medium">일정</span>
        </button>
        <button 
            onClick={() => setActiveTab(Tab.MAP)}
            className={`flex flex-col items-center gap-1 w-1/5 ${activeTab === Tab.MAP ? 'text-green-600' : 'text-gray-400'}`}
        >
            <i className="fa-solid fa-map-location-dot text-xl"></i>
            <span className="text-[10px] font-medium">지도</span>
        </button>
        <button 
            onClick={() => setActiveTab(Tab.GALLERY)}
            className={`flex flex-col items-center gap-1 w-1/5 ${activeTab === Tab.GALLERY ? 'text-green-600' : 'text-gray-400'}`}
        >
            <i className="fa-regular fa-images text-xl"></i>
            <span className="text-[10px] font-medium">갤러리</span>
        </button>
        <button 
            onClick={() => setActiveTab(Tab.AI)}
            className={`flex flex-col items-center gap-1 w-1/5 ${activeTab === Tab.AI ? 'text-green-600' : 'text-gray-400'}`}
        >
            <i className="fa-solid fa-wand-magic-sparkles text-xl"></i>
            <span className="text-[10px] font-medium">AI가이드</span>
        </button>
      </nav>
    </div>
  );
};

export default App;