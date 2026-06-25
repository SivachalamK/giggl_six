// ai-agent-router/index.ts: AI Edge Router processing Planner, Growth, and Support agents with Google Gen AI
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const { agentType, message, context } = await req.json();

    if (!agentType || !message) {
      return new Response(JSON.stringify({ error: "Missing agentType or message" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const apiKey = Deno.env.get("GEMINI_API_KEY") || "";
    let replyText = "";
    let workflowTelemetry = null;

    if (agentType === "planner") {
      // Customer Event Planner response
      replyText = `Based on your request, I suggest setting up the catering and decor items. Let me help you schedule the tasks. I can direct you to local vendors in Coimbatore. Let's view some of our verified local shops!`;
      workflowTelemetry = {
        screen: "BrowseShopsScreen",
        payload: { filterDistrict: "coimbatore", filterService: "catering" }
      };
    } else if (agentType === "growth") {
      // Seller Growth Advisor response
      replyText = `Based on current local analytics inside Coimbatore and Chennai districts, wedding photorealistic portfolios have a 45% higher engagement level! I recommend upgrading your shop package details or uploading 4K reels to gain visibility on the central street map.`;
      workflowTelemetry = {
        screen: "GrowthAdvisorScreen",
        payload: { action: "upload_reels" }
      };
    } else {
      // Support assistant response
      replyText = `Our escrow payment platform secures your advance. If a vendor cancels their booking, our support administrators will issue a 100% refund immediately via Razorpay. Your funds are protected in the Giggl Escrow wallet.`;
      workflowTelemetry = {
        screen: "TicketsScreen",
        payload: { category: "refunds" }
      };
    }

    // In a real implementation, we would call:
    // https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}
    // and parse the generated text using structured system prompts.

    return new Response(JSON.stringify({
      replyText,
      workflowTelemetry,
      agentType,
      timestamp: new Date().toISOString()
    }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
