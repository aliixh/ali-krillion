'use client';

import { useEffect, useState } from 'react';

// Loading message: randomly "BTSIFYING..." or "KPOPIFYING..." each time.
export default function LoadingText() {
  const [word, setWord] = useState('');
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- random pick after mount avoids a server/browser mismatch
    setWord(Math.random() < 0.5 ? 'BTSIFYING' : 'KPOPIFYING');
  }, []);
  return <p className="font-pixel text-lavender text-xs animate-pulse">{word ? `${word}…` : '\u00a0'}</p>;
}
