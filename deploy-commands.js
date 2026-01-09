const { REST, Routes } = require('discord.js');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const commands = [];
const commandsPath = path.join(__dirname, 'src', 'commands');
const commandFiles = fs.readdirSync(commandsPath).filter(file => file.endsWith('.js'));

for (const file of commandFiles) {
    const command = require(path.join(commandsPath, file));
    commands.push(command.data.toJSON());
}

const rest = new REST({ version: '10' }).setToken(process.env.DISCORD_TOKEN);

// Lista com os IDs dos seus servidores
const guildIds = [
    process.env.GUILD_ID_1,
    process.env.GUILD_ID_2
];

(async () => {
    try {
        console.log(`📦 Carregando ${commands.length} comandos...`);

        // Loop para registrar em cada servidor
        for (const guildId of guildIds) {
            if (!guildId) {
                console.warn('⚠️ Um ID de Guild não foi definido no .env, pulando...');
                continue;
            }

            console.log(`🔄 Registrando no servidor: ${guildId}`);
            
            await rest.put(
                Routes.applicationGuildCommands(process.env.CLIENT_ID, guildId),
                { body: commands },
            );
        }

        console.log('✅ Sucesso! Comandos registrados em todas as guilds.');
    } catch (error) {
        console.error('❌ Erro ao registrar comandos:', error);
    }
})();