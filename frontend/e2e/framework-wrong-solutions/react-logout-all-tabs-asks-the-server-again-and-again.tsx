// Wrong: every tab asks the server ten times a second, and the used tab tells nobody
import React, { useEffect, useState } from 'react';
import type { BrowserTab } from './browser';
import { LoginScreen, MyBoats } from './screens';
import { currentMember, logIn, logOut, type Member } from './server';

/** The club's app in one tab. `tab` stands for the window of this tab. */
export function BoatClub({ tab }: { tab: BrowserTab }) {
  const [view, setView] = useState<{ member: Member | null; message?: string }>(() => ({ member: currentMember() }));

  useEffect(() => {
    const timer = setInterval(() => {
      if (currentMember()) return;
      setView((current) => (current.member ? { member: null, message: 'You logged out in another tab.' } : current));
    }, 100);
    return () => clearInterval(timer);
  }, [tab]);

  function handleLogOut() {
    logOut();
    setView({ member: null });
  }

  if (view.member) return <MyBoats member={view.member} onLogOut={handleLogOut} />;
  return <LoginScreen message={view.message} onLogIn={() => setView({ member: logIn() })} />;
}
