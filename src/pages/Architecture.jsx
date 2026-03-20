import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Folder, FileJson, FileCode, FolderOpen, Search, 
  ChevronRight, ChevronDown, Copy, CheckCircle
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { useLanguage } from "../components/hooks/useLanguage";

export default function Architecture() {
  const { currentLang } = useLanguage();
  const isRTL = currentLang === 'ar';
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedFolders, setExpandedFolders] = useState(['pages', 'components', 'entities', 'functions']);
  const [copiedPath, setCopiedPath] = useState(null);

  const projectStructure = {
    entities: {
      type: 'folder',
      files: [
        'AccountingEntry.json', 'ActivityLog.json', 'AdminApproval.json', 'AgentAction.json',
        'AgentCommunication.json', 'AgentInteractionHistory.json', 'AlertConfiguration.json',
        'AnalyticsEvent.json', 'APIKey.json', 'ApprovalRequest.json', 'Attendance.json',
        'AuditLog.json', 'BiometricCredential.json', 'Channel.json', 'ChannelMember.json',
        'ChartOfAccounts.json', 'ChatMessage.json', 'ClientDocument.json', 'ClientMessage.json',
        'ClientPortalAccess.json', 'ClientPortalPreferences.json', 'Company.json',
        'CompanyRegistrationRequest.json', 'CompanyUsage.json', 'ConsultingTimesheet.json',
        'Contract.json', 'ContractReminder.json', 'ContractRenewal.json', 'ContractTemplate.json',
        'ContractVersion.json', 'CRMContact.json', 'CRMInteraction.json', 'CRMMeeting.json',
        'CRMReport.json', 'DashboardSettings.json', 'Department.json', 'DocumentCollaboration.json',
        'DocumentTemplate.json', 'EmailCampaign.json', 'EmailLog.json', 'EmailTemplate.json',
        'Employee.json', 'EmployeeGoal.json', 'EmployeeRequest.json', 'Expense.json',
        'FacialRecognition.json', 'FieldTracking.json', 'FinancialStatement.json',
        'HRPolicy.json', 'InAppNotification.json', 'Integration.json', 'InventoryItem.json',
        'Invoice.json', 'KnowledgeBaseArticle.json', 'Lead.json', 'LeadScore.json',
        'LeaveRequest.json', 'MathProblem.json', 'Meeting.json', 'MeetingSummary.json',
        'Notification.json', 'NotificationSettings.json', 'OnboardingProgress.json',
        'Payment.json', 'PaymentMethod.json', 'PaymentReconciliation.json', 'PerformanceReview.json',
        'Permission.json', 'Playlist.json', 'Project.json', 'ProjectAccounting.json',
        'ProjectRisk.json', 'ProjectTask.json', 'ProjectTimeLog.json', 'PushSubscription.json',
        'Quote.json', 'RAREFeedback.json', 'RARELog.json', 'RARESettings.json',
        'RecurringPayment.json', 'Reminder.json', 'Role.json', 'RoutePreference.json',
        'Salary.json', 'SavedLocation.json', 'SavedRoute.json', 'ScheduledEmail.json',
        'ScheduledReport.json', 'SignatureRequest.json', 'SocialInsurance.json',
        'SubscriptionAddon.json', 'SubscriptionRecommendation.json', 'SupportTicket.json',
        'SyncLog.json', 'Task.json', 'TaxReturn.json', 'TeamMessage.json', 'TeamTask.json',
        'TenantFeature.json', 'TenantSubscription.json', 'TrainingRecord.json',
        'User.json', 'UserActivityLog.json', 'UserPoints.json', 'UserPreference.json',
        'UserPresence.json', 'UserRole.json', 'UserStorage.json', 'VehicleStatus.json',
        'VideoMeeting.json', 'VoiceTraining.json', 'WiFiLog.json', 'WorkflowRule.json'
      ]
    },
    pages: {
      type: 'folder',
      files: [
        'About.js', 'AccountingDashboard.js', 'Accounting.js', 'AdminPanel.js',
        'AdvancedAnalytics.js', 'AdvancedSearch.js', 'AgentActions.js', 'AIAnalytics.js',
        'AIAssistant.js', 'AlertManagement.js', 'ApprovalCenter.js', 'Architecture.js',
        'AuditLogs.js', 'CarPlay.js', 'CarPlayActivation.js', 'CarPlaySetup.js',
        'Chat.js', 'ClientPortal.js', 'CloudStorage.js', 'Collaboration.js',
        'Companies.js', 'CompanyMgmtDashboard.js', 'CompanyUsers.js', 'ContentStudio.js',
        'Contracts.js', 'ControlRoom.js', 'CRM.js', 'CustomReports.js', 'Dashboard.js',
        'Demo.js', 'EmailMarketing.js', 'EmployeePortal.js', 'EnhancedRAREAI.js',
        'ExecutiveDashboard.js', 'FounderDashboard.js', 'FutureRAREAI.js', 'HelpCenter.js',
        'Home.js', 'HRSystem.js', 'Index.js', 'Integrations.js', 'IntegrationsDashboard.js',
        'Invoices.js', 'KnowledgeBase.js', 'Landing.js', 'Maps.js', 'OnboardingWizard.js',
        'OwnerDashboard.js', 'OwnerLogin.js', 'Payments.js', 'PlatformControl.js',
        'PlatformDemo.js', 'PlatformOwnerDashboard.js', 'PlatformUserManagement.js',
        'Projects.js', 'Quotes.js', 'RAREAssistant.js', 'RAREAI.js', 'RAREControlPanel.js',
        'RAREPredict.js', 'RARESettings.js', 'RegisterCompany.js', 'Reports.js',
        'Roadmap.js', 'RoleManagement.js', 'RoleSelector.js', 'SalesAnalytics.js',
        'SecurityMonitor.js', 'Settings.js', 'SmartAlerts.js', 'SmartAssistant.js',
        'StorageManagement.js', 'Subscriptions.js', 'SubscriptionManagement.js',
        'SuperAdminDashboard.js', 'SuperAdminLogin.js', 'SupportTickets.js',
        'SystemAnalytics.js', 'Tasks.js', 'TeamCollaboration.js', 'UserManagement.js',
        'UserProfile.js', 'UserRolesManagement.js', 'VoiceCall.js', 'WhyUs.js',
        'WorkflowAutomation.js', 'WorkplaceDashboard.js', 'APIManagement.js', 'ActivityLogs.js'
      ]
    },
    components: {
      type: 'folder',
      subfolders: {
        accounting: ['AccountingDashboard.jsx', 'CommercialAccounting.jsx', 'ConsultingAccounting.jsx', 'ContractingAccounting.jsx', 'FinancialStatements.jsx', 'IndustrialAccounting.jsx', 'IndustrySelector.jsx', 'TaxManagement.jsx'],
        admin: ['ActionApprovalDialog.jsx', 'AdminCommandCenter.jsx', 'ApprovalControlPanel.jsx', 'ApprovalManagement.jsx', 'CrossDepartmentWorkflow.jsx', 'FeatureManagement.jsx', 'NotificationCenter.jsx', 'OwnerDashboard.jsx', 'ProactiveAlertSystem.jsx', 'SubscriptionManager.jsx', 'SystemAnalytics.jsx', 'TenantMonitor.jsx', 'UnifiedControlPanel.jsx'],
        agents: ['AgentCollaborationEngine.jsx', 'AgentCommunicationLogs.jsx', 'AgentInteractionHistory.jsx', 'AgentPreferences.jsx', 'AnomalyDetectionAgent.jsx', 'CompanyAgent.jsx', 'ContentCurationAgent.jsx', 'CustomerSupportAgent.jsx', 'DataAgent.jsx', 'EnhancedCompanyAgent.jsx', 'EnhancedCustomerSupportAgent.jsx', 'EnhancedDataAgent.jsx', 'EnhancedFinanceAgent.jsx', 'EnhancedSecurityAgent.jsx', 'EnhancedVoiceAgent.jsx', 'FinanceAgent.jsx', 'MasterAgent.jsx', 'MultiAgentDashboard.jsx', 'SecurityAgent.jsx', 'VoiceAgent.jsx'],
        ai: ['AIContentGenerator.jsx', 'AIEmailContentSuggester.jsx', 'AutoContentGenerator.jsx', 'BusinessInsights.jsx', 'ClientReportAnalyzer.jsx', 'ContentCreator.jsx', 'ContentGenerator.jsx', 'DocumentAnalyzer.jsx', 'DocumentGenerator.jsx', 'DocumentSummarizer.jsx', 'EnhancedDocumentGenerator.jsx', 'ExternalAPIConnector.jsx', 'FollowUpEmailGenerator.jsx', 'FraudDetection.jsx', 'MeetingSummarizer.jsx', 'PredictiveAnalytics.jsx', 'ProactiveAssistant.jsx', 'ProactiveInsights.jsx', 'RAREHRAnalyzer.jsx', 'RARETaskAnalyzer.jsx', 'RarePredictEngine.jsx', 'RealtimeGPT4Assistant.jsx', 'SentimentAnalyzer.jsx', 'SmartDraftGenerator.jsx', 'SmartRecommendations.jsx', 'SubscriptionController.jsx', 'WorkflowOptimizer.jsx'],
        analytics: ['AdvancedAnalyticsDashboard.jsx', 'AgentPerformanceAnalysis.jsx', 'AnalyticsTracker.jsx', 'AnomalyDetection.jsx', 'ApprovalTrendsAnalysis.jsx', 'AutomatedReportGenerator.jsx', 'CustomReportBuilder.jsx', 'ExecutionTimeAnalysis.jsx', 'PredictiveAnalytics.jsx', 'SalesAnalytics.jsx', 'SystemHealthMetrics.jsx'],
        auth: ['AuthGuard.jsx', 'BiometricAuth.jsx', 'BiometricManager.jsx', 'ContactFormDialog.jsx', 'FloatingChatButton.jsx', 'ForgotPasswordDialog.jsx', 'LoginStructure.jsx', 'MultiTenantLoginGuard.jsx', 'OTPVerification.jsx', 'PostAuthProcessor.jsx', 'RARELoginAssistant.jsx', 'RegisterCompanyDialog.jsx'],
        carplay: ['AppleCarPlayIntegration.jsx', 'AutomatedActionsEngine.jsx', 'CarControlPanel.jsx', 'CarPlayManifest.jsx', 'CarPlaySettings.jsx', 'ContextLearningEngine.jsx', 'EnhancedVoiceProcessor.jsx', 'InteractiveVehicleDashboard.jsx', 'MusicPlayer.jsx', 'ProactiveAlertSystem.jsx', 'RealCarPlayActivation.jsx', 'RealMusicPlayer.jsx', 'SavedLocationsManager.jsx', 'SiriShortcutsSetup.jsx', 'TrafficAwareNavigation.jsx', 'VehicleInfoPanel.jsx', 'WeatherWidget.jsx'],
        chat: ['ChannelList.jsx', 'CreateChannelDialog.jsx', 'MessageInput.jsx', 'MessageList.jsx'],
        'client-portal': ['ClientContracts.jsx', 'ClientDocuments.jsx', 'ClientInvoices.jsx', 'ClientMessages.jsx', 'ClientPayments.jsx', 'ClientProjects.jsx', 'PortalCustomization.jsx'],
        collaboration: ['ContractCollaboration.jsx', 'RealtimeCollaboration.jsx', 'RealtimeDocumentEditor.jsx', 'TeamChat.jsx', 'TeamTaskBoard.jsx'],
        companies: ['BulkActions.jsx', 'CompanyExport.jsx', 'CompanyFilters.jsx', 'RegistrationRequestsTab.jsx'],
        contracts: ['AdvancedContractManagement.jsx', 'AdvancedContractSearch.jsx', 'AIContractAnalyzer.jsx', 'AIContractReviewer.jsx', 'AutoRenewalManager.jsx', 'ContractExpiryTracker.jsx', 'ContractReminders.jsx', 'ContractRenewalWorkflow.jsx', 'ContractTemplateBuilder.jsx', 'ContractTemplateSelector.jsx', 'ContractVersionControl.jsx', 'ContractVersionHistory.jsx', 'CustomFieldsEditor.jsx'],
        crm: ['AddContactDialog.jsx', 'AILeadScoring.jsx', 'AutomatedTasksPanel.jsx', 'CampaignsList.jsx', 'ContactCard.jsx', 'CRMGlobalSearch.jsx', 'CRMNotifications.jsx', 'CRMReportsDashboard.jsx', 'EmailCampaignDialog.jsx', 'InteractionHistory.jsx', 'MeetingsCalendar.jsx', 'SyncDialog.jsx'],
        dashboard: ['AdminCommandCenter.jsx', 'CustomizableDashboard.jsx', 'DashboardWidgetGallery.jsx', 'QuickAccessPanel.jsx', 'RAREInsights.jsx', 'RoleBasedDashboard.jsx', 'RoleCustomizableDashboard.jsx', 'UnifiedDashboard.jsx'],
        documents: ['ContractTemplate.jsx', 'InvoiceTemplate.jsx', 'QuoteTemplate.jsx'],
        email: ['AIEmailSender.jsx'],
        gamification: ['EnhancedGamification.jsx', 'GamificationSystem.jsx', 'Leaderboard.jsx', 'LeaderboardSystem.jsx'],
        hooks: ['useLanguage.js', 'useMediaQuery.js'],
        hr: ['AIHRAssistant.jsx', 'AttendanceTracker.jsx', 'CalendarIntegration.jsx', 'CandidateScreening.jsx', 'CRMIntegration.jsx', 'DepartmentManagement.jsx', 'EmployeeManagement.jsx', 'EnhancedHRAssistant.jsx', 'EnhancedSalaryManagement.jsx', 'FacialAttendance.jsx', 'FieldTrackingMap.jsx', 'HRAnalytics.jsx', 'HRAnalyticsDashboard.jsx', 'HRAssistant.jsx', 'HRAutomationEngine.jsx', 'HRPolicyQA.jsx', 'LeaveManagement.jsx', 'LMSIntegration.jsx', 'PerformanceManagement.jsx', 'PerformanceManagementSystem.jsx', 'ProjectManagementIntegration.jsx', 'ProjectManagementModule.jsx', 'ProjectTimeTracking.jsx', 'QuickBooksIntegration.jsx', 'RAREHRAnalyzer.jsx', 'SalaryManagement.jsx', 'ScheduledReportsManager.jsx', 'SmartReminders.jsx', 'SocialInsuranceManagement.jsx', 'TrainingTracking.jsx', 'VideoMeetingRoom.jsx', 'WiFiAttendance.jsx'],
        'hr/employee-portal': ['LeaveTracker.jsx', 'PayslipsView.jsx', 'Payslips.jsx', 'PerformanceGoalsView.jsx', 'PerformanceView.jsx', 'PersonalInfo.jsx', 'PersonalInfoManager.jsx', 'PoliciesDocuments.jsx', 'RequestsManager.jsx', 'TrainingProgress.jsx'],
        i18n: ['LanguageContext.jsx', 'LanguageDetector.jsx', 'LanguageSwitcher.jsx', 'TranslationProvider.jsx', 'translations.js'],
        integrations: ['AccountingIntegrationHub.jsx', 'BiDirectionalSync.jsx', 'CalendarIntegration.jsx', 'CalendarIntegrationDialog.jsx', 'CloudStorageIntegration.jsx', 'CRMIntegrationDialog.jsx', 'DataImportExport.jsx', 'EmailIntegrationDialog.jsx', 'GoogleDriveIntegration.jsx', 'IntegrationCard.jsx', 'JiraIntegration.jsx', 'MailchimpIntegration.jsx', 'OutlookIntegration.jsx', 'PaymentIntegrationDialog.jsx', 'QuickBooksIntegration.jsx', 'SalesforceIntegration.jsx', 'SlackIntegration.jsx', 'TeamsIntegration.jsx'],
        interactions: ['MicroInteractions.jsx'],
        invoices: ['AutoInvoiceGenerator.jsx', 'SendInvoiceDialog.jsx'],
        knowledge: ['EnhancedKnowledgeAssistant.jsx', 'KnowledgeBaseManager.jsx'],
        language: ['LanguageSwitcher.jsx'],
        library: ['AppLibraryView.jsx'],
        maps: ['CalendarEventsPanel.jsx', 'EnhancedGoogleMap.jsx', 'GoogleDirectionsAPI.jsx', 'LazyMapLoader.jsx', 'LocationMap.jsx', 'OptimizedMapLoader.jsx', 'SavedRoutesPanel.jsx', 'SaveLocationDialog.jsx'],
        mobile: ['CameraCapture.jsx', 'DocumentScanner.jsx', 'EnhancedMobileUI.jsx', 'FlutterAdvanced.jsx', 'FlutterApp.jsx', 'MobileBottomNav.jsx', 'MobileOptimizer.jsx', 'MobileVoiceController.jsx', 'OfflineInvoiceViewer.jsx', 'ReactNativeAdvanced.jsx', 'ReactNativeApp.jsx', 'VoiceNavigation.jsx'],
        monitoring: ['RealTimeMonitor.jsx'],
        multitenancy: ['TenantManager.jsx'],
        navigation: ['QuickNavigator.jsx', 'SwipeNavigator.jsx'],
        notifications: ['AINotificationEngine.jsx', 'InAppNotificationCenter.jsx', 'NotificationCenter.jsx', 'RealtimeNotificationEngine.jsx', 'SmartAlertManager.jsx', 'SmartNotificationCenter.jsx', 'SmartNotificationHub.jsx'],
        onboarding: ['AIOnboardingAssessment.jsx', 'AIOnboardingWizard.jsx', 'ImprovedOnboarding.jsx', 'TenantOnboardingWizard.jsx', 'UserOnboarding.jsx'],
        owner: ['CompanySettings.jsx', 'IntegrationMonitor.jsx', 'SyncLogsViewer.jsx', 'UsageAnalytics.jsx', 'UserManagementPanel.jsx'],
        payments: ['EnhancedStripeCheckout.jsx', 'MobileStripeCheckout.jsx', 'NewPaymentDialog.jsx', 'PaymentDashboard.jsx', 'PaymentGatewayIntegration.jsx', 'PaymentMethodsManager.jsx', 'PaymentReconciliation.jsx', 'RecurringPaymentsManager.jsx', 'StripeCheckout.jsx'],
        performance: ['DataPrefetcher.jsx', 'LazyLoadWrapper.jsx', 'OptimizedImage.jsx', 'PerformanceOptimizer.jsx'],
        permissions: ['PermissionMatrix.jsx', 'RolePermissionsManager.jsx', 'RoleSelector.jsx'],
        profile: ['EnhancedUserProfile.jsx', 'UserPreferencesDialog.jsx'],
        projects: ['EnhancedProjectManagement.jsx', 'ProjectManagement.jsx'],
        pwa: ['IOSInstallGuide.jsx', 'OfflineDataManager.jsx', 'OfflineIndicator.jsx', 'OfflineManager.jsx', 'PushNotifications.jsx', 'PWAFeatures.jsx', 'PWAInstallPrompt.jsx', 'PWAManager.jsx'],
        rare: ['ActiveListeningEngine.jsx', 'ActivityTracker.jsx', 'AdvancedRAREConversation.jsx', 'AnimatedRAREAvatar.jsx', 'CalendarIntegration.jsx', 'CommandExecutor.jsx', 'CompanyAnalyzer.jsx', 'CompanyManagementModule.jsx', 'ConversationMemory.jsx', 'ConversationStats.jsx', 'CRMIntegration.jsx', 'CustomReportGenerator.jsx', 'DeepContextEngine.jsx', 'DocumentAnalyzer.jsx', 'DocumentComparisonEngine.jsx', 'DocumentQueryEngine.jsx', 'DraggableFloatingAI.jsx', 'EmailIntegration.jsx', 'EnhancedFloatingAI.jsx', 'EnhancedRAREBrain.jsx', 'EnhancedRAREChat.jsx', 'EnhancedRAREMonitor.jsx', 'FloatingAIButton.jsx', 'IntegrationPreferences.jsx', 'IntegrationSuggestionsPanel.jsx', 'MeetingAssistant.jsx', 'MobileRAREButton.jsx', 'MultiIntentProcessor.jsx', 'MultiTenantGuard.jsx', 'MusicIntegration.jsx', 'PersonalitySelector.jsx', 'PersonalizedDashboard.jsx', 'PersonalizedResponseEngine.jsx', 'PredictiveAnalyticsEngine.jsx', 'ProactiveSuggestions.jsx', 'ProjectManagementIntegration.jsx', 'QuickActions.jsx', 'RAREActionExecutor.jsx', 'RAREAnalyticsDashboard.jsx', 'RAREApprovalDialog.jsx', 'RAREAvatar.jsx', 'RAREChat.jsx', 'RARECommandCenter.jsx', 'RARECompanyBrain.jsx', 'RAREConversationInterface.jsx', 'RAREDirectorDashboard.jsx', 'RAREIntegrationSuggestions.jsx', 'RAREMasterBrain.jsx', 'RAREReportGenerator.jsx', 'RARESecurityMonitor.jsx', 'RAREUserManagement.jsx', 'RareSecurityEngine.jsx', 'SecurityDashboard.jsx', 'SecurityMonitor.jsx', 'SmartIntegrationsManager.jsx', 'SystemHealthMonitor.jsx', 'TaskAutomation.jsx', 'VideoAnalyzer.jsx', 'WeatherIntegration.jsx'],
        reports: ['AdvancedAnalytics.jsx', 'AIPoweredReporting.jsx', 'ClientReport.jsx', 'ContractReport.jsx', 'ExportButton.jsx', 'FinancialReport.jsx'],
        responsive: ['ResponsiveContainer.jsx'],
        roles: ['RoleManager.jsx'],
        search: ['AdvancedSearch.jsx', 'AdvancedSearchFilters.jsx', 'UnifiedSearch.jsx'],
        security: ['AuditLogger.jsx', 'AuditLogViewer.jsx', 'EnhancedSecurityGuard.jsx', 'PermissionsManager.jsx', 'RolePermissions.jsx', 'SecurityAlerts.jsx'],
        settings: ['BiometricSettings.jsx'],
        shared: ['LanguageSwitcher.jsx', 'LoadingSpinner.jsx'],
        signature: ['SignatureRequestDialog.jsx', 'SignatureStatus.jsx'],
        solver: ['ApiKeyManager.jsx', 'DifficultySelector.jsx', 'ProblemInput.jsx', 'SampleProblems.jsx', 'SolutionDisplay.jsx'],
        splash: ['SplashScreen.jsx'],
        storage: ['AdminStorageViewer.jsx', 'CloudStorageManager.jsx', 'UserStorageManager.jsx'],
        subscription: ['ChurnPrevention.jsx', 'PersonalizedPlans.jsx', 'PredictiveAnalytics.jsx', 'SubscriptionBanner.jsx', 'SubscriptionChecker.jsx', 'SubscriptionGuard.jsx', 'SubscriptionUpgradeManager.jsx', 'UsageIndicator.jsx', 'UsageLimiter.jsx', 'UserLimitGuard.jsx'],
        support: ['AIChatbot.jsx', 'AIKnowledgeAssistant.jsx', 'AIResponseGenerator.jsx', 'AutoTicketCategorizer.jsx', 'IntelligentChatbot.jsx', 'LiveChatDialog.jsx', 'MobileAppGuide.jsx', 'SatisfactionSurvey.jsx'],
        templates: ['ContractTemplates.jsx', 'EnhancedTemplates.jsx', 'InvoiceTemplates.jsx', 'QuoteTemplates.jsx', 'ReportTemplates.jsx', 'TemplateCustomizer.jsx', 'TemplateRenderer.jsx', 'TemplateSelector.jsx'],
        theme: ['ThemeManager.jsx'],
        ui: ['accordion.jsx', 'alert-dialog.jsx', 'alert.jsx', 'aspect-ratio.jsx', 'avatar.jsx', 'badge.jsx', 'breadcrumb.jsx', 'button.jsx', 'calendar.jsx', 'card.jsx', 'carousel.jsx', 'chart.jsx', 'checkbox.jsx', 'collapsible.jsx', 'command.jsx', 'context-menu.jsx', 'dialog.jsx', 'drawer.jsx', 'dropdown-menu.jsx', 'form.jsx', 'hover-card.jsx', 'input-otp.jsx', 'input.jsx', 'label.jsx', 'menubar.jsx', 'navigation-menu.jsx', 'pagination.jsx', 'popover.jsx', 'progress.jsx', 'radio-group.jsx', 'resizable.jsx', 'scroll-area.jsx', 'select.jsx', 'separator.jsx', 'sheet.jsx', 'sidebar.jsx', 'skeleton.jsx', 'slider.jsx', 'sonner.jsx', 'switch.jsx', 'table.jsx', 'tabs.jsx', 'textarea.jsx', 'toast.jsx', 'toaster.jsx', 'toggle-group.jsx', 'toggle.jsx', 'tooltip.jsx'],
        users: ['ActivityMonitor.jsx', 'CompanyUsers.jsx', 'RoleManagement.jsx'],
        utils: ['ApprovalManager.jsx', 'hapticFeedback.js', 'LanguageDetector.jsx', 'PermissionChecker.jsx', 'RAREPermissionManager.jsx', 'translations.js'],
        voice: ['AdvancedVoiceController.jsx', 'AdvancedVoiceSystem.jsx', 'EnhancedCarVoiceIntegration.jsx', 'EnhancedVoiceAssistant.jsx', 'MobileVoiceController.jsx', 'MultiStepCommandProcessor.jsx', 'SentimentAnalyzer.jsx', 'SuperiorVoiceEngine.jsx', 'VoiceCallDialog.jsx', 'VoiceSettings.jsx', 'VoiceToVoiceEngine.jsx', 'VoiceTrainingDialog.jsx', 'WakeWordDetector.jsx'],
        workflow: ['WorkflowAutomationEngine.jsx', 'WorkflowBuilder.jsx', 'WorkflowExecutor.jsx'],
        automation: ['AutomationEngine.jsx']
      }
    },
    functions: {
      type: 'folder',
      files: [
        'connectGoogleDrive.js', 'docuSignSignature.js', 'downloadCloudFile.js',
        'elevenLabsTTS.js', 'enhancedStripe.js', 'getCalendarEvents.js',
        'getGoogleMapsKey.js', 'googleSpeechToText.js', 'listCloudFiles.js',
        'publicAPI.js', 'siriShortcut.js', 'stripeSubscription.js', 'uploadToCloudStorage.js'
      ]
    },
    agents: {
      type: 'folder',
      files: []
    },
    root: {
      type: 'folder',
      files: ['Layout.js', 'globals.css', 'utils.js']
    }
  };

  const toggleFolder = (folder) => {
    setExpandedFolders(prev => 
      prev.includes(folder) 
        ? prev.filter(f => f !== folder)
        : [...prev, folder]
    );
  };

  const copyPath = (path) => {
    navigator.clipboard.writeText(path);
    setCopiedPath(path);
    toast.success(isRTL ? 'تم نسخ المسار' : 'Path copied');
    setTimeout(() => setCopiedPath(null), 2000);
  };

  const getFileIcon = (filename) => {
    if (filename.endsWith('.json')) return <FileJson className="w-4 h-4 text-yellow-500" />;
    if (filename.endsWith('.js') || filename.endsWith('.jsx')) return <FileCode className="w-4 h-4 text-blue-500" />;
    if (filename.endsWith('.css')) return <FileCode className="w-4 h-4 text-pink-500" />;
    return <FileCode className="w-4 h-4 text-gray-500" />;
  };

  const filterFiles = (files) => {
    if (!searchQuery) return files;
    return files.filter(f => f.toLowerCase().includes(searchQuery.toLowerCase()));
  };

  const countFiles = (folder) => {
    if (folder.files) return folder.files.length;
    if (folder.subfolders) {
      return Object.values(folder.subfolders).reduce((sum, files) => sum + files.length, 0);
    }
    return 0;
  };

  const renderFolder = (name, content, path = '') => {
    const fullPath = path ? `${path}/${name}` : name;
    const isExpanded = expandedFolders.includes(name);
    const fileCount = countFiles(content);

    return (
      <div key={name} className="mb-2">
        <button
          onClick={() => toggleFolder(name)}
          className="flex items-center gap-2 w-full p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-left"
        >
          {isExpanded ? (
            <ChevronDown className="w-4 h-4 text-gray-500" />
          ) : (
            <ChevronRight className="w-4 h-4 text-gray-500" />
          )}
          {isExpanded ? (
            <FolderOpen className="w-5 h-5 text-yellow-500" />
          ) : (
            <Folder className="w-5 h-5 text-yellow-500" />
          )}
          <span className="font-medium text-gray-900 dark:text-white">{name}/</span>
          <Badge variant="outline" className="text-xs">{fileCount}</Badge>
        </button>

        <AnimatePresence>
          {isExpanded && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mr-6 border-r-2 border-gray-200 dark:border-gray-700 pr-4"
            >
              {/* Subfolders */}
              {content.subfolders && Object.entries(content.subfolders).map(([subName, files]) => (
                <div key={subName} className="mt-2">
                  <button
                    onClick={() => toggleFolder(`${name}/${subName}`)}
                    className="flex items-center gap-2 w-full p-1.5 rounded hover:bg-gray-50 dark:hover:bg-gray-800 text-sm"
                  >
                    {expandedFolders.includes(`${name}/${subName}`) ? (
                      <ChevronDown className="w-3 h-3 text-gray-400" />
                    ) : (
                      <ChevronRight className="w-3 h-3 text-gray-400" />
                    )}
                    <Folder className="w-4 h-4 text-blue-400" />
                    <span className="text-gray-700 dark:text-gray-300">{subName}/</span>
                    <Badge variant="outline" className="text-[10px]">{files.length}</Badge>
                  </button>
                  
                  <AnimatePresence>
                    {expandedFolders.includes(`${name}/${subName}`) && (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="mr-6 mt-1 space-y-0.5"
                      >
                        {filterFiles(files).map(file => (
                          <div 
                            key={file}
                            onClick={() => copyPath(`${name}/${subName}/${file}`)}
                            className="flex items-center gap-2 p-1 pr-2 rounded text-xs hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer group"
                          >
                            {getFileIcon(file)}
                            <span className="text-gray-600 dark:text-gray-400 flex-1">{file}</span>
                            {copiedPath === `${name}/${subName}/${file}` ? (
                              <CheckCircle className="w-3 h-3 text-green-500" />
                            ) : (
                              <Copy className="w-3 h-3 text-gray-400 opacity-0 group-hover:opacity-100" />
                            )}
                          </div>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ))}

              {/* Direct files */}
              {content.files && (
                <div className="mt-2 space-y-0.5">
                  {filterFiles(content.files).map(file => (
                    <div 
                      key={file}
                      onClick={() => copyPath(`${fullPath}/${file}`)}
                      className="flex items-center gap-2 p-1 pr-2 rounded text-xs hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer group"
                    >
                      {getFileIcon(file)}
                      <span className="text-gray-600 dark:text-gray-400 flex-1">{file}</span>
                      {copiedPath === `${fullPath}/${file}` ? (
                        <CheckCircle className="w-3 h-3 text-green-500" />
                      ) : (
                        <Copy className="w-3 h-3 text-gray-400 opacity-0 group-hover:opacity-100" />
                      )}
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  };

  // حساب الإحصائيات
  const totalEntities = projectStructure.entities.files.length;
  const totalPages = projectStructure.pages.files.length;
  const totalComponents = Object.values(projectStructure.components.subfolders).reduce((sum, files) => sum + files.length, 0);
  const totalFunctions = projectStructure.functions.files.length;

  return (
    <div className="p-6 space-y-6" dir={isRTL ? 'rtl' : 'ltr'}>
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-3xl font-black bg-gradient-to-r from-cyan-600 to-blue-600 bg-clip-text text-transparent mb-2">
          {isRTL ? 'هيكل المشروع' : 'Project Structure'}
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          {isRTL ? 'عرض كامل لجميع ملفات المشروع مع الامتدادات' : 'Complete view of all project files with extensions'}
        </p>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-yellow-50 to-orange-50 border-yellow-200">
          <CardContent className="p-4 text-center">
            <FileJson className="w-8 h-8 text-yellow-600 mx-auto mb-2" />
            <p className="text-2xl font-black text-yellow-700">{totalEntities}</p>
            <p className="text-sm text-yellow-600">{isRTL ? 'كيانات' : 'Entities'}</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-blue-50 to-cyan-50 border-blue-200">
          <CardContent className="p-4 text-center">
            <FileCode className="w-8 h-8 text-blue-600 mx-auto mb-2" />
            <p className="text-2xl font-black text-blue-700">{totalPages}</p>
            <p className="text-sm text-blue-600">{isRTL ? 'صفحات' : 'Pages'}</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-purple-50 to-pink-50 border-purple-200">
          <CardContent className="p-4 text-center">
            <Folder className="w-8 h-8 text-purple-600 mx-auto mb-2" />
            <p className="text-2xl font-black text-purple-700">{totalComponents}</p>
            <p className="text-sm text-purple-600">{isRTL ? 'مكونات' : 'Components'}</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border-green-200">
          <CardContent className="p-4 text-center">
            <FileCode className="w-8 h-8 text-green-600 mx-auto mb-2" />
            <p className="text-2xl font-black text-green-700">{totalFunctions}</p>
            <p className="text-sm text-green-600">{isRTL ? 'دوال' : 'Functions'}</p>
          </CardContent>
        </Card>
      </div>

      {/* Search */}
      <Card>
        <CardContent className="p-4">
          <div className="relative">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <Input
              placeholder={isRTL ? 'ابحث عن ملف...' : 'Search files...'}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pr-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* File Tree */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FolderOpen className="w-5 h-5 text-yellow-500" />
            {isRTL ? 'شجرة الملفات' : 'File Tree'}
          </CardTitle>
        </CardHeader>
        <CardContent className="max-h-[600px] overflow-y-auto">
          {/* Root files */}
          <div className="mb-4 pb-4 border-b">
            <p className="text-sm font-medium text-gray-500 mb-2">{isRTL ? 'ملفات الجذر' : 'Root Files'}</p>
            {projectStructure.root.files.map(file => (
              <div 
                key={file}
                onClick={() => copyPath(file)}
                className="flex items-center gap-2 p-1 pr-2 rounded text-sm hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer group"
              >
                {getFileIcon(file)}
                <span className="text-gray-700 dark:text-gray-300 flex-1">{file}</span>
                {copiedPath === file ? (
                  <CheckCircle className="w-3 h-3 text-green-500" />
                ) : (
                  <Copy className="w-3 h-3 text-gray-400 opacity-0 group-hover:opacity-100" />
                )}
              </div>
            ))}
          </div>

          {/* Folders */}
          {renderFolder('entities', projectStructure.entities)}
          {renderFolder('pages', projectStructure.pages)}
          {renderFolder('components', projectStructure.components)}
          {renderFolder('functions', projectStructure.functions)}
          {renderFolder('agents', projectStructure.agents)}
        </CardContent>
      </Card>
    </div>
  );
}