import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://mgxfinkjodepmmjiwjrz.supabase.co'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1neGZpbmtqb2RlcG1taml3anJ6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjE2MTAzOTgsImV4cCI6MjA3NzE4NjM5OH0.CJ80VUme3HZmVM8GMmJxDXKs0lRGyO8oJwo8N_qhO2Y'

const supabase = createClient(supabaseUrl, supabaseKey)

async function testConnection() {
  console.log('🔍 Test de connexion à Supabase...')
  
  try {
    // Test simple de connexion
    const { data, error } = await supabase.from('users').select('count')
    
    if (error && error.code === 'PGRST116') {
      console.log('📋 La table "users" n\'existe pas encore - c\'est normal!')
      console.log('📝 Vous devez créer les tables manuellement dans le dashboard Supabase.')
      return false
    } else if (error) {
      console.error('❌ Erreur de connexion:', error)
      return false
    } else {
      console.log('✅ Connexion réussie! Tables déjà créées.')
      return true
    }
  } catch (error) {
    console.error('❌ Erreur:', error)
    return false
  }
}

// Exécuter le test
testConnection().then(connected => {
  if (!connected) {
    console.log('\n📋 INSTRUCTIONS POUR CRÉER LES TABLES:')
    console.log('1. Allez dans votre dashboard Supabase')
    console.log('2. Cliquez sur "SQL Editor"')
    console.log('3. Copiez et collez le SQL suivant:')
    console.log('\n' + '='.repeat(50))
    console.log(`
-- Table des utilisateurs (extension de auth.users)
CREATE TABLE public.users (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  user_type TEXT NOT NULL CHECK (user_type IN ('developer', 'architect')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Politique RLS (Row Level Security)
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- Politiques pour les utilisateurs
CREATE POLICY "Users can view their own data" ON public.users
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update their own data" ON public.users
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can insert their own data" ON public.users
  FOR INSERT WITH CHECK (auth.uid() = id);

-- Fonction pour créer automatiquement un utilisateur dans notre table
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.users (id, email, user_type)
  VALUES (NEW.id, NEW.email, 'developer'); -- Valeur par défaut
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger pour créer automatiquement un utilisateur
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Désactiver la confirmation d'email pour tous les utilisateurs existants
UPDATE auth.users 
SET email_confirmed_at = NOW() 
WHERE email_confirmed_at IS NULL;
    `)
    console.log('='.repeat(50))
    console.log('4. Cliquez sur "Run" pour exécuter le SQL')
    console.log('5. Redémarrez votre application: npm run dev')
  }
})
