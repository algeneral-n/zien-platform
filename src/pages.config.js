/**
 * pages.config.js - Page routing configuration
 * 
 * This file is AUTO-GENERATED. Do not add imports or modify PAGES manually.
 * Pages are auto-registered when you create files in the ./pages/ folder.
 * 
 * THE ONLY EDITABLE VALUE: mainPage
 * This controls which page is the landing page (shown when users visit the app).
 * 
 * Example file structure:
 * 
 *   import HomePage from './pages/HomePage';
 *   import Dashboard from './pages/Dashboard';
 *   import Settings from './pages/Settings';
 *   
 *   export const PAGES = {
 *       "HomePage": HomePage,
 *       "Dashboard": Dashboard,
 *       "Settings": Settings,
 *   }
 *   
 *   export const pagesConfig = {
 *       mainPage: "HomePage",
 *       Pages: PAGES,
 *   };
 * 
 * Example with Layout (wraps all pages):
 *
 *   import Home from './pages/Home';
 *   import Settings from './pages/Settings';
 *   import __Layout from './Layout.jsx';
 *
 *   export const PAGES = {
 *       "Home": Home,
 *       "Settings": Settings,
 *   }
 *
 *   export const pagesConfig = {
 *       mainPage: "Home",
 *       Pages: PAGES,
 *       Layout: __Layout,
 *   };
 *
 * To change the main page from HomePage to Dashboard, use find_replace:
 *   Old: mainPage: "HomePage",
 *   New: mainPage: "Dashboard",
 *
 * The mainPage value must match a key in the PAGES object exactly.
 */
import AIAnalytics from './pages/AIAnalytics';
import AIAssistant from './pages/AIAssistant';
import APIManagement from './pages/APIManagement';
import About from './pages/About';
import Accounting from './pages/Accounting';
import AccountingDashboard from './pages/AccountingDashboard';
import ActivityLogs from './pages/ActivityLogs';
import AdminPanel from './pages/AdminPanel';
import AdvancedAnalytics from './pages/AdvancedAnalytics';
import AdvancedSearch from './pages/AdvancedSearch';
import AgentActions from './pages/AgentActions';
import AlertManagement from './pages/AlertManagement';
import ApprovalCenter from './pages/ApprovalCenter';
import Architecture from './pages/Architecture';
import AuditLogs from './pages/AuditLogs';
import CRM from './pages/CRM';
import CarPlay from './pages/CarPlay';
import CarPlayActivation from './pages/CarPlayActivation';
import CarPlaySetup from './pages/CarPlaySetup';
import Chat from './pages/Chat';
import ClientPortal from './pages/ClientPortal';
import CloudStorage from './pages/CloudStorage';
import Collaboration from './pages/Collaboration';
import Companies from './pages/Companies';
import CompanyMgmtDashboard from './pages/CompanyMgmtDashboard';
import CompanyUsers from './pages/CompanyUsers';
import ContentStudio from './pages/ContentStudio';
import Contracts from './pages/Contracts';
import ControlRoom from './pages/ControlRoom';
import CustomReports from './pages/CustomReports';
import Dashboard from './pages/Dashboard';
import Demo from './pages/Demo';
import EmailMarketing from './pages/EmailMarketing';
import EmployeePortal from './pages/EmployeePortal';
import EnhancedRAREAI from './pages/EnhancedRAREAI';
import ExecutiveDashboard from './pages/ExecutiveDashboard';
import FounderControl from './pages/FounderControl';
import FounderDashboard from './pages/FounderDashboard';
import FutureRAREAI from './pages/FutureRAREAI';
import HRSystem from './pages/HRSystem';
import HelpCenter from './pages/HelpCenter';
import Home from './pages/Home';
import I18nDocumentation from './pages/I18nDocumentation';
import Index from './pages/Index';
import Integrations from './pages/Integrations';
import IntegrationsDashboard from './pages/IntegrationsDashboard';
import Invoices from './pages/Invoices';
import KnowledgeBase from './pages/KnowledgeBase';
import Landing from './pages/Landing';
import Maps from './pages/Maps';
import OnboardingWizard from './pages/OnboardingWizard';
import OwnerDashboard from './pages/OwnerDashboard';
import OwnerLogin from './pages/OwnerLogin';
import PageNotFound from './pages/PageNotFound';
import Payments from './pages/Payments';
import PlatformControl from './pages/PlatformControl';
import PlatformDemo from './pages/PlatformDemo';
import PlatformOwnerDashboard from './pages/PlatformOwnerDashboard';
import PlatformUserManagement from './pages/PlatformUserManagement';
import Projects from './pages/Projects';
import Quotes from './pages/Quotes';
import RAREAI from './pages/RAREAI';
import RAREAssistant from './pages/RAREAssistant';
import RAREControlPanel from './pages/RAREControlPanel';
import RAREPredict from './pages/RAREPredict';
import RARESettings from './pages/RARESettings';
import RegisterCompany from './pages/RegisterCompany';
import Reports from './pages/Reports';
import Roadmap from './pages/Roadmap';
import RoleManagement from './pages/RoleManagement';
import RoleSelector from './pages/RoleSelector';
import SalesAnalytics from './pages/SalesAnalytics';
import SecurityMonitor from './pages/SecurityMonitor';
import Settings from './pages/Settings';
import SmartAlerts from './pages/SmartAlerts';
import SmartAssistant from './pages/SmartAssistant';
import StorageManagement from './pages/StorageManagement';
import SubscriptionManagement from './pages/SubscriptionManagement';
import Subscriptions from './pages/Subscriptions';
import SuperAdminDashboard from './pages/SuperAdminDashboard';
import SuperAdminLogin from './pages/SuperAdminLogin';
import SupportTickets from './pages/SupportTickets';
import SystemAnalytics from './pages/SystemAnalytics';
import Tasks from './pages/Tasks';
import TeamCollaboration from './pages/TeamCollaboration';
import UserManagement from './pages/UserManagement';
import UserProfile from './pages/UserProfile';
import UserRolesManagement from './pages/UserRolesManagement';
import VoiceCall from './pages/VoiceCall';
import WhyUs from './pages/WhyUs';
import WorkflowAutomation from './pages/WorkflowAutomation';
import WorkplaceDashboard from './pages/WorkplaceDashboard';
import __Layout from './Layout.jsx';


