import React, { useState } from "react";
import { LifeBuoy, PhoneCall, Clock, Copy, Check, HeartHandshake } from "lucide-react";
import { INITIAL_HELPLINES } from "@/lib/seedData";
export const HelplineTab = () => {
    const [copiedId, setCopiedId] = useState(null);
    const handleCopyPhone = (id, phone) => {
        navigator.clipboard?.writeText(phone);
        setCopiedId(id);
        setTimeout(() => setCopiedId(null), 2000);
    };
    return (<div className="space-y-6 pb-12">
      {/* Top Banner with Medical Disclaimer (PRD Section 9) */}
      <div className="rounded-3xl bg-slate-900 border border-slate-800 p-6 sm:p-7 shadow-xl">
        <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-rose-500/10 text-rose-300 border border-rose-500/20 text-xs font-semibold mb-2">
          <LifeBuoy className="w-3.5 h-3.5"/>
          <span>Professional & Crisis Care Directory (PRD F24)</span>
        </div>
        <h1 className="text-2xl font-bold text-white">Student Wellness & 24/7 Helplines</h1>
        <p className="text-xs text-slate-400 mt-1 max-w-2xl leading-relaxed">
          StreakMates is a self-help accountability tool, not a clinical replacement for a doctor or
          psychologist. If compulsive habits feel impossible to control, cause severe distress, or
          you experience anxiety/hopelessness, free professional help is available 24/7.
        </p>
      </div>

      {/* When to see a professional alert card (PRD Section 3.2) */}
      <div className="p-4 rounded-3xl bg-gradient-to-r from-indigo-950/40 via-slate-900 to-slate-900 border border-indigo-500/30 flex items-start space-x-3.5">
        <HeartHandshake className="w-5 h-5 text-indigo-400 flex-shrink-0 mt-0.5"/>
        <div className="text-xs text-slate-300 space-y-1">
          <div className="font-bold text-white">When to Reach Out to a Counsellor:</div>
          <p className="text-slate-400 leading-relaxed">
            If the habit is causing you to skip university classes, damages personal relationships,
            triggers chronic guilt, or you experience depressive symptoms, speaking with a certified
            student counsellor or psychologist brings compassionate, judgment-free clarity.
          </p>
        </div>
      </div>

      {/* Helplines List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {INITIAL_HELPLINES.map((hl) => (<div key={hl.id} className="bg-slate-900 border border-slate-800 hover:border-slate-700 p-5 rounded-3xl shadow-xl transition space-y-4 flex flex-col justify-between">
            <div className="space-y-2">
              <div className="flex justify-between items-start">
                <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-slate-800 text-emerald-400 border border-slate-700">
                  {hl.region}
                </span>
                <span className="text-xs text-slate-400 font-mono flex items-center space-x-1">
                  <Clock className="w-3 h-3 text-slate-500"/>
                  <span>{hl.hours}</span>
                </span>
              </div>

              <h3 className="text-base font-bold text-white">{hl.name}</h3>
              <p className="text-xs text-slate-400 leading-relaxed">{hl.description}</p>
            </div>

            <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between">
              <div className="text-sm font-mono font-bold text-emerald-400 flex items-center space-x-1.5">
                <PhoneCall className="w-4 h-4 text-emerald-400"/>
                <span>{hl.phone}</span>
              </div>

              <button onClick={() => handleCopyPhone(hl.id, hl.phone)} className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium flex items-center space-x-1 transition border border-slate-700">
                {copiedId === hl.id ? (<>
                    <Check className="w-3 h-3 text-emerald-400"/>
                    <span className="text-emerald-400">Copied</span>
                  </>) : (<>
                    <Copy className="w-3 h-3"/>
                    <span>Copy</span>
                  </>)}
              </button>
            </div>
          </div>))}
      </div>

      {/* College Campus Guide */}
      <div className="p-5 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl space-y-2 text-xs">
        <h3 className="font-bold text-white text-sm">Campus Support Protocol</h3>
        <p className="text-slate-400 leading-relaxed">
          Most college student wellness centers provide confidential mental health consultations
          that never appear on your academic transcript or grade card. Ask your hostel warden or
          campus health clinic for the designated student counsellor's visiting hours.
        </p>
      </div>
    </div>);
};
