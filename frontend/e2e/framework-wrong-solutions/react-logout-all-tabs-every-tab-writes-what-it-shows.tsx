// Wrong: every tab copies its screen into the storage, also one that was only told, and when such a tab wakes up late, it writes an old logout over a new login
import React, { useEffect, useState } from 'react';
import type { BrowserTab } from './browser';
import { LoginScreen, MyBoats } from './screens';
import { currentMember, logIn, logOut, type Member } from './server';

/** The club's app in one tab. `tab` stands for the window of this tab. */
export function BoatClub({ tab }: { tab: BrowserTab }) {
  const [view, setView] = useState<{ member: Member | null; message?: string }>(() => ({ member: currentMember() }));
  const screen = view.member ? 'boats' : 'login';

  // The storage always holds the screen of this tab.
  useEffect(() => tab.localStorage.setItem('club-screen', screen), [tab, screen]);

  useEffect(() => {
    function handleStorage(event: StorageEvent) {
      if (event.key !== 'club-screen' || event.newValue !== 'login') return;
      setView((current) => (current.member ? { member: null, message: 'You logged out in another tab.' } : current));
    }
    tab.addEventListener('storage', handleStorage);
    return () => tab.removeEventListener('storage', handleStorage);
  }, [tab]);

  function handleLogOut() {
    logOut();
    setView({ member: null });
  }

  if (view.member) return <MyBoats member={view.member} onLogOut={handleLogOut} />;
  return <LoginScreen message={view.message} onLogIn={() => setView({ member: logIn() })} />;
}
