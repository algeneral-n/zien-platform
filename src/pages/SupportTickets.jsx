import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Ticket, Plus, MessageSquare, Clock, CheckCircle, AlertCircle, TrendingUp, Star } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import AIKnowledgeAssistant from "../components/support/AIKnowledgeAssistant";
import SatisfactionSurvey from "../components/support/SatisfactionSurvey";
import SentimentAnalyzer from "../components/ai/SentimentAnalyzer";
import AutoTicketCategorizer from "../components/support/AutoTicketCategorizer";
import AIResponseGenerator from "../components/support/AIResponseGenerator";
import WorkflowBuilder from "../components/workflow/WorkflowBuilder";
import { WorkflowExecutor } from "../components/workflow/WorkflowExecutor";
import EnhancedKnowledgeAssistant from "../components/knowledge/EnhancedKnowledgeAssistant";

export default function SupportTickets() {
  const [user, setUser] = useState(null);
  const [showDialog, setShowDialog] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [showSurvey, setShowSurvey] = useState(false);
  const [formData, setFormData] = useState({
    subject: "",
    description: "",
    category: "general",
    priority: "medium"
  });

  const queryClient = useQueryClient();

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    const userData = await base44.auth.me();
    setUser(userData);
  };

  const { data: tickets = [] } = useQuery({
    queryKey: ['support_tickets', user?.email],
    queryFn: () => base44.entities.SupportTicket.filter(
      user?.role === 'admin' ? {} : { user_email: user.email },
      '-created_date'
    ),
    enabled: !!user
  });

  const createMutation = useMutation({
    mutationFn: async (data) => {
      const ticketNumber = `TK-${Date.now()}`;
      const ticket = await base44.entities.SupportTicket.create({
        ...data,
        user_email: user.email,
        ticket_number: ticketNumber
      });

      // Execute workflows
      await WorkflowExecutor.executeWorkflows(ticket, 'ticket_created');

      return ticket;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['support_tickets']);
      setShowDialog(false);
      resetForm();
      toast.success("تم إنشاء التذكرة بنجاح");
    }
  });

  const resolveTicket = useMutation({
    mutationFn: async ({ id, aiSolution }) => {
      await base44.entities.SupportTicket.update(id, {
        status: 'resolved',
        resolved_date: new Date().toISOString(),
        ai_suggestion: aiSolution,
        auto_resolved: !!aiSolution
      });
    },
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries(['support_tickets']);
      setShowSurvey(true);
      setSelectedTicket(id);
      toast.success('تم حل التذكرة');
    }
  });

  const resetForm = () => {
    setFormData({
      subject: "",
      description: "",
      category: "general",
      priority: "medium"
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    createMutation.mutate(formData);
  };

  const getStatusColor = (status) => {
    const colors = {
      open: "bg-blue-100 text-blue-700",
      in_progress: "bg-yellow-100 text-yellow-700",
      waiting_response: "bg-orange-100 text-orange-700",
      resolved: "bg-green-100 text-green-700",
      closed: "bg-gray-100 text-gray-700"
    };
    return colors[status] || colors.open;
  };

  const stats = {
    total: tickets.length,
    open: tickets.filter(t => t.status === 'open').length,
    inProgress: tickets.filter(t => t.status === 'in_progress').length,
    resolved: tickets.filter(t => t.status === 'resolved').length
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-purple-500 to-pink-600 rounded-3xl p-8 text-white shadow-2xl"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-white/20 backdrop-blur-xl rounded-2xl flex items-center justify-center">
              <Ticket className="w-10 h-10 text-white" />
            </div>
            <div>
              <h1 className="text-4xl font-bold mb-2">تذاكر الدعم</h1>
              <p className="text-lg text-white/90">نحن هنا لمساعدتك</p>
            </div>
          </div>
          <Dialog open={showDialog} onOpenChange={setShowDialog}>
            <DialogTrigger asChild>
              <Button className="bg-white text-purple-600 hover:bg-purple-50">
                <Plus className="w-4 h-4 ml-2" />
                تذكرة جديدة
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>إنشاء تذكرة دعم جديدة</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4 mt-4">
                <div>
                  <Label>الموضوع *</Label>
                  <Input
                    value={formData.subject}
                    onChange={(e) => setFormData({...formData, subject: e.target.value})}
                    required
                    placeholder="اختصر مشكلتك في سطر"
                  />
                </div>
                <div>
                  <Label>الوصف التفصيلي *</Label>
                  <Textarea
                    value={formData.description}
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                    required
                    rows={4}
                    placeholder="اشرح المشكلة بالتفصيل..."
                  />
                </div>


                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>الفئة</Label>
                    <Select value={formData.category} onValueChange={(v) => setFormData({...formData, category: v})}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="technical">تقني</SelectItem>
                        <SelectItem value="billing">الفواتير</SelectItem>
                        <SelectItem value="feature_request">طلب ميزة</SelectItem>
                        <SelectItem value="bug_report">بلاغ خلل</SelectItem>
                        <SelectItem value="general">عام</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>الأولوية</Label>
                    <Select value={formData.priority} onValueChange={(v) => setFormData({...formData, priority: v})}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="low">منخفضة</SelectItem>
                        <SelectItem value="medium">متوسطة</SelectItem>
                        <SelectItem value="high">عالية</SelectItem>
                        <SelectItem value="urgent">عاجلة</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <Button type="submit" className="w-full">
                  إرسال التذكرة
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <Ticket className="w-8 h-8 text-blue-600 mx-auto mb-2" />
            <p className="text-2xl font-bold">{stats.total}</p>
            <p className="text-xs text-gray-500">إجمالي</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <Clock className="w-8 h-8 text-orange-600 mx-auto mb-2" />
            <p className="text-2xl font-bold">{stats.open}</p>
            <p className="text-xs text-gray-500">مفتوحة</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <MessageSquare className="w-8 h-8 text-yellow-600 mx-auto mb-2" />
            <p className="text-2xl font-bold">{stats.inProgress}</p>
            <p className="text-xs text-gray-500">قيد المعالجة</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <CheckCircle className="w-8 h-8 text-green-600 mx-auto mb-2" />
            <p className="text-2xl font-bold">{stats.resolved}</p>
            <p className="text-xs text-gray-500">محلولة</p>
          </CardContent>
        </Card>
      </div>

      {/* Workflow Builder - Admin Only */}
      {user?.role === 'admin' && <WorkflowBuilder />}

      {/* AI Sentiment Analysis */}
      {tickets.filter(t => t.satisfaction_rating || t.description).length > 0 && (
        <SentimentAnalyzer feedbackList={tickets.filter(t => t.satisfaction_rating)} />
      )}

      {/* Tickets */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {tickets.map((ticket, index) => (
          <motion.div
            key={ticket.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
          >
            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">{ticket.subject}</CardTitle>
                  <div className="flex gap-1">
                    <AutoTicketCategorizer 
                      ticket={ticket} 
                      onCategorize={() => queryClient.invalidateQueries({ queryKey: ['support_tickets'] })}
                    />
                    <Badge className={getStatusColor(ticket.status)}>
                      {ticket.status}
                    </Badge>
                  </div>
                </div>
                <p className="text-sm text-gray-500">#{ticket.ticket_number}</p>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-700 mb-4 line-clamp-2">{ticket.description}</p>
                
                {ticket.escalated && (
                  <div className="mb-3 p-2 bg-orange-50 border border-orange-200 rounded flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-orange-600" />
                    <span className="text-xs text-orange-800">مُصعّدة لفريق متخصص</span>
                  </div>
                )}

                {ticket.satisfaction_rating && (
                  <div className="mb-3 flex items-center gap-1">
                    {[...Array(5)].map((_, i) => (
                      <Star 
                        key={i} 
                        className={`w-4 h-4 ${i < ticket.satisfaction_rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`}
                      />
                    ))}
                  </div>
                )}

                <div className="flex items-center justify-between text-xs text-gray-500">
                  <Badge variant="outline">{ticket.category}</Badge>
                  <Badge variant="outline" className={
                    ticket.priority === 'urgent' ? 'border-red-500 text-red-700' :
                    ticket.priority === 'high' ? 'border-orange-500 text-orange-700' :
                    'border-gray-300'
                  }>
                    {ticket.priority}
                  </Badge>
                  <span>{new Date(ticket.created_date).toLocaleDateString('ar-SA')}</span>
                </div>

                {/* Enhanced Knowledge Assistant */}
                <EnhancedKnowledgeAssistant 
                  ticket={ticket}
                  onArticleSelect={(id) => console.log('Selected article:', id)}
                />

                {user?.role === 'admin' && ticket.status !== 'resolved' && (
                  <div className="mt-3 space-y-2">
                    <AIResponseGenerator 
                      ticket={ticket}
                      onSend={() => queryClient.invalidateQueries({ queryKey: ['support_tickets'] })}
                    />
                    <Button
                      size="sm"
                      onClick={() => resolveTicket.mutate({ id: ticket.id })}
                      className="w-full"
                    >
                      <CheckCircle className="w-4 h-4 ml-1" />
                      حل التذكرة
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {tickets.length === 0 && (
        <Card className="text-center py-12">
          <Ticket className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-gray-600 mb-2">لا توجد تذاكر</h3>
          <p className="text-gray-500">أنشئ تذكرة جديدة للحصول على المساعدة</p>
        </Card>
      )}

      {/* Satisfaction Survey */}
      <SatisfactionSurvey
        open={showSurvey}
        onOpenChange={setShowSurvey}
        ticketId={selectedTicket}
      />
    </div>
  );
}