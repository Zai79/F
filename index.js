import 'dotenv/config';
import { Client, GatewayIntentBits } from 'discord.js';
import express from 'express';
import OpenAI from 'openai';

// إعداد البوت
const client = new Client({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent]
});

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// متغيرات من env
const CHANNEL_IDS = process.env.CHANNEL_IDS?.split(',') || [];
const OWNER_ID = process.env.OWNER_ID;

// كلام أول مرة كل يوم
const greetedToday = new Set();

client.once('ready', () => {
  console.log(`✅ Logged in as ${client.user.tag}`);
});

// دالة توليد الرد
async function generateRoast(userId, username, content) {
  let prompt = "";

  if (!greetedToday.has(userId)) {
    if (userId === OWNER_ID) {
      prompt = `أنت ذكاء اصطناعي متنمر لكن مضحك. هذا الشخص اسمه ${username} وهو مالك السيرفر. رحب فيه بعبارة مضحكة مثل: "منور يا مولاي 😌".`;
    } else {
      prompt = `أنت ذكاء اصطناعي متنمر لكن مضحك. هذا الشخص اسمه ${username}. رحب فيه لأول مرة اليوم بعبارة مضحكة مثل: "منور يا نوب 😂".`;
    }
    greetedToday.add(userId);
  } else {
    prompt = `أنت ذكاء اصطناعي متنمر مضحك. يكتب لك ${username}: "${content}". رد عليه بسخرية مضحكة بدون ما تكرر كلامه.`;
  }

  const completion = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [{ role: "user", content: prompt }],
  });

  return completion.choices[0].message.content;
}

// حدث استقبال الرسائل
client.on('messageCreate', async (message) => {
  if (message.author.bot) return;
  if (!CHANNEL_IDS.includes(message.channel.id)) return;

  try {
    const reply = await generateRoast(message.author.id, message.author.username, message.content);
    if (reply) {
      await message.reply(reply);
    }
  } catch (err) {
    console.error("❌ Error:", err);
  }
});

// Express لتشغيل ويب سيرفر (مطلوب من Render)
const app = express();
app.get('/', (req, res) => res.send('Bot is running!'));
app.listen(process.env.PORT || 10000, () => console.log("🌐 Web server running"));

client.login(process.env.DISCORD_TOKEN);
