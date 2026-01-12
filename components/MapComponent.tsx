import React from 'react';
import { MountainBadge } from '../types';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';

interface MapComponentProps {
  badges: MountainBadge[];
  onBadgeClick: (badge: MountainBadge) => void;
}

export const MapComponent: React.FC<MapComponentProps> = ({ badges, onBadgeClick }) => {
  const conqueredCount = badges.filter(b => b.isConquered).length;
  const progress = Math.round((conqueredCount / badges.length) * 100);

  const data = [
    { name: 'Conquered', value: conqueredCount },
    { name: 'Remaining', value: badges.length - conqueredCount },
  ];
  const COLORS = ['#16a34a', '#e5e7eb'];

  return (
    <div className="pb-20">
      <div className="bg-white p-6 rounded-2xl shadow-sm mb-6 text-center">
        <h2 className="text-xl font-bold text-gray-800 mb-2">My Trekking Map</h2>
        <p className="text-gray-500 text-sm mb-4">대한민국의 명산을 정복해보세요!</p>
        
        <div className="h-40 relative flex justify-center items-center">
             <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data}
                    cx="50%"
                    cy="50%"
                    innerRadius={40}
                    outerRadius={60}
                    startAngle={90}
                    endAngle={-270}
                    dataKey="value"
                    stroke="none"
                  >
                    {data.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                 <span className="text-2xl font-bold text-green-600">{progress}%</span>
                 <span className="text-xs text-gray-400">정복률</span>
              </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {badges.map((badge) => (
          <div 
            key={badge.id}
            onClick={() => onBadgeClick(badge)}
            className={`relative rounded-xl overflow-hidden aspect-square cursor-pointer transition-transform transform active:scale-95 shadow-md ${badge.isConquered ? 'ring-2 ring-green-500' : 'grayscale opacity-80'}`}
          >
            <img src={badge.imageUrl} alt={badge.name} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent flex flex-col justify-end p-3">
               <div className="flex justify-between items-end">
                   <div>
                       <h3 className="text-white font-bold text-lg">{badge.name}</h3>
                       <p className="text-gray-200 text-xs">{badge.height}m</p>
                   </div>
                   {badge.isConquered ? (
                       <div className="bg-green-500 text-white w-6 h-6 rounded-full flex items-center justify-center text-xs">
                         <i className="fa-solid fa-check"></i>
                       </div>
                   ) : (
                       <div className="text-gray-400 text-xs">
                         <i className="fa-solid fa-lock"></i>
                       </div>
                   )}
               </div>
            </div>
            {badge.isConquered && badge.conqueredDate && (
                <div className="absolute top-2 right-2 bg-green-600/90 text-white text-[10px] px-2 py-0.5 rounded-full backdrop-blur-sm">
                    {badge.conqueredDate}
                </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};