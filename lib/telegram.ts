type TgFile = { name: string; type: string; data: Buffer };

/**
 * Sends a message (or a file with the text as caption) to the chat.
 * If the group was upgraded to a supergroup, Telegram returns the new ID — retry there and log it.
 */
export async function sendTelegram(token: string, chatId: string, text: string, file?: TgFile | null): Promise<void> {
  const send = (id: string | number) => {
    if (!file) {
      return fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ chat_id: id, text }),
        signal: AbortSignal.timeout(10000),
      });
    }
    const fd = new FormData();
    fd.append('chat_id', String(id));
    fd.append('caption', text.slice(0, 1000));
    fd.append('document', new Blob([new Uint8Array(file.data)], { type: file.type || 'application/octet-stream' }), file.name || 'resume');
    return fetch(`https://api.telegram.org/bot${token}/sendDocument`, { method: 'POST', body: fd, signal: AbortSignal.timeout(20000) });
  };
  let r = await send(chatId);
  if (r.ok) return;
  let body = (await r.json().catch(() => ({}))) as { description?: string; parameters?: { migrate_to_chat_id?: number } };
  const moved = body.parameters?.migrate_to_chat_id;
  if (moved) {
    console.error(`Telegram group moved: set TELEGRAM_CHAT_ID=${moved} in Vercel`);
    r = await send(moved);
    if (r.ok) return;
    body = (await r.json().catch(() => ({}))) as typeof body;
  }
  throw new Error(`Telegram ${r.status}: ${body.description ?? ''}`);
}
