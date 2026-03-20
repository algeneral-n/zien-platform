import React from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Folder, Calendar, Users, TrendingUp } from "lucide-react";
import { motion } from "framer-motion";

export default function ClientProjects({ clientEmail }) {
  const { data: contracts = [] } = useQuery({
    queryKey: ['client-contracts-projects', clientEmail],
    queryFn: () => base44.entities.Contract.filter({ client_email: clientEmail }),
    enabled: !!clientEmail,
    initialData: []
  });

  // Filter active projects (contracts)
  const activeProjects = contracts.filter(c => c.status === 'نشط');

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">المشاريع الحالية</h2>

      {activeProjects.length === 0 ? (
        <Card>
          <CardContent className="py-20 text-center">
            <Folder className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-600">لا توجد مشاريع نشطة حالياً</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid md:grid-cols-2 gap-6">
          {activeProjects.map((project, index) => {
            // Calculate progress based on dates
            const start = new Date(project.start_date);
            const end = project.end_date ? new Date(project.end_date) : new Date();
            const now = new Date();
            const total = end - start;
            const elapsed = now - start;
            const progress = Math.min(Math.max((elapsed / total) * 100, 0), 100);

            return (
              <motion.div
                key={project.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className="hover:shadow-xl transition-all">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="font-bold text-lg mb-1">{project.title}</h3>
                        <p className="text-sm text-gray-600">#{project.contract_number}</p>
                      </div>
                      <Badge className="bg-green-100 text-green-700">نشط</Badge>
                    </div>

                    <div className="space-y-4 mb-4">
                      <div>
                        <div className="flex items-center justify-between text-sm mb-2">
                          <span className="text-gray-600">التقدم</span>
                          <span className="font-bold text-blue-600">{progress.toFixed(0)}%</span>
                        </div>
                        <Progress value={progress} className="h-2" />
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div className="flex items-center gap-2 text-sm">
                          <Calendar className="w-4 h-4 text-blue-600" />
                          <div>
                            <p className="text-xs text-gray-600">البداية</p>
                            <p className="font-semibold">{new Date(project.start_date).toLocaleDateString('ar-SA')}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <Calendar className="w-4 h-4 text-red-600" />
                          <div>
                            <p className="text-xs text-gray-600">النهاية</p>
                            <p className="font-semibold">
                              {project.end_date ? new Date(project.end_date).toLocaleDateString('ar-SA') : 'مفتوح'}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="bg-blue-50 p-3 rounded-lg">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-700">قيمة المشروع</span>
                        <span className="font-bold text-blue-600">
                          {project.contract_value?.toLocaleString()} {project.currency}
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}