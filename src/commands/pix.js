const { SlashCommandBuilder, AttachmentBuilder } = require('discord.js');
const { generatePixPayload, createQRCodeBuffer, detectKeyType } = require('../utils/pixUtils');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('pix')
        .setDescription('Gera um QR Code PIX')
        .addStringOption(option =>
            option.setName('valor')
                .setDescription('Valor do pagamento (Ex: 10.00)')
                .setRequired(true))
        .addStringOption(option =>
            option.setName('chave')
                .setDescription('Sua chave PIX (CPF, Email, Tel, etc)')
                .setRequired(true)),

    async execute(interaction) {
        let valorInput = interaction.options.getString('valor');
        let chaveInput = interaction.options.getString('chave');

        valorInput = valorInput.replace(',', '.');

        if (isNaN(parseFloat(valorInput))) {
            // Resposta privada de erro
            return interaction.reply({ content: '❌ O valor precisa ser um número válido (ex: 10.50)', ephemeral: true });
        }

        // AGORA É PRIVADO: ephemeral: true
        await interaction.deferReply({ ephemeral: true });

        try {
            const merchantName = process.env.PIX_MERCHANT_NAME || "Usuario";
            const merchantCity = process.env.PIX_MERCHANT_CITY || "Cidade";

            // Detecta qual chave é para mostrar bonito pro usuário
            const tipoChave = detectKeyType(chaveInput);

            const payload = generatePixPayload({
                key: chaveInput,
                name: merchantName,
                city: merchantCity,
                amount: valorInput
            });

            const buffer = await createQRCodeBuffer(payload);
            const attachment = new AttachmentBuilder(buffer, { name: 'pix.png' });

            // Resposta final invisível para os outros
            await interaction.editReply({
                content: `✅ **PIX Gerado!**\nℹ️ **Tipo:** ${tipoChave}\n💰 **Valor:** R$ ${valorInput}\n🔑 **Chave:** ${chaveInput}\n\n👇 **Copia e Cola:**\n\`\`\`${payload}\`\`\``,
                files: [attachment]
            });

        } catch (error) {
            console.error(error);
            await interaction.editReply('❌ Erro ao gerar o PIX.');
        }
    },
};