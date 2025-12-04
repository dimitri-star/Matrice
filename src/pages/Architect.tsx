import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { MessageSquare, Send, History, LogOut, Sparkles, Loader2, RotateCcw } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { ScrollArea } from "@/components/ui/scroll-area";
import { architectChatService } from "@/services/architectChatService";
import { useToast } from "@/hooks/use-toast";

interface Message {
  role: "user" | "assistant";
  content: string;
}

const Architect = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: "Bonjour ! Je suis votre assistant expert en urbanisme et réglementation. Je peux répondre à toutes vos questions sur les PLU, zonages, hauteurs de construction, stationnements et bien plus. Comment puis-je vous aider aujourd'hui ?"
    }
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput("");
    setIsLoading(true);

    // Add user message
    const newMessages: Message[] = [
      ...messages,
      { role: "user", content: userMessage }
    ];
    setMessages(newMessages);

    try {
      console.log('🤖 Envoi message:', userMessage);
      
      // Send to OpenAI API
      const aiResponse = await architectChatService.sendMessage([
        ...newMessages.map(msg => ({ role: msg.role, content: msg.content }))
      ]);
      
      console.log('✅ Réponse IA:', aiResponse);
      
      setMessages([
        ...newMessages,
        { role: "assistant", content: aiResponse }
      ]);
      
    } catch (error) {
      console.error('❌ Erreur chatbot:', error);
      
      setMessages([
        ...newMessages,
        { 
          role: "assistant", 
          content: "Désolé, je rencontre un problème technique. Veuillez réessayer dans quelques instants." 
        }
      ]);
      
      toast({
        title: "Erreur",
        description: "Problème de connexion avec l'assistant IA",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleTestConnection = async () => {
    toast({
      title: "Test de connexion",
      description: "Vérification de l'API OpenAI...",
    });
    
    const isConnected = await architectChatService.testConnection();
    
    if (isConnected) {
      toast({
        title: "✅ Connexion OK",
        description: "L'assistant IA est accessible",
      });
    } else {
      toast({
        title: "❌ Connexion échouée",
        description: "Problème avec l'API OpenAI",
        variant: "destructive",
      });
    }
  };

  const handleResetConversation = () => {
    setMessages([
      {
        role: "assistant",
        content: "Bonjour ! Je suis votre assistant expert en urbanisme et réglementation. Je peux répondre à toutes vos questions sur les PLU, zonages, hauteurs de construction, stationnements et bien plus. Comment puis-je vous aider aujourd'hui ?"
      }
    ]);
    
    toast({
      title: "Conversation réinitialisée",
      description: "Nouvelle conversation démarrée",
    });
  };

  const handleLogout = () => {
    navigate('/');
  };

  return (
    <div className="h-screen flex flex-col bg-background">
      {/* Header */}
      <header className="border-b border-primary/20 bg-background/80 backdrop-blur-xl z-50 shrink-0 shadow-sm">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3">
            <span className="text-xl font-bold metallic">Develop IA</span>
          </Link>
          
          <div className="flex items-center gap-3">
            <span className="text-sm text-muted-foreground">
              Architecte
            </span>
            <Button variant="outline" size="sm" onClick={handleTestConnection}>
              🧪 Test IA
            </Button>
            <Button variant="outline" size="sm" onClick={handleResetConversation}>
              <RotateCcw className="h-4 w-4 mr-2" />
              Nouvelle conversation
            </Button>
            <Button variant="outline" size="sm">
              <History className="h-4 w-4 mr-2" />
              Historique
            </Button>
            <Button variant="ghost" size="sm" onClick={handleLogout}>
              <LogOut className="h-4 w-4 mr-2" />
              Accueil
            </Button>
          </div>
        </div>
      </header>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col container mx-auto px-4 py-6 max-w-4xl overflow-hidden">
        <div className="mb-6 shrink-0">
          <div className="flex items-center gap-3 mb-2">
            <div className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-primary-light">
              <Sparkles className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground">
                Assistant Architecte IA
              </h1>
              <p className="text-sm text-muted-foreground">
                Expert en urbanisme et réglementation PLU
              </p>
            </div>
          </div>
        </div>

        {/* Messages */}
        <Card className="flex-1 mb-4 overflow-hidden flex flex-col">
          <ScrollArea className="flex-1 p-6">
            <div className="space-y-6">
              {messages.map((message, index) => (
                <div
                  key={index}
                  className={`flex gap-3 ${
                    message.role === "user" ? "flex-row-reverse" : "flex-row"
                  }`}
                >
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                      message.role === "user"
                        ? "bg-muted"
                        : "bg-primary-light"
                    }`}
                  >
                    {message.role === "user" ? (
                      <span className="text-xs font-semibold">U</span>
                    ) : (
                      <MessageSquare className="h-4 w-4 text-primary" />
                    )}
                  </div>
                  <div
                    className={`flex-1 rounded-lg p-4 ${
                      message.role === "user"
                        ? "bg-primary text-primary-foreground ml-12"
                        : "bg-muted mr-12"
                    }`}
                  >
                    <p className="text-sm leading-relaxed whitespace-pre-wrap">
                      {message.content}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        </Card>

        {/* Input */}
        <Card className="p-4 shrink-0">
          <form onSubmit={handleSend} className="flex gap-3">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Posez votre question sur l'urbanisme, les PLU, les zonages..."
              className="flex-1"
              disabled={isLoading}
            />
            <Button type="submit" size="icon" disabled={!input.trim() || isLoading}>
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
            </Button>
          </form>
          <p className="text-xs text-muted-foreground mt-2 text-center">
            Exemples : "Quelle hauteur maximale en zone UDa ?" • "Stationnement pour 20 logements ?"
          </p>
        </Card>
      </div>
    </div>
  );
};

export default Architect;
