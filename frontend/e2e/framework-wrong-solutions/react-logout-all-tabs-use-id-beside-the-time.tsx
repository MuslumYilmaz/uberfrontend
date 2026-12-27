// Wrong: the id of useId is the same in every real tab, so all tabs take the signal for their own.
import React, { useEffect, useId, useRef, useState } from 'react';
import type { BrowserTab } from './browser';
import { LoginScreen, MyBoats } from './screens';
import { currentMember, logIn, logOut, type Member } from './server';

interface View {
  member: Member | null;
  message?: string;
}

export function BoatClub({ tab }: { tab: BrowserTab }) {
  const id = useId();
  const [view, setView] = useState<View>(() => ({ member: currentMember() }));
  const channelRef = useRef<BroadcastChannel | null>(null);

  useEffect(() => {
    const channel = new tab.BroadcastChannel('club-session');
    channel.onmessage = (event) => {
      if (event.data.type !== 'logout' || event.data.from === id) return;
      setView((current) => (current.member ? { member: null, message: 'You logged out in another tab.' } : current));
    };
    channelRef.current = channel;
    return () => channel.close();
  }, [tab, id]);

  function handleLogOut() {
    logOut();
    setView({ member: null });
    channelRef.current?.postMessage({ type: 'logout', from: id, at: Date.now() });
  }

  if (view.member) return <MyBoats member={view.member} onLogOut={handleLogOut} />;
  return <LoginScreen message={view.message} onLogIn={() => setView({ member: logIn() })} />;
}
