"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { 
  LogOut, User as UserIcon, Briefcase, MessagesSquare, MessageCircle, 
  Search, Bell, LayoutDashboard, Compass, Send, Users, 
  Bookmark, Award, Star, Settings, ShieldCheck, Rocket, 
  Clock, CheckCircle, TrendingUp, HelpCircle, Menu, X, ChevronDown, Sparkles, Zap, ArrowRight, Quote
} from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import ChatWindow from "@/components/ChatWindow";
import { Progress } from "@/components/ui/progress";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { io } from "socket.io-client";
const socket = io("http://localhost:5000");
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuLabel, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";

export default function StudentDashboard() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [projects, setProjects] = useState<any[]>([]);
  const [myApplications, setMyApplications] = useState<any[]>([]);
  const [mentors, setMentors] = useState<any[]>([]);
  const [mentorRequests, setMentorRequests] = useState<any[]>([]);
  const [activeChat, setActiveChat] = useState<any>(null);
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
    if (parsed.role !== "Student") {
      router.push(`/dashboard/${parsed.role.toLowerCase()}`);
      return;
    }
    
    setUser(parsed);
    fetchProjects();
    fetchMentors();
    fetchMyApplications(token);
    fetchMentorRequests(token);

    // Socket listeners for real-time updates
    socket.emit("join_chat", parsed.id || parsed._id);
    socket.on("receive_message", (data: any) => {
       if (activeChat?._id !== data.sender_id) {
          toast.success(`New message from mentor!`, {
             description: data.content.substring(0, 50) + "...",
             action: {
                label: "View Chat",
                onClick: () => {
                   setActiveView("mentors");
                   // We need to find the mentor object to set active chat
                   // For now just notify
                }
             }
          });
       }
    });

    return () => {
       socket.off("receive_message");
    };
  }, [activeChat]);

  const fetchMentorRequests = async (token: string) => {
    try {
      const res = await fetch("http://localhost:5000/api/mentors/my-requests", {
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (!res.ok) return;
      const data = await res.json();
      if (data.success) {
        setMentorRequests(data.data);
      }
    } catch (e) {
      console.error("Failed to fetch mentor requests");
    }
  };

  const fetchMyApplications = async (token: string) => {
    try {
      const res = await fetch("http://localhost:5000/api/applications", {
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (!res.ok) return;
      const data = await res.json();
      if (data.success) {
        setMyApplications(data.data);
      }
    } catch (error) {
      console.error("Failed to fetch applications");
    }
  };

  const fetchProjects = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/projects");
      if (!res.ok) return;
      const data = await res.json();
      if (data.success) {
        setProjects(data.data);
      }
    } catch (error) {
      console.error("Failed to fetch projects");
    }
  };

  const fetchMentors = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/mentors");
      if (!res.ok) return;
      const data = await res.json();
      if (data.success) {
        setMentors(data.data);
      }
    } catch (error) {
      console.error("Failed to fetch mentors");
    }
  };

  const handleWorkSubmission = async (e: React.FormEvent<HTMLFormElement>, projectId: string) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const submissionUrl = formData.get("submissionUrl") as string;
    const submissionNotes = formData.get("submissionNotes") as string;

    try {
       const res = await fetch(`http://localhost:5000/api/projects/${projectId}/submit`, {
          method: "PATCH",
          headers: {
             "Content-Type": "application/json",
             "Authorization": `Bearer ${localStorage.getItem("token")}`
          },
          body: JSON.stringify({ submissionUrl, submissionNotes })
       });
       const data = await res.json();
       if (data.success) {
          toast.success("Work submitted successfully!");
          setActiveView("applications");
          fetchMyApplications(localStorage.getItem("token") || "");
       } else {
          toast.error(data.message || "Submission failed");
       }
    } catch (error) {
       toast.error("Error submitting work");
    }
  };

  const handleRequestMentor = async (mentorId: string) => {
    const token = localStorage.getItem("token");
    try {
      const res = await fetch("http://localhost:5000/api/mentors/request", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ mentor_id: mentorId, message: "I would like to request your mentorship." })
      });
      const data = await res.json();
      if (data.success) {
        toast.success("Mentorship request sent successfully!");
        fetchMentorRequests(token || ""); // refresh status
      } else {
        toast.error(data.message || "Failed to send request");
      }
    } catch (e) {
      toast.error("Error sending mentor request");
    }
  };

  const handleApply = async (projectId: string) => {
    const token = localStorage.getItem("token");
    try {
      const res = await fetch("http://localhost:5000/api/applications", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ project_id: projectId, coverLetter: "I am interested in this project." })
      });
      const data = await res.json();
      if (data.success) {
        toast.success("Successfully applied!");
      } else {
        toast.error(data.message || "Failed to apply");
      }
    } catch (e) {
      toast.error("Error applying to project");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    router.push("/");
  };

  const handleSubmitWork = async (e: React.FormEvent<HTMLFormElement>, projectId: string) => {
    e.preventDefault();
    const token = localStorage.getItem("token");
    const formData = new FormData(e.currentTarget);
    const submissionUrl = formData.get("submissionUrl") as string;
    const submissionNotes = formData.get("submissionNotes") as string;
    
    try {
      const res = await fetch(`http://localhost:5000/api/projects/${projectId}/submit`, {
        method: "PATCH",
        headers: {
           "Content-Type": "application/json",
           "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ submissionUrl, submissionNotes })
      });
      const data = await res.json();
      if (data.success) {
        toast.success("Work submitted securely to the company!");
        fetchMyApplications(token || ""); // refresh
      } else {
        toast.error(data.message || "Failed to submit work");
      }
    } catch (err) {
      toast.error("Error submitting work");
    }
  };

  if (!user) return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background text-foreground flex font-sans overflow-hidden relative">
      {/* Sidebar - Desktop */}
      <aside className={`
        fixed lg:static inset-y-0 left-0 z-50 w-72 flex flex-col bg-card/80 backdrop-blur-2xl border-r border-border transition-transform duration-300 transform
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        <div className="p-8 flex items-center justify-between">
           <Link href="/" className="flex items-center gap-3 text-2xl font-black bg-clip-text text-transparent bg-gradient-to-r from-teal-400 to-purple-600">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-teal-500 to-purple-600 flex items-center justify-center shadow-lg">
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
             { icon: <Compass className="w-5 h-5" />, label: "Explore Projects", id: "explore" },
             { icon: <Send className="w-5 h-5" />, label: "My Applications", id: "applications" },
             { icon: <Users className="w-5 h-5" />, label: "Mentors", id: "mentors" },
             { icon: <MessagesSquare className="w-5 h-5" />, label: "Messages", id: "messages" },
             { icon: <Bookmark className="w-5 h-5" />, label: "Saved Projects", id: "saved" },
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
              <p className="px-4 text-[10px] font-black text-muted-foreground tracking-[0.2em] uppercase mb-4">Account</p>
              {[
                { icon: <TrendingUp className="w-5 h-5" />, label: "Skill Progress", id: "skills" },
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
           <div className="p-6 rounded-3xl bg-gradient-to-br from-teal-500/10 to-blue-500/10 border border-border relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-4 translate-x-4 -translate-y-4 group-hover:translate-x-0 group-hover:translate-y-0 transition-transform duration-500">
                 <Rocket className="w-12 h-12 text-teal-400/20" />
              </div>
              <div className="relative z-10">
                 <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-teal-500 to-blue-600 flex items-center justify-center mb-4 shadow-xl shadow-teal-500/20">
                    <Award className="text-white w-6 h-6" />
                 </div>
                 <p className="font-bold text-foreground text-sm mb-1">Complete Your Profile</p>
                 <p className="text-[10px] text-muted-foreground mb-4 leading-tight">Add skills & resume to get better projects.</p>
                 <div className="h-2 bg-muted rounded-full mb-4 overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-teal-400 to-blue-500 rounded-full w-[65%]" />
                 </div>
                 <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest leading-none block mb-4">65% Complete</span>
                 <Button onClick={() => setActiveView("settings")} className="w-full h-10 rounded-xl bg-primary hover:opacity-90 text-primary-foreground text-xs font-bold shadow-lg">Update Profile</Button>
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
                 <input placeholder="Search projects, mentors, skills..." className="bg-transparent border-none outline-none text-sm w-full text-foreground" />
                 <div className="px-2 py-0.5 rounded-lg bg-muted text-[10px] font-black text-muted-foreground uppercase">Ctrl K</div>
              </div>
           </div>

           <div className="flex items-center gap-3 lg:gap-6">
              <ThemeToggle />
              <button className="relative w-10 h-10 rounded-xl bg-muted/50 border border-border flex items-center justify-center hover:bg-muted transition-colors">
                 <Bell className="w-5 h-5 text-muted-foreground" />
                 <div className="absolute top-0 right-0 w-2.5 h-2.5 rounded-full bg-destructive border-2 border-background shadow-[0_0_10px_rgba(239,68,68,0.5)]" />
              </button>

              <div className="h-8 w-[1px] bg-border hidden sm:block" />

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="flex items-center gap-2 lg:gap-4 group">
                    <div className="text-right hidden sm:block">
                       <p className="text-sm font-black text-foreground group-hover:text-primary transition-colors">Welcome, {user.name} 👋</p>
                       <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold">Student</p>
                    </div>
                    <Avatar className="h-10 w-10 lg:h-12 lg:w-12 rounded-2xl border-2 border-border ring-2 ring-transparent group-hover:ring-primary/50 transition-all cursor-pointer">
                      <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user.name}`} />
                      <AvatarFallback className="bg-muted text-foreground font-bold">{user.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <ChevronDown className="w-4 h-4 text-muted-foreground group-hover:text-foreground transition-colors" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="bg-popover border-border text-popover-foreground w-56 p-2 rounded-2xl">
                  <DropdownMenuLabel className="text-muted-foreground text-[10px] uppercase font-bold tracking-widest py-3 px-4">My Account</DropdownMenuLabel>
                  <DropdownMenuItem className="rounded-xl px-4 py-3 hover:bg-accent focus:bg-accent cursor-pointer gap-3" onClick={() => setActiveView("settings")}>
                    <UserIcon className="w-4 h-4 text-primary" /> Profile Settings
                  </DropdownMenuItem>
                  <DropdownMenuSeparator className="bg-border my-2" />
                  <DropdownMenuItem className="rounded-xl px-4 py-3 hover:bg-destructive/10 focus:bg-destructive/10 cursor-pointer gap-3 text-destructive font-bold" onClick={handleLogout}>
                    <LogOut className="w-4 h-4" /> Sign Out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
           </div>
        </header>

        {/* Scrollable Content Area */}
        <div className="flex-1 overflow-y-auto custom-scrollbar">
          <div className="p-8 pb-32">
             {activeView === "dashboard" && (
                <div className="space-y-10">
                   {/* Hero Section */}
                   <motion.div 
                     initial={{ opacity: 0, y: 20 }}
                     animate={{ opacity: 1, y: 0 }}
                     className="relative p-8 lg:p-12 rounded-[2rem] lg:rounded-[3rem] bg-card border border-border overflow-hidden group min-h-[320px] flex items-center shadow-2xl"
                   >
                      <div className="absolute -top-1/2 -right-1/4 w-[600px] h-[600px] bg-primary/10 rounded-full blur-[120px] animate-pulse" />
                      <div className="absolute -bottom-1/2 -left-1/4 w-[600px] h-[600px] bg-purple-600/10 rounded-full blur-[120px] animate-pulse delay-700" />
                      
                      <div className="relative z-10 w-full lg:w-2/3">
                         <Badge className="bg-primary/10 text-primary border-none px-4 py-1.5 rounded-full font-bold tracking-widest uppercase text-[10px] mb-6 shadow-sm">Overiew</Badge>
                         <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black tracking-tighter text-foreground leading-[1] mb-8">
                            Hello {user.name.split(' ')[0]}! 👋 <br />
                            <span className="bg-clip-text text-transparent bg-gradient-to-r from-teal-400 via-purple-400 to-indigo-400">Ready to Build Something Amazing?</span>
                         </h1>
                         <p className="text-muted-foreground text-lg font-medium max-w-xl leading-relaxed">
                            Discover opportunities, apply to projects, and accelerate your career journey today.
                         </p>
                      </div>

                      <div className="hidden lg:flex relative z-10 w-1/3 flex-col justify-center items-end text-right">
                         <div className="p-8 rounded-[2.5rem] bg-accent/40 border border-border backdrop-blur-3xl max-w-[280px]">
                            <div className="text-purple-400 mb-4 opacity-50 flex justify-end"><Quote className="w-10 h-10 fill-purple-400" /></div>
                            <p className="text-sm italic font-medium text-foreground mb-4">"The best way to predict the future is to create it."</p>
                            <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">— Peter Drucker</p>
                         </div>
                      </div>
                   </motion.div>

                   {/* Stats Grid */}
                   <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                      {[
                        { icon: <Briefcase className="w-6 h-6" />, label: "Available Projects", value: projects.length, change: "+12%", color: "teal", sub: "from last week" },
                        { icon: <Send className="w-6 h-6" />, label: "Applications Sent", value: myApplications.length, change: "3 pending", color: "blue", sub: "review" },
                        { icon: <Star className="w-6 h-6" />, label: "Skills Completed", value: "68%", change: "", color: "purple", isProgress: true },
                        { icon: <Award className="w-6 h-6" />, label: "Achievements", value: "12", change: "2 new", color: "indigo", sub: "badges" },
                      ].map((stat, i) => (
                        <motion.div 
                          key={i} 
                          className="p-8 rounded-[2rem] bg-card border border-border group hover:border-primary/30 transition-all duration-500 shadow-xl"
                        >
                           <div className="flex items-center gap-4 mb-8">
                              <div className="w-14 h-14 rounded-2xl bg-muted flex items-center justify-center text-primary group-hover:scale-110 group-hover:rotate-12 transition-transform duration-500">
                                {stat.icon}
                              </div>
                              <p className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">{stat.label}</p>
                           </div>
                           <div className="flex items-end justify-between">
                              <div>
                                 <h3 className="text-5xl font-black text-foreground tracking-tighter">{stat.value}</h3>
                                 <div className="flex items-center gap-2 mt-2">
                                    {stat.change && <span className={`text-[10px] font-bold ${stat.change.includes('+') ? 'text-teal-400' : 'text-muted-foreground'} uppercase tracking-widest`}>{stat.change}</span>}
                                    {stat.sub && <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">{stat.sub}</span>}
                                 </div>
                              </div>
                              {stat.isProgress && (
                                <div className="w-24 h-2 bg-muted rounded-full overflow-hidden">
                                  <div className="h-full bg-purple-500" style={{ width: '68%' }} />
                                </div>
                              )}
                           </div>
                        </motion.div>
                      ))}
                   </div>
                   
                   <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                      <div className="lg:col-span-2 space-y-8">
                         <div className="flex items-center justify-between">
                            <h2 className="text-3xl font-black text-foreground tracking-tight">Recommended for You</h2>
                            <Button variant="ghost" onClick={() => setActiveView("explore")} className="text-primary font-bold flex items-center gap-2">
                               Explore All <ArrowRight className="w-4 h-4" />
                            </Button>
                         </div>
                         <div className="space-y-6">
                            {projects.length > 0 ? projects.slice(0, 3).map((project, i) => (
                               <div key={project._id} className="p-6 rounded-[2rem] bg-card border border-border hover:border-primary/20 transition-all group lg:flex gap-6">
                                  <div className="w-20 h-20 rounded-3xl bg-primary/10 flex items-center justify-center mb-4 lg:mb-0">
                                     <Rocket className="w-10 h-10 text-primary" />
                                  </div>
                                  <div className="flex-1 space-y-2">
                                     <div className="flex justify-between items-start">
                                        <h3 className="text-xl font-black text-foreground leading-tight">{project.title}</h3>
                                        <Badge className="bg-primary/5 text-primary border-none">95% Match</Badge>
                                     </div>
                                     <p className="text-sm text-muted-foreground line-clamp-2">{project.description}</p>
                                     <div className="flex items-center gap-4 pt-2">
                                        <span className="text-xs font-bold text-foreground">${project.budget}</span>
                                        <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">Fixed Milestone</span>
                                     </div>
                                  </div>
                               </div>
                            )) : (
                               <p className="text-muted-foreground italic">Updating recommendations...</p>
                            )}
                         </div>
                      </div>
                      <div className="space-y-8">
                         <div className="p-8 rounded-[2.5rem] bg-card border border-border shadow-lg">
                            <h3 className="text-xs font-black text-muted-foreground uppercase tracking-[0.2em] mb-6 flex items-center gap-2"><Clock className="w-4 h-4 text-primary" /> Deadlines</h3>
                            <div className="space-y-6">
                               {myApplications.filter(app => app.status !== 'Rejected').slice(0, 3).map((app, i) => {
                                  const deadline = app.project_id?.deadline;
                                  const daysLeft = deadline ? Math.ceil((new Date(deadline).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)) : 0;
                                  const color = daysLeft < 3 ? "red" : daysLeft < 7 ? "yellow" : "teal";
                                  return { title: app.project_id?.title || "Project", days: daysLeft > 0 ? `${daysLeft} days left` : daysLeft === 0 ? "Deadline Today" : "Expired", color };
                                }).map((d, i) => (
                                 <div key={i} className="flex gap-4">
                                    <div className={`w-1 h-10 rounded-full bg-${d.color}-500`} />
                                    <div>
                                       <p className="text-sm font-black text-foreground">{d.title}</p>
                                       <p className={`text-[10px] font-bold text-${d.color}-500 uppercase`}>{d.days}</p>
                                    </div>
                                 </div>
                               ))}
                            </div>
                         </div>
                      </div>
                   </div>
                </div>
             )}

             {activeView === "explore" && (
                <div className="space-y-8">
                   <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                      <div>
                         <h1 className="text-4xl font-black tracking-tight text-foreground">Explore Projects</h1>
                         <p className="text-muted-foreground font-medium">Find your next big opportunity</p>
                      </div>
                      <div className="flex gap-2 w-full sm:w-auto">
                         <Button variant="outline" className="rounded-xl flex-1 sm:flex-none">Filters</Button>
                         <Button className="rounded-xl flex-1 sm:flex-none">Search Map</Button>
                      </div>
                   </div>

                   <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {projects.length > 0 ? projects.map((project: any) => (
                        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} key={project._id} className="group">
                          <Card className="h-full flex flex-col rounded-[2.5rem] bg-card border-border hover:border-primary/30 transition-all duration-500 overflow-hidden shadow-lg">
                            <div className="h-32 bg-muted relative overflow-hidden">
                               <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-purple-600/20" />
                               <div className="absolute top-4 right-4"><Badge className="bg-background/50 backdrop-blur-md text-foreground border-none font-bold">${project.budget}</Badge></div>
                            </div>
                            <CardHeader className="pt-8">
                              <CardTitle className="text-xl font-black group-hover:text-primary transition-colors">{project.title}</CardTitle>
                              <CardDescription className="line-clamp-2 text-xs">{project.description}</CardDescription>
                            </CardHeader>
                            <CardContent className="flex-1 space-y-4">
                              <div className="flex flex-wrap gap-2">
                                {project.skillsRequired.map((skill: string, i: number) => (
                                  <Badge key={i} variant="secondary" className="px-2 py-0.5 text-[10px] font-bold rounded-lg uppercase tracking-wider">
                                    {skill}
                                  </Badge>
                                ))}
                              </div>
                            </CardContent>
                            <CardFooter className="pb-8">
                              <Button className="w-full h-12 rounded-2xl bg-primary hover:opacity-90 font-black" onClick={() => handleApply(project._id)}>
                                Apply Now <ArrowRight className="ml-2 w-4 h-4" />
                              </Button>
                            </CardFooter>
                          </Card>
                        </motion.div>
                      )) : (
                        <p className="text-muted-foreground col-span-full py-20 text-center italic">No projects available right now...</p>
                      )}
                   </div>
                </div>
             )}

             {activeView === "applications" && (
                <div className="space-y-8">
                   <h1 className="text-4xl font-black tracking-tight text-foreground">My Applications</h1>
                   <div className="grid gap-6">
                      {myApplications.length > 0 ? myApplications.map((app: any) => (
                        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} key={app._id}>
                          <Card className="rounded-[2rem] bg-card border-border hover:border-primary/30 transition-all overflow-hidden p-8 flex flex-col lg:flex-row gap-8 items-start lg:items-center">
                            <div className="flex-1 space-y-2">
                               <div className="flex items-center gap-3">
                                  <h3 className="text-2xl font-black text-foreground">{app.project_id?.title || "Unknown Project"}</h3>
                                  <Badge className={app.status === 'Accepted' ? 'bg-green-500/10 text-green-500 border-none' : app.status === 'Rejected' ? 'bg-red-500/10 text-red-500 border-none' : 'bg-yellow-500/10 text-yellow-600 border-none'}>
                                     {app.status}
                                  </Badge>
                               </div>
                               <p className="text-muted-foreground text-sm font-medium italic mb-4 line-clamp-2">" {app.coverLetter} "</p>
                               <div className="flex items-center gap-6 text-xs font-bold text-muted-foreground uppercase tracking-widest">
                                  <span className="flex items-center gap-2"><Clock className="w-3 h-3" /> Submitted on {new Date(app.createdAt).toLocaleDateString()}</span>
                                  <span className="flex items-center gap-2"><ShieldCheck className="w-3 h-3" /> Secure Review</span>
                               </div>
                            </div>
                            
                            {app.status === 'Accepted' && !app.project_id?.submissionUrl && (
                               <Button className="w-full lg:w-auto h-12 px-8 rounded-2xl bg-green-600 hover:bg-green-700 font-bold" onClick={() => setActiveView("submit-work-"+app.project_id?._id)}>Submit Deliverables</Button>
                            )}
                            
                            {app.status === 'Accepted' && app.project_id?.submissionUrl && (
                               <div className="flex items-center gap-3 bg-primary/10 px-6 py-3 rounded-2xl border border-primary/20">
                                  <CheckCircle className="w-5 h-5 text-primary" />
                                  <span className="text-sm font-black text-primary">Work Submitted</span>
                               </div>
                            )}
                          </Card>
                        </motion.div>
                      )) : (
                        <div className="py-20 text-center bg-card rounded-[2rem] border border-dashed border-border text-muted-foreground font-medium">
                           You haven't applied to any projects yet.
                        </div>
                      )}
                   </div>
                </div>
             )}

             {activeView === "mentors" && (
                <div className="space-y-8">
                   <h1 className="text-4xl font-black tracking-tight text-foreground">Expert Mentors</h1>
                   <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                      {mentors.length > 0 ? mentors.map((mentor: any) => (
                        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} key={mentor._id}>
                          <Card className="h-full flex flex-col rounded-[2.5rem] bg-card border-border hover:border-primary/20 transition-all p-8 gap-6 shadow-xl relative overflow-hidden">
                            <div className="absolute top-0 right-0 p-8 opacity-5"><Quote className="w-32 h-32 rotate-12" /></div>
                            <div className="flex items-center gap-4 relative z-10">
                               <Avatar className="h-16 w-16 rounded-2xl border-4 border-muted">
                                  <AvatarFallback className="bg-primary text-primary-foreground font-black text-xl">{mentor.name.charAt(0)}</AvatarFallback>
                               </Avatar>
                               <div>
                                  <h3 className="text-xl font-black text-foreground leading-tight">{mentor.name}</h3>
                                  <p className="text-[10px] font-black text-primary uppercase tracking-widest">{mentor.expertise?.[0] || 'Senior Engineer'}</p>
                               </div>
                            </div>
                            <p className="text-sm text-muted-foreground font-medium leading-relaxed flex-1 line-clamp-3">
                               {mentor.bio || "Guidance for your career journey. Expert in product development and engineering management."}
                            </p>
                            <div className="flex flex-wrap gap-2 pt-2">
                               {mentor.expertise?.slice(0, 3).map((exp: string, i: number) => (
                                 <Badge key={i} className="bg-muted text-muted-foreground border-none text-[9px] uppercase font-black px-2 py-0.5">{exp}</Badge>
                               ))}
                            </div>
                            <Button className="w-full h-12 rounded-2xl bg-gradient-to-r from-primary to-purple-600 hover:opacity-90 font-black text-white" onClick={() => handleRequestMentor(mentor._id)}>Connect Now</Button>
                          </Card>
                        </motion.div>
                      )) : (
                        <p className="text-center col-span-full py-20 italic">Loading mentors...</p>
                      )}
                   </div>
                </div>
             )}

             {activeView === "skills" && (
                <div className="space-y-12">
                   <div>
                      <h1 className="text-5xl font-black tracking-tighter text-foreground mb-4">Skill Intelligence</h1>
                      <p className="text-muted-foreground text-lg">Visualizing your growth across the platform ecosystem.</p>
                   </div>

                   <div className="grid lg:grid-cols-3 gap-8">
                      <Card className="lg:col-span-2 rounded-[3rem] bg-card border-border p-12 overflow-hidden relative">
                         <div className="absolute top-0 right-0 p-12 opacity-5"><TrendingUp className="w-64 h-64" /></div>
                         <h3 className="text-2xl font-black mb-12">Proficiency Matrix</h3>
                         <div className="space-y-8 relative z-10">
                            {[
                               { skill: "Frontend Engineering", level: 85, color: "teal" },
                               { skill: "System Architecture", level: 60, color: "purple" },
                               { skill: "Product Design", level: 75, color: "blue" },
                               { skill: "Backend Optimization", level: 45, color: "indigo" },
                            ].map((s, i) => (
                               <div key={i} className="space-y-3">
                                  <div className="flex justify-between items-end">
                                     <span className="text-sm font-black text-foreground">{s.skill}</span>
                                     <span className="text-xs font-bold text-muted-foreground uppercase">{s.level}% Mastered</span>
                                  </div>
                                  <div className="h-3 bg-muted rounded-full overflow-hidden">
                                     <motion.div 
                                       initial={{ width: 0 }}
                                       animate={{ width: `${s.level}%` }}
                                       transition={{ duration: 1, delay: i * 0.1 }}
                                       className={`h-full bg-${s.color}-500 rounded-full shadow-[0_0_20px_rgba(0,0,0,0.2)]`}
                                     />
                                  </div>
                               </div>
                            ))}
                         </div>
                      </Card>

                      <Card className="rounded-[3rem] bg-primary/10 border-primary/20 p-12 flex flex-col justify-center text-center">
                         <Award className="w-20 h-20 text-primary mx-auto mb-8" />
                         <h3 className="text-3xl font-black mb-4">Top 5% Rank</h3>
                         <p className="text-muted-foreground text-sm font-medium leading-relaxed">
                            You're performing better than 95% of students in Frontend Architecture. Keep building!
                         </p>
                      </Card>
                   </div>
                </div>
             )}



              {activeView.startsWith("submit-work-") && (
                 <div className="max-w-4xl space-y-12">
                   <div>
                      <h1 className="text-5xl font-black tracking-tighter text-foreground mb-4">Deliver Excellence</h1>
                      <p className="text-muted-foreground text-lg">Submit your project documentation and deliverables for review.</p>
                   </div>
                   
                   <Card className="rounded-[3rem] bg-card border-border p-12 shadow-2xl relative overflow-hidden">
                      <div className="absolute top-0 right-0 p-12 opacity-5"><Send className="w-64 h-64" /></div>
                      <form onSubmit={(e) => handleWorkSubmission(e, activeView.split("-").pop() || "")} className="space-y-10 relative z-10 text-left">
                         <div className="space-y-8">
                            <div className="space-y-3">
                               <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">DOCUMENTATION LINK (GITHUB / DOCS)</Label>
                               <Input name="submissionUrl" required placeholder="https://github.com/your-username/project-repo" className="h-14 rounded-2xl bg-muted border-border font-bold text-base focus:ring-primary/50 text-left" />
                            </div>
                            <div className="space-y-3 text-left">
                               <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">DELIVERY NOTES / SUMMARY</Label>
                               <Textarea name="submissionNotes" required placeholder="Describe what you built and how the company can review it..." rows={8} className="rounded-[2rem] bg-muted border-border font-bold text-sm focus:ring-primary/50 text-left" />
                            </div>
                         </div>

                         <div className="flex gap-4">
                            <Button type="button" variant="outline" onClick={() => setActiveView("applications")} className="h-16 rounded-2xl px-8 font-bold border-border">Cancel</Button>
                            <Button type="submit" className="flex-1 h-16 rounded-2xl bg-primary hover:opacity-90 font-black text-xl shadow-2xl shadow-primary/20 leading-none">Submit Formal Deliverables</Button>
                         </div>
                      </form>
                   </Card>
                 </div>
              )}

              {activeView === "settings" && (
                <div className="max-w-4xl space-y-12">
                   <h1 className="text-5xl font-black tracking-tighter text-foreground">Settings</h1>
                   
                   <div className="grid gap-10">
                      <Card className="rounded-[3rem] bg-card border-border p-12 space-y-10">
                         <div className="space-y-6">
                            <h3 className="text-xs font-black text-muted-foreground uppercase tracking-[0.2em]">Personal Information</h3>
                            <div className="grid sm:grid-cols-2 gap-8">
                               <div className="space-y-2">
                                  <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Full Name</label>
                                  <input defaultValue={user.name} className="w-full bg-muted border-border rounded-xl px-4 py-3 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all text-foreground" />
                               </div>
                               <div className="space-y-2">
                                  <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Email Address</label>
                                  <input defaultValue={user.email} className="w-full bg-muted border-border rounded-xl px-4 py-3 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all text-foreground" />
                               </div>
                            </div>
                         </div>

                         <div className="space-y-6">
                            <h3 className="text-xs font-black text-muted-foreground uppercase tracking-[0.2em]">Security</h3>
                            <div className="grid sm:grid-cols-2 gap-8">
                               <div className="space-y-2">
                                  <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">New Password</label>
                                  <input type="password" placeholder="••••••••" className="w-full bg-muted border-border rounded-xl px-4 py-3 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all text-foreground" />
                               </div>
                               <div className="flex items-end">
                                  <Button className="w-full h-12 rounded-xl bg-primary hover:opacity-90 font-black">Update Profile</Button>
                               </div>
                            </div>
                         </div>
                      </Card>

                      <Card className="rounded-[3rem] bg-destructive/5 border-destructive/10 p-12">
                         <h3 className="text-xl font-black text-destructive mb-2">Delete Account</h3>
                         <p className="text-xs text-muted-foreground font-medium mb-8">Once you delete your account, there is no going back. Please be certain.</p>
                         <Button variant="outline" className="border-destructive/20 text-destructive hover:bg-destructive hover:text-white rounded-xl h-12 px-8 font-bold">Delete My Account</Button>
                      </Card>
                   </div>
                </div>
             )}
          </div>
        </div>
      </main>

      {/* Mobile Drawer Overlay */}
      {isSidebarOpen && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-40 lg:hidden" onClick={() => setIsSidebarOpen(false)} />
      )}

      {/* Chat Overlay */}
      {activeChat && (
        <div className="fixed bottom-6 right-6 z-50 w-full max-w-sm">
          <ChatWindow 
            currentUser={user} 
            otherUser={activeChat} 
            onClose={() => setActiveChat(null)} 
          />
        </div>
      )}
    </div>
  );
}
