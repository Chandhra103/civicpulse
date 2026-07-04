import { useState, useRef, useEffect } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Send, Loader2, MessageCircle } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { nanoid } from "nanoid";

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  domain?: string;
}

const DOMAINS = [
  { id: "all", name: "All Domains", icon: "🌐" },
  { id: "transportation", name: "Transportation", icon: "🚗" },
  { id: "safety", name: "Safety", icon: "🚨" },
  { id: "health", name: "Healthcare", icon: "🏥" },
  { id: "environment", name: "Environment", icon: "🌍" },
  { id: "energy", name: "Energy", icon: "⚡" },
  { id: "waste", name: "Waste", icon: "♻️" },
  { id: "education", name: "Education", icon: "📚" },
  { id: "citizen_services", name: "Citizen Services", icon: "👥" },
];

export default function ConversationalAnalytics() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [selectedDomain, setSelectedDomain] = useState("all");
  const [isLoading, setIsLoading] = useState(false);
  const [sessionId] = useState(() => nanoid());
  const scrollRef = useRef<HTMLDivElement>(null);

  const sendMessageMutation = trpc.chat.sendMessage.useMutation();
  const { data: chatHistory } = trpc.chat.getChatHistory.useQuery({ sessionId, limit: 50 });

  // Auto-scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  const handleSendMessage = async () => {
    if (!input.trim()) return;

    const userMessage: Message = {
      id: nanoid(),
      role: 'user',
      content: input,
      timestamp: new Date(),
      domain: selectedDomain !== 'all' ? selectedDomain : undefined
    };

    setMessages(prev => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      const response = await sendMessageMutation.mutateAsync({
        message: input,
        sessionId,
        domain: selectedDomain !== 'all' ? selectedDomain : undefined
      });

      const assistantMessage: Message = {
        id: nanoid(),
        role: 'assistant',
        content: response.response,
        timestamp: new Date(),
        domain: selectedDomain !== 'all' ? selectedDomain : undefined
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      const errorMessage: Message = {
        id: nanoid(),
        role: 'assistant',
        content: "Sorry, I encountered an error processing your query. Please try again.",
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 h-screen flex flex-col">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <MessageCircle className="w-8 h-8" />
            Conversational Analytics
          </h1>
          <p className="text-muted-foreground mt-2">Ask natural language questions about community data</p>
        </div>

        {/* Domain Filter */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Filter by Domain</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {DOMAINS.map(domain => (
                <Badge
                  key={domain.id}
                  variant={selectedDomain === domain.id ? "default" : "outline"}
                  className="cursor-pointer"
                  onClick={() => setSelectedDomain(domain.id)}
                >
                  {domain.icon} {domain.name}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Chat Area */}
        <Card className="flex-1 flex flex-col">
          <CardHeader>
            <CardTitle>Chat History</CardTitle>
            <CardDescription>Your conversation about community insights</CardDescription>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col">
            <ScrollArea className="flex-1 pr-4 mb-4">
              <div className="space-y-4">
                {messages.length === 0 ? (
                  <div className="flex items-center justify-center h-full text-muted-foreground">
                    <p>Start a conversation by asking a question about community data</p>
                  </div>
                ) : (
                  messages.map(msg => (
                    <div
                      key={msg.id}
                      className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                          msg.role === 'user'
                            ? 'bg-primary text-primary-foreground'
                            : 'bg-muted text-muted-foreground'
                        }`}
                      >
                        <p className="text-sm">{msg.content}</p>
                        <p className="text-xs mt-1 opacity-70">
                          {msg.timestamp.toLocaleTimeString()}
                        </p>
                      </div>
                    </div>
                  ))
                )}
                {isLoading && (
                  <div className="flex justify-start">
                    <div className="bg-muted text-muted-foreground px-4 py-2 rounded-lg flex items-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span className="text-sm">Analyzing...</span>
                    </div>
                  </div>
                )}
                <div ref={scrollRef} />
              </div>
            </ScrollArea>

            {/* Input Area */}
            <div className="flex gap-2">
              <Input
                placeholder="Ask a question about community data..."
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyPress={e => e.key === 'Enter' && handleSendMessage()}
                disabled={isLoading}
              />
              <Button
                onClick={handleSendMessage}
                disabled={isLoading || !input.trim()}
                size="icon"
              >
                {isLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Sample Queries */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Sample Queries</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {[
                "What is the current air quality index?",
                "Show me transportation efficiency trends",
                "Are there any safety anomalies?",
                "What are the energy usage predictions?",
                "Summarize healthcare metrics",
                "What actions do you recommend?"
              ].map((query, idx) => (
                <Button
                  key={idx}
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setInput(query);
                  }}
                  className="justify-start text-left h-auto"
                >
                  {query}
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
