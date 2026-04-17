// Catálogo de herramientas que las PYMEs mexicanas típicamente usan
export const TOOL_CATEGORIES = [
  'CRM', 'ERP', 'Contabilidad', 'Almacenamiento', 'Comunicación',
  'Productividad', 'RRHH', 'Inventario', 'POS / Ventas', 'Marketing', 'Analítica', 'Sistema propio'
]

export const TOOLS = [
  // CRM
  { id: 't_salesforce', name: 'Salesforce', cat: 'CRM', initials: 'SF' },
  { id: 't_hubspot', name: 'HubSpot', cat: 'CRM', initials: 'HS' },
  { id: 't_zoho', name: 'Zoho CRM', cat: 'CRM', initials: 'ZO' },
  { id: 't_pipedrive', name: 'Pipedrive', cat: 'CRM', initials: 'PD' },
  { id: 't_monday', name: 'monday.com', cat: 'CRM', initials: 'MD' },

  // ERP
  { id: 't_sap', name: 'SAP Business One', cat: 'ERP', initials: 'SP' },
  { id: 't_odoo', name: 'Odoo', cat: 'ERP', initials: 'OD' },
  { id: 't_aspel', name: 'Aspel SAE', cat: 'ERP', initials: 'AS' },
  { id: 't_contpaqi', name: 'CONTPAQi', cat: 'ERP', initials: 'CP' },
  { id: 't_microsip', name: 'Microsip', cat: 'ERP', initials: 'MS' },

  // Contabilidad
  { id: 't_quickbooks', name: 'QuickBooks', cat: 'Contabilidad', initials: 'QB' },
  { id: 't_siigo', name: 'Siigo', cat: 'Contabilidad', initials: 'SG' },

  // Almacenamiento
  { id: 't_drive', name: 'Google Drive', cat: 'Almacenamiento', initials: 'GD' },
  { id: 't_dropbox', name: 'Dropbox', cat: 'Almacenamiento', initials: 'DB' },
  { id: 't_onedrive', name: 'OneDrive', cat: 'Almacenamiento', initials: 'OD' },
  { id: 't_sharepoint', name: 'SharePoint', cat: 'Almacenamiento', initials: 'SP' },

  // Comunicación
  { id: 't_whatsapp', name: 'WhatsApp Business', cat: 'Comunicación', initials: 'WA' },
  { id: 't_slack', name: 'Slack', cat: 'Comunicación', initials: 'SL' },
  { id: 't_teams', name: 'Microsoft Teams', cat: 'Comunicación', initials: 'MT' },
  { id: 't_gmail', name: 'Gmail / Google Workspace', cat: 'Comunicación', initials: 'GW' },
  { id: 't_outlook', name: 'Outlook / M365', cat: 'Comunicación', initials: 'M3' },

  // Productividad
  { id: 't_excel', name: 'Excel', cat: 'Productividad', initials: 'XL' },
  { id: 't_sheets', name: 'Google Sheets', cat: 'Productividad', initials: 'GS' },
  { id: 't_notion', name: 'Notion', cat: 'Productividad', initials: 'NT' },
  { id: 't_airtable', name: 'Airtable', cat: 'Productividad', initials: 'AT' },
  { id: 't_asana', name: 'Asana', cat: 'Productividad', initials: 'AN' },
  { id: 't_trello', name: 'Trello', cat: 'Productividad', initials: 'TR' },

  // RRHH
  { id: 't_bind', name: 'Bind ERP', cat: 'RRHH', initials: 'BN' },
  { id: 't_runa', name: 'Runa', cat: 'RRHH', initials: 'RN' },
  { id: 't_worky', name: 'Worky', cat: 'RRHH', initials: 'WK' },

  // Inventario
  { id: 't_shopify_pos', name: 'Shopify', cat: 'Inventario', initials: 'SH' },
  { id: 't_sistema_propio', name: 'Sistema propio de inventario', cat: 'Inventario', initials: 'SI' },

  // POS / Ventas
  { id: 't_clip', name: 'Clip', cat: 'POS / Ventas', initials: 'CL' },
  { id: 't_mercadopago', name: 'Mercado Pago', cat: 'POS / Ventas', initials: 'MP' },

  // Marketing
  { id: 't_mailchimp', name: 'Mailchimp', cat: 'Marketing', initials: 'MC' },
  { id: 't_meta_ads', name: 'Meta Ads', cat: 'Marketing', initials: 'MA' },
  { id: 't_ga', name: 'Google Analytics', cat: 'Analítica', initials: 'GA' },
  { id: 't_looker', name: 'Looker Studio', cat: 'Analítica', initials: 'LK' },
  { id: 't_powerbi', name: 'Power BI', cat: 'Analítica', initials: 'PB' },

  // Sistema propio
  { id: 't_custom', name: 'Software desarrollado a medida', cat: 'Sistema propio', initials: 'CU' },
  { id: 't_legacy', name: 'Sistema legacy interno', cat: 'Sistema propio', initials: 'LG' }
]
