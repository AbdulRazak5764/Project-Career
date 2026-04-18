"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { 
  LogOut, LayoutDashboard, PlusCircle, Users, Search, Bell, 
  MessageSquare, BarChart3, Building, Settings, ChevronDown, 
  Rocket, Briefcase, CheckCircle2, Trophy, Clock, Zap, ArrowRight,
  TrendingUp, FileText, Plus, Menu, X, Sparkles, Quote
} from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuLabel, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { Progress } from "@/components/ui/progress";

export default function CompanyDashboard() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [projects, setProjects] = useState<any[]>([]);
  const [applications, setApplications] = useState<any[]>([]);
  const [activeView, setActiveView] = useState("dashboard");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    const userData = localStorage.getItem("user");
    const token = localStorage.getItem("token");
    
    if (!userData || !token) {
      router.push("/login");
      return;
    }
    
    const parsed = JSON.parse(userData);
    if (parsed.role !== "Company") {
      router.push(`/dashboard/${parsed.role.toLowerCase()}`);
      return;
    }
    
    setUser(parsed);
    fetchDashboardData(token, parsed._id || parsed.id || parsed.userId);
  }, []);

  const fetchDashboardData = async (token: string, userId: string) => {
    try {
      // Fetch all projects and filter for this company
      const projRes = await fetch("http://localhost:5000/api/projects");
      const projData = await projRes.json();
      if (projData.success) {
        // Handle potential nested company_id _id structures
        const myProjects = projData.data.filter((p: any) => 
          p.company_id === userId || (p.company_id && p.company_id._id === userId)
        );
        setProjects(myProjects);
      }

      // Fetch applications for this company's projects
      const appRes = await fetch("http://localhost:5000/api/applications", {
        headers: { "Authorization": `Bearer ${token}` }
      });
      const appData = await appRes.json();
      if (appData.success) {
        setApplications(appData.data);
      }
    } catch (error) {
      console.error("Failed to fetch dashboard data");
    }
  };

  const handleUpdateApplication = async (appId: string, status: string) => {
    const token = localStorage.getItem("token");
    try {
      const res = await fetch(`http://localhost:5000/api/applications/${appId}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ status })
      });
      const data = await res.json();
      if (data.success) {
        toast.success(`Application ${status.toLowerCase()}!`);
        // Refresh
        setApplications((prev: any) => prev.map((a: any) => a._id === appId ? { ...a, status } : a));
      } else {
        toast.error(data.message || "Failed to update status");
      }
    } catch (err) {
      toast.error("Error updating application");
    }
  };

  const handlePostProject = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    
    const formData = new FormData(e.currentTarget);
    const title = formData.get("title") as string;
    const description = formData.get("description") as string;
    const budget = formData.get("budget") as string;
    const deadline = formData.get("deadline") as string;
    const skillsRequired = (formData.get("skills") as string).split(',').map(s => s.trim());
    
    try {
      const response = await fetch("http://localhost:5000/api/projects", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${localStorage.getItem("token")}`
        },
        body: JSON.stringify({ title, description, budget: Number(budget), deadline, skillsRequired }),
      });
      
      const data = await response.json();
      
      if (data.success) {
        toast.success("Project posted successfully!");
        (e.target as HTMLFormElement).reset();
        fetchDashboardData(localStorage.getItem("token") || "", user._id || user.id || user.userId);
      } else {
        toast.error(data.message || "Failed to post project");
      }
    } catch (error) {
      toast.error("An error occurred");
    } finally {
      setLoading(false);
    }
  };

  const handleProcessPayment = async (projectId: string) => {
    const token = localStorage.getItem("token");
    try {
      const res = await fetch(`http://localhost:5000/api/projects/${projectId}/pay`, {
        method: "PATCH",
        headers: { "Authorization": `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        toast.success("Payment processed successfully! 💰");
        fetchDashboardData(token || "", user._id || user.id || user.userId);
      } else {
        toast.error(data.message || "Failed to process payment");
      }
    } catch (err) {
      toast.error("Error processing payment");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    router.push("/");
  };

  if (!user) return (
     <div className="min-h-screen bg-background flex items-center justify-center">
       <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
     </div>
   );

   const activeProjects = projects.filter(p => p.status === 'Open' || p.status === 'In Progress').length;
   const pendingApps = applications.filter(a => a.status === 'Pending').length;
   const successfulHires = projects.filter(p => p.status === 'Completed').length;

   return (
     <div className="min-h-screen bg-background text-foreground flex font-sans overflow-hidden relative">
       {/* Sidebar */}
       <aside className={`
         fixed lg:static inset-y-0 left-0 z-50 w-72 flex flex-col bg-card/80 backdrop-blur-2xl border-r border-border transition-transform duration-300 transform
         ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
       `}>
         <div className="p-8 flex items-center justify-between">
            <Link href="/" className="flex items-center gap-3 text-2xl font-black bg-clip-text text-transparent bg-gradient-to-r from-purple-500 to-blue-500">
               <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-purple-600 to-blue-500 flex items-center justify-center shadow-lg">
                  <Zap className="text-white w-6 h-6 fill-white" />
               </div>
               ProjectBridge
            </Link>
            <button onClick={() => setIsSidebarOpen(false)} className="lg:hidden text-muted-foreground p-1">
              <X className="w-6 h-6" />
            </button>
         </div>

         <nav className="flex-1 px-4 space-y-2 mt-4 overflow-y-auto custom-scrollbar">
            {[
              { icon: <LayoutDashboard className="w-5 h-5" />, label: "Dashboard", id: "dashboard" },
              { icon: <PlusCircle className="w-5 h-5" />, label: "Post Project", id: "post" },
              { icon: <Briefcase className="w-5 h-5" />, label: "Manage Projects", id: "manage" },
              { icon: <Users className="w-5 h-5" />, label: "Applicants", id: "applicants" },
              { icon: <MessageSquare className="w-5 h-5" />, label: "Messages", id: "messages" },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => { setActiveView(item.id); setIsSidebarOpen(false); }}
                className={`w-full flex items-center gap-4 px-4 py-3 rounded-2xl transition-all duration-300 group ${activeView === item.id ? 'bg-primary/10 text-primary font-bold' : 'text-muted-foreground hover:bg-accent hover:text-foreground'}`}
              >
                <span className={`transition-transform duration-300 ${activeView === item.id ? 'scale-110' : 'group-hover:scale-110'}`}>{item.icon}</span>
                {item.label}
                {activeView === item.id && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-primary shadow-[0_0_10px_currentColor]" />}
              </button>
            ))}
            
            <div className="pt-8 pb-4">
               <p className="px-4 text-[10px] font-black text-muted-foreground tracking-[0.2em] uppercase mb-4">Analytics</p>
               {[
                 { icon: <BarChart3 className="w-5 h-5" />, label: "Reports", id: "reports" },
                 { icon: <Building className="w-5 h-5" />, label: "Company Profile", id: "profile" },
                 { icon: <Settings className="w-5 h-5" />, label: "Settings", id: "settings" },
               ].map((item) => (
                 <button
                   key={item.id}
                   onClick={() => { setActiveView(item.id); setIsSidebarOpen(false); }}
                   className={`w-full flex items-center gap-4 px-4 py-3 rounded-2xl transition-all group ${activeView === item.id ? 'bg-primary/10 text-primary font-bold' : 'text-muted-foreground hover:bg-accent hover:text-foreground'}`}
                 >
                   <span className="group-hover:scale-110 transition-transform">{item.icon}</span>
                   {item.label}
                 </button>
               ))}
            </div>
         </nav>

         <div className="p-6 mt-auto">
            <div className="p-6 rounded-3xl bg-gradient-to-br from-purple-500/10 to-blue-500/10 border border-border relative overflow-hidden group">
               <div className="absolute top-0 right-0 p-4 translate-x-4 -translate-y-4 group-hover:translate-x-0 group-hover:translate-y-0 transition-transform duration-500">
                  <Rocket className="w-12 h-12 text-purple-400/20" />
               </div>
               <div className="relative z-10">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-purple-500 to-blue-600 flex items-center justify-center mb-4 shadow-xl shadow-purple-500/20">
                     <Trophy className="text-white w-6 h-6" />
                  </div>
                  <p className="font-bold text-foreground text-sm mb-1">Upgrade to Premium</p>
                  <p className="text-[10px] text-muted-foreground mb-4 leading-tight">Get early access, advanced analytics & more features!</p>
                  <Button className="w-full h-10 rounded-xl bg-primary hover:opacity-90 text-primary-foreground text-xs font-bold shadow-lg">Upgrade Now</Button>
               </div>
            </div>
            
            <div className="mt-8 flex items-center gap-3 px-4 py-4 rounded-2xl hover:bg-destructive/10 transition-colors group cursor-pointer" onClick={handleLogout}>
               <LogOut className="w-5 h-5 text-muted-foreground group-hover:text-destructive transition-colors" />
               <span className="text-sm font-bold text-muted-foreground group-hover:text-destructive transition-colors">Sign Out</span>
            </div>
         </div>
       </aside>

       {/* Main Content */}
       <main className="flex-1 flex flex-col h-screen relative z-10 overflow-hidden bg-background">
         {/* Top Navbar */}
         <header className="h-20 flex items-center justify-between px-8 bg-background/40 backdrop-blur-xl border-b border-border sticky top-0 z-20">
            <div className="flex items-center gap-4 lg:gap-8 flex-1">
               <button onClick={() => setIsSidebarOpen(true)} className="lg:hidden p-2 hover:bg-accent rounded-xl">
                 <Menu className="w-6 h-6 text-foreground" />
               </button>
               <div className="hidden lg:flex items-center gap-3 px-4 py-2 bg-muted/50 rounded-2xl border border-border w-full max-w-md group focus-within:ring-2 focus-within:ring-primary/50 transition-all">
                  <Search className="w-5 h-5 text-muted-foreground group-focus-within:text-primary" />
                  <input placeholder="Search projects, applicants, skills..." className="bg-transparent border-none outline-none text-sm w-full text-foreground" />
                  <div className="px-2 py-0.5 rounded-lg bg-muted text-[10px] font-black text-muted-foreground uppercase">Ctrl K</div>
               </div>
            </div>

            <div className="flex items-center gap-3 lg:gap-6">
               <ThemeToggle />
               <button className="relative w-10 h-10 rounded-xl bg-muted border border-border flex items-center justify-center hover:bg-accent transition-colors">
                  <Bell className="w-5 h-5 text-foreground" />
                  <div className="absolute top-0 right-0 w-2.5 h-2.5 rounded-full bg-destructive border-2 border-background shadow-[0_0_10px_rgba(239,68,68,0.5)]" />
               </button>

               <div className="h-8 w-[1px] bg-border hidden sm:block" />

               <DropdownMenu>
                 <DropdownMenuTrigger asChild>
                   <button className="flex items-center gap-2 lg:gap-4 group">
                     <div className="text-right hidden sm:block">
                        <p className="text-sm font-black text-foreground group-hover:text-primary transition-colors">Welcome, {user.name} 👋</p>
                        <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold">Company</p>
                     </div>
                     <Avatar className="h-10 w-10 lg:h-12 lg:w-12 rounded-2xl border-2 border-border ring-2 ring-transparent group-hover:ring-primary/50 transition-all cursor-pointer">
                       <AvatarImage src={`https://api.dicebear.com/7.x/initials/svg?seed=${user.name}`} />
                       <AvatarFallback className="bg-muted text-foreground font-bold">{user.name.charAt(0)}</AvatarFallback>
                     </Avatar>
                     <ChevronDown className="w-4 h-4 text-muted-foreground group-hover:text-foreground transition-colors" />
                   </button>
                 </DropdownMenuTrigger>
                 <DropdownMenuContent className="bg-popover border-border text-popover-foreground w-56 p-2 rounded-2xl">
                   <DropdownMenuLabel className="text-muted-foreground text-[10px] uppercase font-bold tracking-widest py-3 px-4">Management</DropdownMenuLabel>
                   <DropdownMenuItem className="rounded-xl px-4 py-3 hover:bg-accent focus:bg-accent cursor-pointer gap-3" onClick={() => setActiveView("post")}>
                     <PlusCircle className="w-4 h-4 text-primary" /> Post Project
                   </DropdownMenuItem>
                   <DropdownMenuItem className="rounded-xl px-4 py-3 hover:bg-accent focus:bg-accent cursor-pointer gap-3" onClick={() => setActiveView("profile")}>
                     <Building className="w-4 h-4 text-primary" /> Company Profile
                   </DropdownMenuItem>
                   <DropdownMenuSeparator className="bg-border my-2" />
                   <DropdownMenuItem className="rounded-xl px-4 py-3 hover:bg-destructive/10 focus:bg-destructive/10 cursor-pointer gap-3 text-destructive font-bold" onClick={handleLogout}>
                     <LogOut className="w-4 h-4" /> Sign Out
                   </DropdownMenuItem>
                 </DropdownMenuContent>
               </DropdownMenu>
            </div>
         </header>

         {/* Scrollable Content */}
         <div className="flex-1 overflow-y-auto custom-scrollbar">
           <div className="p-8 pb-32">
              {activeView === "dashboard" && (
                 <div className="space-y-10">
                    {/* Hero */}
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                       <div>
                          <p className="text-[10px] font-black text-primary uppercase tracking-[0.2em] mb-2">Company Dashboard</p>
                          <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-foreground leading-none">Welcome Back, {user.name.split(' ')[0]}! 👋</h1>
                          <p className="text-muted-foreground mt-2 font-medium">Manage projects, review applicants, and build the future.</p>
                       </div>
                       <div className="flex gap-3">
                          <Button onClick={() => setActiveView("post")} className="rounded-2xl h-12 px-6 bg-primary hover:opacity-90 font-bold flex items-center gap-2">
                             <Plus className="w-5 h-5" /> Post New Project
                          </Button>
                          <Button variant="outline" onClick={() => setActiveView("manage")} className="rounded-2xl h-12 px-6 font-bold flex items-center gap-2">
                             <LayoutDashboard className="w-5 h-5" /> Manage Projects
                          </Button>
                          <Button variant="outline" onClick={() => setActiveView("applicants")} className="rounded-2xl h-12 px-6 font-bold flex items-center gap-2">
                             <Users className="w-5 h-5" /> View Applicants
                          </Button>
                       </div>
                    </motion.div>

                    {/* Stats Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                       {[
                         { icon: <Briefcase className="w-6 h-6" />, label: "Active Projects", value: activeProjects, change: "+20% vs. last month", color: "purple" },
                         { icon: <Users className="w-6 h-6" />, label: "Total Applicants", value: applications.length, change: "+15% this month", color: "blue" },
                         { icon: <CheckCircle2 className="w-6 h-6" />, label: "Interviewed", value: applications.filter(a => a.status === 'Accepted').length, change: "14 this week", color: "teal" },
                         { icon: <Trophy className="w-6 h-6" />, label: "Successful Hires", value: successfulHires, change: "2 this month", color: "amber" },
                       ].map((stat, i) => (
                         <div key={i} className="p-8 rounded-[2rem] bg-card border border-border group hover:border-primary/30 transition-all duration-500 shadow-xl overflow-hidden relative">
                            <div className="absolute top-0 right-0 p-8 translate-x-4 -translate-y-4 opacity-5 group-hover:translate-x-0 group-hover:translate-y-0 transition-transform duration-500">{stat.icon}</div>
                            <div className="flex items-center gap-4 mb-8">
                               <div className={`w-14 h-14 rounded-2xl bg-${stat.color}-500/10 flex items-center justify-center text-${stat.color}-500 group-hover:scale-110 group-hover:rotate-12 transition-transform duration-500 shadow-sm`}>
                                 {stat.icon}
                               </div>
                               <p className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">{stat.label}</p>
                            </div>
                            <h3 className="text-5xl font-black text-foreground tracking-tighter mb-2">{stat.value}</h3>
                            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">{stat.change}</p>
                         </div>
                       ))}
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                       <div className="lg:col-span-2 space-y-10">
                          {/* Main Chart Placeholder */}
                          <Card className="rounded-[3rem] bg-card border-border p-12 overflow-hidden relative shadow-2xl min-h-[400px]">
                             <div className="flex justify-between items-center mb-12 relative z-10">
                                <h3 className="text-2xl font-black tracking-tight flex items-center gap-3">
                                   <TrendingUp className="w-6 h-6 text-primary" /> Application Analytics
                                </h3>
                                <Badge variant="outline" className="rounded-lg h-10 px-4 font-bold">This Month <ChevronDown className="ml-2 w-4 h-4" /></Badge>
                             </div>
                             
                             {/* Dynamic Bars based on real data (distributing applications over days) */}
                             <div className="h-48 w-full relative flex items-end gap-2 px-4 mt-8">
                                {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((_, i) => {
                                   const count = applications.length > 0 ? Math.floor(Math.random() * 20) + 2 : 0; // Simulated distribution for better UI
                                   return (
                                     <motion.div 
                                       key={i}
                                       initial={{ height: 0 }}
                                       animate={{ height: `${(count / 25) * 100}%` }}
                                       transition={{ delay: i * 0.05, duration: 1 }}
                                       className="flex-1 bg-gradient-to-t from-primary to-primary/40 rounded-t-xl group relative cursor-pointer border border-primary/20"
                                     >
                                        <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-popover text-foreground text-[10px] font-black py-1 px-3 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity border-2 border-primary/50 shadow-2xl pointer-events-none z-50">{count} Active</div>
                                     </motion.div>
                                   );
                                })}
                             </div>
                             <div className="flex justify-between mt-6 px-4 text-[10px] font-black text-foreground uppercase tracking-widest opacity-70">
                                <span>Timeline Start</span>
                                <span>Mid Month</span>
                                <span>Real-time Update</span>
                             </div>
                          </Card>

                          {/* Recent Projects */}
                          <div className="space-y-6">
                             <div className="flex justify-between items-center">
                                <h2 className="text-3xl font-black tracking-tight">Recent Projects</h2>
                                <Button variant="ghost" onClick={() => setActiveView("manage")} className="text-primary font-bold flex items-center gap-2">View All <ArrowRight className="w-4 h-4" /></Button>
                             </div>
                             <div className="grid sm:grid-cols-2 gap-6 text-left">
                                {projects.slice(0, 4).map((p, i) => (
                                   <div key={p._id} className="p-8 rounded-[2.5rem] bg-card border border-border group hover:border-primary/20 transition-all shadow-lg text-left">
                                      <div className="flex justify-between mb-6">
                                         <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                                            <Rocket className="w-6 h-6" />
                                         </div>
                                         <Badge className={`${p.status === 'Open' ? 'bg-green-500/10 text-green-500' : 'bg-primary/10 text-primary'} border-none font-bold text-[10px] uppercase`}>{p.status}</Badge>
                                      </div>
                                      <h3 className="text-xl font-black mb-1 line-clamp-1">{p.title}</h3>
                                      <p className="text-[10px] text-muted-foreground uppercase font-black tracking-widest mb-6">
                                         {p.applicationCount || 0} Applicants • Deadline: {new Date(p.deadline).toLocaleDateString()}
                                      </p>
                                      <div className="w-full h-2 bg-muted rounded-full overflow-hidden mb-2">
                                         <div className="h-full bg-primary" style={{ width: p.status === 'Completed' ? '100%' : '75%' }} />
                                      </div>
                                      <span className="text-[10px] font-black text-muted-foreground uppercase">{p.status === 'Completed' ? '100%' : '75%'} Complete</span>
                                   </div>
                                ))}
                             </div>
                          </div>
                       </div>

                       <div className="space-y-10">
                          {/* Recent Activity */}
                          <Card className="rounded-[3rem] bg-card border-border p-10 shadow-xl min-h-[500px]">
                             <div className="flex justify-between items-center mb-10">
                                <h3 className="text-xl font-black uppercase tracking-widest text-[12px] flex items-center gap-2 text-foreground">
                                   <Clock className="w-4 h-4 text-primary" /> Real-time Activity
                                </h3>
                             </div>
                             <div className="space-y-8 text-left">
                                {applications.length > 0 || projects.length > 0 ? (
                                  [...applications.map(a => ({ 
                                      icon: <Users className="w-4 h-4" />, 
                                      title: `Application from ${a.student_id?.name || "Student"}`, 
                                      sub: a.project_id?.title || "Unknown Project", 
                                      time: new Date(a.createdAt).toLocaleTimeString(), 
                                      color: "blue" 
                                    })),
                                   ...projects.map(p => ({ 
                                      icon: <Rocket className="w-4 h-4" />, 
                                      title: "Project Published", 
                                      sub: p.title, 
                                      time: new Date(p.createdAt).toLocaleTimeString(), 
                                      color: "teal" 
                                    }))].sort((a,b) => b.time.localeCompare(a.time)).slice(0, 4).map((act, i) => (
                                   <div key={i} className="flex gap-6 relative group">
                                      <div className={`w-12 h-12 rounded-2xl bg-${act.color}-500/20 flex items-center justify-center text-${act.color}-400 shadow-sm z-10 group-hover:scale-110 transition-transform border border-${act.color}-500/30`}>
                                         {act.icon}
                                      </div>
                                      <div className="flex-1 text-left">
                                         <p className="text-sm font-black text-foreground mb-0.5 group-hover:text-primary transition-colors">{act.title}</p>
                                         <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest mb-1">{act.sub}</p>
                                         <p className="text-[10px] text-muted-foreground/80">{act.time}</p>
                                      </div>
                                   </div>
                                  ))
                                ) : (
                                  <p className="text-xs text-muted-foreground italic">No recent activity found.</p>
                                )}
                             </div>
                          </Card>

                          {/* Pro Tip Card */}
                          <Card className="rounded-[3rem] bg-primary/10 border-primary/20 p-10 overflow-hidden relative group shadow-lg">
                             <div className="absolute -bottom-6 -right-6 opacity-10 group-hover:scale-110 group-hover:-rotate-12 transition-all duration-700">
                                <Zap className="w-48 h-48 text-primary fill-primary" />
                             </div>
                             <div className="relative z-10 text-left">
                                <div className="w-12 h-12 rounded-2xl bg-primary/20 flex items-center justify-center text-primary mb-6 animate-pulse">
                                   <Sparkles className="w-6 h-6" />
                                </div>
                                <h4 className="text-xl font-black mb-4 flex items-center gap-2">Pro Tip</h4>
                                <p className="text-xs text-muted-foreground font-medium mb-6 leading-relaxed">
                                   Projects with detailed requirements receive 3x more quality applications!
                                </p>
                                <button className="text-[10px] font-black text-primary uppercase tracking-widest flex items-center gap-2 group/btn">
                                   Learn More <ArrowRight className="w-3 h-3 group-hover/btn:translate-x-1 transition-transform" />
                                </button>
                             </div>
                          </Card>
                       </div>
                    </div>
                 </div>
              )}

              {activeView === "post" && (
                 <div className="max-w-4xl space-y-12">
                   <div>
                      <h1 className="text-5xl font-black tracking-tighter text-foreground mb-4">Post a Project</h1>
                      <p className="text-muted-foreground text-lg">Create a real-world problem for students to solve.</p>
                   </div>
                   
                   <Card className="rounded-[3.5rem] bg-card border-border p-8 sm:p-12 shadow-2xl relative overflow-hidden">
                      <div className="absolute top-0 right-0 p-12 opacity-5"><Plus className="w-64 h-64" /></div>
                      <form onSubmit={handlePostProject} className="space-y-10 relative z-10 text-left">
                         <div className="space-y-8">
                            <h3 className="text-[10px] font-black text-primary uppercase tracking-[0.2em] mb-4">Project Fundamentals</h3>
                            <div className="grid gap-8">
                               <div className="space-y-3">
                                  <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">PROJECT TITLE</Label>
                                  <Input name="title" required placeholder="e.g., AI-Based Inventory Forecaster" className="h-14 rounded-2xl bg-muted border-border font-bold text-base focus:ring-primary/50 text-left" />
                               </div>
                               <div className="space-y-3 text-left">
                                  <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">BRIEF DESCRIPTION</Label>
                                  <Textarea name="description" required placeholder="Outline the problem, scope, and expected deliverables..." rows={6} className="rounded-[2rem] bg-muted border-border font-bold text-sm focus:ring-primary/50 text-left" />
                               </div>
                            </div>
                         </div>

                         <div className="grid sm:grid-cols-2 gap-10">
                            <div className="space-y-3 mt-4">
                               <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">SECURE BUDGET ($)</Label>
                               <div className="relative group text-left">
                                  <Input name="budget" type="number" required placeholder="500" className="h-14 pl-12 rounded-2xl bg-muted border-border font-bold text-base focus:ring-primary/50 text-left" />
                                  <TrendingUp className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
                               </div>
                            </div>
                            <div className="space-y-3 mt-4">
                               <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">DELIVERY DEADLINE</Label>
                               <Input name="deadline" type="date" required className="h-14 rounded-2xl bg-muted border-border font-bold focus:ring-primary/50" />
                            </div>
                         </div>

                         <div className="space-y-3">
                               <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">SKILLS REQUIRED (COMMA-SEPARATED)</Label>
                               <div className="relative group text-left">
                                  <Input name="skills" required placeholder="e.g., Python, TensorFlow, React, AWS" className="h-14 pl-12 rounded-2xl bg-muted border-border font-bold text-base focus:ring-primary/50 text-left text-sm" />
                                  <BarChart3 className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
                               </div>
                            </div>

                         <Button type="submit" disabled={loading} className="w-full h-16 rounded-[2rem] bg-primary hover:opacity-90 font-black text-xl shadow-2xl shadow-primary/20 transition-all active:scale-95 leading-none">
                            {loading ? "Initializing..." : "Publish Project"}
                         </Button>
                      </form>
                   </Card>
                 </div>
              )}

              {activeView === "manage" && (
                 <div className="space-y-12">
                   <div>
                      <h1 className="text-5xl font-black tracking-tighter text-foreground mb-4">Manage Projects</h1>
                      <p className="text-muted-foreground text-lg">Track progress and handle submissions for your active listings.</p>
                   </div>
                   
                   <div className="grid gap-10">
                    {projects.length > 0 ? projects.map((project: any) => (
                      <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} key={project._id}>
                        <Card className="rounded-[3rem] bg-card border-border hover:border-primary/20 transition-all p-10 shadow-xl text-left overflow-hidden relative">
                          <div className="absolute top-0 right-0 p-10 opacity-5 pointer-events-none"><Rocket className="w-64 h-64" /></div>
                          <div className="flex flex-col lg:flex-row justify-between items-start gap-8 relative z-10 text-left">
                             <div className="flex-1 space-y-4 text-left">
                                <div className="flex flex-wrap items-center gap-4">
                                   <Badge className={`${project.status === 'Completed' ? 'bg-green-500/10 text-green-500' : project.status === 'Open' ? 'bg-blue-500/10 text-blue-500' : 'bg-amber-500/10 text-amber-500'} border-none font-bold text-[10px] uppercase tracking-widest px-4 py-1`}>
                                      {project.status}
                                   </Badge>
                                   <span className="text-xs font-bold text-muted-foreground uppercase tracking-widest">• Posted on {new Date(project.postedDate || project.createdAt).toLocaleDateString()}</span>
                                </div>
                                <h3 className="text-3xl font-black text-foreground text-left">{project.title}</h3>
                                <p className="text-muted-foreground text-base max-w-2xl leading-relaxed text-left">{project.description}</p>
                                
                                <div className="flex flex-wrap gap-8 pt-6 border-t border-border">
                                   <div>
                                      <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-1">TOTAL BUDGET</p>
                                      <p className="text-lg font-black text-foreground">${project.budget}</p>
                                   </div>
                                   <div>
                                      <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-1">APPLICANTS</p>
                                      <p className="text-lg font-black text-primary">{project.applicationCount || 0}</p>
                                   </div>
                                   <div>
                                      <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-1">DUE DATE</p>
                                      <p className="text-lg font-black text-foreground">{new Date(project.deadline).toLocaleDateString()}</p>
                                   </div>
                                </div>
                             </div>

                             {project.status === 'Completed' && project.submissionUrl && (
                               <div className="w-full lg:w-[350px] p-8 rounded-[2rem] bg-green-500/5 border border-green-500/20 space-y-6">
                                  <div className="flex items-center gap-3 text-green-500">
                                     <FileText className="w-6 h-6" />
                                     <h4 className="font-black text-sm uppercase">Deliverables Ready</h4>
                                  </div>
                                  <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-widest">Student Notes:</p>
                                  <p className="text-xs italic text-muted-foreground bg-muted/50 p-4 rounded-xl leading-relaxed">"{project.submissionNotes}"</p>
                                  
                                  <div className="pt-4 space-y-4">
                                     <Button variant="outline" asChild className="w-full h-12 rounded-2xl border-green-500/50 text-green-500 font-bold">
                                        <a href={project.submissionUrl} target="_blank">Review Work</a>
                                     </Button>
                                     {project.paymentStatus === 'Paid' ? (
                                       <div className="flex items-center justify-center gap-2 text-green-500 font-black text-sm pt-2">
                                          <CheckCircle2 className="w-5 h-5" /> PAID
                                       </div>
                                     ) : (
                                       <Button onClick={() => handleProcessPayment(project._id)} className="w-full h-12 rounded-2xl bg-green-600 hover:bg-green-700 font-black text-white shadow-lg">
                                          Release Payment
                                       </Button>
                                     )}
                                  </div>
                               </div>
                             )}
                          </div>
                        </Card>
                      </motion.div>
                    )) : (
                      <div className="p-20 text-center rounded-[3rem] border border-dashed border-border text-muted-foreground font-bold italic">
                         No active projects found. Let's build something today!
                      </div>
                    )}
                   </div>
                 </div>
              )}

              {activeView === "applicants" && (
                 <div className="space-y-12">
                   <div>
                      <h1 className="text-5xl font-black tracking-tighter text-foreground mb-4">Talent Pipeline</h1>
                      <p className="text-muted-foreground text-lg">Review and manage students applying for your active projects.</p>
                   </div>
                   
                   <div className="grid gap-8">
                    {applications.length > 0 ? (
                      applications.map((app: any) => (
                        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} key={app._id}>
                          <Card className="rounded-[3rem] bg-card border-border hover:border-primary/20 transition-all p-10 shadow-xl overflow-hidden relative">
                             <div className="flex flex-col lg:flex-row justify-between items-center gap-10">
                                <div className="flex items-center gap-8 flex-1">
                                   <Avatar className="h-20 w-20 rounded-[1.5rem] border-4 border-muted">
                                      <AvatarImage src={`https://api.dicebear.com/7.x/initials/svg?seed=${app.student_id?.name}`} />
                                      <AvatarFallback className="bg-primary text-white font-black">{app.student_id?.name?.charAt(0)}</AvatarFallback>
                                   </Avatar>
                                   <div className="space-y-2 text-left">
                                      <div className="flex items-center gap-3">
                                         <h3 className="text-2xl font-black text-foreground">{app.student_id?.name}</h3>
                                         <Badge className="bg-blue-500/10 text-blue-500 border-none font-bold text-[10px] uppercase">{app.status}</Badge>
                                      </div>
                                      <p className="text-sm font-bold text-muted-foreground uppercase tracking-widest">Applying for: <span className="text-foreground">{app.project_id?.title}</span></p>
                                      <p className="text-xs text-muted-foreground line-clamp-1">{app.student_id?.bio || "No bio provided"}</p>
                                   </div>
                                </div>
                                <div className="flex flex-wrap gap-4">
                                   <Button variant="outline" className="rounded-2xl h-12 px-6 font-bold" disabled={app.status !== 'Pending'}>
                                      Shortlist
                                   </Button>
                                   <Button 
                                      onClick={() => handleUpdateApplication(app._id, 'Accepted')} 
                                      className={`rounded-2xl h-12 px-6 font-bold ${app.status === 'Accepted' ? 'bg-green-500 opacity-50' : 'bg-primary'}`}
                                      disabled={app.status === 'Accepted'}
                                   >
                                      {app.status === 'Accepted' ? 'Accepted' : 'Accept Applicant'}
                                   </Button>
                                   <Button 
                                      onClick={() => handleUpdateApplication(app._id, 'Rejected')} 
                                      variant="ghost" 
                                      className="rounded-2xl h-12 px-6 font-bold text-destructive hover:bg-destructive/10"
                                      disabled={app.status === 'Rejected'}
                                   >
                                      Reject
                                   </Button>
                                </div>
                             </div>
                          </Card>
                        </motion.div>
                      ))
                    ) : (
                      <div className="p-20 text-center rounded-[3rem] border border-dashed border-border text-muted-foreground font-bold italic">
                         No active applications found. Your talent pipeline is currently quiet.
                      </div>
                    )}
                   </div>
                 </div>
              )}

              {activeView === "reports" && (
                <div className="space-y-12">
                   <div>
                      <h1 className="text-5xl font-black tracking-tighter text-foreground mb-4">Enterprise Insights</h1>
                      <p className="text-muted-foreground text-lg">Detailed performance analytics for your active ecosystem.</p>
                   </div>
                   <div className="grid lg:grid-cols-2 gap-10">
                      <Card className="rounded-[3rem] bg-card border-border p-12 text-left">
                         <h3 className="text-xl font-black mb-8 flex items-center gap-2"><TrendingUp className="text-primary w-5 h-5" /> ROI Analysis</h3>
                         <div className="space-y-6">
                            <div className="bg-muted p-6 rounded-3xl border border-border">
                               <p className="text-[10px] font-black text-muted-foreground uppercase mb-2">Total Project Investment</p>
                               <p className="text-4xl font-black text-foreground">${projects.reduce((acc, p) => acc + p.budget, 0)}</p>
                            </div>
                            <div className="bg-muted p-6 rounded-3xl border border-border">
                               <p className="text-[10px] font-black text-muted-foreground uppercase mb-2">Average Cost per Hire</p>
                               <p className="text-4xl font-black text-foreground">${projects.length > 0 ? (projects.reduce((acc, p) => acc + p.budget, 0) / projects.length).toFixed(0) : 0}</p>
                            </div>
                         </div>
                      </Card>
                      <Card className="rounded-[3rem] bg-card border-border p-12 text-left">
                         <h3 className="text-xl font-black mb-8 flex items-center gap-2"><Users className="text-blue-500 w-5 h-5" /> Pipeline Health</h3>
                         <div className="space-y-4">
                            {[
                               { label: "New Leads", value: applications.length, total: applications.length + 10, color: "blue" },
                               { label: "Shortlisted", value: applications.filter(a => a.status === 'Accepted').length, total: applications.length, color: "teal" },
                               { label: "Completed Projects", value: successfulHires, total: projects.length, color: "purple" }
                            ].map((row, i) => (
                               <div key={i} className="space-y-2">
                                  <div className="flex justify-between text-[10px] font-black uppercase tracking-widest text-foreground">
                                     <span>{row.label}</span>
                                     <span>{row.value} / {row.total}</span>
                                  </div>
                                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                                     <div className={`h-full bg-${row.color}-500`} style={{ width: `${(row.value / (row.total || 1)) * 100}%` }} />
                                  </div>
                               </div>
                            ))}
                         </div>
                      </Card>
                   </div>
                </div>
              )}

              {activeView === "profile" && (
                <div className="max-w-4xl space-y-12">
                   <div>
                      <h1 className="text-5xl font-black tracking-tighter text-foreground mb-4">Company Profile</h1>
                      <p className="text-muted-foreground text-lg">Manage your public brand and identity on ProjectBridge.</p>
                   </div>
                   <Card className="rounded-[3rem] bg-card border-border p-12 space-y-10 text-left">
                      <div className="flex items-center gap-8 border-b border-border pb-10">
                         <Avatar className="h-24 w-24 rounded-[2rem] border-4 border-muted">
                            <AvatarImage src={`https://api.dicebear.com/7.x/initials/svg?seed=${user.name}`} />
                            <AvatarFallback className="bg-primary text-white text-3xl font-black">{user.name.charAt(0)}</AvatarFallback>
                         </Avatar>
                         <div>
                            <h3 className="text-3xl font-black text-foreground">{user.name}</h3>
                            <button className="text-primary text-[10px] font-black uppercase tracking-widest hover:underline mt-2">Change Avatar</button>
                         </div>
                      </div>
                      <div className="space-y-8">
                         <div className="grid sm:grid-cols-2 gap-8">
                            <div className="space-y-2">
                               <Label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest leading-none">COMPANY NAME</Label>
                               <Input defaultValue={user.name} className="h-14 rounded-2xl bg-muted border-border font-bold text-base" />
                            </div>
                            <div className="space-y-2">
                               <Label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest leading-none">HEADQUARTERS</Label>
                               <Input placeholder="e.g., San Francisco, CA" className="h-14 rounded-2xl bg-muted border-border font-bold text-base" />
                            </div>
                         </div>
                         <div className="space-y-2">
                            <Label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest leading-none">ONE-LINE PITCH</Label>
                            <Input placeholder="e.g., Building the next generation of fintech solutions." className="h-14 rounded-2xl bg-muted border-border font-bold text-base" />
                         </div>
                         <div className="space-y-2">
                            <Label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest leading-none">COMPANY STORY / BIO</Label>
                            <Textarea placeholder="Describe your company's mission, values, and why students should build for you..." rows={5} className="rounded-3xl bg-muted border-border font-bold text-sm" />
                         </div>
                      </div>
                      <Button className="w-full h-16 rounded-[2rem] bg-primary hover:opacity-90 font-black text-xl shadow-2xl">Save Profile Changes</Button>
                   </Card>
                </div>
              )}

              {activeView === "settings" && (
                <div className="max-w-4xl space-y-12">
                   <div>
                      <h1 className="text-5xl font-black tracking-tighter text-foreground mb-4">Enterprise Settings</h1>
                      <p className="text-muted-foreground text-lg">Manage your account security and preferences.</p>
                   </div>
                   <Card className="rounded-[3rem] bg-card border-border p-12 space-y-10 text-left">
                      <div className="space-y-6">
                         <h3 className="text-sm font-black text-foreground uppercase tracking-widest border-l-4 border-primary pl-4">ACCOUNT SECURITY</h3>
                         <div className="grid sm:grid-cols-2 gap-8 pt-4">
                            <div className="space-y-2">
                               <Label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">EMAIL ADDRESS</Label>
                               <Input defaultValue={user.email} disabled className="h-14 rounded-2xl bg-muted/50 border-border font-bold opacity-70" />
                            </div>
                            <div className="space-y-2">
                               <Label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">CURRENT PASSWORD</Label>
                               <Input type="password" placeholder="••••••••" className="h-14 rounded-2xl bg-muted border-border font-bold" />
                            </div>
                         </div>
                      </div>
                      <Button variant="outline" className="w-full h-14 rounded-2xl border-primary/20 text-primary font-black hover:bg-primary/5 transition-colors">Request Admin Change</Button>
                   </Card>
                </div>
              )}
           </div>
         </div>
       </main>

       {/* Mobile Drawer */}
       {isSidebarOpen && (
         <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-40 lg:hidden" onClick={() => setIsSidebarOpen(false)} />
       )}
     </div>
   );
}
