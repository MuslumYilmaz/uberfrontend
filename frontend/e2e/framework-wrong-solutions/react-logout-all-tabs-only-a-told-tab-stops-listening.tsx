// Wrong: a login adds the listener again, but only a tab that was told has taken the old one away, and not the tab with the click
import React, { useEffect, useRef, useState } from 'react';
import type { BrowserTab } from './browser';
import { LoginScreen, MyBoats } from './screens';
import { currentMember, logIn, logOut, type Member } from './server';

/** The club's app in one tab. `tab` stands for the window of this tab. */
export function BoatClub({ tab }: { tab: BrowserTab }) {
  const [view, setView] = useState<{ member: Member | null; message?: string }>(() => ({ member: currentMember() }));
  const stop = useRef<() => void>(() => {});

  function listen() {
    function handleStorage(event: StorageEvent) {
      if (event.key !== 'club-logged-out-at') return;
      // On the login screen there is nothing to listen for.
      stop.current();
      setView((current) => (current.member ? { member: null, message: 'You logged out in another tab.' } : current));
    }
    tab.addEventListener('storage', handleStorage);
    stop.current = () => tab.removeEventListener('storage', handleStorage);
  }

  useEffect(() => {
    if (currentMember()) listen();
    return () => stop.current();
  }, [tab]);

  function handleLogOut() {
    logOut();
    setView({ member: null });
    tab.localStorage.setItem('club-logged-out-at', String(Date.now()));
  }

  function handleLogIn() {
    setView({ member: logIn() });
    listen();
  }

  if (view.member) return <MyBoats member={view.member} onLogOut={handleLogOut} />;
  return <LoginScreen message={view.message} onLogIn={handleLogIn} />;
}
