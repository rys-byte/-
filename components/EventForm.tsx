import React, { useState } from 'react';
import { Difficulty, TrekEvent } from '../types';

interface EventFormProps {
  onClose: () => void;
  onSubmit: (event: TrekEvent) => void;
}

export const EventForm: React.FC<EventFormProps> = ({ onClose, onSubmit }) => {
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [location, setLocation] = useState('');
  const [meetingPoint, setMeetingPoint] = useState('');
  const [description, setDescription] = useState('');
  const [difficulty, setDifficulty] = useState<Difficulty>(Difficulty.Easy);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !date || !time) return;

    const newEvent: TrekEvent = {
      id: `evt_${Date.now()}`,
      title,
      date: `${date}T${time}:00`,
      location,
      meetingPoint: {
        name: meetingPoint,
        lat: 37.5665, // Mock coords for user created events
        lng: 126.9780
      },
      description,
      difficulty,
      attendees: [],
      weatherForecast: "정보 없음"
    };

    onSubmit(newEvent);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-sm overflow-hidden flex flex-col max-h-[90vh]">
        <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-green-600 text-white">
          <h3 className="font-bold text-lg">새 산행 일정 등록</h3>
          <button onClick={onClose}><i className="fa-solid fa-times"></i></button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-4 space-y-4 overflow-y-auto">
          <div>
            <label className="block text-xs font-bold text-gray-500 mb-1">일정 제목</label>
            <input 
              type="text" 
              required
              className="w-full border border-gray-200 rounded-lg p-3 text-sm focus:ring-2 focus:ring-green-500 outline-none"
              placeholder="예: 1월 관악산 정기산행"
              value={title}
              onChange={e => setTitle(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
             <div>
                <label className="block text-xs font-bold text-gray-500 mb-1">날짜</label>
                <input 
                  type="date" 
                  required
                  className="w-full border border-gray-200 rounded-lg p-3 text-sm focus:ring-2 focus:ring-green-500 outline-none"
                  value={date}
                  onChange={e => setDate(e.target.value)}
                />
             </div>
             <div>
                <label className="block text-xs font-bold text-gray-500 mb-1">시간</label>
                <input 
                  type="time" 
                  required
                  className="w-full border border-gray-200 rounded-lg p-3 text-sm focus:ring-2 focus:ring-green-500 outline-none"
                  value={time}
                  onChange={e => setTime(e.target.value)}
                />
             </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-500 mb-1">장소 / 산 이름</label>
            <input 
              type="text" 
              className="w-full border border-gray-200 rounded-lg p-3 text-sm focus:ring-2 focus:ring-green-500 outline-none"
              placeholder="예: 관악산"
              value={location}
              onChange={e => setLocation(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-500 mb-1">만남의 장소</label>
            <input 
              type="text" 
              className="w-full border border-gray-200 rounded-lg p-3 text-sm focus:ring-2 focus:ring-green-500 outline-none"
              placeholder="예: 사당역 4번 출구"
              value={meetingPoint}
              onChange={e => setMeetingPoint(e.target.value)}
            />
          </div>

          <div>
             <label className="block text-xs font-bold text-gray-500 mb-1">난이도</label>
             <div className="flex gap-2">
                {Object.values(Difficulty).map((diff) => (
                    <button
                        key={diff}
                        type="button"
                        onClick={() => setDifficulty(diff)}
                        className={`flex-1 py-2 rounded-lg text-sm font-medium border ${difficulty === diff ? 'bg-green-100 border-green-500 text-green-700' : 'bg-gray-50 border-gray-200 text-gray-600'}`}
                    >
                        {diff}
                    </button>
                ))}
             </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-500 mb-1">상세 내용</label>
            <textarea 
              rows={4}
              className="w-full border border-gray-200 rounded-lg p-3 text-sm focus:ring-2 focus:ring-green-500 outline-none"
              placeholder="준비물, 코스 설명 등"
              value={description}
              onChange={e => setDescription(e.target.value)}
            />
          </div>

          <button 
            type="submit" 
            className="w-full bg-green-600 text-white font-bold py-3 rounded-xl hover:bg-green-700 transition-colors shadow-lg"
          >
            등록하기
          </button>
        </form>
      </div>
    </div>
  );
};