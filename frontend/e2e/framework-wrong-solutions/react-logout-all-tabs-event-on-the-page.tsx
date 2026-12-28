// Wrong: an event on the window of the page, which never leaves a real tab
import React, { useEffect, useState } from 'react';
import type { BrowserTab } from './browser';
import { LoginScreen, MyBoats } from './screens';
import { currentMember, logIn, logOut, type Member } from './server';

/** The club's app in one tab. `tab` stands for the window of this tab. */
export function BoatClub({ tab }: { tab: BrowserTab }) {
  const [view, setView] = useState<{ member: Member | null; message?: string }>(() => ({ member: currentMember() }));

  useEffect(() => {
    const handleEvent = () => setView((current) => (current.member ? { member: null, message: 'You logged out in another tab.' } : current));
    window.addEventListener('club-logged-out', handleEvent);
    return () => window.removeEventListener('club-logged-out', handleEvent);
  }, [tab]);

  function handleLogOut() {
    logOut();
    setView({ member: null });
    window.dispatchEvent(new CustomEvent('club-logged-out'));
  }

  if (view.member) return <MyBoats member={view.member} onLogOut={handleLogOut} />;
  return <LoginScreen message={view.message} onLogIn={() => setView({ member: logIn() })} />;
}
