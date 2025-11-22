import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { KeyType, CreateKeyFormData } from '../types';
import { Button } from './Button';
import { generateSmartDescription } from '../services/geminiService';
import { Sparkles, Plus, Clock, Key, X, CalendarDays, RefreshCw, Fingerprint, Zap, ShieldCheck, ChevronRight } from 'lucide-react';

interface KeyGeneratorProps {
  onCreate: (data: CreateKeyFormData) => void;
}

const generateFormattedKey = (prefix: string) => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    const randomBytes = new Uint8Array(16);
    window.crypto.getRandomValues(randomBytes);
    
    let result = '';
    for (let i = 0; i < 16; i++) {
        result += chars[randomBytes[i] % chars.length];
    }

    const formatted = result.match(/.{1,4}/g)?.join('-') || result;
    return `${prefix}_${formatted}`;
};

export const KeyGenerator: React.FC<KeyGeneratorProps> = ({ onCreate }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isEnhancing, setIsEnhancing] = useState(false);
  
  const [durationValue, setDurationValue] = useState(1);
  const [durationUnit, setDurationUnit] = useState<'minutes' | 'hours' | 'days' | 'months' | 'years'>('months');
  const [generatedKey, setGeneratedKey] = useState('');

  const [formData, setFormData] = useState<CreateKeyFormData>({
    name: '',
    description: '',
    type: KeyType.PERMANENT,
    durationHours: 24,
  });

  useEffect(() => {
      if (isOpen) {
          regenerateKey();
      }
  }, [isOpen, formData.type]);

  const regenerateKey = () => {
      const prefix = formData.type === KeyType.PERMANENT ? 'pk_live' : 'tk_tmp';
      setGeneratedKey(generateFormattedKey(prefix));
  };

  const handleEnhanceDescription = async () => {
    if (!formData.description) return;
    setIsEnhancing(true);
    const enhanced = await generateSmartDescription(formData.description);
    setFormData(prev => ({ ...prev, description: enhanced }));
    setIsEnhancing(false);
  };

  const calculateDurationInHours = () => {
    switch (durationUnit) {
        case 'minutes': return durationValue / 60;
        case 'hours': return durationValue;
        case 'days': return durationValue * 24;
        case 'months': return durationValue * 24 * 30;
        case 'years': return durationValue * 24 * 365;
        default: return 24;
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onCreate({
        ...formData,
        durationHours: calculateDurationInHours(),
        keyString: generatedKey
    });
    setIsOpen(false);
    setFormData({
        name: '',
        description: '',
        type: KeyType.PERMANENT,
        durationHours: 24,
    });
    setDurationValue(1);
    setDurationUnit('months');
  };

  const openModal = (type: KeyType) => {
      setFormData(prev => ({ ...prev, type }));
      setIsOpen(true);
  };

  const modalContent = (
    <div className="fixed inset-0 z-[100000] flex items-center justify-center perspective-2000 px-4">
      <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-xl transition-opacity animate-in fade-in duration-300" onClick={() => setIsOpen(false)}></div>
      
      <div className="relative w-full max-w-xl transform-style-3d animate-scale-in z-[100001]">
        {/* Glowing Border Effect */}
        <div className="absolute -inset-[1px] bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 rounded-2xl opacity-70 blur-sm"></div>
        
        <div className="relative bg-slate-900/95 backdrop-blur-2xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            
            {/* Header */}
            <div className="relative px-8 py-6 border-b border-slate-800/50 overflow-hidden bg-gradient-to-r from-slate-900 to-slate-800/50">
                <div className="absolute top-0 right-0 p-6 opacity-5 transform rotate-12 pointer-events-none">
                    <Key className="w-32 h-32 text-white" />
                </div>
                
                <div className="flex items-start justify-between relative z-10">
                    <div className="flex items-center gap-4">
                        <div className={`p-3.5 rounded-xl border shadow-lg ${
                            formData.type === KeyType.PERMANENT 
                                ? 'bg-indigo-500/10 border-indigo-500/30 text-indigo-400 shadow-indigo-500/20' 
                                : 'bg-amber-500/10 border-amber-500/30 text-amber-400 shadow-amber-500/20'
                        }`}>
                            {formData.type === KeyType.PERMANENT ? <ShieldCheck className="w-6 h-6"/> : <Clock className="w-6 h-6"/>}
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-white tracking-tight">
                                {formData.type === KeyType.PERMANENT ? 'Generate Permanent Key' : 'Create Temporary Token'}
                            </h2>
                            <p className="text-sm text-slate-400 font-medium mt-0.5">
                                Configure access protocols and permissions
                            </p>
                        </div>
                    </div>
                    <button onClick={() => setIsOpen(false)} className="p-2 hover:bg-white/5 rounded-lg text-slate-400 hover:text-white transition-colors">
                        <X className="w-5 h-5" />
                    </button>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="p-8 space-y-6 overflow-y-auto custom-scrollbar">
                
                {/* Type Selector Pill */}
                <div className="flex bg-slate-950 p-1.5 rounded-xl border border-slate-800/50 relative">
                     <div 
                        className={`absolute inset-y-1.5 w-1/2 rounded-lg bg-gradient-to-b transition-all duration-300 ease-out shadow-lg ${
                            formData.type === KeyType.PERMANENT 
                                ? 'left-1.5 from-indigo-600 to-indigo-700 shadow-indigo-500/20' 
                                : 'left-[calc(50%-6px)] translate-x-full from-amber-600 to-amber-700 shadow-amber-500/20'
                        }`}
                     ></div>
                     
                     <button
                        type="button"
                        onClick={() => setFormData({...formData, type: KeyType.PERMANENT})}
                        className={`relative flex-1 py-2.5 text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 z-10 transition-colors ${formData.type === KeyType.PERMANENT ? 'text-white' : 'text-slate-500 hover:text-slate-300'}`}
                    >
                        <Key className="w-3.5 h-3.5" /> Permanent
                    </button>
                    <button
                        type="button"
                        onClick={() => setFormData({...formData, type: KeyType.TEMPORARY})}
                        className={`relative flex-1 py-2.5 text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 z-10 transition-colors ${formData.type === KeyType.TEMPORARY ? 'text-white' : 'text-slate-500 hover:text-slate-300'}`}
                    >
                        <Clock className="w-3.5 h-3.5" /> Temporary
                    </button>
                </div>

                {/* Generated Key Display */}
                <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                        <Zap className="w-3 h-3 text-yellow-500" /> Access Token
                    </label>
                    <div className="flex gap-3">
                        <div className="relative flex-1 group">
                            <div className="absolute inset-0 bg-indigo-500/5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"></div>
                            <input 
                                type="text" 
                                readOnly
                                value={generatedKey}
                                className="w-full pl-4 pr-12 py-3.5 bg-slate-950 border border-slate-800 rounded-xl text-white font-mono text-sm font-medium tracking-wider focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition-all group-hover:border-slate-700"
                            />
                            <div className="absolute right-4 top-1/2 -translate-y-1/2">
                                <Fingerprint className="w-4 h-4 text-slate-500 group-hover:text-indigo-400 transition-colors" />
                            </div>
                        </div>
                        <button 
                            type="button"
                            onClick={regenerateKey}
                            className="px-4 bg-slate-900 border border-slate-800 rounded-xl text-slate-400 hover:text-white hover:border-slate-600 hover:bg-slate-800 transition-all active:scale-95"
                        >
                            <RefreshCw className="w-5 h-5" />
                        </button>
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-6">
                    {/* Name Input */}
                    <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Reference Name</label>
                        <input 
                            type="text" 
                            required
                            placeholder="e.g. Production Server API"
                            value={formData.name}
                            onChange={e => setFormData({...formData, name: e.target.value})}
                            className="w-full px-4 py-3.5 bg-slate-950 border border-slate-800 rounded-xl text-white placeholder-slate-600 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition-all"
                        />
                    </div>

                    {/* Description with AI */}
                    <div className="space-y-2">
                        <div className="flex justify-between items-center">
                            <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Description</label>
                            <div className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-indigo-500/10 border border-indigo-500/20">
                                <Sparkles className="w-2.5 h-2.5 text-indigo-400" />
                                <span className="text-[9px] font-bold text-indigo-300">AI ENHANCED</span>
                            </div>
                        </div>
                        <div className="relative">
                            <textarea 
                                placeholder="Briefly describe the purpose of this key..."
                                value={formData.description}
                                onChange={e => setFormData({...formData, description: e.target.value})}
                                className="w-full px-4 py-3.5 bg-slate-950 border border-slate-800 rounded-xl text-white placeholder-slate-600 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition-all min-h-[100px] resize-none text-sm leading-relaxed"
                            />
                            <button 
                                type="button"
                                onClick={handleEnhanceDescription}
                                disabled={!formData.description || isEnhancing}
                                className="absolute bottom-3 right-3 text-[10px] bg-indigo-600 text-white px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 transition-all disabled:opacity-50 hover:bg-indigo-500 hover:scale-105 shadow-lg shadow-indigo-500/20"
                            >
                                {isEnhancing ? (
                                    <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                ) : (
                                    <Sparkles className="w-3 h-3" />
                                )}
                                {isEnhancing ? "POLISHING..." : "AI POLISH"}
                            </button>
                        </div>
                    </div>

                    {/* Duration for Temp Keys */}
                    {formData.type === KeyType.TEMPORARY && (
                        <div className="animate-in fade-in slide-in-from-top-4 duration-300">
                             <div className="bg-amber-950/20 border border-amber-500/20 rounded-xl p-4 space-y-3">
                                <label className="text-xs font-bold text-amber-500 uppercase tracking-widest flex items-center gap-2">
                                    <CalendarDays className="w-3.5 h-3.5" /> Expiration Policy
                                </label>
                                <div className="flex gap-0 bg-slate-950 rounded-lg border border-slate-800 overflow-hidden">
                                    <input 
                                        type="number"
                                        min="1"
                                        value={durationValue}
                                        onChange={(e) => setDurationValue(Math.max(1, parseInt(e.target.value) || 1))}
                                        className="w-24 px-4 py-2.5 bg-transparent text-center text-white font-bold border-r border-slate-800 focus:bg-slate-900 outline-none"
                                    />
                                    <select 
                                        className="flex-1 px-4 py-2.5 bg-transparent text-slate-300 focus:text-white cursor-pointer outline-none uppercase text-xs font-bold tracking-wider hover:bg-slate-900/50 transition-colors"
                                        value={durationUnit}
                                        onChange={e => setDurationUnit(e.target.value as any)}
                                    >
                                        <option value="minutes">Minutes</option>
                                        <option value="hours">Hours</option>
                                        <option value="days">Days</option>
                                        <option value="months">Months</option>
                                        <option value="years">Years</option>
                                    </select>
                                </div>
                                <p className="text-[10px] text-amber-500/60 pl-1">
                                    Key will automatically revoke after the specified duration.
                                </p>
                             </div>
                        </div>
                    )}
                </div>

                <div className="pt-6 mt-6 border-t border-slate-800 flex gap-3">
                    <Button variant="ghost" onClick={() => setIsOpen(false)} className="flex-1">Cancel</Button>
                    <Button 
                        type="submit" 
                        variant="primary" 
                        className={`flex-[2] shadow-lg ${formData.type === KeyType.PERMANENT ? 'shadow-indigo-500/25' : 'shadow-amber-500/25 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500'}`}
                    >
                        <span className="flex items-center gap-2">
                            {formData.type === KeyType.PERMANENT ? 'Generate Credentials' : 'Start Timer'}
                            <ChevronRight className="w-4 h-4" />
                        </span>
                    </Button>
                </div>

            </form>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <div className="flex gap-3">
        <Button 
            variant="secondary" 
            onClick={() => openModal(KeyType.TEMPORARY)}
            icon={<Clock className="w-4 h-4 text-amber-400" />}
            className="border-amber-500/20 hover:border-amber-500/50 hover:bg-amber-950/30 hover:text-amber-100"
        >
            Temp Key
        </Button>
        <Button 
            variant="primary"
            onClick={() => openModal(KeyType.PERMANENT)}
            icon={<Plus className="w-4 h-4" />}
        >
            New Key
        </Button>
      </div>
      
      {isOpen && createPortal(modalContent, document.body)}
    </>
  );
};