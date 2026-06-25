// ollama.ts: Client proxy for local testing or custom Deno AI routing bridges
export interface AiRouterPayload {
  agentType: 'planner' | 'growth' | 'support';
  message: string;
  context?: Record<string, any>;
}

export async function askGigglAiAgent(payload: AiRouterPayload): Promise<{ replyText: string; workflowTelemetry: any }> {
  try {
    const response = await fetch(`${process.env.EXPO_PUBLIC_SUPABASE_URL}/functions/v1/ai-agent-router`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error("AI agent router function returned error status");
    }

    return await response.json();
  } catch (error) {
    console.error("AI routing failure, launching local heuristics:", error);
    
    // Structured local heuristics mock responses for fluid client previews
    let replyText = "";
    let workflowTelemetry = null;

    if (payload.agentType === "planner") {
      replyText = `Local AI fallback: Welcome to the event planner. I recommend hiring standard catering and photo setup. Would you like to view our available Coimbatore services?`;
      workflowTelemetry = { screen: "BrowseShopsScreen", payload: { filterDistrict: "coimbatore" } };
    } else if (payload.agentType === "growth") {
      replyText = `Local AI fallback: For sellers, uploading videos increases views by up to 30%. View your Seller Bookings now to analyze your current schedule.`;
      workflowTelemetry = { screen: "ShopBookingsScreen" };
    } else {
      replyText = `Local AI fallback: Razorpay captures are held in an escrow account. If you need immediate human support, open our Support Tickets page.`;
      workflowTelemetry = { screen: "TicketsScreen" };
    }

    return { replyText, workflowTelemetry };
  }
}
