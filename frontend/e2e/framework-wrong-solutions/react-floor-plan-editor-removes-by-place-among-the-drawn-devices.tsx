// Wrong: a click removes a device by its place among the drawn ones, which is another place in the layout as soon as devices are left out.
import React, { useState } from 'react';
import { DeviceMark, deviceTypes, directions, type DeviceType, type Direction } from './devices';
import type { Plan } from './plans';
import { loadText, saveText } from './storage';

interface Device {
  /** The cell of the device: the row and the column as the page counts them, such as `2-3`. */
  key: string;
  type: DeviceType;
  direction: Direction;
}

export function Editor({ plan }: { plan: Plan }) {
  const [type, setType] = useState<DeviceType>('lamp');
  const [direction, setDirection] = useState<Direction>('north');
  const [layout, setLayout] = useState<Device[]>([]);

  const drawn = layout.filter(({ key }) => {
    const [row, column] = key.split('-').map(Number);
    return plan[row - 1][column - 1] === 0;
  });
  const cells = plan.flatMap((row, rowIndex) =>
    row.map((mark, columnIndex) => {
      const key = `${rowIndex + 1}-${columnIndex + 1}`;
      const isWall = mark === 1;
      return { key, name: `Row ${rowIndex + 1}, column ${columnIndex + 1}`, isWall, device: drawn.find((device) => device.key === key) };
    }),
  );
  const leftOut = layout.length - drawn.length;
  const count = (wanted: DeviceType) => drawn.filter((device) => device.type === wanted).length;

  function placeOrRemove(key: string) {
    const place = drawn.findIndex((device) => device.key === key);
    setLayout(place === -1 ? [...layout, { key, type, direction }] : layout.filter((_, index) => index !== place));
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
