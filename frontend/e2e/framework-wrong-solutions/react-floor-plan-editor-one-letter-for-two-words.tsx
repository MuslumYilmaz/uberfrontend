// Wrong: the saved text has the first letter of every word, and s stands for speaker and for south.
import React, { useState } from 'react';
import { DeviceMark, deviceTypes, directions, type DeviceType, type Direction } from './devices';
import type { Plan } from './plans';
import { loadText, saveText } from './storage';

interface Device {
  type: DeviceType;
  direction: Direction;
}

/** Every device by its cell. The key is the row and the column as the page counts them, such as `2-3`. */
type Layout = Record<string, Device>;

/** A device is saved as the first letters of its type and its direction: `2-3le`. */
const wordOfLetter = Object.fromEntries([...directions, ...deviceTypes].map((word) => [word[0], word]));

export function Editor({ plan }: { plan: Plan }) {
  const [type, setType] = useState<DeviceType>('lamp');
  const [direction, setDirection] = useState<Direction>('north');
  const [layout, setLayout] = useState<Layout>({});

  // The current plan with the devices of the layout on it. A wall has no device, whatever the layout says.
  const cells = plan.flatMap((row, rowIndex) =>
    row.map((mark, columnIndex) => {
      const key = `${rowIndex + 1}-${columnIndex + 1}`;
      const isWall = mark === 1;
      return { key, name: `Row ${rowIndex + 1}, column ${columnIndex + 1}`, isWall, device: isWall ? undefined : layout[key] };
    }),
  );
  const drawn = cells.flatMap((cell) => cell.device ?? []);
  const leftOut = Object.keys(layout).length - drawn.length;
  const count = (wanted: DeviceType) => drawn.filter((device) => device.type === wanted).length;

  function placeOrRemove(key: string) {
    // `others` is the layout without the device in this cell.
    const { [key]: standing, ...others } = layout;
    setLayout(standing ? others : { ...layout, [key]: { type, direction } });
  }

  function load() {
    const text = loadText();
    if (text === null) return;
    const saved = text.split(' ').filter(Boolean).map((part) => {
      const [typeLetter, directionLetter] = part.slice(-2);
      return [part.slice(0, -2), { type: wordOfLetter[typeLetter] as DeviceType, direction: wordOfLetter[directionLetter] as Direction }];
    });
    setLayout(Object.fromEntries(saved));
  }

  return (
    <section aria-label="Editor">
      <div className="toolbar">
        <label>
          Device
          <select name="device" value={type} onChange={(event) => setType(event.target.value as DeviceType)}>
            {deviceTypes.map((option) => (
              <option key={option}>{option}</option>
            ))}
          </select>
        </label>
        <label>
          Direction
          <select name="direction" value={direction} onChange={(event) => setDirection(event.target.value as Direction)}>
            {directions.map((option) => (
              <option key={option}>{option}</option>
            ))}
          </select>
        </label>
        <button type="button" onClick={() => saveText(Object.entries(layout).map(([key, device]) => key + device.type[0] + device.direction[0]).join(' '))}>
          Save layout
        </button>
        <button type="button" onClick={load}>
          Load layout
        </button>
      </div>
      <div className="plan" style={{ gridTemplateColumns: `repeat(${plan[0].length}, minmax(0, 1fr))` }}>
        {cells.map(({ key, name, isWall, device }) =>
          isWall ? (
            <span key={key} className="wall" />
          ) : (
            <button
              key={key}
              type="button"
              className="cell"
              aria-label={`${name}: ${device ? `${device.type} facing ${device.direction}` : 'empty'}`}
              onClick={() => placeOrRemove(key)}
            >
              {device && <DeviceMark type={device.type} direction={device.direction} />}
            </button>
          ),
        )}
      </div>
      <p className="summary" role="status">
        {`Devices: ${drawn.length}, lamps: ${count('lamp')}, speakers: ${count('speaker')}, projectors: ${count('projector')}, left out: ${leftOut}`}
      </p>
    </section>
  );
}

// The layout, which a reader writes into src/App.css.
const layoutStyles = document.createElement('style');
layoutStyles.textContent = `
.plan {
  display: grid;
  gap: 2px;
}

.cell,
.wall {
  width: 100%;
  aspect-ratio: 1;
}
`;
document.head.append(layoutStyles);
