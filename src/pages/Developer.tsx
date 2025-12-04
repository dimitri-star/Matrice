import { useState } from "react";
import { Button } from "@/components/ui/button";
import { LogOut, FileText, MapPin } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import ZonageSummary from "@/components/ZonageSummary";
import CadastralAnalysis from "@/components/CadastralAnalysis";

type ActiveSection = "zonage" | "cadastral";

const Developer = () => {
  const [activeSection, setActiveSection] = useState<ActiveSection>("cadastral");
  const { toast } = useToast();
  const navigate = useNavigate();

  const handleLogout = () => {
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-primary/20 bg-background/80 backdrop-blur-xl sticky top-0 z-50 shadow-sm">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3">
            <span className="text-xl font-bold metallic">Develop IA</span>
          </Link>
          
          <div className="flex items-center gap-3">
            <span className="text-sm text-muted-foreground">
              Développeur
            </span>
            <Button variant="ghost" size="sm" onClick={handleLogout}>
              <LogOut className="h-4 w-4 mr-2" />
              Accueil
            </Button>
          </div>
        </div>
      </header>

      {/* Main Layout with Sidebar */}
      <div className="flex">
        {/* Sidebar */}
        <aside className="w-64 border-r border-primary/20 bg-gradient-to-b from-background to-muted/30 min-h-[calc(100vh-4rem)] p-6">
          <div className="mb-6">
            <h2 className="text-sm font-semibold text-primary/70 uppercase tracking-wider mb-4">
              Navigation
            </h2>
            <nav className="space-y-1">
              <Button 
                variant={activeSection === "cadastral" ? "default" : "ghost"}
                className={`w-full justify-start transition-all ${
                  activeSection === "cadastral" 
                    ? "btn-metallic text-white shadow-metallic" 
                    : "hover:bg-primary/10 hover:text-primary text-foreground"
                }`}
                onClick={() => setActiveSection("cadastral")}
              >
                <FileText className="h-4 w-4 mr-3" />
                <span className="font-medium">Analyse des matrices</span>
              </Button>
              <Button
                variant={activeSection === "zonage" ? "default" : "ghost"}
                className={`w-full justify-start transition-all ${
                  activeSection === "zonage" 
                    ? "btn-metallic text-white shadow-metallic" 
                    : "hover:bg-primary/10 hover:text-primary text-foreground"
                }`}
                onClick={() => setActiveSection("zonage")}
              >
                <MapPin className="h-4 w-4 mr-3" />
                <span className="font-medium">Résumé Zonage</span>
              </Button>
            </nav>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 container mx-auto px-4 py-8 max-w-6xl">
          {activeSection === "zonage" && <ZonageSummary />}
          {activeSection === "cadastral" && <CadastralAnalysis />}
        </main>
      </div>
    </div>
  );
};

export default Developer;
