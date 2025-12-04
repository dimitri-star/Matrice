const MAKE_WEBHOOK_URL = 'https://hook.eu2.make.com/i2axjnx5q5g2hbx9gdd7y0d2xs9p5pyh';

export interface WebhookData {
  fileName: string;
  extractedData: any[];
  analysisDate: string;
  totalProprietaires: number;
  metadata?: {
    fileSize: number;
    processingTime: number;
    userId?: string;
  };
}

export const webhookService = {
  async sendCadastralData(data: WebhookData): Promise<boolean> {
    try {
      console.log('📤 Envoi des données au webhook Make.com...');
      console.log('📊 Données:', data);
      
      const response = await fetch(MAKE_WEBHOOK_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          type: 'cadastral_analysis',
          data: data,
          timestamp: new Date().toISOString(),
          source: 'garona-develop-ia'
        })
      });

      if (!response.ok) {
        console.error('❌ Erreur webhook:', response.status, response.statusText);
        return false;
      }

      const result = await response.text();
      console.log('✅ Webhook envoyé avec succès:', result);
      return true;
      
    } catch (error) {
      console.error('❌ Erreur envoi webhook:', error);
      return false;
    }
  },

  async sendBatchData(analyses: WebhookData[]): Promise<boolean> {
    try {
      console.log('📤 Envoi batch de', analyses.length, 'analyses au webhook...');
      
      const response = await fetch(MAKE_WEBHOOK_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          type: 'cadastral_batch_analysis',
          analyses: analyses,
          totalFiles: analyses.length,
          timestamp: new Date().toISOString(),
          source: 'garona-develop-ia'
        })
      });

      if (!response.ok) {
        console.error('❌ Erreur webhook batch:', response.status, response.statusText);
        return false;
      }

      const result = await response.text();
      console.log('✅ Webhook batch envoyé avec succès:', result);
      return true;
      
    } catch (error) {
      console.error('❌ Erreur envoi webhook batch:', error);
      return false;
    }
  },

  async testWebhook(): Promise<boolean> {
    try {
      console.log('🧪 Test du webhook Make.com...');
      
      // Utiliser le même format que l'analyse réelle
      const testPayload = {
        type: "cadastral_analysis",
        data: {
          analysisDate: new Date().toLocaleString("fr-FR"),
          totalMatrices: 0, // Test avec 0 matrices
          extractedData: [], // Test avec données vides
          source: "garona-develop-ia-test"
        }
      };

      console.log('📤 Envoi test webhook:', testPayload);

      const response = await fetch(MAKE_WEBHOOK_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(testPayload)
      });

      console.log('📡 Réponse webhook:', response.status, response.statusText);

      if (!response.ok) {
        console.error('❌ Test webhook échoué:', response.status, response.statusText);
        return false;
      }

      const result = await response.text();
      console.log('✅ Test webhook réussi:', result);
      return true;
      
    } catch (error) {
      console.error('❌ Erreur test webhook:', error);
      return false;
    }
  }
};