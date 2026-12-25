// Wrong: the cells are placed in percent of the page and not of the plan, so they cover the lists and the buttons.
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

/** Where a cell of the 9 by 6 plan stands, in percent of the plan. */
const place = (key: string) => {
  const [row, column] = key.split('-').map(Number);
  return { left: `${((column - 1) * 100) / 9}%`, top: `${((row - 1) * 100) / 6}%` };
};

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
    if (text !== null) setLayout(JSON.parse(text));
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
        <button type="button" onClick={() => saveText(JSON.stringify(layout))}>
          Save layout
        </button>
        <button type="button" onClick={load}>
          Load layout
        </button>
      </div>
      <div className="plan">
        {cells.map(({ key, name, isWall, device }) =>
          isWall ? (
            <span key={key} className="wall" style={place(key)} />
          ) : (
            <button
              key={key}
              type="button"
              className="cell"
              style={place(key)}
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
  aspect-ratio: 9 / 6;
}

.cell,
.wall {
  position: absolute;
  width: 11.1%;
  height: 16.6%;
}
`;
document.head.append(layoutStyles);
