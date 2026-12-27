// Wrong: the signal goes out before the server is asked, so a tab that asks the server now may still find the session
import React, { useEffect, useRef, useState } from 'react';
import type { BrowserTab } from './browser';
import { LoginScreen, MyBoats } from './screens';
import { currentMember, logIn, logOut, type Member } from './server';

/** What the tab shows: the boats of a member, or the login screen, with a message when another tab was the reason. */
interface View {
  member: Member | null;
  message?: string;
}

/** The club's app in one tab. `tab` stands for the window of this tab. */
export function BoatClub({ tab }: { tab: BrowserTab }) {
  const [view, setView] = useState<View>(() => ({ member: currentMember() }));
  const channelRef = useRef<BroadcastChannel | null>(null);

  useEffect(() => {
    const channel = new tab.BroadcastChannel('club-session');
    channel.onmessage = (event) => {
      if (event.data !== 'logged-out' || currentMember()) return;
      setView((current) => (current.member ? { member: null, message: 'You logged out in another tab.' } : current));
    };
    channelRef.current = channel;
    return () => channel.close();
  }, [tab]);

  function handleLogOut() {
    channelRef.current?.postMessage('logged-out');
    logOut();
    setView({ member: null });
  }

  if (view.member) return <MyBoats member={view.member} onLogOut={handleLogOut} />;
  return <LoginScreen message={view.message} onLogIn={() => setView({ member: logIn() })} />;
}
