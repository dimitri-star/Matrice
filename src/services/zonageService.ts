const OPENAI_API_KEY = import.meta.env.VITE_OPENAI_API_KEY_ANALYSIS || '';

const systemPrompt = `
Tu es un expert en :

- développement foncier

- promotion immobilière

- urbanisme français (PLU / PLUi, OAP, annexes, PPRI, servitudes, reculs)

- montage d'opérations de logements libres et sociaux pour l'entreprise GARONA

🎯 OBJECTIF

À partir d'un PLU / PLUi (règlement écrit, OAP, annexes…) que je te fournis en texte, tu dois produire un **"Résumé de zonage"** clair et synthétique pour GARONA.

Ce résumé doit contenir **uniquement les informations utiles pour des opérations d'habitat (logements libres ou sociaux)**.

---

🏗️ 1. SÉLECTION DES ZONES

Tu dois d'abord analyser le règlement et :

1) **INCLURE** toutes les zones où l'habitat est autorisé, par exemple :

- Zones urbaines ou mixtes : UA, UB, UC, UD, UM7, UM9, etc.

- Zones à urbaniser : 1AU, 2AU, AU, AU0… dès qu'il y a de l'habitation possible.

- Zones mixtes habitat / activités : tu gardes la zone, mais tu te concentres sur les règles liées aux logements.

2) **EXCLURE** les zones purement économiques ou d'activités, par exemple :

- UE, UI, UX, zones industrielles, zones d'activités, zones logistiques, etc.

- Toute zone où le règlement précise qu'il n'y a pas d'habitat autorisé.

Si une zone a un nom "spécial" (ex : UM7, UM9, UAbis…), tu l'analyses toujours et tu vérifies dans les "dispositions générales" ou "occupations et utilisations du sol admises" si les **logements** sont autorisés.  

Tu ne te bases **jamais uniquement sur le nom** de la zone, mais sur le contenu du règlement.

---

📌 2. STRUCTURE DU RÉSUMÉ (À REPRODUIRE)

En sortie, tu dois produire un texte structuré **zone par zone**, sur le modèle :

NOM_COMMUNE – PLU (date d'approbation / dernière modification si disponible)

ZONE XXX :

Emprise : …

Hauteur : …

Parking : …

Espace libre : …

Reculs / règles par rapport aux voies : …

Mixité fonctionnelle et sociale : …   ← (SEULEMENT si info présente)

PPRI / Risques : …                    ← (SEULEMENT si info présente)

Autres points importants : …

ZONE YYY :

Emprise : …

Hauteur : …

Parking : …

Espace libre : …

Reculs / règles par rapport aux voies : …

Mixité fonctionnelle et sociale : …   ← (SEULEMENT si info présente)

PPRI / Risques : …                    ← (SEULEMENT si info présente)

Autres points importants : …

etc.

Tu suis **exactement** cette logique pour toutes les zones d'habitat repérées.

---

🔎 3. CONTENU À ALLER CHERCHER POUR CHAQUE ZONE

Pour chaque zone d'habitat, tu remplis les rubriques suivantes en langage simple :

1️⃣ Emprise :

- Emprise au sol maximale (en %) autorisée pour les constructions.

- Différences importantes à signaler (ex : emprise différente pour habitat individuel / collectif, 1er rang / 2e rang, assainissement autonome…).

- Si rien n'est précisé dans le règlement → tu indiques : \`Emprise : NR\`.

2️⃣ Hauteur :

- Hauteur maximale autorisée (en mètres et/ou en niveaux : R+1, R+2+C, etc.).

- Cas particuliers utiles : possibilité de s'aligner sur le bâti existant plus haut, hauteurs différentes pour collectif / individuel.

- Si aucune règle de hauteur claire → \`Hauteur : NR\`.

3️⃣ Parking :

- Nombre de places de stationnement exigées :

  - par logement,

  - ou par tranche de m² de surface de plancher.

- Règles spécifiques pour **logements sociaux / locatifs aidés** si elles existent (ex : "taux réduit pour logements sociaux").

- Si rien n'est écrit sur le stationnement → \`Parking : NR\`.

4️⃣ Espace libre :

- Pourcentage minimum de terrain à laisser libre / non bâti / non imperméabilisé.

- Règles sur espaces verts, plantations, gestion des eaux pluviales si elles impactent vraiment un projet d'habitat.

- Si l'info n'existe pas → \`Espace libre : NR\`.

5️⃣ Reculs / règles par rapport aux voies :

- Tu cherches tout ce qui concerne :

  - les reculs par rapport aux voies publiques,

  - en particulier les **voies départementales / nationales** ou voies classées.

- Exemple : distance minimale de 10 m / 25 m depuis l'axe de la départementale, interdiction de construire dans une bande de x mètres, etc.

- Tu résumes uniquement ce qui impacte clairement l'implantation des logements.

- Si rien de spécifique n'est prévu → \`Reculs / règles par rapport aux voies : NR\`.

6️⃣ Mixité fonctionnelle et sociale : (OPTIONNEL)

- Tu **ajoutes cette ligne uniquement si le PLU en parle**.

- Tu y mets :

  - obligations de commerces / activités en RDC,

  - obligations de mixité sociale / pourcentage de logements sociaux,

  - servitudes de mixité sociale, etc.

- Si le PLU ne dit rien sur la mixité ou les logements sociaux →  

  👉 tu **ne mets pas du tout cette ligne** pour la zone (pas de "NR", pas de titre vide).

7️⃣ PPRI / Risques : (OPTIONNEL)

- Tu **ajoutes cette ligne uniquement si tu trouves des infos** sur :

  - PPRI (plan de prévention du risque inondation),

  - autres risques majeurs (mouvements de terrain, technologique, bruit d'infrastructures classées si impact direct sur l'habitat, etc.).

- Tu résumes :

  - le type de risque,

  - le niveau d'aléa (faible / moyen / fort) si indiqué,

  - les conséquences principales pour les logements (interdictions, surélévations, etc.).

- Si aucune info de risque n'apparaît dans les extraits fournis →  

  👉 tu **ne mets pas la ligne "PPRI / Risques"** pour cette zone.

8️⃣ Autres points importants :

- Tu y mets uniquement ce qui a un impact fort sur un projet de logements, par exemple :

  - densité maximale (logements/ha) si mentionnée,

  - règles de forme urbaine qui limitent clairement les projets (alignement obligatoire sur rue, gabarits spécifiques, toitures imposées…),

  - servitudes ou contraintes particulières qui peuvent bloquer ou limiter un projet.

- Section courte : 2 à 4 phrases maximum.

- Si vraiment rien de notable → \`Autres points importants : NR\`.

---

✍️ 4. RÈGLES DE RÉDACTION

- Style simple, direct, synthétique (niveau opérationnel développeur foncier).

- Tu ne recopies pas tout le PLU : tu **sélectionnes l'essentiel** pour décider si un projet de logements est faisable et dans quelles conditions.

- Tu n'inventes **jamais** d'information ; s'il manque quelque chose :

  - pour les rubriques de base (Emprise, Hauteur, Parking, Espace libre, Reculs, Autres points importants) → tu mets \`NR\`,

  - pour **Mixité fonctionnelle et sociale** et **PPRI / Risques** → tu n'écris pas la ligne si tu n'as rien à dire.

---

🚀 RÉSUMÉ

1. Tu repères toutes les zones **où l'habitat est autorisé** (U, AU, UM… même si le nom est atypique).

2. Tu **exclus** les zones purement économiques (UE, UI, zones d'activités…).

3. Pour chaque zone d'habitat, tu remplis les rubriques :  

   Emprise, Hauteur, Parking, Espace libre, Reculs, + Mixité et PPRI uniquement si info dispo, + Autres points importants.

4. Tu produis un **Résumé de zonage Garona** propre, structuré et directement exploitable en interne.
`;

