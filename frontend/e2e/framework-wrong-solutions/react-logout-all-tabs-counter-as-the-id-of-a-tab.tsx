// Wrong: a tab skips its own signal by an id from a counter in the file, and every real tab would count from the start
import React, { useEffect, useState } from 'react';
import type { BrowserTab } from './browser';
import { LoginScreen, MyBoats } from './screens';
import { currentMember, logIn, logOut, type Member } from './server';

let nextTabId = 1;

/** What the tab shows: the boats of a member, or the login screen, with a message when another tab was the reason. */
interface View {
  member: Member | null;
  message?: string;
}

/** The club's app in one tab. `tab` stands for the window of this tab. */
export function BoatClub({ tab }: { tab: BrowserTab }) {
  const [tabId] = useState(() => nextTabId++);
  const [view, setView] = useState<View>(() => ({ member: currentMember() }));

  useEffect(() => {
    const channel = new tab.BroadcastChannel('club-session');
    channel.onmessage = (event) => {
      if (event.data.from === tabId) return;
      // The session is over already. This tab only shows it: it does not ask the server, and it sends nothing.
      setView((current) => (current.member ? { member: null, message: 'You logged out in another tab.' } : current));
    };
    return () => channel.close();
  }, [tab, tabId]);

  function handleLogOut() {
    logOut();
    setView({ member: null });
    const sender = new tab.BroadcastChannel('club-session');
    sender.postMessage({ from: tabId });
    sender.close();
  }

  if (view.member) return <MyBoats member={view.member} onLogOut={handleLogOut} />;
  return <LoginScreen message={view.message} onLogIn={() => setView({ member: logIn() })} />;
}
