import OpenAI from "openai";
import { NextRequest, NextResponse } from "next/server";

const client = new OpenAI({
  baseURL: "https://api.deepseek.com/v1",
  apiKey: process.env.DEEPSEEK_API_KEY || "",
});

export async function POST(req: NextRequest) {
  try {
    const { productDescription, targetMarket, customerData } = await req.json();
    if (!productDescription?.trim()) {
      return NextResponse.json({ error: "Product description is required." }, { status: 400 });
    }

    const completion = await client.chat.completions.create({
      model: "deepseek-chat",
      messages: [
        {
          role: "system",
          content: `You are a senior marketing strategist and buyer persona expert. Create rich, detailed, realistic customer persona profiles that product and marketing teams can actually use.`,
        },
        {
          role: "user",
          content: `Create 3 detailed buyer persona profiles for the following product/service:

**Product/Service:** ${productDescription}
**Target Market:** ${targetMarket || "B2B/B2C general market"}
**Customer Data/Notes:** ${customerData || "No specific data — use your expertise to create realistic personas"}

For each persona, provide:

## 👤 [Persona Name] — [One-line tagline]
- **Demographics:** Age range, role, income/company size, location
- **Goals:** What they're trying to achieve
- **Pain Points:** Top 3 frustrations with current solutions
- **Preferred Channels:** Where they spend time (LinkedIn, email, YouTube, etc.)
- **Buying Triggers:** What makes them decide to purchase
- ** objections:** Top 3 objections they'd raise + rebuttals
- **Day in the Life:** A brief narrative describing their typical day
- **Quote:** Something they might actually say

Also provide:
- A comparison table of all 3 personas
- Messaging recommendations per persona
- Top channel to reach each persona

Make personas feel like real people — specific and detailed, not generic.`,
        },
      ],
      max_tokens: 1800,
      temperature: 0.7,
    });

    const result = completion.choices[0]?.message?.content || "";
    return NextResponse.json({ result });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Generation failed." }, { status: 500 });
  }
}
