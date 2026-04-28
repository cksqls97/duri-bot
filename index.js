require('dotenv').config();
const { Client, GatewayIntentBits, Collection } = require('discord.js');
const fs = require('fs');
const path = require('path');
const express = require('express');

// Render 배포를 위한 간단한 웹 서버 (포트 바인딩용)
const app = express();
const port = process.env.PORT || 3000;
app.get('/', (req, res) => res.send('DuriBot is running!'));
app.listen(port, () => console.log(`서버가 포트 ${port}에서 실행 중입니다.`));


const client = new Client({ intents: [GatewayIntentBits.Guilds] });

client.commands = new Collection();

// 명령어 로딩
const commandsPath = path.join(__dirname, 'commands');
const commandFiles = fs.readdirSync(commandsPath).filter(file => file.endsWith('.js'));

for (const file of commandFiles) {
    const filePath = path.join(commandsPath, file);
    const command = require(filePath);
    if ('data' in command && 'execute' in command) {
        client.commands.set(command.data.name, command);
    } else {
        console.log(`[WARNING] ${filePath} 파일의 명령어에 필수 속성인 'data' 또는 'execute'가 없습니다.`);
    }
}

// 이벤트 로딩
const eventsPath = path.join(__dirname, 'events');
const eventFiles = fs.readdirSync(eventsPath).filter(file => file.endsWith('.js'));

for (const file of eventFiles) {
    const filePath = path.join(eventsPath, file);
    const event = require(filePath);
    if (event.once) {
        client.once(event.name, (...args) => event.execute(...args));
    } else {
        client.on(event.name, (...args) => event.execute(...args));
    }
}

client.login(process.env.DISCORD_TOKEN);
