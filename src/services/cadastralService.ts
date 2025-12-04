import { supabase } from '@/lib/supabase';

export interface CadastralAnalysis {
  id: string;
  user_id: string;
  file_name: string;
  file_path: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  extracted_data?: any;
  created_at: string;
  updated_at: string;
}

export interface Proprietaire {
  id: string;
  analysis_id: string;
  civilite: string;
  nom_proprietaire: string;
  adresse_proprietaire: string;
  ville_proprietaire: string;
  code_postal: string;
  created_at: string;
}

export const cadastralService = {
  async uploadFile(file: File, userId: string): Promise<string> {
    const fileExt = file.name.split('.').pop();
    const fileName = `${userId}/${Date.now()}.${fileExt}`;
    
    const { data, error } = await supabase.storage
      .from('cadastral-files')
      .upload(fileName, file);

    if (error) throw error;
    return data.path;
  },

  async createAnalysis(fileName: string, filePath: string, userId: string): Promise<CadastralAnalysis> {
    const { data, error } = await supabase
      .from('cadastral_analyses')
      .insert({
        user_id: userId,
        file_name: fileName,
        file_path: filePath,
        status: 'pending'
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async getAnalyses(userId: string): Promise<CadastralAnalysis[]> {
    const { data, error } = await supabase
      .from('cadastral_analyses')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data;
  },

  async updateAnalysisStatus(analysisId: string, status: 'pending' | 'processing' | 'completed' | 'failed', proprietaires?: any[]): Promise<void> {
    const updateData: any = { status };

    const { error } = await supabase
      .from('cadastral_analyses')
      .update(updateData)
      .eq('id', analysisId);

    if (error) throw error;

    // Si on a des propriétaires, les sauvegarder dans la table dédiée
    if (proprietaires && proprietaires.length > 0) {
      await this.saveProprietaires(analysisId, proprietaires);
    }
  },

  async saveProprietaires(analysisId: string, proprietaires: any[]): Promise<void> {
    const proprietairesData = proprietaires.map(prop => ({
      analysis_id: analysisId,
      civilite: prop.civilite,
      nom_proprietaire: prop.nom_proprietaire,
      adresse_proprietaire: prop.adresse_proprietaire,
      ville_proprietaire: prop.ville_proprietaire,
      code_postal: prop.code_postal
    }));

    const { error } = await supabase
      .from('proprietaires')
      .insert(proprietairesData);

    if (error) throw error;
  },

  async getProprietaires(analysisId: string): Promise<Proprietaire[]> {
    const { data, error } = await supabase
      .from('proprietaires')
      .select('*')
      .eq('analysis_id', analysisId)
      .order('created_at', { ascending: true });

    if (error) throw error;
    return data;
  },

  async deleteAnalysis(analysisId: string): Promise<void> {
    const { error } = await supabase
      .from('cadastral_analyses')
      .delete()
      .eq('id', analysisId);

    if (error) throw error;
  },

  async getSignedUrl(filePath: string): Promise<string> {
    const { data, error } = await supabase.storage
      .from('cadastral-files')
      .createSignedUrl(filePath, 3600); // 1 hour

    if (error) throw error;
    return data.signedUrl;
  }
};
