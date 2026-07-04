import React from 'react';
import { trpc } from '@/lib/trpc';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CheckCircle2, Clock, AlertCircle, XCircle } from 'lucide-react';
import { toast } from 'sonner';

interface WorkflowAutomationProps {
  domain?: string;
}

export default function WorkflowAutomation({ domain }: WorkflowAutomationProps) {
  const utils = trpc.useUtils();
  const { data: recommendations, isLoading } = trpc.recommendations.getActions.useQuery({ domain });
  const updateStatus = trpc.recommendations.updateStatus.useMutation({
    onSuccess: () => {
      utils.recommendations.getActions.invalidate();
      toast.success('Recommendation status updated');
    }
  });
  const generateRecs = trpc.recommendations.generate.useMutation({
    onSuccess: () => {
      utils.recommendations.getActions.invalidate();
      toast.success('AI recommendations generated');
    }
  });

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800 border-red-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle2 className="w-4 h-4 text-green-600" />;
      case 'in_progress': return <Clock className="w-4 h-4 text-blue-600" />;
      case 'dismissed': return <XCircle className="w-4 h-4 text-gray-400" />;
      default: return <AlertCircle className="w-4 h-4 text-yellow-600" />;
    }
  };

  if (isLoading) return <div>Loading recommendations...</div>;

  return (
    <Card className="border-8 border-[#311B5E]">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-xl font-bold uppercase tracking-tight">AI Decision Support</CardTitle>
        {domain && (
          <Button 
            variant="outline" 
            size="sm" 
            className="border-2 border-[#D4FF1E] bg-[#D4FF1E] text-[#311B5E] hover:bg-[#311B5E] hover:text-[#D4FF1E]"
            onClick={() => generateRecs.mutate({ domain })}
            disabled={generateRecs.isPending}
          >
            {generateRecs.isPending ? 'Generating...' : 'Regenerate AI Actions'}
          </Button>
        )}
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {recommendations?.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No active recommendations. Click regenerate to get AI insights.
            </div>
          ) : (
            recommendations?.map((rec: any) => (
              <div key={rec.id} className="p-4 border-2 border-[#311B5E] rounded-lg bg-white">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    {getStatusIcon(rec.status)}
                    <h4 className="font-bold text-[#311B5E]">{rec.title}</h4>
                  </div>
                  <Badge className={getPriorityColor(rec.priority)}>
                    {rec.priority.toUpperCase()}
                  </Badge>
                </div>
                <p className="text-sm text-gray-600 mb-4">{rec.description}</p>
                <div className="flex gap-2">
                  {rec.status !== 'completed' && (
                    <Button 
                      size="sm" 
                      variant="default"
                      className="bg-[#311B5E] text-white hover:bg-[#311B5E]/90"
                      onClick={() => updateStatus.mutate({ id: rec.id, status: 'completed' })}
                    >
                      Complete
                    </Button>
                  )}
                  {rec.status === 'pending' && (
                    <Button 
                      size="sm" 
                      variant="outline"
                      className="border-[#311B5E] text-[#311B5E]"
                      onClick={() => updateStatus.mutate({ id: rec.id, status: 'in_progress' })}
                    >
                      Start
                    </Button>
                  )}
                  <Button 
                    size="sm" 
                    variant="ghost"
                    className="text-gray-400 hover:text-red-600"
                    onClick={() => updateStatus.mutate({ id: rec.id, status: 'dismissed' })}
                  >
                    Dismiss
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
}
