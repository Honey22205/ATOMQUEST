/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  ShieldAlert, 
  Wrench, 
  Truck, 
  Settings, 
  Bell, 
  Zap, 
  Thermometer, 
  Activity, 
  AlertTriangle,
  User,
  ChevronRight,
  LogOut,
  RefreshCw
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  LineChart,
  Line
} from 'recharts';

// --- Mock Data ---
const REAL_TIME_DATA = [
  { time: '12:00', temp: 285, radiation: 12, flux: 98 },
  { time: '12:05', temp: 288, radiation: 13, flux: 99 },
  { time: '12:10', temp: 282, radiation: 11, flux: 97 },
  { time: '12:15', temp: 295, radiation: 15, flux: 102 },
  { time: '12:20', temp: 310, radiation: 18, flux: 105 },
  { time: '12:25', temp: 305, radiation: 16, flux: 103 },
  { time: '12:30', temp: 298, radiation: 14, flux: 100 },
];

const COMPONENTS_HEALTH = [
  { name: 'Control Rods', status: 'Optimal', health: 98, lastChecked: '2h ago' },
  { name: 'Coolant Pump A', status: 'Warning', health: 74, lastChecked: '45m ago' },
  { name: 'Heat Exchanger', status: 'Optimal', health: 92, lastChecked: '5h ago' },
  { name: 'Core Containment', status: 'Critical', health: 85, lastChecked: '10m ago' },
];

const ALERTS = [
  { id: 1, type: 'critical', message: 'Core temperature exceeding safety threshold (310°C)', time: '2m ago' },
  { id: 2, type: 'warning', message: 'Coolant Pump A pressure low', time: '15m ago' },
  { id: 3, type: 'info', message: 'Routine diagnostic scheduled at 14:00', time: '1h ago' },
];

// --- Sub-components ---

const StatCard = ({ title, value, unit, icon: Icon, colorClass, trend }: any) => (
  <div className="glass-panel p-5 relative overflow-hidden group">
    <div className={`absolute top-0 right-0 w-24 h-24 -mr-8 -mt-8 opacity-10 rounded-full ${colorClass}`}></div>
    <div className="flex justify-between items-start mb-2">
      <div className="p-2 rounded-lg bg-wine-800/50">
        <Icon size={20} className={trend === 'up' ? 'text-red-400' : 'text-accent-rose'} />
      </div>
      <div className={`text-xs font-medium px-2 py-0.5 rounded-full ${trend === 'up' ? 'bg-red-900/40 text-red-300' : 'bg-green-900/40 text-green-300'}`}>
        {trend === 'up' ? '+2.4%' : '-0.8%'}
      </div>
    </div>
    <h3 className="text-accent-rose/60 text-sm font-medium mb-1">{title}</h3>
    <div className="flex items-baseline gap-1">
      <span className="text-2xl font-bold font-display">{value}</span>
      <span className="text-sm text-accent-rose/40">{unit}</span>
    </div>
  </div>
);

