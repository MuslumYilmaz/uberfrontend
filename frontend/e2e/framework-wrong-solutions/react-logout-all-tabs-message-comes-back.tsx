// Wrong: the message is never taken back, so it is there again when the member logs out in this tab
import React, { useEffect, useRef, useState } from 'react';
import type { BrowserTab } from './browser';
import { LoginScreen, MyBoats } from './screens';
import { currentMember, logIn, logOut, type Member } from './server';

/** The club's app in one tab. `tab` stands for the window of this tab. */
export function BoatClub({ tab }: { tab: BrowserTab }) {
  const [member, setMember] = useState<Member | null>(currentMember);
  const [message, setMessage] = useState('');
  const isLoggedIn = useRef(false);
  isLoggedIn.current = member !== null;
  const channelRef = useRef<BroadcastChannel | null>(null);

  useEffect(() => {
    const channel = new tab.BroadcastChannel('club-session');
    channel.onmessage = (event) => {
      if (event.data !== 'logged-out') return;
      if (!isLoggedIn.current) return;
      setMember(null);
      setMessage('You logged out in another tab.');
    };
    channelRef.current = channel;
    return () => channel.close();
  }, [tab]);

  function handleLogOut() {
    logOut();
    setMember(null);
    // This reaches the other tabs only, because a channel does not get what it has sent itself.
    channelRef.current?.postMessage('logged-out');
  }

  if (member) return <MyBoats member={member} onLogOut={handleLogOut} />;
  return <LoginScreen message={message} onLogIn={() => setMember(logIn())} />;
}
