// Wrong: the login marks the message as read, and nothing marks the next one as new, so a tab says it only once
import React, { useEffect, useRef, useState } from 'react';
import type { BrowserTab } from './browser';
import { LoginScreen, MyBoats } from './screens';
import { currentMember, logIn, logOut } from './server';

/** The club's app in one tab. `tab` stands for the window of this tab. */
export function BoatClub({ tab }: { tab: BrowserTab }) {
  const [member, setMember] = useState(currentMember);
  const [loggedOutElsewhere, setLoggedOutElsewhere] = useState(false);
  const [messageWasRead, setMessageWasRead] = useState(false);
  const channelRef = useRef<BroadcastChannel | null>(null);

  useEffect(() => {
    const channel = new tab.BroadcastChannel('club-session');
    channel.onmessage = () => {
      if (!member) return;
      setLoggedOutElsewhere(true);
      setMember(null);
    };
    channelRef.current = channel;
    return () => channel.close();
  }, [tab, member]);

  function handleLogOut() {
    logOut();
    setLoggedOutElsewhere(false);
    setMember(null);
    channelRef.current?.postMessage('logged-out');
  }

  function handleLogIn() {
    // The member has read the message now.
    setMessageWasRead(loggedOutElsewhere);
    setMember(logIn());
  }

  if (member) return <MyBoats member={member} onLogOut={handleLogOut} />;
  const message = loggedOutElsewhere && !messageWasRead ? 'You logged out in another tab.' : undefined;
  return <LoginScreen message={message} onLogIn={handleLogIn} />;
}