const SidebarItem = ({ icon: Icon, label, active, onClick }: any) => (
  <button 
    onClick={onClick}
    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 group ${
      active 
        ? 'bg-wine-800 text-accent-gold border-l-2 border-accent-gold' 
        : 'text-accent-rose/60 hover:bg-wine-900/60 hover:text-accent-rose'
    }`}
  >
    <Icon size={20} className={active ? 'text-accent-gold' : 'group-hover:scale-110 transition-transform'} />
    <span className="font-medium text-sm">{label}</span>
  </button>
);

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [data, setData] = useState(REAL_TIME_DATA);
  const [isDiagnosticRunning, setIsDiagnosticRunning] = useState(false);
  const [logs, setLogs] = useState([
    { time: new Date().toLocaleTimeString(), msg: 'System initialized. All sensors online.', type: 'sys' },
    { time: new Date().toLocaleTimeString(), msg: 'AI Core linked. Predictive models active.', type: 'ai' }
  ]);
  const [rodPosition, setRodPosition] = useState(85);
  const [coolantFlow, setCoolantFlow] = useState(92);
  const [activeScenario, setActiveScenario] = useState<string | null>(null);
  const [wasteBatches, setWasteBatches] = useState([
    { id: 'BW-2045', type: 'High Level (HLW)', rad: '14.5 Sv/h', status: 'Secured/Deep' },
    { id: 'BW-2046', type: 'Intermediate (ILW)', rad: '2.1 Sv/h', status: 'Cooling Pool' },
    { id: 'BW-2047', type: 'Low Level (LLW)', rad: '0.04 Sv/h', status: 'Awaiting Pickup' },
  ]);
  const [newBatch, setNewBatch] = useState({ type: 'Low Level (LLW)', rad: '' });

  // Scenario Trigger
  const triggerScenario = (name: string) => {
    setActiveScenario(name);
    addLog(`DANGER: Initiating ${name} simulation...`, 'alert');
    
    if (name === 'Coolant Leak') {
      setTimeout(() => {
        setCoolantFlow(20);
        addLog('CRITICAL: Primary loop pressure dropping! Coolant flow restricted.', 'alert');
      }, 1000);
    } else if (name === 'Grid Demand Spike') {
      setTimeout(() => {
        setRodPosition(10);
        addLog('URGENT: Sudden load increase on national grid. Increasing power output.', 'sys');
      }, 1000);
    }
    
    // Clear scenario after 15s
    setTimeout(() => {
      setActiveScenario(null);
      addLog(`${name} scenario normalization complete.`, 'sys');
    }, 15000);
  };

  // Add Waste Batch
  const handleAddWaste = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBatch.rad) return;
    const batch = {
      id: `BW-${Math.floor(Math.random() * 9000 + 1000)}`,
      type: newBatch.type,
      rad: `${newBatch.rad} Sv/h`,
      status: 'Awaiting Logistic Approval'
    };
    setWasteBatches(prev => [batch, ...prev]);
    setNewBatch({ type: 'Low Level (LLW)', rad: '' });
    addLog(`Success: New waste batch ${batch.id} registered and shielded.`, 'sys');
  };

  // Add to log
  const addLog = (msg: string, type: 'sys' | 'ai' | 'alert' = 'sys') => {
    setLogs(prev => [{ time: new Date().toLocaleTimeString(), msg, type }, ...prev.slice(0, 49)]);
  };

  // Diagnostic Simulation
  const runDiagnostic = () => {
    if (isDiagnosticRunning) return;
    setIsDiagnosticRunning(true);
    addLog('Initiating full system diagnostic sequence...', 'sys');
    
    setTimeout(() => addLog('Scanning primary containment structure...', 'sys'), 1000);
    setTimeout(() => addLog('Containment integrity at 99.4%. No thermal leaks detected.', 'ai'), 2500);
    setTimeout(() => addLog('Checking coolant circulation pumps...', 'sys'), 4000);
    setTimeout(() => {
      addLog('Pump A showing minor cavitation. Adjusted flow to compensate.', 'ai');
      setCoolantFlow(prev => prev - 2);
    }, 5500);
    setTimeout(() => {
      addLog('Diagnostic complete. Efficiency optimized by 0.4%.', 'sys');
      setIsDiagnosticRunning(false);
    }, 7000);
  };

  // Simple live data simulation
  useEffect(() => {
    const interval = setInterval(() => {
      setData(prev => {
        const last = prev[prev.length - 1];
        // Temperature responds to rod position and coolant
        const thermalLoad = (100 - rodPosition) * 1.5 - (coolantFlow / 10);
        const newTemp = Math.max(250, Math.min(350, last.temp + (thermalLoad * 0.1) + (Math.random() * 2 - 1)));
        
        const newEntry = {
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
          temp: newTemp,
          radiation: Math.max(0.01, last.radiation + (newTemp > 310 ? 0.05 : -0.02) + (Math.random() * 0.1 - 0.05)),
          flux: 100 - (rodPosition / 2) + (Math.random() * 2 - 1),
        };

        if (newTemp > 315) {
          addLog(`Critical thermal spike: ${newTemp.toFixed(1)}°C detected!`, 'alert');
        }

        return [...prev.slice(1), newEntry];
      });
    }, 3000);
    return () => clearInterval(interval);
  }, [rodPosition, coolantFlow]);

  const [broadcastMsg, setBroadcastMsg] = useState('');
  const [broadcastLog, setBroadcastLog] = useState<{msg: string, time: string}[]>([]);

  const handleBroadcast = (e: React.FormEvent) => {
    e.preventDefault();
    if (!broadcastMsg) return;
    const alert = { msg: broadcastMsg, time: new Date().toLocaleTimeString() };
    setBroadcastLog(prev => [alert, ...prev.slice(0, 4)]);
    setBroadcastMsg('');
    addLog(`Public Broadcast: "${alert.msg}" sent to local nodes.`, 'sys');
  };

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Sidebar */}
      <motion.aside 
        initial={false}
        animate={{ width: isSidebarOpen ? 260 : 80 }}
        className="bg-wine-900 border-r border-wine-800 flex flex-col z-20"
      >
        <div className="p-6 mb-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-wine-600 to-wine-800 flex items-center justify-center shadow-lg border border-wine-700">
            <Zap className="text-accent-gold" size={24} fill="currentColor" />
          </div>
          {isSidebarOpen && (
            <motion.h1 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-lg font-bold font-display tracking-tight text-gradient"
            >
              ATOMQUEST
            </motion.h1>
          )}
        </div>

        <nav className="flex-1 px-4 space-y-2">
          <SidebarItem 
            icon={LayoutDashboard} 
            label={isSidebarOpen ? "Control Dashboard" : ""} 
            active={activeTab === 'dashboard'} 
            onClick={() => setActiveTab('dashboard')}
          />
          <SidebarItem 
            icon={ShieldAlert} 
            label={isSidebarOpen ? "Safety Protocols" : ""} 
            active={activeTab === 'safety'} 
            onClick={() => setActiveTab('safety')}
          />
          <SidebarItem 
            icon={Wrench} 
            label={isSidebarOpen ? "Maintenance Hub" : ""} 
            active={activeTab === 'maintenance'} 
            onClick={() => setActiveTab('maintenance')}
          />
          <SidebarItem 
            icon={Truck} 
            label={isSidebarOpen ? "Waste Logistics" : ""} 
            active={activeTab === 'logistics'} 
            onClick={() => setActiveTab('logistics')}
          />
          <SidebarItem 
            icon={Activity} 
            label={isSidebarOpen ? "Public Awareness" : ""} 
            active={activeTab === 'awareness'} 
            onClick={() => setActiveTab('awareness')}
          />
        </nav>

        <div className="p-4 border-t border-wine-800">
          <div className="px-4 py-2">
            <p className="text-[10px] text-accent-rose/40 font-mono text-center">Made by Honey Priya</p>
          </div>
          <SidebarItem icon={Settings} label={isSidebarOpen ? "System Config" : ""} active={false} />
          <div className="mt-4 px-4 py-3 flex items-center gap-3 glass-panel cursor-pointer hover:bg-wine-800/40 transition-colors">
            <div className="w-8 h-8 rounded-full bg-wine-700 flex items-center justify-center border border-accent-gold/20">
              <User size={16} className="text-accent-rose" />
            </div>
            {isSidebarOpen && (
              <div className="flex-1 overflow-hidden">
                <p className="text-xs font-bold truncate text-accent-rose">Honey Priya</p>
                <p className="text-[10px] text-accent-rose/50 truncate">Chief Operations Officer</p>
              </div>
            )}
            {isSidebarOpen && <LogOut size={14} className="text-accent-rose/30" />}
          </div>
        </div>
      </motion.aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto bg-wine-950 p-8 relative">
        {/* Background decorative elements */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-wine-800/10 blur-[120px] rounded-full -mr-64 -mt-64 pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-wine-900/20 blur-[100px] rounded-full -ml-32 -mb-32 pointer-events-none"></div>

        {/* Top Header */}
        <header className="flex justify-between items-center mb-10">
          <div>
            <h2 className="text-3xl font-display font-bold text-accent-rose mb-1">
              {activeTab === 'dashboard' && 'Reactor Monitoring'}
              {activeTab === 'safety' && 'Safety & Emergency Protocols'}
              {activeTab === 'maintenance' && 'Predictive Maintenance Hub'}
              {activeTab === 'logistics' && 'Waste Management Portal'}
              {activeTab === 'awareness' && 'Public Awareness Dashboard'}
            </h2>
            <div className="flex items-center gap-2 text-sm text-accent-rose/50">
              <Activity size={14} className={data[data.length-1].temp > 315 ? 'text-red-500 animate-pulse' : 'text-green-400'} />
              <span>{data[data.length-1].temp > 315 ? 'CRITICAL THERMAL LOAD' : 'All Systems Nominal'}</span>
              <span className="w-1 h-1 rounded-full bg-accent-rose/30"></span>
              <span>Updated: {new Date().toLocaleTimeString()}</span>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <motion.div 
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="glass-panel p-2 cursor-pointer relative"
            >
              <Bell size={20} className="text-accent-rose/80" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full border-2 border-wine-900"></span>
            </motion.div>
            <motion.button 
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={runDiagnostic}
              disabled={isDiagnosticRunning}
              className={`btn-primary flex items-center gap-2 ${isDiagnosticRunning ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              <RefreshCw size={18} className={isDiagnosticRunning ? 'animate-spin' : ''} />
              <span>{isDiagnosticRunning ? 'Running Scan...' : 'Full Diagnostic'}</span>
            </motion.button>
          </div>
        </header>

        {/* Conditionally Render Tabs */}
        <AnimatePresence mode="wait">
          {activeTab === 'dashboard' && (
            <motion.div 
              key="dashboard"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-8 pb-10"
            >
              {/* Scenario Control Panel - New for Interactivity */}
              <div className="glass-panel p-6 border-accent-gold/20 flex flex-wrap gap-4 items-center">
                 <h4 className="text-xs font-bold uppercase tracking-widest text-accent-gold mr-4">Simulation Control:</h4>
                 {[
                   { name: 'Coolant Leak', icon: AlertTriangle },
                   { name: 'Grid Demand Spike', icon: Zap },
                   { name: 'Sensor Fault', icon: Activity }
                 ].map(s => (
                   <motion.button
                     key={s.name}
                     whileHover={{ scale: 1.05 }}
                     whileTap={{ scale: 0.95 }}
                     onClick={() => triggerScenario(s.name)}
                     disabled={!!activeScenario}
                     className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                       activeScenario === s.name 
                         ? 'bg-red-600 text-white animate-pulse' 
                         : 'bg-wine-800 text-accent-rose hover:bg-wine-700 hover:text-white border border-accent-rose/10'
                     } ${activeScenario && activeScenario !== s.name ? 'opacity-30' : ''}`}
                   >
                     <s.icon size={14} />
                     {s.name}
                   </motion.button>
                 ))}
                 {activeScenario && (
                   <span className="text-[10px] text-red-400 font-mono animate-pulse ml-auto">
                     SCENARIO ACTIVE: {activeScenario.toUpperCase()}
                   </span>
                 )}
              </div>
              {/* Quick Stats */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard 
                  title="Core Temperature" 
                  value={data[data.length - 1].temp.toFixed(1)} 
                  unit="°C" 
                  icon={Thermometer} 
                  colorClass="bg-red-500" 
                  trend={data[data.length-1].temp > data[data.length-2]?.temp ? 'up' : 'down'} 
                />
                <StatCard 
                  title="Radiation Level" 
                  value={data[data.length - 1].radiation.toFixed(3)} 
                  unit="mSv/h" 
                  icon={Activity} 
                  colorClass="bg-accent-gold" 
                  trend={data[data.length-1].radiation > data[data.length-2]?.radiation ? 'up' : 'down'} 
                />
                <StatCard 
                  title="Neutron Flux" 
                  value={data[data.length - 1].flux.toFixed(1)} 
                  unit="%" 
                  icon={Zap} 
                  colorClass="bg-blue-500" 
                  trend={data[data.length-1].flux > data[data.length-2]?.flux ? 'up' : 'down'} 
                />
                <StatCard title="System Load" value={((coolantFlow + rodPosition) / 2).toFixed(0)} unit="%" icon={Activity} colorClass="bg-indigo-500" trend="down" />
              </div>

              {/* Charts Row */}
              <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
                <div className="xl:col-span-2 glass-panel p-6 h-[420px] flex flex-col">
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="font-display font-bold text-lg">Reactor Telemetry (T-Minus 30s)</h3>
                    <div className="flex gap-4">
                      <div className="flex items-center gap-2">
                        <span className="w-3 h-3 rounded-full bg-wine-500 shadow-[0_0_8px_rgba(175,17,45,0.8)]"></span>
                        <span className="text-xs text-accent-rose/60">Thermal</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="w-3 h-3 rounded-full bg-accent-gold shadow-[0_0_8px_rgba(212,175,55,0.8)]"></span>
                        <span className="text-xs text-accent-rose/60">Radiation</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex-1 min-h-0">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={data}>
                        <defs>
                          <linearGradient id="colorTemp" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#af112d" stopOpacity={0.3}/>
                            <stop offset="95%" stopColor="#af112d" stopOpacity={0}/>
                          </linearGradient>
                          <linearGradient id="colorRad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#d4af37" stopOpacity={0.3}/>
                            <stop offset="95%" stopColor="#d4af37" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#4a0e0e" opacity={0.3} />
                        <XAxis dataKey="time" hide />
                        <YAxis stroke="#e5b9b9" fontSize={10} tickLine={false} axisLine={false} domain={['auto', 'auto']} />
                        <Tooltip 
                          contentStyle={{ backgroundColor: '#1a0505', border: '1px solid #4a0e0e', borderRadius: '12px', backdropFilter: 'blur(8px)' }}
                          itemStyle={{ color: '#e5b9b9', fontSize: '12px' }}
                        />
                        <Area type="monotone" dataKey="temp" stroke="#af112d" strokeWidth={3} fillOpacity={1} fill="url(#colorTemp)" animationDuration={1000} />
                        <Area type="monotone" dataKey="radiation" stroke="#d4af37" strokeWidth={2} fillOpacity={1} fill="url(#colorRad)" animationDuration={1000} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Live Console Feed */}
                <div className="glass-panel p-6 flex flex-col h-[420px]">
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="font-display font-bold text-lg flex items-center gap-2">
                       <ShieldAlert size={18} className="text-accent-gold" />
                       Command Console
                    </h3>
                  </div>
                  <div className="flex-1 overflow-y-auto space-y-3 font-mono text-[10px] scrollbar-hide">
                    {logs.map((log, i) => (
                      <motion.div 
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        key={i} 
                        className={`p-2 rounded border-l-2 ${
                          log.type === 'alert' ? 'bg-red-950/40 border-red-500 text-red-300' : 
                          log.type === 'ai' ? 'bg-wine-900/40 border-accent-gold text-accent-gold' : 
                          'bg-wine-800/20 border-accent-rose/20 text-accent-rose/60'
                        }`}
                      >
                        <span className="opacity-40 mr-2">[{log.time}]</span>
                        <span className="font-bold mr-1">{log.type === 'ai' ? '● AI:' : log.type === 'alert' ? '▲ WARN:' : '○ SYS:'}</span>
                        {log.msg}
                      </motion.div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Reactor Controls */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="glass-panel p-8">
                  <h3 className="font-display font-bold text-xl mb-8 flex items-center gap-3">
                    <Wrench size={20} className="text-accent-gold" />
                    Manual Control Interface
                  </h3>
                  <div className="space-y-10">
                    {/* Control Rods */}
                    <div className="space-y-4">
                      <div className="flex justify-between items-center px-1">
                        <span className="text-sm font-bold tracking-wider uppercase text-accent-rose/80">Control Rod Insertion</span>
                        <span className="text-lg font-mono text-accent-gold">{rodPosition}%</span>
                      </div>
                      <div className="relative group">
                        <input 
                          type="range" 
                          min="0" 
                          max="100" 
                          value={rodPosition} 
                          onChange={(e) => {
                            const val = parseInt(e.target.value);
                            setRodPosition(val);
                            if (val < 20) addLog('Extremely low rod insertion. Reactor criticality approaching.', 'alert');
                          }}
                          className="w-full h-2 bg-wine-950 rounded-full appearance-none cursor-pointer accent-accent-gold"
                        />
                        <div className="flex justify-between mt-2 text-[10px] text-accent-rose/30 uppercase font-bold">
                          <span>Max Flux</span>
                          <span>Idle</span>
                        </div>
                      </div>
                    </div>

                    {/* Coolant Pumps */}
                    <div className="space-y-4">
                      <div className="flex justify-between items-center px-1">
                        <span className="text-sm font-bold tracking-wider uppercase text-accent-rose/80">Coolant Flow Velocity</span>
                        <span className="text-lg font-mono text-accent-gold">{coolantFlow} G/s</span>
                      </div>
                      <div className="relative">
                        <input 
                          type="range" 
                          min="0" 
                          max="200" 
                          value={coolantFlow} 
                          onChange={(e) => setCoolantFlow(parseInt(e.target.value))}
                          className="w-full h-2 bg-wine-950 rounded-full appearance-none cursor-pointer accent-wine-500"
                        />
                        <div className="flex justify-between mt-2 text-[10px] text-accent-rose/30 uppercase font-bold">
                          <span>Stagnant</span>
                          <span>Overload</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="glass-panel p-8 relative overflow-hidden flex flex-col justify-center">
                  <div className="absolute top-0 right-0 p-4">
                    <div className="w-2 h-2 rounded-full bg-green-500 animate-ping"></div>
                  </div>
                  <div className="flex items-center gap-6 mb-8">
                    <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-wine-700 to-wine-900 flex items-center justify-center border-2 border-accent-gold shadow-2xl relative group">
                      <Activity size={32} className="text-accent-gold group-hover:scale-110 transition-transform" />
                      <div className="absolute inset-0 bg-accent-gold/10 animate-pulse rounded-2xl"></div>
                    </div>
                    <div>
                      <h4 className="text-2xl font-display font-bold text-accent-rose">Smart Analysis</h4>
                      <p className="text-sm text-accent-rose/40">AI-Integrated Safety Advisor</p>
                    </div>
                  </div>
                  
                  <div className="bg-wine-950/50 rounded-xl p-6 border border-wine-800/50 mb-8 italic text-accent-rose/80 text-sm leading-relaxed">
                    {rodPosition > 80 ? 
                      "\"Current efficiency is low but safety margins are maximum. Consider reducing rod insertion to 65% for optimal power generation.\"" :
                      rodPosition < 30 ?
                      "\"DANGER: High neutron flux detected. Thermal inertia is rising rapidly. Recommendation: Initiate immediate rod insertion to 75%.\"" :
                      "\"System is in stable equilibrium. Coolant flow and neutron generation are perfectly balanced. No intervention recommended.\""
                    }
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <button className="py-3 rounded-lg bg-wine-800 hover:bg-wine-700 transition-colors text-xs font-bold uppercase tracking-widest border border-accent-gold/10">
                      Report PDF
                    </button>
                    <button 
                      onClick={() => {
                        setRodPosition(75);
                        setCoolantFlow(120);
                        addLog('AI Optimization: Self-correction sequence applied.', 'ai');
                      }}
                      className="py-3 rounded-lg bg-accent-gold text-wine-950 hover:brightness-110 transition-all text-xs font-bold uppercase tracking-widest"
                    >
                      AI Auto-Adjust
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'safety' && (
            <motion.div 
              key="safety"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="space-y-8"
            >
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {[
                  { title: 'Level A: Primary Warning', desc: 'Slight deviation from norms. Requires immediate technician verification.', color: 'border-blue-500' },
                  { title: 'Level B: Partial Containment', desc: 'Possible leak detected. Activate local shielding and isolate sectors.', color: 'border-orange-500' },
                  { title: 'Level C: Critical Meltdown', desc: 'IMMEDIATE SCRAM. Evacuate all non-essential personnel and deploy drones.', color: 'border-red-600' }
                ].map((level, i) => (
                  <motion.div 
                    key={i} 
                    whileHover={{ y: -5, backgroundColor: 'rgba(74, 14, 14, 0.4)' }}
                    className={`glass-panel p-6 border-l-4 ${level.color} transition-all cursor-pointer`}
                  >
                    <h4 className="font-bold mb-3">{level.title}</h4>
                    <p className="text-sm text-accent-rose/70 mb-4">{level.desc}</p>
                    <button className="text-xs font-bold text-accent-gold uppercase tracking-tighter flex items-center gap-1 group">
                      View full checklist <ChevronRight size={14} className="group-hover:translate-x-1 transition-transform" />
                    </button>
                  </motion.div>
                ))}
              </div>
              
              <div className="glass-panel p-10 text-center relative overflow-hidden">
                <motion.div 
                  animate={{ 
                    scale: [1, 1.1, 1],
                    opacity: [0.1, 0.2, 0.1]
                  }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="absolute inset-0 bg-red-600 rounded-full blur-[100px] -z-10"
                ></motion.div>
                
                <AlertTriangle size={48} className="mx-auto text-red-500 mb-6" />
                <h3 className="text-2xl font-display font-bold mb-4">Emergency SCRAM Override</h3>
                <p className="text-accent-rose/60 max-w-lg mx-auto mb-8">
                  This action will immediately insert all control rods, effectively shutting down the reactor in less than 2 seconds. Requires senior dual-key authentication.
                </p>
                
                <div className="flex flex-col items-center gap-6">
                  <div className="px-10 py-6 rounded-xl border-4 border-dashed border-red-500/30 bg-red-950/20 group transition-all">
                    <span className="text-red-500 font-black text-4xl opacity-40 select-none group-hover:opacity-100 transition-opacity">EMERGENCY ONLY</span>
                  </div>
                  
                  <motion.button 
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => {
                      setRodPosition(100);
                      setCoolantFlow(200);
                      addLog('EMERGENCY SCRAM ACTIVATED. FULL ROD INSERTION.', 'alert');
                      addLog('Coolant flow maximized for decay heat removal.', 'sys');
                    }}
                    className="px-12 py-4 bg-red-600 text-white rounded-full font-black text-lg tracking-[0.2em] shadow-[0_0_40px_rgba(220,38,38,0.4)] hover:shadow-[0_0_60px_rgba(220,38,38,0.6)] transition-all uppercase"
                  >
                    Initiate SCRAM
                  </motion.button>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'maintenance' && (
            <motion.div 
              key="maintenance"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="grid grid-cols-1 lg:grid-cols-2 gap-8"
            >
              <div className="glass-panel p-8">
                <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                  <Activity size={20} className="text-accent-gold" />
                  Predictive Analysis
                </h3>
                <div className="space-y-6">
                  <div className="p-4 rounded-xl bg-orange-500/10 border border-orange-500/20">
                    <p className="text-sm font-bold text-orange-400 mb-2">Coolant Pump A Failure Risk</p>
                    <p className="text-xs text-accent-rose/70 mb-4">
                      Vibration analysis suggests bearing wear. Estimated time to failure: 142 hours of operation.
                    </p>
                    <div className="flex justify-between items-center">
                      <div className="h-2 w-48 bg-wine-950 rounded-full overflow-hidden">
                        <div className="h-full w-[85%] bg-orange-500"></div>
                      </div>
                      <button className="px-3 py-1 bg-orange-500/20 text-orange-400 text-[10px] font-bold rounded uppercase">
                        Schedule Repair
                      </button>
                    </div>
                  </div>
                  {/* Additional items... */}
                </div>
              </div>
              <div className="glass-panel p-8 flex flex-col justify-center">
                 <h3 className="text-xl font-bold mb-4">AI Service Log</h3>
                 <div className="font-mono text-xs text-accent-rose/40 space-y-2 bg-black/20 p-4 rounded-lg overflow-hidden">
                    <p>[SYS] Initializing diagnostic pass 72.B...</p>
                    <p>[AI] Analyzing sensor temporal correlations...</p>
                    <p className="text-accent-gold">[AI] Anomaly detected in Primary Loop P3</p>
                    <p>[SYS] Adjusting sensor polling rate to 1ms...</p>
                    <p>[AI] Confidence level for current prediction: 92.4%</p>
                    <p className="text-green-400">[SYS] Ready for autonomous adjustment phase.</p>
                 </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'logistics' && (
            <motion.div 
              key="logistics"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-8"
            >
              <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                {/* Waste Registration Form */}
                <div className="lg:col-span-1 glass-panel p-6">
                  <h3 className="text-lg font-bold mb-6">Register Batch</h3>
                  <form onSubmit={handleAddWaste} className="space-y-4">
                    <div>
                      <label className="text-[10px] font-bold text-accent-rose/40 uppercase block mb-1">Batch Type</label>
                      <select 
                        value={newBatch.type} 
                        onChange={(e) => setNewBatch({...newBatch, type: e.target.value})}
                        className="w-full bg-wine-950 border border-wine-800 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-accent-gold"
                      >
                        <option>Low Level (LLW)</option>
                        <option>Intermediate (ILW)</option>
                        <option>High Level (HLW)</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-accent-rose/40 uppercase block mb-1">Radiation (Sv/h)</label>
                      <input 
                        type="number" 
                        step="0.01"
                        placeholder="e.g. 0.45"
                        value={newBatch.rad}
                        onChange={(e) => setNewBatch({...newBatch, rad: e.target.value})}
                        className="w-full bg-wine-950 border border-wine-800 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-accent-gold"
                      />
                    </div>
                    <button type="submit" className="w-full btn-primary mt-4">
                      Submit Batch
                    </button>
                  </form>
                </div>

                {/* Waste Table */}
                <div className="lg:col-span-3 glass-panel overflow-hidden">
                   <table className="w-full text-left">
                     <thead className="bg-wine-900/80 border-b border-wine-800">
                       <tr>
                         <th className="px-6 py-4 text-xs font-bold uppercase tracking-widest text-accent-rose/60">Batch ID</th>
                         <th className="px-6 py-4 text-xs font-bold uppercase tracking-widest text-accent-rose/60">Waste Type</th>
                         <th className="px-6 py-4 text-xs font-bold uppercase tracking-widest text-accent-rose/60">Radiation Level</th>
                         <th className="px-6 py-4 text-xs font-bold uppercase tracking-widest text-accent-rose/60">Storage Status</th>
                         <th className="px-6 py-4 text-xs font-bold uppercase tracking-widest text-accent-rose/60">Actions</th>
                       </tr>
                     </thead>
                     <tbody className="divide-y divide-wine-800/50">
                       {wasteBatches.map((item, i) => (
                         <motion.tr 
                           layout
                           initial={{ opacity: 0 }}
                           animate={{ opacity: 1 }}
                           key={item.id} 
                           className="hover:bg-wine-900/20 transition-colors"
                         >
                           <td className="px-6 py-4 text-sm font-mono text-accent-rose">{item.id}</td>
                           <td className="px-6 py-4 text-sm">{item.type}</td>
                           <td className="px-6 py-4 text-sm text-red-400 font-bold">{item.rad}</td>
                           <td className="px-6 py-4">
                             <span className="px-2 py-0.5 rounded-full bg-wine-800 text-[10px] font-bold text-accent-rose uppercase">
                               {item.status}
                             </span>
                           </td>
                           <td className="px-6 py-4">
                              <button className="text-accent-gold hover:text-accent-rose transition-colors">Details</button>
                           </td>
                         </motion.tr>
                       ))}
                     </tbody>
                   </table>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'awareness' && (
            <motion.div 
              key="awareness"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="space-y-8"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="glass-panel p-8">
                  <h3 className="text-xl font-bold mb-4">Public Safety Broadcaster</h3>
                  <p className="text-sm text-accent-rose/70 mb-6">Send verified safety updates to the local community mobile nodes and emergency sirens.</p>
                  
                  <form onSubmit={handleBroadcast} className="space-y-4">
                    <textarea 
                      value={broadcastMsg}
                      onChange={(e) => setBroadcastMsg(e.target.value)}
                      placeholder="Enter safety message for the public..."
                      className="w-full bg-wine-950 border border-wine-800 rounded-xl p-4 text-sm focus:outline-none focus:border-accent-gold h-24 resize-none"
                    />
                    <button type="submit" className="w-full btn-primary py-3 font-bold tracking-widest uppercase text-xs">
                      Send verified broadcast
                    </button>
                  </form>

                  <div className="mt-8 space-y-4">
                    <h4 className="text-[10px] font-bold text-accent-gold uppercase tracking-widest">Recent Broadcasts</h4>
                    {broadcastLog.length === 0 ? (
                      <p className="text-xs text-accent-rose/30 italic">No broadcasts sent in this shift.</p>
                    ) : (
                      broadcastLog.map((log, i) => (
                        <div key={i} className="p-3 rounded-lg bg-wine-800/10 border border-wine-800/30 text-xs flex justify-between gap-4">
                          <span className="text-accent-rose/80">{log.msg}</span>
                          <span className="text-[10px] text-accent-rose/30 whitespace-nowrap">{log.time}</span>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <div className="space-y-8">
                  <div className="glass-panel p-8">
                    <h3 className="text-xl font-bold mb-4">Educational Resources</h3>
                    <div className="grid gap-3">
                      {['Nuclear Safety 101', 'Understanding Radiation', 'The Future of Energy'].map((topic, i) => (
                        <div key={i} className="p-4 rounded-lg bg-wine-800/20 border border-wine-800/40 flex justify-between items-center hover:bg-wine-800/40 cursor-pointer">
                          <span className="font-medium text-sm">{topic}</span>
                          <ChevronRight size={16} />
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="glass-panel p-8 flex items-center gap-6">
                     <div className="w-16 h-16 rounded-full bg-accent-gold/20 flex items-center justify-center shrink-0">
                        <User size={32} className="text-accent-gold" />
                     </div>
                     <div className="flex-1">
                       <h3 className="text-lg font-bold">Community Hotline</h3>
                       <p className="text-xs text-accent-rose/60 mb-4 font-mono">Status: ONLINE (Secure Bridge)</p>
                       <button className="w-full px-4 py-2 rounded-lg bg-accent-gold text-wine-950 font-bold text-[10px] tracking-widest hover:brightness-110 transition-all uppercase">
                          Establish Connection
                       </button>
                     </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
