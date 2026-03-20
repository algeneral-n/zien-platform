import { createClientFromRequest } from 'npm:@base44/sdk@0.8.4';

const API_KEY = "9ccf0525c6734d148e99846452d5b769";

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    let user: any = null;
    const reqApiKey = req.headers.get("api_key") || req.headers.get("x-api-key");
    if (reqApiKey === API_KEY) {
      user = { id: "flutter-user", email: "api@rare4n.app" };
    } else {
      try { user = await base44.auth.me(); } catch(e) { /* ignore */ }
    }

    if (!user) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { action, document_url, signers, document_name, message, envelope_id } = await req.json();

    const INTEGRATION_KEY = Deno.env.get('DOCUSIGN_INTEGRATION_KEY');
    const USER_ID = Deno.env.get('DOCUSIGN_USER_ID');
    const ACCOUNT_ID = Deno.env.get('DOCUSIGN_ACCOUNT_ID');
    const RSA_PRIVATE_KEY = Deno.env.get('DOCUSIGN_RSA_PRIVATE_KEY');

    if (!INTEGRATION_KEY || !USER_ID || !ACCOUNT_ID) {
      return Response.json({ error: 'DocuSign credentials not configured' }, { status: 500 });
    }

    // Get OAuth token
    const getAccessToken = async () => {
      const jwt = await createJWT(INTEGRATION_KEY, USER_ID, RSA_PRIVATE_KEY);
      
      const response = await fetch('https://account-d.docusign.com/oauth/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: `grant_type=urn:ietf:params:oauth:grant-type:jwt-bearer&assertion=${jwt}`
      });

      const data = await response.json();
      return data.access_token;
    };

    const createJWT = async (integrationKey, userId, privateKey) => {
      // Simplified JWT creation - in production use a proper library
      const header = btoa(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
      const now = Math.floor(Date.now() / 1000);
      const payload = btoa(JSON.stringify({
        iss: integrationKey,
        sub: userId,
        aud: 'account-d.docusign.com',
        iat: now,
        exp: now + 3600,
        scope: 'signature impersonation'
      }));
      return `${header}.${payload}`;
    };

    if (action === 'create_envelope') {
      const accessToken = await getAccessToken();

      // Download document
      const docResponse = await fetch(document_url);
      const docBuffer = await docResponse.arrayBuffer();
      const docBase64 = btoa(String.fromCharCode(...new Uint8Array(docBuffer)));

      // Create envelope
      const envelope = {
        emailSubject: document_name,
        documents: [{
          documentBase64: docBase64,
          name: document_name,
          fileExtension: 'pdf',
          documentId: '1'
        }],
        recipients: {
          signers: signers.map((signer, idx) => ({
            email: signer.email,
            name: signer.name,
            recipientId: String(idx + 1),
            routingOrder: String(idx + 1),
            tabs: {
              signHereTabs: [{
                documentId: '1',
                pageNumber: '1',
                xPosition: '100',
                yPosition: '100'
              }]
            }
          }))
        },
        status: 'sent',
        emailBlurb: message || 'يرجى التوقيع على هذا المستند'
      };

      const envelopeResponse = await fetch(
        `https://demo.docusign.net/restapi/v2.1/accounts/${ACCOUNT_ID}/envelopes`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(envelope)
        }
      );

      const envelopeData = await envelopeResponse.json();

      return Response.json({
        success: true,
        envelope_id: envelopeData.envelopeId,
        status: envelopeData.status
      });
    }

    if (action === 'get_status') {
      const accessToken = await getAccessToken();

      const statusResponse = await fetch(
        `https://demo.docusign.net/restapi/v2.1/accounts/${ACCOUNT_ID}/envelopes/${envelope_id}`,
        {
          headers: { 'Authorization': `Bearer ${accessToken}` }
        }
      );

      const statusData = await statusResponse.json();

      return Response.json({
        success: true,
        status: statusData.status,
        recipients: statusData.recipients
      });
    }

    if (action === 'download_signed') {
      const accessToken = await getAccessToken();

      const docResponse = await fetch(
        `https://demo.docusign.net/restapi/v2.1/accounts/${ACCOUNT_ID}/envelopes/${envelope_id}/documents/combined`,
        {
          headers: { 'Authorization': `Bearer ${accessToken}` }
        }
      );

      const docBuffer = await docResponse.arrayBuffer();
      
      return new Response(docBuffer, {
        headers: {
          'Content-Type': 'application/pdf',
          'Content-Disposition': 'attachment; filename=signed-document.pdf'
        }
      });
    }

    return Response.json({ error: 'Invalid action' }, { status: 400 });

  } catch (error) {
    console.error('DocuSign error:', error);
    return Response.json({ 
      error: 'DocuSign operation failed', 
      details: error.message 
    }, { status: 500 });
  }
});