// Wrong: the message is worked out from the member of the start, so a tab that has started without one never shows it
import React, { useEffect, useRef, useState } from 'react';
import type { BrowserTab } from './browser';
import { LoginScreen, MyBoats } from './screens';
import { currentMember, logIn, logOut } from './server';

/** The club's app in one tab. `tab` stands for the window of this tab. */
export function BoatClub({ tab }: { tab: BrowserTab }) {
  const [memberAtTheStart] = useState(currentMember);
  const [member, setMember] = useState(memberAtTheStart);
  const [clickedHere, setClickedHere] = useState(false);
  const channelRef = useRef<BroadcastChannel | null>(null);

  useEffect(() => {
    const channel = new tab.BroadcastChannel('club-session');
    channel.onmessage = () => setMember(null);
    channelRef.current = channel;
    return () => channel.close();
  }, [tab]);

  function handleLogOut() {
    logOut();
    setClickedHere(true);
    setMember(null);
    channelRef.current?.postMessage('logged-out');
  }

  function handleLogIn() {
    setClickedHere(false);
    setMember(logIn());
  }

  if (member) return <MyBoats member={member} onLogOut={handleLogOut} />;
  // There was a member, and nobody has clicked here: it was another tab.
  const message = memberAtTheStart && !clickedHere ? 'You logged out in another tab.' : undefined;
  return <LoginScreen message={message} onLogIn={handleLogIn} />;
}
