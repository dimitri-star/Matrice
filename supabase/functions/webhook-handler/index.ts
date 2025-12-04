import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    // Create a Supabase client with the Auth context of the function
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      {
        global: {
          headers: { Authorization: req.headers.get('Authorization')! },
        },
      }
    )

    const { type, table, record, old_record } = await req.json()

    console.log('Webhook received:', { type, table, record })

    // Handle different webhook events
    switch (table) {
      case 'cadastral_analyses':
        await handleCadastralAnalysis(type, record, supabaseClient)
        break
      case 'conversation_messages':
        await handleConversationMessage(type, record, supabaseClient)
        break
      default:
        console.log('Unhandled table:', table)
    }

    return new Response(
      JSON.stringify({ success: true }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  } catch (error) {
    console.error('Webhook error:', error)
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )
  }
})

async function handleCadastralAnalysis(type: string, record: any, supabaseClient: any) {
  if (type === 'INSERT' && record.status === 'pending') {
    console.log('Processing new cadastral analysis:', record.id)
    
    // Update status to processing
    await supabaseClient
      .from('cadastral_analyses')
      .update({ status: 'processing' })
      .eq('id', record.id)

    // Here you would integrate with your AI service
    // For now, we'll simulate processing
    setTimeout(async () => {
      const mockExtractedData = {
        proprietaires: [
          {
            civilite: "M.",
            nom: "Dupont",
            prenom: "Jean",
            adresse: "123 Rue de la Paix",
            ville: "Paris",
            codePostal: "75001"
          }
        ],
        processedAt: new Date().toISOString()
      }

      await supabaseClient
        .from('cadastral_analyses')
        .update({ 
          status: 'completed',
          extracted_data: mockExtractedData
        })
        .eq('id', record.id)

      console.log('Analysis completed:', record.id)
    }, 5000) // Simulate 5 seconds processing
  }
}

async function handleConversationMessage(type: string, record: any, supabaseClient: any) {
  if (type === 'INSERT' && record.role === 'user') {
    console.log('Processing user message:', record.id)
    
    // Here you would integrate with your AI chat service
    // For now, we'll simulate an AI response
    setTimeout(async () => {
      const aiResponse = {
        role: 'assistant',
        content: `Je vais analyser votre question sur "${record.content.substring(0, 50)}..." et vous fournir une réponse précise basée sur la réglementation en vigueur.`,
        conversation_id: record.conversation_id
      }

      await supabaseClient
        .from('conversation_messages')
        .insert(aiResponse)

      console.log('AI response added for conversation:', record.conversation_id)
    }, 2000) // Simulate 2 seconds processing
  }
}
