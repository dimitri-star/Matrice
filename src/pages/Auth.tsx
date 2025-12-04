import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Building2, LogIn, UserPlus } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "@/lib/supabase";
import { useToast } from "@/hooks/use-toast";

const Auth = () => {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [userType, setUserType] = useState<"developer" | "architect">("developer");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email || !password) {
      toast({
        title: "Erreur",
        description: "Veuillez remplir tous les champs",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);

    try {
      console.log('🔐 Connexion:', email);
      
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        console.error('❌ Erreur:', error);
        toast({
          title: "Erreur de connexion",
          description: error.message || "Email ou mot de passe incorrect",
          variant: "destructive",
        });
        return;
      }

      if (data.user) {
        console.log('✅ Connecté:', data.user.email);
        
        toast({
          title: "Connexion réussie",
          description: "Redirection vers l'application...",
        });

        // REDIRECTION IMMÉDIATE
        setTimeout(() => {
          navigate(userType === 'developer' ? '/developer' : '/architect');
        }, 1000);
      }
      
    } catch (error: any) {
      console.error('❌ Erreur:', error);
      toast({
        title: "Erreur",
        description: error.message || "Une erreur est survenue",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email || !password || !confirmPassword) {
      toast({
        title: "Erreur",
        description: "Veuillez remplir tous les champs",
        variant: "destructive",
      });
      return;
    }

    if (password.length < 6) {
      toast({
        title: "Erreur",
        description: "Le mot de passe doit contenir au moins 6 caractères",
        variant: "destructive",
      });
      return;
    }

    if (password !== confirmPassword) {
      toast({
        title: "Erreur",
        description: "Les mots de passe ne correspondent pas",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);

    try {
      console.log('📝 Inscription:', email, userType);
      
      // Inscription dans Supabase Auth avec métadonnées
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            user_type: userType
          }
        }
      });

      if (error) {
        console.error('❌ Erreur inscription:', error);
        toast({
          title: "Erreur d'inscription",
          description: error.message || "Une erreur est survenue lors de l'inscription",
          variant: "destructive",
        });
        return;
      }

      if (data.user) {
        console.log('✅ Utilisateur créé:', data.user.email);
        
        // Attendre un peu pour que le trigger crée l'entrée dans users
        await new Promise(resolve => setTimeout(resolve, 500));
        
        // Mettre à jour le user_type dans la table users
        // Le trigger devrait créer l'entrée, mais on la met à jour pour être sûr
        const { error: updateError } = await supabase
          .from('users')
          .update({ user_type: userType })
          .eq('id', data.user.id);

        if (updateError) {
          console.log('⚠️ Tentative de création manuelle de l\'utilisateur...');
          // Si l'utilisateur n'existe pas encore dans la table, on le crée
          const { error: insertError } = await supabase
            .from('users')
            .insert({
              id: data.user.id,
              email: data.user.email || email,
              user_type: userType
            });

          if (insertError) {
            console.error('❌ Erreur création utilisateur:', insertError);
            // Si l'insertion échoue aussi, on continue quand même
            // L'utilisateur pourra se connecter et le trigger créera l'entrée
          } else {
            console.log('✅ Utilisateur créé manuellement dans la table users');
          }
        } else {
          console.log('✅ User_type mis à jour avec succès');
        }

        toast({
          title: "✅ Inscription réussie !",
          description: "Votre compte a été créé. Vous pouvez maintenant vous connecter.",
        });

        // Basculer vers le mode connexion
        setIsSignUp(false);
        setPassword("");
        setConfirmPassword("");
      }
      
    } catch (error: any) {
      console.error('❌ Erreur:', error);
      toast({
        title: "Erreur",
        description: error.message || "Une erreur est survenue",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-muted/30 flex items-center justify-center p-4">
      {/* Header */}
      <div className="absolute top-0 left-0 right-0 border-b border-primary/20 bg-background/80 backdrop-blur-xl shadow-sm">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3">
            <span className="text-xl font-bold metallic">Develop IA</span>
          </Link>
        </div>
      </div>

      {/* Auth Card */}
      <Card className="w-full max-w-md p-8 card-metallic shadow-metallic">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 mb-4 shadow-glow">
            <Building2 className="h-7 w-7 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-foreground mb-2">
            {isSignUp ? "Inscription à Develop IA" : "Connexion à Develop IA"}
          </h1>
          <p className="text-sm text-muted-foreground">
            {isSignUp 
              ? "Créez votre compte professionnel" 
              : "Accédez à votre espace professionnel"
            }
          </p>
        </div>

        {/* Type Selection */}
        <div className="mb-6">
          <Label className="mb-2 block text-sm font-medium">Type de compte</Label>
          <div className="grid grid-cols-2 gap-2">
            <Button 
              type="button"
              variant={userType === "developer" ? "default" : "outline"}
              onClick={() => setUserType("developer")}
              className="w-full"
            >
              Développeur
            </Button>
            <Button 
              type="button"
              variant={userType === "architect" ? "default" : "outline"}
              onClick={() => setUserType("architect")}
              className="w-full"
            >
              Architecte
            </Button>
          </div>
        </div>

        <form onSubmit={isSignUp ? handleSignUp : handleLogin} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email professionnel</Label>
            <Input
              id="email"
              type="email"
              placeholder="vous@garona.fr"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={isLoading}
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="password">Mot de passe</Label>
            <Input
              id="password"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              disabled={isLoading}
            />
            {isSignUp && (
              <p className="text-xs text-muted-foreground">
                Minimum 6 caractères
              </p>
            )}
          </div>

          {isSignUp && (
            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Confirmer le mot de passe</Label>
              <Input
                id="confirmPassword"
                type="password"
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                minLength={6}
                disabled={isLoading}
              />
            </div>
          )}

          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? (
              <>
                <span className="mr-2">⏳</span>
                {isSignUp ? "Inscription en cours..." : "Connexion en cours..."}
              </>
            ) : (
              <>
                {isSignUp ? (
                  <>
                    <UserPlus className="h-4 w-4 mr-2" />
                    Créer mon compte
                  </>
                ) : (
                  <>
                    <LogIn className="h-4 w-4 mr-2" />
                    Se connecter
                  </>
                )}
              </>
            )}
          </Button>
        </form>

        <div className="mt-8 pt-6 border-t space-y-4">
          <p className="text-xs text-center text-muted-foreground">
            {userType === "developer" 
              ? "Accès développeur : analyse de matrices cadastrales"
              : "Accès architecte : assistant IA urbanisme"
            }
          </p>
          
          {!isSignUp && (
            <div className="text-center">
              <p className="text-sm text-muted-foreground mb-2">
                Vous n'avez pas encore de compte ?
              </p>
              <Button
                type="button"
                variant="link"
                onClick={() => {
                  setIsSignUp(true);
                  setPassword("");
                  setConfirmPassword("");
                }}
                className="text-primary hover:underline"
              >
                Créer un compte
              </Button>
            </div>
          )}
          
          {isSignUp && (
            <div className="text-center">
              <p className="text-sm text-muted-foreground mb-2">
                Vous avez déjà un compte ?
              </p>
              <Button
                type="button"
                variant="link"
                onClick={() => {
                  setIsSignUp(false);
                  setPassword("");
                  setConfirmPassword("");
                }}
                className="text-primary hover:underline"
              >
                Se connecter
              </Button>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
};

export default Auth;