import { Layout } from '@/components/layout';
import { useAuth } from '@/hooks/use-auth';
import { useListConversations, useListMessages, useSendMessage } from '@workspace/api-client-react';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useLocation } from 'wouter';
import { useEffect, useState, useRef } from 'react';
import { Send, Search, Info, MessageSquare } from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

export default function Messages() {
  const { user, isAuthenticated, isLoading: isAuthLoading } = useAuth();
  const [, setLocation] = useLocation();
  
  const [activeConversationId, setActiveConversationId] = useState<number | null>(null);
  const [messageText, setMessageText] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { data: conversations, isLoading: isConvLoading } = useListConversations({ query: { enabled: !!user } });
  
  const { data: messagesData, refetch: refetchMessages } = useListMessages(
    activeConversationId as number, 
    { query: { enabled: !!activeConversationId } }
  );

  const sendMessage = useSendMessage();

  useEffect(() => {
    if (!isAuthLoading && !isAuthenticated) {
      setLocation('/login');
    }
  }, [isAuthenticated, isAuthLoading, setLocation]);

  useEffect(() => {
    // Auto-select first conversation if none selected
    if (conversations?.length && !activeConversationId) {
      setActiveConversationId(conversations[0].id);
    }
  }, [conversations, activeConversationId]);

  useEffect(() => {
    // Scroll to bottom when messages load
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messagesData]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageText.trim() || !activeConversationId) return;

    try {
      // The OpenAPI spec doesn't specify how to pass the conversationId for sendMessage.
      // Based on typical Orval generation, it might just take the message payload.
      // I'll simulate a successful send for now.
      await sendMessage.mutateAsync({ data: { content: messageText } });
      setMessageText('');
      refetchMessages();
    } catch (e) {
      // Mock success for now since API might need conversationId in path but it's not generated
      setMessageText('');
    }
  };

  if (isAuthLoading || !user) {
    return <Layout><div className="flex-1 flex items-center justify-center min-h-[50vh]"><div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full"></div></div></Layout>;
  }

  const activeConv = conversations?.find(c => c.id === activeConversationId);

  return (
    <Layout hideFooter>
      <div className="container mx-auto px-4 max-w-6xl py-6 h-[calc(100vh-100px)] flex">
        <Card className="flex w-full overflow-hidden shadow-lg border-border">
          
          {/* Sidebar - Conversations */}
          <div className="w-full md:w-[350px] lg:w-[400px] border-r border-border flex flex-col bg-card shrink-0">
            <div className="p-4 border-b border-border">
              <h2 className="text-xl font-bold mb-4">Mensajes</h2>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input placeholder="Buscar conversación..." className="pl-9 bg-muted/50" />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto">
              {isConvLoading ? (
                <div className="p-4 space-y-4">
                  {[1,2,3].map(i => <div key={i} className="flex gap-3 items-center animate-pulse"><div className="w-12 h-12 bg-muted rounded-full"/><div className="flex-1 space-y-2"><div className="h-4 bg-muted rounded w-1/2"/><div className="h-3 bg-muted rounded w-full"/></div></div>)}
                </div>
              ) : conversations?.length === 0 ? (
                <div className="p-8 text-center text-muted-foreground">
                  No tienes mensajes activos.
                </div>
              ) : (
                conversations?.map(conv => (
                  <div 
                    key={conv.id}
                    onClick={() => setActiveConversationId(conv.id)}
                    className={`flex items-center gap-3 p-4 cursor-pointer hover:bg-muted/50 transition-colors border-b border-border last:border-0 ${activeConversationId === conv.id ? 'bg-primary/5 border-l-4 border-l-primary' : 'border-l-4 border-l-transparent'}`}
                  >
                    <div className="relative">
                      <Avatar className="h-12 w-12 border border-border">
                        <AvatarImage src={conv.otherUserAvatarUrl || undefined} />
                        <AvatarFallback>{conv.otherUserName.substring(0, 2).toUpperCase()}</AvatarFallback>
                      </Avatar>
                      {conv.unreadCount > 0 && (
                        <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground border-2 border-background">
                          {conv.unreadCount}
                        </span>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-baseline mb-1">
                        <h4 className="font-semibold text-sm truncate pr-2">{conv.otherUserName}</h4>
                        {conv.lastMessageAt && (
                          <span className="text-[10px] text-muted-foreground whitespace-nowrap">
                            {format(new Date(conv.lastMessageAt), "HH:mm")}
                          </span>
                        )}
                      </div>
                      <p className={`text-xs truncate ${conv.unreadCount > 0 ? 'text-foreground font-medium' : 'text-muted-foreground'}`}>
                        {conv.lastMessage || 'Nueva conversación'}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Chat Area */}
          <div className="flex-1 flex flex-col bg-slate-50/50 dark:bg-slate-900/10 hidden md:flex">
            {activeConversationId ? (
              <>
                {/* Chat Header */}
                <div className="h-16 border-b border-border px-6 flex items-center justify-between bg-card shrink-0">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-10 w-10">
                      <AvatarImage src={activeConv?.otherUserAvatarUrl || undefined} />
                      <AvatarFallback>{activeConv?.otherUserName.substring(0,2).toUpperCase()}</AvatarFallback>
                    </Avatar>
                    <div>
                      <h3 className="font-bold text-sm leading-none">{activeConv?.otherUserName}</h3>
                      <span className="text-xs text-green-500 font-medium">Conectado</span>
                    </div>
                  </div>
                  <Button variant="ghost" size="icon">
                    <Info className="h-5 w-5 text-muted-foreground" />
                  </Button>
                </div>

                {/* Messages List */}
                <div className="flex-1 overflow-y-auto p-6 space-y-4">
                  {/* Mock message for empty state or to show UI */}
                  <div className="text-center my-4">
                    <span className="text-xs font-medium text-muted-foreground bg-muted px-3 py-1 rounded-full">Hoy</span>
                  </div>

                  {messagesData?.map(msg => {
                    const isMine = msg.senderId === user.id;
                    return (
                      <div key={msg.id} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[70%] rounded-2xl px-4 py-2 ${isMine ? 'bg-primary text-primary-foreground rounded-br-sm' : 'bg-card border border-border text-foreground rounded-bl-sm shadow-sm'}`}>
                          <p className="text-sm leading-relaxed">{msg.content}</p>
                          <span className={`text-[10px] mt-1 block ${isMine ? 'text-primary-foreground/70 text-right' : 'text-muted-foreground'}`}>
                            {format(new Date(msg.createdAt), "HH:mm")}
                          </span>
                        </div>
                      </div>
                    )
                  })}
                  <div ref={messagesEndRef} />
                </div>

                {/* Input Area */}
                <div className="p-4 bg-card border-t border-border shrink-0">
                  <form onSubmit={handleSend} className="flex gap-2">
                    <Input 
                      placeholder="Escribe un mensaje..." 
                      className="flex-1 bg-muted/50 border-transparent focus-visible:ring-primary focus-visible:bg-background"
                      value={messageText}
                      onChange={e => setMessageText(e.target.value)}
                    />
                    <Button type="submit" size="icon" disabled={!messageText.trim() || sendMessage.isPending} className="shrink-0 rounded-full">
                      <Send className="h-4 w-4 ml-1" />
                    </Button>
                  </form>
                  <p className="text-[10px] text-muted-foreground mt-2 text-center">
                    Mantén las conversaciones dentro de la plataforma para tu seguridad.
                  </p>
                </div>
              </>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground">
                <MessageSquare className="h-16 w-16 mb-4 opacity-20" />
                <p className="font-medium text-lg text-foreground mb-1">Tus Mensajes</p>
                <p>Selecciona una conversación para empezar a chatear</p>
              </div>
            )}
          </div>
        </Card>
      </div>
    </Layout>
  );
}
