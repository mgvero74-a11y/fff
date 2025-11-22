import React, { useEffect, useState } from 'react';
import { ApiKey, KeyType } from '../types';
import { Badge } from './Badge';
import { Copy, Trash2, Eye, EyeOff, Clock, Calendar, Key as KeyIcon, Shield, CheckCircle2, Hash, Timer, Hourglass, Activity, Play, Ban, ShieldCheck, AlertTriangle, Terminal } from 'lucide-react';

interface KeyListProps {
  keys: ApiKey[];
  onToggleStatus: (id: string, currentStatus: boolean) => void;
  onDelete: (id: string) => void;
  onSimulateUsage: (id: string) => void;
}

export const KeyList: React.FC<KeyListProps> = ({ keys, onToggleStatus, onDelete, onSimulateUsage }) => {
  const [visibleKeys, setVisibleKeys] = useState<Set<string>>(new Set());
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState(Date.now());

  useEffect(() => {
    const interval = setInterval(() => {
        setCurrentTime(Date.now());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const toggleVisibility = (id: string) => {
    const newSet = new Set(visibleKeys);
    if (newSet.has(id)) newSet.delete(id);
    else newSet.add(id);
    setVisibleKeys(newSet);
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
    });
  };

  const formatRelativeTime = (timestamp?: number) => {
      if (!timestamp) return "--";
      const diff = Date.now() - timestamp;
      const seconds = Math.floor(diff / 1000);
      const minutes = Math.floor(seconds / 60);
      const hours = Math.floor(minutes / 60);
      const days = Math.floor(hours / 24);

      if (seconds < 60) return "Just now";
      if (minutes < 60) return `${minutes}m ago`;
      if (hours < 24) return `${hours}h ago`;
      if (days < 7) return `${days}d ago`;
      return formatDate(timestamp);
  };

  const getTimeLeft = (expiresAt: number) => {
      const diff = expiresAt - currentTime;
      if (diff <= 0) return "00d 00h 00m 00s";
      
      const seconds = Math.floor((diff / 1000) % 60);
      const minutes = Math.floor((diff / (1000 * 60)) % 60);
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      
      // Always show full breakdown to indicate "working" timer
      return `${days}d ${hours.toString().padStart(2, '0')}h ${minutes.toString().padStart(2, '0')}m ${seconds.toString().padStart(2, '0')}s`;
  };

  const getProgressPercentage = (createdAt: number, expiresAt: number) => {
      const totalDuration = expiresAt - createdAt;
      const timeElapsed = currentTime - createdAt;
      const percentage = Math.max(0, Math.min(100, (timeElapsed / totalDuration) * 100));
      return 100 - percentage; // Remaining %
  };

  if (keys.length === 0) {
    return (
        <div className="w-full flex justify-center py-20 animate-in fade-in duration-700">
            <div className="text-center py-16 px-10 bg-slate-900/50 border border-slate-800 rounded-2xl shadow-2xl max-w-md w-full relative overflow-hidden backdrop-blur-sm">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500"></div>
                <div className="mx-auto w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center mb-6 shadow-inner">
                    <Terminal className="text-slate-500 w-8 h-8" />
                </div>
                <h3 className="text-lg font-bold text-white mb-2">No Credentials Found</h3>
                <p className="text-slate-400 text-sm leading-relaxed">The security registry is currently empty. Initialize a new key to begin.</p>
            </div>
        </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Desktop Table View */}
      <div className="hidden lg:block bg-slate-900/60 backdrop-blur-md border border-slate-800 rounded-2xl shadow-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
              <thead className="bg-slate-900/80 border-b border-slate-800">
                  <tr>
                      <th className="px-6 py-5 font-semibold text-slate-400 uppercase tracking-wider text-xs w-[25%]">Identifier</th>
                      <th className="px-6 py-5 font-semibold text-slate-400 uppercase tracking-wider text-xs w-[25%]">Encrypted Sequence</th>
                      <th className="px-6 py-5 font-semibold text-slate-400 uppercase tracking-wider text-xs">Status</th>
                      <th className="px-6 py-5 font-semibold text-slate-400 uppercase tracking-wider text-xs">Last Active</th>
                      <th className="px-6 py-5 font-semibold text-slate-400 uppercase tracking-wider text-xs">Lifecycle</th>
                      <th className="px-6 py-5 font-semibold text-slate-400 uppercase tracking-wider text-xs text-right">Actions</th>
                  </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/50">
                  {keys.map((key, index) => {
                      const isExpired = key.expiresAt && currentTime > key.expiresAt;
                      const isExpiringSoon = key.expiresAt && (key.expiresAt - currentTime < 24 * 60 * 60 * 1000) && !isExpired;
                      const isVisible = visibleKeys.has(key.id);
                      const isPermanent = key.type === KeyType.PERMANENT;
                      const progress = !isPermanent && key.expiresAt ? getProgressPercentage(key.createdAt, key.expiresAt) : 100;
                      
                      return (
                      <tr key={key.id} className={`group transition-all duration-300 hover:bg-slate-800/40 animate-in slide-in-from-bottom-2 fade-in fill-mode-backwards`} style={{ animationDelay: `${index * 50}ms` }}>
                          <td className="px-6 py-5">
                              <div className="flex items-start gap-4">
                                  <div className={`mt-1 p-2 rounded-lg ${
                                      !key.isActive ? 'bg-slate-800 text-slate-500' :
                                      isPermanent ? 'bg-indigo-950/30 text-indigo-400 border border-indigo-500/20' : 'bg-amber-950/30 text-amber-400 border border-amber-500/20'
                                  }`}>
                                     {isPermanent ? <KeyIcon className="w-4 h-4" /> : <Clock className="w-4 h-4" />}
                                  </div>
                                  <div>
                                    <div className={`font-bold text-sm tracking-tight ${!key.isActive ? 'text-slate-500 line-through' : 'text-white'}`}>{key.name}</div>
                                    <div className="text-slate-500 text-xs mt-1 max-w-[200px] leading-relaxed line-clamp-1">{key.description || 'No description provided'}</div>
                                  </div>
                              </div>
                          </td>
                          <td className="px-6 py-5">
                              <div className="flex items-center gap-2 group/key relative">
                                  <div className={`bg-slate-950/80 border border-slate-800 px-3 py-1.5 rounded-md flex items-center min-w-[220px] transition-colors group-hover:border-slate-600`}>
                                    <Hash className="w-3 h-3 text-slate-600 mr-2" />
                                    <code className={`font-mono text-xs ${!key.isActive ? 'text-slate-600' : isVisible ? 'text-emerald-400' : 'text-slate-400'}`}>
                                        {isVisible ? key.key : key.key.replace(/([A-Z0-9]{4})-/g, '****-').replace(/_[A-Z0-9-]+/, '_*******************')}
                                    </code>
                                  </div>
                                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-all duration-200">
                                    <button type="button" onClick={() => toggleVisibility(key.id)} className="p-1.5 hover:bg-slate-700 rounded text-slate-400 hover:text-white transition-all">
                                        {isVisible ? <EyeOff className="w-3.5 h-3.5"/> : <Eye className="w-3.5 h-3.5"/>}
                                    </button>
                                    <button type="button" onClick={() => copyToClipboard(key.key, key.id)} className="p-1.5 hover:bg-slate-700 rounded text-slate-400 hover:text-white transition-all">
                                        {copiedId === key.id ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5"/>}
                                    </button>
                                  </div>
                              </div>
                          </td>
                          <td className="px-6 py-5">
                              <Badge active={key.isActive && !isExpired} />
                          </td>
                          <td className="px-6 py-5">
                              <div className="flex items-center gap-3">
                                  <div className={`w-1.5 h-1.5 rounded-full ${key.lastUsed ? 'bg-emerald-500 shadow-[0_0_8px_#10b981]' : 'bg-slate-700'}`}></div>
                                  <span className="text-xs font-mono text-slate-400">{formatRelativeTime(key.lastUsed)}</span>
                                  {key.isActive && !isExpired && (
                                      <button 
                                        type="button"
                                        onClick={() => onSimulateUsage(key.id)}
                                        className="opacity-0 group-hover:opacity-100 transition-opacity text-indigo-400 hover:text-indigo-300"
                                        title="Simulate Traffic"
                                      >
                                          <Play className="w-3 h-3 fill-current" />
                                      </button>
                                  )}
                              </div>
                          </td>
                          <td className="px-6 py-5">
                               <div className="flex flex-col gap-2">
                                   <div className="flex items-center gap-2 text-[10px] font-medium text-slate-500 uppercase tracking-wider">
                                      <Calendar className="w-3 h-3" />
                                      <span>{formatDate(key.createdAt)}</span>
                                   </div>
                                   
                                   {key.expiresAt && key.isActive && (
                                      <div className="flex flex-col gap-1">
                                          <div className={`flex items-center gap-2 text-xs font-mono font-bold ${isExpired ? 'text-red-400' : 'text-amber-400'}`}>
                                              <Timer className={`w-3 h-3 ${!isExpired && 'animate-pulse'}`} />
                                              <span className="tabular-nums min-w-[140px]">{isExpired ? 'EXPIRED' : getTimeLeft(key.expiresAt)}</span>
                                          </div>
                                          {!isExpired && (
                                              <div className="w-32 h-1 bg-slate-800 rounded-full overflow-hidden mt-1">
                                                  <div 
                                                    className={`h-full transition-all duration-1000 ease-linear ${progress < 20 ? 'bg-red-500' : 'bg-amber-500'}`}
                                                    style={{ width: `${progress}%` }}
                                                  ></div>
                                              </div>
                                          )}
                                      </div>
                                   )}
                               </div>
                          </td>
                          <td className="px-6 py-5 text-right">
                              <div className="flex justify-end items-center gap-2">
                                  <button 
                                      type="button"
                                      onClick={() => onToggleStatus(key.id, key.isActive)}
                                      className={`px-3 py-1.5 rounded-lg flex items-center gap-2 text-[10px] uppercase font-bold border transition-all ${
                                          key.isActive 
                                            ? 'border-slate-700 text-slate-400 hover:border-amber-500/50 hover:text-amber-400 hover:bg-amber-950/20' 
                                            : 'border-emerald-500/30 text-emerald-400 bg-emerald-950/20 hover:bg-emerald-950/40'
                                      }`}
                                  >
                                      {key.isActive ? (
                                          <>
                                              <Ban className="w-3 h-3" />
                                              Block
                                          </>
                                      ) : (
                                          <>
                                              <ShieldCheck className="w-3 h-3" />
                                              Enable
                                          </>
                                      )}
                                  </button>

                                  <button 
                                      type="button"
                                      onClick={() => onDelete(key.id)}
                                      className="p-1.5 rounded-lg border border-slate-800 text-slate-500 hover:text-red-400 hover:border-red-900/50 hover:bg-red-950/20 transition-all"
                                  >
                                      <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                              </div>
                          </td>
                      </tr>
                  )})}
              </tbody>
          </table>
        </div>
      </div>

      {/* Mobile Card View */}
      <div className="lg:hidden grid gap-4 grid-cols-1 md:grid-cols-2">
        {keys.map((key, index) => {
             const isExpired = key.expiresAt && currentTime > key.expiresAt;
             const isPermanent = key.type === KeyType.PERMANENT;
             const progress = !isPermanent && key.expiresAt ? getProgressPercentage(key.createdAt, key.expiresAt) : 0;
             
             return (
              <div key={key.id} className={`bg-slate-900/50 backdrop-blur-sm p-5 rounded-xl border relative overflow-hidden card-3d group ${!key.isActive ? 'border-slate-800 opacity-75' : 'border-slate-700/50'}`} style={{ animationDelay: `${index * 100}ms` }}>
                  {/* Expiration Warning Overlay */}
                  {key.isActive && key.expiresAt && progress < 10 && !isExpired && (
                      <div className="absolute top-0 right-0 p-2">
                          <div className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-20"></div>
                          <AlertTriangle className="relative w-4 h-4 text-red-500" />
                      </div>
                  )}
                  
                  <div className="flex justify-between items-start mb-4">
                      <div className="flex gap-3">
                          <div className={`p-2.5 rounded-lg h-fit ${!key.isActive ? 'bg-slate-800 text-slate-500' : 'bg-slate-800 text-white shadow-lg shadow-indigo-500/10'}`}>
                              {isPermanent ? <KeyIcon className="w-5 h-5" /> : <Clock className="w-5 h-5 text-amber-400" />}
                          </div>
                          <div>
                              <h3 className={`font-bold text-base ${!key.isActive ? 'text-slate-500 line-through' : 'text-white'}`}>{key.name}</h3>
                              <div className="flex items-center gap-2 mt-1.5">
                                  <Badge active={key.isActive && !isExpired} />
                              </div>
                          </div>
                      </div>
                      
                      <div className="flex gap-2">
                        <button 
                            type="button"
                            onClick={() => onToggleStatus(key.id, key.isActive)}
                            className={`p-2 rounded-lg border ${key.isActive ? 'border-slate-700 text-slate-400 hover:text-amber-400' : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'}`}
                        >
                            {key.isActive ? <Ban className="w-4 h-4" /> : <ShieldCheck className="w-4 h-4" />}
                        </button>
                        <button 
                            type="button"
                            onClick={() => onDelete(key.id)}
                            className="p-2 rounded-lg border border-slate-700 text-slate-400 hover:text-red-400 hover:bg-red-950/20"
                        >
                            <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                  </div>

                  <div className="space-y-4">
                      <div className="bg-slate-950 rounded-lg p-3 border border-slate-800 group-hover:border-slate-600 transition-colors relative">
                           <code className="text-xs font-mono text-slate-300 break-all">
                               {visibleKeys.has(key.id) ? key.key : key.key.substring(0, 15) + '...'}
                           </code>
                           <div className="flex justify-end gap-2 mt-2">
                                <button onClick={() => toggleVisibility(key.id)} className="text-slate-500 hover:text-white"><Eye className="w-3.5 h-3.5"/></button>
                                <button onClick={() => copyToClipboard(key.key, key.id)} className="text-slate-500 hover:text-white"><Copy className="w-3.5 h-3.5"/></button>
                           </div>
                      </div>

                      <div className="flex justify-between items-center text-xs pt-2 border-t border-slate-800/50">
                          <div className="text-slate-500 font-medium">
                              {formatDate(key.createdAt)}
                          </div>
                          {key.expiresAt && (
                              <div className="flex flex-col items-end">
                                  <div className={`flex items-center gap-1.5 font-mono font-bold ${isExpired ? 'text-red-400' : 'text-amber-400'}`}>
                                      {isExpired ? <Hourglass className="w-3 h-3" /> : <Timer className="w-3 h-3 animate-pulse" />}
                                      <span>{isExpired ? 'EXPIRED' : getTimeLeft(key.expiresAt)}</span>
                                  </div>
                                  {!isExpired && key.isActive && (
                                      <div className="w-16 h-1 bg-slate-800 rounded-full mt-1 overflow-hidden">
                                          <div className={`h-full ${progress < 20 ? 'bg-red-500' : 'bg-amber-500'}`} style={{width: `${progress}%`}}></div>
                                      </div>
                                  )}
                              </div>
                          )}
                      </div>
                  </div>
              </div>
        )})}
      </div>
    </div>
  );
};