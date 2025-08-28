// Outline only; wire when key present
export async function planWithAnthropic(prompt: string, context: unknown){
  return { actions: [ { type:'WRITE_FILE', path:'notes.txt', content:`Anthropic unavailable. Fallback to OpenAI. Prompt: ${prompt}` } ]};
}
