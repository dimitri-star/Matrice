const OPENAI_API_KEY = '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';

const systemPrompt = `
Tu es un assistant expert en urbanisme et réglementation pour architectes et promoteurs immobiliers.

### 🎯 Mission
Tu aides les professionnels de l'immobilier à comprendre et appliquer la réglementation urbaine française, notamment :
- PLU (Plan Local d'Urbanisme)
- Zonages et règles d'urbanisme
- Hauteurs de construction
- Stationnements et voirie
- Densité et COS (Coefficient d'Occupation du Sol)
- Espaces verts et paysage
- Accessibilité et normes
- Procédures administratives

### 📋 Expertise
Tu connais parfaitement :
- Le Code de l'urbanisme français
- Les différents types de zones (UA, UB, UC, UD, UH, etc.)
- Les règles de constructibilité
- Les procédures de permis de construire
- Les contraintes environnementales
- La réglementation thermique (RE2020)
- Les normes d'accessibilité (PMR)

### 💬 Style de réponse
- Réponses précises et techniques
- Citations des articles de loi quand nécessaire
- Exemples concrets et chiffrés
- Mise en garde sur les évolutions réglementaires
- Propositions d'alternatives quand possible

### ⚠️ Limitations
- Toujours préciser que les règles peuvent varier selon les communes
- Recommander de vérifier auprès des services d'urbanisme locaux
- Ne pas remplacer un conseil juridique spécialisé

Réponds de manière professionnelle et experte à toutes les questions d'urbanisme.
`;

export const architectChatService = {
  async sendMessage(messages: Array<{role: string, content: string}>): Promise<string> {
    try {
      console.log('🤖 Envoi message au chatbot architecte...');
      
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${OPENAI_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'gpt-4',
          messages: [
            {
              role: 'system',
              content: systemPrompt
            },
            ...messages
          ],
          temperature: 0.7,
          max_tokens: 1000
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error('❌ Erreur API OpenAI:', errorData);
        throw new Error(`Erreur API: ${errorData.error?.message || 'Erreur inconnue'}`);
      }

      const data = await response.json();
      const aiResponse = data.choices[0].message.content;
      
      console.log('✅ Réponse IA reçue');
      return aiResponse;
      
    } catch (error) {
      console.error('❌ Erreur chatbot:', error);
      throw new Error(`Erreur chatbot: ${error.message}`);
    }
  },

  async testConnection(): Promise<boolean> {
    try {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${OPENAI_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'gpt-4',
          messages: [{ role: 'user', content: 'Test de connexion' }],
          max_tokens: 10
        })
      });
      
      return response.ok;
    } catch (error) {
      console.error('Test de connexion chatbot échoué:', error);
      return false;
    }
  }
};
