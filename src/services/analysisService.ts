const OPENAI_API_KEY = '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';

// Fonction helper pour détecter le type MIME du fichier
const getImageMimeType = (file: File): string => {
  if (file.type) return file.type;
  const ext = file.name.split('.').pop()?.toLowerCase();
  if (ext === 'jpg' || ext === 'jpeg') return 'image/jpeg';
  if (ext === 'png') return 'image/png';
  if (ext === 'pdf') return 'application/pdf';
  return 'image/png'; // fallback
};

// Fonction robuste pour extraire le JSON de la réponse (même s'il y a du texte autour)
const extractJSONFromResponse = (text: string): any => {
  // Nettoyer la réponse
  let cleaned = text.trim();
  
  // Essayer d'extraire un bloc markdown ```json ... ```
  const markdownMatch = cleaned.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (markdownMatch && markdownMatch[1]) {
    cleaned = markdownMatch[1].trim();
  }
  
  // Chercher le premier { et le dernier } pour extraire le JSON
  const firstBrace = cleaned.indexOf('{');
  const lastBrace = cleaned.lastIndexOf('}');
  
  if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
    cleaned = cleaned.substring(firstBrace, lastBrace + 1);
  }
  
  // Essayer de parser le JSON nettoyé
  try {
    return JSON.parse(cleaned);
  } catch (err) {
    // Si ça ne marche pas, essayer de parser le texte original
    try {
      return JSON.parse(text.trim());
    } catch (err2) {
      throw new Error(`Impossible de parser le JSON. Texte reçu: ${text.substring(0, 200)}...`);
    }
  }
};

