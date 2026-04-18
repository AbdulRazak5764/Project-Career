"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ThemeToggle } from "@/components/theme-toggle";
import { toast } from "sonner";
import { ArrowRight, UserPlus, Zap, Mail, Lock, User, Github, Sparkles, Building2, Terminal, Code2, GraduationCap } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";

export default function SignupPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [role, setRole] = useState("Student");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    
    const formData = new FormData(e.currentTarget);
    const name = formData.get("name") as string;
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;
    
    try {
      const response = await fetch("http://localhost:5000/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, role }),
      });
      
      const data = await response.json();
      if (response.ok && data.success) {
        toast.success("Account created successfully!");
        localStorage.setItem("token", data.data.token);
        localStorage.setItem("user", JSON.stringify(data.data.user));
        setTimeout(() => {
          router.push(`/dashboard/${role.toLowerCase()}`);
        }, 1000);
      } else {
        toast.error(data.message || "Signup failed.");
      }
    } catch (error) {
      toast.error("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background dark:bg-[#020617] flex items-center justify-center p-4 relative overflow-hidden font-sans transition-colors duration-500">
      {/* Background Glows */}
      <div className="absolute top-[-10%] right-[-10%] w-[50%] h-[50%] bg-teal-600/10 dark:bg-teal-600/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] left-[-10%] w-[50%] h-[50%] bg-purple-600/10 dark:bg-purple-600/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.03] dark:opacity-20 pointer-events-none" />

      <motion.div 
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="w-full max-w-6xl h-auto min-h-[800px] grid lg:grid-cols-2 bg-card dark:bg-slate-900/40 backdrop-blur-3xl rounded-[2.5rem] border border-border dark:border-white/10 overflow-hidden shadow-2xl relative z-10"
      >
        {/* Left Side: Branding & Value Props */}
        <div className="hidden lg:flex flex-col justify-between p-16 bg-muted/50 dark:bg-transparent relative overflow-hidden order-last">
          <div className="absolute inset-0 bg-gradient-to-br from-teal-600/5 via-transparent to-purple-500/5" />
          
          <div className="relative z-10 space-y-12 text-right">
            <div className="flex items-center gap-3 text-2xl font-black text-foreground dark:text-white justify-end">
               ProjectBridge
               <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-teal-500 to-purple-600 flex items-center justify-center shadow-lg">
                  <Zap className="text-white w-6 h-6 fill-white" />
               </div>
            </div>

            <div className="space-y-6">
               <span className="text-teal-600 dark:text-teal-400 font-bold tracking-widest uppercase text-sm">Join the Elite</span>
               <h1 className="text-6xl font-black text-foreground dark:text-white leading-tight">
                 Scale Your <br />
                 <span className="bg-clip-text text-transparent bg-gradient-to-r from-teal-500 via-purple-500 to-indigo-500">Potential</span>
               </h1>
               <p className="text-muted-foreground dark:text-slate-400 text-lg max-w-md ml-auto leading-relaxed text-right">
                 Create an account today and become part of the most advanced project ecosystem for developers.
               </p>
            </div>

            <div className="flex flex-col gap-4 max-w-[300px] ml-auto">
               {[
                 { icon: <Terminal className="w-5 h-5" />, label: "Real Coding", sub: "Actual industry experience" },
                 { icon: <GraduationCap className="w-5 h-5" />, label: "Expert Guidance", sub: "Mentorship by top pros" },
                 { icon: <Building2 className="w-5 h-5" />, label: "Direct Hiring", sub: "Fast-track to companies" },
               ].map((item, i) => (
                 <div key={i} className="flex items-center gap-4 p-4 rounded-2xl bg-background dark:bg-white/5 border border-border dark:border-white/5 backdrop-blur-md text-left group hover:bg-muted dark:hover:bg-white/10 transition-all shadow-sm">
                    <div className="w-10 h-10 rounded-lg bg-teal-500/10 dark:bg-teal-500/10 flex items-center justify-center text-teal-600 dark:text-teal-400 group-hover:scale-110 transition-transform">
                       {item.icon}
                    </div>
                    <div>
                       <p className="text-sm font-bold text-foreground dark:text-white leading-tight">{item.label}</p>
                       <p className="text-[10px] text-muted-foreground uppercase tracking-tighter">{item.sub}</p>
                    </div>
                 </div>
               ))}
            </div>
          </div>

          <div className="relative z-10 p-6 rounded-2xl bg-background/50 dark:bg-white/5 border border-border dark:border-white/10 backdrop-blur-md shadow-sm mt-8">
             <div className="flex items-center gap-2 mb-4 text-teal-500 dark:text-teal-400">
                {[...Array(5)].map((_, i) => <Sparkles key={i} className="w-4 h-4" />)}
              </div>
             <p className="text-foreground/80 dark:text-slate-300 font-medium mb-1 text-sm">Thousands of students are already earning while they learn.</p>
             <p className="text-xs text-muted-foreground italic">Join the next success story.</p>
          </div>
        </div>

        {/* Right Side: Signup Form */}
        <div className="p-8 sm:p-20 flex flex-col justify-center bg-card dark:bg-[#0d1117]/95 relative">
          {/* Border Beam Effect */}
          <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-teal-500/50 to-transparent" />
          <div className="absolute bottom-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-purple-500/50 to-transparent" />
          
          <div className="max-w-md w-full mx-auto space-y-10 relative z-10">
            <div className="space-y-4 text-left">
               <h2 className="text-5xl font-black text-foreground dark:text-white tracking-tighter">Join the elite</h2>
               <p className="text-muted-foreground font-medium text-lg leading-relaxed">Start your journey into the future.</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
               <div className="space-y-2 text-left">
                  <label className="text-[10px] font-black text-muted-foreground tracking-[0.2em] uppercase">FULL NAME</label>
                  <div className="relative group">
                     <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground group-focus-within:text-teal-500 transition-colors" />
                     <input 
                        name="name" 
                        required 
                        placeholder="John Doe" 
                        className="w-full h-12 bg-muted/50 dark:bg-slate-800/40 border border-border dark:border-white/5 rounded-xl pl-12 pr-4 text-foreground dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500/50 transition-all text-sm"
                     />
                  </div>
               </div>

               <div className="space-y-2 text-left">
                  <label className="text-[10px] font-black text-muted-foreground tracking-[0.2em] uppercase">EMAIL ADDRESS</label>
                  <div className="relative group">
                     <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground group-focus-within:text-teal-500 transition-colors" />
                     <input 
                        name="email" 
                        type="email" 
                        required 
                        placeholder="m@example.com" 
                        className="w-full h-12 bg-muted/50 dark:bg-slate-800/40 border border-border dark:border-white/5 rounded-xl pl-12 pr-4 text-foreground dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500/50 transition-all text-sm"
                     />
                  </div>
               </div>

               <div className="space-y-2 text-left">
                  <label className="text-[10px] font-black text-muted-foreground tracking-[0.2em] uppercase">PASSWORD</label>
                  <div className="relative group">
                     <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground group-focus-within:text-teal-500 transition-colors" />
                     <input 
                        name="password" 
                        type="password" 
                        required 
                        placeholder="••••••••" 
                        className="w-full h-12 bg-muted/50 dark:bg-slate-800/40 border border-border dark:border-white/5 rounded-xl pl-12 pr-4 text-foreground dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500/50 transition-all text-sm"
                     />
                  </div>
               </div>

               <div className="space-y-2 text-left">
                  <label className="text-[10px] font-black text-muted-foreground tracking-[0.2em] uppercase">I AM A...</label>
                  <Select value={role} onValueChange={setRole}>
                    <SelectTrigger className="h-12 bg-muted/50 dark:bg-slate-800/40 border-border dark:border-white/5 rounded-xl focus:ring-teal-500/50 text-foreground dark:text-slate-300">
                      <SelectValue placeholder="Select your role" />
                    </SelectTrigger>
                    <SelectContent className="bg-card dark:bg-slate-900 border-border dark:border-white/10 text-foreground dark:text-white">
                      <SelectItem value="Student">Student (Find projects)</SelectItem>
                      <SelectItem value="Company">Company (Post projects)</SelectItem>
                      <SelectItem value="Mentor">Mentor (Guide others)</SelectItem>
                    </SelectContent>
                  </Select>
               </div>

               <div className="flex items-center space-x-2 pt-2 text-left">
                  <Checkbox id="terms" required className="border-border dark:border-slate-700 bg-background dark:bg-slate-800 data-[state=checked]:bg-teal-500" />
                  <label htmlFor="terms" className="text-xs font-medium text-muted-foreground">I agree to the Terms of Service & Privacy Policy</label>
               </div>

               <Button 
                type="submit" 
                className="w-full h-14 rounded-xl bg-gradient-to-r from-teal-500 to-purple-600 hover:opacity-90 active:scale-95 transition-all font-black text-lg text-white shadow-xl shadow-teal-500/20 mt-4"
                disabled={loading}
               >
                 {loading ? "Creating Account..." : "Sign Up"} <ArrowRight className="ml-2 w-5 h-5" />
               </Button>
            </form>

            <div className="relative py-2">
               <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-border dark:border-white/5"></div></div>
               <div className="relative flex justify-center text-[10px] uppercase font-bold tracking-widest"><span className="bg-card dark:bg-[#0d1117] px-4 text-muted-foreground">OR JOIN WITH</span></div>
            </div>

            <Button variant="outline" className="w-full h-12 rounded-xl border-border dark:border-white/10 bg-background dark:bg-slate-800/30 hover:bg-muted dark:hover:bg-slate-800/60 text-foreground dark:text-white font-bold transition-all flex gap-3 text-sm">
               <Github className="w-5 h-5" /> GitHub
            </Button>

            <p className="text-center text-muted-foreground font-medium text-sm">
               Already have an account?{" "}
               <Link href="/login" className="text-teal-600 dark:text-teal-400 font-extrabold hover:underline">Log in</Link>
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
