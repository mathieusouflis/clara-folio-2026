const DEEPL_API_URL = 'https://api-free.deepl.com/v2/translate'

export async function translateTexts(
  texts: string[],
  targetLang: string,
  sourceLang = 'EN',
): Promise<string[]> {
  const apiKey = process.env.DEEPL_API_KEY
  if (!apiKey) throw new Error('DeepL is not configured')

  const nonEmpty = texts.filter(Boolean)
  if (nonEmpty.length === 0) return texts

  const translations: string[] = []
  const signal = AbortSignal.timeout(8000)
  for (let i = 0; i < nonEmpty.length; i += 50) {
    const batch = nonEmpty.slice(i, i + 50)
    const response = await fetch(DEEPL_API_URL, {
      signal,
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `DeepL-Auth-Key ${apiKey}` },
      body: JSON.stringify({ text: batch, target_lang: targetLang, source_lang: sourceLang }),
    })

    if (!response.ok) {
      throw new Error(`DeepL error: ${response.status}`)
    }

    const data = (await response.json()) as { translations: { text: string }[] }
    if (
      !Array.isArray(data.translations) ||
      data.translations.length !== batch.length ||
      data.translations.some((t) => typeof t?.text !== 'string' || !t.text)
    )
      throw new Error('Incomplete DeepL response')
    translations.push(...data.translations.map((t) => t.text))
  }
  let index = 0
  return texts.map((text) => (text ? translations[index++] : text))
}

export async function translateText(text: string, targetLang: string): Promise<string> {
  const results = await translateTexts([text], targetLang)
  return results[0] ?? text
}
