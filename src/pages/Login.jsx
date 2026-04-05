import React, { useState } from "react";
import { useAuth } from "@/lib/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Sparkles, ArrowRight, Loader2, Mail, Lock, User, AlertCircle, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";

export default function Login() {
  const { login, signup, resetPassword } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState("login"); // "login" or "signup"
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorText, setErrorText] = useState("");
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isErrorDialogOpen, setIsErrorDialogOpen] = useState(false);
  
  // Forgot Password state
  const [isForgotModalOpen, setIsForgotModalOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [isForgotLoading, setIsForgotLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorText("");
    
    const cleanEmail = email.trim();
    const cleanPassword = password.trim();
    const cleanName = name.trim();

    if (!cleanEmail || !cleanPassword || (mode === "signup" && !cleanName)) {
      toast.error("Please fill in all fields");
      return;
    }

    setIsLoading(true);
    try {
      if (mode === "login") {
        await login(cleanEmail, cleanPassword);
        toast.success("Welcome back!");
      } else {
        await signup(cleanName, cleanEmail, cleanPassword);
        toast.success("Account created successfully!");
      }
      navigate("/");
    } catch (error) {
      setIsRefreshing(true);
      setTimeout(() => setIsRefreshing(false), 500);

      if (error.message === "USER_NOT_FOUND") {
        toast.error("Account not found. Let's create one for you!", {
          description: "We've switched you to the sign up form.",
          duration: 5000,
        });
        setMode("signup");
      } else {
        // Show dialog for ANY other error (including wrong password)
        setIsErrorDialogOpen(true);
        setErrorText(error.message || "Something went wrong. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    if (!forgotEmail.trim()) {
      toast.error("Please enter your email");
      return;
    }
    setIsForgotLoading(true);
    try {
      const result = await resetPassword(forgotEmail);
      toast.success(result.message);
      setIsForgotModalOpen(false);
      setForgotEmail("");
    } catch (error) {
      toast.error(error.message);
    } finally {
      setIsForgotLoading(false);
    }
  };

  const toggleMode = () => {
    setMode(mode === "login" ? "signup" : "login");
    // Preserve email to make it easier for the user if they were just on the wrong tab
    setPassword("");
    setName("");
    setErrorText("");
    setIsErrorDialogOpen(false);
  };

  const handleInputChange = (setter) => (e) => {
    setter(e.target.value);
    if (errorText) setErrorText("");
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center relative overflow-hidden p-6 font-sans">
      {/* Background patterns */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-[10%] -left-[10%] w-[40%] h-[40%] rounded-full bg-primary/5 blur-[100px]" />
        <div className="absolute -bottom-[10%] -right-[10%] w-[40%] h-[40%] rounded-full bg-purple-500/5 blur-[100px]" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ 
          opacity: 1, 
          y: 0,
          x: isRefreshing ? [0, -10, 10, -10, 10, 0] : 0
        }}
        transition={{ 
          duration: 0.6, 
          ease: "easeOut",
          x: isRefreshing ? { duration: 0.4 } : { duration: 0.6 }
        }}
        className="w-full max-w-[400px] text-center z-10"
      >
        <div className="flex flex-col items-center gap-6 mb-8">
          <motion.div 
            layout
            className={`w-16 h-16 rounded-2xl flex items-center justify-center shadow-2xl transition-colors duration-500 ${
              mode === "login" ? "bg-primary shadow-primary/30" : "bg-indigo-600 shadow-indigo-500/30"
            }`}
          >
            <Sparkles className="w-8 h-8 text-white" />
          </motion.div>
          <motion.div layout>
            <h1 className="text-3xl font-bold tracking-tight text-foreground">SpendWise</h1>
            <p className="text-muted-foreground mt-2 text-sm">Personal finance, redefined.</p>
          </motion.div>
        </div>

        <motion.div 
          layout
          className="bg-card border border-border/60 rounded-3xl p-8 shadow-xl shadow-foreground/5 backdrop-blur-xl text-left overflow-hidden relative"
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={mode}
              initial={{ opacity: 0, x: mode === "login" ? -10 : 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: mode === "login" ? 10 : -10 }}
              transition={{ duration: 0.2 }}
              className="mb-8"
            >
              <h2 className="text-xl font-bold text-foreground">
                {mode === "login" ? "Welcome Back" : "Create Account"}
              </h2>
              <p className="text-[13px] text-muted-foreground mt-1 font-medium">
                {mode === "login" 
                  ? "Enter your details to access your dashboard." 
                  : "Join thousands of users managing their finances."}
              </p>
            </motion.div>
          </AnimatePresence>
          
          <AnimatePresence>
            {errorText && !isErrorDialogOpen && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="mb-6 bg-red-500/10 border border-red-500/20 text-red-500 text-[13px] px-4 py-3 rounded-xl flex items-center gap-3"
              >
                <div className="w-1.5 h-1.5 rounded-full bg-red-500 flex-shrink-0 animate-pulse" />
                <span className="flex-1 font-medium">{errorText}</span>
              </motion.div>
            )}
          </AnimatePresence>
          
          <form onSubmit={handleSubmit} className="space-y-5">
            <AnimatePresence initial={false}>
              {mode === "signup" && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="space-y-2 overflow-hidden"
                >
                  <Label htmlFor="name" className="text-[13px] font-semibold ml-1 text-foreground/70">Full Name</Label>
                  <div className="relative group">
                    <div className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-indigo-500 transition-colors">
                      <User className="w-4 h-4" />
                    </div>
                    <Input
                      id="name"
                      type="text"
                      placeholder="John Doe"
                      className="pl-10 h-12 rounded-xl bg-background/50 border-border/60 focus:ring-indigo-500/20 text-sm"
                      value={name}
                      onChange={handleInputChange(setName)}
                      disabled={isLoading}
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <motion.div layout className="space-y-2">
              <Label htmlFor="email" className="text-[13px] font-semibold ml-1 text-foreground/70">Email Address</Label>
              <div className="relative group">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors">
                  <Mail className="w-4 h-4" />
                </div>
                <Input
                  id="email"
                  type="email"
                  placeholder="admin@spendwise.com"
                  className="pl-10 h-12 rounded-xl bg-background/50 border-border/60 focus:ring-primary/20 text-sm"
                  value={email}
                  onChange={handleInputChange(setEmail)}
                  disabled={isLoading}
                />
              </div>
            </motion.div>

            <motion.div layout className="space-y-2">
              <div className="flex items-center justify-between ml-1">
                <Label htmlFor="password" className="text-[13px] font-semibold text-foreground/70">Password</Label>
                {mode === "login" && (
                  <button 
                    type="button" 
                    onClick={() => setIsForgotModalOpen(true)}
                    className="text-[11px] text-primary hover:underline font-bold transition-all"
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <div className="relative group">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors">
                  <Lock className="w-4 h-4" />
                </div>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  className="pl-10 h-12 rounded-xl bg-background/50 border-border/60 focus:ring-primary/20 text-sm"
                  value={password}
                  onChange={handleInputChange(setPassword)}
                  disabled={isLoading}
                />
              </div>
            </motion.div>

            <motion.div layout>
              <button 
                type="submit"
                className={`w-full h-12 rounded-xl text-[15px] font-bold text-white shadow-lg transition-all duration-300 mt-4 flex items-center justify-center gap-2 active:scale-[0.98] disabled:opacity-70 ${
                  mode === "login" 
                    ? "bg-primary shadow-primary/25 hover:bg-primary/90" 
                    : "bg-indigo-600 shadow-indigo-500/25 hover:bg-indigo-700"
                }`}
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>{mode === "login" ? "Signing in..." : "Creating account..."}</span>
                  </>
                ) : (
                  <>
                    <span>{mode === "login" ? "Sign In" : "Create Account"}</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </motion.div>
          </form>

          <motion.div layout className="mt-8 pt-6 border-t border-border/40 text-center">
            <button 
              onClick={toggleMode}
              className="text-[13px] text-muted-foreground hover:text-primary transition-colors font-medium"
            >
              {mode === "login" 
                ? <>New to SpendWise? <span className="text-primary font-bold ml-1">Join now</span></>
                : <>Already have an account? <span className="text-primary font-bold ml-1">Sign in</span></>}
            </button>
          </motion.div>
        </motion.div>

        <div className="mt-10 text-[11px] text-muted-foreground font-medium uppercase tracking-[0.05em]">
          &copy; {new Date().getFullYear()} SpendWise. All rights reserved.
        </div>
      </motion.div>

      {/* CUSTOM FORGOT PASSWORD MODAL */}
      <AnimatePresence>
        {isForgotModalOpen && (
          <div className="fixed inset-0 z-[999] flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsForgotModalOpen(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-md"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="relative w-full max-w-[380px] bg-white dark:bg-slate-900 rounded-[32px] overflow-hidden shadow-2xl shadow-black/50 border border-border/60"
            >
              <form onSubmit={handleForgotSubmit}>
                <div className="p-8 pb-4 flex flex-col items-center text-center">
                  <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-6 ring-8 ring-primary/5">
                    <Mail className="w-8 h-8 text-primary" />
                  </div>
                  <h3 className="text-xl font-bold text-foreground mb-3 text-[22px]">Reset Password</h3>
                  <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed px-2 font-medium">
                    Enter the email address associated with your account and we'll send you a password reset link.
                  </p>
                </div>
                <div className="px-8 pb-4 mt-2">
                   <div className="space-y-2">
                      <Label htmlFor="forgot-email" className="text-[11px] font-bold uppercase tracking-wider text-foreground/50 ml-1">Account Email</Label>
                      <Input
                        id="forgot-email"
                        type="email"
                        placeholder="your@email.com"
                        className="h-12 rounded-xl bg-background border-border/60 focus:ring-primary/20 text-sm"
                        value={forgotEmail}
                        onChange={(e) => setForgotEmail(e.target.value)}
                        required
                      />
                   </div>
                </div>
                <div className="p-8 pt-4 flex flex-col gap-3">
                  <button 
                    type="submit"
                    disabled={isForgotLoading}
                    className="w-full h-12 rounded-2xl bg-primary text-white font-bold text-sm hover:opacity-90 transition-all active:scale-[0.98] flex items-center justify-center gap-2"
                  >
                    {isForgotLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Sending Link...</span>
                      </>
                    ) : (
                      <>
                        <span>Send Reset Link</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                  <button 
                    type="button"
                    onClick={() => setIsForgotModalOpen(false)}
                    className="w-full h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white font-bold text-sm hover:bg-slate-200 dark:hover:bg-slate-700 transition-all active:scale-[0.98]"
                  >
                    Back to Login
                  </button>
                </div>
              </form>
              <button 
                onClick={() => setIsForgotModalOpen(false)}
                className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 transition-colors"
                type="button"
              >
                <X className="w-5 h-5" />
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* CUSTOM ERROR MODAL - GUARANTEED VISIBLE */}
      <AnimatePresence>
        {isErrorDialogOpen && (
          <div className="fixed inset-0 z-[999] flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsErrorDialogOpen(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-md"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="relative w-full max-w-[380px] bg-white dark:bg-slate-900 rounded-[32px] overflow-hidden shadow-2xl shadow-black/50 border border-border/60"
            >
              <div className="p-8 pb-4 flex flex-col items-center text-center">
                <div className="w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center mb-6 ring-8 ring-red-500/5">
                  <AlertCircle className="w-8 h-8 text-red-500" />
                </div>
                <h3 className="text-xl font-bold text-foreground mb-3 text-[22px]">Authentication Failed</h3>
                <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed px-2 font-medium">
                  {errorText}
                </p>
              </div>
              <div className="p-8 pt-4 flex flex-col gap-3">
                <button 
                  onClick={() => setIsErrorDialogOpen(false)}
                  className="w-full h-12 rounded-2xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold text-sm hover:opacity-90 transition-all active:scale-[0.98]"
                >
                  Try Again
                </button>
                <button 
                  onClick={() => {
                    setIsErrorDialogOpen(false);
                    setMode("signup");
                    setErrorText("");
                  }}
                  className="w-full h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white font-bold text-sm hover:bg-slate-200 dark:hover:bg-slate-700 transition-all active:scale-[0.98]"
                >
                  Create New Account
                </button>
              </div>
              <button 
                onClick={() => setIsErrorDialogOpen(false)}
                className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
