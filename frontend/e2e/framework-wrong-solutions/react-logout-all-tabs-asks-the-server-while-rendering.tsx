// Wrong: a tab asks the server while it renders, so the boats come back to the login screen when the page renders again
import React, { useEffect, useRef, useState } from 'react';
import type { BrowserTab } from './browser';
import { LoginScreen, MyBoats } from './screens';
import { currentMember, logIn, logOut } from './server';

/** The club's app in one tab. `tab` stands for the window of this tab. */
export function BoatClub({ tab }: { tab: BrowserTab }) {
  // The server knows it best, so the state holds no copy.
  const member = currentMember();
  const [message, setMessage] = useState('');
  const [, renderAgain] = useState({});
  const channelRef = useRef<BroadcastChannel | null>(null);
  const wasLoggedIn = useRef(member !== null);
  wasLoggedIn.current = member !== null;

  useEffect(() => {
    const channel = new tab.BroadcastChannel('club-session');
    channel.onmessage = () => {
      if (wasLoggedIn.current) setMessage('You logged out in another tab.');
      renderAgain({});
    };
    channelRef.current = channel;
    return () => channel.close();
  }, [tab]);

  function handleLogOut() {
    logOut();
    channelRef.current?.postMessage('logged-out');
    renderAgain({});
  }

  function handleLogIn() {
    logIn();
    setMessage('');
    renderAgain({});
  }

  if (member) return <MyBoats member={member} onLogOut={handleLogOut} />;
  return <LoginScreen message={message} onLogIn={handleLogIn} />;
}