export const PAGES = {
    "AIAnalytics": AIAnalytics,
    "AIAssistant": AIAssistant,
    "APIManagement": APIManagement,
    "About": About,
    "Accounting": Accounting,
    "AccountingDashboard": AccountingDashboard,
    "ActivityLogs": ActivityLogs,
    "AdminPanel": AdminPanel,
    "AdvancedAnalytics": AdvancedAnalytics,
    "AdvancedSearch": AdvancedSearch,
    "AgentActions": AgentActions,
    "AlertManagement": AlertManagement,
    "ApprovalCenter": ApprovalCenter,
    "Architecture": Architecture,
    "AuditLogs": AuditLogs,
    "CRM": CRM,
    "CarPlay": CarPlay,
    "CarPlayActivation": CarPlayActivation,
    "CarPlaySetup": CarPlaySetup,
    "Chat": Chat,
    "ClientPortal": ClientPortal,
    "CloudStorage": CloudStorage,
    "Collaboration": Collaboration,
    "Companies": Companies,
    "CompanyMgmtDashboard": CompanyMgmtDashboard,
    "CompanyUsers": CompanyUsers,
    "ContentStudio": ContentStudio,
    "Contracts": Contracts,
    "ControlRoom": ControlRoom,
    "CustomReports": CustomReports,
    "Dashboard": Dashboard,
    "Demo": Demo,
    "EmailMarketing": EmailMarketing,
    "EmployeePortal": EmployeePortal,
    "EnhancedRAREAI": EnhancedRAREAI,
    "ExecutiveDashboard": ExecutiveDashboard,
    "FounderControl": FounderControl,
    "FounderDashboard": FounderDashboard,
    "FutureRAREAI": FutureRAREAI,
    "HRSystem": HRSystem,
    "HelpCenter": HelpCenter,
    "Home": Home,
    "I18nDocumentation": I18nDocumentation,
    "Index": Index,
    "Integrations": Integrations,
    "IntegrationsDashboard": IntegrationsDashboard,
    "Invoices": Invoices,
    "KnowledgeBase": KnowledgeBase,
    "Landing": Landing,
    "Maps": Maps,
    "OnboardingWizard": OnboardingWizard,
    "OwnerDashboard": OwnerDashboard,
    "OwnerLogin": OwnerLogin,
    "PageNotFound": PageNotFound,
    "Payments": Payments,
    "PlatformControl": PlatformControl,
    "PlatformDemo": PlatformDemo,
    "PlatformOwnerDashboard": PlatformOwnerDashboard,
    "PlatformUserManagement": PlatformUserManagement,
    "Projects": Projects,
    "Quotes": Quotes,
    "RAREAI": RAREAI,
    "RAREAssistant": RAREAssistant,
    "RAREControlPanel": RAREControlPanel,
    "RAREPredict": RAREPredict,
    "RARESettings": RARESettings,
    "RegisterCompany": RegisterCompany,
    "Reports": Reports,
    "Roadmap": Roadmap,
    "RoleManagement": RoleManagement,
    "RoleSelector": RoleSelector,
    "SalesAnalytics": SalesAnalytics,
    "SecurityMonitor": SecurityMonitor,
    "Settings": Settings,
    "SmartAlerts": SmartAlerts,
    "SmartAssistant": SmartAssistant,
    "StorageManagement": StorageManagement,
    "SubscriptionManagement": SubscriptionManagement,
    "Subscriptions": Subscriptions,
    "SuperAdminDashboard": SuperAdminDashboard,
    "SuperAdminLogin": SuperAdminLogin,
    "SupportTickets": SupportTickets,
    "SystemAnalytics": SystemAnalytics,
    "Tasks": Tasks,
    "TeamCollaboration": TeamCollaboration,
    "UserManagement": UserManagement,
    "UserProfile": UserProfile,
    "UserRolesManagement": UserRolesManagement,
    "VoiceCall": VoiceCall,
    "WhyUs": WhyUs,
    "WorkflowAutomation": WorkflowAutomation,
    "WorkplaceDashboard": WorkplaceDashboard,
}

export const pagesConfig = {
    mainPage: "WhyUs",
    Pages: PAGES,
    Layout: __Layout,
};