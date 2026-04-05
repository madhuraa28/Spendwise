import React from "react";
import { useFinance } from "../../context/FinanceContext";
import { useAuth } from "@/lib/AuthContext";
import { Menu, Moon, Sun, Shield, Eye, Bell } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";

export default function TopBar({ onMenuClick, title }) {
  const { role, setRole, darkMode, setDarkMode } = useFinance();
  const { user } = useAuth();
  
  const userInitial = user?.name ? user.name.charAt(0).toUpperCase() : "U";

  return (
    <header className="sticky top-0 z-20 bg-background/90 backdrop-blur-xl border-b border-border/60">
      <div className="flex items-center justify-between px-5 md:px-8 h-[60px]">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden h-8 w-8 text-muted-foreground"
            onClick={onMenuClick}
          >
            <Menu className="w-5 h-5" />
          </Button>
          <div>
            <h2 className="text-[15px] font-semibold tracking-tight leading-none">{title}</h2>
            <p className="text-[11px] text-muted-foreground mt-0.5 hidden sm:block">
              {new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" })}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Role switcher */}
          <Select value={role} onValueChange={setRole}>
            <SelectTrigger className="w-[120px] h-8 text-[12px] border-border/60 bg-card rounded-lg gap-1.5 font-medium">
              <div className="flex items-center gap-1.5">
                {role === "admin" ? (
                  <span className="w-1.5 h-1.5 rounded-full bg-primary flex-shrink-0" />
                ) : (
                  <span className="w-1.5 h-1.5 rounded-full bg-muted-foreground flex-shrink-0" />
                )}
                <SelectValue />
              </div>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="admin">
                <div className="flex items-center gap-2">
                  <Shield className="w-3.5 h-3.5 text-primary" />
                  Admin
                </div>
              </SelectItem>
              <SelectItem value="viewer">
                <div className="flex items-center gap-2">
                  <Eye className="w-3.5 h-3.5 text-muted-foreground" />
                  Viewer
                </div>
              </SelectItem>
            </SelectContent>
          </Select>

          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-muted-foreground hover:text-foreground rounded-lg"
            onClick={() => setDarkMode(!darkMode)}
          >
            {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </Button>

          {/* Avatar */}
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-purple-500 flex items-center justify-center text-xs font-bold text-white ml-1 cursor-pointer ring-2 ring-background ring-offset-1">
            {userInitial}
          </div>
        </div>
      </div>
    </header>
  );
}