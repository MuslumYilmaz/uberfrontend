// Wrong: the tabs find each other through a variable, which real tabs do not share
import React, { useEffect, useState } from 'react';
import type { BrowserTab } from './browser';
import { LoginScreen, MyBoats } from './screens';
import { currentMember, logIn, logOut, type Member } from './server';

const showLogOut = new Set<() => void>();

/** The club's app in one tab. `tab` stands for the window of this tab. */
export function BoatClub({ tab }: { tab: BrowserTab }) {
  const [view, setView] = useState<{ member: Member | null; message?: string }>(() => ({ member: currentMember() }));

  useEffect(() => {
    const listener = () => setView((current) => (current.member ? { member: null, message: 'You logged out in another tab.' } : current));
    showLogOut.add(listener);
    return () => {
      showLogOut.delete(listener);
    };
  }, [tab]);

  function handleLogOut() {
    logOut();
    setView({ member: null });
    showLogOut.forEach((listener) => listener());
  }

  if (view.member) return <MyBoats member={view.member} onLogOut={handleLogOut} />;
  return <LoginScreen message={view.message} onLogIn={() => setView({ member: logIn() })} />;
}
