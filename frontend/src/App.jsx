import React, { useState, useEffect, useCallback } from 'react';
import {
  ShieldAlert,
  Video,
  Cpu,
  Mic,
  Radio,
  Activity,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Square,
  Truck,
  Power,
  RefreshCw,
  AlertTriangle,
  CheckCircle2,
  XCircle
} from 'lucide-react';

export default function App() {
  const [status, setStatus] = useState({
    mode: 'MANUAL',
    last_drive_cmd: 'S',
    distance: 999,
    detections: [],
    person_detected: false,
    arduino_connected: false,
    camera_connected: false,
    voice_status: 'Initializing...',
    last_voice_cmd: null
  });

  const [loadingAction, setLoadingAction] = useState(null);

  // Poll Flask backend status every 500ms
  useEffect(() => {
    const fetchStatus = async () => {
      try {
        const res = await fetch('/api/status');
        if (res.ok) {
          const data = await res.json();
          setStatus(data);
        }
      } catch (err) {
        console.error("Failed to fetch status:", err);
      }
    };

    fetchStatus();
    const interval = setInterval(fetchStatus, 500);
    return () => clearInterval(interval);
  }, []);

  const sendCommand = useCallback(async (endpoint, body = {}) => {
    try {
      setLoadingAction(endpoint);
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      return data;
    } catch (err) {
      console.error(`Error calling ${endpoint}:`, err);
    } finally {
      setLoadingAction(null);
    }
  }, []);

  const handleDrive = (command) => {
    sendCommand('/api/drive', { command });
  };

  const handleModeToggle = () => {
    const newMode = status.mode === 'MANUAL' ? 'AUTO' : 'MANUAL';
    sendCommand('/api/mode', { mode: newMode });
  };

  const handleAction = (action) => {
    sendCommand('/api/action', { action });
  };

  const handleEmergencyStop = () => {
    sendCommand('/api/stop');
  };

  // Keyboard shortcut handlers for manual driving
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (status.mode !== 'MANUAL') return;
      if (e.repeat) return; // Prevent spam on hold
      if (e.key === 'ArrowUp' || e.key === 'w') handleDrive('F');
      if (e.key === 'ArrowDown' || e.key === 's') handleDrive('B');
      if (e.key === 'ArrowLeft' || e.key === 'a') handleDrive('L');
      if (e.key === 'ArrowRight' || e.key === 'd') handleDrive('R');
      if (e.key === ' ' || e.key === 'x') handleEmergencyStop();
    };

    const handleKeyUp = (e) => {
      if (status.mode !== 'MANUAL') return;
      if (['ArrowUp', 'w', 'ArrowDown', 's', 'ArrowLeft', 'a', 'ArrowRight', 'd'].includes(e.key)) {
        handleDrive('S');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [status.mode]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      {/* Top Header */}
      <header className="bg-slate-900 border-b border-slate-800 px-6 py-4 flex flex-wrap items-center justify-between gap-4 shadow-lg">
        <div className="flex items-center space-x-3">
          <div className="bg-cyan-600 p-2 rounded-xl text-white shadow-md shadow-cyan-900/50">
            <Truck className="w-7 h-7" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-wider text-cyan-400">AI PATROL ROBOT DASHBOARD</h1>
            <p className="text-xs text-slate-400">AI Computer Vision & Autonomous Patrol System</p>
          </div>
        </div>

        {/* Status Badges */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Arduino Status */}
          <div className={`flex items-center space-x-2 px-3 py-1.5 rounded-full text-xs font-semibold border ${
            status.arduino_connected
              ? 'bg-emerald-950/60 text-emerald-400 border-emerald-800'
              : 'bg-rose-950/60 text-rose-400 border-rose-800'
          }`}>
            <Cpu className="w-4 h-4" />
            <span>Arduino: {status.arduino_connected ? 'Connected' : 'Disconnected'}</span>
          </div>

          {/* Camera Status */}
          <div className={`flex items-center space-x-2 px-3 py-1.5 rounded-full text-xs font-semibold border ${
            status.camera_connected
              ? 'bg-emerald-950/60 text-emerald-400 border-emerald-800'
              : 'bg-rose-950/60 text-rose-400 border-rose-800'
          }`}>
            <Video className="w-4 h-4" />
            <span>ESP32-CAM: {status.camera_connected ? 'Streaming' : 'Offline'}</span>
          </div>

          {/* Mode Badge */}
          <button
            onClick={handleModeToggle}
            className={`px-4 py-1.5 rounded-full text-xs font-bold tracking-wide transition-all shadow-md ${
              status.mode === 'AUTO'
                ? 'bg-amber-600 hover:bg-amber-500 text-white shadow-amber-900/40 animate-pulse'
                : 'bg-cyan-600 hover:bg-cyan-500 text-white shadow-cyan-900/40'
            }`}
          >
            MODE: {status.mode}
          </button>
        </div>
      </header>

      {/* Main Grid Content */}
      <main className="flex-1 p-6 grid grid-cols-1 lg:grid-cols-3 gap-6 max-w-7xl mx-auto w-full">

        {/* Left / Center: Camera Stream & Detections */}
        <div className="lg:col-span-2 flex flex-col space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl flex flex-col">
            <div className="bg-slate-800/80 px-4 py-3 border-b border-slate-700/60 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Video className="w-5 h-5 text-cyan-400" />
                <span className="font-semibold text-sm">Live YOLOv8 Object Detection Stream</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className={`w-2.5 h-2.5 rounded-full ${status.camera_connected ? 'bg-emerald-500 animate-ping' : 'bg-rose-500'}`}></span>
                <span className="text-xs text-slate-400">{status.camera_connected ? 'ACTIVE' : 'OFFLINE'}</span>
              </div>
            </div>

            {/* Video Feed Container */}
            <div className="relative aspect-video bg-black flex items-center justify-center overflow-hidden">
              <img
                src="/video_feed"
                alt="ESP32-CAM Live Stream"
                className="w-full h-full object-contain"
                onError={(e) => {
                  e.target.style.display = 'none';
                }}
              />
              {!status.camera_connected && (
                <div className="absolute inset-flex flex-col items-center justify-center text-slate-500 p-6 text-center">
                  <AlertTriangle className="w-12 h-12 text-amber-500 mb-2 animate-bounce" />
                  <p className="font-medium text-slate-300">Connecting to ESP32-CAM stream...</p>
                  <p className="text-xs text-slate-500 mt-1">Check IP address in backend configuration.</p>
                </div>
              )}
            </div>

            {/* YOLO Detections Bar */}
            <div className="bg-slate-900/90 p-4 border-t border-slate-800 flex items-center justify-between flex-wrap gap-3">
              <div className="flex items-center space-x-2">
                <Activity className="w-4 h-4 text-cyan-400" />
                <span className="text-xs font-semibold text-slate-300">Active Detections:</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {status.detections && status.detections.length > 0 ? (
                  status.detections.map((obj, idx) => (
                    <span key={idx} className={`px-2.5 py-1 rounded-md text-xs font-bold ${
                      obj === 'person' ? 'bg-rose-900/80 text-rose-200 border border-rose-700' : 'bg-cyan-950 text-cyan-300 border border-cyan-800'
                    }`}>
                      {obj}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-slate-500 italic">No objects detected</span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Right Sidebar: Controls & Telemetry */}
        <div className="flex flex-col space-y-6">

          {/* Telemetry Panel */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl flex flex-col space-y-4">
            <h2 className="text-sm font-bold uppercase tracking-wider text-cyan-400 flex items-center space-x-2">
              <Radio className="w-4 h-4" />
              <span>Sensor Telemetry</span>
            </h2>

            <div className="grid grid-cols-2 gap-3">
              {/* Distance Gauge */}
              <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800 flex flex-col justify-between">
                <span className="text-xs text-slate-400">Ultrasonic Dist</span>
                <div className="flex items-baseline space-x-1 mt-2">
                  <span className={`text-2xl font-black ${status.distance < 25 ? 'text-rose-500' : 'text-emerald-400'}`}>
                    {status.distance}
                  </span>
                  <span className="text-xs text-slate-400">cm</span>
                </div>
              </div>

              {/* Person Alert */}
              <div className={`p-3 rounded-xl border flex flex-col justify-between ${
                status.person_detected ? 'bg-rose-950/40 border-rose-800' : 'bg-slate-950/80 border-slate-800'
              }`}>
                <span className="text-xs text-slate-400">Human Status</span>
                <div className="flex items-center space-x-1.5 mt-2">
                  {status.person_detected ? (
                    <>
                      <XCircle className="w-5 h-5 text-rose-500" />
                      <span className="text-xs font-bold text-rose-400">Person Seen</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                      <span className="text-xs font-bold text-emerald-400">Clear</span>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Voice Command Status */}
            <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800 flex flex-col space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-400 flex items-center space-x-1">
                  <Mic className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Voice Recognition</span>
                </span>
                <span className="text-[10px] bg-cyan-950 text-cyan-300 px-2 py-0.5 rounded font-mono">
                  {status.voice_status}
                </span>
              </div>
              <p className="text-xs text-slate-300 font-mono mt-1 truncate">
                Last: "{status.last_voice_cmd || 'None'}"
              </p>
            </div>
          </div>

          {/* Manual Control Panel */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl flex flex-col space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold uppercase tracking-wider text-cyan-400 flex items-center space-x-2">
                <Truck className="w-4 h-4" />
                <span>Robot Control (D-Pad)</span>
              </h2>
              <span className={`text-[10px] px-2 py-0.5 rounded font-bold ${
                status.mode === 'MANUAL' ? 'bg-emerald-950 text-emerald-400 border border-emerald-800' : 'bg-slate-800 text-slate-500'
              }`}>
                {status.mode === 'MANUAL' ? 'ENABLED' : 'LOCKED (AUTO)'}
              </span>
            </div>

            {/* D-Pad Buttons */}
            <div className="flex flex-col items-center space-y-2 py-2">
              {/* Forward */}
              <button
                disabled={status.mode !== 'MANUAL'}
                onMouseDown={() => handleDrive('F')}
                onMouseUp={() => handleDrive('S')}
                onTouchStart={() => handleDrive('F')}
                onTouchEnd={() => handleDrive('S')}
                className={`p-4 rounded-xl bg-slate-800 hover:bg-cyan-600 active:bg-cyan-700 text-white transition shadow-lg ${
                  status.mode !== 'MANUAL' ? 'opacity-40 cursor-not-allowed' : ''
                } ${status.last_drive_cmd === 'F' ? 'bg-cyan-600 ring-2 ring-cyan-400' : ''}`}
                title="Move Forward (W / Up Arrow)"
              >
                <ArrowUp className="w-6 h-6" />
              </button>

              {/* Left / Stop / Right */}
              <div className="flex items-center space-x-6">
                <button
                  disabled={status.mode !== 'MANUAL'}
                  onMouseDown={() => handleDrive('L')}
                  onMouseUp={() => handleDrive('S')}
                  onTouchStart={() => handleDrive('L')}
                  onTouchEnd={() => handleDrive('S')}
                  className={`p-4 rounded-xl bg-slate-800 hover:bg-cyan-600 active:bg-cyan-700 text-white transition shadow-lg ${
                    status.mode !== 'MANUAL' ? 'opacity-40 cursor-not-allowed' : ''
                  } ${status.last_drive_cmd === 'L' ? 'bg-cyan-600 ring-2 ring-cyan-400' : ''}`}
                  title="Turn Left (A / Left Arrow)"
                >
                  <ArrowLeft className="w-6 h-6" />
                </button>

                <button
                  disabled={status.mode !== 'MANUAL'}
                  onClick={handleEmergencyStop}
                  className="p-4 rounded-xl bg-rose-700 hover:bg-rose-600 active:bg-rose-800 text-white transition shadow-lg shadow-rose-900/50"
                  title="Emergency Stop (Space / X)"
                >
                  <Square className="w-6 h-6 fill-current" />
                </button>

                <button
                  disabled={status.mode !== 'MANUAL'}
                  onMouseDown={() => handleDrive('R')}
                  onMouseUp={() => handleDrive('S')}
                  onTouchStart={() => handleDrive('R')}
                  onTouchEnd={() => handleDrive('S')}
                  className={`p-4 rounded-xl bg-slate-800 hover:bg-cyan-600 active:bg-cyan-700 text-white transition shadow-lg ${
                    status.mode !== 'MANUAL' ? 'opacity-40 cursor-not-allowed' : ''
                  } ${status.last_drive_cmd === 'R' ? 'bg-cyan-600 ring-2 ring-cyan-400' : ''}`}
                  title="Turn Right (D / Right Arrow)"
                >
                  <ArrowRight className="w-6 h-6" />
                </button>
              </div>

              {/* Backward */}
              <button
                disabled={status.mode !== 'MANUAL'}
                onMouseDown={() => handleDrive('B')}
                onMouseUp={() => handleDrive('S')}
                onTouchStart={() => handleDrive('B')}
                onTouchEnd={() => handleDrive('S')}
                className={`p-4 rounded-xl bg-slate-800 hover:bg-cyan-600 active:bg-cyan-700 text-white transition shadow-lg ${
                  status.mode !== 'MANUAL' ? 'opacity-40 cursor-not-allowed' : ''
                } ${status.last_drive_cmd === 'B' ? 'bg-cyan-600 ring-2 ring-cyan-400' : ''}`}
                title="Move Backward (S / Down Arrow)"
              >
                <ArrowDown className="w-6 h-6" />
              </button>
            </div>

            {/* Patrol & Camera Actions */}
            <div className="pt-2 border-t border-slate-800 grid grid-cols-3 gap-2">
              <button
                onClick={() => handleAction('SCAN')}
                className="py-2.5 px-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-400 font-semibold text-xs border border-slate-700 transition flex items-center justify-center space-x-1"
                title="Scan Surroundings (Left/Center/Right)"
              >
                <span>Scan Area</span>
              </button>
              <button
                onClick={() => handleAction('CAM_LEFT')}
                className="py-2.5 px-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-400 font-semibold text-xs border border-slate-700 transition flex items-center justify-center space-x-1"
                title="Camera Angle 45° Left"
              >
                <span>Cam Left</span>
              </button>
              <button
                onClick={() => handleAction('CAM_RIGHT')}
                className="py-2.5 px-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-400 font-semibold text-xs border border-slate-700 transition flex items-center justify-center space-x-1"
                title="Camera Angle 135° Right"
              >
                <span>Cam Right</span>
              </button>
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}
