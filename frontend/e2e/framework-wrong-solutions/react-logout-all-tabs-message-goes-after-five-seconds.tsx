// Wrong: the message disappears after five seconds, and not when the member logs in
import React, { useEffect, useRef, useState } from 'react';
import type { BrowserTab } from './browser';
import { LoginScreen, MyBoats } from './screens';
import { currentMember, logIn, logOut, type Member } from './server';

export function BoatClub({ tab }: { tab: BrowserTab }) {
  const [view, setView] = useState<{ member: Member | null; message?: string }>(() => ({ member: currentMember() }));
  const channelRef = useRef<BroadcastChannel | null>(null);

  useEffect(() => {
    const channel = new tab.BroadcastChannel('club-session');
    channel.onmessage = () => {
      setView((current) => (current.member ? { member: null, message: 'You logged out in another tab.' } : current));
    };
    channelRef.current = channel;
    return () => channel.close();
  }, [tab]);

  useEffect(() => {
    if (!view.message) return;
    const timer = setTimeout(() => setView({ member: null }), 5000);
    return () => clearTimeout(timer);
  }, [view.message]);

  function handleLogOut() {
    logOut();
    setView({ member: null });
    channelRef.current?.postMessage('logged-out');
  }

  if (view.member) return <MyBoats member={view.member} onLogOut={handleLogOut} />;
  return <LoginScreen message={view.message} onLogIn={() => setView({ member: logIn() })} />;
}
