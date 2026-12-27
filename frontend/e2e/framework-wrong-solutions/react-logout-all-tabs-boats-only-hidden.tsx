// Wrong: the name and the boats stay in the page and are only hidden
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
      if (event.data !== 'logged-out') return;
      // The session is over already. This tab only shows it: it does not ask the server, and it sends nothing.
      setView((current) => (current.member ? { member: null, message: 'You logged out in another tab.' } : current));
    };
    channelRef.current = channel;
    return () => channel.close();
  }, [tab]);

  function handleLogOut() {
    logOut();
    setView({ member: null });
    // This reaches the other tabs only, because a channel does not get what it has sent itself.
    channelRef.current?.postMessage('logged-out');
  }

  const lastMember = useRef(view.member);
  if (view.member) lastMember.current = view.member;

  return (
    <>
      {!view.member && <LoginScreen message={view.message} onLogIn={() => setView({ member: logIn() })} />}
      {lastMember.current && (
        <div hidden={!view.member}>
          <MyBoats member={lastMember.current} onLogOut={handleLogOut} />
        </div>
      )}
    </>
  );
}
