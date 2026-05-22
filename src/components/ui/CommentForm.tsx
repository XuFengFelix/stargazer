import { useState, useCallback } from 'react';

const FORM_URL = 'https://formsubmit.co/ajax/fx2004@gmail.com';

export function CommentForm() {
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [expanded, setExpanded] = useState(true);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (!message.trim()) return;
      setStatus('sending');

      try {
        const resp = await fetch(FORM_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: name || 'Anonymous stargazer',
            message: message.trim(),
            _subject: `StarGazer Comment from ${name || 'Anonymous'}`,
            _captcha: 'false',
          }),
        });

        if (resp.ok) {
          setStatus('sent');
          setMessage('');
          setName('');
          setTimeout(() => setStatus('idle'), 4000);
        } else {
          setStatus('error');
          setTimeout(() => setStatus('idle'), 4000);
        }
      } catch {
        setStatus('error');
        setTimeout(() => setStatus('idle'), 4000);
      }
    },
    [name, message]
  );

  if (!expanded) {
    return (
      <button
        onClick={() => setExpanded(true)}
        className="text-xs text-gray-500 hover:text-gray-300 transition-colors text-left"
      >
        + Leave a comment
      </button>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
        Comment
      </label>

      <input
        type="text"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Your name (optional)"
        maxLength={60}
        className="bg-gray-800 border border-gray-600 rounded px-2 py-1 text-sm text-gray-200
                   placeholder-gray-500 focus:outline-none focus:border-blue-500 w-full"
      />

      <textarea
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder="Your comment..."
        rows={3}
        maxLength={2000}
        className="bg-gray-800 border border-gray-600 rounded px-2 py-1 text-sm text-gray-200
                   placeholder-gray-500 focus:outline-none focus:border-blue-500 w-full resize-none"
      />

      <div className="flex items-center gap-2">
        <button
          onClick={handleSubmit}
          disabled={status === 'sending' || !message.trim()}
          className={`px-3 py-1 rounded text-xs font-medium transition-colors ${
            status === 'sending'
              ? 'bg-gray-700 text-gray-500 cursor-not-allowed'
              : 'bg-blue-700 text-blue-100 hover:bg-blue-600'
          }`}
        >
          {status === 'sending' ? 'Sending...' : status === 'sent' ? '✓ Sent!' : status === 'error' ? '✗ Failed' : 'Send'}
        </button>

        <button
          onClick={() => setExpanded(false)}
          className="text-xs text-gray-500 hover:text-gray-300"
        >
          cancel
        </button>
      </div>

      <p className="text-[10px] text-gray-600">
        Comments are sent to the developer. No data is stored.
      </p>
    </div>
  );
}
