export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { message, conversation_id } = req.body;
  if (!message) return res.status(400).json({ error: 'Message required' });

  const apiUrl = process.env.DIFY_API_URL || 'https://api.dify.ai/v1';
  const apiKey = process.env.DIFY_API_KEY || '';

  // 家計コンテキストをシステムメッセージとして付加
  const FAMILY_CONTEXT = `
あなたは日本在住の3人家族（パパ・ママ・子ども1人）の家計財務アドバイザーです。
以下の家計データを把握しています：
- 月次収入：¥25,000（パパ給与¥15,000＋ママ給与¥10,000）
- 月次支出：¥16,500（住宅ローン¥6,000・車ローン¥2,500・生活費¥1,500・水道光熱費¥500・ガソリン代¥800・保険料¥1,000・税金¥1,500・子ども教育費¥1,700・その他¥1,000）
- 月次純利益：¥8,500 / 貯蓄率34%
- 総資産：¥215万（不動産¥180万・自動車¥15万・現金・預金¥20万）
- 総負債：¥98万（住宅ローン残高¥93.5万・車ローン¥4万）
- 家計純資産：¥117万
日本語で親切に回答してください。
ユーザーの質問：`.trim();

  try {
    const response = await fetch(`${apiUrl}/chat-messages`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        inputs: {},
        query: `${FAMILY_CONTEXT}\n${message}`,
        response_mode: 'blocking',
        conversation_id: conversation_id || '',
        user: 'family-finance-user',
      }),
    });

    const data = await response.json();
    res.status(200).json(data);
  } catch (err) {
    res.status(500).json({ error: 'Failed to reach AI API', detail: err.message });
  }
}
