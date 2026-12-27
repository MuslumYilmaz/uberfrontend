// Wrong: a logout removes the count of visits.
import React, { useEffect, useRef, useState } from 'react';
import type { BrowserTab } from './browser';
import { LoginScreen, MyBoats } from './screens';
import { currentMember, logIn, logOut, type Member } from './server';

interface View {
  member: Member | null;
  message?: string;
}

export function BoatClub({ tab }: { tab: BrowserTab }) {
  const [view, setView] = useState<View>(() => ({ member: currentMember() }));
  const channelRef = useRef<BroadcastChannel | null>(null);

  useEffect(() => {
    const channel = new tab.BroadcastChannel('club-session');
    channel.onmessage = () => {
      setView((current) => (current.member ? { member: null, message: 'You logged out in another tab.' } : current));
    };
    channelRef.current = channel;
    return () => channel.close();
  }, [tab]);

  function handleLogOut() {
    logOut();
    tab.localStorage.removeItem('visits');
    setView({ member: null });
    channelRef.current?.postMessage('logged-out');
  }

  if (view.member) return <MyBoats member={view.member} onLogOut={handleLogOut} />;
  return <LoginScreen message={view.message} onLogIn={() => setView({ member: logIn() })} />;
}
