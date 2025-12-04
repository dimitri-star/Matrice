import { supabase } from '@/lib/supabase';

export interface Conversation {
  id: string;
  user_id: string;
  title: string;
  created_at: string;
  updated_at: string;
}

export interface Message {
  id: string;
  conversation_id: string;
  role: 'user' | 'assistant';
  content: string;
  created_at: string;
}

export const conversationService = {
  async createConversation(userId: string, title?: string): Promise<Conversation> {
    const { data, error } = await supabase
      .from('architect_conversations')
      .insert({
        user_id: userId,
        title: title || 'Nouvelle conversation'
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async getConversations(userId: string): Promise<Conversation[]> {
    const { data, error } = await supabase
      .from('architect_conversations')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data;
  },

  async getConversation(conversationId: string): Promise<Conversation> {
    const { data, error } = await supabase
      .from('architect_conversations')
      .select('*')
      .eq('id', conversationId)
      .single();

    if (error) throw error;
    return data;
  },

  async updateConversationTitle(conversationId: string, title: string): Promise<void> {
    const { error } = await supabase
      .from('architect_conversations')
      .update({ title })
      .eq('id', conversationId);

    if (error) throw error;
  },

  async deleteConversation(conversationId: string): Promise<void> {
    const { error } = await supabase
      .from('architect_conversations')
      .delete()
      .eq('id', conversationId);

    if (error) throw error;
  },

  async getMessages(conversationId: string): Promise<Message[]> {
    const { data, error } = await supabase
      .from('conversation_messages')
      .select('*')
      .eq('conversation_id', conversationId)
      .order('created_at', { ascending: true });

    if (error) throw error;
    return data;
  },

  async addMessage(conversationId: string, role: 'user' | 'assistant', content: string): Promise<Message> {
    const { data, error } = await supabase
      .from('conversation_messages')
      .insert({
        conversation_id: conversationId,
        role,
        content
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async updateMessage(messageId: string, content: string): Promise<void> {
    const { error } = await supabase
      .from('conversation_messages')
      .update({ content })
      .eq('id', messageId);

    if (error) throw error;
  },

  async deleteMessage(messageId: string): Promise<void> {
    const { error } = await supabase
      .from('conversation_messages')
      .delete()
      .eq('id', messageId);

    if (error) throw error;
  }
};
