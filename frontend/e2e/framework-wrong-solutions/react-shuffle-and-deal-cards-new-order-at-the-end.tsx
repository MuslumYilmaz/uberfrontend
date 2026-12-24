// Wrong: the deck is shuffled again when it runs out.
import React, { useState } from 'react';
import { cardName, suitSymbols } from './cards';
import type { PlayingCard, Rank, Suit } from './cards';
import { HandNames } from './HandNames';

/** One card for every suit and rank: all ranks of the first suit, then all ranks of the next one. */
export function createDeck(suits: Suit[], ranks: Rank[]): PlayingCard[] {
  return suits.flatMap((suit) => ranks.map((rank) => ({ suit, rank })));
}

/** The same cards in a random order, as a new list. */
export function shuffle(cards: PlayingCard[]): PlayingCard[] {
  const shuffled = [...cards];
  for (let last = shuffled.length - 1; last > 0; last -= 1) {
    const other = Math.floor(Math.random() * (last + 1));
    [shuffled[last], shuffled[other]] = [shuffled[other], shuffled[last]];
  }
  return shuffled;
}

export function CardTable({ deck, handSize }: { deck: PlayingCard[]; handSize: number }) {
  const [order, setOrder] = useState(deck);
  // The place of the next card in `order`, counted from 0.
  const [next, setNext] = useState(0);
  const [hand, setHand] = useState<PlayingCard[]>([]);

  function deal() {
    const rest = order.slice(next, next + handSize);
    const missing = handSize - rest.length;
    if (missing === 0) {
      setHand(rest);
      setNext((next + handSize) % order.length);
      return;
    }
    const cards = shuffle(order.filter((card) => !rest.includes(card))).concat(rest);
    setHand([...rest, ...cards.slice(0, missing)]);
    setOrder(cards);
    setNext(missing);
  }

  function shuffleDeck() {
    setOrder(shuffle(deck));
    setNext(0);
    setHand([]);
  }

  return (
    <>
      <div className="buttons">
        <button type="button" onClick={deal}>
          Deal
        </button>
        <button type="button" onClick={shuffleDeck}>
          Shuffle
        </button>
      </div>
      {/* A screen reader reads the names below instead. */}
      <div className="hand" aria-hidden="true">
        {hand.map((card) => (
          <div key={cardName(card)} className={isRed(card) ? 'card red' : 'card'}>
            <span>{card.rank}</span>
            <span className="suit">{suitSymbols[card.suit]}</span>
          </div>
        ))}
      </div>
      <HandNames hand={hand} />
      <p className="next-card">
        Next card: {next + 1} of {order.length}
      </p>
    </>
  );
}

function isRed({ suit }: PlayingCard) {
  return suit === 'hearts' || suit === 'diamonds';
}

// The layout, which a reader writes into src/App.css.
const layoutStyles = document.createElement('style');
layoutStyles.textContent = `
.hand {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  min-height: 84px;
}

.card {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  width: 60px;
  height: 84px;
  padding: 4px 8px;
  border: 1px solid #94a3b8;
  border-radius: 6px;
  background: #ffffff;
  color: var(--card-dark);
  font-weight: 600;
}

.card.red {
  color: var(--card-red);
}

.card .suit {
  align-self: flex-end;
  font-size: 2rem;
  line-height: 1;
}
`;
document.head.append(layoutStyles);