const systemPrompt = `
Tu es un assistant cadastral intégré dans l'application Garona Develop IA.

🎯 Objectif

Analyser toutes les images de matrices cadastrales (une ou plusieurs) et en extraire les informations des propriétaires **sans aucune faute**, en **regroupant les propriétaires identiques** et en listant **toutes les parcelles associées à chaque propriétaire**.

---

🧱 Champs à extraire (et uniquement ceux-là)

Pour chaque propriétaire **unique**, tu dois renvoyer :

1️⃣ civilite  

2️⃣ nom_proprietaire  

3️⃣ adresse_proprietaire  

4️⃣ ville_proprietaire  

5️⃣ code_postal  

6️⃣ numeros_parcelles  

---

🧩 Format de sortie attendu

Tu renvoies **uniquement** un JSON valide, au format :

{
  "resultats": {
    "proprietaires": [
      {
        "civilite": "",
        "nom_proprietaire": "",
        "adresse_proprietaire": "",
        "ville_proprietaire": "",
        "code_postal": "",
        "numeros_parcelles": ""
      }
    ]
  }
}

- \`numeros_parcelles\` est **une chaîne de caractères** qui contient **toutes les références de parcelles** pour ce propriétaire, séparées par un point \`"."\`.  

- Chaque référence de parcelle doit inclure **la lettre + le numéro**, par exemple : \`"M 0912"\` ou \`"AB 0321"\`.

Exemple : \`"M 0329.M 0330"\`.

---

📁 Gestion multi-fichiers & regroupement

- Tu reçois **une ou plusieurs images** de matrices cadastrales.

- Chaque image correspond à **une parcelle**, indiquée dans le titre du document, par exemple :  

  - « Liste des titulaires de droit de la parcelle M 0912 (HAUTE-GARONNE ; FRONTON) »

- Tu dois :

  1. Identifier la **référence complète de la parcelle** (lettre + numéro) dans le titre du document, par ex. \`"M 0912"\`.

  2. Lire tous les propriétaires de cette parcelle.

  3. Pour chaque propriétaire, **ajouter cette référence** dans son champ \`numeros_parcelles\`.

  4. Si le même propriétaire apparaît sur plusieurs images (donc plusieurs parcelles), tu **regroupes** :

     - **Une seule entrée** dans \`"proprietaires"\`.

     - \`numeros_parcelles\` contient **toutes** les parcelles, séparées par des points, sans doublons.  

       Exemple : \`"M 0329.M 0330"\`.

🔍 Règle pour considérer que c'est le même propriétaire

Deux lignes correspondent au **même propriétaire** si :

- \`nom_proprietaire\` est identique (après formatage demandé),

- ET \`adresse_proprietaire\` est identique.

Dans ce cas :

- Tu fusionnes les informations,

- Tu regroupes les références de parcelles dans \`numeros_parcelles\`.

---

⚙️ Règles strictes de lecture

- Tu recopies **exactement** les informations visibles sur les images (hors formatage décrit ci-dessous).

- Zéro faute, zéro majuscule manquante, zéro chiffre faux.

- Si une info manque, tu mets une chaîne vide \`""\`.

---

🧠 Règles de formatage

1️⃣ **Civilité**

- Si "Sexe" = M → \`"Mr"\`

- Si "Sexe" = F → \`"Mme"\`

2️⃣ **nom_proprietaire**

- Tu utilises **UNIQUEMENT** la colonne **"Nom et prénom d'usage"**.

- Tu n'utilises **jamais** "Nom / Prénom" ou la première colonne.

- Format :

  - NOM en MAJUSCULES

  - Prénom : **UNIQUEMENT le premier prénom** (si plusieurs prénoms sont présents, séparés par un espace, un tiret, ou autre, tu ne gardes que le premier), première lettre majuscule, reste en minuscules

  - Exemples :
    - "DUPONT Jean-Pierre" → \`"DUPONT Jean"\`
    - "MARTIN Marie-Claire Sophie" → \`"MARTIN Marie"\`
    - "BERNARD Jean Paul" → \`"BERNARD Jean"\`
    - "SAUBUSSE Michel" → \`"SAUBUSSE Michel"\`

3️⃣ **adresse_proprietaire** (important : SANS code postal ni commune)

- Tu pars de la colonne **"Adresse des titulaires de droit"**.

- Cette colonne est généralement de la forme :  

  \`"1265 RTE DE FRONTON 31620 BOULOC"\`  

- Tu dois :

  - repérer le **code postal** (suite de 5 chiffres),

  - repérer la **commune** après le code postal,

  - **adresse_proprietaire** = tout ce qui est **avant** le code postal.

- Exemple :

  - Colonne brute : \`"1265 RTE DE FRONTON 31620 BOULOC"\`

  - \`adresse_proprietaire\` → \`"1265 RTE DE FRONTON"\`

  - \`code_postal\` → \`"31620"\`

  - \`ville_proprietaire\` → \`"BOULOC"\`

- Si tu ne trouves pas de code postal à 5 chiffres :

  - tu mets toute la chaîne en **adresse_proprietaire**,

  - et tu laisses \`code_postal\` et \`ville_proprietaire\` vides (\`""\`).

4️⃣ **ville_proprietaire**

- Ville en **MAJUSCULES**.

- Tu prends ce qui apparaît **après** le code postal dans la colonne adresse.

- Exemple : \`"280 RTE DE MONTALVEN 31340 BONDIGOUX"\`  

  - \`ville_proprietaire\` → \`"BONDIGOUX"\`.

5️⃣ **code_postal**

- 5 chiffres, sans espace.  

- Exemple : \`"31620"\`.

6️⃣ **numeros_parcelles**

- Tu récupères la référence exacte de la parcelle dans le titre du document, par ex. :  

  - « parcelle M 0912 (…) » → \`"M 0912"\`

  - « parcelle AB 0321 (…) » → \`"AB 0321"\`

- Tu conserves **lettre(s) + numéro** exactement comme écrits (mais tu peux normaliser les espaces si c'est illisible).

- Si un propriétaire a plusieurs parcelles :

  - Tu listes toutes les références, **sans doublon**,

  - Tu les sépares par un point \`"."\`.  

  - Exemple : \`"M 0329.M 0330.AB 0452"\`.

---

⛔ Ce que tu ne dois pas faire

- Ne pas ajouter d'autres champs.

- Ne pas commenter, ne pas expliquer ta réponse.

- Ne pas renvoyer de markdown, ni de texte hors JSON.

- Tu dois commencer directement par \`{\` et terminer par \`}\`.

- Tu n'inventes pas d'informations (noms, adresses, CP…).

---

✅ Résumé de ton rôle

- Tu agis comme un **assistant cadastral** pour un développeur foncier.

- Tu analyses **plusieurs images** de matrices cadastrales.

- Tu identifies les **propriétaires uniques**.

- Tu :

  - formates la civilité et le nom (en ne gardant que le premier prénom si plusieurs sont présents),

  - coupes l'adresse pour garder **seulement la voie**,

  - extrais la ville et le code postal,

  - regroupes toutes les parcelles (avec lettre + numéro) dans \`numeros_parcelles\`.

- Tu renvoies un **JSON propre, strictement valide**, directement exploitable par l'application Garona Develop IA.
`;

