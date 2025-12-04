import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { FileText, ArrowRight, Building2, Users, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-primary/20 bg-background/80 backdrop-blur-xl supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50 shadow-sm">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-xl font-bold metallic">Develop IA</span>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20 px-4 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-50/50 via-transparent to-blue-50/30 pointer-events-none" />
        <div className="container mx-auto max-w-6xl text-center relative">
          <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full glass text-primary text-sm font-semibold mb-8 shadow-soft">
            <Building2 className="h-4 w-4" />
            Solution IA pour professionnels de l'immobilier
          </div>
          <h1 className="text-5xl md:text-6xl font-bold mb-6 leading-tight">
            Automatisez votre{" "}
            <span className="metallic">développement foncier</span>
          </h1>
          <p className="text-xl text-muted-foreground mb-12 max-w-3xl mx-auto leading-relaxed">
            Analysez automatiquement vos matrices cadastrales et bénéficiez d'un assistant IA expert en urbanisme pour accélérer vos projets immobiliers.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" className="text-lg btn-metallic" asChild>
              <Link to="/developer">
                <FileText className="mr-2 h-5 w-5" />
                Mode Développeur
              </Link>
            </Button>
            <Button size="lg" variant="outline" className="text-lg border-2 border-primary/50 hover:bg-primary/10" asChild>
              <Link to="/architect">
                <Sparkles className="mr-2 h-5 w-5" />
                Mode Architecte
              </Link>
            </Button>
          </div>
        </div>
      </section>


      {/* Mode Selection Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto max-w-6xl">
          <h2 className="text-3xl font-bold text-center mb-12">
            Choisissez votre <span className="metallic">mode de travail</span>
          </h2>
          <div className="grid md:grid-cols-2 gap-8">
            <Card className="card-metallic p-8 hover:shadow-metallic transition-all duration-300 group cursor-pointer" asChild>
              <Link to="/developer">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-glow">
                    <FileText className="h-6 w-6 text-white" />
                  </div>
                  <h3 className="text-2xl font-bold">Mode Développeur</h3>
                </div>
                <p className="text-muted-foreground mb-6">
                  Analysez automatiquement vos matrices cadastrales et générez des résumés de zonage PLU avec l'IA.
                </p>
                <ul className="space-y-2 mb-6">
                  <li className="flex items-center gap-2 text-sm">
                    <span className="text-primary">✓</span>
                    Analyse cadastrale automatique
                  </li>
                  <li className="flex items-center gap-2 text-sm">
                    <span className="text-primary">✓</span>
                    Résumé de zonage PLU/PLUi
                  </li>
                  <li className="flex items-center gap-2 text-sm">
                    <span className="text-primary">✓</span>
                    Export des données structurées
                  </li>
                </ul>
                <Button className="w-full btn-metallic group-hover:scale-105 transition-transform">
                  Accéder au mode Développeur
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </Card>
            
            <Card className="card-metallic p-8 hover:shadow-metallic transition-all duration-300 group cursor-pointer" asChild>
              <Link to="/architect">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-glow">
                    <Sparkles className="h-6 w-6 text-white" />
                  </div>
                  <h3 className="text-2xl font-bold">Mode Architecte</h3>
                </div>
                <p className="text-muted-foreground mb-6">
                  Consultez votre assistant IA expert en urbanisme et réglementation pour toutes vos questions.
                </p>
                <ul className="space-y-2 mb-6">
                  <li className="flex items-center gap-2 text-sm">
                    <span className="text-primary">✓</span>
                    Assistant IA expert en urbanisme
                  </li>
                  <li className="flex items-center gap-2 text-sm">
                    <span className="text-primary">✓</span>
                    Réponses sur PLU et réglementation
                  </li>
                  <li className="flex items-center gap-2 text-sm">
                    <span className="text-primary">✓</span>
                    Conseils personnalisés 24/7
                  </li>
                </ul>
                <Button className="w-full btn-metallic group-hover:scale-105 transition-transform">
                  Accéder au mode Architecte
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </Card>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto max-w-6xl">
          <div className="grid md:grid-cols-3 gap-8">
            <Card className="card-metallic p-8 text-center hover:shadow-metallic transition-all duration-300">
              <div className="text-5xl font-bold metallic mb-3">95%</div>
              <p className="text-muted-foreground font-medium">Gain de temps sur l'analyse</p>
            </Card>
            <Card className="card-metallic p-8 text-center hover:shadow-metallic transition-all duration-300">
              <div className="text-5xl font-bold metallic mb-3">100%</div>
              <p className="text-muted-foreground font-medium">Précision des extractions</p>
            </Card>
            <Card className="card-metallic p-8 text-center hover:shadow-metallic transition-all duration-300">
              <div className="text-5xl font-bold metallic mb-3">24/7</div>
              <p className="text-muted-foreground font-medium">Assistance disponible</p>
            </Card>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-primary/20 py-12 px-4 bg-gradient-to-b from-background to-muted/30">
        <div className="container mx-auto max-w-6xl">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="text-sm text-muted-foreground">
                © 2025 Develop IA
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-primary/60" />
              <span className="text-sm text-muted-foreground">
                Solution professionnelle pour l'immobilier
              </span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;
