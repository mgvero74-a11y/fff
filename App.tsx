import React, { useState, useEffect } from 'react';
import { Shield, Search, Bell, Key as KeyIcon, Clock, Database, LayoutDashboard, Terminal, Settings, Activity, LogOut, Menu, X, ChevronRight, Lock, FileText, Cpu, Network, Server, Wifi, AlertOctagon, Globe, Eye, EyeOff, MousePointerClick, Fingerprint, AlertTriangle, Trash2 } from 'lucide-react';
import { ApiKey, CreateKeyFormData, KeyType } from './types';
import { KeyList } from './components/KeyList';
import { KeyGenerator } from './components/KeyGenerator';
import { subscribeToKeys, addKeyToFirebase, updateKeyStatusInFirebase, deleteKeyFromFirebase, updateKeyLastUsed, isFirebaseInitialized } from './services/firebaseService';

// Simple SVG Chart Component
const DashboardChart = () => {
    return (
        <div className="w-full h-40 flex items-end gap-1 px-2 pb-2 opacity-90 relative">
            {/* Grid Lines */}
            <div className="absolute inset-0 flex flex-col justify-between pointer-events-none opacity-20">
                <div className="w-full h-px bg-indigo-300"></div>
                <div className="w-full h-px bg-indigo-300"></div>
                <div className="w-full h-px bg-indigo-300"></div>
            </div>
            
            {Array.from({ length: 40 }).map((_, i) => {
                const height = Math.max(15, Math.random() * 100);
                const isHigh = height > 85;
                return (
                    <div 
                        key={i} 
                        className={`flex-1 transition-all duration-1000 ease-in-out rounded-t-sm ${isHigh ? 'bg-indigo-400 shadow-[0_0_10px_#6366f1]' : 'bg-slate-700/50 hover:bg-indigo-600'}`}
                        style={{ 
                            height: `${height}%`,
                            animation: `pulse 3s infinite ${i * 0.05}s` 
                        }}
                    ></div>
                )
            })}
        </div>
    );
};

const DeleteConfirmationModal = ({ isOpen, onClose, onConfirm }: { isOpen: boolean; onClose: () => void; onConfirm: () => void }) => {
    if (!isOpen) return null;
    return (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-sm transition-opacity animate-in fade-in" onClick={onClose}></div>
            <div className="relative bg-slate-900 border border-red-900/50 rounded-2xl w-full max-w-md shadow-[0_0_50px_rgba(220,38,38,0.2)] animate-scale-in overflow-hidden">
                <div className="bg-gradient-to-r from-red-950/50 to-slate-900 p-6 border-b border-red-900/20 flex items-center gap-4">
                    <div className="p-3 bg-red-900/20 rounded-full border border-red-500/20">
                        <AlertTriangle className="w-6 h-6 text-red-500" />
                    </div>
                    <div>
                        <h3 className="text-lg font-bold text-white">Confirm Deletion</h3>
                        <p className="text-xs text-red-400">Permanent destructive action</p>
                    </div>
                </div>
                <div className="p-6 space-y-4">
                    <p className="text-slate-300 text-sm leading-relaxed">
                        Are you sure you want to permanently delete this API Key? This action cannot be undone and any systems using this key will immediately lose access.
                    </p>
                </div>
                <div className="p-4 bg-slate-950/50 border-t border-slate-800 flex justify-end gap-3">
                    <button 
                        onClick={onClose} 
                        className="px-4 py-2 text-sm font-medium text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
                    >
                        Cancel
                    </button>
                    <button 
                        onClick={onConfirm} 
                        className="px-4 py-2 text-sm font-bold text-white bg-red-600 hover:bg-red-500 shadow-[0_0_15px_rgba(220,38,38,0.4)] rounded-lg transition-all flex items-center gap-2"
                    >
                        <Trash2 className="w-4 h-4" />
                        Delete Forever
                    </button>
                </div>
            </div>
        </div>
    );
};

