import React, { useState } from "react";
import { EducationTab } from "@/components/EducationTab";
import { HelplineTab } from "@/components/HelplineTab";
import { BookOpen, LifeBuoy } from "lucide-react";
export default function EducationPage() {
    const [activeSection, setActiveSection] = useState("science");
    return (<div className="space-y-6">
      {/* Switcher bar */}
      <div className="flex items-center space-x-2 glass-panel bg-card/80 border border-card-border p-1.5 rounded-2xl w-fit shadow-sm">
        <button onClick={() => setActiveSection("science")} className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-bold transition-all duration-200 ${activeSection === "science"
            ? "bg-mint/15 text-mint border border-mint/40 shadow-sm"
            : "text-muted-foreground hover:text-foreground"}`}>
          <BookOpen className="w-3.5 h-3.5"/>
          <span>Science &amp; Myth Busters</span>
        </button>

        <button onClick={() => setActiveSection("helplines")} className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-bold transition-all duration-200 ${activeSection === "helplines"
            ? "bg-rose-500/15 text-rose-400 border border-rose-500/40 shadow-sm"
            : "text-muted-foreground hover:text-foreground"}`}>
          <LifeBuoy className="w-3.5 h-3.5"/>
          <span>24/7 Helplines &amp; Crisis Care</span>
        </button>
      </div>

      {activeSection === "science" ? <EducationTab /> : <HelplineTab />}
    </div>);
}
