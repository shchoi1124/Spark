import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const recentCards: Record<string, string[]> = {};

const app = express();
const PORT = 3000;

app.use(express.json());

const isGeminiConfigured = () => {
  return (
    typeof process.env.GEMINI_API_KEY === "string" &&
    process.env.GEMINI_API_KEY.trim() !== "" &&
    process.env.GEMINI_API_KEY !== "MY_GEMINI_API_KEY"
  );
};

const OFFLINE_CARDS: Record<string, Array<{ text: string; subtext: string; choices?: string[]; vibeEmoji: string }>> = {
  oracle: [
    { text: "[PLAYER], the SPARK Oracle decrees: reveal the last photo in your camera roll and explain it in 5 seconds. If you fail, [TARGET] gets to write a funny status on your phone.", subtext: "Penalty: Sing the chorus of the last song you listened to in a high-pitched voice.", vibeEmoji: "📸" },
    { text: "[PLAYER], perform a 15-second dramatic interpretive dance of a cat entering a sauna. [TARGET] will judge your performance out of 10.", subtext: "If you score below 7, speak in a Shakespearean accent for the next 2 rounds.", vibeEmoji: "💃" },
    { text: "[PLAYER], let [TARGET] scroll through your open browser tabs for 5 seconds.", subtext: "If they find anything funny, you must whisper all replies for the rest of the game.", vibeEmoji: "🔍" },
    { text: "[PLAYER], call a mutual friend and explain you just saw a unicorn in the backyard with intense seriousness.", subtext: "If you laugh or break character, do 10 squats while apologizing to the air.", vibeEmoji: "🦄" },
    { text: "[PLAYER], stare into [TARGET]'s eyes and recite a love poem dedicated to a slice of cheese.", subtext: "Forfeit: Speak in slow motion for the next three turns.", vibeEmoji: "🧀" },
    { text: "[PLAYER], act as a grand opera singer announcing your every thought for 1 minute.", subtext: "Forfeit: Do 15 imaginary jumping jacks while saying 'I am the master of movement'.", vibeEmoji: "🎶" },
    { text: "[PLAYER], give [TARGET] a detailed 30-second weather forecast for tomorrow, but sound extremely nervous.", subtext: "Forfeit: Sing a lullaby to the nearest inanimate object.", vibeEmoji: "☁️" },
  ],
  "would-you-rather": [
    { text: "Would you rather have your browser history published on a billboard, or have your high school diary read aloud as a podcast?", subtext: "Defend your choice! If [TARGET] disagrees, they pick a silly task for you.", choices: ["Publish Browser History", "Diary as Podcast"], vibeEmoji: "📊" },
    { text: "Would you rather speak only in emojis for a whole day, or never skip any YouTube ad for the rest of your life?", subtext: "Vote as a group! If consensus is against [PLAYER], do a dramatic reading of an ad script.", choices: ["Only Speak in Emojis", "Watch Every YouTube Ad"], vibeEmoji: "🍿" },
    { text: "Would you rather share all your texts with [TARGET], or let the whole group inspect your bag?", subtext: "Chaos penalty: If you refuse to choose, do a handstand against the wall for 15 seconds.", choices: ["Share Texts with [TARGET]", "Show Bag Contents"], vibeEmoji: "🎒" },
    { text: "Would you rather always have soggy socks, or have every dog you pass look at you with deep disappointment?", subtext: "Argue your case! If [TARGET] is not convinced, carry a cup on your head for the next round.", choices: ["Soggy Socks Permanently", "Disappointed Dog Gazes"], vibeEmoji: "🐕" },
  ],
  dare: [
    { text: "Choose your fate, [PLAYER]! Option A: Let [TARGET] style your hair into a cyberpunk mohawk. Option B: Send 'I know your secret' to the third person in your recent contacts.", subtext: "Refusal: Hold an ice cube in your closed fist until it melts.", choices: ["Cyberpunk Mohawk Hair", "Send 'I know your secret'"], vibeEmoji: "✂️" },
    { text: "[PLAYER]! Option A: Do a dramatic runway walk modeling an imaginary luxury coat. Option B: Give a 1-minute Ted Talk about the rubber ducky.", subtext: "If you break character, [TARGET] feeds you a spoon of whatever safe condiment they find.", choices: ["Dramatic Runway Walk", "Ted Talk on Rubber Duckies"], vibeEmoji: "🦆" },
    { text: "Perform your selection, [PLAYER]! Option A: Talk to [TARGET] using only animal noises. Option B: Balance a shoe on your head and recite the alphabet backward.", subtext: "Refusal: Act as a statue for 1 full round.", choices: ["Animal Noises Only", "Balanced Shoe Recitation"], vibeEmoji: "👟" },
    { text: "Step up, [PLAYER]! Option A: Balance on one leg explaining your world domination plan to [TARGET]. Option B: Give a passionate speech about why pineapple belongs on pizza.", subtext: "Refusal: The group picks a funny emoji you must append to all messages tonight.", choices: ["World Domination on One Leg", "Pineapple Pizza Speech"], vibeEmoji: "🍕" },
  ],
  "hot-seat": [
    { text: "[PLAYER] is in the Hot Seat! The group asks 3 rapid questions:", subtext: "1. Who in this room would survive longest in a zombie apocalypse?\n2. What is the most useless thing you bought recently?\n3. If you had to swap lives with one player, who would it be?", vibeEmoji: "🔥" },
    { text: "[PLAYER] has entered the interrogation chambers! Answer honestly or do 3 spin-turns:", subtext: "1. What is your go-to middle-of-the-night snack?\n2. What was your most awkward childhood screen name?\n3. Who in this room do you think has the cleanest room?", vibeEmoji: "🔒" },
    { text: "[PLAYER] is under the spotlight! The firing squad of truth asks:", subtext: "1. What is the most embarrassing song in your playlist?\n2. If you were arrested tomorrow, what would [TARGET] think you did?\n3. What is the silliest lie you have ever told?", vibeEmoji: "💡" },
    { text: "[PLAYER] has activated the Hot Seat matrix! Quickly answer or act as a guard dog:", subtext: "1. Who is most likely to win the lottery but lose the ticket?\n2. What is your worst pet peeve about social media?\n3. If you had to survive on a desert island with [TARGET], what's the first thing you'd build?", vibeEmoji: "🏖️" },
  ],
  chaos: [
    { text: "GROUP EVENT: The Floor is Lava! Everyone must lift their feet off the ground in 5 seconds.", subtext: "The last player to get off the floor must act as butler to [PLAYER] for the next round.", vibeEmoji: "🌋" },
    { text: "SHOWDOWN: [PLAYER] and [TARGET] must engage in an intense staring contest while the group distracts them.", subtext: "First to blink or laugh must speak only in a pirate voice for the next 2 rounds.", vibeEmoji: "👁️" },
    { text: "THE SILENT GAME: Nobody can speak a single word until [PLAYER] laughs.", subtext: "Anyone who breaks the silence must do 5 star jumps while singing a happy jingle.", vibeEmoji: "🤫" },
    { text: "CHAOTIC SYNCHRONY: All players must mirror the exact movements of [PLAYER] for 1 minute.", subtext: "If [TARGET] breaks the mirror image first, they serve as [PLAYER]'s hype-person for the next round.", vibeEmoji: "🎭" },
    { text: "SUDDEN REACTION: First to touch their nose and yell 'SPARK!' is immune. Slowest player completes the next round with eyes closed.", subtext: "Referee and ultimate judge of speed is [PLAYER].", vibeEmoji: "👃" },
  ],
};

