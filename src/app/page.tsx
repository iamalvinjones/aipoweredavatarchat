export default function Page() {
  return (
    <div className="relative min-h-screen">
      <div className="p-4">Welcome to Solo Dev Studio</div>
      <div className="absolute bottom-2 left-3 text-[11px] text-zinc-500">
        Env: OpenAI {process.env.NEXT_PUBLIC_OPENAI_ENABLED ? 'ON' : 'OFF'}
      </div>
    </div>
  );
}
