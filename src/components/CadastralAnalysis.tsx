import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Upload, FileText, Copy, Loader2, AlertCircle, CheckCircle, X, Folder, Check } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { analysisService } from "@/services/analysisService";

// Type pour organiser les fichiers par foncier
type FoncierGroup = {
  foncierNumber: string; // Numéro du foncier (nom du dossier)
  files: File[];
  results: any[];
  isCompleted: boolean;
  isFailed: boolean;
};

const CadastralAnalysis = () => {
  // État pour gérer les groupes de fichiers par foncier
  const [foncierGroups, setFoncierGroups] = useState<Map<string, FoncierGroup>>(new Map());
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [allResults, setAllResults] = useState<any[]>([]);
  const [completedFonciers, setCompletedFonciers] = useState<string[]>([]);
  const [failedFonciers, setFailedFonciers] = useState<string[]>([]);
  const [isCopied, setIsCopied] = useState(false);
  const { toast } = useToast();

  // Fonction pour extraire le numéro de foncier du nom du dossier
  const extractFoncierNumber = (folderPath: string): string => {
    // Le webkitRelativePath a le format "NOM_DOSSIER/fichier.pdf"
    // On extrait le PREMIER segment (le nom du dossier)
    const parts = folderPath.split('/');
    // Le premier segment (index 0) est le nom du dossier
    const folderName = parts[0] || parts[parts.length - 1] || 'Foncier inconnu';
    return folderName.trim();
  };

  // Gestion de l'upload de dossiers
  const handleFolderUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;

    const newGroups = new Map(foncierGroups);
    const files = Array.from(e.target.files);

    // Organiser les fichiers par dossier (foncier)
    files.forEach((file) => {
      // Le webkitRelativePath contient le chemin relatif du fichier
      // Ex: "FONCIER 1/matrice1.pdf" ou "FONCIER OAP/matrice2.pdf"
      const relativePath = (file as any).webkitRelativePath;
      
      if (!relativePath) {
        // Si webkitRelativePath n'est pas disponible, on ne peut pas grouper par dossier
        console.warn('webkitRelativePath non disponible pour:', file.name);
        return;
      }
      
      const foncierNumber = extractFoncierNumber(relativePath);

      if (!newGroups.has(foncierNumber)) {
        newGroups.set(foncierNumber, {
          foncierNumber,
          files: [],
          results: [],
          isCompleted: false,
          isFailed: false,
        });
      }

      const group = newGroups.get(foncierNumber)!;
      group.files.push(file);
    });

    setFoncierGroups(newGroups);
    
    const totalFiles = files.length;
    const totalFonciers = newGroups.size;
    
    toast({
      title: "Dossiers importés",
      description: `${totalFiles} matrice(s) dans ${totalFonciers} foncier(s)`,
    });
  };

  // Gestion de l'upload de fichiers individuels (rétrocompatibilité)
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;

    const newFiles = Array.from(e.target.files);
    const newGroups = new Map(foncierGroups);

    // Si pas de dossier, créer un groupe "Fichiers individuels"
    const defaultFoncier = "Fichiers individuels";
    if (!newGroups.has(defaultFoncier)) {
      newGroups.set(defaultFoncier, {
        foncierNumber: defaultFoncier,
        files: [],
        results: [],
        isCompleted: false,
        isFailed: false,
      });
    }

    const group = newGroups.get(defaultFoncier)!;
    group.files.push(...newFiles);
    setFoncierGroups(newGroups);

    toast({
      title: "Fichiers ajoutés",
      description: `${newFiles.length} matrice(s) cadastrale(s) prête(s) à analyser`,
    });
  };

  const handleTestConnection = async () => {
    toast({
      title: "Test de connexion",
      description: "Vérification de l'API OpenAI...",
    });
    
    const isConnected = await analysisService.testConnection();
    
    if (isConnected) {
      toast({
        title: "✅ Connexion OK",
        description: "L'API OpenAI est accessible",
      });
    } else {
      toast({
        title: "❌ Connexion échouée",
        description: "Problème avec l'API OpenAI",
        variant: "destructive",
      });
    }
  };

  const handleCancelAnalysis = () => {
    analysisService.cancelAnalysis();
    setIsAnalyzing(false);
    toast({
      title: "Analyse annulée",
      description: "L'analyse a été interrompue par l'utilisateur",
    });
  };

  const handleAnalyze = async () => {
    if (foncierGroups.size === 0) {
      toast({
        title: "Erreur",
        description: "Veuillez sélectionner des fichiers ou dossiers",
        variant: "destructive",
      });
      return;
    }

    setIsAnalyzing(true);
    setCompletedFonciers([]);
    setFailedFonciers([]);
    setAllResults([]);

    try {
      const allResultsByFoncier: any[] = [];
      let totalSuccess = 0;
      let totalFailed = 0;

      // Traiter chaque foncier (dossier) séparément
      for (const [foncierNumber, group] of foncierGroups.entries()) {
        console.log(`🏢 Traitement foncier: ${foncierNumber} (${group.files.length} fichiers)`);

        try {
          // Analyser toutes les matrices du foncier en une seule fois
          const extractedData = await analysisService.analyzeMultipleMatrices(group.files);
          
          if (extractedData?.length > 0) {
            // Ajouter le numéro de foncier à chaque résultat
            const dataWithFoncier = extractedData.map((item) => ({
              ...item,
              numero_foncier: foncierNumber,
            }));

            allResultsByFoncier.push(...dataWithFoncier);

            // Mettre à jour le groupe
            setFoncierGroups((prev) => {
              const updated = new Map(prev);
              const updatedGroup = { ...group, results: dataWithFoncier, isCompleted: true };
              updated.set(foncierNumber, updatedGroup);
              return updated;
            });

            setCompletedFonciers((prev) => [...prev, foncierNumber]);
            totalSuccess += group.files.length;
            console.log(`✅ Foncier ${foncierNumber}: ${extractedData.length} propriétaires extraits`);
          } else {
            console.log(`⚠️ Foncier ${foncierNumber}: Aucune donnée extraite`);
            setFoncierGroups((prev) => {
              const updated = new Map(prev);
              const updatedGroup = { ...group, isCompleted: true };
              updated.set(foncierNumber, updatedGroup);
              return updated;
            });
            setCompletedFonciers((prev) => [...prev, foncierNumber]);
          }
        } catch (error: any) {
          console.error(`❌ Erreur foncier ${foncierNumber}:`, error);
          setFoncierGroups((prev) => {
            const updated = new Map(prev);
            const updatedGroup = { ...group, isFailed: true };
            updated.set(foncierNumber, updatedGroup);
            return updated;
          });
          setFailedFonciers((prev) => [...prev, foncierNumber]);
          totalFailed += group.files.length;
        }
      }

      // Regrouper tous les résultats
      const groupedResults = groupProprietaires(allResultsByFoncier);
      setAllResults(groupedResults);

      // Afficher un message de succès
      if (groupedResults.length > 0) {
        toast({
          title: "🎉 Analyse terminée !",
          description: `${foncierGroups.size} foncier(s) - ${totalSuccess} matrices - ${groupedResults.length} propriétaires uniques`,
        });
      } else {
        toast({
          title: "⚠️ Analyse terminée",
          description: `${foncierGroups.size} foncier(s) analysés - Aucune donnée extraite`,
          variant: "destructive",
        });
      }

    } catch (error: any) {
      console.error('❌ Erreur générale:', error);
      toast({
        title: "Erreur",
        description: `Erreur lors de l'analyse: ${error.message}`,
        variant: "destructive",
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleCopyToClipboard = async () => {
    if (allResults.length === 0) {
      toast({
        title: "Erreur",
        description: "Aucune donnée à copier",
        variant: "destructive",
      });
      return;
    }

    try {
      // Format CSV avec séparateur tabulation pour Excel
      const headers = ['Foncier', 'Civilité', 'Nom propriétaire', 'Adresse propriétaire', 'Ville propriétaire', 'Code postal', 'Numéros de parcelles'];
      const rows = allResults.map((result) => [
        result.numero_foncier || '',
        result.civilite || '',
        result.nom_proprietaire || '',
        result.adresse_proprietaire || '',
        result.ville_proprietaire || '',
        result.code_postal || '',
        result.numeros_parcelles || ''
      ]);

      // Créer le texte CSV
      const csvContent = [
        headers.join('\t'),
        ...rows.map(row => row.join('\t'))
      ].join('\n');

      // Copier dans le presse-papier
      await navigator.clipboard.writeText(csvContent);
      
      setIsCopied(true);
      toast({
        title: "✅ Copié !",
        description: `${allResults.length} propriétaires copiés dans le presse-papier`,
      });

      // Réinitialiser l'état après 2 secondes
      setTimeout(() => {
        setIsCopied(false);
      }, 2000);
    } catch (error: any) {
      console.error('❌ Erreur lors de la copie:', error);
      toast({
        title: "❌ Erreur de copie",
        description: `Erreur: ${error.message}`,
        variant: "destructive",
      });
    }
  };

  const groupProprietaires = (proprietaires: any[]): any[] => {
    const groupedMap = new Map<string, any>();
    
    proprietaires.forEach((prop) => {
      const normalizedNom = (prop.nom_proprietaire || '').trim().toUpperCase();
      const normalizedAdresse = (prop.adresse_proprietaire || '').trim().toUpperCase();
      const key = `${normalizedNom}|${normalizedAdresse}`;
      
      if (groupedMap.has(key)) {
        const existing = groupedMap.get(key);
        const existingParcelles = (existing.numeros_parcelles || '').split('.').filter((p: string) => p.trim());
        const newParcelles = (prop.numeros_parcelles || '').split('.').filter((p: string) => p.trim());
        const allParcelles = [...new Set([...existingParcelles, ...newParcelles])];
        existing.numeros_parcelles = allParcelles.join('.');
        
        // Fusionner les numéros de foncier
        const existingFonciers = existing.numero_foncier 
          ? existing.numero_foncier.split(',').filter((f: string) => f.trim())
          : [];
        const newFonciers = prop.numero_foncier 
          ? prop.numero_foncier.split(',').filter((f: string) => f.trim())
          : [];
        const allFonciers = [...new Set([...existingFonciers, ...newFonciers])];
        existing.numero_foncier = allFonciers.join(',');
      } else {
        groupedMap.set(key, { ...prop });
      }
    });
    
    return Array.from(groupedMap.values());
  };

  return (
    <div className="space-y-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground mb-2">
          Analyse de matrices cadastrales
        </h1>
        <p className="text-muted-foreground">
          Importez vos dossiers (un par foncier) ou des fichiers individuels pour une extraction automatique
        </p>
      </div>

      {/* Upload Section */}
      <Card className="p-8 mb-6 shadow-lg border-primary/20 bg-gradient-to-br from-white to-primary-light/30">
        <div className="text-center space-y-6">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary-light mb-4 shadow-md">
            <Upload className="h-8 w-8 text-primary" />
          </div>
          <h2 className="text-xl font-semibold mb-2">
            Importer des matrices cadastrales
          </h2>
          <p className="text-sm text-muted-foreground mb-6">
            Formats acceptés : PDF, PNG, JPG (max 20MB par fichier)
          </p>
          
          <div className="flex gap-4 justify-center">
            {/* Upload de dossiers */}
            <div>
              <Input
                type="file"
                webkitdirectory=""
                directory=""
                multiple
                accept=".pdf,.png,.jpg,.jpeg"
                onChange={handleFolderUpload}
                className="hidden"
                id="folder-upload"
              />
              <label htmlFor="folder-upload">
                <Button asChild className="cursor-pointer bg-background hover:bg-primary hover:text-primary-foreground border-primary/30 shadow-sm hover:shadow-md transition-all" variant="outline">
                  <span>
                    <Folder className="h-4 w-4 mr-2" />
                    Sélectionner un dossier (foncier)
                  </span>
                </Button>
              </label>
            </div>

            {/* Upload de fichiers individuels */}
            <div>
              <Input
                type="file"
                multiple
                accept=".pdf,.png,.jpg,.jpeg"
                onChange={handleFileUpload}
                className="hidden"
                id="file-upload"
              />
              <label htmlFor="file-upload">
                <Button asChild className="cursor-pointer border-primary/30 shadow-sm hover:shadow-md hover:bg-primary hover:text-primary-foreground transition-all" variant="outline">
                  <span>
                    <FileText className="h-4 w-4 mr-2" />
                    Sélectionner des fichiers
                  </span>
                </Button>
              </label>
            </div>
          </div>
        </div>
      </Card>

      {/* Progress Section */}
      {isAnalyzing && (
        <Card className="p-6 mb-6 border-blue-200 bg-blue-50/50">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-blue-900">⚡ Analyse en cours</h3>
              <div className="flex items-center gap-4 text-sm">
                <span className="text-blue-600 font-medium">
                  {completedFonciers.length + failedFonciers.length} / {foncierGroups.size} foncier(s) traités
                </span>
                <Button 
                  variant="destructive" 
                  size="sm" 
                  onClick={handleCancelAnalysis}
                  className="bg-red-500 hover:bg-red-600"
                >
                  <X className="h-4 w-4 mr-2" />
                  Annuler
                </Button>
              </div>
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-blue-800">
                  Traitement de {foncierGroups.size} foncier(s) ({Array.from(foncierGroups.values()).reduce((sum, g) => sum + g.files.length, 0)} fichiers)
                </span>
                <span className="text-blue-600">
                  {Math.round(((completedFonciers.length + failedFonciers.length) / foncierGroups.size) * 100)}%
                </span>
              </div>
              <div className="w-full bg-blue-200 rounded-full h-3">
                <div 
                  className="bg-blue-600 h-3 rounded-full transition-all duration-300"
                  style={{ width: `${((completedFonciers.length + failedFonciers.length) / foncierGroups.size) * 100}%` }}
                ></div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4 text-sm">
              <div className="text-center">
                <div className="text-primary font-bold text-lg">{completedFonciers.length}</div>
                <div className="text-primary/80">Terminés</div>
              </div>
              <div className="text-center">
                <div className="text-red-600 font-bold text-lg">{failedFonciers.length}</div>
                <div className="text-red-700">Échoués</div>
              </div>
              <div className="text-center">
                <div className="text-blue-600 font-bold text-lg">{foncierGroups.size - completedFonciers.length - failedFonciers.length}</div>
                <div className="text-blue-700">En cours</div>
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* Fonciers Preview */}
      {foncierGroups.size > 0 && (
        <Card className="p-6 mb-6 shadow-md border-primary/20 bg-gradient-to-br from-white to-primary-light/20">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">
              Fonciers importés ({foncierGroups.size})
            </h3>
            <Button onClick={handleAnalyze} size="sm" disabled={isAnalyzing} className="bg-primary hover:bg-primary-hover text-primary-foreground shadow-md hover:shadow-lg transition-all">
              {isAnalyzing ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Analyse en cours...
                </>
              ) : (
                "Lancer l'analyse"
              )}
            </Button>
          </div>
          
          <div className="space-y-4">
            {Array.from(foncierGroups.entries()).map(([foncierNumber, group]) => {
              const isCompleted = completedFonciers.includes(foncierNumber);
              const isFailed = failedFonciers.includes(foncierNumber);
              
              return (
                <div 
                  key={foncierNumber}
                  className={`p-4 rounded-lg border transition-all shadow-sm ${
                    isCompleted ? 'bg-primary-light/50 border-primary/40 shadow-primary/10' :
                    isFailed ? 'bg-red-50 border-red-200 shadow-red-100' :
                    'bg-muted/50 border-primary/20 shadow-primary/5'
                  }`}
                >
                  <div className="flex items-start gap-3 mb-2">
                    {isCompleted ? (
                      <CheckCircle className="h-5 w-5 text-primary mt-0.5" />
                    ) : isFailed ? (
                      <AlertCircle className="h-5 w-5 text-red-600 mt-0.5" />
                    ) : (
                      <Folder className="h-5 w-5 text-primary mt-0.5" />
                    )}
                    <div className="flex-1">
                      <h4 className="font-semibold text-sm mb-1">
                        Foncier: {foncierNumber}
                      </h4>
                      <p className="text-xs text-muted-foreground">
                        {group.files.length} matrice(s)
                        {isCompleted && group.results.length > 0 && (
                          <span className="ml-2 text-primary">
                            • {group.results.length} propriétaire(s) extrait(s)
                          </span>
                        )}
                      </p>
                    </div>
                  </div>
                  
                  {/* Liste des fichiers du foncier */}
                  <div className="ml-8 mt-2 space-y-1">
                    {group.files.map((file, idx) => (
                      <div key={idx} className="flex items-center gap-2 text-xs text-muted-foreground">
                        <FileText className="h-3 w-3" />
                        <span className="truncate">{file.name}</span>
                        <span className="text-xs">
                          ({(file.size / 1024 / 1024).toFixed(2)} MB)
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      )}

      {/* Results Section */}
      <Card className="p-6 shadow-md border-primary/20 bg-gradient-to-br from-white to-primary-light/20">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">Résultats de l'analyse</h3>
          <Button 
            variant="outline" 
            size="sm" 
            disabled={allResults.length === 0}
            onClick={handleCopyToClipboard}
            className="border-primary/30 hover:bg-primary hover:text-primary-foreground shadow-sm hover:shadow-md transition-all"
          >
            {isCopied ? (
              <>
                <Check className="h-4 w-4 mr-2" />
                Copié !
              </>
            ) : (
              <>
                <Copy className="h-4 w-4 mr-2" />
                Copier
              </>
            )}
          </Button>
        </div>
        
        {allResults.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-2 text-sm font-medium">Foncier</th>
                  <th className="text-left p-2 text-sm font-medium">Civilité</th>
                  <th className="text-left p-2 text-sm font-medium">Nom propriétaire</th>
                  <th className="text-left p-2 text-sm font-medium">Adresse propriétaire</th>
                  <th className="text-left p-2 text-sm font-medium">Ville propriétaire</th>
                  <th className="text-left p-2 text-sm font-medium">Code postal</th>
                  <th className="text-left p-2 text-sm font-medium">Numéros de parcelles</th>
                </tr>
              </thead>
              <tbody>
                {allResults.map((result, index) => (
                  <tr key={index} className="border-b hover:bg-muted/50">
                    <td className="p-2 text-sm font-medium">{result.numero_foncier || '-'}</td>
                    <td className="p-2 text-sm">{result.civilite || ''}</td>
                    <td className="p-2 text-sm font-medium">{result.nom_proprietaire || ''}</td>
                    <td className="p-2 text-sm">{result.adresse_proprietaire || ''}</td>
                    <td className="p-2 text-sm">{result.ville_proprietaire || ''}</td>
                    <td className="p-2 text-sm">{result.code_postal || ''}</td>
                    <td className="p-2 text-sm font-mono text-xs">{result.numeros_parcelles || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-12 text-muted-foreground">
            <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>Aucune analyse en cours</p>
            <p className="text-sm mt-1">
              Importez des dossiers ou fichiers pour commencer
            </p>
          </div>
        )}
      </Card>
    </div>
  );
};

export default CadastralAnalysis;