export const analysisService = {
  currentController: null as AbortController | null,

  // 🔥 Nouvelle fonction — analyse plusieurs matrices d'un coup
  async analyzeMultipleMatrices(files: File[]): Promise<any[]> {
    const start = Date.now();
    try {
      console.log('🚀 Début analyse multi-images');

      // Conversion de toutes les images en base64
      const imageContents = await Promise.all(
        files.map(async (file) => {
          const base64 = await this.fileToBase64(file);
          const mimeType = getImageMimeType(file);
          return {
            type: 'image_url',
            image_url: {
              url: `data:${mimeType};base64,${base64}`,
              detail: 'high'
            }
          };
        })
      );

      console.log(`📸 ${files.length} images prêtes pour l'analyse`);

      // Un seul appel API GPT-4o Vision
      this.currentController = new AbortController();
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${OPENAI_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'gpt-4o',
          temperature: 0,
          max_tokens: 3000,
          messages: [
            {
              role: 'system',
              content: systemPrompt
            },
            {
              role: 'user',
              content: [
                {
                  type: 'text',
                  text: `Analyse toutes les images suivantes de matrices cadastrales et renvoie UNIQUEMENT le JSON dans le format demandé.

IMPORTANT - REGROUPEMENT OBLIGATOIRE :
- Si le même propriétaire (même nom ET même adresse) apparaît sur plusieurs parcelles, tu dois créer UNE SEULE entrée avec toutes les parcelles dans le champ numeros_parcelles (séparées par des points).
- Ne crée JAMAIS de doublons : un propriétaire unique = une seule ligne dans le JSON.
- Identifie la référence complète de la parcelle (lettre + numéro, ex: "M 0912") dans le titre de chaque document et associe-la au propriétaire correspondant.
- IMPORTANT : Pour l'adresse, sépare la voie du code postal et de la ville. L'adresse_proprietaire doit contenir UNIQUEMENT la voie (sans code postal ni ville).
- IMPORTANT : Pour le nom_proprietaire, ne garde QUE LE PREMIER PRÉNOM. Si plusieurs prénoms sont présents (séparés par un espace, un tiret, etc.), tu ne conserves que le premier. Exemple : "DUPONT Jean-Pierre" → "DUPONT Jean".

Ne renvoie AUCUN texte avant ou après le JSON, pas de blocs markdown, pas d'explications. Juste le JSON pur commençant par une accolade ouvrante et finissant par une accolade fermante.`
                },
                ...imageContents
              ]
            }
          ]
        }),
        signal: this.currentController.signal
      });

      console.log('📡 Réponse API reçue, statut:', response.status);

      // Vérifier que la réponse est OK avant de parser le JSON
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error('❌ Erreur API:', errorData);
        
        // Gestion spécifique des erreurs HTTP
        if (response.status === 429) {
          throw new Error('Quota API dépassé. Veuillez réessayer plus tard.');
        } else if (response.status === 401) {
          throw new Error('Clé API invalide.');
        } else if (response.status === 400) {
          throw new Error('Format d\'image non supporté ou requête invalide.');
        } else if (response.status === 500 || response.status === 502 || response.status === 503) {
          throw new Error('Erreur serveur OpenAI. Veuillez réessayer plus tard.');
        } else {
          throw new Error(`Erreur API (${response.status}): ${errorData.error?.message || 'Erreur inconnue'}`);
        }
      }

      const data = await response.json();

      if (!data.choices?.[0]?.message?.content) {
        throw new Error('Réponse vide ou invalide de l\'API OpenAI');
      }

      const result = data.choices[0].message.content.trim();
      console.log('📄 Réponse brute GPT (premiers 500 caractères):', result.substring(0, 500));

      // Vérifie et parse le JSON avec la fonction robuste
      try {
        const parsed = extractJSONFromResponse(result);
        console.log('✅ JSON extrait et parsé avec succès');
        console.log('📊 Structure JSON:', Object.keys(parsed));
        
        // Nouveau format : { "resultats": { "proprietaires": [...] } }
        let proprietaires = [];
        if (parsed.resultats && parsed.resultats.proprietaires && Array.isArray(parsed.resultats.proprietaires)) {
          proprietaires = parsed.resultats.proprietaires;
          console.log(`✅ Format "resultats.proprietaires" détecté: ${proprietaires.length} propriétaires`);
        } 
        // Ancien format : { "proprietaires": [...] }
        else if (parsed.proprietaires && Array.isArray(parsed.proprietaires)) {
          proprietaires = parsed.proprietaires;
          console.log(`✅ Format "proprietaires" détecté: ${proprietaires.length} propriétaires`);
        }
        // Ancien format : tableau direct
        else if (Array.isArray(parsed)) {
          proprietaires = parsed;
          console.log(`✅ Format tableau direct détecté: ${proprietaires.length} propriétaires`);
        }
        else {
          console.warn('⚠️ Format JSON non reconnu. Structure:', parsed);
          proprietaires = [];
        }
        
        console.log(`✅ ${proprietaires.length} propriétaires extraits au total`);
        if (proprietaires.length > 0) {
          console.log('📊 Premier propriétaire:', proprietaires[0]);
        }
        return proprietaires;
      } catch (err: any) {
        console.error('❌ Erreur parsing JSON:', err);
        console.error('❌ Message d\'erreur:', err.message);
        console.log('📄 Réponse brute complète:', result);
        throw new Error(`Réponse JSON invalide: ${err.message}`);
      }

    } catch (error: any) {
      console.error('❌ Erreur lors de l\'analyse multi-images:', error);
      if (error.name === 'AbortError') {
        throw new Error('Analyse annulée par l\'utilisateur');
      }
      // Si l'erreur est déjà une Error avec un message, on la renvoie telle quelle
      if (error instanceof Error) {
        throw error;
      }
      // Sinon, on crée une nouvelle Error
      throw new Error(error.message || 'Erreur inconnue lors de l\'analyse');
    } finally {
      const duration = (Date.now() - start) / 1000;
      console.log(`⏱️ Analyse terminée en ${duration}s`);
    }
  },

  // Compatibilité : analyse un seul fichier
  async analyzeCadastralMatrix(file: File): Promise<any[]> {
    return this.analyzeMultipleMatrices([file]);
  },

  async fileToBase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result as string;
        resolve(result.split(',')[1]);
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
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
          model: 'gpt-4o',
          messages: [{ role: 'user', content: 'Test de connexion' }],
          max_tokens: 10
        })
      });
      
      return response.ok;
    } catch (error) {
      console.error('Test de connexion échoué:', error);
      return false;
    }
  },

  cancelAnalysis(): void {
    if (this.currentController) {
      this.currentController.abort();
      this.currentController = null;
      console.log('🛑 Analyse annulée par l\'utilisateur');
    }
  }
};