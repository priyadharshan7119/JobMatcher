import Link from "next/link";
import { LayoutDashboard, FileText, CheckCircle, Search, Settings, LogOut, BriefcaseIcon } from "lucide-react";

export function DashboardSidebar() {
  return (
    <aside className="w-64 border-r border-[#1f1f1f] bg-[#0A0A0A] flex flex-col hidden md:flex">
      <div className="h-20 flex items-center px-6 border-b border-[#1f1f1f]">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
            <BriefcaseIcon className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-bold tracking-tight text-white">MatchIQ<span className="text-blue-500">.</span></span>
        </div>
      </div>
      <nav className="flex-1 py-6 px-4 space-y-1">
        <Link href="/dashboard/candidate" className="flex items-center gap-3 px-3 py-2 text-indigo-400 bg-indigo-500/10 rounded-lg font-medium transition-colors">
          <LayoutDashboard className="w-5 h-5" />
          Scanner Tool
        </Link>
        <Link href="#" className="flex items-center gap-3 px-3 py-2 text-zinc-400 hover:text-white hover:bg-white/5 rounded-lg font-medium transition-colors">
          <FileText className="w-5 h-5" />
          My Resumes
        </Link>
        <Link href="#" className="flex items-center gap-3 px-3 py-2 text-zinc-400 hover:text-white hover:bg-white/5 rounded-lg font-medium transition-colors">
          <CheckCircle className="w-5 h-5" />
          Job Tracker
        </Link>
        <Link href="#" className="flex items-center gap-3 px-3 py-2 text-zinc-400 hover:text-white hover:bg-white/5 rounded-lg font-medium transition-colors">
          <Search className="w-5 h-5" />
          Find Jobs
        </Link>
      </nav>
      <div className="p-4 border-t border-[#1f1f1f]">
        <Link href="#" className="flex items-center gap-3 px-3 py-2 text-zinc-400 hover:text-white hover:bg-white/5 rounded-lg font-medium transition-colors">
          <Settings className="w-5 h-5" />
          Settings
        </Link>
        <Link href="/" className="flex items-center gap-3 px-3 py-2 text-rose-400 hover:bg-rose-500/10 rounded-lg font-medium transition-colors mt-1">
          <LogOut className="w-5 h-5" />
          Log out
        </Link>
      </div>
    </aside>
  );
}
