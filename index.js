import {
  Client,
  GatewayIntentBits,
  SlashCommandBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
  ChannelType,
} from "discord.js";
import express from "express";

const client = new Client({ intents: [GatewayIntentBits.Guilds] });
const stories = new Map();

/* ===== READY ===== */
client.once("clientReady", async () => {
  console.log("BOT ONLINE");
  await client.application.commands.set([
    new SlashCommandBuilder()
      .setName("story")
      .setDescription("สร้างสตอรี่ ภาษาไทย"),
  ]);
});

/* ===== INTERACTIONS ===== */
client.on("interactionCreate", async (i) => {
  /* /story */
  if (i.isChatInputCommand() && i.commandName === "story") {
    return i.reply({
      content: "📖 STORY BOT THAI",
      components: [
        new ActionRowBuilder().addComponents(
          new ButtonBuilder()
            .setCustomId("create_story")
            .setLabel("สร้างสตอรี่")
            .setStyle(ButtonStyle.Success),
        ),
      ],
    });
  }

  /* เปิด MODAL (5 ช่อง) */
  if (i.isButton() && i.customId === "create_story") {
    const modal = new ModalBuilder()
      .setCustomId("story_modal")
      .setTitle("สร้างสตอรี่");

    modal.addComponents(
      new ActionRowBuilder().addComponents(
        new TextInputBuilder()
          .setCustomId("red")
          .setLabel("ชื่อ GANG (RED)")
          .setStyle(TextInputStyle.Short)
          .setRequired(true),
      ),
      new ActionRowBuilder().addComponents(
        new TextInputBuilder()
          .setCustomId("blue")
          .setLabel("ชื่อ GANG (BLUE)")
          .setStyle(TextInputStyle.Short)
          .setRequired(true),
      ),
      new ActionRowBuilder().addComponents(
        new TextInputBuilder()
          .setCustomId("day")
          .setLabel("วัน")
          .setStyle(TextInputStyle.Short)
          .setRequired(true),
      ),
      new ActionRowBuilder().addComponents(
        new TextInputBuilder()
          .setCustomId("time")
          .setLabel("เวลา")
          .setStyle(TextInputStyle.Short)
          .setRequired(true),
      ),
      new ActionRowBuilder().addComponents(
        new TextInputBuilder()
          .setCustomId("place")
          .setLabel("สถานที่")
          .setStyle(TextInputStyle.Short)
          .setRequired(true),
      ),
    );
    return i.showModal(modal);
  }

  /* SUBMIT สร้างสตอรี่ */
  if (i.isModalSubmit() && i.customId === "story_modal") {
    await i.deferReply({ ephemeral: true });

    const red = i.fields.getTextInputValue("red");
    const blue = i.fields.getTextInputValue("blue");
    const day = i.fields.getTextInputValue("day");
    const time = i.fields.getTextInputValue("time");
    const place = i.fields.getTextInputValue("place");

    let category = i.guild.channels.cache.find(
      (c) => c.name === "STORY" && c.type === ChannelType.GuildCategory,
    );
    if (!category) {
      category = await i.guild.channels.create({
        name: "STORY",
        type: ChannelType.GuildCategory,
      });
    }

    const channel = await i.guild.channels.create({
      name: `${red}-vs-${blue}`,
      type: ChannelType.GuildText,
      parent: category.id,
    });

    stories.set(channel.id, {
      red,
      blue,
      fight: 1,
      redScore: 0,
      blueScore: 0,
    });

    const texts = [
      `🚨 ประกาศสตอรี่ GANG/FAMILY 🚨
    GANG/FAMILY : 🔴 ${red} VS 🔵 ${blue}
    เริ่มวันที่ : ${day} เวลา : ${time}
    สถานที่ : ${place}
    จำนวนไฟต์ : 5 ไฟต์
    คลูดาวน์: ไม่รับคลูดาวน์
    หากจบไฟต์ให้ใส่เลข 0 ในช่องเวลาจะไม่มี (เริ่มไฟต์ถัดไป) ถือเป็นการจบสตอรี่`,

      `/am แพทย์ขออนุญาตเข้าพื้นที่สตอรี่ ระหว่าง GANG/FAMILY : ${red} VS ${blue} หยุดบัพ / บั้มรถ / เก็บอาวุธ`,

      `/am ประกาศครบคลูดาวน์สามารถเริ่มไฟต์ถัดไปได้เลย ระหว่าง GANG/FAMILY : ${red} VS ${blue}`,

      `🔴 /am ประกาศ Blacklist GANG/FAMILY : ${red} เนื่องจาก บัพต่อหน้าแพทย์ ไม่ทำการรักษาทุกกรณี ติดต่อชำระค่า Blacklist ได้ที่โรงพยาบาล`,

      `🔵 /am ประกาศ Blacklist GANG/FAMILY : ${blue} เนื่องจาก บัพต่อหน้าแพทย์ ไม่ทำการรักษาทุกกรณี ติดต่อชำระค่า Blacklist ได้ที่โรงพยาบาล`,

      `🔴 /am ประกาศปลด Blacklist GANG/FAMILY : ${red} สามารถทำการรักษาได้ตามปกติ`,

      `🔵 /am ประกาศปลด Blacklist GANG/FAMILY : ${blue} สามารถทำการรักษาได้ตามปกติ`,
    ];

    for (const t of texts) {
      // ส่งข้อความแบบ Code Block ปกติที่คุณต้องการ
      await channel.send(`\`\`\`\n${t}\n\`\`\``);

      // เพิ่มบรรทัดนี้เพื่อส่ง "ตัวอักษรล่องหน" ช่วยเว้นระยะห่างระหว่างกล่องให้กว้างขึ้น
      await channel.send("_ _");
    }

    await channel.send({
      components: [
        new ActionRowBuilder().addComponents(
          new ButtonBuilder()
            .setCustomId("red_win")
            .setLabel("🔴 สีแดงชนะ")
            .setStyle(ButtonStyle.Danger),
          new ButtonBuilder()
            .setCustomId("blue_win")
            .setLabel("🔵 สีฟ้าชนะ")
            .setStyle(ButtonStyle.Primary),
          new ButtonBuilder()
            .setCustomId("timer_1m")
            .setLabel("⏱️ จับเวลา 1 นาที")
            .setStyle(ButtonStyle.Secondary),
          new ButtonBuilder()
            .setCustomId("end_story")
            .setLabel("จบสตอรี่")
            .setStyle(ButtonStyle.Secondary),
        ),
      ],
    });

    return i.editReply("✅ สร้างสตอรี่เรียบร้อย");
  }

  /* RED / BLUE WIN */
  if (i.isButton() && (i.customId === "red_win" || i.customId === "blue_win")) {
    const modal = new ModalBuilder()
      .setCustomId(`fight_${i.customId}`)
      .setTitle("ผลไฟต์");

    modal.addComponents(
      new ActionRowBuilder().addComponents(
        new TextInputBuilder()
          .setCustomId("fight_time")
          .setLabel("เวลา / คูลดาวน์ (ใส่ 0 = จบ)")
          .setStyle(TextInputStyle.Short)
          .setRequired(true),
      ),
    );
    return i.showModal(modal);
  }

  /* SUBMIT ผลไฟต์ */
  if (i.isModalSubmit() && i.customId.startsWith("fight_")) {
    await i.deferReply({ ephemeral: true });

    const story = stories.get(i.channel.id);
    if (!story) return i.editReply("ไม่พบสตอรี่");

    const time = i.fields.getTextInputValue("fight_time");
    const redWin = i.customId.includes("red");

    if (redWin) story.redScore++;
    else story.blueScore++;

    const fightNo = String(story.fight).padStart(2, "0");

    let msg = `/am ประกาศคลูดาว์นสตอรี่ ระหว่าง GANG/FAMILY : ${story.red} VS ${story.blue}
ไฟต์ที่ ${fightNo} GANG/FAMILY : ${redWin ? story.red : story.blue} ชนะ ${story.redScore}-${story.blueScore}`;

    if (time !== "0") {
      msg += `\n(เริ่มไฟต์ถัดไปได้ไม่เกิน ${time})`;
    }

    story.fight++;
    await i.channel.send(`\`\`\`\n${msg}\n\`\`\``);
    return i.editReply("บันทึกผลไฟต์แล้ว");
  }

  /* TIMER 1 นาที */
  if (i.isButton() && i.customId === "timer_1m") {
    let t = 60;
    const msg = await i.reply({
      content: `⏱️ เหลือเวลา ${t} วินาที`,
      fetchReply: true,
    });

    const iv = setInterval(async () => {
      t--;
      if (t <= 0) {
        clearInterval(iv);
        await msg.edit("⏱️ หมดเวลาแล้ว!");
      } else {
        await msg.edit(`⏱️ เหลือเวลา ${t} วินาที`);
      }
    }, 1000);
  }

  /* END STORY */
  if (i.isButton() && i.customId === "end_story") {
    await i.deferReply({ ephemeral: true });
    const parent = i.channel.parent;
    await i.channel.delete();
    if (parent && parent.children.cache.size === 0) {
      await parent.delete();
    }
  }
});

/* KEEP ALIVE */
const app = express();
app.get("/", (_, res) => res.send("OK"));
app.listen(3000);

client.login(process.env.TOKEN);
