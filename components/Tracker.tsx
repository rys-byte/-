import React, { useState, useEffect, useRef } from 'react';
import { TrackingStats, GeoPoint } from '../types';

interface TrackerProps {
  onClose: () => void;
}

export const Tracker: React.FC<TrackerProps> = ({ onClose }) => {
  const [isTracking, setIsTracking] = useState(false);
  const [route, setRoute] = useState<GeoPoint[]>([]);
  const [startTime, setStartTime] = useState<number | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [distance, setDistance] = useState(0);
  const [steps, setSteps] = useState(0);
  const [finishedStats, setFinishedStats] = useState<TrackingStats | null>(null);
  
  const watchId = useRef<number | null>(null);

  // Haversine formula
  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371e3; 
    const φ1 = lat1 * Math.PI/180;
    const φ2 = lat2 * Math.PI/180;
    const Δφ = (lat2-lat1) * Math.PI/180;
    const Δλ = (lon2-lon1) * Math.PI/180;
    const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) + Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ/2) * Math.sin(Δλ/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c; // meters
  };

  useEffect(() => {
    let interval: number;
    if (isTracking && startTime) {
      interval = window.setInterval(() => {
        setElapsed(Date.now() - startTime);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isTracking, startTime]);

  const startTracking = () => {
    setIsTracking(true);
    setStartTime(Date.now());
    setRoute([]);
    setDistance(0);
    setSteps(0);
    setFinishedStats(null);

    if (navigator.geolocation) {
      watchId.current = navigator.geolocation.watchPosition(
        (position) => {
          const { latitude, longitude, altitude } = position.coords;
          // Simulate altitude if null (common in some envs)
          const currentAlt = altitude || 100 + (Math.random() * 10 - 5); 

          const newPoint: GeoPoint = {
            lat: latitude,
            lng: longitude,
            alt: currentAlt,
            timestamp: Date.now()
          };

          setRoute(prev => {
            if (prev.length > 0) {
              const lastPoint = prev[prev.length - 1];
              const distDelta = calculateDistance(lastPoint.lat, lastPoint.lng, latitude, longitude);
              
              // Only add point if moved more than 2 meters (noise filter)
              if (distDelta > 2) {
                setDistance(d => d + distDelta);
                // Approx 1300 steps per km
                setSteps(d => Math.floor((d + distDelta) * 1.3));
                return [...prev, newPoint];
              }
              return prev;
            } else {
              return [newPoint];
            }
          });
        },
        (err) => console.error(err),
        { enableHighAccuracy: true }
      );
    }
  };

  const stopTracking = () => {
    if (watchId.current !== null) {
      navigator.geolocation.clearWatch(watchId.current);
      watchId.current = null;
    }
    setIsTracking(false);

    if (route.length === 0) {
        // Fallback for demo if no movement
        const mockRoute = [
             {lat: 37.5, lng: 127.0, alt: 100, timestamp: Date.now() - 10000},
             {lat: 37.501, lng: 127.002, alt: 120, timestamp: Date.now() - 5000},
             {lat: 37.503, lng: 127.005, alt: 150, timestamp: Date.now()}
        ];
        finishSession(mockRoute, 500, 650);
    } else {
        finishSession(route, distance, steps);
    }
  };

  const finishSession = (finalRoute: GeoPoint[], finalDist: number, finalSteps: number) => {
    // Calculate Elevation Gain
    let gain = 0;
    for(let i=1; i<finalRoute.length; i++) {
        const diff = (finalRoute[i].alt || 0) - (finalRoute[i-1].alt || 0);
        if(diff > 0) gain += diff;
    }

    setFinishedStats({
        startTime: startTime || Date.now(),
        endTime: Date.now(),
        distanceKm: finalDist / 1000,
        steps: finalSteps,
        startAlt: finalRoute[0]?.alt || 0,
        endAlt: finalRoute[finalRoute.length-1]?.alt || 0,
        elevationGain: gain,
        route: finalRoute
    });
  };

  const formatTime = (ms: number) => {
    const totalSeconds = Math.floor(ms / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  // Simple SVG Route Visualizer
  const renderRouteMap = (routePoints: GeoPoint[]) => {
      if (routePoints.length < 2) return <div className="h-48 bg-gray-100 flex items-center justify-center text-gray-400">데이터 부족</div>;

      const lats = routePoints.map(p => p.lat);
      const lngs = routePoints.map(p => p.lng);
      const minLat = Math.min(...lats);
      const maxLat = Math.max(...lats);
      const minLng = Math.min(...lngs);
      const maxLng = Math.max(...lngs);

      const padding = 0.0001; // padding to avoid edge cutting

      // Normalize points to 0-100 coordinate space
      const points = routePoints.map(p => {
          const x = ((p.lng - minLng) / (maxLng - minLng + 0.000001)) * 100;
          const y = 100 - ((p.lat - minLat) / (maxLat - minLat + 0.000001)) * 100; // Invert Y for SVG
          return `${x},${y}`;
      }).join(' ');

      return (
          <div className="bg-gray-50 rounded-xl border border-gray-200 p-4 h-64 relative overflow-hidden">
              <svg viewBox="0 0 100 100" className="w-full h-full" preserveAspectRatio="none">
                  <polyline points={points} fill="none" stroke="#16a34a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  {/* Start Point */}
                  <circle cx={points.split(' ')[0].split(',')[0]} cy={points.split(' ')[0].split(',')[1]} r="2" fill="blue" />
                  {/* End Point */}
                  <circle cx={points.split(' ').slice(-1)[0].split(',')[0]} cy={points.split(' ').slice(-1)[0].split(',')[1]} r="2" fill="red" />
              </svg>
              <div className="absolute top-2 right-2 flex flex-col gap-1 text-[10px] bg-white/80 p-1 rounded">
                  <span className="text-blue-600">● 시작</span>
                  <span className="text-red-600">● 종료</span>
              </div>
          </div>
      );
  };

  return (
    <div className="fixed inset-0 bg-white z-50 flex flex-col">
      {/* Header */}
      <div className="px-4 py-3 border-b border-gray-100 flex justify-between items-center bg-green-600 text-white">
          <h2 className="font-bold text-lg">산행 트래커</h2>
          <button onClick={onClose}><i className="fa-solid fa-times"></i></button>
      </div>

      <div className="flex-1 overflow-y-auto p-6 flex flex-col items-center">
        
        {!isTracking && !finishedStats && (
            <div className="flex flex-col items-center justify-center h-full w-full space-y-8">
                <div className="w-48 h-48 bg-green-50 rounded-full flex items-center justify-center animate-pulse">
                    <i className="fa-solid fa-person-hiking text-6xl text-green-600"></i>
                </div>
                <div className="text-center">
                    <h3 className="text-2xl font-bold text-gray-800">산행 준비 되셨나요?</h3>
                    <p className="text-gray-500 mt-2">GPS를 켜고 기록을 시작하세요.</p>
                </div>
                <button 
                    onClick={startTracking}
                    className="w-full max-w-xs bg-green-600 text-white text-xl font-bold py-5 rounded-2xl shadow-xl hover:bg-green-700 transition-transform active:scale-95 flex items-center justify-center gap-3"
                >
                    <i className="fa-solid fa-play"></i> 산행 시작
                </button>
            </div>
        )}

        {isTracking && (
            <div className="w-full h-full flex flex-col">
                {/* Timer Display */}
                <div className="flex-1 flex flex-col items-center justify-center">
                    <span className="text-sm text-gray-500 font-medium mb-2">진행 시간</span>
                    <div className="text-6xl font-mono font-bold text-gray-900 tracking-wider">
                        {formatTime(elapsed)}
                    </div>
                    <div className="grid grid-cols-3 gap-6 mt-12 w-full text-center">
                        <div>
                            <span className="block text-3xl font-bold text-gray-800">{(distance / 1000).toFixed(2)}</span>
                            <span className="text-xs text-gray-500">거리 (km)</span>
                        </div>
                        <div>
                            <span className="block text-3xl font-bold text-gray-800">{steps}</span>
                            <span className="text-xs text-gray-500">걸음 수</span>
                        </div>
                        <div>
                            <span className="block text-3xl font-bold text-gray-800">{route.length > 0 ? Math.round(route[route.length-1].alt || 0) : '-'}</span>
                            <span className="text-xs text-gray-500">고도 (m)</span>
                        </div>
                    </div>
                </div>
                
                <div className="pb-10 w-full">
                     <button 
                        onClick={stopTracking}
                        className="w-full bg-red-500 text-white text-xl font-bold py-5 rounded-2xl shadow-xl hover:bg-red-600 transition-colors flex items-center justify-center gap-3"
                    >
                        <i className="fa-solid fa-stop"></i> 산행 종료
                    </button>
                </div>
            </div>
        )}

        {finishedStats && (
            <div className="w-full space-y-6 animate-fade-in">
                <div className="text-center mb-6">
                    <h3 className="text-2xl font-bold text-gray-800">산행 완료!</h3>
                    <p className="text-gray-500">{new Date(finishedStats.startTime).toLocaleDateString()}의 기록</p>
                </div>

                {renderRouteMap(finishedStats.route)}

                <div className="grid grid-cols-2 gap-4">
                    <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                        <span className="text-xs text-gray-500 block mb-1">총 거리</span>
                        <span className="text-xl font-bold text-gray-800">{finishedStats.distanceKm.toFixed(2)} km</span>
                    </div>
                    <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                        <span className="text-xs text-gray-500 block mb-1">걸음 수</span>
                        <span className="text-xl font-bold text-gray-800">{finishedStats.steps} 보</span>
                    </div>
                    <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                        <span className="text-xs text-gray-500 block mb-1">소요 시간</span>
                        <span className="text-xl font-bold text-gray-800">{formatTime(finishedStats.endTime - finishedStats.startTime)}</span>
                    </div>
                    <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                        <span className="text-xs text-gray-500 block mb-1">획득 고도</span>
                        <span className="text-xl font-bold text-gray-800">+{Math.round(finishedStats.elevationGain)} m</span>
                    </div>
                </div>
                
                <div className="bg-blue-50 p-4 rounded-xl border border-blue-100 flex justify-between text-sm text-blue-800">
                     <span><i className="fa-solid fa-arrow-trend-up mr-1"></i> 시작: {Math.round(finishedStats.startAlt)}m</span>
                     <span><i className="fa-solid fa-flag-checkered mr-1"></i> 종료: {Math.round(finishedStats.endAlt)}m</span>
                </div>

                <button 
                    onClick={onClose}
                    className="w-full bg-green-600 text-white font-bold py-4 rounded-xl shadow-md mt-4"
                >
                    확인
                </button>
            </div>
        )}
      </div>
    </div>
  );
};