// Wrong: a logout removes the key of the login, but this session began before the key was written, so nothing changes
import React, { useEffect, useState } from 'react';
import type { BrowserTab } from './browser';
import { LoginScreen, MyBoats } from './screens';
import { currentMember, logIn, logOut, type Member } from './server';

/** The club's app in one tab. `tab` stands for the window of this tab. */
export function BoatClub({ tab }: { tab: BrowserTab }) {
  const [view, setView] = useState<{ member: Member | null; message?: string }>(() => ({ member: currentMember() }));

  useEffect(() => {
    function handleStorage(event: StorageEvent) {
      if (event.key !== 'club-member' || event.newValue !== null) return;
      setView((current) => (current.member ? { member: null, message: 'You logged out in another tab.' } : current));
    }
    tab.addEventListener('storage', handleStorage);
    return () => tab.removeEventListener('storage', handleStorage);
  }, [tab]);

  function handleLogOut() {
    logOut();
    setView({ member: null });
    tab.localStorage.removeItem('club-member');
  }

  function handleLogIn() {
    const member = logIn();
    setView({ member });
    tab.localStorage.setItem('club-member', member.name);
  }

  if (view.member) return <MyBoats member={view.member} onLogOut={handleLogOut} />;
  return <LoginScreen message={view.message} onLogIn={handleLogIn} />;
}
