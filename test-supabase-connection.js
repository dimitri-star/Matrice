import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://mgxfinkjodepmmjiwjrz.supabase.co'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1neGZpbmtqb2RlcG1taml3anJ6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjE2MTAzOTgsImV4cCI6MjA3NzE4NjM5OH0.t-6KE6JE5Kr6rOiDjdTm_TxVmDOhklecehx7Yi9-CXg'

const supabase = createClient(supabaseUrl, supabaseKey)

async function testSupabaseConnection() {
  console.log('🔍 Test de connexion à Supabase...')
  console.log('URL:', supabaseUrl)
  console.log('Key:', supabaseKey.substring(0, 30) + '...')
  
  try {
    // Test de connexion basique
    const { data, error } = await supabase.auth.getSession()
    
    if (error) {
      console.log('❌ Erreur de connexion:', error.message)
      return false
    }
    
    console.log('✅ Connexion à Supabase réussie!')
    
    // Test de la table users
    console.log('🗄️ Vérification de la table users...')
    const { data: tableData, error: tableError } = await supabase
      .from('users')
      .select('count')
    
    if (tableError && tableError.code === 'PGRST116') {
      console.log('📋 La table "users" n\'existe pas encore')
      console.log('✅ Connexion fonctionne, prêt à créer les tables')
      return 'ready_to_create'
    } else if (tableError) {
      console.log('❌ Erreur table:', tableError.message)
      return false
    } else {
      console.log('✅ Table users existe déjà!')
      return 'table_exists'
    }
    
  } catch (error) {
    console.log('❌ Erreur:', error.message)
    return false
  }
}

// Exécuter le test
testSupabaseConnection().then(result => {
  if (result === 'ready_to_create') {
    console.log('🚀 Prêt à créer les tables!')
  } else if (result === 'table_exists') {
    console.log('🎉 Tout est déjà configuré!')
  } else {
    console.log('💥 Problème de connexion')
  }
})
