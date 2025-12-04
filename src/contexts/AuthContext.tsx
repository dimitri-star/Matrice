import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { User as SupabaseUser } from '@supabase/supabase-js';

interface User {
  id: string;
  email: string;
  nom: string;
  userType: 'developer' | 'architect';
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string, userType: 'developer' | 'architect') => Promise<boolean>;
  signUp: (email: string, password: string, nom: string, userType: 'developer' | 'architect') => Promise<boolean>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);

  // Fonction simple pour récupérer le profil utilisateur
  const fetchUserProfile = async (supabaseUser: SupabaseUser): Promise<User | null> => {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', supabaseUser.id)
        .single();

      if (error || !data) {
        console.error('Erreur fetchUserProfile:', error);
        return null;
      }

      return {
        id: data.id,
        email: data.email,
        nom: data.nom || '',
        userType: data.user_type
      };
    } catch (error) {
      console.error('Erreur fetchUserProfile:', error);
      return null;
    }
  };

  // Initialisation robuste avec retry
  useEffect(() => {
    const initAuth = async () => {
      try {
        console.log('🔐 Initialisation auth...');
        
        // Récupérer la session existante
        const { data: { session }, error } = await supabase.auth.getSession();
        
        if (error) {
          console.error('❌ Erreur session:', error);
          setUser(null);
          return;
        }
        
        if (session?.user) {
          console.log('✅ Session trouvée:', session.user.email);
          const userProfile = await fetchUserProfile(session.user);
          if (userProfile) {
            console.log('✅ Profil utilisateur chargé:', userProfile.email);
            setUser(userProfile);
          } else {
            console.log('❌ Impossible de charger le profil');
            setUser(null);
          }
        } else {
          console.log('ℹ️ Aucune session active');
          setUser(null);
        }
      } catch (error) {
        console.error('❌ Erreur init auth:', error);
        setUser(null);
      }
    };

    initAuth();

    // Écouter les changements d'authentification avec plus de logs
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      console.log('🔄 Auth state change:', event, session?.user?.email);
      
      if (session?.user) {
        const userProfile = await fetchUserProfile(session.user);
        if (userProfile) {
          console.log('✅ Utilisateur connecté:', userProfile.email);
          setUser(userProfile);
        } else {
          console.log('❌ Profil non trouvé');
          setUser(null);
        }
      } else {
        console.log('ℹ️ Utilisateur déconnecté');
        setUser(null);
      }
    });

    return () => {
      console.log('🧹 Nettoyage subscription auth');
      subscription.unsubscribe();
    };
  }, []);

  const login = async (email: string, password: string, userType: 'developer' | 'architect'): Promise<boolean> => {
    try {
      console.log('🔐 Tentative de connexion:', email);
      
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        console.error('❌ Erreur login:', error);
        return false;
      }

      if (data.user) {
        console.log('✅ Connexion réussie:', data.user.email);
        const userProfile = await fetchUserProfile(data.user);
        if (userProfile) {
          console.log('✅ Profil chargé après login:', userProfile.email);
          setUser(userProfile);
          return true;
        } else {
          console.log('❌ Impossible de charger le profil après login');
          return false;
        }
      }
      
      console.log('❌ Aucun utilisateur retourné');
      return false;
    } catch (error) {
      console.error('❌ Erreur login:', error);
      return false;
    }
  };

  const signUp = async (email: string, password: string, nom: string, userType: 'developer' | 'architect'): Promise<boolean> => {
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
      });

      if (error) {
        console.error('Erreur signUp:', error);
        return false;
      }

      if (data.user) {
        // Mettre à jour le profil utilisateur
        const { error: updateError } = await supabase
          .from('users')
          .update({ 
            user_type: userType,
            nom: nom
          })
          .eq('id', data.user.id);

        if (updateError) {
          console.error('Erreur update profil:', updateError);
        }

        return true;
      }
      
      return false;
    } catch (error) {
      console.error('Erreur signUp:', error);
      return false;
    }
  };

  const logout = async () => {
    await supabase.auth.signOut();
    setUser(null);
  };

  const value = {
    user,
    login,
    signUp,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
