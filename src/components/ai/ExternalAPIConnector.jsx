import { base44 } from "@/api/base44Client";

export default class ExternalAPIConnector {
  
  static async connectToSystem(systemType, credentials, action, data = {}) {
    try {
      switch (systemType) {
        case 'crm':
          return await this.connectToCRM(credentials, action, data);
        case 'erp':
          return await this.connectToERP(credentials, action, data);
        case 'accounting':
          return await this.connectToAccounting(credentials, action, data);
        default:
          return await this.connectToGenericAPI(credentials, action, data);
      }
    } catch (error) {
      console.error('External API connection error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  static async connectToCRM(credentials, action, data) {
    // Support for popular CRMs: Salesforce, HubSpot, Zoho
    const { apiKey, apiUrl, crmType } = credentials;
    
    const actions = {
      'create_contact': async () => {
        const response = await fetch(`${apiUrl}/contacts`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(data)
        });
        return await response.json();
      },
      
      'get_contacts': async () => {
        const response = await fetch(`${apiUrl}/contacts`, {
          headers: { 'Authorization': `Bearer ${apiKey}` }
        });
        return await response.json();
      },
      
      'update_contact': async () => {
        const response = await fetch(`${apiUrl}/contacts/${data.id}`, {
          method: 'PUT',
          headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(data)
        });
        return await response.json();
      },
      
      'create_deal': async () => {
        const response = await fetch(`${apiUrl}/deals`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(data)
        });
        return await response.json();
      }
    };
    
    if (actions[action]) {
      const result = await actions[action]();
      return { success: true, data: result };
    }
    
    return { success: false, error: 'Action not supported' };
  }

  static async connectToERP(credentials, action, data) {
    // Support for ERPs: SAP, Oracle, Microsoft Dynamics
    const { apiKey, apiUrl, erpType } = credentials;
    
    const actions = {
      'create_purchase_order': async () => {
        const response = await fetch(`${apiUrl}/purchase-orders`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(data)
        });
        return await response.json();
      },
      
      'get_inventory': async () => {
        const response = await fetch(`${apiUrl}/inventory`, {
          headers: { 'Authorization': `Bearer ${apiKey}` }
        });
        return await response.json();
      },
      
      'update_inventory': async () => {
        const response = await fetch(`${apiUrl}/inventory/${data.id}`, {
          method: 'PUT',
          headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(data)
        });
        return await response.json();
      }
    };
    
    if (actions[action]) {
      const result = await actions[action]();
      return { success: true, data: result };
    }
    
    return { success: false, error: 'Action not supported' };
  }

  static async connectToAccounting(credentials, action, data) {
    // Support for: QuickBooks, Xero, FreshBooks
    const { apiKey, apiUrl, accountingType } = credentials;
    
    const actions = {
      'create_invoice': async () => {
        const response = await fetch(`${apiUrl}/invoices`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(data)
        });
        return await response.json();
      },
      
      'get_transactions': async () => {
        const response = await fetch(`${apiUrl}/transactions`, {
          headers: { 'Authorization': `Bearer ${apiKey}` }
        });
        return await response.json();
      },
      
      'sync_payment': async () => {
        const response = await fetch(`${apiUrl}/payments`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(data)
        });
        return await response.json();
      }
    };
    
    if (actions[action]) {
      const result = await actions[action]();
      return { success: true, data: result };
    }
    
    return { success: false, error: 'Action not supported' };
  }

  static async connectToGenericAPI(credentials, action, data) {
    const { apiKey, apiUrl, method = 'GET', headers = {} } = credentials;
    
    const fetchOptions = {
      method,
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        ...headers
      }
    };
    
    if (method !== 'GET' && data) {
      fetchOptions.body = JSON.stringify(data);
    }
    
    const response = await fetch(apiUrl, fetchOptions);
    const result = await response.json();
    
    return {
      success: response.ok,
      data: result,
      status: response.status
    };
  }

  static async testConnection(systemType, credentials) {
    try {
      const result = await this.connectToSystem(systemType, credentials, 'test', {});
      return result.success;
    } catch (error) {
      return false;
    }
  }
}