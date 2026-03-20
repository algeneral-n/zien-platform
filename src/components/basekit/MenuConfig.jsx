import { LayoutDashboard, FileText, CreditCard, Users, Folder, CheckCircle, BarChart3, Settings, MessageSquare, HelpCircle } from 'lucide-react';

export function getAllApps({ t, isRTL }) {
  return [
    { name: t('dashboard'), icon: LayoutDashboard, page: 'AccountingDashboard', color: 'from-cyan-500 to-blue-600', group: isRTL ? 'حسابات' : 'Accounting' },
    { name: t('invoices'), icon: FileText, page: 'Invoices', color: 'from-blue-500 to-indigo-500', group: isRTL ? 'حسابات' : 'Accounting' },
    { name: t('payments'), icon: CreditCard, page: 'Payments', color: 'from-green-500 to-teal-500', group: isRTL ? 'حسابات' : 'Accounting' },

    { name: t('projects'), icon: Folder, page: 'Projects', color: 'from-purple-500 to-indigo-500', group: isRTL ? 'إدارة' : 'Management' },
    { name: t('tasks'), icon: CheckCircle, page: 'Tasks', color: 'from-blue-500 to-cyan-500', group: isRTL ? 'إدارة' : 'Management' },
    { name: t('reports'), icon: BarChart3, page: 'Reports', color: 'from-indigo-500 to-blue-500', group: isRTL ? 'إدارة' : 'Management' },

    { name: t('crm'), icon: Users, page: 'CRM', color: 'from-blue-500 to-cyan-500', group: isRTL ? 'موظفين' : 'Employees' },
    { name: t('chat'), icon: MessageSquare, page: 'Chat', color: 'from-blue-500 to-sky-500', group: isRTL ? 'موظفين' : 'Employees' },

    { name: t('settings'), icon: Settings, page: 'Settings', color: 'from-gray-500 to-slate-500', group: isRTL ? 'المزيد' : 'More' },
    { name: t('about'), icon: HelpCircle, page: 'About', color: 'from-cyan-500 to-blue-500', group: isRTL ? 'المزيد' : 'More' },
  ];
}