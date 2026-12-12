import { GoogleGenAI } from "@google/genai";
import { SKILL } from "../../ai/skill";
import veri from "../../data/veri.json";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

const beklet = (ms: number) =>
  new Promise((resolve) => setTimeout(resolve, ms));

function hata503Mu(err: any) {
  const metin = JSON.stringify(err ?? "");
  return (
    err?.status === 503 ||
    err?.code === 503 ||
    metin.includes("503") ||
    metin.includes("UNAVAILABLE")
  );
}

async function icerikUret(prompt: string) {
  const modeller = ["gemini-3.5-flash-lite"];
  let sonHata: any;

  for (const modelAdi of modeller) {
    for (let deneme = 0; deneme < 2; deneme++) {
      try {
        return await ai.models.generateContent({
          model: modelAdi,
          contents: prompt,
        });
      } catch (err: any) {
        sonHata = err;
        if (!hata503Mu(err)) {
          throw err;
        }
        await beklet((deneme + 1) * 1000);
      }
    }
  }

  throw sonHata;
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const soru = body?.soru ?? "";

    const promptText = [
      SKILL,
      "Egzersiz kartları verisi (JSON):\n" + JSON.stringify(veri),
      "Kullanıcı sorusu: " + soru,
    ].join("\n\n");

    console.log("4 Gemini çağrılıyor");
    const response = await icerikUret(promptText);
    console.log("5 cevap geldi");

    return Response.json({ yanit: response.text ?? "" });
  } catch (err: any) {
    console.error("API /sor hatası:", err);
    return Response.json(
      { hata: err?.message ?? "Sunucu hatası" },
      { status: 500 }
    );
  }
}