const PrivacyModal = ({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) => {
    if (!isOpen) return null;
    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-sm" onClick={onClose}></div>
            <div className="relative bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-2xl max-h-[80vh] overflow-hidden shadow-2xl animate-scale-in">
                <div className="bg-slate-800/50 p-6 border-b border-slate-700 flex justify-between items-center">
                    <div className="flex items-center gap-3">
                        <Shield className="w-6 h-6 text-emerald-400" />
                        <h2 className="text-xl font-bold text-white">Privacy Protocol & Data Policy</h2>
                    </div>
                    <button onClick={onClose} className="text-slate-400 hover:text-white"><X className="w-5 h-5"/></button>
                </div>
                <div className="p-8 overflow-y-auto max-h-[60vh] space-y-6 text-slate-300 leading-relaxed custom-scrollbar">
                    <section>
                        <h3 className="text-white font-bold mb-2 flex items-center gap-2"><Lock className="w-4 h-4 text-indigo-400"/> 1. Data Encryption & Storage</h3>
                        <p className="text-sm">All generated API credentials and access tokens are stored using Firebase Realtime Database with strict security rules. We utilize industry-standard encryption for data in transit. No personally identifiable information (PII) is linked to generated keys unless explicitly provided in the description field.</p>
                    </section>
                    <section>
                        <h3 className="text-white font-bold mb-2 flex items-center gap-2"><FileText className="w-4 h-4 text-indigo-400"/> 2. Usage Scope</h3>
                        <p className="text-sm">The keys generated by Nexus Vault are intended for administrative authentication and resource access control. The "Temporary" key feature creates ephemeral credentials that are automatically flagged as expired by the client-side logic.</p>
                    </section>
                    <div className="bg-indigo-900/20 border border-indigo-500/20 p-4 rounded-lg">
                        <p className="text-xs text-indigo-300 text-center">By using Nexus Vault, you agree to these terms. Last updated: 2025-05-20</p>
                    </div>
                </div>
                <div className="p-4 bg-slate-900 border-t border-slate-800 flex justify-end">
                    <button onClick={onClose} className="px-6 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg font-medium transition-colors">Acknowledge</button>
                </div>
            </div>
        </div>
    );
};

