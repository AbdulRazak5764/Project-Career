"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { 
  LogOut, BookOpen, MessageCircle, DollarSign, User, ShieldCheck, 
  Search, Bell, LayoutDashboard, Compass, Send, Users, 
  Bookmark, Award, Star, Settings, Rocket, Clock, CheckCircle, 
  TrendingUp, HelpCircle, Menu, X, ChevronDown, Sparkles, Zap, 
  ArrowRight, Quote, Plus, Wallet, GraduationCap
} from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { toast } from "sonner";
import ChatWindow from "@/components/ChatWindow";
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
import { motion, AnimatePresence } from "framer-motion";

export default function MentorDashboard() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [requests, setRequests] = useState<any[]>([]);
  const [activeChat, setActiveChat] = useState<any>(null);
  const [activeView, setActiveView] = useState("dashboard");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [profileData, setProfileData] = useState({
    name: "",
    bio: "",
    expertise: "",
  });

  useEffect(() => {
    const userData = localStorage.getItem("user");
    const token = localStorage.getItem("token");
    
    if (!userData || !token) {
      router.push("/login");
      return;
    }
    
    const parsed = JSON.parse(userData);
    if (parsed.role !== "Mentor") {
      router.push(`/dashboard/${parsed.role.toLowerCase()}`);
      return;
    }
    
    setUser(parsed);
    setProfileData({
      name: parsed.name || "",
      bio: parsed.bio || "",
      expertise: parsed.expertise?.join(", ") || "",
    });
    if (token) fetchRequests(token);
  }, [router]);

  const fetchRequests = async (token: string) => {
    try {
      const res = await fetch("http://localhost:5000/api/mentors/requests", {
        headers: { "Authorization": `Bearer ${token}` }
      });
      
      if (!res.ok) {
        const text = await res.text();
        console.error("Server error:", text);
        return;
      }

      const data = await res.json();
      if (data.success) {
        setRequests(data.data);
      }
    } catch (error) {
      console.error("Failed to fetch requests:", error);
      toast.error("Could not connect to the server. Please ensure the backend is running.");
    }
  };

  const handleUpdateRequest = async (requestId: string, status: string) => {
    const token = localStorage.getItem("token");
    try {
      const res = await fetch(`http://localhost:5000/api/mentors/request/${requestId}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ status })
      });
      const data = await res.json();
      if (data.success) {
        // Just refresh the array locally so the UI reacts instantly
        setRequests((prev: any) => prev.map((r: any) => r._id === requestId ? { ...r, status } : r));
      }
    } catch (error) {
      console.error("Error updating request status", error);
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem("token");
    try {
      const res = await fetch("http://localhost:5000/api/auth/profile", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          ...profileData,
          expertise: profileData.expertise.split(",").map(s => s.trim()).filter(s => s),
        })
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({ message: "Server error" }));
        toast.error(errorData.message || "Failed to update profile");
        return;
      }

      const data = await res.json();
      if (data.success) {
        toast.success("Profile updated successfully!");
        setUser(data.data);
        localStorage.setItem("user", JSON.stringify(data.data));
      } else {
        toast.error(data.message || "Failed to update profile");
      }
    } catch (error) {
      toast.error("Error updating profile");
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

   const acceptedRequests = requests.filter(r => r.status === 'Accepted');
   const pendingRequests = requests.filter(r => r.status === 'Pending').length;
   const totalStudents = acceptedRequests.length;

   return (
     <div className="min-h-screen bg-background text-foreground flex font-sans overflow-hidden relative">
       {/* Sidebar */}
       <aside className={`
         fixed lg:static inset-y-0 left-0 z-50 w-72 flex flex-col bg-card/80 backdrop-blur-2xl border-r border-border transition-transform duration-300 transform
         ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
       `}>
         <div className="p-8 flex items-center justify-between">
            <Link href="/" className="flex items-center gap-3 text-2xl font-black bg-clip-text text-transparent bg-gradient-to-r from-blue-500 to-indigo-500">
               <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center shadow-lg">
                  <GraduationCap className="text-white w-6 h-6" />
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
              { icon: <BookOpen className="w-5 h-5" />, label: "Requests", id: "requests" },
              { icon: <Users className="w-5 h-5" />, label: "My Students", id: "students" },
              { 
                icon: <MessageCircle className="w-5 h-5" />, 
                label: "Chats", 
                id: "chats",
                badge: true 
              },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => { setActiveView(item.id); setIsSidebarOpen(false); }}
                className={`w-full flex items-center gap-4 px-4 py-3 rounded-2xl transition-all duration-300 group ${activeView === item.id ? 'bg-primary/10 text-primary font-bold' : 'text-muted-foreground hover:bg-accent hover:text-foreground'}`}
              >
                <span className={`transition-transform duration-300 ${activeView === item.id ? 'scale-110' : 'group-hover:scale-110'}`}>{item.icon}</span>
                {item.label}
                {item.badge && activeView !== "chats" && <div className="ml-auto w-2 h-2 rounded-full bg-blue-500 animate-pulse shadow-[0_0_10px_rgba(59,130,246,0.5)]" />}
                {activeView === item.id && !item.badge && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-primary shadow-[0_0_10px_currentColor]" />}
              </button>
            ))}
            
            <div className="pt-8 pb-4">
               <p className="px-4 text-[10px] font-black text-muted-foreground tracking-[0.2em] uppercase mb-4">Account</p>
               {[
                 { icon: <DollarSign className="w-5 h-5" />, label: "Earnings", id: "earnings" },
                 { icon: <User className="w-5 h-5" />, label: "Profile", id: "profile" },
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
            <div className="p-6 rounded-3xl bg-gradient-to-br from-blue-500/10 to-indigo-500/10 border border-border relative overflow-hidden group">
               <div className="absolute top-0 right-0 p-4 translate-x-4 -translate-y-4 group-hover:translate-x-0 group-hover:translate-y-0 transition-transform duration-500">
                  <Star className="w-12 h-12 text-blue-400/20" />
               </div>
               <div className="relative z-10">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-blue-500 to-indigo-600 flex items-center justify-center mb-4 shadow-xl shadow-blue-500/20">
                     <Award className="text-white w-6 h-6" />
                  </div>
                  <p className="font-black text-foreground text-sm mb-1 uppercase tracking-tight">Expert Status</p>
                  <p className="text-[10px] text-muted-foreground mb-4 leading-tight">Keep helping students to maintain your verified badge!</p>
                  <Button className="w-full h-10 rounded-xl bg-primary hover:opacity-90 text-primary-foreground text-xs font-black shadow-lg">View Metrics</Button>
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
               <button onClick={() => setIsSidebarOpen(true)} className="lg:hidden p-2 hover:bg-accent rounded-xl text-foreground">
                 <Menu className="w-6 h-6" />
               </button>
               <div className="hidden lg:flex items-center gap-3 px-4 py-2 bg-muted/50 rounded-2xl border border-border w-full max-w-md group focus-within:ring-2 focus-within:ring-primary/50 transition-all">
                  <Search className="w-5 h-5 text-muted-foreground group-focus-within:text-primary" />
                  <input placeholder="Search students, requests..." className="bg-transparent border-none outline-none text-sm w-full text-foreground" />
               </div>
            </div>

            <div className="flex items-center gap-3 lg:gap-6">
               <ThemeToggle />
               <button className="relative w-10 h-10 rounded-xl bg-muted border border-border flex items-center justify-center hover:bg-muted transition-colors text-foreground">
                  <Bell className="w-5 h-5" />
                  <div className="absolute top-0 right-0 w-2.5 h-2.5 rounded-full bg-destructive border-2 border-background shadow-[0_0_10px_rgba(239,68,68,0.5)]" />
               </button>

               <div className="h-8 w-[1px] bg-border hidden sm:block" />

               <DropdownMenu>
                 <DropdownMenuTrigger asChild>
                   <button className="flex items-center gap-2 lg:gap-4 group">
                     <div className="text-right hidden sm:block">
                        <p className="text-sm font-black text-foreground group-hover:text-primary transition-colors">Welcome, {user.name} 🎓</p>
                        <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold">Verified Mentor</p>
                     </div>
                     <Avatar className="h-10 w-10 lg:h-12 lg:w-12 rounded-2xl border-2 border-border ring-2 ring-transparent group-hover:ring-primary/50 transition-all cursor-pointer">
                       <AvatarImage src={`https://api.dicebear.com/7.x/initials/svg?seed=${user.name}`} />
                       <AvatarFallback className="bg-muted text-foreground font-bold">{user.name.charAt(0)}</AvatarFallback>
                     </Avatar>
                   </button>
                 </DropdownMenuTrigger>
                 <DropdownMenuContent className="bg-popover border-border text-popover-foreground w-56 p-2 rounded-2xl">
                   <DropdownMenuItem className="rounded-xl px-4 py-3 hover:bg-accent focus:bg-accent cursor-pointer gap-3" onClick={() => setActiveView("profile")}>
                     <User className="w-4 h-4 text-primary" /> Profile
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
                          <p className="text-[10px] font-black text-primary uppercase tracking-[0.2em] mb-2">Mentor Overview</p>
                          <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-foreground leading-none">Elevate Students, {user.name.split(' ')[0]}! 🚀</h1>
                          <p className="text-muted-foreground mt-2 font-medium">You have {pendingRequests} pending mentorship requests to review.</p>
                       </div>
                    </motion.div>

                    {/* Stats Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                       {[
                         { icon: <Users className="w-6 h-6" />, label: "Total Students", value: totalStudents, change: "+2 this week", color: "blue" },
                         { icon: <Clock className="w-6 h-6" />, label: "Pending Requests", value: pendingRequests, change: "Review soon", color: "amber" },
                         { icon: <TrendingUp className="w-6 h-6" />, label: "Mentor Score", value: "98%", change: "+2% increase", color: "teal" },
                         { icon: <Wallet className="w-6 h-6" />, label: "Estimated Earnings", value: "$0.00", change: "Next payout: May 1", color: "purple" },
                       ].map((stat, i) => (
                         <div key={i} className="p-8 rounded-[2rem] bg-card border border-border group hover:border-primary/30 transition-all duration-500 shadow-xl overflow-hidden relative text-left">
                            <div className="flex items-center gap-4 mb-8">
                               <div className={`w-14 h-14 rounded-2xl bg-${stat.color}-500/10 flex items-center justify-center text-${stat.color}-500 group-hover:scale-110 group-hover:rotate-12 transition-transform duration-500 shadow-sm border border-${stat.color}-500/20`}>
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
                          {/* Active Students List */}
                          <div className="space-y-6">
                             <div className="flex justify-between items-center text-left">
                                <h2 className="text-3xl font-black tracking-tight">Active Mentorships</h2>
                                <Button variant="ghost" className="text-primary font-bold flex items-center gap-2" onClick={() => setActiveView("students")}>View All <ArrowRight className="w-4 h-4" /></Button>
                             </div>
                             <div className="grid sm:grid-cols-2 gap-6">
                                {acceptedRequests.slice(0, 4).map((req, i) => (
                                   <Card key={req._id} className="p-8 rounded-[2.5rem] bg-card border border-border group hover:border-primary/20 transition-all shadow-lg text-left">
                                      <div className="flex gap-4 items-center mb-6">
                                         <Avatar className="h-12 w-12 rounded-2xl border-2 border-border">
                                            <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${req.student_id?.name}`} />
                                            <AvatarFallback className="bg-primary text-white font-black">{req.student_id?.name?.charAt(0)}</AvatarFallback>
                                         </Avatar>
                                         <div>
                                            <h3 className="text-xl font-black mb-0.5">{req.student_id?.name}</h3>
                                            <p className="text-[10px] text-muted-foreground uppercase font-black tracking-widest">{req.student_id?.email}</p>
                                         </div>
                                      </div>
                                      <div className="flex gap-2">
                                         <Button className="flex-1 rounded-2xl h-12 font-bold bg-primary hover:opacity-90 leading-none" onClick={() => { setActiveChat(req.student_id); setActiveView("chats"); }}>Message</Button>
                                         <Button variant="outline" className="flex-1 rounded-2xl h-12 font-bold leading-none">Progress</Button>
                                      </div>
                                   </Card>
                                ))}
                                {acceptedRequests.length === 0 && (
                                   <div className="col-span-full py-20 text-center rounded-[3rem] border-2 border-dashed border-border text-muted-foreground font-black italic">
                                      No active students yet. Accept requests to start mentoring!
                                   </div>
                                )}
                             </div>
                          </div>
                       </div>

                       <div className="space-y-10">
                          {/* Recent Feedback / Activity */}
                          <Card className="rounded-[3rem] bg-card border-border p-10 shadow-xl min-h-[500px]">
                             <h3 className="text-xl font-black uppercase tracking-widest text-[12px] flex items-center gap-2 text-foreground mb-10">
                                <Clock className="w-4 h-4 text-primary" /> Recent Event Logs
                             </h3>
                             <div className="space-y-8 text-left">
                                {requests.slice(0, 5).map((act, i) => (
                                   <div key={i} className="flex gap-6 relative group">
                                      <div className={`w-12 h-12 rounded-2xl bg-${act.status === 'Accepted' ? 'green' : act.status === 'Pending' ? 'blue' : 'red'}-500/10 flex items-center justify-center text-${act.status === 'Accepted' ? 'green' : act.status === 'Pending' ? 'blue' : 'red'}-500 shadow-sm z-10 group-hover:scale-110 transition-transform border border-border`}>
                                         {act.status === 'Accepted' ? <CheckCircle className="w-4 h-4" /> : <BookOpen className="w-4 h-4" />}
                                      </div>
                                      <div className="flex-1 text-left">
                                         <p className="text-sm font-black text-foreground mb-0.5 group-hover:text-primary transition-colors">{act.status === 'Accepted' ? 'Mentorship Session Active' : 'New Mentorship Request'}</p>
                                         <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest mb-1">{act.student_id?.name}</p>
                                      </div>
                                   </div>
                                ))}
                             </div>
                          </Card>
                       </div>
                    </div>
                 </div>
              )}

              {activeView === "requests" && (
                 <div className="space-y-12">
                   <div>
                      <h1 className="text-5xl font-black tracking-tighter text-foreground mb-4">Incoming Requests</h1>
                      <p className="text-muted-foreground text-lg">Help the next generation of developers shape their career.</p>
                   </div>
                   
                   <div className="grid gap-8">
                      {requests.filter(r => r.status === 'Pending').map((req: any) => (
                        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} key={req._id}>
                          <Card className="rounded-[3rem] bg-card border-border p-10 shadow-xl overflow-hidden relative text-left">
                             <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none"><Quote className="w-64 h-64" /></div>
                             <div className="flex flex-col lg:flex-row gap-8 items-start relative z-10">
                                <Avatar className="h-20 w-20 rounded-[1.5rem] border-4 border-muted shadow-2xl">
                                   <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${req.student_id?.name}`} />
                                   <AvatarFallback className="bg-primary text-white font-black text-2xl">{req.student_id?.name?.charAt(0)}</AvatarFallback>
                                </Avatar>
                                
                                <div className="flex-1 space-y-6 text-left">
                                   <div className="text-left">
                                      <h3 className="text-3xl font-black text-foreground">{req.student_id?.name}</h3>
                                      <p className="text-sm font-black text-primary uppercase tracking-widest">{req.student_id?.email}</p>
                                   </div>
                                   
                                   <div className="p-8 rounded-[2rem] bg-muted relative group text-left">
                                      <Quote className="absolute -top-4 -left-4 w-12 h-12 text-primary/10" />
                                      <p className="text-sm font-medium italic leading-relaxed text-foreground/80">"{req.message || "I'm looking for guidance on architecture and modern development patterns. Would love to learn from your experience!"}"</p>
                                   </div>

                                   <div className="flex gap-4 pt-4">
                                      <Button onClick={() => handleUpdateRequest(req._id, 'Accepted')} className="h-14 flex-1 rounded-2xl bg-green-600 hover:bg-green-700 font-black shadow-xl shadow-green-600/10 flex items-center justify-center gap-2">
                                         <CheckCircle className="w-5 h-5" /> Accept Mentorship
                                      </Button>
                                      <Button onClick={() => handleUpdateRequest(req._id, 'Rejected')} variant="outline" className="h-14 flex-1 rounded-2xl border-destructive/20 text-destructive hover:bg-destructive hover:text-white font-black transition-all">
                                         <X className="w-5 h-5" /> Decline
                                      </Button>
                                   </div>
                                </div>
                             </div>
                          </Card>
                        </motion.div>
                      ))}
                      {pendingRequests === 0 && (
                         <div className="py-32 text-center rounded-[3rem] border-2 border-dashed border-border text-muted-foreground font-black italic">
                            Inbox cleared! No pending requests at the moment.
                         </div>
                      )}
                   </div>
                 </div>
              )}

              {activeView === "chats" && (
                 <div className="space-y-12">
                    <div>
                       <h1 className="text-5xl font-black tracking-tighter text-foreground mb-4">Messages</h1>
                       <p className="text-muted-foreground text-lg">Direct communication with your mentees.</p>
                    </div>
                    
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                       <Card className="lg:col-span-1 rounded-[3rem] bg-card border-border p-8 h-fit">
                          <h3 className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-6">ALL CONVERSATIONS</h3>
                          <div className="space-y-4">
                             {acceptedRequests.map((req) => (
                                <button 
                                   key={req._id}
                                   onClick={() => setActiveChat(req.student_id)}
                                   className={`w-full p-4 rounded-2xl flex items-center gap-4 transition-all group ${activeChat?._id === req.student_id?._id ? 'bg-primary/10 border-primary/20 border' : 'hover:bg-accent border border-transparent'}`}
                                >
                                   <Avatar className="h-12 w-12 rounded-xl group-hover:scale-105 transition-transform border border-border">
                                      <AvatarImage src={`https://api.dicebear.com/7.x/initials/svg?seed=${req.student_id?.name}`} />
                                      <AvatarFallback className="bg-primary text-white font-black">{req.student_id?.name?.charAt(0)}</AvatarFallback>
                                   </Avatar>
                                   <div className="text-left flex-1 min-w-0">
                                      <p className="text-sm font-black text-foreground truncate">{req.student_id?.name}</p>
                                      <p className="text-[10px] text-muted-foreground font-bold truncate">Verified Student</p>
                                   </div>
                                   <div className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.5)]" />
                                </button>
                             ))}
                             {acceptedRequests.length === 0 && <p className="text-xs text-muted-foreground italic text-center py-10">No active students to message.</p>}
                          </div>
                       </Card>

                       <div className="lg:col-span-2 min-h-[600px] flex flex-col">
                          {activeChat ? (
                             <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="h-full">
                                <ChatWindow 
                                   currentUser={user} 
                                   otherUser={activeChat} 
                                />
                             </motion.div>
                          ) : (
                             <div className="flex-1 rounded-[3rem] border-2 border-dashed border-border flex flex-col items-center justify-center text-muted-foreground">
                                <MessageCircle className="w-20 h-20 mb-8 opacity-10" />
                                <p className="font-black uppercase tracking-widest">Select a conversation to start</p>
                             </div>
                          )}
                       </div>
                    </div>
                 </div>
              )}

              {activeView === "profile" && (
                <div className="max-w-4xl space-y-12">
                   <div>
                      <h1 className="text-5xl font-black tracking-tighter text-foreground mb-4">Mentor Branding</h1>
                      <p className="text-muted-foreground text-lg">Manage your public presence and expertise profile.</p>
                   </div>
                   <Card className="rounded-[3rem] bg-card border-border p-12 space-y-12 text-left">
                      <div className="flex items-center gap-10 border-b border-border pb-12">
                         <Avatar className="h-32 w-32 rounded-[2.5rem] border-4 border-muted shadow-2xl">
                            <AvatarImage src={`https://api.dicebear.com/7.x/initials/svg?seed=${user.name}`} />
                            <AvatarFallback className="bg-primary text-white text-4xl font-black">{user.name.charAt(0)}</AvatarFallback>
                         </Avatar>
                         <div className="space-y-4">
                            <h3 className="text-4xl font-black text-foreground tracking-tight">{user.name}</h3>
                            <div className="flex items-center gap-3">
                               <Badge className="bg-blue-500/10 text-blue-500 border-none font-bold text-[10px] tracking-widest px-4 py-1">CERTIFIED MENTOR</Badge>
                               <span className="text-xs font-bold text-muted-foreground">Level 4 Mentor</span>
                            </div>
                         </div>
                      </div>
                      
                      <form onSubmit={handleUpdateProfile} className="space-y-10">
                         <div className="space-y-8">
                            <div className="grid sm:grid-cols-2 gap-8">
                               <div className="space-y-3">
                                  <Label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">FULL NAME</Label>
                                  <Input value={profileData.name} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setProfileData({...profileData, name: e.target.value})} className="h-14 rounded-2xl bg-muted border-border font-bold text-base" />
                               </div>
                               <div className="space-y-3">
                                  <Label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">TECHNICAL EXPERTISE</Label>
                                  <Input value={profileData.expertise} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setProfileData({...profileData, expertise: e.target.value})} placeholder="e.g., React, Go, AWS" className="h-14 rounded-2xl bg-muted border-border font-bold text-base placeholder:opacity-50" />
                               </div>
                            </div>
                            <div className="space-y-3">
                               <Label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">YOUR BIOGRAPHY</Label>
                               <Textarea value={profileData.bio} onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setProfileData({...profileData, bio: e.target.value})} rows={6} className="rounded-[2.5rem] bg-muted border-border font-bold text-sm leading-relaxed" />
                            </div>
                         </div>
                         <Button type="submit" className="w-full h-16 rounded-[2rem] bg-primary hover:opacity-90 font-black text-xl shadow-2xl shadow-primary/20 leading-none">Save Branding Changes</Button>
                      </form>
                   </Card>
                </div>
              )}
           </div>
         </div>
       </main>

       {/* Mobile Drawer Overlay */}
       {isSidebarOpen && (
         <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-40 lg:hidden" onClick={() => setIsSidebarOpen(false)} />
       )}
     </div>
   );
}
