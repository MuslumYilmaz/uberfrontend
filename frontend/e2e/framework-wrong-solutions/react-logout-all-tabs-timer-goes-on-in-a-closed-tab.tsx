// Wrong: a timer looks into the storage again and again, and nothing stops it when the tab is closed
import React, { useEffect, useRef, useState } from 'react';
import type { BrowserTab } from './browser';
import { LoginScreen, MyBoats } from './screens';
import { currentMember, logIn, logOut, type Member } from './server';

/** The club's app in one tab. `tab` stands for the window of this tab. */
export function BoatClub({ tab }: { tab: BrowserTab }) {
  const [view, setView] = useState<{ member: Member | null; message?: string }>(() => ({ member: currentMember() }));

  const lastSeen = useRef(tab.localStorage.getItem('club-logged-out-at'));

  useEffect(() => {
    setInterval(() => {
      const last = tab.localStorage.getItem('club-logged-out-at');
      if (last === lastSeen.current) return;
      lastSeen.current = last;
      setView((current) => (current.member ? { member: null, message: 'You logged out in another tab.' } : current));
    }, 100);
  }, [tab]);

  function handleLogOut() {
    logOut();
    setView({ member: null });
    lastSeen.current = String(Date.now());
    tab.localStorage.setItem('club-logged-out-at', lastSeen.current);
  }

  if (view.member) return <MyBoats member={view.member} onLogOut={handleLogOut} />;
  return <LoginScreen message={view.message} onLogIn={() => setView({ member: logIn() })} />;
}
