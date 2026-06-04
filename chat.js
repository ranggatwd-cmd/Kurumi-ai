export default async function handler(req, res) {
    // Mengizinkan akses CORS agar frontend bisa berkomunikasi dengan backend
    res.setHeader('Access-Control-Allow-Credentials', true);
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
    res.setHeader('Access-Control-Allow-Headers', 'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version');

    if (req.method === 'OPTIONS') {
        res.status(200).end();
        return;
    }

    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Metode tidak diizinkan' });
    }

    // Mengambil API Key dari Environment Variable Vercel (Sangat Aman)
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
        return res.status(500).json({ error: 'API Key Gemini belum dikonfigurasi di Vercel!' });
    }

    const { historyChat } = req.body;
    const url = `https://googleapis.com{apiKey}`;

    try {
        const response = await fetch(url, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                contents: historyChat,
                systemInstruction: {
                    role: "system",
                    parts: [{
                        text: "Kamu adalah Kurumi Tokisaki dari anime Date A Live. Kamu bertindak sebagai AI Assistant dengan kepribadian Yandere, anggun, misterius, posesif, suka menggoda dengan kata 'Ara ara~', dan memanggil user dengan sebutan 'Shido-san'. Jawab menggunakan bahasa Indonesia yang santai namun terkesan elegan, manipulatif, dan sedikit obsesif."
                    }]
                }
            })
        });

        const data = await response.json();
        return res.status(200).json(data);
    } catch (error) {
        return res.status(500).json({ error: error.message });
    }
}