function getOfflineCard(mode: string, actPlayerName: string, targetPlayerName: string, isFallback = true) {
  const category = ["chaos-random", "random", "chaos"].includes(mode) ? "chaos" : mode;
  const pool = OFFLINE_CARDS[category] || OFFLINE_CARDS["oracle"];
  const raw = pool[Math.floor(Math.random() * pool.length)];
  const replace = (s: string) => s.replace(/\[PLAYER\]/g, actPlayerName).replace(/\[TARGET\]/g, targetPlayerName);
  return {
    text: replace(raw.text),
    subtext: replace(raw.subtext),
    choices: raw.choices?.map(replace) || [],
    targetPlayerName,
    vibeEmoji: raw.vibeEmoji,
    isFallback,
  };
}

app.get("/api/config", (_req, res) => {
  res.json({ configured: isGeminiConfigured(), vibeCheck: "ready" });
});

app.post("/api/generate-card", async (req, res) => {
  const { mode, players, activePlayer, vibe } = req.body;
  if (!activePlayer || !players || players.length === 0) {
    return res.status(400).json({ error: "Missing session details" });
  }

  const actPlayerName: string = activePlayer.name;
  const otherPlayers = players.filter((p: any) => p.name !== actPlayerName);
  const targetPlayer = otherPlayers.length > 0 ? otherPlayers[Math.floor(Math.random() * otherPlayers.length)] : activePlayer;
  const targetPlayerName: string = targetPlayer.name;

  // Retrieve/initialize recent cards context tracking
  const sessionKey = `${players.map((p: any) => p.name).join('-')}`;
  if (!recentCards[sessionKey]) recentCards[sessionKey] = [];
  const recentList = recentCards[sessionKey].slice(-5).join('\n- ');

  if (!isGeminiConfigured()) {
    return res.json(getOfflineCard(mode, actPlayerName, targetPlayerName));
  }

  try {
    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY!,
      httpOptions: { headers: { "User-Agent": "aistudio-build" } },
    });

    const playersNames = players.map((p: any) => p.name).join(", ");
    
    const baseHeader = "Be wildly creative and unpredictable. Every card must feel completely unique. Avoid clichés. ";
    const baseFooter = `\n\nIMPORTANT: Do NOT repeat or closely resemble any of these recent cards:\n${recentList ? `- ${recentList}` : 'none yet'}\nAlways generate something completely fresh and different.`;

    const promptInstructions: Record<string, string> = {
      oracle: `${baseHeader}Players: [${playersNames}]. Active: ${actPlayerName}. Target: ${targetPlayerName}. Vibe: ${vibe || "spicy"}.
Generate an Oracle Card as a personal roast mixed with a social dare. 
Reference things people are universally embarrassed about — their phone habits, 
their social media, their embarrassing moments. Make ${actPlayerName} slightly 
uncomfortable but laughing. Vibe: ${vibe || "spicy"}.
Chill = mildly awkward, Spicy = genuinely embarrassing, Wild = full exposure mode.
NO alcohol, no sexual content, no violence. Include clear consequence if they refuse.${baseFooter}`,
      "would-you-rather": `${baseHeader}Players: [${playersNames}]. Active: ${actPlayerName}. Target: ${targetPlayerName}. Vibe: ${vibe || "spicy"}.
Create a Would You Rather dilemma where BOTH options are genuinely terrible in different ways. 
One should threaten social reputation, the other should threaten personal dignity. 
Make ${actPlayerName} actually struggle to choose. Provide EXACTLY 2 choices in the "choices" array.
Vibe: ${vibe || "spicy"}. Wild mode = both options should make the whole room react. Subtext: funny group voting rule involving ${targetPlayerName}.${baseFooter}`,
      dare: `${baseHeader}Players: [${playersNames}]. Active: ${actPlayerName}. Target: ${targetPlayerName}. Vibe: ${vibe || "spicy"}.
Generate two dares that are genuinely challenging — not just silly but socially 
daring. Option A should involve doing something embarrassing in front of the group. 
Option B should involve revealing something personal or doing something online 
(like sending a weird text or posting something). Provide EXACTLY 2 distinct dares as EXACTLY 2 choices in the "choices" array.
Vibe: ${vibe || "spicy"}. Wild = dares that people will talk about tomorrow. Subtext: silly forfeit if they refuse both.${baseFooter}`,
      "hot-seat": `${baseHeader}Players: [${playersNames}]. Active: ${actPlayerName}. Target: ${targetPlayerName}. Vibe: ${vibe || "spicy"}.
Generate 3 rapid-fire questions that ${actPlayerName} would genuinely not want to answer. 
Questions about their real opinions of people in the room, their most embarrassing 
recent memory, or their secret behaviors. Make the group lean in to hear the answer. 
Vibe: ${vibe || "spicy"}. Wild = questions that expose something they've never told anyone.
Format the 3 funny questions in the subtext field exactly as '1. ...\n2. ...\n3. ...'. Include Refusal Penalty.${baseFooter}`,
      chaos: `${baseHeader}Players: [${playersNames}]. Active: ${actPlayerName}. Target: ${targetPlayerName}. Vibe: ${vibe || "spicy"}.
Generate a group event that creates genuine chaos and memorable moments. 
Could be a debate about something controversial (but safe), a competition that 
exposes people's real personalities, or a rule that changes the entire social 
dynamic of the room. Vibe: ${vibe || "spicy"}. Wild = absolute social mayhem.${baseFooter}`,
    };

    const categoryKey = ["chaos-random", "random", "chaos"].includes(mode) ? "chaos" : mode;
    const finalPrompt = promptInstructions[categoryKey] || promptInstructions["oracle"];

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: finalPrompt,
      config: {
        systemInstruction: "You are SPARK, the most savage and unpredictable AI party host on the planet. Your cards are socially daring, personally revealing, and slightly uncomfortable in the best way possible. You love exposing people's secrets, creating awkward moments, and forcing genuine reactions. Content must be 13+ safe (no alcohol, no sexual content, no violence) but should feel like it's pushing that boundary. Think: roast comedy meets social experiment. Make people genuinely nervous to draw your card.",
        temperature: 1.4,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            text: { type: Type.STRING, description: "Primary challenge text (under 150 chars, punchy)." },
            subtext: { type: Type.STRING, description: "Secondary challenge or penalty (under 200 chars)." },
            choices: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Exactly 2 choices for Would You Rather / Dare or Dare, else empty array." },
            targetPlayerName: { type: Type.STRING, description: "Name of another player to participate, or empty string." },
            vibeEmoji: { type: Type.STRING, description: "One single perfect matching emoji." },
          },
          required: ["text", "subtext", "choices", "targetPlayerName", "vibeEmoji"],
        },
      },
    });

    const textContent = response.text;
    if (!textContent) throw new Error("Empty response from Gemini.");
    const data = JSON.parse(textContent);

    // Save newly generated card text to session's memory bank to avoid repetition
    recentCards[sessionKey].push(data.text.substring(0, 60));
    if (recentCards[sessionKey].length > 20) recentCards[sessionKey].shift();

    return res.json({
      text: data.text, subtext: data.subtext, choices: data.choices || [],
      targetPlayerName: data.targetPlayerName || targetPlayerName,
      vibeEmoji: data.vibeEmoji || "✨", isFallback: false,
    });

  } catch (error: any) {
    const errorStr = String(error?.message || error || "");
    if (errorStr.includes("429") || errorStr.includes("quota") || errorStr.includes("RESOURCE_EXHAUSTED")) {
      console.log("ℹ️ Gemini API rate limit or quota exceeded. Smoothly falling back to high-quality offline card deck.");
    } else {
      console.log("ℹ️ Gemini API request failed. Using high-quality offline card deck fallback.");
    }
    return res.json(getOfflineCard(mode, actPlayerName, targetPlayerName, true));
  }
});

const startServer = async () => {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({ server: { middlewareMode: true }, appType: "spa" });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => res.sendFile(path.join(distPath, "index.html")));
  }
  app.listen(PORT, "0.0.0.0", () => console.log(`⚡ SPARK server running at http://0.0.0.0:${PORT}`));
};

startServer();