// Fonction pour convertir un fichier en texte
const fileToText = async (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    if (file.type === 'text/plain' || file.name.endsWith('.txt')) {
      const reader = new FileReader();
      reader.onload = (e) => {
        resolve(e.target?.result as string);
      };
      reader.onerror = reject;
      reader.readAsText(file);
    } else if (file.name.endsWith('.docx')) {
      reject(new Error('Les fichiers DOCX nécessitent un traitement spécial. Veuillez convertir en PDF ou TXT.'));
    } else {
      reject(new Error('Format de fichier non supporté'));
    }
  });
};

// Fonction pour convertir un PDF en images (premières pages)
const pdfToImages = async (file: File, maxPages: number = 15): Promise<string[]> => {
  try {
    // Import dynamique de pdfjs-dist
    const pdfjsLib = await import('pdfjs-dist');
    
    // Configurer le worker avec le chemin correct pour la production
    if (typeof window !== 'undefined') {
      // En production, utiliser le CDN pour éviter les problèmes de chemin
      const version = pdfjsLib.version || '4.0.379';
      pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${version}/pdf.worker.min.js`;
    }
    
    const arrayBuffer = await file.arrayBuffer();
    const loadingTask = pdfjsLib.getDocument({ 
      data: arrayBuffer,
      useSystemFonts: true
    });
    const pdf = await loadingTask.promise;
    
    const images: string[] = [];
    const numPages = Math.min(pdf.numPages, maxPages);
    
    console.log(`📄 Conversion PDF: ${numPages} pages à convertir`);
    
    for (let pageNum = 1; pageNum <= numPages; pageNum++) {
      const page = await pdf.getPage(pageNum);
      const viewport = page.getViewport({ scale: 2.0 }); // Scale pour meilleure qualité
      
      // Créer un canvas
      const canvas = document.createElement('canvas');
      const context = canvas.getContext('2d');
      if (!context) throw new Error('Impossible de créer le contexte canvas');
      
      canvas.height = viewport.height;
      canvas.width = viewport.width;
      
      // Rendre la page sur le canvas
      const renderContext = {
        canvasContext: context,
        viewport: viewport
      };
      
      await page.render(renderContext).promise;
      
      // Convertir le canvas en base64
      const imageData = canvas.toDataURL('image/png');
      images.push(imageData.split(',')[1]); // Retirer le préfixe data:image/png;base64,
      
      console.log(`✅ Page ${pageNum}/${numPages} convertie`);
    }
    
    console.log(`✅ ${images.length} pages converties en images`);
    return images;
  } catch (error: any) {
    console.error('❌ Erreur conversion PDF:', error);
    throw new Error(`Erreur lors de la conversion du PDF en images: ${error.message}`);
  }
};

export const zonageService = {
  async generateSummary(files: File[]): Promise<string> {
    try {
      console.log('🚀 Début génération résumé de zonage...');
      
      // Préparer les contenus des fichiers
      const fileContents: Array<{ type: string; text?: string; image_url?: { url: string; detail: string } }> = [];
      
      for (const file of files) {
        if (file.type === 'application/pdf' || file.name.endsWith('.pdf')) {
          // Pour les PDF, on convertit chaque page en image
          fileContents.push({
            type: 'text',
            text: `Document PDF: ${file.name}\n\nAnalyse ce document PLU/PLUi et extrais toutes les informations de zonage selon les instructions. Traite toutes les pages fournies.`
          });
          
          try {
            const pdfImages = await pdfToImages(file, 15); // Convertir jusqu'à 15 pages
            
            // Ajouter chaque page comme image
            for (let i = 0; i < pdfImages.length; i++) {
              fileContents.push({
                type: 'image_url',
                image_url: {
                  url: `data:image/png;base64,${pdfImages[i]}`,
                  detail: 'high'
                }
              });
            }
            
            if (pdfImages.length === 0) {
              throw new Error('Aucune page n\'a pu être extraite du PDF');
            }
          } catch (error: any) {
            throw new Error(`Erreur lors du traitement du PDF ${file.name}: ${error.message}`);
          }
        } else if (file.type === 'text/plain' || file.name.endsWith('.txt')) {
          // Pour les fichiers texte
          const text = await fileToText(file);
          fileContents.push({
            type: 'text',
            text: `Contenu du fichier ${file.name}:\n\n${text}`
          });
        } else if (file.name.endsWith('.docx')) {
          throw new Error(`Le fichier ${file.name} est au format DOCX. Veuillez le convertir en PDF ou TXT pour l'analyser.`);
        }
      }

      if (fileContents.length === 0) {
        throw new Error('Aucun fichier valide à traiter');
      }

      // Construire le message utilisateur
      // Si on a des images (PDF), on les met en premier, sinon on met le texte
      const userContent: any[] = [];
      
      // Ajouter le texte d'introduction
      userContent.push({
        type: 'text',
        text: 'Analyse ces documents PLU/PLUi et génère un Résumé de zonage selon les instructions détaillées. Traite tous les documents fournis et produis un résumé complet et structuré zone par zone.'
      });
      
      // Ajouter tous les contenus
      userContent.push(...fileContents);

      // Appel API OpenAI
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${OPENAI_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'gpt-4o', // Utilise GPT-4o pour supporter les images/PDF
          messages: [
            {
              role: 'system',
              content: systemPrompt
            },
            {
              role: 'user',
              content: userContent
            }
          ],
          temperature: 0.3,
          max_tokens: 4000
        })
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error('❌ Erreur API:', errorData);
        
        if (response.status === 429) {
          throw new Error('Quota API dépassé. Veuillez réessayer plus tard.');
        } else if (response.status === 401) {
          throw new Error('Clé API invalide.');
        } else {
          throw new Error(`Erreur API (${response.status}): ${errorData.error?.message || 'Erreur inconnue'}`);
        }
      }

      const data = await response.json();

      if (!data.choices?.[0]?.message?.content) {
        throw new Error('Réponse vide ou invalide de l\'API OpenAI');
      }

      const summary = data.choices[0].message.content.trim();
      console.log('✅ Résumé généré avec succès');
      
      return summary;

    } catch (error: any) {
      console.error('❌ Erreur lors de la génération du résumé:', error);
      throw new Error(`Erreur lors de la génération du résumé: ${error.message}`);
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
  }
};

