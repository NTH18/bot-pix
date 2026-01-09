const QRCode = require('qrcode');

// --- FUNÇÕES AUXILIARES --- //
function crc16(buffer) {
    let crc = 0xFFFF;
    for (let i = 0; i < buffer.length; i++) {
        crc ^= buffer.charCodeAt(i) << 8;
        for (let j = 0; j < 8; j++) {
            if ((crc & 0x8000) !== 0) {
                crc = (crc << 1) ^ 0x1021;
            } else {
                crc = crc << 1;
            }
        }
    }
    return (crc & 0xFFFF).toString(16).toUpperCase().padStart(4, '0');
}

function formatField(id, value) {
    const len = value.length.toString().padStart(2, '0');
    return `${id}${len}${value}`;
}

// --- DETECTOR DE TIPO DE CHAVE (Novo!) --- //
function detectKeyType(key) {
    const clean = key.trim();
    if (clean.includes('@')) return '📧 E-mail';
    if (clean.length > 25 && clean.includes('-')) return '🎲 Chave Aleatória (EVP)';
    if (clean.length === 32 && /^[0-9a-fA-F]+$/.test(clean)) return '🎲 Chave Aleatória (EVP)';
    
    // Remove não numéricos
    const nums = clean.replace(/\D/g, "");
    if (nums.length === 11) {
        // Pode ser CPF ou Celular. Regra do 9 ajuda a distinguir.
        if (nums[2] === '9') return '📱 Celular';
        return '👤 CPF';
    }
    if (nums.length === 14) return '🏢 CNPJ';
    
    return '❓ Chave Desconhecida';
}

function formatPixKey(key) {
    let cleanKey = key.trim();
    
    // 1. E-MAIL
    if (cleanKey.includes('@')) return cleanKey.toLowerCase();

    // 2. CHAVE ALEATÓRIA (EVP)
    const isHex = /^[0-9a-fA-F]+$/.test(cleanKey);
    if (cleanKey.length === 32 && isHex) {
        return `${cleanKey.slice(0,8)}-${cleanKey.slice(8,12)}-${cleanKey.slice(12,16)}-${cleanKey.slice(16,20)}-${cleanKey.slice(20,32)}`;
    }
    if (cleanKey.length > 30 && cleanKey.includes('-')) return cleanKey;

    // 3. CPF/CNPJ/TELEFONE
    cleanKey = cleanKey.replace(/\D/g, ""); 
    if (cleanKey.length === 11 && cleanKey[2] === '9') return `+55${cleanKey}`;

    return cleanKey;
}

function generatePixPayload({ key, name, city, amount }) {
    const formattedKey = formatPixKey(key);
    const cleanName = name.substring(0, 25).normalize('NFD').replace(/[\u0300-\u036f]/g, "");
    const cleanCity = city.substring(0, 15).normalize('NFD').replace(/[\u0300-\u036f]/g, "");
    const formattedAmount = parseFloat(amount).toFixed(2);
    const txid = '***'; // Compatibilidade total

    let payload = 
        formatField('00', '01') +
        formatField('26',
            formatField('00', 'BR.GOV.BCB.PIX') + 
            formatField('01', formattedKey)
        ) +
        formatField('52', '0000') +
        formatField('53', '986') +
        formatField('54', formattedAmount) +
        formatField('58', 'BR') +
        formatField('59', cleanName) +
        formatField('60', cleanCity) +
        formatField('62', formatField('05', txid)) +
        '6304';

    payload += crc16(payload);
    return payload;
}

async function createQRCodeBuffer(payload) {
    const qrCodeDataURL = await QRCode.toDataURL(payload, { 
        scale: 5,        // Diminui o tamanho da imagem (Médio)
        margin: 1,
        color: { dark: '#000000', light: '#FFFFFF' }
    });
    const base64Data = qrCodeDataURL.replace(/^data:image\/png;base64,/, "");
    return Buffer.from(base64Data, 'base64');
}

module.exports = { generatePixPayload, createQRCodeBuffer, detectKeyType };