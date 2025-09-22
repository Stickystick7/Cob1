import { Telegraf } from "telegraf";
import fetch from "node-fetch";

// init bot
const bot = new Telegraf(process.env.TELEGRAM_TOKEN);

bot.start((ctx) => ctx.reply("👋 Send me a link and I’ll fetch it for you!"));

bot.on("text", async (ctx) => {
  const text = ctx.message.text.trim();

  if (!text.startsWith("http")) {
    return ctx.reply("⚠️ Please send me a valid link.");
  }

  await ctx.reply("⏳ Processing...");

  try {
    const res = await fetch(process.env.COBALT_INSTANCE + "/api/json", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url: text }),
    });

    if (!res.ok) {
      return ctx.reply("❌ Cobalt error: " + res.status);
    }

    const data = await res.json();

    if (data.url) {
      await ctx.reply("✅ Download link:\n" + data.url);
    } else {
      await ctx.reply("⚠️ Unexpected response:\n" + JSON.stringify(data));
    }
  } catch (err) {
    console.error(err);
    ctx.reply("❌ Error: " + err.message);
  }
});

// launch bot in polling mode
bot.launch();