const App: React.FC = () => {
  const [keys, setKeys] = useState<ApiKey[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<KeyType>(KeyType.PERMANENT);
  const [loading, setLoading] = useState(true);
  const [currentView, setCurrentView] = useState<'dashboard' | 'keys' | 'security' | 'privacy' | 'settings'>('dashboard');
  const [privacyOpen, setPrivacyOpen] = useState(false);
  
  // Delete Modal State
  const [keyToDelete, setKeyToDelete] = useState<string | null>(null);

  // Security State Simulations
  const [panicMode, setPanicMode] = useState(false);
  const [ipBinding, setIpBinding] = useState(true);
  
  useEffect(() => {
    const unsubscribe = subscribeToKeys((fetchedKeys) => {
        setKeys(fetchedKeys);
        setLoading(false);
    });
    setTimeout(() => setLoading(false), 2000);
    return () => unsubscribe();
  }, []);

  useEffect(() => {
      if (currentView === 'privacy') {
          setPrivacyOpen(true);
          setCurrentView(prev => prev === 'privacy' ? 'dashboard' : prev); 
      }
  }, [currentView]);

  const handleCreateKey = async (data: CreateKeyFormData) => {
    const keyString = data.keyString || `KEY_${Date.now()}`;
    const newKeyData = {
        key: keyString,
        name: data.name,
        description: data.description,
        type: data.type,
        createdAt: Date.now(),
        isActive: true,
        ...(data.type === KeyType.TEMPORARY && { 
            expiresAt: Date.now() + (data.durationHours || 24) * 3600 * 1000 
        })
    };
    await addKeyToFirebase(newKeyData);
  };

  const handleToggleKeyStatus = async (id: string, currentStatus: boolean) => {
      await updateKeyStatusInFirebase(id, !currentStatus);
  };

  const handleDeleteClick = (id: string) => {
      setKeyToDelete(id);
  };

  const confirmDelete = async () => {
      if (keyToDelete) {
          await deleteKeyFromFirebase(keyToDelete);
          setKeyToDelete(null);
      }
  };

  const handleSimulateUsage = (id: string) => {
      updateKeyLastUsed(id);
  };

  // Filter logic
  const filteredKeys = keys.filter(k => {
    const matchesTab = k.type === activeTab;
    const matchesSearch = k.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          k.key.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          (k.description && k.description.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesTab && matchesSearch;
  });

  const activePermanent = keys.filter(k => k.type === KeyType.PERMANENT && k.isActive).length;
  const activeTemporary = keys.filter(k => k.type === KeyType.TEMPORARY && k.isActive && (k.expiresAt ? k.expiresAt > Date.now() : true)).length;
  const totalKeys = activePermanent + activeTemporary;
  // Mock security score calculation
  const securityScore = Math.min(100, Math.max(0, 95 - (keys.filter(k => !k.isActive).length * 2) + (ipBinding ? 5 : -10)));

  return (
    <div className="min-h-screen bg-slate-950 font-sans text-slate-100 selection:bg-indigo-500 selection:text-white flex flex-col relative overflow-x-hidden pb-32">
        
        {/* Background ambient glow */}
        <div className="fixed top-0 left-0 w-full h-[600px] bg-gradient-to-b from-slate-900 to-slate-950 pointer-events-none z-0"></div>
        <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-indigo-900/10 blur-[120px] pointer-events-none z-0"></div>

        <PrivacyModal isOpen={privacyOpen} onClose={() => setPrivacyOpen(false)} />
        <DeleteConfirmationModal 
            isOpen={!!keyToDelete} 
            onClose={() => setKeyToDelete(null)} 
            onConfirm={confirmDelete} 
        />

        {/* Top Header */}
        <header className="h-20 flex items-center justify-between px-6 lg:px-12 z-30 border-b border-slate-800/50 bg-slate-950/50 backdrop-blur-xl sticky top-0">
            <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center shadow-[0_0_15px_rgba(79,70,229,0.4)]">
                    <Shield className="w-6 h-6 text-white" />
                </div>
                <div>
                    <h1 className="font-bold text-xl tracking-tight text-white">NEXUS<span className="text-indigo-400">VAULT</span></h1>
                    <div className="flex items-center gap-2">
                         <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_5px_#10b981]"></div>
                         <span className="text-[10px] uppercase tracking-widest text-slate-400 font-semibold">
                            {currentView === 'keys' ? 'Key Management' : currentView === 'security' ? 'Security Protocols' : 'System Overview'}
                         </span>
                    </div>
                </div>
            </div>
            
            <div className="flex items-center gap-4">
                <div className="hidden md:flex items-center bg-slate-900/50 border border-slate-800 rounded-full px-4 py-2">
                     <div className={`w-2 h-2 rounded-full mr-2 ${isFirebaseInitialized() ? 'bg-emerald-500' : 'bg-red-500'}`}></div>
                     <span className="text-xs font-mono text-slate-400">{isFirebaseInitialized() ? 'CONNECTED' : 'OFFLINE'}</span>
                </div>
                <div className="w-10 h-10 bg-slate-800 rounded-full flex items-center justify-center border border-slate-700 hover:border-indigo-500 transition-colors cursor-pointer">
                    <div className="font-bold text-indigo-400 text-xs">ADM</div>
                </div>
            </div>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 w-full max-w-7xl mx-auto p-4 lg:p-8 z-10 relative">

            {/* VIEW: DASHBOARD */}
            {currentView === 'dashboard' && (
                <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                    {/* Stats Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                         {/* Metric Cards - Clean & Professional */}
                         <div className="bg-slate-900/50 backdrop-blur-sm border border-slate-800 p-5 rounded-xl hover:bg-slate-800/50 transition-colors">
                            <div className="flex justify-between items-start mb-4">
                                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Keys</span>
                                <KeyIcon className="w-5 h-5 text-indigo-500" />
                            </div>
                            <div className="text-3xl font-bold text-white tracking-tight">{totalKeys}</div>
                            <div className="w-full h-1 bg-slate-800 mt-3 rounded-full overflow-hidden">
                                <div className="h-full bg-indigo-500" style={{width: '60%'}}></div>
                            </div>
                         </div>

                         <div className="bg-slate-900/50 backdrop-blur-sm border border-slate-800 p-5 rounded-xl hover:bg-slate-800/50 transition-colors">
                            <div className="flex justify-between items-start mb-4">
                                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Security Score</span>
                                <Shield className={`w-5 h-5 ${securityScore > 80 ? 'text-emerald-500' : 'text-amber-500'}`} />
                            </div>
                            <div className="text-3xl font-bold text-white tracking-tight">{securityScore}%</div>
                            <div className="w-full h-1 bg-slate-800 mt-3 rounded-full overflow-hidden">
                                <div className={`h-full ${securityScore > 80 ? 'bg-emerald-500' : 'bg-amber-500'}`} style={{width: `${securityScore}%`}}></div>
                            </div>
                         </div>

                         <div className="bg-slate-900/50 backdrop-blur-sm border border-slate-800 p-5 rounded-xl hover:bg-slate-800/50 transition-colors">
                            <div className="flex justify-between items-start mb-4">
                                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Active Temp</span>
                                <Clock className="w-5 h-5 text-amber-500" />
                            </div>
                            <div className="text-3xl font-bold text-white tracking-tight">{activeTemporary}</div>
                             <div className="text-[10px] text-slate-400 mt-2 text-right">3 Expiring soon</div>
                         </div>

                         <div className="bg-slate-900/50 backdrop-blur-sm border border-slate-800 p-5 rounded-xl hover:bg-slate-800/50 transition-colors">
                            <div className="flex justify-between items-start mb-4">
                                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">API Load</span>
                                <Activity className="w-5 h-5 text-purple-500" />
                            </div>
                            <div className="text-3xl font-bold text-white tracking-tight">1.2k</div>
                            <div className="text-[10px] text-emerald-400 mt-2">+12% vs last hour</div>
                         </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {/* Traffic Chart */}
                        <div className="lg:col-span-2 bg-slate-900/40 backdrop-blur-md border border-slate-800 rounded-xl p-6 relative overflow-hidden">
                             <div className="flex justify-between items-center mb-6">
                                <div>
                                    <h2 className="text-lg font-bold text-white">Network Traffic</h2>
                                    <p className="text-xs text-slate-500">Incoming requests per second</p>
                                </div>
                                <Badge active={true} text="LIVE MONITORING" />
                            </div>
                            <DashboardChart />
                        </div>

                        {/* System Health */}
                        <div className="bg-slate-900/40 backdrop-blur-md border border-slate-800 rounded-xl p-6">
                             <h2 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
                                 <Server className="w-5 h-5 text-slate-400" /> System Health
                             </h2>
                             <div className="space-y-6">
                                 <div>
                                     <div className="flex justify-between text-xs font-bold text-slate-400 mb-2">
                                         <span>CPU USAGE</span>
                                         <span className="text-emerald-400">12%</span>
                                     </div>
                                     <div className="w-full h-1.5 bg-slate-800 rounded-full">
                                         <div className="h-full bg-gradient-to-r from-emerald-500 to-emerald-400 rounded-full" style={{width: '12%'}}></div>
                                     </div>
                                 </div>
                                 <div>
                                     <div className="flex justify-between text-xs font-bold text-slate-400 mb-2">
                                         <span>MEMORY ALLOCATION</span>
                                         <span className="text-indigo-400">45%</span>
                                     </div>
                                     <div className="w-full h-1.5 bg-slate-800 rounded-full">
                                         <div className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full" style={{width: '45%'}}></div>
                                     </div>
                                 </div>
                                 <div>
                                     <div className="flex justify-between text-xs font-bold text-slate-400 mb-2">
                                         <span>DATABASE LATENCY</span>
                                         <span className="text-amber-400">24ms</span>
                                     </div>
                                     <div className="w-full h-1.5 bg-slate-800 rounded-full">
                                         <div className="h-full bg-gradient-to-r from-amber-500 to-orange-500 rounded-full" style={{width: '24%'}}></div>
                                     </div>
                                 </div>
                             </div>

                             <div className="mt-8 pt-6 border-t border-slate-800">
                                 <div className="flex items-center gap-3">
                                     <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                                     <span className="text-xs text-slate-400">All systems operational</span>
                                 </div>
                             </div>
                        </div>
                    </div>
                </div>
            )}

            {/* VIEW: KEY MANAGEMENT */}
            {currentView === 'keys' && (
                <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-500">
                     <div className="flex flex-col md:flex-row justify-between items-end gap-6 bg-slate-900/40 border border-slate-800 p-6 rounded-xl backdrop-blur-md">
                         <div className="space-y-2">
                             <h2 className="text-2xl font-bold text-white">Key Management</h2>
                             <p className="text-sm text-slate-400">Generate, revoke, and monitor access credentials.</p>
                         </div>
                         <KeyGenerator onCreate={handleCreateKey} />
                    </div>

                    <div className="flex items-center justify-between gap-4 bg-slate-900/20 p-2 rounded-lg border border-slate-800/50">
                        <div className="flex gap-2">
                             <button 
                                onClick={() => setActiveTab(KeyType.PERMANENT)}
                                className={`px-4 py-2 text-xs font-bold rounded-lg transition-all flex items-center gap-2 ${activeTab === KeyType.PERMANENT ? 'bg-slate-800 text-white shadow-md' : 'text-slate-500 hover:text-slate-300'}`}
                            >
                                <KeyIcon className="w-3 h-3" /> PERMANENT KEYS
                            </button>
                            <button 
                                onClick={() => setActiveTab(KeyType.TEMPORARY)}
                                className={`px-4 py-2 text-xs font-bold rounded-lg transition-all flex items-center gap-2 ${activeTab === KeyType.TEMPORARY ? 'bg-slate-800 text-white shadow-md' : 'text-slate-500 hover:text-slate-300'}`}
                            >
                                <Clock className="w-3 h-3" /> TEMPORARY KEYS
                            </button>
                        </div>
                        
                        <div className="relative">
                            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                            <input 
                                type="text" 
                                placeholder="Search by ID or Name..." 
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="bg-slate-950 border border-slate-800 rounded-lg py-2 pl-9 pr-4 text-sm text-white focus:border-indigo-500 outline-none w-64 transition-all focus:bg-slate-900"
                            />
                        </div>
                    </div>

                    {loading ? (
                         <div className="h-64 w-full rounded-xl bg-slate-900/30 border border-slate-800 flex flex-col items-center justify-center gap-4">
                             <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
                             <span className="text-xs text-slate-500 animate-pulse">Fetching encrypted records...</span>
                         </div>
                    ) : (
                        <KeyList 
                            keys={filteredKeys} 
                            onToggleStatus={handleToggleKeyStatus} 
                            onDelete={handleDeleteClick}
                            onSimulateUsage={handleSimulateUsage}
                        />
                    )}
                </div>
            )}

            {/* VIEW: SECURITY */}
            {currentView === 'security' && (
                <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-500">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        
                        {/* Panic Mode Card */}
                        <div className={`col-span-1 border p-6 rounded-xl transition-all duration-500 ${panicMode ? 'bg-red-950/20 border-red-500/50' : 'bg-slate-900/40 border-slate-800'}`}>
                             <div className="flex items-center gap-3 mb-4">
                                 <div className={`p-3 rounded-lg ${panicMode ? 'bg-red-500 text-white animate-pulse' : 'bg-slate-800 text-slate-400'}`}>
                                     <AlertOctagon className="w-6 h-6" />
                                 </div>
                                 <div>
                                     <h3 className={`font-bold ${panicMode ? 'text-red-400' : 'text-white'}`}>PANIC MODE</h3>
                                     <p className="text-xs text-slate-500">Emergency Lockdown</p>
                                 </div>
                             </div>
                             <p className="text-sm text-slate-400 mb-6 leading-relaxed">
                                 Instantly revoke all active sessions and block incoming traffic. Use only in case of detected breach.
                             </p>
                             <button 
                                onClick={() => setPanicMode(!panicMode)}
                                className={`w-full py-3 rounded-lg font-bold text-xs tracking-widest uppercase transition-all ${panicMode ? 'bg-red-600 text-white hover:bg-red-700' : 'bg-slate-800 text-slate-300 hover:bg-red-900/30 hover:text-red-400 border border-slate-700'}`}
                             >
                                 {panicMode ? 'DEACTIVATE LOCKDOWN' : 'INITIATE LOCKDOWN'}
                             </button>
                        </div>

                        {/* IP Binding Card */}
                        <div className="col-span-1 bg-slate-900/40 border border-slate-800 p-6 rounded-xl">
                             <div className="flex items-center gap-3 mb-4">
                                 <div className="p-3 rounded-lg bg-slate-800 text-indigo-400">
                                     <Globe className="w-6 h-6" />
                                 </div>
                                 <div>
                                     <h3 className="font-bold text-white">IP Binding</h3>
                                     <p className="text-xs text-slate-500">Theft Prevention</p>
                                 </div>
                             </div>
                             <p className="text-sm text-slate-400 mb-6 leading-relaxed">
                                 Restrict API key usage to specific IP addresses. Prevents stolen keys from being used outside your network.
                             </p>
                             <div className="flex items-center justify-between bg-slate-950 p-3 rounded-lg border border-slate-800">
                                 <span className="text-sm font-mono text-slate-300">Strict Binding</span>
                                 <button 
                                    onClick={() => setIpBinding(!ipBinding)}
                                    className={`relative w-10 h-5 rounded-full transition-colors ${ipBinding ? 'bg-emerald-500' : 'bg-slate-700'}`}
                                 >
                                     <div className={`absolute top-1 left-1 w-3 h-3 bg-white rounded-full transition-transform ${ipBinding ? 'translate-x-5' : ''}`}></div>
                                 </button>
                             </div>
                        </div>

                         {/* Obfuscation Card */}
                         <div className="col-span-1 bg-slate-900/40 border border-slate-800 p-6 rounded-xl">
                             <div className="flex items-center gap-3 mb-4">
                                 <div className="p-3 rounded-lg bg-slate-800 text-amber-400">
                                     <EyeOff className="w-6 h-6" />
                                 </div>
                                 <div>
                                     <h3 className="font-bold text-white">Key Masking</h3>
                                     <p className="text-xs text-slate-500">Visual Security</p>
                                 </div>
                             </div>
                             <p className="text-sm text-slate-400 mb-6 leading-relaxed">
                                 Ensure keys are never displayed in plain text on the dashboard. Requires authorization to reveal.
                             </p>
                             <div className="flex items-center gap-2 text-xs text-emerald-400 font-bold uppercase tracking-wider">
                                 <Shield className="w-3 h-3" /> Active by default
                             </div>
                        </div>
                    </div>

                    {/* Anomaly Log */}
                    <div className="bg-slate-900/40 border border-slate-800 rounded-xl overflow-hidden">
                        <div className="px-6 py-4 border-b border-slate-800 bg-slate-900/60 flex justify-between items-center">
                            <h3 className="font-bold text-white flex items-center gap-2">
                                <Activity className="w-4 h-4 text-indigo-400" /> Detected Anomalies
                            </h3>
                            <span className="text-[10px] bg-slate-800 px-2 py-1 rounded text-slate-400">Last 24 Hours</span>
                        </div>
                        <div className="p-0">
                            {[1, 2, 3].map((_, i) => (
                                <div key={i} className="px-6 py-4 border-b border-slate-800/50 flex items-center justify-between hover:bg-slate-800/30 transition-colors">
                                    <div className="flex items-center gap-4">
                                        <div className="w-2 h-2 bg-amber-500 rounded-full animate-pulse"></div>
                                        <div>
                                            <div className="text-sm font-mono text-slate-300">Unusual traffic spike from IP 192.168.X.X</div>
                                            <div className="text-xs text-slate-500 mt-0.5">Region: Eastern Europe • Key: pk_live_****</div>
                                        </div>
                                    </div>
                                    <button className="text-xs bg-slate-800 hover:bg-slate-700 text-white px-3 py-1.5 rounded border border-slate-700 transition-colors">
                                        Investigate
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

             {/* VIEW: SETTINGS (Placeholder) */}
            {currentView === 'settings' && (
                 <div className="h-[60vh] flex flex-col items-center justify-center text-slate-500 animate-in fade-in zoom-in duration-500 border border-dashed border-slate-800 rounded-3xl bg-slate-900/20">
                    <Settings className="w-16 h-16 mb-6 opacity-20 animate-spin-slow" />
                    <h2 className="text-2xl font-bold text-white mb-2">System Configuration</h2>
                    <p className="text-sm font-medium mb-6">Global admin settings are locked in demo mode.</p>
                    <div className="flex gap-2">
                        <span className="px-3 py-1 rounded-full bg-slate-800 text-xs border border-slate-700">v2.4.0</span>
                        <span className="px-3 py-1 rounded-full bg-slate-800 text-xs border border-slate-700">Build 8849</span>
                    </div>
                </div>
            )}

        </main>

        {/* Enhanced Bottom Dock */}
        <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 z-50 animate-slide-up w-auto max-w-[95vw]">
            <div className="bg-slate-950/80 backdrop-blur-2xl border border-slate-800/80 rounded-2xl shadow-[0_20px_50px_-12px_rgba(0,0,0,1)] p-1.5 flex items-center gap-1 ring-1 ring-white/5">
                {[
                    { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
                    { id: 'keys', label: 'Keys', icon: KeyIcon },
                    { id: 'security', label: 'Security', icon: Shield },
                    { id: 'privacy', label: 'Privacy', icon: Lock },
                    { id: 'settings', label: 'Settings', icon: Settings },
                ].map((item) => {
                    const isActive = currentView === item.id;
                    return (
                        <button
                            key={item.id}
                            onClick={() => setCurrentView(item.id as any)}
                            className={`relative group px-5 py-3 rounded-xl transition-all duration-300 flex flex-col items-center justify-center gap-1.5 min-w-[75px] ${
                                isActive
                                ? 'bg-indigo-600 text-white shadow-[0_0_20px_-5px_rgba(79,70,229,0.5)] scale-105' 
                                : 'text-slate-400 hover:bg-slate-800 hover:text-white hover:-translate-y-0.5'
                            }`}
                        >
                            <item.icon className={`w-5 h-5 ${isActive ? 'animate-pulse-slow' : 'opacity-70 group-hover:opacity-100'}`} />
                            <span className={`text-[9px] font-bold uppercase tracking-wide transition-opacity ${isActive ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'} absolute -bottom-6 bg-slate-800 px-2 py-0.5 rounded text-white pointer-events-none md:static md:bg-transparent md:p-0 md:opacity-100`}>
                                {item.label}
                            </span>
                        </button>
                    );
                })}
            </div>
        </div>

    </div>
  );
};

const Badge = ({ active, text }: { active?: boolean, text?: string }) => {
    if (text) return <span className="text-[10px] font-bold bg-indigo-900/30 text-indigo-400 px-2 py-1 rounded border border-indigo-500/20">{text}</span>;
    return null;
}

export default App;