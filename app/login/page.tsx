"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { ThemeToggle } from "@/components/theme-toggle";
import { toast } from "sonner";
import { ArrowRight, LogIn, Zap, Sparkles, Mail, Lock, Eye, EyeOff, Github, Rocket, Building2, TrendingUp, Quote } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";

export default function LoginPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    
    const formData = new FormData(e.currentTarget);
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;
    
    try {
      const response = await fetch("http://localhost:5000/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      
      const data = await response.json();
      if (response.ok && data.success) {
        toast.success("Welcome back! Redirecting...");
        localStorage.setItem("token", data.data.token);
        localStorage.setItem("user", JSON.stringify(data.data.user));
        
        setTimeout(() => {
          router.push(`/dashboard/${data.data.user.role.toLowerCase()}`);
        }, 1000)
      } else {
        toast.error(data.message || "Invalid credentials.");
      }
    } catch (error) {
       toast.error("Database connection failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background dark:bg-[#020617] flex items-center justify-center p-4 relative overflow-hidden font-sans transition-colors duration-500">
      {/* Background Glows */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-purple-600/10 dark:bg-purple-600/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-teal-600/10 dark:bg-teal-600/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.03] dark:opacity-20 pointer-events-none" />

      <motion.div 
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="w-full max-w-6xl h-auto min-h-[700px] grid lg:grid-cols-2 bg-card dark:bg-slate-900/40 backdrop-blur-3xl rounded-[2.5rem] border border-border dark:border-white/10 overflow-hidden shadow-2xl relative z-10"
      >
        {/* Left Side: Branding & Info */}
        <div className="hidden lg:flex flex-col justify-between p-16 bg-muted/50 dark:bg-transparent relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-purple-600/5 via-transparent to-teal-500/5" />
          
          <div className="relative z-10 space-y-12">
            <div className="flex items-center gap-3 text-2xl font-black text-foreground dark:text-white">
               <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-purple-600 to-teal-500 flex items-center justify-center shadow-lg">
                  <Zap className="text-white w-6 h-6 fill-white" />
               </div>
               ProjectBridge
            </div>

            <div className="space-y-6 text-left">
               <span className="text-purple-600 dark:text-purple-400 font-bold tracking-widest uppercase text-sm">Welcome Back!</span>
               <h1 className="text-6xl font-black text-foreground dark:text-white leading-tight">
                 Continue Building <br />
                 <span className="bg-clip-text text-transparent bg-gradient-to-r from-purple-500 via-teal-500 to-blue-500">Amazing Projects</span>
               </h1>
               <p className="text-muted-foreground dark:text-slate-400 text-lg max-w-md leading-relaxed">
                 Sign in to access your dashboard, manage projects, and connect with top companies and mentors.
               </p>
            </div>

            <div className="flex gap-4">
               {[
                 { icon: <Rocket className="w-5 h-5" />, label: "Build", sub: "Projects" },
                 { icon: <Building2 className="w-5 h-5" />, label: "Connect", sub: "Companies" },
                 { icon: <TrendingUp className="w-5 h-5" />, label: "Grow", sub: "Career" },
               ].map((item, i) => (
                 <div key={i} className="flex-1 p-4 rounded-2xl bg-background dark:bg-white/5 border border-border dark:border-white/5 backdrop-blur-md space-y-2 shadow-sm dark:shadow-none">
                    <div className="text-teal-500 dark:text-teal-400">{item.icon}</div>
                    <div>
                       <p className="text-xs font-bold text-foreground dark:text-white tracking-wider">{item.label}</p>
                       <p className="text-[10px] text-muted-foreground uppercase">{item.sub}</p>
                    </div>
                 </div>
               ))}
            </div>
          </div>

          <div className="relative z-10 p-8 rounded-3xl bg-background/40 dark:bg-white/5 border border-border/50 dark:border-white/10 backdrop-blur-xl shadow-lg group hover:bg-background/60 dark:hover:bg-white/10 transition-all duration-500 mt-12">
             <Quote className="text-purple-500 w-10 h-10 mb-6 opacity-30 group-hover:opacity-60 transition-opacity" />
             <p className="text-lg text-foreground/80 dark:text-slate-300 italic leading-relaxed">"ProjectBridge helped me land my dream job at a top tech company. The mentorship was world-class and the real-world experience was invaluable."</p>
          </div>
        </div>

        {/* Right Side: Login Form */}
        <div className="p-8 sm:p-16 flex flex-col justify-center bg-card dark:bg-[#0d1117]/80">
          <div className="max-w-md w-full mx-auto space-y-10">
            <div className="space-y-2 text-left">
               <h2 className="text-4xl font-black text-foreground dark:text-white tracking-tight">Log In</h2>
               <p className="text-muted-foreground font-medium">Welcome back! Please enter your details.</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
               <div className="space-y-2 text-left">
                  <label className="text-xs font-black text-muted-foreground tracking-[0.2em] uppercase">EMAIL ADDRESS</label>
                  <div className="relative group">
                     <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground group-focus-within:text-purple-500 transition-colors" />
                     <input 
                        name="email" 
                        type="email" 
                        required 
                        placeholder="Enter your email" 
                        className="w-full h-14 bg-muted/50 dark:bg-slate-800/50 border border-border dark:border-white/5 rounded-2xl pl-12 pr-4 text-foreground dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all"
                     />
                  </div>
               </div>

               <div className="space-y-2 text-left">
                  <label className="text-xs font-black text-muted-foreground tracking-[0.2em] uppercase">PASSWORD</label>
                  <div className="relative group">
                     <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground group-focus-within:text-purple-500 transition-colors" />
                     <input 
                        name="password" 
                        type={showPassword ? "text" : "password"} 
                        required 
                        placeholder="••••••••" 
                        className="w-full h-14 bg-muted/50 dark:bg-slate-800/50 border border-border dark:border-white/5 rounded-2xl pl-12 pr-12 text-foreground dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all font-sans"
                     />
                     <button 
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground dark:hover:text-white transition-colors"
                     >
                        {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                     </button>
                  </div>
               </div>

               <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Checkbox id="remember" className="border-border dark:border-slate-700 bg-background dark:bg-slate-800 data-[state=checked]:bg-purple-600" />
                    <label htmlFor="remember" className="text-sm font-medium text-muted-foreground cursor-pointer">Remember Me</label>
                  </div>
                  <Link href="#" className="text-sm font-bold text-purple-600 dark:text-purple-400 hover:text-purple-500 transition-colors">Forgot Password?</Link>
               </div>

               <Button 
                type="submit" 
                className="w-full h-14 rounded-2xl bg-gradient-to-r from-purple-600 to-teal-500 hover:opacity-90 active:scale-95 transition-all font-black text-lg text-white shadow-xl shadow-purple-500/20"
                disabled={loading}
               >
                 {loading ? "Logging in..." : "Log In"} <ArrowRight className="ml-2 w-5 h-5" />
               </Button>
            </form>

            <div className="relative">
               <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-border dark:border-white/5"></div></div>
               <div className="relative flex justify-center text-xs uppercase"><span className="bg-card dark:bg-[#0d1117] px-4 text-muted-foreground font-bold">OR</span></div>
            </div>

            <Button variant="outline" className="w-full h-14 rounded-2xl border-border dark:border-white/10 bg-background dark:bg-slate-800/30 hover:bg-muted dark:hover:bg-slate-800/60 text-foreground dark:text-white font-bold transition-all flex gap-3">
               <Github className="w-5 h-5" /> Continue with GitHub
            </Button>

            <p className="text-center text-muted-foreground font-medium">
               Don't have an account?{" "}
               <Link href="/signup" className="text-purple-600 dark:text-purple-400 font-extrabold hover:underline">Create Account</Link>
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
