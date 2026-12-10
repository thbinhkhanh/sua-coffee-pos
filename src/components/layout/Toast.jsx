import React from 'react';
import { AlertCircle, CheckCircle2, X } from 'lucide-react';
export default function Toast({ toast, onClose }) { if (!toast) return null; return <div className={`fixed bottom-5 right-5 z-[100] flex max-w-[calc(100vw-2rem)] items-center gap-2 rounded-xl px-4 py-3 text-sm font-medium text-white shadow-xl ${toast.type==='error'?'bg-rose-600':'bg-emerald-700'}`}>{toast.type==='error'?<AlertCircle size={18}/>:<CheckCircle2 size={18}/>}<span>{toast.msg}</span><button onClick={onClose} className="ml-2 opacity-80 hover:opacity-100"><X size={16}/></button></div>; }
