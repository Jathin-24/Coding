import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, Square, AlertTriangle, Clock, TrendingUp, Settings, Activity } from 'lucide-react';

const IndianRailwaySimulation = () => {
  const [isRunning, setIsRunning] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [speed, setSpeed] = useState(1);
  const [selectedTrain, setSelectedTrain] = useState(null);
  const [conflictResolutions, setConflictResolutions] = useState([]);
  const [systemMode, setSystemMode] = useState('AI'); // 'Manual' or 'AI'
  const [kpis, setKpis] = useState({
    avgDelay: 0,
    throughput: 0,
    utilization: 0,
    onTimePerformance: 0
  });

  // Realistic Indian Railway Scenario - Busy Junction Section
  const [stations] = useState([
    { id: 1, name: 'Mumbai Central', x: 100, y: 200, platforms: 6, type: 'Terminal', color: '#dc2626' },
    { id: 2, name: 'Borivali Junction', x: 300, y: 120, platforms: 4, type: 'Junction', color: '#059669' },
    { id: 3, name: 'Virar', x: 500, y: 100, platforms: 3, type: 'Suburban', color: '#2563eb' },
    { id: 4, name: 'Surat Junction', x: 300, y: 280, platforms: 5, type: 'Junction', color: '#7c2d12' },
    { id: 5, name: 'Vadodara Junction', x: 500, y: 320, platforms: 6, type: 'Major', color: '#7c3aed' },
    { id: 6, name: 'Ahmedabad Junction', x: 700, y: 200, platforms: 8, type: 'Terminal', color: '#ea580c' }
  ]);

  const [trains, setTrains] = useState([
    {
      id: '12951',
      name: 'Mumbai Rajdhani',
      type: 'Rajdhani',
      priority: 1,
      color: '#dc2626',
      route: [1, 2, 4, 5, 6],
      currentSegment: 0,
      position: { x: 100, y: 200 },
      status: 'ready',
      speed: 3,
      delay: 0,
      scheduledTime: 5,
      actualDeparture: null,
      passengers: 800,
      maxSpeed: 130
    },
    {
      id: '12009',
      name: 'Shatabdi Express',
      type: 'Shatabdi',
      priority: 2,
      color: '#2563eb',
      route: [6, 5, 4, 2, 1],
      currentSegment: 0,
      position: { x: 700, y: 200 },
      status: 'ready',
      speed: 3,
      delay: 0,
      scheduledTime: 0,
      actualDeparture: null,
      passengers: 600,
      maxSpeed: 130
    },
    {
      id: '90011',
      name: 'Borivali Local',
      type: 'Suburban',
      priority: 4,
      color: '#059669',
      route: [1, 2, 3],
      currentSegment: 0,
      position: { x: 100, y: 180 },
      status: 'ready',
      speed: 2,
      delay: 0,
      scheduledTime: 2,
      actualDeparture: null,
      passengers: 1200,
      maxSpeed: 100
    },
    {
      id: '90012',
      name: 'Virar Local',
      type: 'Suburban',
      priority: 4,
      color: '#059669',
      route: [3, 2, 1],
      currentSegment: 0,
      position: { x: 500, y: 100 },
      status: 'ready',
      speed: 2,
      delay: 0,
      scheduledTime: 3,
      actualDeparture: null,
      passengers: 1100,
      maxSpeed: 100
    },
    {
      id: '19025',
      name: 'Surat Intercity',
      type: 'Intercity',
      priority: 3,
      color: '#7c2d12',
      route: [4, 2, 1],
      currentSegment: 0,
      position: { x: 300, y: 280 },
      status: 'ready',
      speed: 2.5,
      delay: 0,
      scheduledTime: 8,
      actualDeparture: null,
      passengers: 400,
      maxSpeed: 110
    },
    {
      id: '22925',
      name: 'Paschim Express',
      type: 'Superfast',
      priority: 2,
      color: '#ea580c',
      route: [6, 5, 4, 2],
      currentSegment: 0,
      position: { x: 700, y: 220 },
      status: 'ready',
      speed: 2.8,
      delay: 0,
      scheduledTime: 10,
      actualDeparture: null,
      passengers: 700,
      maxSpeed: 120
    }
  ]);

  const [tracks] = useState([
    { from: 1, to: 2, distance: 280, capacity: 2, occupied: 0, gradient: 'flat', signals: 3 },
    { from: 2, to: 3, distance: 250, capacity: 1, occupied: 0, gradient: 'rising', signals: 2 },
    { from: 2, to: 4, distance: 200, capacity: 2, occupied: 0, gradient: 'flat', signals: 2 },
    { from: 4, to: 5, distance: 280, capacity: 2, occupied: 0, gradient: 'flat', signals: 3 },
    { from: 5, to: 6, distance: 300, capacity: 2, occupied: 0, gradient: 'flat', signals: 3 }
  ]);

  const intervalRef = useRef();
  const [aiDecisions, setAiDecisions] = useState([]);

  const getStation = (id) => stations.find(s => s.id === id);
  const getTrack = (from, to) => tracks.find(t => 
    (t.from === from && t.to === to) || (t.from === to && t.to === from)
  );

  // AI-Powered Scheduling Algorithm
  const aiSchedulingAlgorithm = (allTrains, currentTime) => {
    const decisions = [];
    const conflicts = [];
    
    // Identify potential conflicts
    allTrains.forEach(train => {
      if (train.status === 'ready' && currentTime >= train.scheduledTime) {
        const nextStation = train.route[train.currentSegment + 1];
        const currentStation = train.route[train.currentSegment];
        const track = getTrack(currentStation, nextStation);
        
        if (track) {
          const conflictingTrains = allTrains.filter(t => 
            t.id !== train.id && 
            t.status === 'running' &&
            ((t.route[t.currentSegment] === currentStation && t.route[t.currentSegment + 1] === nextStation) ||
             (t.route[t.currentSegment] === nextStation && t.route[t.currentSegment + 1] === currentStation))
          );
          
          if (conflictingTrains.length > 0 || track.occupied >= track.capacity) {
            conflicts.push({
              trainId: train.id,
              type: 'track_capacity',
              severity: train.priority === 1 ? 'high' : 'medium',
              affectedTrains: conflictingTrains.map(t => t.id)
            });
          }
        }
      }
    });

    // AI Decision Logic
    allTrains.forEach(train => {
      if (train.status === 'ready' && currentTime >= train.scheduledTime) {
        const conflict = conflicts.find(c => c.trainId === train.id);
        
        if (!conflict) {
          decisions.push({
            trainId: train.id,
            action: 'proceed',
            reason: 'Clear path available',
            confidence: 0.95
          });
        } else {
          // Priority-based decision making
          if (train.priority <= 2) {
            decisions.push({
              trainId: train.id,
              action: 'proceed',
              reason: 'High priority train - precedence given',
              confidence: 0.88
            });
          } else {
            const estimatedDelay = Math.floor(Math.random() * 5) + 2;
            decisions.push({
              trainId: train.id,
              action: 'hold',
              reason: `Lower priority - estimated wait: ${estimatedDelay} min`,
              confidence: 0.92,
              estimatedDelay
            });
          }
        }
      }
    });

    return { decisions, conflicts };
  };

  // Calculate position between stations
  const interpolatePosition = (station1, station2, progress) => {
    return {
      x: station1.x + (station2.x - station1.x) * progress,
      y: station1.y + (station2.y - station1.y) * progress
    };
  };

  // Update train positions and status
  const updateTrains = () => {
    setTrains(prevTrains => {
      const updatedTrains = prevTrains.map(train => {
        if (train.status === 'completed') return train;

        // AI decisions for train movements
        if (systemMode === 'AI') {
          const { decisions, conflicts } = aiSchedulingAlgorithm(prevTrains, currentTime);
          const decision = decisions.find(d => d.trainId === train.id);
          
          if (decision) {
            setAiDecisions(prev => [
              ...prev.slice(-10), // Keep last 10 decisions
              { ...decision, timestamp: currentTime }
            ]);

            if (decision.action === 'proceed' && train.status === 'ready') {
              return { 
                ...train, 
                status: 'running', 
                actualDeparture: currentTime,
                delay: Math.max(0, currentTime - train.scheduledTime)
              };
            } else if (decision.action === 'hold') {
              return { 
                ...train, 
                status: 'waiting',
                delay: currentTime - train.scheduledTime
              };
            }
          }
        }

        // Update running trains
        if (train.status === 'running') {
          const fromStation = getStation(train.route[train.currentSegment]);
          const toStation = getStation(train.route[train.currentSegment + 1]);
          
          if (fromStation && toStation) {
            const track = getTrack(fromStation.id, toStation.id);
            if (track) {
              const journeyTime = track.distance / (train.speed * 8);
              const elapsed = currentTime - (train.actualDeparture || train.scheduledTime);
              const progress = Math.min(elapsed / journeyTime, 1);
              
              if (progress >= 1) {
                // Arrived at next station
                const nextSegment = train.currentSegment + 1;
                if (nextSegment >= train.route.length - 1) {
                  return { ...train, status: 'completed', position: toStation };
                } else {
                  return { 
                    ...train, 
                    currentSegment: nextSegment,
                    status: 'ready',
                    position: toStation,
                    scheduledTime: currentTime + 2 // 2 minute halt
                  };
                }
              } else {
                return {
                  ...train,
                  position: interpolatePosition(fromStation, toStation, progress)
                };
              }
            }
          }
        }

        return train;
      });

      // Update KPIs
      const completedTrains = updatedTrains.filter(t => t.status === 'completed');
      const totalDelay = updatedTrains.reduce((sum, t) => sum + t.delay, 0);
      const onTimeTrains = updatedTrains.filter(t => t.delay <= 5).length;
      
      setKpis({
        avgDelay: Math.round(totalDelay / Math.max(updatedTrains.length, 1)),
        throughput: completedTrains.length,
        utilization: Math.round((updatedTrains.filter(t => t.status === 'running').length / tracks.length) * 100),
        onTimePerformance: Math.round((onTimeTrains / Math.max(updatedTrains.length, 1)) * 100)
      });

      return updatedTrains;
    });
  };

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        setCurrentTime(prev => prev + speed);
        updateTrains();
      }, 1000);
    } else {
      clearInterval(intervalRef.current);
    }

    return () => clearInterval(intervalRef.current);
  }, [isRunning, speed, currentTime, systemMode]);

  const formatTime = (time) => {
    const hours = Math.floor(time / 60) + 6; // Starting from 6 AM
    const minutes = time % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'running': return '#10b981';
      case 'ready': return '#3b82f6';
      case 'waiting': return '#f59e0b';
      case 'completed': return '#6b7280';
      default: return '#6b7280';
    }
  };

  const getPriorityText = (priority) => {
    switch (priority) {
      case 1: return 'Rajdhani/Highest';
      case 2: return 'Shatabdi/High';
      case 3: return 'Express/Medium';
      case 4: return 'Local/Suburban';
      default: return 'Unknown';
    }
  };

  return (
    <div className="w-full h-screen bg-gray-900 text-white flex">
      {/* Control Panel */}
      <div className="w-96 bg-gray-800 p-4 overflow-y-auto">
        <div className="flex items-center gap-2 mb-4">
          <Activity className="text-orange-500" />
          <h1 className="text-xl font-bold text-orange-400">Indian Railways AI Decision Support</h1>
        </div>
        
        {/* System Mode Toggle */}
        <div className="mb-6 p-3 bg-gray-700 rounded">
          <h3 className="font-semibold mb-2">Control Mode</h3>
          <div className="flex gap-2">
            <button
              onClick={() => setSystemMode('Manual')}
              className={`px-3 py-2 rounded text-sm ${
                systemMode === 'Manual' ? 'bg-red-600' : 'bg-gray-600 hover:bg-gray-500'
              }`}
            >
              Manual Control
            </button>
            <button
              onClick={() => setSystemMode('AI')}
              className={`px-3 py-2 rounded text-sm ${
                systemMode === 'AI' ? 'bg-green-600' : 'bg-gray-600 hover:bg-gray-500'
              }`}
            >
              AI Assisted
            </button>
          </div>
        </div>

        {/* Simulation Controls */}
        <div className="mb-6">
          <h3 className="text-lg font-semibold mb-3">Simulation Controls</h3>
          <div className="flex gap-2 mb-3">
            <button
              onClick={() => setIsRunning(!isRunning)}
              className={`flex items-center gap-2 px-3 py-2 rounded ${
                isRunning ? 'bg-red-600 hover:bg-red-700' : 'bg-green-600 hover:bg-green-700'
              }`}
            >
              {isRunning ? <Pause size={16} /> : <Play size={16} />}
              {isRunning ? 'Pause' : 'Start'}
            </button>
            <button
              onClick={() => {
                setIsRunning(false);
                setCurrentTime(0);
                setAiDecisions([]);
              }}
              className="flex items-center gap-2 px-3 py-2 bg-gray-600 hover:bg-gray-700 rounded"
            >
              <Square size={16} />
              Reset
            </button>
          </div>
          
          <div className="text-sm text-gray-300">
            <Clock size={16} className="inline mr-2" />
            Current Time: {formatTime(currentTime)}
          </div>
        </div>

        {/* KPI Dashboard */}
        <div className="mb-6 p-3 bg-gray-700 rounded">
          <h3 className="font-semibold mb-3 flex items-center gap-2">
            <TrendingUp size={16} />
            Performance KPIs
          </h3>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <div className="text-gray-400">Avg Delay</div>
              <div className="font-bold text-lg">{kpis.avgDelay} min</div>
            </div>
            <div>
              <div className="text-gray-400">Throughput</div>
              <div className="font-bold text-lg">{kpis.throughput}</div>
            </div>
            <div>
              <div className="text-gray-400">Track Utilization</div>
              <div className="font-bold text-lg">{kpis.utilization}%</div>
            </div>
            <div>
              <div className="text-gray-400">On-Time %</div>
              <div className="font-bold text-lg">{kpis.onTimePerformance}%</div>
            </div>
          </div>
        </div>

        {/* AI Decisions */}
        {systemMode === 'AI' && (
          <div className="mb-6">
            <h3 className="text-lg font-semibold mb-3">Recent AI Decisions</h3>
            <div className="space-y-2 max-h-32 overflow-y-auto">
              {aiDecisions.slice(-5).map((decision, index) => (
                <div key={index} className="p-2 bg-gray-700 rounded text-xs">
                  <div className="font-semibold">{decision.trainId}: {decision.action}</div>
                  <div className="text-gray-400">{decision.reason}</div>
                  <div className="text-green-400">Confidence: {(decision.confidence * 100).toFixed(0)}%</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Train Information */}
        <div className="mb-6">
          <h3 className="text-lg font-semibold mb-3">Active Trains</h3>
          {trains.map(train => (
            <div 
              key={train.id} 
              className={`p-3 mb-2 rounded cursor-pointer ${
                selectedTrain?.id === train.id ? 'bg-blue-600' : 'bg-gray-700 hover:bg-gray-600'
              }`}
              onClick={() => setSelectedTrain(train)}
            >
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-2">
                  <div
                    className="w-3 h-3 rounded"
                    style={{ backgroundColor: train.color }}
                  ></div>
                  <span className="font-medium text-sm">{train.id}</span>
                </div>
                <span
                  className="px-2 py-1 text-xs rounded"
                  style={{ backgroundColor: getStatusColor(train.status), color: 'white' }}
                >
                  {train.status}
                </span>
              </div>
              <div className="text-xs text-gray-300">
                <div>{train.name}</div>
                <div>Type: {train.type} | Priority: {getPriorityText(train.priority)}</div>
                <div>Delay: {train.delay} min | Passengers: {train.passengers}</div>
                {train.delay > 10 && <div className="text-red-400">⚠ Significant Delay</div>}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Main Simulation Area */}
      <div className="flex-1 relative overflow-hidden bg-gradient-to-b from-blue-900 to-gray-900">
        <svg className="w-full h-full" viewBox="0 0 800 400">
          {/* Railway Network */}
          {tracks.map((track, index) => {
            const fromStation = getStation(track.from);
            const toStation = getStation(track.to);
            return (
              <g key={index}>
                {/* Double track representation */}
                <line
                  x1={fromStation.x}
                  y1={fromStation.y - 2}
                  x2={toStation.x}
                  y2={toStation.y - 2}
                  stroke="#374151"
                  strokeWidth="6"
                />
                <line
                  x1={fromStation.x}
                  y1={fromStation.y + 2}
                  x2={toStation.x}
                  y2={toStation.y + 2}
                  stroke="#374151"
                  strokeWidth="6"
                />
                {/* Track capacity indicator */}
                <text
                  x={(fromStation.x + toStation.x) / 2}
                  y={(fromStation.y + toStation.y) / 2 - 15}
                  textAnchor="middle"
                  fill="#9CA3AF"
                  fontSize="10"
                >
                  Cap: {track.capacity}
                </text>
              </g>
            );
          })}

          {/* Stations with Indian Railway styling */}
          {stations.map(station => (
            <g key={station.id}>
              <rect
                x={station.x - 25}
                y={station.y - 20}
                width="50"
                height="40"
                fill={station.color}
                rx="8"
                stroke="#ffffff"
                strokeWidth="2"
              />
              <text
                x={station.x}
                y={station.y - 5}
                textAnchor="middle"
                fill="white"
                fontSize="10"
                fontWeight="bold"
              >
                {station.name.split(' ')[0]}
              </text>
              <text
                x={station.x}
                y={station.y + 8}
                textAnchor="middle"
                fill="white"
                fontSize="8"
              >
                PF: {station.platforms}
              </text>
              <text
                x={station.x}
                y={station.y - 35}
                textAnchor="middle"
                fill="white"
                fontSize="11"
                fontWeight="bold"
              >
                {station.name}
              </text>
            </g>
          ))}

          {/* Trains with Indian Railway livery */}
          {trains.map(train => (
            <g key={train.id}>
              <rect
                x={train.position.x - 18}
                y={train.position.y - 35}
                width="36"
                height="18"
                fill={train.color}
                rx="4"
                stroke="#ffffff"
                strokeWidth="1"
              />
              <text
                x={train.position.x}
                y={train.position.y - 22}
                textAnchor="middle"
                fill="white"
                fontSize="8"
                fontWeight="bold"
              >
                {train.id}
              </text>
              {train.status === 'waiting' && (
                <circle
                  cx={train.position.x + 25}
                  cy={train.position.y - 35}
                  r="6"
                  fill="#ef4444"
                  className="animate-pulse"
                >
                  <title>Train Waiting - AI Decision Required</title>
                </circle>
              )}
              {train.delay > 10 && (
                <text
                  x={train.position.x}
                  y={train.position.y - 45}
                  textAnchor="middle"
                  fill="#ef4444"
                  fontSize="8"
                  fontWeight="bold"
                >
                  ⚠ {train.delay}m
                </text>
              )}
            </g>
          ))}
        </svg>

        {/* Scenario Description Overlay */}
        <div className="absolute top-4 left-4 bg-gray-800 bg-opacity-95 p-4 rounded-lg max-w-md">
          <h3 className="font-bold mb-2 text-orange-400">Mumbai-Ahmedabad Corridor Scenario</h3>
          <div className="text-sm text-gray-300 space-y-1">
            <p>• <strong>High-density corridor</strong> with mixed traffic</p>
            <p>• <strong>Rajdhani (12951)</strong> has highest priority</p>
            <p>• <strong>Suburban locals</strong> compete for Borivali junction slots</p>
            <p>• <strong>AI system</strong> optimizes crossings and precedence</p>
            <p>• Real-time conflict resolution with priority-based decisions</p>
          </div>
        </div>

        {/* System Status */}
        <div className="absolute top-4 right-4 bg-gray-800 bg-opacity-95 p-4 rounded-lg">
          <h3 className="font-bold mb-2 flex items-center gap-2">
            <AlertTriangle size={16} className="text-yellow-500" />
            System Status
          </h3>
          <div className="text-sm space-y-1">
            <div className="flex justify-between">
              <span>Mode:</span>
              <span className={systemMode === 'AI' ? 'text-green-400' : 'text-red-400'}>
                {systemMode}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Active Trains:</span>
              <span>{trains.filter(t => t.status !== 'completed').length}</span>
            </div>
            <div className="flex justify-between">
              <span>Conflicts:</span>
              <span className="text-yellow-400">{trains.filter(t => t.status === 'waiting').length}</span>
            </div>
            <div className="flex justify-between">
              <span>Avg Delay:</span>
              <span className={kpis.avgDelay > 5 ? 'text-red-400' : 'text-green-400'}>
                {kpis.avgDelay}m
              </span>
            </div>
          </div>
        </div>

        {/* Legend */}
        <div className="absolute bottom-4 left-4 bg-gray-800 bg-opacity-95 p-4 rounded-lg">
          <h3 className="font-bold mb-2">Legend</h3>
          <div className="text-sm space-y-1">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-blue-500 rounded"></div>
              <span>Ready to Depart</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-green-500 rounded"></div>
              <span>Running</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-yellow-500 rounded"></div>
              <span>Waiting (AI Hold)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-gray-500 rounded"></div>
              <span>Completed</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-red-500 rounded-full animate-pulse"></div>
              <span>Conflict Alert</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default IndianRailwaySimulation;