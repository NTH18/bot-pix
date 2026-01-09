const { REST, Routes } = require('discord.js');
require('dotenv').config();

const rest = new REST({ version: '10' }).setToken(process.env.DISCORD_TOKEN);

(async () => {
    try {
        console.log('🧹 Iniciando limpeza de comandos GLOBAIS...');

        // Isso envia uma lista vazia [] para a rota global, apagando tudo que era global.
        await rest.put(
            Routes.applicationCommands(process.env.CLIENT_ID),
            { body: [] },
        );

        console.log('✨ Sucesso! Todos os comandos globais foram apagados.');
        console.log('OBS: Pode levar alguns minutos para sumir do seu Discord ou exigir um Ctrl+R.');
    } catch (error) {
        console.error('❌ Erro ao deletar:', error);
    }
})();