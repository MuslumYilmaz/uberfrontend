// Wrong: a cell is as wide as its content, and on a wide page a device pushes the other cells aside.
import React, { useState } from 'react';
import { DeviceMark, deviceTypes, directions, type DeviceType, type Direction } from './devices';
import type { Plan } from './plans';
import { loadText, saveText } from './storage';

type Placed = { row: number; column: number; type: DeviceType; direction: Direction };

export function Editor({ plan }: { plan: Plan }) {
  const [placed, setPlaced] = useState<Placed[]>([]);
  const [type, setType] = useState<DeviceType>('lamp');
  const [direction, setDirection] = useState<Direction>('north');

  const visible = placed.filter((device) => plan[device.row][device.column] === 0);
  const deviceAt = (row: number, column: number) => visible.find((device) => device.row === row && device.column === column);
  const number = (wanted: DeviceType) => visible.filter((device) => device.type === wanted).length;

  const onCellClick = (row: number, column: number) => {
    const device = deviceAt(row, column);
    if (device) setPlaced(placed.filter((other) => other !== device));
    else setPlaced([...placed, { row, column, type, direction }]);
  };

  const onLoad = () => {
    const saved = loadText();
    if (saved === null) return;
    setPlaced(JSON.parse(saved) as Placed[]);
  };

  return (
    <section aria-label="Editor">
      <div className="toolbar">
        <label>
          Device
          <select name="device" value={type} onChange={(e) => setType(e.target.value as DeviceType)}>
            {deviceTypes.map((option) => (
              <option key={option}>{option}</option>
            ))}
          </select>
        </label>
        <label>
          Direction
          <select name="direction" value={direction} onChange={(e) => setDirection(e.target.value as Direction)}>
            {directions.map((option) => (
              <option key={option}>{option}</option>
            ))}
          </select>
        </label>
        <button type="button" onClick={() => saveText(JSON.stringify(placed))}>Save layout</button>
        <button type="button" onClick={onLoad}>Load layout</button>
      </div>
      <div className="plan">
        {plan.map((cells, row) => (
          <div key={row} className="plan-row">
            {cells.map((cell, column) => {
              if (cell === 1) return <div key={column} className="wall" />;
              const device = deviceAt(row, column);
              const content = device ? `${device.type} facing ${device.direction}` : 'empty';
              return (
                <button
                  key={column}
                  type="button"
                  className="cell"
                  aria-label={`Row ${row + 1}, column ${column + 1}: ${content}`}
                  onClick={() => onCellClick(row, column)}
                >
                  {device && <DeviceMark type={device.type} direction={device.direction} />}
                </button>
              );
            })}
          </div>
        ))}
      </div>
      <p className="summary" role="status">
        Devices: {visible.length}, lamps: {number('lamp')}, speakers: {number('speaker')}, projectors: {number('projector')}, left out:{' '}
        {placed.length - visible.length}
      </p>
    </section>
  );
}

// The layout, which a reader writes into src/App.css.
const layoutStyles = document.createElement('style');
layoutStyles.textContent = `
.plan-row {
  display: flex;
  gap: 4px;
  margin-bottom: 4px;
}

.plan-row > * {
  min-width: 28px;
  height: 44px;
}
`;
document.head.append(layoutStyles);
