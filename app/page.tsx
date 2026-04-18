"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight, Briefcase, GraduationCap, Users, Zap, Layout, Terminal, Code2, Sparkles } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";

export default function LandingPage() {
  return (
    <div className="min-h-screen relative overflow-hidden bg-background dark:bg-[#020617] text-foreground transition-colors duration-500">
      
      {/* Animated Abstract Background Elements */}
      <div className="absolute top-10 left-20 w-72 h-72 bg-purple-400 dark:bg-purple-600 rounded-full mix-blend-multiply dark:mix-blend-color filter blur-[100px] opacity-40 animate-blob pointer-events-none" />
      <div className="absolute top-40 right-20 w-72 h-72 bg-teal-400 dark:bg-teal-600 rounded-full mix-blend-multiply dark:mix-blend-color filter blur-[100px] opacity-40 animate-blob animation-delay-2000 pointer-events-none" />
      <div className="absolute -bottom-32 left-1/3 w-72 h-72 bg-indigo-400 dark:bg-indigo-600 rounded-full mix-blend-multiply dark:mix-blend-color filter blur-[100px] opacity-40 animate-blob animation-delay-4000 pointer-events-none" />

      <header className="absolute w-full px-4 sm:px-8 py-6 z-20">
        <div className="max-w-7xl mx-auto flex justify-between items-center bg-background/60 backdrop-blur-md px-6 py-4 rounded-full border border-white/20 shadow-sm dark:border-white/10">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-2 text-2xl font-black bg-clip-text text-transparent bg-gradient-to-r from-purple-600 to-teal-500"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-purple-600 to-teal-500 flex items-center justify-center shadow-lg transform -rotate-12 group-hover:rotate-0 transition-transform">
              <Zap className="text-white w-6 h-6 fill-white" />
            </div>
            <span>ProjectBridge</span>
          </motion.div>
          <motion.nav 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center space-x-2 sm:space-x-4"
          >
            <ThemeToggle />
            <Link href="/login">
              <Button variant="ghost" className="font-semibold rounded-full hover:bg-white/20">Log In</Button>
            </Link>
            <Link href="/signup">
              <Button className="rounded-full bg-gradient-to-r from-purple-600 to-teal-500 hover:from-purple-700 hover:to-teal-600 font-bold border-0 shadow-lg px-6">
                Get Started
              </Button>
            </Link>
          </motion.nav>
        </div>
      </header>

      <main className="relative z-10 pt-32 sm:pt-48 pb-20">
        {/* Hero Section */}
        <section className="container mx-auto px-4 text-center max-w-5xl">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, type: "spring", bounce: 0.2 }}
          >
            <h1 className="text-5xl sm:text-7xl font-black tracking-tight mb-6 leading-tight text-foreground/90">
              Transform Your Career with <br className="hidden sm:block" />
              <motion.span 
                initial={{ backgroundPosition: "0% 50%" }}
                animate={{ backgroundPosition: "100% 50%" }}
                transition={{ duration: 5, repeat: Infinity, repeatType: "mirror" }}
                className="text-transparent bg-clip-text bg-gradient-to-r from-purple-600 via-teal-500 to-indigo-600 bg-[length:200%_auto]"
              >
                Real-World Tech Projects
              </motion.span>
            </h1>
            <p className="text-xl sm:text-2xl text-muted-foreground mb-12 max-w-3xl mx-auto font-medium leading-relaxed">
              Connect directly with leading companies, solve real problems, build a stellar portfolio, and earn money. Level up your journey today with ProjectBridge.
            </p>
            <div className="flex flex-col sm:flex-row justify-center items-center space-y-4 sm:space-y-0 sm:space-x-6">
              <Link href="/signup">
                <Button size="lg" className="h-14 px-8 text-lg rounded-full bg-foreground text-background hover:scale-105 transition-transform duration-300 font-bold shadow-xl border-4 border-transparent hover:border-purple-500/20 group">
                  Start Building Now <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
              <Link href="/login">
                <Button size="lg" variant="outline" className="h-14 px-8 text-lg rounded-full backdrop-blur-sm bg-background/50 border-2 hover:bg-background/80 hover:scale-105 transition-transform duration-300 font-semibold shadow-md">
                  I'm a Company / Mentor
                </Button>
              </Link>
            </div>
          </motion.div>
        </section>

        {/* Interactive Stats / Dashboard Preview */}
        <section className="mt-24 max-w-7xl mx-auto px-4 relative">
          <motion.div 
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            className="grid md:grid-cols-2 gap-12 items-center"
          >
            <div className="text-left space-y-6">
              <motion.div 
                initial={{ x: -50, opacity: 0 }}
                whileInView={{ x: 0, opacity: 1 }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-purple-500/10 text-purple-600 border border-purple-500/20 text-sm font-bold"
              >
                <Terminal className="w-4 h-4" /> Live Dashboard Preview
              </motion.div>
              <h2 className="text-4xl sm:text-5xl font-black leading-tight">
                Manage your projects <br /> 
                <span className="text-teal-500">like a professional</span>
              </h2>
              <p className="text-lg text-muted-foreground">
                Our advanced dashboard provides real-time updates on your earnings, project status, and mentor communications. Everything you need to scale your career in one place.
              </p>
              <div className="flex gap-4">
                <div className="flex flex-col">
                  <span className="text-3xl font-black text-primary">500+</span>
                  <span className="text-sm text-muted-foreground font-medium">Projects Listed</span>
                </div>
                <div className="w-px h-12 bg-border mx-2" />
                <div className="flex flex-col">
                  <span className="text-3xl font-black text-teal-500">$50k+</span>
                  <span className="text-sm text-muted-foreground font-medium">Earned by Students</span>
                </div>
              </div>
            </div>

            <div className="relative h-[500px] flex items-center justify-center">
              {/* Floating Cards Animation */}
              {[
                { icon: <Layout className="w-5 h-5" />, title: "Project: AI Chatbot", price: "$450", delay: 0, x: -60, y: -80, rotate: -5 },
                { icon: <Code2 className="w-5 h-5" />, title: "Backend Fixes", price: "$200", delay: 0.2, x: 80, y: -40, rotate: 8 },
                { icon: <Zap className="w-5 h-5" />, title: "UI Redesign", price: "$350", delay: 0.4, x: -20, y: 100, rotate: -3 },
              ].map((card, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, scale: 0.5, y: 100 }}
                  whileInView={{ 
                    opacity: 1, 
                    scale: 1, 
                    x: card.x, 
                    y: card.y, 
                    rotate: card.rotate 
                  }}
                  whileHover={{ 
                    scale: 1.1, 
                    rotate: 0, 
                    zIndex: 20,
                    transition: { duration: 0.2 }
                  }}
                  drag
                  dragConstraints={{ left: -200, right: 200, top: -200, bottom: 200 }}
                  className="absolute p-6 rounded-3xl bg-background/80 backdrop-blur-xl border border-white/20 shadow-2xl cursor-grab active:cursor-grabbing w-64 space-y-4"
                >
                  <div className="flex justify-between items-center">
                    <div className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
                      {card.icon}
                    </div>
                    <span className="text-emerald-500 font-black">{card.price}</span>
                  </div>
                  <h4 className="font-bold text-lg">{card.title}</h4>
                  <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      whileInView={{ width: "70%" }}
                      transition={{ delay: 1 + card.delay, duration: 1 }}
                      className="h-full bg-gradient-to-r from-primary to-teal-500" 
                    />
                  </div>
                  <div className="flex justify-between text-[10px] font-bold text-muted-foreground">
                    <span>PROGRESS</span>
                    <span>70%</span>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </section>

        {/* Features Section */}
        <section className="mt-32 relative z-10 bg-background/50 dark:bg-background/20 backdrop-blur-xl border-y py-24 shadow-sm border-white/20 dark:border-white/5">
          <div className="container mx-auto px-4 max-w-7xl">
            <motion.div 
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-16"
            >
               <h2 className="text-sm font-bold text-teal-500 dark:text-teal-400 uppercase tracking-[0.3em] mb-4">Platform Features</h2>
               <h3 className="text-4xl sm:text-6xl font-black text-foreground dark:text-white">Why ProjectBridge?</h3>
               <div className="h-1.5 w-32 bg-gradient-to-r from-purple-600 to-teal-500 mx-auto rounded-full mt-6" />
            </motion.div>

            <div className="grid md:grid-cols-3 gap-8 text-left">
              {[
                {
                  title: "Earn While Learning",
                  description: "Work on real-world projects with a designated budget and get compensated for successful delivery. Stop building dummy projects.",
                  icon: <Briefcase className="h-10 w-10 text-white" />,
                  color: "from-blue-600 to-blue-800"
                },
                {
                  title: "Real Company Projects",
                  description: "Companies post actual problems as projects. Build your resume with verified industry experience and modern tech stacks.",
                  icon: <GraduationCap className="h-10 w-10 text-white" />,
                  color: "from-teal-500 to-teal-700"
                },
                {
                  title: "Mentor Support",
                  description: "Stuck on a feature? Connect with experienced mentors for paid 1-on-1 guidance securely to accelerate your software engineering learning.",
                  icon: <Users className="h-10 w-10 text-white" />,
                  color: "from-purple-600 to-purple-800"
                }
              ].map((feature, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, scale: 0.9, y: 50 }}
                  whileInView={{ opacity: 1, scale: 1, y: 0 }}
                  viewport={{ once: true, margin: "-100px" }}
                  whileHover={{ 
                    y: -15, 
                    rotateX: 5,
                    rotateY: 5,
                    transition: { duration: 0.3 } 
                  }}
                  transition={{ delay: idx * 0.1, duration: 0.6, type: "spring" }}
                  className="bg-card dark:bg-slate-900/50 backdrop-blur-3xl p-10 rounded-[2.5rem] border border-border dark:border-white/10 relative overflow-hidden group perspective-1000 shadow-xl dark:shadow-none"
                >
                  <div className={`absolute inset-0 bg-gradient-to-br ${feature.color} opacity-0 group-hover:opacity-10 dark:group-hover:opacity-10 transition-opacity duration-500`} />
                  <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${feature.color} flex items-center justify-center mb-8 shadow-2xl group-hover:scale-110 group-hover:rotate-12 transition-all duration-500`}>
                     {feature.icon}
                  </div>
                  <h3 className="text-3xl font-bold mb-4 text-foreground dark:text-white">{feature.title}</h3>
                  <p className="text-muted-foreground dark:text-slate-400 leading-relaxed text-balance">{feature.description}</p>
                  
                  {/* Decorative Border Beam */}
                  <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-white/50 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
                </motion.div>
              ))}
            </div>
          </div>
        </section>
        {/* For Everyone Section - Advanced */}
        <section className="py-40 bg-transparent relative overflow-hidden">
          <div className="container mx-auto px-4 max-w-7xl">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              className="text-center mb-24"
            >
              <h2 className="text-5xl sm:text-7xl font-black mb-6 tracking-tight text-foreground dark:text-white">For Everyone</h2>
              <p className="text-xl text-muted-foreground max-w-2xl mx-auto font-medium">Whether you're looking to learn, hire, or inspire, there's a place for you here.</p>
              <div className="h-1.5 w-48 bg-gradient-to-r from-teal-500 via-purple-600 to-blue-500 mx-auto rounded-full mt-8 animate-shimmer" />
            </motion.div>

            <div className="grid md:grid-cols-3 gap-10">
              {[
                {
                  type: "Students",
                  desc: "Find freelance projects to build your portfolio and earn money while learning.",
                  button: "Browse Projects",
                  link: "/signup",
                  icon: <GraduationCap className="w-8 h-8" />,
                  color: "from-blue-500 to-indigo-600",
                  shadow: "shadow-blue-500/20"
                },
                {
                  type: "Companies",
                  desc: "Hire talented developers for short-term projects and scale your team accurately.",
                  button: "Post a Project",
                  link: "/login",
                  icon: <Briefcase className="w-8 h-8" />,
                  color: "from-teal-400 to-emerald-600",
                  shadow: "shadow-teal-500/20"
                },
                {
                  type: "Mentors",
                  desc: "Share your expertise and mentor the next generation of developers securely.",
                  button: "Become a Mentor",
                  link: "/signup",
                  icon: <Users className="w-8 h-8" />,
                  color: "from-purple-500 to-pink-600",
                  shadow: "shadow-purple-500/20"
                }
              ].map((item, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 100, rotateY: 30 }}
                  whileInView={{ opacity: 1, y: 0, rotateY: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.2, duration: 0.8 }}
                  className={`group relative p-12 rounded-[3rem] bg-card dark:bg-slate-900 shadow-2xl border border-border dark:border-white/5 transition-all duration-700 hover:-translate-y-4 ${item.shadow}`}
                >
                  <div className={`absolute inset-0 bg-gradient-to-br ${item.color} opacity-0 group-hover:opacity-5 transition-opacity duration-500 rounded-[2.95rem]`} />
                  <div className="relative z-10 space-y-8 flex flex-col h-full">
                    <div className={`w-20 h-20 rounded-3xl bg-gradient-to-br ${item.color} flex items-center justify-center text-white shadow-xl transform group-hover:scale-110 group-hover:rotate-[360deg] transition-all duration-1000`}>
                      {item.icon}
                    </div>
                    <h3 className="text-4xl font-black text-foreground dark:text-white">{item.type}</h3>
                    <p className="text-muted-foreground leading-relaxed text-xl flex-1">{item.desc}</p>
                    <Link href={item.link}>
                      <Button variant="ghost" className={`w-full h-16 rounded-2xl font-black text-lg border-2 border-border dark:border-white/10 group-hover:border-transparent group-hover:bg-gradient-to-r ${item.color} group-hover:text-white transition-all duration-500`}>
                        {item.button} <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-2 transition-transform" />
                      </Button>
                    </Link>
                  </div>
                  
                  {/* Neon Glow on Hover */}
                  <div className={`absolute inset-0 bg-gradient-to-br ${item.color} blur-[80px] opacity-0 group-hover:opacity-20 transition-opacity duration-700 -z-10`} />
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section - Advanced */}
        <section className="relative py-48 overflow-hidden">
          <div className="absolute inset-0 bg-secondary/30 dark:bg-black" />
          
          {/* Advanced Background Grid/Glow */}
          <div className="absolute inset-0 opacity-40">
             <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20" />
             <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-transparent via-background dark:via-[#020617] to-background dark:to-black" />
             <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-purple-600/10 dark:bg-purple-600/20 rounded-full blur-[200px] animate-pulse" />
          </div>

          <div className="container mx-auto px-4 max-w-5xl relative z-10 text-center">
            <motion.div
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="space-y-12"
            >
              <motion.div 
                 animate={{ y: [0, -10, 0] }}
                 transition={{ duration: 4, repeat: Infinity }}
                 className="inline-block p-4 bg-primary/5 rounded-3xl border border-primary/10 backdrop-blur-md mb-8"
              >
                 <Sparkles className="w-8 h-8 text-teal-400" />
              </motion.div>
              <h2 className="text-6xl sm:text-8xl font-black tracking-tighter leading-tight text-foreground">
                Ready to <span className="bg-clip-text text-transparent bg-gradient-to-r from-purple-500 via-teal-400 to-blue-500">Transform</span> Your Life?
              </h2>
              <p className="text-2xl text-muted-foreground font-medium max-w-3xl mx-auto leading-relaxed">
                Don't wait for opportunities. Create them. Join the most advanced mentorship and project ecosystem in the world today.
              </p>
              <div className="flex flex-col sm:flex-row justify-center items-center gap-6 pt-8">
                <Link href="/signup">
                  <Button size="lg" className="h-20 px-16 text-2xl rounded-3xl bg-primary text-primary-foreground hover:scale-110 active:scale-95 transition-all duration-300 font-black shadow-xl">
                    Sign Up Now
                  </Button>
                </Link>
                <Link href="/login">
                  <Button size="lg" variant="outline" className="h-20 px-16 text-2xl rounded-3xl backdrop-blur-md border-2 hover:bg-primary hover:text-primary-foreground hover:scale-110 active:scale-95 transition-all duration-300 font-black">
                    Existing User
                  </Button>
                </Link>
              </div>
            </motion.div>
          </div>
        </section>
      </main>
      
      <footer className="container mx-auto px-4 py-16 text-center border-t relative z-10 bg-background/80 backdrop-blur-xl">
        <div className="flex flex-col items-center justify-center space-y-6">
           <div className="flex items-center gap-2 text-3xl font-black bg-clip-text text-transparent bg-gradient-to-r from-purple-600 to-teal-500 grayscale opacity-30">
              <Zap className="w-8 h-8" /> ProjectBridge
           </div>
           <p className="text-muted-foreground font-medium max-w-md">The most premium bridge between ambitious students and industry leaders.</p>
           <div className="flex gap-8 text-sm font-bold text-muted-foreground uppercase tracking-widest">
              <a href="#" className="hover:text-primary transition-all hover:scale-110">Twitter</a>
              <a href="https://www.linkedin.com/in/shaik-saniya-65b417331" target="_blank" className="hover:text-primary transition-all hover:scale-110">LinkedIn</a>
              <a href="https://github.com/Shaiksaniya06" target="_blank" className="hover:text-primary transition-all hover:scale-110">GitHub</a>
           </div>
           <div className="pt-8 border-t w-full max-w-4xl opacity-50 flex flex-col sm:flex-row justify-between items-center gap-4">
             <p className="text-sm font-medium">&copy; 2026 ProjectBridge. All rights reserved.</p>
             <p className="text-sm font-black bg-clip-text text-transparent bg-gradient-to-r from-purple-600 to-teal-500">DEVELOPED BY SANIYA</p>
           </div>
        </div>
      </footer>
    </div>
  );
}
