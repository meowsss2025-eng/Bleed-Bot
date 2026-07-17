import { useEffect, useState } from 'react';

const COMMANDS = [
  {
    category: 'General',
    items: [
      { name: '.ping', desc: 'Check bot latency' },
      { name: '.help', desc: 'Show all commands' },
      { name: '.prefix set <prefix>', desc: 'Change the server prefix' },
    ],
  },
  {
    category: 'Spotify',
    items: [
      { name: '.spotify', desc: 'Show what you or someone else is playing' },
      { name: '.spotify connect', desc: 'Link your Spotify account' },
      { name: '.spotify disconnect', desc: 'Unlink your Spotify account' },
    ],
  },
  {
    category: 'Timezone',
    items: [
      { name: '.timezone set <tz>', desc: 'Save your timezone' },
      { name: '.timezone set @user <tz>', desc: "Set someone else's timezone (Manage Server)" },
      { name: '.timezone @user', desc: "Check a user's current time" },
      { name: '.timezone list', desc: 'Common timezone reference' },
    ],
  },
  {
    category: 'Custom Commands',
    items: [
      { name: '.cmd add <name> <response>', desc: 'Add a custom command' },
      { name: '.cmd remove <name>', desc: 'Remove a custom command' },
      { name: '.cmd list', desc: 'List all custom commands' },
    ],
  },
];

export default function App() {
  const [online, setOnline] = useState<boolean | null>(null);

  useEffect(() => {
    fetch(`${import.meta.env.BASE_URL}api/healthz`)
      .then((r) => setOnline(r.ok))
      .catch(() => setOnline(false));
  }, []);

  return (
    <div className="min-h-screen bg-[#1e1f22] text-[#dbdee1] font-sans">
      {/* Header */}
      <div className="bg-[#2b2d31] border-b border-[#1e1f22]">
        <div className="max-w-3xl mx-auto px-6 py-8 flex items-center gap-5">
          <div className="w-16 h-16 rounded-full bg-[#5865f2] flex items-center justify-center text-2xl font-bold text-white select-none">
            T
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Toramui</h1>
            <div className="flex items-center gap-2 mt-1">
              <span
                className={`w-2.5 h-2.5 rounded-full ${
                  online === null
                    ? 'bg-[#f0b232]'
                    : online
                    ? 'bg-[#23a55a]'
                    : 'bg-[#f23f42]'
                }`}
              />
              <span className="text-sm text-[#949ba4]">
                {online === null ? 'Checking…' : online ? 'Online' : 'Offline'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Commands */}
      <div className="max-w-3xl mx-auto px-6 py-10 space-y-8">
        {COMMANDS.map((section) => (
          <div key={section.category}>
            <h2 className="text-xs font-semibold uppercase tracking-widest text-[#949ba4] mb-3">
              {section.category}
            </h2>
            <div className="rounded-lg overflow-hidden border border-[#1e1f22] divide-y divide-[#1e1f22]">
              {section.items.map((cmd) => (
                <div
                  key={cmd.name}
                  className="flex items-baseline gap-4 px-4 py-3 bg-[#2b2d31]"
                >
                  <code className="shrink-0 text-[#5865f2] font-mono text-sm">
                    {cmd.name}
                  </code>
                  <span className="text-[#949ba4] text-sm">{cmd.desc}</span>
                </div>
              ))}
            </div>
          </div>
        ))}

        <p className="text-center text-xs text-[#949ba4] pt-4">
          Default prefix is <code className="text-[#5865f2]">.</code> — change it per server with{' '}
          <code className="text-[#5865f2]">.prefix set</code>
        </p>
      </div>
    </div>
  );
}
