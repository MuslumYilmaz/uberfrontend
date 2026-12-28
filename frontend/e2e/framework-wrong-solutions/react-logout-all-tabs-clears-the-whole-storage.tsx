// Wrong: a logout clears the whole storage, and with it what other parts of the site keep there
import React, { useEffect, useState } from 'react';
import type { BrowserTab } from './browser';
import { LoginScreen, MyBoats } from './screens';
import { currentMember, logIn, logOut, type Member } from './server';

/** The club's app in one tab. `tab` stands for the window of this tab. */
export function BoatClub({ tab }: { tab: BrowserTab }) {
  const [view, setView] = useState<{ member: Member | null; message?: string }>(() => ({ member: currentMember() }));

  const name = view.member?.name;
  useEffect(() => {
    if (name) tab.localStorage.setItem('club-member', name);
  }, [tab, name]);

  useEffect(() => {
    function handleStorage() {
      if (tab.localStorage.getItem('club-member') !== null) return;
      setView((current) => (current.member ? { member: null, message: 'You logged out in another tab.' } : current));
    }
    tab.addEventListener('storage', handleStorage);
    return () => tab.removeEventListener('storage', handleStorage);
  }, [tab]);

  function handleLogOut() {
    logOut();
    setView({ member: null });
    // Nothing of the member stays on this computer.
    tab.localStorage.clear();
  }

  if (view.member) return <MyBoats member={view.member} onLogOut={handleLogOut} />;
  return <LoginScreen message={view.message} onLogIn={() => setView({ member: logIn() })} />;
}
